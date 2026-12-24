import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface ManualCopyModalProps {
  open: boolean;
  title: string;
  text: string;
  onClose: () => void;
}

export function ManualCopyModal({
  open,
  title,
  text,
  onClose,
}: ManualCopyModalProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      ref.current?.focus();
      ref.current?.select();
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-copy-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-[12px] border border-[#2A2A33] bg-[#141418] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="manual-copy-title"
              className="text-base font-semibold text-[#F4F4F5]"
            >
              {title}
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Automatic copy was blocked by this browser. Select the text below and copy it manually.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close copy dialog"
            className="flex h-11 w-11 -mt-2 -mr-2 items-center justify-center rounded-[10px] text-[#A1A1AA] hover:bg-[#1C1C22] hover:text-[#F4F4F5] shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <label htmlFor="manual-copy-textarea" className="sr-only">
          Text to copy
        </label>
        <textarea
          id="manual-copy-textarea"
          ref={ref}
          readOnly
          value={text}
          rows={10}
          className="mt-4 w-full rounded-[10px] border border-[#2A2A33] bg-[#0B0B0D] p-3 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[#F4F4F5] studio-scroll"
        />

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              ref.current?.focus();
              ref.current?.select();
            }}
            className="min-h-[44px] rounded-[10px] border border-[#2A2A33] bg-[#1C1C22] px-4 text-sm font-medium text-[#F4F4F5] hover:bg-[#25252E]"
          >
            Select all
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[10px] bg-[#D71920] px-4 text-sm font-medium text-white hover:bg-[#B8151B]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
