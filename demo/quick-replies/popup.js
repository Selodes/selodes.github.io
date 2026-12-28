const $ = (id) => document.getElementById(id);
let replies = [];
let current = null; // the reply being filled in or edited

function setStatus(text, kind = '') {
  $('status').textContent = text;
  $('status').className = `status ${kind}`;
}

function show(view) {
  for (const id of ['listView', 'fillView', 'editView']) $(id).hidden = id !== view;
  $('new').hidden = view !== 'listView' || !replies.length;
  setStatus('');
}

async function save(next) {
  await chrome.storage.local.set({ replies: next });
  replies = next;
}

// List

function matches() {
  const words = $('search').value.toLowerCase().split(/\s+/).filter(Boolean);
  return replies.filter((r) => words.every((w) => `${r.title}\n${r.text}`.toLowerCase().includes(w)));
}

function drawList() {
  const found = matches();
  $('none').hidden = replies.length > 0;
  $('search').hidden = $('list').hidden = !replies.length;
  $('noMatch').hidden = !replies.length || found.length > 0;
  $('list').replaceChildren(
    ...found.map((reply) => {
      const use = document.createElement('button');
      use.className = 'use';
      const title = document.createElement('strong');
      title.textContent = reply.title;
      const start = document.createElement('span');
      start.textContent = reply.text.replace(/\s+/g, ' ');
      use.append(title, start);
      use.addEventListener('click', () => choose(reply));
      const edit = document.createElement('button');
      edit.className = 'link edit';
      edit.textContent = 'Edit';
      edit.setAttribute('aria-label', `Edit ${reply.title}`);
      edit.addEventListener('click', () => openEditor(reply));
      const li = document.createElement('li');
      li.append(use, edit);
      return li;
    }),
  );
}

function openList() {
  show('listView');
  drawList();
  $('search').focus();
}

// Fill in and insert

function choose(reply) {
  current = reply;
  const names = Template.blanks(reply.text);
  if (!names.length) return insert(reply.text);
  show('fillView');
  $('fillTitle').textContent = reply.title;
  $('blanks').replaceChildren(
    ...names.map((name) => {
      const label = document.createElement('label');
      label.className = 'field';
      const input = document.createElement('input');
      input.type = 'text';
      input.required = true;
      input.dataset.name = name;
      label.append(name[0].toUpperCase() + name.slice(1), input);
      return label;
    }),
  );
  drawPreview();
  $('blanks').querySelector('input').focus();
}

function filled() {
  const inputs = [...$('blanks').querySelectorAll('input')];
  return Template.fill(current.text, Object.fromEntries(inputs.map((i) => [i.dataset.name, i.value])));
}

function drawPreview() {
  const parts = filled().split(/(\{[^{}\n]{1,40}\})/);
  $('preview').replaceChildren(
    ...parts.map((part, i) => {
      if (i % 2 === 0) return part;
      const mark = document.createElement('mark');
      mark.textContent = part;
      return mark;
    }),
  );
}

// True when every blank has more than spaces in it.
function complete() {
  const empty = [...$('blanks').querySelectorAll('input')].find((i) => !i.value.trim());
  if (!empty) return true;
  setStatus(`Fill in "${empty.dataset.name}" first.`, 'err');
  empty.focus();
  return false;
}

async function insert(text) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const target = { tabId: tab.id, allFrames: true };
    await chrome.scripting.executeScript({ target, files: ['insert.js'] });
    const frames = await chrome.scripting.executeScript({ target, func: () => QuickReplies.look() });
    const top = frames.find((f) => f.frameId === 0)?.result;
    const box = top === 'box' ? { frameId: 0 } : top === 'frame' && frames.find((f) => f.result === 'box');
    if (!box) return setStatus('Click into a text box on the page first, then open Quick Replies.', 'err');
    const [done] = await chrome.scripting.executeScript({
      target: { tabId: tab.id, frameIds: [box.frameId] },
      func: (t) => QuickReplies.insert(t),
      args: [text],
    });
    if (!done.result) return setStatus('This text box did not accept the reply. Copy the text instead.', 'err');
    setStatus('Inserted', 'ok');
    setTimeout(() => window.close(), 700);
  } catch {
    setStatus('Replies cannot be inserted on this page. Browser pages are off limits.', 'err');
  }
}

// Edit

function openEditor(reply) {
  current = reply;
  show('editView');
  $('title').value = reply?.title || '';
  $('text').value = reply?.text || '';
  $('remove').hidden = !reply;
  $('remove').textContent = 'Delete';
  $('title').focus();
}

$('search').addEventListener('input', drawList);
$('search').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && matches().length) choose(matches()[0]);
});
for (const id of ['new', 'create']) $(id).addEventListener('click', () => openEditor(null));
for (const id of ['back', 'cancel']) $(id).addEventListener('click', openList);

$('blanks').addEventListener('input', () => {
  setStatus('');
  drawPreview();
});
$('fillView').addEventListener('submit', (e) => {
  e.preventDefault();
  if (complete()) insert(filled());
});
$('copy').addEventListener('click', async () => {
  if (!complete()) return;
  await navigator.clipboard.writeText(filled());
  setStatus('Copied', 'ok');
});

$('editView').addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = $('title').value.trim();
  const text = $('text').value.trim();
  if (!title || !text) return setStatus('A reply needs a title and some text.', 'err');
  const reply = { id: current?.id || crypto.randomUUID(), title, text };
  await save(current ? replies.map((r) => (r.id === reply.id ? reply : r)) : [...replies, reply]);
  openList();
  setStatus('Saved', 'ok');
});
$('remove').addEventListener('click', async () => {
  if ($('remove').textContent === 'Delete') return void ($('remove').textContent = 'Really delete?');
  await save(replies.filter((r) => r.id !== current.id));
  openList();
  setStatus('Deleted', 'ok');
});

(async () => {
  replies = (await chrome.storage.local.get('replies')).replies || [];
  openList();
})();
