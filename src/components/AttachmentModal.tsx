import { useEffect } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { AttachmentPreview, Language } from '../types/agriculture';
import { UI_TEXT } from '../i18n/translations';
import { ResilientImage } from './ResilientImage';

interface AttachmentModalProps {
  attachment: AttachmentPreview | null;
  language: Language;
  onClose: () => void;
}

export function AttachmentModal({ attachment, language, onClose }: AttachmentModalProps) {
  const t = UI_TEXT[language];

  useEffect(() => {
    if (!attachment) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [attachment, onClose]);

  if (!attachment) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E14]/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attachment-modal-title"
    >
      <div className="bg-white border border-[#DCE4D8] rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E5ECE2]">
          <h3 id="attachment-modal-title" className="text-base font-semibold text-[#132419] truncate">
            {attachment.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-[#DCE4D8] text-[#2F4536] hover:bg-[#F2F6F0] transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 bg-[#FAFBF8]">
          {attachment.type === 'image' ? (
            <ResilientImage
              src={attachment.url}
              alt={attachment.title}
              className="w-full max-h-[65vh] object-contain rounded-lg bg-[#EEF3EC]"
            />
          ) : (
            <div className="flex flex-col items-center justify-center py-10 px-6 bg-white border border-[#DCE4D8] rounded-lg text-center">
              <FileText className="w-12 h-12 text-[#166534] mb-3" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#132419] mb-1">
                {attachment.fileName || attachment.title}
              </p>
              <p className="text-xs text-[#4B5E51] max-w-md mb-5">
                {language === 'gu'
                  ? 'Firebase Storage સાથે જોડાણ થયા પછી અધિકૃત PDF દસ્તાવેજ અહીંથી સીધો જોઈ અને ડાઉનલોડ કરી શકાશે.'
                  : 'Official PDF documents uploaded by the Admin will open and download directly here once Firebase Storage is connected.'}
              </p>
              {attachment.url && attachment.url !== '#' ? (
                <a
                  href={attachment.url}
                  download={attachment.fileName || 'badodar-document.pdf'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  {t.downloadPdf}
                </a>
              ) : (
                <span className="inline-flex items-center px-3.5 py-2 text-xs font-medium text-[#4B5E51] bg-[#F2F6F0] border border-[#DCE4D8] rounded-lg">
                  {language === 'gu'
                    ? 'તબક્કો ૨ માં Firebase Storage સાથે PDF ડાઉનલોડ સક્રિય થશે'
                    : 'PDF download activates with Firebase Storage in Phase 2'}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
