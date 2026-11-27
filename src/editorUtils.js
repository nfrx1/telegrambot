export const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const createBlock = (type, overrides = {}) => {
  const id = uid();
  switch (type) {
    case 'heading1':
      return { id, type, html: '', ...overrides };
    case 'heading2':
      return { id, type, html: '', ...overrides };
    case 'quote':
      return { id, type, html: '', ...overrides };
    case 'callout':
      return { id, type, emoji: '💡', html: '', ...overrides };
    case 'list':
      return {
        id,
        type,
        style: 'bullet', // 'bullet' | 'numbered' | 'checklist'
        items: [{ id: uid(), text: '', checked: false }],
        ...overrides,
      };
    case 'table': {
      const rows = overrides.rowsCount || 2;
      const cols = overrides.colsCount || 3;
      return {
        id,
        type,
        headers: Array.from({ length: cols }, (_, i) => `العمود ${i + 1}`),
        rows: Array.from({ length: rows }, () => Array.from({ length: cols }, () => '')),
        ...overrides,
      };
    }
    case 'image':
      return { id, type, url: '', caption: '', ...overrides };
    case 'link':
      return { id, type, title: '', url: '', description: '', ...overrides };
    case 'math':
      return { id, type, expression: '∑ (xᵢ - μ)² / N', note: '', ...overrides };
    case 'code':
      return { id, type, language: 'javascript', code: '', ...overrides };
    case 'divider':
      return { id, type, ...overrides };
    case 'paragraph':
    default:
      return { id, type: 'paragraph', html: '', ...overrides };
  }
};

export const INITIAL_DOCUMENT = {
  title: '',
  subtitle: '',
  dir: 'rtl',
  blocks: [createBlock('paragraph')],
};

export const EMOJI_GROUPS = {
  'شائع': ['✨', '🔥', '🚀', '💡', '🎯', '⚡', '✅', '❤️', '👏', '🙌', '📌', '🎉'],
  'وجوه': ['😀', '😎', '🤔', '🤩', '😅', '🥳', '🤯', '🫡', '😌', '🤝', '👀', '🧠'],
  'أدوات': ['💻', '📱', '📝', '📊', '🔗', '📷', '🎨', '🛠️', '📚', '⏳', '🔒', '🌐'],
};

export const MATH_SYMBOLS = [
  '∑', '∫', '√', 'π', '∞', '≠', '≤', '≥', '±', '×', '÷', '→', 'α', 'β', 'θ', 'Δ', '²', '³',
];

export const stripHtml = (html = '') =>
  html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

export const getDocumentStats = (doc) => {
  const parts = [doc.title, doc.subtitle];
  doc.blocks.forEach((b) => {
    if (b.html) parts.push(stripHtml(b.html));
    if (b.items) b.items.forEach((it) => parts.push(it.text));
    if (b.code) parts.push(b.code);
    if (b.caption) parts.push(b.caption);
    if (b.expression) parts.push(b.expression);
    if (b.headers) parts.push(b.headers.join(' '));
    if (b.rows) b.rows.forEach((r) => parts.push(r.join(' ')));
  });

  const fullText = parts.join(' ').trim();
  const words = fullText ? fullText.split(/\s+/).filter(Boolean).length : 0;
  const chars = fullText.length;
  const readingMinutes = Math.max(1, Math.ceil(words / 180));
  return { words, chars, readingMinutes };
};

