// Runs inside the page. Returns every table and repeated list it can find.
(() => {
  const MAX_ROWS = 5000;
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const visible = (el) => el.getClientRects().length > 0;

  function uniqueNames(names) {
    const seen = {};
    return names.map((n, i) => {
      const base = n || `Column ${i + 1}`;
      seen[base] = (seen[base] || 0) + 1;
      return seen[base] > 1 ? `${base} ${seen[base]}` : base;
    });
  }

  function dropEmpty({ columns, rows }) {
    const same = (i, j) => rows.every((r) => r[i] === r[j]);
    const keep = columns.map(
      (name, i) => rows.some((r) => r[i]) && !(/^(Link|Image)/.test(name) && columns.some((_, j) => j < i && same(i, j))),
    );
    return {
      columns: columns.filter((_, i) => keep[i]),
      rows: rows.map((r) => r.filter((_, i) => keep[i])),
    };
  }

  function readTable(table) {
    // Lay cells on a grid so merged cells keep every column aligned.
    const grid = [];
    const trs = [...table.rows].filter(visible).slice(0, MAX_ROWS);
    trs.forEach((tr, y) => {
      grid[y] ||= [];
      let x = 0;
      for (const cell of tr.cells) {
        while (grid[y][x] !== undefined) x++;
        const text = clean(cell.innerText);
        const down = Math.min(cell.rowSpan || 1, trs.length - y);
        for (let dy = 0; dy < down; dy++) {
          grid[y + dy] ||= [];
          for (let dx = 0; dx < cell.colSpan; dx++) grid[y + dy][x + dx] = text;
        }
        x += cell.colSpan;
      }
    });
    const width = Math.max(0, ...grid.map((r) => r.length));
    const full = grid.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? ''));
    // Headings can take several rows; join their texts, as in "Height" + "ft".
    const isHeader = (tr) => tr.closest('thead') || [...tr.cells].every((c) => c.tagName === 'TH');
    let headers = 0;
    while (headers < trs.length - 1 && isHeader(trs[headers])) headers++;
    const names = Array.from({ length: width }, (_, i) =>
      [...new Set(full.slice(0, headers).map((r) => r[i]).filter(Boolean))].join(' '),
    );
    return dropEmpty({ columns: uniqueNames(names), rows: full.slice(headers) });
  }

  const signature = (el) => `${el.tagName}.${[...el.classList].sort()[0] || ''}`;

  function nameFrom(el, fallback) {
    const word = (el.getAttribute('itemprop') || el.classList[0] || '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[-_]+/g, ' ')
      .trim();
    // Generated class names such as "css-1x2ab" make useless headings.
    if (!word || /\d/.test(word) || word.length > 30) return fallback;
    return word[0].toUpperCase() + word.slice(1).toLowerCase();
  }

  // Shops often cut long names short and keep the whole name in the title attribute.
  const fullText = (el) => {
    const text = clean(el.innerText);
    return /(\.\.\.|…)$/.test(text) && el.title ? clean(el.title) : text;
  };

  function readItem(item) {
    const cells = new Map();
    const count = {};
    const add = (key, name, value) => {
      if (!value) return;
      count[key] = (count[key] || 0) + 1;
      cells.set(`${key}#${count[key]}`, { name, value });
    };
    const walk = (el, trail) => {
      if (['SCRIPT', 'STYLE', 'SVG', 'NOSCRIPT', 'BUTTON'].includes(el.tagName.toUpperCase())) return;
      const key = `${trail}>${signature(el)}`;
      const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && clean(n.data));
      if (ownText) add(key, nameFrom(el, el.closest('h1,h2,h3,h4,h5,h6') ? 'Title' : 'Text'), fullText(el));
      if (el.tagName === 'A' && /^https?:/.test(el.href)) add(`${key}@href`, 'Link', el.href);
      if (el.tagName === 'IMG' && /^https?:/.test(el.currentSrc || el.src)) {
        add(`${key}@src`, 'Image', el.currentSrc || el.src);
      }
      // Text mixed with inline tags is already captured whole; only look for links inside it.
      for (const child of el.children) {
        if (ownText && child.tagName !== 'A') continue;
        walk(child, key);
      }
    };
    walk(item, '');
    return cells;
  }

  function readList(items) {
    const parsed = items.slice(0, MAX_ROWS).map(readItem);
    const uses = new Map();
    for (const cells of parsed) {
      for (const [key, { name }] of cells) {
        const u = uses.get(key) || { name, n: 0 };
        u.n++;
        uses.set(key, u);
      }
    }
    const keys = [...uses].filter(([, u]) => u.n >= Math.max(2, parsed.length * 0.2)).map(([k]) => k);
    return dropEmpty({
      columns: uniqueNames(keys.map((k) => uses.get(k).name)),
      rows: parsed.map((cells) => keys.map((k) => cells.get(k)?.value ?? '')).filter((r) => r.some(Boolean)),
    });
  }

  function titleFor(el, fallback) {
    const caption = el.tagName === 'TABLE' && clean(el.caption?.innerText);
    if (caption) return caption;
    // Nearest heading that comes before the element.
    let best = '';
    for (const h of document.querySelectorAll('h1,h2,h3,h4')) {
      if (el.contains(h)) break;
      if (h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) best = clean(h.innerText) || best;
    }
    return best.slice(0, 60) || fallback;
  }

  const found = [];
  for (const table of document.querySelectorAll('table')) {
    if (!visible(table) || table.querySelector('table')) continue;
    const data = readTable(table);
    if (data.columns.length < 2 || data.rows.length < 1) continue;
    found.push({ kind: 'Table', title: titleFor(table, 'Table'), ...data });
  }

  // Biggest first, so a legend or layout table is never the default choice.
  found.sort((a, b) => b.rows.length * b.columns.length - a.rows.length * a.columns.length);

  const lists = [];
  for (const parent of document.querySelectorAll('body, body *')) {
    if (parent.children.length < 3 || parent.closest('table, nav, header, footer, svg, select')) continue;
    const groups = new Map();
    for (const child of parent.children) {
      const s = signature(child);
      if (!groups.has(s)) groups.set(s, []);
      groups.get(s).push(child);
    }
    for (const items of groups.values()) {
      if (items.length < 3 || !visible(items[0])) continue;
      const data = readList(items);
      if (data.columns.length < 2 || data.rows.length < 3) continue;
      // Extra columns count double, so products rank above a long menu of links.
      const filled = data.rows.flat().filter(Boolean).length * data.columns.length;
      lists.push({ kind: 'List', title: titleFor(parent, 'List'), ...data, filled });
    }
  }
  lists.sort((a, b) => b.filled - a.filled);
  found.push(...lists.slice(0, 5).map(({ filled, ...rest }) => rest));

  return { pageTitle: document.title, found };
})();
