import { useEffect, useRef } from 'react';
import {
  ChevronUp,
  ChevronDown,
  Copy,
  Trash2,
  Plus,
  ExternalLink,
  Check,
  X,
  Sigma,
  Terminal,
} from 'lucide-react';
import { MATH_SYMBOLS, uid } from './editorUtils';

const BLOCK_LABELS = {
  paragraph: 'فقرة',
  heading1: 'عنوان رئيسي',
  heading2: 'عنوان فرعي',
  quote: 'اقتباس',
  callout: 'ملاحظة',
  list: 'قائمة',
  table: 'جدول',
  image: 'صورة',
  link: 'رابط',
  math: 'معادلة',
  code: 'كود',
  divider: 'فاصل',
};

function RichEditable({
  html,
  syncTick,
  placeholder,
  className,
  onFocus,
  onChange,
  onEnter,
  onBackspaceEmpty,
  onSelectionSave,
  registerRef,
}) {
  const elRef = useRef(null);

  useEffect(() => {
    registerRef?.(elRef.current);
    return () => registerRef?.(null);
  }, [registerRef]);

  useEffect(() => {
    if (elRef.current && elRef.current.innerHTML !== html) {
      elRef.current.innerHTML = html || '';
    }
  }, [syncTick]);

  return (
    <div
      ref={elRef}
      contentEditable
      suppressContentEditableWarning
      dir="auto"
      data-placeholder={placeholder}
      onFocus={onFocus}
      onKeyUp={onSelectionSave}
      onMouseUp={onSelectionSave}
      onTouchEnd={onSelectionSave}
      onInput={(e) => onChange(e.currentTarget.innerHTML)}
      onClick={(e) => {
        if (e.target.classList?.contains('tg-spoiler')) {
          e.target.classList.toggle('revealed');
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          onEnter?.();
        } else if (e.key === 'Backspace' && !e.currentTarget.textContent.trim()) {
          onBackspaceEmpty?.(e);
        }
      }}
      className={`editable-placeholder outline-none ${className}`}
    />
  );
}

