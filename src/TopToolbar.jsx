import { useState, useRef, useEffect } from "react"
import {
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  EyeOff,
  List,
  ListOrdered,
  CheckSquare,
  Table2,
  Link2,
  Image as ImageIcon,
  Sigma,
  Smile,
  Heading1,
  Heading2,
  Quote,
  Pilcrow,
  Lightbulb,
  Minus,
  Upload,
  FileCode2,
} from "lucide-react"
import { EMOJI_GROUPS } from "./editorUtils"
import ResponsiveMenu from "./ResponsiveMenu"

const StarBadge = () => (
  <span className="pointer-events-none absolute bottom-0.5 right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 text-[8px] text-white shadow-[0_0_8px_rgba(168,85,247,0.75)]">
    ★
  </span>
)

export default function TopToolbar({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onApplyInlineFormat,
  onInsertBlock,
  onTransformActiveBlock,
  onInsertEmoji,
  onBeforeOpenMenu,
}) {
  const [openMenu, setOpenMenu] = useState(null)
  const [tableSize, setTableSize] = useState({ r: 2, c: 3 })
  const [linkForm, setLinkForm] = useState({
    title: "",
    url: "",
    description: "",
  })
  const [imageUrl, setImageUrl] = useState("")
  const [imageCaption, setImageCaption] = useState("")
  const [emojiTab, setEmojiTab] = useState("شائع")

  const toolbarRef = useRef(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (window.innerWidth < 640) return
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener("mousedown", handleOutside)
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [])

  const toggleMenu = (name) => {
    onBeforeOpenMenu?.()
    setOpenMenu((prev) => (prev === name ? null : name))
  }

  const handleLinkSubmit = (e) => {
    e.preventDefault()
    if (!linkForm.url.trim()) return
    const safeUrl = /^https?:\/\//i.test(linkForm.url)
      ? linkForm.url.trim()
      : `https://${linkForm.url.trim()}`
    onInsertBlock("link", {
      title: linkForm.title.trim() || safeUrl,
      url: safeUrl,
      description: linkForm.description.trim(),
    })
    setLinkForm({ title: "", url: "", description: "" })
    setOpenMenu(null)
  }

  const handleImageSubmit = (e) => {
    e.preventDefault()
    if (!imageUrl.trim()) return
    onInsertBlock("image", {
      url: imageUrl.trim(),
      caption: imageCaption.trim(),
    })
    setImageUrl("")
    setImageCaption("")
    setOpenMenu(null)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      onInsertBlock("image", {
        url: reader.result,
        caption: file.name.replace(/\.[^.]+$/, ""),
      })
      setOpenMenu(null)
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  const btnBase = (active) =>
    `relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl touch-manipulation transition-all duration-150 sm:h-9 sm:w-9 ${
      active
        ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40"
        : "text-slate-300 hover:bg-white/10 hover:text-white active:scale-95 active:bg-white/15"
    }`

  return (
    <header
      ref={toolbarRef}
      dir="ltr"
      className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#0c111b]/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl sm:top-4 sm:mx-auto sm:max-w-3xl sm:border-none sm:bg-transparent sm:px-3 sm:backdrop-blur-none"
    >
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-3 py-2.5 sm:justify-center sm:overflow-visible sm:p-0">
        {/* Undo / Redo */}
        <div className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-[#121926]/90 p-1 shadow-lg sm:p-1.5 sm:backdrop-blur-xl">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="تراجع (Ctrl+Z)"
            className={`${btnBase(false)} rounded-full disabled:cursor-not-allowed disabled:opacity-30`}
          >
            <Undo2 className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="إعادة (Ctrl+Y)"
            className={`${btnBase(false)} rounded-full disabled:cursor-not-allowed disabled:opacity-30`}
          >
            <Redo2 className="h-[18px] w-[18px]" />
          </button>
        </div>

        {/* شريط الأدوات الأساسي */}
        <div className="relative flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-[#121926]/90 px-2 py-1 shadow-lg sm:px-2.5 sm:py-1.5 sm:backdrop-blur-xl">
          {/* Aa */}
          <div className="relative">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => toggleMenu("text")}
              title="نمط النص"
              className={`${btnBase(openMenu === "text")} w-10 font-semibold tracking-tight`}
            >
              Aa
            </button>

            <ResponsiveMenu
              open={openMenu === "text"}
              onClose={() => setOpenMenu(null)}
              title="نمط النص والبلوكات"
              desktopClassName="left-0 top-12 w-56"
            >
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-1 sm:gap-1">
                {[
                  {
                    type: "heading1",
                    label: "عنوان رئيسي",
                    icon: Heading1,
                    badge: "H1",
                  },
                  {
                    type: "heading2",
                    label: "عنوان فرعي",
                    icon: Heading2,
                    badge: "H2",
                  },
                  {
                    type: "paragraph",
                    label: "فقرة عادية",
                    icon: Pilcrow,
                    badge: "P",
                  },
                  { type: "quote", label: "اقتباس تليجرام", icon: Quote },
                  { type: "callout", label: "بطاقة ملاحظة", icon: Lightbulb },
                  { type: "divider", label: "فاصل خطي", icon: Minus },
                ].map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      if (item.type === "divider" || item.type === "callout") {
                        onInsertBlock(item.type)
                      } else {
                        onTransformActiveBlock(item.type)
                      }
                      setOpenMenu(null)
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3 py-3 text-sm text-slate-200 transition hover:bg-white/10 active:scale-[0.98] sm:border-none sm:bg-transparent sm:py-2"
                  >
                    <span className="flex items-center gap-2.5">
                      <item.icon className="h-4 w-4 text-sky-400" />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </ResponsiveMenu>
          </div>

          {/* B - التنسيق الداخلي */}
          <div className="relative">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => toggleMenu("format")}
              title="تنسيق النص المحدد"
              className={`${btnBase(openMenu === "format")} font-serif text-base font-bold`}
            >
              B
            </button>

            <ResponsiveMenu
              open={openMenu === "format"}
              onClose={() => setOpenMenu(null)}
              title="تنسيق النص المحدد"
              desktopClassName="left-1/2 top-12 -translate-x-1/2 p-1.5"
            >
              <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-1">
                {[
                  { cmd: "bold", icon: Bold, label: "عريض" },
                  { cmd: "italic", icon: Italic, label: "مائل" },
                  { cmd: "underline", icon: Underline, label: "مسطر" },
                  { cmd: "strikeThrough", icon: Strikethrough, label: "مشطوب" },
                  { cmd: "code", icon: Code, label: "كود" },
                  { cmd: "spoiler", icon: EyeOff, label: "تعتيم" },
                ].map((fmt) => (
                  <button
                    key={fmt.cmd}
                    type="button"
                    title={fmt.label}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onApplyInlineFormat(fmt.cmd)
                      setOpenMenu(null)
                    }}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-white/5 bg-white/[0.03] py-3 text-slate-200 transition hover:bg-sky-500/20 hover:text-sky-300 active:scale-95 sm:h-9 sm:w-9 sm:flex-row sm:border-none sm:bg-transparent sm:py-0"
                  >
                    <fmt.icon className="h-4 w-4" />
                    <span className="text-xs sm:hidden">{fmt.label}</span>
                  </button>
                ))}
              </div>
            </ResponsiveMenu>
          </div>

          {/* القوائم */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("list")}
              title="إضافة قائمة"
              className={btnBase(openMenu === "list")}
            >
              <List className="h-[18px] w-[18px]" />
              <StarBadge />
            </button>

            <ResponsiveMenu
              open={openMenu === "list"}
              onClose={() => setOpenMenu(null)}
              title="إضافة قائمة"
              desktopClassName="left-1/2 top-12 w-52 -translate-x-1/2"
            >
              <div className="space-y-1.5 sm:space-y-1">
                {[
                  { style: "bullet", label: "قائمة نقطية", icon: List },
                  {
                    style: "numbered",
                    label: "قائمة مرقمة",
                    icon: ListOrdered,
                  },
                  {
                    style: "checklist",
                    label: "قائمة مهام تفاعلية",
                    icon: CheckSquare,
                  },
                ].map((l) => (
                  <button
                    key={l.style}
                    type="button"
                    onClick={() => {
                      onInsertBlock("list", { style: l.style })
                      setOpenMenu(null)
                    }}
                    className="flex w-full items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-3 text-sm text-slate-200 transition hover:bg-white/10 active:scale-[0.98] sm:border-none sm:bg-transparent sm:py-2"
                  >
                    <l.icon className="h-4 w-4 text-violet-400" />
                    {l.label}
                  </button>
                ))}
              </div>
            </ResponsiveMenu>
          </div>

          {/* الجداول - متوافقة تماماً مع اللمس والماوس */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("table")}
              title="إدراج جدول"
              className={btnBase(openMenu === "table")}
            >
              <Table2 className="h-[18px] w-[18px]" />
              <StarBadge />
            </button>

            <ResponsiveMenu
              open={openMenu === "table"}
              onClose={() => setOpenMenu(null)}
              title="إدراج جدول"
              desktopClassName="left-1/2 top-12 w-56 -translate-x-1/2 p-3"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>اختر الأبعاد</span>
                  <span className="rounded-lg bg-violet-500/20 px-2.5 py-1 font-mono text-violet-300">
                    {tableSize.r} صف × {tableSize.c} عمود
                  </span>
                </div>

                {/* قوالب سريعة للجوال */}
                <div className="grid grid-cols-3 gap-2 sm:hidden">
                  {[
                    { r: 2, c: 2 },
                    { r: 3, c: 3 },
                    { r: 4, c: 3 },
                  ].map((preset) => (
                    <button
                      key={`${preset.r}x${preset.c}`}
                      type="button"
                      onClick={() => {
                        onInsertBlock("table", {
                          rowsCount: preset.r,
                          colsCount: preset.c,
                        })
                        setOpenMenu(null)
                      }}
                      className="rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-200 active:bg-violet-500/25"
                    >
                      {preset.r} × {preset.c}
                    </button>
                  ))}
                </div>

                {/* الشبكة التفاعلية */}
                <div
                  dir="ltr"
                  className="mx-auto grid max-w-[240px] grid-cols-5 gap-2 sm:gap-1.5"
                >
                  {Array.from({ length: 25 }, (_, idx) => {
                    const r = Math.floor(idx / 5) + 1
                    const c = (idx % 5) + 1
                    const active = r <= tableSize.r && c <= tableSize.c
                    return (
                      <button
                        key={idx}
                        type="button"
                        onMouseEnter={() => setTableSize({ r, c })}
                        onClick={() => {
                          if (window.innerWidth < 640) {
                            setTableSize({ r, c })
                          } else {
                            onInsertBlock("table", {
                              rowsCount: r,
                              colsCount: c,
                            })
                            setOpenMenu(null)
                          }
                        }}
                        className={`h-9 w-full rounded-lg border transition sm:h-6 ${
                          active
                            ? "border-violet-400 bg-violet-500/40"
                            : "border-white/10 bg-white/5 hover:border-white/25"
                        }`}
                      />
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onInsertBlock("table", {
                      rowsCount: tableSize.r,
                      colsCount: tableSize.c,
                    })
                    setOpenMenu(null)
                  }}
                  className="w-full rounded-xl bg-violet-500 py-2.5 text-sm font-semibold text-white active:scale-[0.98] sm:hidden"
                >
                  إدراج جدول ({tableSize.r} × {tableSize.c})
                </button>
              </div>
            </ResponsiveMenu>
          </div>

          {/* إدراج رابط */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("link")}
              title="إدراج بطاقة رابط"
              className={btnBase(openMenu === "link")}
            >
              <Link2 className="h-[18px] w-[18px]" />
            </button>

            <ResponsiveMenu
              open={openMenu === "link"}
              onClose={() => setOpenMenu(null)}
              title="إضافة بطاقة رابط"
              desktopClassName="right-0 top-12 w-72 p-3.5"
            >
              <form onSubmit={handleLinkSubmit} className="space-y-3">
                <input
                  type="text"
                  placeholder="عنوان الرابط (اختياري)"
                  value={linkForm.title}
                  onChange={(e) =>
                    setLinkForm({ ...linkForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-base text-white outline-none focus:border-sky-400 sm:py-2 sm:text-xs"
                />
                <input
                  type="text"
                  dir="ltr"
                  required
                  placeholder="https://example.com"
                  value={linkForm.url}
                  onChange={(e) =>
                    setLinkForm({ ...linkForm, url: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-base text-white outline-none focus:border-sky-400 sm:py-2 sm:text-xs"
                />
                <input
                  type="text"
                  placeholder="وصف مختصر (اختياري)"
                  value={linkForm.description}
                  onChange={(e) =>
                    setLinkForm({ ...linkForm, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-base text-white outline-none focus:border-sky-400 sm:py-2 sm:text-xs"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-sky-500 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 active:scale-[0.98] sm:py-2 sm:text-xs"
                >
                  إدراج الرابط
                </button>
              </form>
            </ResponsiveMenu>
          </div>

          {/* إدراج صورة */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("image")}
              title="إدراج صورة"
              className={btnBase(openMenu === "image")}
            >
              <ImageIcon className="h-[18px] w-[18px]" />
              <StarBadge />
            </button>

            <ResponsiveMenu
              open={openMenu === "image"}
              onClose={() => setOpenMenu(null)}
              title="إدراج صورة"
              desktopClassName="right-0 top-12 w-72 p-3.5"
            >
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-violet-400/50 bg-violet-500/10 py-3.5 text-sm font-medium text-violet-200 transition hover:bg-violet-500/20 active:scale-[0.98] sm:py-3 sm:text-xs"
                >
                  <Upload className="h-4 w-4" />
                  اختيار صورة من الاستوديو / الجهاز
                </button>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="h-px flex-1 bg-white/10" />
                  أو عبر رابط مباشر
                  <span className="h-px flex-1 bg-white/10" />
                </div>
                <form onSubmit={handleImageSubmit} className="space-y-2.5">
                  <input
                    type="url"
                    dir="ltr"
                    placeholder="https://..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-base text-white outline-none focus:border-sky-400 sm:py-2 sm:text-xs"
                  />
                  <input
                    type="text"
                    placeholder="وصف الصورة (Caption)"
                    value={imageCaption}
                    onChange={(e) => setImageCaption(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-base text-white outline-none focus:border-sky-400 sm:py-2 sm:text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-sky-500 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 active:scale-[0.98] sm:py-2 sm:text-xs"
                  >
                    إدراج الصورة
                  </button>
                </form>
              </div>
            </ResponsiveMenu>
          </div>

          {/* Σ - معادلة أو كود */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu("math")}
              title="معادلة أو كود"
              className={btnBase(openMenu === "math")}
            >
              <Sigma className="h-[18px] w-[18px]" />
              <StarBadge />
            </button>

            <ResponsiveMenu
              open={openMenu === "math"}
              onClose={() => setOpenMenu(null)}
              title="عناصر علمية وبرمجية"
              desktopClassName="right-0 top-12 w-52"
            >
              <div className="space-y-1.5 sm:space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    onInsertBlock("math")
                    setOpenMenu(null)
                  }}
                  className="flex w-full items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-3 text-sm text-slate-200 transition hover:bg-white/10 sm:border-none sm:bg-transparent sm:py-2.5"
                >
                  <Sigma className="h-4 w-4 text-violet-400" />
                  بلوك معادلة رياضية
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onInsertBlock("code")
                    setOpenMenu(null)
                  }}
                  className="flex w-full items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-3 text-sm text-slate-200 transition hover:bg-white/10 sm:border-none sm:bg-transparent sm:py-2.5"
                >
                  <FileCode2 className="h-4 w-4 text-sky-400" />
                  بلوك كود برمجي
                </button>
              </div>
            </ResponsiveMenu>
          </div>
        </div>

        {/* الإيموجي */}
        <div className="relative shrink-0 rounded-full border border-white/10 bg-[#121926]/90 p-1 shadow-lg sm:p-1.5 sm:backdrop-blur-xl">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => toggleMenu("emoji")}
            title="إدراج إيموجي"
            className={`${btnBase(openMenu === "emoji")} rounded-full`}
          >
            <Smile className="h-[19px] w-[19px]" />
          </button>

          <ResponsiveMenu
            open={openMenu === "emoji"}
            onClose={() => setOpenMenu(null)}
            title="إدراج إيموجي"
            desktopClassName="right-0 top-12 w-64 p-3"
          >
            <div className="mb-3 flex gap-1 rounded-xl bg-white/5 p-1">
              {Object.keys(EMOJI_GROUPS).map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setEmojiTab(group)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition ${
                    emojiTab === group
                      ? "bg-sky-500 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {EMOJI_GROUPS[emojiTab].map((em) => (
                <button
                  key={em}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onInsertEmoji(em)
                    setOpenMenu(null)
                  }}
                  className="flex h-11 w-full items-center justify-center rounded-xl text-2xl transition hover:bg-white/10 active:scale-110 sm:h-9 sm:text-lg"
                >
                  {em}
                </button>
              ))}
            </div>
          </ResponsiveMenu>
        </div>
      </div>
    </header>
  )
}
