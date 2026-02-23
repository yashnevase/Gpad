import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import pool from '../db/database.js';

const router = Router();

// Validation schemas
const saveSchema = z.object({
  content: z.string(),
  title: z.string().max(255).optional(),
  language: z.string().max(50).optional(),
  expiresIn: z.enum(['24h', '7d', '30d', 'never']).optional()
});

// Calculate expiry date
function getExpiryDate(expiresIn) {
  if (!expiresIn || expiresIn === 'never') return null;
  
  const now = new Date();
  switch (expiresIn) {
    case '24h':
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    case '7d':
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    case '30d':
      return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    default:
      return null;
  }
}

// Save a document
router.post('/save', async (req, res) => {
  try {
    const result = saveSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ 
        error: 'Invalid input', 
        details: result.error.errors 
      });
    }

    const { content, title = 'Untitled', language = 'plaintext', expiresIn } = result.data;
    
    if (!content && content !== '') {
      return res.status(400).json({ error: 'Content is required' });
    }

    const id = uuidv4();
    const expiresAt = getExpiryDate(expiresIn);

    const [rows] = await pool.execute(
      'INSERT INTO documents (id, title, content, language, expires_at) VALUES (?, ?, ?, ?, ?)',
      [id, title, content, language, expiresAt]
    );

    res.json({ 
      id, 
      title, 
      language, 
      expiresAt,
      message: 'Document saved successfully' 
    });
  } catch (error) {
    console.error('Save error:', error);
    res.status(500).json({ error: 'Failed to save document' });
  }
});

// Load a document by ID
router.get('/load/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || id.length !== 36) {
      return res.status(400).json({ error: 'Invalid document ID' });
    }

    const [rows] = await pool.execute(
      `SELECT id, title, content, language, view_count, created_at, updated_at, expires_at
       FROM documents 
       WHERE id = ? AND (expires_at IS NULL OR expires_at > NOW())`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Document not found or expired' });
    }

    const document = rows[0];
    
    // Increment view count
    await pool.execute(
      'UPDATE documents SET view_count = view_count + 1 WHERE id = ?',
      [id]
    );

    res.json(document);
  } catch (error) {
    console.error('Load error:', error);
    res.status(500).json({ error: 'Failed to load document' });
  }
});

// Get document metadata (for share preview)
router.get('/meta/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || id.length !== 36) {
      return res.status(400).json({ error: 'Invalid document ID' });
    }

    const [rows] = await pool.execute(
      `SELECT id, title, language, view_count, created_at, expires_at,
       LENGTH(content) as content_length
       FROM documents 
       WHERE id = ? AND (expires_at IS NULL OR expires_at > NOW())`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Document not found or expired' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Meta error:', error);
    res.status(500).json({ error: 'Failed to get document metadata' });
  }
});

// List recent documents (last 50, non-expired)
router.get('/list', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, title, language, view_count, created_at, updated_at, expires_at,
       LEFT(content, 100) as preview
       FROM documents 
       WHERE expires_at IS NULL OR expires_at > NOW()
       ORDER BY created_at DESC
       LIMIT 50`
    );

    res.json(rows);
  } catch (error) {
    console.error('List error:', error);
    res.status(500).json({ error: 'Failed to list documents' });
  }
});

// Delete a document
router.delete('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || id.length !== 36) {
      return res.status(400).json({ error: 'Invalid document ID' });
    }

    const [result] = await pool.execute(
      'DELETE FROM documents WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});

// Cleanup expired documents (can be called by cron job)
router.delete('/cleanup', async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM documents WHERE expires_at IS NOT NULL AND expires_at <= NOW()'
    );

    res.json({ 
      message: 'Cleanup completed', 
      deletedCount: result.affectedRows 
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    res.status(500).json({ error: 'Failed to cleanup documents' });
  }
});

export default router;
