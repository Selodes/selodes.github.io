const $ = (id) => document.getElementById(id);
const DEMOS = {
  'table-exporter': { page: 'directory.html', hint: 'Untick a column you do not need, then download the table. It opens in Excel or Google Sheets.' },
  'form-filler': { page: 'form.html', hint: 'Press “Fill this form”. The password and card fields stay empty on purpose.' },
  'quick-replies': { page: 'inbox.html', hint: 'Pick a reply, fill in the blanks and press Insert. It goes where the cursor is.' },
};
const tabs = [...document.querySelectorAll('[role=tab]')];

function open(name) {
  for (const tab of tabs) {
    const on = tab.dataset.demo === name;
    tab.setAttribute('aria-selected', on);
    tab.tabIndex = on ? 0 : -1;
    if (on) $('stage').setAttribute('aria-labelledby', tab.id);
  }
  $('stage').dataset.demo = name;
  $('hint').textContent = DEMOS[name].hint;
  // replace() keeps the Back button leading out of the site, not through the demos.
  $('page').contentWindow.location.replace(`pages/${DEMOS[name].page}`);
  $('popup').contentWindow.location.replace(`demo/${name}/popup.html`);
}

for (const tab of tabs) {
  tab.addEventListener('click', () => open(tab.dataset.demo));
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
    next.focus();
    open(next.dataset.demo);
  });
}
// On a phone the sample page can be off the screen when the extension writes into it.
$('page').addEventListener('load', () => $('page').contentDocument.addEventListener('input', (e) => {
  if (e.target.id !== 'reply') return;
  const box = $('page').getBoundingClientRect(), at = box.top + e.target.getBoundingClientRect().top;
  if (at < 0 || at > innerHeight - 120) scrollBy({ top: at - innerHeight * 0.3, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}));
$('reset').addEventListener('click', () => open($('stage').dataset.demo));
open('table-exporter');
