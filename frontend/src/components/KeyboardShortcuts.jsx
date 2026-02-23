import { useTranslation } from 'react-i18next';
import { X, Command, Keyboard } from 'lucide-react';

const shortcuts = [
  { key: 'ctrlS', description: 'Save/Share document' },
  { key: 'ctrlK', description: 'Format code' },
  { key: 'ctrlF', description: 'Find in document' },
  { key: 'ctrlH', description: 'Find and replace' },
  { key: 'ctrlN', description: 'New document' },
  { key: 'ctrlO', description: 'Open file' },
  { key: 'ctrlShiftF', description: 'Toggle fullscreen' },
  { key: 'ctrlPlus', description: 'Increase font size' },
  { key: 'ctrlMinus', description: 'Decrease font size' },
  { key: 'ctrlZ', description: 'Undo' },
  { key: 'ctrlY', description: 'Redo' },
  { key: 'ctrlA', description: 'Select all' },
  { key: 'ctrlX', description: 'Cut' },
  { key: 'ctrlC', description: 'Copy' },
  { key: 'ctrlV', description: 'Paste' },
];

export default function KeyboardShortcuts({ onClose }) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl max-w-lg w-full animate-fade-in">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Keyboard className="w-5 h-5" />
            {t('keyboardShortcuts')}
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-accent rounded-md transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 max-h-[60vh] overflow-auto">
          <div className="grid gap-2">
            {shortcuts.map((shortcut) => (
              <div
                key={shortcut.key}
                className="flex items-center justify-between py-2 px-3 bg-muted rounded-md"
              >
                <span className="text-sm">{t(shortcut.key)}</span>
                <span className="text-xs text-muted-foreground">{shortcut.description}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <button
            onClick={onClose}
            className="w-full py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
}
