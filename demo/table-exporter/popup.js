const $ = (id) => document.getElementById(id);
const PREVIEW_ROWS = 6;
let page = { pageTitle: '', found: [] };
let keep = [];

const current = () => page.found[$('source').value];
const selected = () => Csv.pick(current(), keep);

function setStatus(text, kind = '') {
  $('status').textContent = text;
  $('status').className = `status ${kind}`;
}

function drawPreview() {
  const { columns, rows } = selected();
  const table = $('preview');
  table.replaceChildren();
  const line = (cells, tag) => {
    const tr = table.insertRow();
    for (const text of cells) {
      const cell = document.createElement(tag);
      cell.textContent = text;
      cell.title = text;
      tr.append(cell);
    }
  };
  line(columns, 'th');
  rows.slice(0, PREVIEW_ROWS).forEach((r) => line(r, 'td'));
  const shown = Math.min(PREVIEW_ROWS, rows.length);
  $('count').textContent = `${rows.length} rows, ${columns.length} columns. Showing the first ${shown}.`;
  $('download').disabled = $('copy').disabled = !columns.length;
}

function chooseSource() {
  keep = current().columns.map(() => true);
  $('columns').replaceChildren(
    ...current().columns.map((name, i) => {
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = true;
      box.addEventListener('change', () => {
        keep[i] = box.checked;
        setStatus('');
        drawPreview();
      });
      label.append(box, name);
      return label;
    }),
  );
  setStatus('');
  drawPreview();
}

$('source').addEventListener('change', chooseSource);

$('download').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([Csv.toCsv(selected())], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${Csv.fileName(current().title || page.pageTitle)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  setStatus(`Saved ${a.download}`, 'ok');
});

$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(Csv.toTsv(selected()));
    setStatus('Copied. Paste it into Google Sheets or Excel.', 'ok');
  } catch {
    setStatus('Could not copy. Use Download CSV instead.', 'err');
  }
});

(async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['scan.js'] });
    page = result;
  } catch {
    $('empty').textContent = 'This page cannot be read. Browser pages and the extension store are off limits.';
    return;
  }
  if (!page.found.length) {
    $('empty').textContent = 'No tables or lists found. If the page is still loading, wait and open this again.';
    return;
  }
  $('source').replaceChildren(
    ...page.found.map((f, i) => new Option(`${f.title} (${f.kind.toLowerCase()}, ${f.rows.length} rows)`, i)),
  );
  $('empty').hidden = true;
  $('result').hidden = false;
  chooseSource();
})();
