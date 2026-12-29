// The four looks a visitor can try. Every business shown here is invented.
const LEAF = '<path d="M0 0C-62-42-58-132 0-184 58-132 62-42 0 0Z" fill="#3f9464"/><path d="M0 0C62-42 58-132 0-184Z" fill="#2b7049"/><path d="M0 0V-160M0-44l-28-20M0-44l28-20M0-84l-30-22M0-84l30-22M0-122l-20-17M0-122l20-17" stroke="#a9d9b0" stroke-width="3" fill="none" stroke-linecap="round"/>';
const LOOKS = {
  plant: {
    pick: 'Plant shop', name: 'Fern Street', nav: ['Plants', 'Care', 'Visit'], title: 'Plants that forgive you', text: 'Easy ones for dark flats, busy weeks and people who forget to water.', cta: 'Find an easy one', card: 'Open until six, Tuesday to Sunday',
    mark: '<path d="M23 45C23 29 14 21 3 21c0 15 8 23 20 24ZM25 37C25 19 32 7 45 4c3 19-5 31-20 33Z"/>',
    art: `<circle cx="205" cy="190" r="176" fill="#ffb9cc"/>${[[-74, .74], [70, .78], [-44, 1.02], [40, 1.06], [-14, 1.2], [14, .9]].map(([r, s]) => `<g transform="translate(205 296)rotate(${r})scale(${s})">${LEAF}</g>`).join('')}<path d="M126 300h158l-20 128H146Z" fill="#e8663c"/><path d="M214 300h70l-20 128h-52Z" fill="#c64f2a"/><path d="M114 278h182v36H114Z" fill="#f4814f"/><path d="M220 278h76v36h-78Z" fill="#d65c34"/>`,
  },
  bread: {
    pick: 'Bakery', name: 'Morrow Bread', nav: ['Today', 'Orders', 'Find us'], title: 'Out of the oven at seven', text: 'Six loaves, baked every morning. When they are gone, we go home.', cta: 'See today’s bread', card: 'From seven until it is gone',
    mark: '<path fill-rule="evenodd" d="M3 34C3 18 12 9 24 9s21 9 21 25q0 5-5 5H8q-5 0-5-5Zm11-3 5-14h4l-5 14Zm8 0 5-14h4l-5 14Zm8 0 5-13 3 3-4 10Z"/>',
    art: '<g transform="rotate(-24 200 200)"><rect x="8" y="96" width="400" height="86" rx="43" fill="#c9762f"/><path d="M50 139h358a43 43 0 0 1-43 43H50a43 43 0 0 1-42-43Z" fill="#a95b20"/><g fill="#f3c27c"><path d="M70 152q18-34 46-42 4 26-24 46Z"/><path d="M150 152q18-34 46-42 4 26-24 46Z"/><path d="M230 152q18-34 46-42 4 26-24 46Z"/><path d="M310 152q18-34 46-42 4 26-24 46Z"/></g></g><path d="M40 326C40 214 122 158 210 158s170 56 170 168q0 44-44 44H84q-44 0-44-44Z" fill="#dc8b3e"/><path d="M210 158c88 0 170 56 170 168q0 44-44 44H190c80-30 100-130 20-212Z" fill="#b8682a"/><g fill="#ffe0ab"><path d="M104 306q6-74 62-116 18 62-34 124Z"/><path d="M190 312q4-78 58-122 22 64-28 128Z"/><path d="M280 310q0-60 40-96 26 48-14 102Z"/></g><path d="M0 366h420v16H0Z" fill="#8f1a1b"/>',
  },
  bike: {
    pick: 'Repair shop', name: 'Bolt & Pine', nav: ['Prices', 'Book', 'Where'], title: 'Fixed by tomorrow', text: 'Leave your bike before noon, ride it home the next day. Prices are on the wall and on this page.', cta: 'Book a repair', card: 'Bring it in before noon',
    mark: '<path fill-rule="evenodd" d="M13 4h22l11 20-11 20H13L2 24Zm11 11a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"/>',
    art: `<circle cx="215" cy="215" r="186" fill="none" stroke="#ffc629" stroke-width="22"/><circle cx="215" cy="215" r="166" fill="none" stroke="#f4f1e6" stroke-width="7"/><g stroke="#8d8a80" stroke-width="2.5">${Array.from({ length: 28 }, (_, i) => `<path d="M215 215 ${(215 + 164 * Math.cos(i * Math.PI / 14 + (i % 2 ? .12 : -.12))).toFixed(1)} ${(215 + 164 * Math.sin(i * Math.PI / 14 + (i % 2 ? .12 : -.12))).toFixed(1)}"/>`).join('')}</g><path d="M215 215 96-40" stroke="#e8452c" stroke-width="30"/><path d="M222 212 104-44" stroke="#b22f1b" stroke-width="10"/><path d="M191 173h48l24 42-24 42h-48l-24-42Z" fill="#f4f1e6"/><path d="M215 173h24l24 42-24 42h-24Z" fill="#c9c5b6"/><circle cx="215" cy="215" r="17" fill="#1d1d1b"/>`,
  },
  app: {
    pick: 'App', name: 'Tidewell', nav: ['How it works', 'Price', 'Sign in'], title: 'Your week on one screen', text: 'Work, school runs and dinner in the same place, for everyone at home.', cta: 'Try it free', card: 'One week, everyone in it',
    mark: '<rect x="3" y="22" width="9" height="23" rx="4.5"/><rect x="14" y="10" width="9" height="35" rx="4.5"/><rect x="25" y="28" width="9" height="17" rx="4.5"/><rect x="36" y="3" width="9" height="42" rx="4.5"/>',
    art: `<g transform="rotate(8 210 220)"><rect x="82" y="16" width="262" height="520" rx="44" fill="#0b1238"/><rect x="70" y="4" width="262" height="520" rx="44" fill="#141d57"/><rect x="82" y="16" width="238" height="496" rx="33" fill="#fff"/><text x="102" y="66" font-family="Unbounded" font-size="24" font-weight="700" fill="#141d57">May</text>${[['Mon', '#2f55ff', 150, 'Swimming'], ['Tue', '#ff6a3d', 104, 'Dentist'], ['Wed', '#8fe3c4', 168, 'Pasta night'], ['Thu', '#ffd35c', 120, 'Late shift'], ['Fri', '#2f55ff', 136, 'Train, 17:40']].map(([d, c, w, t], i) => `<text x="102" y="${117 + i * 66}" font-family="Hanken Grotesk" font-size="15" font-weight="600" fill="#5b628a">${d}</text><rect x="140" y="${88 + i * 66}" width="${w}" height="50" rx="13" fill="${c}"/><text x="152" y="${118 + i * 66}" font-family="Hanken Grotesk" font-size="15" font-weight="600" fill="${c === '#2f55ff' ? '#fff' : '#141d57'}">${t}</text>`).join('')}</g>`,
  },
};
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const mark = (k) => `<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${LOOKS[k].mark}</svg>`;

