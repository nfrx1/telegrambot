import { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Trash2,
  Send,
  Wand2,
  ListChecks,
  FileText,
  Sparkle,
  Languages,
  Loader2,
} from 'lucide-react';
import ResponsiveMenu from './ResponsiveMenu';

export default function BottomBar({
  stats,
  dir,
  onToggleDir,
  onAiAction,
  onClearAll,
  onOpenPreview,
}) {
  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const barRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (window.innerWidth < 640) return;
      if (barRef.current && !barRef.current.contains(e.target)) {
        setAiOpen(false);
        setConfirmClear(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const triggerAi = (action) => {
    setAiLoading(true);
    setTimeout(() => {
      onAiAction(action);
      setAiLoading(false);
      setAiOpen(false);
    }, 380);
  };

  return (
    <footer
      ref={barRef}
      dir="ltr"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-[#0c111b] via-[#0c111b]/85 to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-5 sm:mx-auto sm:max-w-4xl sm:bg-none sm:px-6 sm:py-0"
    >
      <div className="flex items-end justify-between">
        {/* زر AI */}
        <div className="pointer-events-auto relative">
          <ResponsiveMenu
            open={aiOpen}
            onClose={() => setAiOpen(false)}
            title="مساعد الكتابة الذكي"
            desktopClassName="bottom-14 left-0 w-64"
          >
            <div className="space-y-1.5 sm:space-y-1">
              {aiLoading && (
                <div className="flex items-center gap-2 rounded-xl bg-violet-500/10 px-3 py-2 text-xs text-violet-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  جاري تنفيذ الأمر...
                </div>
              )}
              {[
                { id: 'outline', label: 'توليد هيكل مقال جاهز', icon: FileText },
                { id: 'bullets', label: 'تلخيص الفقرات إلى نقاط', icon: ListChecks },
                { id: 'conclusion', label: 'إضافة خاتمة احترافية', icon: Sparkle },
                { id: 'polish', label: 'تنظيف وترتيب المسافات', icon: Wand2 },
              ].map((act) => (
                <button
                  key={act.id}
                  type="button"
                  disabled={aiLoading}
                  onClick={() => triggerAi(act.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-3 text-sm font-medium text-slate-200 transition hover:bg-violet-500/15 hover:text-white active:scale-[0.98] disabled:opacity-50 sm:border-none sm:bg-transparent sm:py-2 sm:text-xs"
                >
                  <act.icon className="h-4 w-4 text-violet-400" />
                  {act.label}
                </button>
              ))}
            </div>
          </ResponsiveMenu>

          <button
            type="button"
            onClick={() => {
              setConfirmClear(false);
              setAiOpen((o) => !o);
            }}
            title="مساعد AI"
            className={`group flex h-12 w-12 items-center justify-center rounded-full border shadow-[0_8px_25px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-200 active:scale-95 ${
              aiOpen
                ? 'border-violet-400/60 bg-violet-500/25 text-white'
                : 'border-white/10 bg-[#121926]/95 text-slate-200 hover:border-violet-400/40'
            }`}
          >
            <span className="relative flex items-center font-semibold tracking-tight">
              <Sparkles className="absolute -left-2.5 -top-2 h-3 w-3 text-violet-400 transition group-hover:rotate-12" />
              <span className="text-[15px]">Ai</span>
            </span>
          </button>
        </div>

        {/* شريط الإحصائيات والاتجاه (يظهر بشكل مدمج على الجوال وكامل على البي سي) */}
        <div
          dir="rtl"
          className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/10 bg-[#121926]/90 px-3.5 py-2 text-xs text-slate-400 shadow-xl backdrop-blur-xl sm:gap-3 sm:px-4"
        >
          <span>
            <strong className="text-slate-200">{stats.words}</strong> كلمة
          </span>
          <span className="hidden h-3 w-px bg-white/10 sm:inline-block" />
          <span className="hidden sm:inline">
            <strong className="text-slate-200">{stats.chars}</strong> حرف
          </span>
          <span className="hidden h-3 w-px bg-white/10 sm:inline-block" />
          <span className="hidden sm:inline">~{stats.readingMinutes} د قراءة</span>
          <span className="h-3 w-px bg-white/10" />
          <button
            type="button"
            onClick={onToggleDir}
            title="تغيير اتجاه المقال"
            className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-medium text-sky-300 active:scale-95 hover:bg-white/10"
          >
            <Languages className="h-3 w-3" />
            {dir.toUpperCase()}
          </button>
        </div>

        {/* أزرار الحذف والمعاينة/الإرسال */}
        <div className="pointer-events-auto relative flex items-center gap-2 sm:gap-2.5">
          <ResponsiveMenu
            open={confirmClear}
            onClose={() => setConfirmClear(false)}
            title="تأكيد المسح"
            desktopClassName="bottom-14 right-14 w-56 p-3"
          >
            <p className="mb-3 text-sm text-slate-200 sm:text-xs">
              هل أنت متأكد من مسح محتوى المقال بالكامل؟
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="flex-1 rounded-xl bg-rose-500 py-2.5 text-sm font-semibold text-white active:scale-95 sm:py-1.5 sm:text-xs"
              >
                نعم، امسح
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="flex-1 rounded-xl bg-white/10 py-2.5 text-sm text-slate-300 active:scale-95 sm:py-1.5 sm:text-xs"
              >
                إلغاء
              </button>
            </div>
          </ResponsiveMenu>

          <button
            type="button"
            onClick={() => {
              setAiOpen(false);
              setConfirmClear((c) => !c);
            }}
            title="مسح المقال"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-[#121926]/95 text-slate-300 shadow-[0_8px_25px_rgba(0,0,0,0.45)] backdrop-blur-xl transition active:scale-95 hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-300"
          >
            <Trash2 className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onOpenPreview}
            title="معاينة ونشر المقال"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-[0_8px_25px_rgba(56,189,248,0.45)] transition active:scale-95 hover:brightness-110"
          >
            <Send className="h-5 w-5 -translate-x-0.5 translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}