export default function BlockRenderer({
  block,
  index,
  total,
  isActive,
  syncTick,
  onFocus,
  onChange,
  onMove,
  onDuplicate,
  onDelete,
  onEnterAfter,
  onSelectionSave,
  registerEditableRef,
}) {
  const renderContent = () => {
    switch (block.type) {
      case 'heading1':
        return (
          <RichEditable
            html={block.html}
            syncTick={syncTick}
            placeholder="عنوان رئيسي..."
            className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            onFocus={onFocus}
            onChange={(html) => onChange({ html })}
            onEnter={onEnterAfter}
            onSelectionSave={onSelectionSave}
            registerRef={(el) => registerEditableRef(block.id, el)}
          />
        );

      case 'heading2':
        return (
          <RichEditable
            html={block.html}
            syncTick={syncTick}
            placeholder="عنوان فرعي..."
            className="text-xl font-semibold text-sky-100"
            onFocus={onFocus}
            onChange={(html) => onChange({ html })}
            onEnter={onEnterAfter}
            onSelectionSave={onSelectionSave}
            registerRef={(el) => registerEditableRef(block.id, el)}
          />
        );

      case 'quote':
        return (
          <div className="rounded-2xl border-s-4 border-sky-400 bg-sky-500/[0.08] px-4 py-3">
            <RichEditable
              html={block.html}
              syncTick={syncTick}
              placeholder="اكتب اقتباساً مميزاً هنا..."
              className="text-base italic leading-relaxed text-slate-200"
              onFocus={onFocus}
              onChange={(html) => onChange({ html })}
              onEnter={onEnterAfter}
              onSelectionSave={onSelectionSave}
              registerRef={(el) => registerEditableRef(block.id, el)}
            />
          </div>
        );

      case 'callout':
        return (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-500/10 to-violet-500/5 p-3.5 sm:p-4">
            <button
              type="button"
              onClick={() => {
                const icons = ['💡', '✨', '⚠️', '📌', '🔥'];
                const next = icons[(icons.indexOf(block.emoji) + 1) % icons.length];
                onChange({ emoji: next }, true);
              }}
              title="تغيير الأيقونة"
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 text-xl active:scale-95"
            >
              {block.emoji}
            </button>
            <div className="min-w-0 flex-1">
              <RichEditable
                html={block.html}
                syncTick={syncTick}
                placeholder="أضف ملاحظة مهمة..."
                className="text-base leading-relaxed text-slate-100"
                onFocus={onFocus}
                onChange={(html) => onChange({ html })}
                onEnter={onEnterAfter}
                onSelectionSave={onSelectionSave}
                registerRef={(el) => registerEditableRef(block.id, el)}
              />
            </div>
          </div>
        );

      case 'list':
        return (
          <div className="space-y-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 sm:p-3.5">
            {block.items.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-2.5">
                {block.style === 'checklist' ? (
                  <button
                    type="button"
                    onClick={() => {
                      const items = block.items.map((it) =>
                        it.id === item.id ? { ...it, checked: !it.checked } : it
                      );
                      onChange({ items }, true);
                    }}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition active:scale-95 sm:h-5 sm:w-5 ${
                      item.checked
                        ? 'border-sky-400 bg-sky-500 text-white'
                        : 'border-slate-500 hover:border-sky-400'
                    }`}
                  >
                    {item.checked && <Check className="h-3.5 w-3.5" />}
                  </button>
                ) : block.style === 'numbered' ? (
                  <span className="w-6 shrink-0 text-center font-mono text-sm font-semibold text-sky-400">
                    {idx + 1}.
                  </span>
                ) : (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-violet-400" />
                )}

                <input
                  type="text"
                  dir="auto"
                  value={item.text}
                  onFocus={onFocus}
                  placeholder="عنصر في القائمة..."
                  onChange={(e) => {
                    const items = block.items.map((it) =>
                      it.id === item.id ? { ...it, text: e.target.value } : it
                    );
                    onChange({ items });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const copy = [...block.items];
                      copy.splice(idx + 1, 0, { id: uid(), text: '', checked: false });
                      onChange({ items: copy }, true);
                    } else if (e.key === 'Backspace' && !item.text && block.items.length > 1) {
                      e.preventDefault();
                      onChange({ items: block.items.filter((it) => it.id !== item.id) }, true);
                    }
                  }}
                  className={`min-w-0 flex-1 bg-transparent py-1 text-base outline-none ${
                    item.checked ? 'text-slate-500 line-through' : 'text-slate-100'
                  }`}
                />

                {block.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({ items: block.items.filter((it) => it.id !== item.id) }, true)
                    }
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 active:bg-rose-500/15 active:text-rose-400 sm:h-7 sm:w-7 sm:hover:text-rose-400"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                onChange({ items: [...block.items, { id: uid(), text: '', checked: false }] }, true)
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] px-3 py-2 text-xs font-medium text-sky-300 active:scale-95 sm:bg-transparent sm:px-2 sm:py-1 sm:text-slate-400 sm:hover:bg-white/5 sm:hover:text-sky-300"
            >
              <Plus className="h-3.5 w-3.5" />
              إضافة عنصر
            </button>
          </div>
        );

      case 'table':
        return (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101724]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-base sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.04]">
                    {block.headers.map((h, ci) => (
                      <th
                        key={ci}
                        className="min-w-[115px] border-e border-white/10 p-0 last:border-e-0"
                      >
                        <input
                          type="text"
                          dir="auto"
                          value={h}
                          onFocus={onFocus}
                          onChange={(e) => {
                            const headers = [...block.headers];
                            headers[ci] = e.target.value;
                            onChange({ headers });
                          }}
                          className="w-full bg-transparent px-3 py-2.5 font-semibold text-sky-200 outline-none focus:bg-sky-500/10"
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, ri) => (
                    <tr key={ri} className="border-b border-white/5 last:border-b-0">
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className="min-w-[115px] border-e border-white/5 p-0 last:border-e-0"
                        >
                          <input
                            type="text"
                            dir="auto"
                            value={cell}
                            placeholder="..."
                            onFocus={onFocus}
                            onChange={(e) => {
                              const rows = block.rows.map((r, rIdx) =>
                                rIdx === ri
                                  ? r.map((c, cIdx) => (cIdx === ci ? e.target.value : c))
                                  : r
                              );
                              onChange({ rows });
                            }}
                            className="w-full bg-transparent px-3 py-2.5 text-slate-200 outline-none focus:bg-white/[0.04]"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-white/[0.02] px-3 py-2.5 text-xs">
              <button
                type="button"
                onClick={() =>
                  onChange({ rows: [...block.rows, Array(block.headers.length).fill('')] }, true)
                }
                className="inline-flex items-center gap-1 rounded-xl bg-white/5 px-3 py-1.5 text-slate-200 active:scale-95 hover:bg-white/10"
              >
                <Plus className="h-3.5 w-3.5" /> صف
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange(
                    {
                      headers: [...block.headers, `العمود ${block.headers.length + 1}`],
                      rows: block.rows.map((r) => [...r, '']),
                    },
                    true
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl bg-white/5 px-3 py-1.5 text-slate-200 active:scale-95 hover:bg-white/10"
              >
                <Plus className="h-3.5 w-3.5" /> عمود
              </button>
              {block.rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange({ rows: block.rows.slice(0, -1) }, true)}
                  className="rounded-xl px-2.5 py-1.5 text-rose-400 active:bg-rose-500/15"
                >
                  حذف آخر صف
                </button>
              )}
            </div>
          </div>
        );

      case 'image':
        return (
          <figure className="overflow-hidden rounded-2xl border border-white/10 bg-[#101724]">
            <img
              src={block.url}
              alt={block.caption || 'صورة المقال'}
              className="max-h-[380px] w-full object-cover sm:max-h-[440px]"
            />
            <figcaption className="border-t border-white/10 px-3 py-2.5">
              <input
                type="text"
                dir="auto"
                value={block.caption}
                onFocus={onFocus}
                placeholder="أضف تعليقاً أسفل الصورة..."
                onChange={(e) => onChange({ caption: e.target.value })}
                className="w-full bg-transparent text-center text-sm text-slate-300 outline-none placeholder:text-slate-500 sm:text-xs"
              />
            </figcaption>
          </figure>
        );

      case 'link':
        return (
          <a
            href={block.url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-3 rounded-2xl border border-sky-400/20 bg-gradient-to-r from-sky-500/10 to-indigo-500/5 p-3.5 transition hover:border-sky-400/45 sm:p-4"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-sky-300">
                {block.title || block.url}
              </p>
              {block.description && (
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">{block.description}</p>
              )}
              <p dir="ltr" className="mt-1 truncate text-[11px] text-slate-500">
                {block.url}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
              <ExternalLink className="h-4 w-4" />
            </div>
          </a>
        );

      case 'math':
        return (
          <div className="space-y-3 rounded-2xl border border-violet-400/20 bg-[#111726] p-3.5 sm:p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300">
                <Sigma className="h-3.5 w-3.5" /> معادلة رياضية
              </span>
              <div dir="ltr" className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                {MATH_SYMBOLS.slice(0, 12).map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => onChange({ expression: `${block.expression}${sym}` }, true)}
                    className="flex h-8 min-w-[32px] shrink-0 items-center justify-center rounded-lg bg-white/5 text-sm text-slate-200 active:bg-violet-500/35 sm:h-6 sm:min-w-[24px] sm:text-xs"
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              dir="ltr"
              value={block.expression}
              onFocus={onFocus}
              onChange={(e) => onChange({ expression: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-3 text-center font-serif text-lg tracking-wide text-violet-100 outline-none focus:border-violet-400 sm:text-xl"
            />
            <input
              type="text"
              dir="auto"
              value={block.note}
              placeholder="توضيح اختياري للمعادلة..."
              onChange={(e) => onChange({ note: e.target.value })}
              className="w-full bg-transparent text-sm text-slate-400 outline-none sm:text-xs"
            />
          </div>
        );

      case 'code':
        return (
          <div dir="ltr" className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0f18]">
            <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                <Terminal className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
              </div>
              <select
                value={block.language}
                onChange={(e) => onChange({ language: e.target.value }, true)}
                className="rounded-lg border border-white/10 bg-[#141c2b] px-2.5 py-1 text-xs text-slate-200 outline-none"
              >
                {['javascript', 'typescript', 'python', 'cpp', 'sql', 'bash', 'html', 'css'].map(
                  (lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  )
                )}
              </select>
            </div>
            <textarea
              rows={Math.max(3, (block.code || '').split('\n').length)}
              value={block.code}
              onFocus={onFocus}
              spellCheck={false}
              placeholder="// اكتب الكود هنا..."
              onChange={(e) => onChange({ code: e.target.value })}
              className="w-full resize-none overflow-x-auto bg-transparent p-3.5 font-mono text-sm leading-relaxed text-emerald-300 outline-none sm:p-4"
            />
          </div>
        );

      case 'divider':
        return (
          <div className="flex items-center justify-center py-3">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          </div>
        );

      default:
        return (
          <RichEditable
            html={block.html}
            syncTick={syncTick}
            placeholder="ابدأ الكتابة هنا... أو اختر عنصراً من الشريط العلوي"
            className="text-base leading-8 text-slate-200 sm:text-[17px]"
            onFocus={onFocus}
            onChange={(html) => onChange({ html })}
            onEnter={onEnterAfter}
            onSelectionSave={onSelectionSave}
            onBackspaceEmpty={(e) => {
              if (total > 1) {
                e.preventDefault();
                onDelete();
              }
            }}
            registerRef={(el) => registerEditableRef(block.id, el)}
          />
        );
    }
  };

  return (
    <div
      onClick={onFocus}
      className={`group relative rounded-2xl px-2.5 py-2 transition-all duration-150 sm:px-3 ${
        isActive ? 'bg-white/[0.03] ring-1 ring-white/10' : 'hover:bg-white/[0.015]'
      }`}
    >
      {/* شريط التحكم للبلوك: يظهر بوضوح باللمس على الجوال عند التفعيل، وبالتمرير على البي سي */}
      <div
        className={`mb-2 flex items-center justify-between transition-opacity duration-150 sm:mb-0 ${
          isActive
            ? 'flex opacity-100 sm:absolute sm:-top-3.5 sm:left-3 sm:z-20'
            : 'hidden sm:absolute sm:-top-3.5 sm:left-3 sm:z-20 sm:flex sm:opacity-0 sm:group-hover:opacity-100'
        }`}
      >
        <span className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-slate-400 sm:hidden">
          {BLOCK_LABELS[block.type] || 'بلوك'}
        </span>

        <div
          dir="ltr"
          className="flex items-center gap-0.5 rounded-full border border-white/10 bg-[#141d2c]/95 px-1.5 py-0.5 shadow-lg"
        >
          <button
            type="button"
            disabled={index === 0}
            onClick={(e) => {
              e.stopPropagation();
              onMove(-1);
            }}
            title="تحريك للأعلى"
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 active:bg-white/15 sm:h-6 sm:w-6 sm:hover:bg-white/10 sm:hover:text-white disabled:opacity-25"
          >
            <ChevronUp className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={(e) => {
              e.stopPropagation();
              onMove(1);
            }}
            title="تحريك للأسفل"
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 active:bg-white/15 sm:h-6 sm:w-6 sm:hover:bg-white/10 sm:hover:text-white disabled:opacity-25"
          >
            <ChevronDown className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
            title="تكرار البلوك"
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 active:bg-white/15 sm:h-6 sm:w-6 sm:hover:bg-white/10 sm:hover:text-sky-300"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            title="حذف البلوك"
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 active:bg-rose-500/20 active:text-rose-400 sm:h-6 sm:w-6 sm:hover:bg-rose-500/20 sm:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {renderContent()}
    </div>
  );
}