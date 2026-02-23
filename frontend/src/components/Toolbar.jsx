import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import LanguageSelector from './LanguageSelector';
import ThemeToggle from './ThemeToggle';
import FontSelector from './FontSelector';
import ShareModal from './ShareModal';
import KeyboardShortcuts from './KeyboardShortcuts';
import { 
  Download, 
  Copy, 
  FileText, 
  Type, 
  AlignLeft,
  WrapText,
  Maximize,
  Minimize,
  Keyboard,
  Settings2,
  Trash2,
  Save,
  Upload,
  Plus
} from 'lucide-react';
import { toast } from 'sonner';

const languages = [
  { value: 'plaintext', label: 'Plain Text', extension: 'txt' },
  { value: 'javascript', label: 'JavaScript', extension: 'js' },
  { value: 'typescript', label: 'TypeScript', extension: 'ts' },
  { value: 'jsx', label: 'JSX', extension: 'jsx' },
  { value: 'tsx', label: 'TSX', extension: 'tsx' },
  { value: 'python', label: 'Python', extension: 'py' },
  { value: 'json', label: 'JSON', extension: 'json' },
  { value: 'html', label: 'HTML', extension: 'html' },
  { value: 'css', label: 'CSS', extension: 'css' },
  { value: 'xml', label: 'XML', extension: 'xml' },
  { value: 'markdown', label: 'Markdown', extension: 'md' },
];

export default function Toolbar({ 
  onFormat, 
  onDownload, 
  onCopy, 
  onNewDocument,
  onUpload,
  isFullscreen, 
  setIsFullscreen,
  showShortcuts,
  setShowShortcuts
}) {
  const { t } = useTranslation();
  const { 
    content,
    title,
    setTitle,
    language,
    fontSize,
    setFontSize,
    wordWrap,
    setWordWrap,
    resetDocument,
    getStats
  } = useStore();
  
  const [showShare, setShowShare] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const stats = getStats();

  const handleCopy = () => {
    navigator.clipboard.writeText(content).then(() => {
      toast.success(t('copied'));
    }).catch(() => {
      toast.error(t('copy'));
    });
  };

  const handleDownload = () => {
    const langInfo = languages.find(l => l.value === language);
    const extension = langInfo?.extension || 'txt';
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(t('download'));
  };

  const handleNewDocument = () => {
    if (content && !confirm(t('newDocumentConfirm'))) {
      return;
    }
    resetDocument();
    toast.success(t('newDocument'));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('fileTooLarge'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const extension = file.name.split('.').pop().toLowerCase();
      const lang = languages.find(l => l.extension === extension)?.value || 'plaintext';
      
      onUpload?.(text, lang);
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
      toast.success(t('open'));
    };
    reader.onerror = () => {
      toast.error(t('uploadError'));
    };
    reader.readAsText(file);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 p-3 bg-muted/50 border-b border-border">
        {/* Title */}
        <div className="flex items-center gap-2 min-w-[200px] flex-1 max-w-md">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('enterTitle')}
            className="flex-1 px-3 py-1.5 bg-background border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* New Document */}
        <button
          onClick={handleNewDocument}
          className="p-2 hover:bg-accent rounded-md transition-colors"
          title={t('newDocument')}
        >
          <Plus className="w-4 h-4" />
        </button>

        {/* Upload */}
        <label className="p-2 hover:bg-accent rounded-md transition-colors cursor-pointer" title={t('uploadFile')}>
          <Upload className="w-4 h-4" />
          <input
            type="file"
            accept=".txt,.js,.ts,.jsx,.tsx,.py,.json,.html,.css,.xml,.md"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Language */}
        <LanguageSelector />

        {/* Theme */}
        <ThemeToggle />

        {/* Font */}
        <FontSelector />

        {/* Font Size */}
        <div className="flex items-center gap-1">
          <Type className="w-4 h-4 text-muted-foreground" />
          <input
            type="number"
            value={fontSize}
            onChange={(e) => setFontSize(Math.max(8, Math.min(72, Number(e.target.value))))}
            className="w-14 px-2 py-1 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            min="8"
            max="72"
          />
        </div>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Word Wrap */}
        <button
          onClick={() => setWordWrap(!wordWrap)}
          className={`p-2 rounded-md transition-colors ${wordWrap ? 'bg-accent' : 'hover:bg-accent'}`}
          title={t('wordWrap')}
        >
          <WrapText className="w-4 h-4" />
        </button>

        {/* Format */}
        <button
          onClick={onFormat}
          className="p-2 hover:bg-accent rounded-md transition-colors"
          title={t('format')}
        >
          <AlignLeft className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Copy */}
        <button
          onClick={handleCopy}
          className="p-2 hover:bg-accent rounded-md transition-colors"
          title={t('copy')}
        >
          <Copy className="w-4 h-4" />
        </button>

        {/* Download */}
        <button
          onClick={handleDownload}
          className="p-2 hover:bg-accent rounded-md transition-colors"
          title={t('download')}
        >
          <Download className="w-4 h-4" />
        </button>

        {/* Share */}
        <button
          onClick={() => setShowShare(true)}
          className="px-3 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors flex items-center gap-1"
        >
          <Save className="w-4 h-4" />
          <span className="text-sm font-medium">{t('share')}</span>
        </button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Fullscreen */}
        <button
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="p-2 hover:bg-accent rounded-md transition-colors"
          title={isFullscreen ? t('exitFullscreen') : t('fullscreen')}
        >
          {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>

        {/* Shortcuts */}
        <button
          onClick={() => setShowShortcuts(true)}
          className="p-2 hover:bg-accent rounded-md transition-colors"
          title={t('keyboardShortcuts')}
        >
          <Keyboard className="w-4 h-4" />
        </button>

        {/* Settings */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 hover:bg-accent rounded-md transition-colors"
          title={t('settings')}
        >
          <Settings2 className="w-4 h-4" />
        </button>

        {/* Stats */}
        <div className="flex items-center gap-3 ml-auto text-xs text-muted-foreground">
          <span>{t('lines')}: {stats.lines}</span>
          <span>{t('words')}: {stats.words}</span>
          <span>{t('characters')}: {stats.chars}</span>
        </div>
      </div>

      {/* Share Modal */}
      {showShare && <ShareModal onClose={() => setShowShare(false)} />}

      {/* Keyboard Shortcuts */}
      {showShortcuts && <KeyboardShortcuts onClose={() => setShowShortcuts(false)} />}
    </>
  );
}
