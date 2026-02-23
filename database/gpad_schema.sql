-- ============================================
-- GPad Text Editor - MySQL Database Schema
-- Run this in MySQL Workbench with password: root
-- ============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS gpad_editor CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE gpad_editor;

-- ============================================
-- Documents Table - Main storage for text content
-- ============================================
CREATE TABLE IF NOT EXISTS documents (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) DEFAULT 'Untitled',
    content LONGTEXT NOT NULL,
    language VARCHAR(50) DEFAULT 'plaintext',
    expires_at DATETIME,
    view_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_expires_at (expires_at),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- View the table structure
-- ============================================
DESCRIBE documents;

-- ============================================
-- Sample queries to test
-- ============================================

-- Insert a test document
-- INSERT INTO documents (id, title, content, language) 
-- VALUES (UUID(), 'Test Document', 'Hello World!', 'plaintext');

-- Select all documents
-- SELECT * FROM documents ORDER BY created_at DESC;

-- Select non-expired documents
-- SELECT * FROM documents WHERE expires_at IS NULL OR expires_at > NOW();

-- Delete expired documents (run periodically)
-- DELETE FROM documents WHERE expires_at IS NOT NULL AND expires_at <= NOW();

-- ============================================
-- Success Message
-- ============================================
SELECT 'GPad database and tables created successfully!' AS status;
