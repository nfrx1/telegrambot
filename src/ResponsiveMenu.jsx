import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useIsMobile } from './useIsMobile';

export default function ResponsiveMenu({
  open,
  onClose,
  title,
  desktopClassName = 'left-0 top-12 w-60',
  children,
}) {
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!open || !isMobile) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open, isMobile]);

  if (!open) return null;

  if (isMobile) {
    return createPortal(
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-sm animate-fade-in"
      >
        <div
          dir="rtl"
          onClick={(e) => e.stopPropagation()}
          className="w-full max-h-[82dvh] overflow-y-auto rounded-t-3xl border-t border-white/15 bg-[#121a28] px-4 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-15px_50px_rgba(0,0,0,0.65)] animate-sheet-up"
        >
          <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-white/20" />
          {title && (
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="text-sm font-semibold text-white">{title}</span>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-slate-400 active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {children}
        </div>
      </div>,
      document.body
    );
  }

  return (
    <div
      dir="rtl"
      className={`absolute z-50 rounded-2xl border border-white/10 bg-[#151e2e]/95 p-2.5 shadow-2xl backdrop-blur-2xl ${desktopClassName}`}
    >
      {children}
    </div>
  );
}