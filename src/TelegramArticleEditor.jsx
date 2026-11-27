import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { Plus } from "lucide-react"
import TopToolbar from "./TopToolbar"
import BlockRenderer from "./BlockRenderer"
import BottomBar from "./BottomBar"
import PreviewModal from "./PreviewModal"
import {
  INITIAL_DOCUMENT,
  createBlock,
  getDocumentStats,
  runLocalAiAction,
  uid,
} from "./editorUtils"

export default function TelegramArticleEditor() {
  useEffect(() => {
    const tg = window.Telegram?.WebApp
    if (tg) {
      tg.ready()
      tg.expand() // فتح التطبيق بملء الشاشة
      tg.setHeaderColor("#0c111b") // توحيد لون الشريط العلوي مع تصميمك
    }
  }, [])
  const [history, setHistory] = useState({
    past: [],
    present: INITIAL_DOCUMENT,
    future: [],
  })
  const [activeBlockId, setActiveBlockId] = useState(
    INITIAL_DOCUMENT.blocks[0].id,
  )
  const [syncTick, setSyncTick] = useState(0)
  const [previewOpen, setPreviewOpen] = useState(false)

  const editableRefs = useRef({})
  const savedRangeRef = useRef(null)
  const doc = history.present

  const commit = useCallback((updater, forceSync = false) => {
    setHistory((prev) => {
      const next =
        typeof updater === "function" ? updater(prev.present) : updater
      return {
        past: [...prev.past.slice(-40), prev.present],
        present: next,
        future: [],
      }
    })
    if (forceSync) setSyncTick((t) => t + 1)
  }, [])

  const updateSilent = useCallback((updater) => {
    setHistory((prev) => ({
      ...prev,
      present: typeof updater === "function" ? updater(prev.present) : updater,
    }))
  }, [])

  // حفظ التحديد قبل فتح القوائم السفلية على الجوال
  const saveSelection = useCallback(() => {
    const sel = window.getSelection()
    if (sel && sel.rangeCount > 0) {
      const el = editableRefs.current[activeBlockId]
      if (el && el.contains(sel.anchorNode)) {
        savedRangeRef.current = sel.getRangeAt(0).cloneRange()
      }
    }
  }, [activeBlockId])

  const restoreSelection = useCallback((el) => {
    el.focus()
    if (
      savedRangeRef.current &&
      el.contains(savedRangeRef.current.startContainer)
    ) {
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(savedRangeRef.current)
    }
  }, [])

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (!prev.past.length) return prev
      const previous = prev.past[prev.past.length - 1]
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future],
      }
    })
    setSyncTick((t) => t + 1)
  }, [])

  const handleRedo = useCallback(() => {
    setHistory((prev) => {
      if (!prev.future.length) return prev
      const next = prev.future[0]
      return {
        past: [...prev.past, prev.present],
        present: next,
        future: prev.future.slice(1),
      }
    })
    setSyncTick((t) => t + 1)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "z" &&
        !e.shiftKey
      ) {
        e.preventDefault()
        handleUndo()
      } else if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === "y" ||
          (e.shiftKey && e.key.toLowerCase() === "z"))
      ) {
        e.preventDefault()
        handleRedo()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [handleUndo, handleRedo])

  const registerEditableRef = useCallback((id, el) => {
    if (el) editableRefs.current[id] = el
    else delete editableRefs.current[id]
  }, [])

  const focusBlock = (id) => {
    setActiveBlockId(id)
    requestAnimationFrame(() => {
      editableRefs.current[id]?.focus()
    })
  }

  const handleInsertBlock = (type, overrides = {}) => {
    const newBlock = createBlock(type, overrides)
    commit((prev) => {
      const idx = prev.blocks.findIndex((b) => b.id === activeBlockId)
      const insertAt = idx === -1 ? prev.blocks.length : idx + 1
      const blocks = [...prev.blocks]
      blocks.splice(insertAt, 0, newBlock)
      return { ...prev, blocks }
    }, true)
    focusBlock(newBlock.id)
  }

  const handleTransformActiveBlock = (newType) => {
    const textTypes = ["paragraph", "heading1", "heading2", "quote"]
    const current = doc.blocks.find((b) => b.id === activeBlockId)
    if (current && textTypes.includes(current.type)) {
      commit(
        (prev) => ({
          ...prev,
          blocks: prev.blocks.map((b) =>
            b.id === activeBlockId ? { ...b, type: newType } : b,
          ),
        }),
        true,
      )
      focusBlock(activeBlockId)
    } else {
      handleInsertBlock(newType)
    }
  }

  const handleApplyInlineFormat = (cmd) => {
    const el = editableRefs.current[activeBlockId]
    if (!el) return
    restoreSelection(el)

    if (cmd === "code" || cmd === "spoiler") {
      const sel = window.getSelection()
      const selected =
        sel?.toString() || (cmd === "spoiler" ? "نص مخفي" : "code")
      const snippet =
        cmd === "spoiler"
          ? `<span class="tg-spoiler">${selected}</span>&nbsp;`
          : `<code class="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-sky-300">${selected}</code>&nbsp;`
      document.execCommand("insertHTML", false, snippet)
    } else {
      document.execCommand(cmd, false, null)
    }

    const updatedHtml = el.innerHTML
    commit((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === activeBlockId ? { ...b, html: updatedHtml } : b,
      ),
    }))
  }

  const handleInsertEmoji = (emoji) => {
    const el = editableRefs.current[activeBlockId]
    if (el) {
      restoreSelection(el)
      document.execCommand("insertText", false, emoji)
      const updatedHtml = el.innerHTML
      commit((prev) => ({
        ...prev,
        blocks: prev.blocks.map((b) =>
          b.id === activeBlockId ? { ...b, html: updatedHtml } : b,
        ),
      }))
    } else {
      handleInsertBlock("paragraph", { html: emoji })
    }
  }

  const handleUpdateBlock = (id, patch, recordHistory = false) => {
    const fn = (prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    })
    if (recordHistory) commit(fn)
    else updateSilent(fn)
  }

  const handleMoveBlock = (index, delta) => {
    commit((prev) => {
      const target = index + delta
      if (target < 0 || target >= prev.blocks.length) return prev
      const blocks = [...prev.blocks]
      ;[blocks[index], blocks[target]] = [blocks[target], blocks[index]]
      return { ...prev, blocks }
    }, true)
  }

  const handleDuplicateBlock = (index) => {
    const source = doc.blocks[index]
    const clone = { ...JSON.parse(JSON.stringify(source)), id: uid() }
    commit((prev) => {
      const blocks = [...prev.blocks]
      blocks.splice(index + 1, 0, clone)
      return { ...prev, blocks }
    }, true)
    focusBlock(clone.id)
  }

  const handleDeleteBlock = (id) => {
    commit((prev) => {
      const remaining = prev.blocks.filter((b) => b.id !== id)
      return {
        ...prev,
        blocks: remaining.length ? remaining : [createBlock("paragraph")],
      }
    }, true)
  }

  const handleClearAll = () => {
    const fresh = {
      ...INITIAL_DOCUMENT,
      dir: doc.dir,
      blocks: [createBlock("paragraph")],
    }
    commit(fresh, true)
    setActiveBlockId(fresh.blocks[0].id)
  }

  const stats = useMemo(() => getDocumentStats(doc), [doc])

  return (
    <div className="relative min-h-[100dvh] bg-[#0c111b] pb-32 text-slate-100 selection:bg-sky-500/30 selection:text-white">
      {/* توهج خلفي خفيف */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-120px] h-[260px] w-[420px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[110px] sm:h-[340px] sm:w-[640px]" />
        <div className="absolute bottom-[-120px] right-[-80px] h-[240px] w-[320px] rounded-full bg-violet-500/10 blur-[100px] sm:h-[280px] sm:w-[420px]" />
      </div>

      {/* الشريط العلوي */}
      <TopToolbar
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onApplyInlineFormat={handleApplyInlineFormat}
        onInsertBlock={handleInsertBlock}
        onTransformActiveBlock={handleTransformActiveBlock}
        onInsertEmoji={handleInsertEmoji}
        onBeforeOpenMenu={saveSelection}
      />

      {/* مساحة التحرير: Full-bleed على الجوال، وكارد مؤطر على البي سي */}
      <main
        dir={doc.dir}
        className="relative z-10 mx-auto w-full max-w-3xl px-2 pt-4 sm:mt-6 sm:px-6 sm:pt-0"
      >
        <div className="px-2 py-2 sm:rounded-3xl sm:border sm:border-white/[0.06] sm:bg-[#111827]/55 sm:p-9 sm:shadow-[0_20px_60px_rgba(0,0,0,0.4)] sm:backdrop-blur-md">
          {/* العنوان والوصف */}
          <div className="mb-5 space-y-2 border-b border-white/[0.07] px-2 pb-5 sm:mb-7 sm:px-0 sm:pb-6">
            <input
              type="text"
              dir="auto"
              value={doc.title}
              placeholder="عنوان المقال..."
              onChange={(e) =>
                updateSilent((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full bg-transparent text-2xl font-extrabold tracking-tight text-white placeholder:text-slate-600 outline-none sm:text-4xl"
            />
            <input
              type="text"
              dir="auto"
              value={doc.subtitle}
              placeholder="وصف مختصر أو اسم الكاتب (اختياري)..."
              onChange={(e) =>
                updateSilent((prev) => ({ ...prev, subtitle: e.target.value }))
              }
              className="w-full bg-transparent text-base text-slate-400 placeholder:text-slate-600 outline-none"
            />
          </div>

          {/* البلوكات */}
          <div className="space-y-3">
            {doc.blocks.map((block, index) => (
              <BlockRenderer
                key={block.id}
                block={block}
                index={index}
                total={doc.blocks.length}
                isActive={activeBlockId === block.id}
                syncTick={syncTick}
                onFocus={() => setActiveBlockId(block.id)}
                onChange={(patch, record) =>
                  handleUpdateBlock(block.id, patch, record)
                }
                onMove={(delta) => handleMoveBlock(index, delta)}
                onDuplicate={() => handleDuplicateBlock(index)}
                onDelete={() => handleDeleteBlock(block.id)}
                onEnterAfter={() => handleInsertBlock("paragraph")}
                onSelectionSave={saveSelection}
                registerEditableRef={registerEditableRef}
              />
            ))}
          </div>

          {/* زر سريع لإضافة فقرة */}
          <button
            type="button"
            onClick={() => handleInsertBlock("paragraph")}
            className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-white/10 py-3.5 text-sm text-slate-400 transition active:scale-[0.99] active:bg-white/[0.04] sm:py-3 sm:text-xs sm:text-slate-500 sm:hover:border-sky-400/30 sm:hover:bg-white/[0.02] sm:hover:text-sky-300"
          >
            <Plus className="h-4 w-4" />
            إضافة فقرة جديدة
          </button>
        </div>
      </main>

      {/* الشريط السفلي */}
      <BottomBar
        stats={stats}
        dir={doc.dir}
        onToggleDir={() =>
          commit(
            (prev) => ({ ...prev, dir: prev.dir === "rtl" ? "ltr" : "rtl" }),
            true,
          )
        }
        onAiAction={(action) =>
          commit((prev) => runLocalAiAction(action, prev), true)
        }
        onClearAll={handleClearAll}
        onOpenPreview={() => setPreviewOpen(true)}
      />

      {/* المعاينة */}
      {previewOpen && (
        <PreviewModal doc={doc} onClose={() => setPreviewOpen(false)} />
      )}
    </div>
  )
}
