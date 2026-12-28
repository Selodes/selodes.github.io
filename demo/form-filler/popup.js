const $ = (id) => document.getElementById(id);
let profiles = [];

function setStatus(text, kind = '') {
  $('status').textContent = text;
  $('status').className = `status ${kind}`;
}

async function fill() {
  const profile = profiles.find((p) => p.id === $('profile').value);
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const target = { tabId: tab.id, allFrames: true };
  try {
    await chrome.scripting.executeScript({ target, files: ['fill.js'] });
    const frames = await chrome.scripting.executeScript({
      target,
      func: (p, overwrite) => FormFiller.fill(p, overwrite),
      args: [profile, $('overwrite').checked],
    });
    const sum = (k) => frames.reduce((n, f) => n + (f.result?.[k] || 0), 0);
    if (!sum('fields')) return setStatus('No form fields found on this page.', 'err');
    const kept = sum('kept') ? ` ${sum('kept')} already had text, left as is.` : '';
    setStatus(`Filled ${sum('filled')} of ${sum('fields')} fields.${kept}`, 'ok');
  } catch {
    setStatus('This page cannot be filled. Browser pages are off limits.', 'err');
  }
}

$('fill').addEventListener('click', fill);
$('profile').addEventListener('change', () => {
  Profiles.setLast($('profile').value);
  setStatus('');
});
for (const id of ['edit', 'create']) $(id).addEventListener('click', () => chrome.runtime.openOptionsPage());

(async () => {
  const state = await Profiles.load();
  profiles = state.profiles;
  $('none').hidden = profiles.length > 0;
  $('ready').hidden = !profiles.length;
  $('profile').replaceChildren(...profiles.map((p) => new Option(p.name, p.id)));
  if (profiles.some((p) => p.id === state.lastId)) $('profile').value = state.lastId;
})();
