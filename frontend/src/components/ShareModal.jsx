import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Check, Share2, Clock, Eye } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const expiryOptions = [
  { value: '24h', label: 'expiry24h' },
  { value: '7d', label: 'expiry7d' },
  { value: '30d', label: 'expiry30d' },
  { value: 'never', label: 'expiryNever' },
];

export default function ShareModal({ onClose }) {
  const { t } = useTranslation();
  const { content, title, language } = useStore();
  const [expiry, setExpiry] = useState('7d');
  const [loading, setLoading] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [documentData, setDocumentData] = useState(null);

  const handleShare = async () => {
    if (!content && content !== '') {
      toast.error(t('shareError'));
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/save`, {
        content,
        title,
        language,
        expiresIn: expiry,
      });

      const url = `${window.location.origin}/share/${response.data.id}`;
      setShareUrl(url);
      setDocumentData(response.data);
      
      // Auto copy to clipboard
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success(t('shareSuccess'));
      
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Share error:', error);
      toast.error(t('shareError'));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success(t('copied'));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t('copy'));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl max-w-md w-full animate-fade-in">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            {t('share')}
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-accent rounded-md transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Expiry Selection */}
          {!shareUrl && (
            <div>
              <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {t('expiry')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {expiryOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setExpiry(option.value)}
                    className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                      expiry === option.value
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background border-input hover:bg-accent'
                    }`}
                  >
                    {t(option.label)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Share Button */}
          {!shareUrl && (
            <button
              onClick={handleShare}
              disabled={loading}
              className="w-full py-2.5 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {t('sharing')}
                </span>
              ) : (
                t('share')
              )}
            </button>
          )}

          {/* Share Link */}
          {shareUrl && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">{t('share')}</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="flex-1 px-3 py-2 text-sm border border-input rounded-md bg-muted"
                  />
                  <button
                    onClick={handleCopy}
                    className="px-3 py-2 bg-accent hover:bg-accent/80 rounded-md transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* QR Code */}
              <div className="flex flex-col items-center gap-2 p-4 bg-muted rounded-lg">
                <QRCodeSVG value={shareUrl} size={150} level="M" />
                <p className="text-xs text-muted-foreground">{t('scanToOpen')}</p>
              </div>

              {/* Document Info */}
              {documentData && (
                <div className="text-sm text-muted-foreground space-y-1 p-3 bg-muted rounded-md">
                  <div className="flex justify-between">
                    <span>{t('expiry')}:</span>
                    <span>{documentData.expiresAt ? new Date(documentData.expiresAt).toLocaleString() : t('expiryNever')}</span>
                  </div>
                </div>
              )}

              {/* Create New Share */}
              <button
                onClick={() => {
                  setShareUrl('');
                  setDocumentData(null);
                }}
                className="w-full py-2 border border-input rounded-md hover:bg-accent transition-colors text-sm"
              >
                {t('newDocument')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
