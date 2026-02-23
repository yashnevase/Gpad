import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import { Type } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

const fonts = [
  { value: 'monospace', label: 'monospace' },
  { value: 'serif', label: 'serif' },
  { value: 'sansSerif', label: 'sansSerif' },
];

export default function FontSelector() {
  const { t } = useTranslation();
  const { fontFamily, setFontFamily } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentFont = fonts.find(f => f.value === fontFamily);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 hover:bg-accent rounded-md transition-colors"
        title={t('font')}
      >
        <Type className="w-4 h-4" />
      </button>
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-32 bg-popover border border-border rounded-md shadow-lg z-50">
          {fonts.map((f) => (
            <button
              key={f.value}
              onClick={() => {
                setFontFamily(f.value);
                setIsOpen(false);
              }}
              className={`w-full px-3 py-2 text-sm text-left hover:bg-accent transition-colors ${
                fontFamily === f.value ? 'bg-accent' : ''
              }`}
            >
              {t(f.label)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
