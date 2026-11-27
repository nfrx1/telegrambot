import { useState, useEffect } from 'react';
import { X, Copy, Check, ExternalLink, FileCode } from 'lucide-react';
import { exportToMarkdown } from './editorUtils';

export default function PreviewModal({ doc, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const handleCopyMarkdown = async () => {
    await navigator.clipboard.writeText(exportToMarkdown(doc));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-md sm:items-center sm:p-4"
    >
      <div
        dir={doc.dir}
        onClick={(e) => e.stopPropagation()}
        className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#0f1623] sm:h-auto sm:max-h-[88vh] sm:max-w-2xl sm:rounded-3xl sm:border sm:border-white/10 sm:shadow-2xl"
      >
        {/* الرأس */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#121a29] px-4 pt-[max(0.85rem,env(safe-area-inset-top))] pb-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]" />
            <h3 className="text-sm font-semibold text-white">معاينة المقال</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-slate-200 active:scale-95 hover:bg-sky-500/20 hover:text-sky-300 sm:py-1.5"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? 'تم النسخ!' : 'نسخ Markdown'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-slate-300 active:scale-95 hover:bg-white/10 hover:text-white sm:h-8 sm:w-8 sm:bg-transparent"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* محتوى المقال */}
        <article className="flex-1 space-y-5 overflow-y-auto px-5 py-6 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-9 sm:py-7">
          {doc.title && (
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {doc.title}
            </h1>
          )}
          {doc.subtitle && <p className="text-sm text-slate-400 sm:text-base">{doc.subtitle}</p>}

          <div className="space-y-4">
            {doc.blocks.map((b) => {
              switch (b.type) {
                case 'heading1':
                  return (
                    <h2
                      key={b.id}
                      className="pt-2 text-xl font-bold text-white sm:text-2xl"
                      dangerouslySetInnerHTML={{ __html: b.html }}
                    />
                  );
                case 'heading2':
                  return (
                    <h3
                      key={b.id}
                      className="text-lg font-semibold text-sky-200 sm:text-xl"
                      dangerouslySetInnerHTML={{ __html: b.html }}
                    />
                  );
                case 'quote':
                  return (
                    <blockquote
                      key={b.id}
                      className="rounded-xl border-s-4 border-sky-400 bg-sky-500/10 px-4 py-3 italic text-slate-200"
                      dangerouslySetInnerHTML={{ __html: b.html }}
                    />
                  );
                case 'callout':
                  return (
                    <div
                      key={b.id}
                      className="flex gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/10 p-4 text-sm text-slate-100"
                    >
                      <span className="text-lg">{b.emoji}</span>
                      <div dangerouslySetInnerHTML={{ __html: b.html }} />
                    </div>
                  );
                case 'list':
                  return (
                    <ul key={b.id} className="space-y-2 text-slate-200">
                      {b.items.map((it, idx) => (
                        <li key={it.id} className="flex items-start gap-2">
                          <span className="text-sky-400">
                            {b.style === 'numbered'
                              ? `${idx + 1}.`
                              : b.style === 'checklist'
                              ? it.checked
                                ? '☑'
                                : '☐'
                              : '•'}
                          </span>
                          <span className={it.checked ? 'text-slate-500 line-through' : ''}>
                            {it.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  );
                case 'table':
                  return (
                    <div key={b.id} className="overflow-x-auto rounded-xl border border-white/10">
                      <table className="w-full text-sm">
                        <thead className="bg-white/5 text-sky-200">
                          <tr>
                            {b.headers.map((h, i) => (
                              <th
                                key={i}
                                className="whitespace-nowrap border-b border-white/10 px-3 py-2 text-start"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {b.rows.map((r, ri) => (
                            <tr key={ri} className="border-b border-white/5">
                              {r.map((c, ci) => (
                                <td key={ci} className="px-3 py-2 text-slate-300">
                                  {c}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                case 'image':
                  return (
                    <figure key={b.id} className="space-y-2">
                      <img src={b.url} alt={b.caption} className="w-full rounded-2xl object-cover" />
                      {b.caption && (
                        <figcaption className="text-center text-xs text-slate-400">
                          {b.caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                case 'link':
                  return (
                    <a
                      key={b.id}
                      href={b.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-3 rounded-2xl border border-sky-400/25 bg-sky-500/10 p-3.5 text-sky-300 hover:bg-sky-500/15"
                    >
                      <span className="truncate">{b.title || b.url}</span>
                      <ExternalLink className="h-4 w-4 shrink-0" />
                    </a>
                  );
                case 'math':
                  return (
                    <div
                      key={b.id}
                      dir="ltr"
                      className="overflow-x-auto rounded-2xl border border-violet-400/20 bg-violet-500/10 p-4 text-center font-serif text-lg text-violet-100 sm:text-xl"
                    >
                      {b.expression}
                      {b.note && <p className="mt-1 font-sans text-xs text-slate-400">{b.note}</p>}
                    </div>
                  );
                case 'code':
                  return (
                    <pre
                      key={b.id}
                      dir="ltr"
                      className="overflow-x-auto rounded-2xl border border-white/10 bg-black/50 p-4 font-mono text-xs text-emerald-300"
                    >
                      <div className="mb-2 flex items-center gap-1.5 text-[10px] uppercase text-slate-500">
                        <FileCode className="h-3 w-3" /> {b.language}
                      </div>
                      <code>{b.code}</code>
                    </pre>
                  );
                case 'divider':
                  return <hr key={b.id} className="border-white/10" />;
                default:
                  return (
                    <p
                      key={b.id}
                      className="leading-8 text-slate-200"
                      onClick={(e) => {
                        if (e.target.classList?.contains('tg-spoiler')) {
                          e.target.classList.toggle('revealed');
                        }
                      }}
                      dangerouslySetInnerHTML={{ __html: b.html }}
                    />
                  );
              }
            })}
          </div>
        </article>
      </div>
    </div>
  );
}