function paint(el, k, name) {
  const l = LOOKS[k], n = esc(name);
  el.className = `pv k-${k}`;
  el.style.setProperty('--n', Math.max(9, name.length));
  el.setAttribute('aria-label', `Sketch of a website, a card and an app icon for ${name}`);
  el.innerHTML = `<div class="win"><div class="dots"><i></i><i></i><i></i></div>
<div class="top">${mark(k)}<b>${n}</b>${l.nav.map((x) => `<span>${x}</span>`).join('')}</div>
<div class="page"><div><strong>${l.title}</strong><p>${l.text}</p><em>${l.cta}</em></div><svg viewBox="0 0 420 428" aria-hidden="true">${l.art}</svg></div></div>
<div class="card">${mark(k)}<b>${n}</b><span>${l.card}</span></div><div class="icon">${mark(k)}</div>`;
}

if (document.getElementById('form')) {
  const $ = (id) => document.getElementById(id);
  let look = 'plant', typed = false;
  $('pick').innerHTML = Object.entries(LOOKS).map(([k, l]) => `<label><input type="radio" name="look" value="${k}"${k === look ? ' checked' : ''}><span>${l.pick}</span></label>`).join('');
  const draw = () => {
    $('top').className = `hero k-${look}`;
    paint($('preview'), look, $('name').value.trim() || LOOKS[look].name);
  };
  $('name').addEventListener('input', () => { typed = $('name').value.trim() !== ''; draw(); });
  $('pick').addEventListener('change', (e) => {
    look = e.target.value;
    // A name the visitor typed stays, the sample names change with the look.
    if (!typed) $('name').value = LOOKS[look].name;
    draw();
  });
  $('form').addEventListener('submit', (e) => e.preventDefault());
  draw();
}
