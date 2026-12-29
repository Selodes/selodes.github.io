// Shared pieces: the signs, the app screen and the notice texts.
const SIGNS = {
  polite: ['Polite notice', 'This invoice was due on Friday. We expect it slipped your mind.'],
  second: ['Second notice', 'Two weeks have passed. Please name a day that suits you.'],
  final: ['Final notice', 'Thirty days have passed. Work is on hold until this is paid.'],
  paid: ['Thank you', 'Paid in full. This sign can come down now.'],
};
const sign = (kind, [title, text] = SIGNS[kind], short) =>
  `<div class="sign ${kind}"><div class="face"><b>${title}</b>${short ? '' : `<p>${text}</p>`}</div><i></i><i></i><i></i><i></i></div>`;
const plate = (kind, word) => sign(kind, [word, ''], true);

// Sample data for Tuesday 12 January 2027. Signs go up 3, 14 and 30 days after the due date.
const ROWS = [
  ['final', 'Final', 'Tidewater Yoga', '£1,200', 'Class booking pages, no. 203', '32 days late'],
  ['second', 'Second', 'Marlowe Bakery', '£640', 'Menu boards, no. 209', '21 days late'],
  ['polite', 'Polite', 'Harlow & Finch', '£1,850', 'Brand guidelines, no. 214', '4 days late'],
  ['', '', 'Oakfield Studio', '£975', 'Icon set, no. 216', 'Due Friday'],
];
const esc = (s) => s.replace(/&/g, '&amp;');
const app = () => `<div class="app"><header><img src="logo.svg" alt=""><strong>Polite Notice</strong><span>Tuesday 12 January</span></header>
<div class="main"><div class="sum"><div><b>£3,690</b><span>overdue from 3 clients</span></div><div><b>£975</b><span>not due yet</span></div></div>
${ROWS.map(([k, w, who, sum, what, when]) => `<div class="row">${k ? plate(k, w) : '<div class="none">No sign</div>'}<strong>${esc(who)}</strong><em>${sum}</em><small>${what}</small><small>${when}</small></div>`).join('')}</div>
<div class="side"><h3>Going up next</h3><ul><li><b>Monday 18 January</b>Polite notice for Oakfield Studio, if unpaid</li><li><b>Thursday 21 January</b>Final notice for Marlowe Bakery</li><li><b>Friday 22 January</b>Second notice for Harlow &amp; Finch</li></ul>
<h3>Taken down</h3><p>Penrose Films paid £2,300 on Saturday, two days after the polite notice.</p></div></div>`;

const letter = (kind, { client, you, no, sum }) => ({
  polite: [`Polite notice: invoice ${no}`, `Hello ${client},\n\nInvoice ${no} for ${sum} was due three days ago. I expect it slipped your mind.\n\nIf it is already on its way, please ignore this notice. If something about the invoice is unclear, just reply and I will sort it out.\n\nWith thanks,\n${you}`],
  second: [`Second notice: invoice ${no}`, `Hello ${client},\n\nInvoice ${no} for ${sum} is now two weeks late.\n\nPlease reply with the day you will pay it. If the full amount is difficult this month, tell me what is possible and we can agree on two payments.\n\nWith thanks,\n${you}`],
  final: [`Final notice: invoice ${no}`, `Hello ${client},\n\nInvoice ${no} for ${sum} is now thirty days late, and two notices have gone unanswered.\n\nI have put our current work on hold. It starts again on the day the payment arrives.\n\nThis is the last notice. I will call you next.\n\n${you}`],
}[kind]);

{
  const $ = (id) => document.getElementById(id);
  document.querySelectorAll('[data-sign]').forEach((el) => (el.outerHTML = sign(el.dataset.sign, el.dataset.title ? [el.dataset.title, el.dataset.text] : undefined)));
  if ($('app')) $('app').outerHTML = app();

  if ($('hero')) {
    // The other three photographs wait behind the first one, so a change shows at once.
    const first = $('hero').firstElementChild, photos = { polite: first };
    const photo = (kind) => {
      if (photos[kind]) return photos[kind];
      const img = Object.assign(new Image(), { src: `foto/kapi-${kind}.webp`, alt: '', decoding: 'sync', hidden: true });
      $('hero').append(img);
      return (photos[kind] = img);
    };
    let late = 'polite';
    const show = async (kind) => {
      late = kind;
      if (!photo(kind).complete) await photo(kind).decode().catch(() => {});
      if (late !== kind) return;
      for (const [k, img] of Object.entries(photos)) img.hidden = k !== kind;
      photo(kind).alt = `Sign on a green wooden door: ${SIGNS[kind].join('. ')}`;
      $('says').textContent = SIGNS[kind].join('. ');
    };
    document.querySelectorAll('[name=late]').forEach((r) => r.addEventListener('change', () => show(r.value)));
    addEventListener('load', () => Object.keys(SIGNS).forEach((k) => photo(k).decode().catch(() => {})));
    const write = () => {
      const v = Object.fromEntries(['client', 'you', 'no', 'sum'].map((k) => [k, $(k).value.trim() || $(k).placeholder]));
      const [subject, body] = letter(document.querySelector('[name=kind]:checked').value, v);
      $('to').textContent = v.client;
      $('subject').textContent = subject;
      $('body').textContent = body;
      $('copy').textContent = 'Copy the notice';
    };
    $('form').addEventListener('input', write);
    $('form').addEventListener('submit', (e) => e.preventDefault());
    $('copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(`${$('subject').textContent}\n\n${$('body').textContent}`);
        $('copy').textContent = 'Copied';
      } catch {
        getSelection().selectAllChildren($('body'));
        $('copy').textContent = 'Selected, press Ctrl+C';
      }
    });
    write();
  }
}
