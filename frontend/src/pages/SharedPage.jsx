import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { useStore } from '../store/useStore';
import Editor from '../components/Editor';
import { ArrowLeft, Copy, Download, Eye, Clock, FileText, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SharedPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { setContent, setTitle, setLanguage } = useStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [documentData, setDocumentData] = useState(null);

  useEffect(() => {
    const loadDocument = async () => {
      try {
        setLoading(true);
        const [contentRes, metaRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_URL}/api/load/${id}`),
          axios.get(`${import.meta.env.VITE_API_URL}/api/meta/${id}`)
        ]);

        setContent(contentRes.data.content);
        setTitle(contentRes.data.title || 'Untitled');
        setLanguage(contentRes.data.language || 'plaintext');
        setDocumentData(metaRes.data);
        setError(null);
      } catch (err) {
        console.error('Load error:', err);
        if (err.response?.status === 404) {
          setError(t('documentNotFound'));
        } else if (err.response?.status === 410) {
          setError(t('expired'));
        } else {
          setError(t('shareError'));
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadDocument();
    }
  }, [id, setContent, setTitle, setLanguage, t]);

  const handleCopy = () => {
    const content = documentData?.content || '';
    navigator.clipboard.writeText(content).then(() => {
      toast.success(t('copied'));
    });
  };

  const handleDownload = () => {
    const content = documentData?.content || '';
    const title = documentData?.title || 'document';
    const extension = documentData?.language === 'json' ? 'json' : 'txt';
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('download'));
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">{t('load')}...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-6xl">📄</div>
          <h2 className="text-xl font-semibold text-destructive">{error}</h2>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors flex items-center gap-2 mx-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('newDocument')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Shared Document Header */}
      <div className="flex items-center justify-between p-3 bg-muted/50 border-b border-border">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-accent rounded-md transition-colors"
            title={t('newDocument')}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium">{documentData?.title || t('untitled')}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Document Info */}
          <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground mr-4">
            {documentData?.view_count !== undefined && (
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {documentData.view_count} {t('viewCount')}
              </span>
            )}
            {documentData?.created_at && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(documentData.created_at).toLocaleDateString()}
              </span>
            )}
          </div>

          {/* Actions */}
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 text-sm bg-accent hover:bg-accent/80 rounded-md transition-colors flex items-center gap-1"
          >
            <Copy className="w-4 h-4" />
            {t('copy')}
          </button>
          <button
            onClick={handleDownload}
            className="px-3 py-1.5 text-sm bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors flex items-center gap-1"
          >
            <Download className="w-4 h-4" />
            {t('download')}
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden">
        <Editor readOnly />
      </div>
    </div>
  );
}
