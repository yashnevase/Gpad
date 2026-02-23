import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import Editor from '../components/Editor';
import Toolbar from '../components/Toolbar';
import { toast } from 'sonner';

export default function EditorPage() {
  const { t } = useTranslation();
  const { content, language, setContent, setLanguage } = useStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);

  // Auto-save to localStorage (handled by Zustand persist)
  useEffect(() => {
    toast.success(t('autoSaveEnabled'), { duration: 2000 });
  }, [t]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + S - Save/Share
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        // Trigger save/share - handled by toolbar button
        const shareBtn = document.querySelector('[data-share-btn]');
        shareBtn?.click();
      }
      
      // Ctrl/Cmd + K - Format
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        handleFormat();
      }
      
      // Ctrl/Cmd + Shift + F - Fullscreen
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'F') {
        e.preventDefault();
        setIsFullscreen(!isFullscreen);
      }
      
      // Ctrl/Cmd + + - Increase font
      if ((e.ctrlKey || e.metaKey) && e.key === '=') {
        e.preventDefault();
        const { fontSize, setFontSize } = useStore.getState();
        setFontSize(Math.min(72, fontSize + 1));
      }
      
      // Ctrl/Cmd + - - Decrease font
      if ((e.ctrlKey || e.metaKey) && e.key === '-') {
        e.preventDefault();
        const { fontSize, setFontSize } = useStore.getState();
        setFontSize(Math.max(8, fontSize - 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const handleFormat = useCallback(() => {
    // Simple formatting - in production could use Prettier
    try {
      if (language === 'json') {
        const parsed = JSON.parse(content);
        setContent(JSON.stringify(parsed, null, 2));
        toast.success(t('format'));
      } else {
        toast.info('Formatting available for JSON only in this version');
      }
    } catch {
      toast.error('Invalid format');
    }
  }, [content, language, setContent, t]);

  const handleUpload = useCallback((text, lang) => {
    setContent(text);
    setLanguage(lang);
  }, [setContent, setLanguage]);

  return (
    <div className={`flex flex-col h-full ${isFullscreen ? 'fullscreen' : ''}`}>
      <Toolbar
        onFormat={handleFormat}
        isFullscreen={isFullscreen}
        setIsFullscreen={setIsFullscreen}
        showShortcuts={showShortcuts}
        setShowShortcuts={setShowShortcuts}
        onUpload={handleUpload}
      />
      <div className="flex-1 overflow-hidden">
        <Editor />
      </div>
    </div>
  );
}