export const exportToMarkdown = (doc) => {
  const lines = [];
  if (doc.title) lines.push(`# ${doc.title}`);
  if (doc.subtitle) lines.push(`*${doc.subtitle}*`);
  if (doc.title || doc.subtitle) lines.push('');

  doc.blocks.forEach((b) => {
    switch (b.type) {
      case 'heading1':
        lines.push(`## ${stripHtml(b.html)}\n`);
        break;
      case 'heading2':
        lines.push(`### ${stripHtml(b.html)}\n`);
        break;
      case 'quote':
        lines.push(`> ${stripHtml(b.html)}\n`);
        break;
      case 'callout':
        lines.push(`> ${b.emoji} **ملاحظة:** ${stripHtml(b.html)}\n`);
        break;
      case 'list':
        b.items.forEach((it, idx) => {
          if (b.style === 'numbered') lines.push(`${idx + 1}. ${it.text}`);
          else if (b.style === 'checklist') lines.push(`- [${it.checked ? 'x' : ' '}] ${it.text}`);
          else lines.push(`- ${it.text}`);
        });
        lines.push('');
        break;
      case 'table':
        lines.push(`| ${b.headers.join(' | ')} |`);
        lines.push(`| ${b.headers.map(() => '---').join(' | ')} |`);
        b.rows.forEach((r) => lines.push(`| ${r.join(' | ')} |`));
        lines.push('');
        break;
      case 'image':
        lines.push(`![${b.caption || 'image'}](${b.url})\n`);
        break;
      case 'link':
        lines.push(`[${b.title || b.url}](${b.url})\n`);
        break;
      case 'math':
        lines.push(`$$\n${b.expression}\n$$\n`);
        break;
      case 'code':
        lines.push(`\`\`\`${b.language}\n${b.code}\n\`\`\`\n`);
        break;
      case 'divider':
        lines.push(`---\n`);
        break;
      default:
        if (stripHtml(b.html)) lines.push(`${stripHtml(b.html)}\n`);
    }
  });

  return lines.join('\n').trim();
};

export const runLocalAiAction = (action, doc) => {
  switch (action) {
    case 'outline':
      return {
        ...doc,
        title: doc.title || 'مقال احترافي جاهز للتخصيص',
        subtitle: doc.subtitle || 'مسودة منظمة تم توليدها لتسريع الكتابة',
        blocks: [
          ...doc.blocks.filter((b) => stripHtml(b.html || '') || b.type !== 'paragraph'),
          createBlock('heading1', { html: 'المقدمة والفكرة الرئيسية' }),
          createBlock('paragraph', {
            html: 'ابدأ هنا بجملة قوية تشد انتباه القارئ وتوضح سبب أهمية الموضوع.',
          }),
          createBlock('heading2', { html: 'النقاط الأساسية' }),
          createBlock('list', {
            style: 'checklist',
            items: [
              { id: uid(), text: 'شرح المشكلة أو التحدي بوضوح', checked: true },
              { id: uid(), text: 'تقديم الحل العملي بالأمثلة', checked: false },
              { id: uid(), text: 'ملخص وتوصية نهائية للقارئ', checked: false },
            ],
          }),
        ],
      };
    case 'conclusion':
      return {
        ...doc,
        blocks: [
          ...doc.blocks,
          createBlock('divider'),
          createBlock('callout', {
            emoji: '✨',
            html: '<b>الخلاصة:</b> التركيز على التفاصيل الصغيرة والتنسيق الجيد يصنع فرقاً كبيراً في تجربة القارئ.',
          }),
        ],
      };
    case 'polish':
      return {
        ...doc,
        blocks: doc.blocks.map((b) =>
          b.type === 'paragraph' && b.html
            ? { ...b, html: b.html.replace(/\s{2,}/g, ' ').trim() }
            : b
        ),
      };
    case 'bullets': {
      const textBlocks = doc.blocks
        .filter((b) => b.html && stripHtml(b.html))
        .map((b) => ({ id: uid(), text: stripHtml(b.html), checked: false }));
      if (!textBlocks.length) return doc;
      return {
        ...doc,
        blocks: [
          ...doc.blocks,
          createBlock('heading2', { html: 'ملخص سريع بنقاط' }),
          createBlock('list', { style: 'bullet', items: textBlocks.slice(0, 5) }),
        ],
      };
    }
    default:
      return doc;
  }
};