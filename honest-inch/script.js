const $ = (s) => document.querySelector(s);
// tip: where the longest hair ends in the photo, inch: how much of the photo one inch covers (both as a share of its height)
const HAIR = {
  straight: { w: 1200, h: 1800, tip: .945, inch: .0335 },
  wavy: { w: 1200, h: 1800, tip: .885, inch: .046 },
  curly: { w: 1000, h: 1333, tip: .945, inch: .044 },
};
const PRICE = [{ to: 2, min: 30, cost: 38, inch: 'up to 2 inches', cm: 'up to 5 cm' }, { to: 6, min: 45, cost: 52, inch: '2½ to 6 inches', cm: '6 to 15 cm' }, { to: 99, min: 60, cost: 68, inch: 'more than 6 inches', cm: 'more than 15 cm' }];
const CHAIR = [['Odile', 'curls first'], ['Marcus', 'short cuts'], ['Yun', 'long hair']];
// Sample diary, in half hours after 9:30: [start, length in minutes, name]. One list per day, one row per chair.
const DIARY = [
  [[[0, 45, 'Petra'], [3, 60, 'Mrs Adeyemi'], [9, 45, 'Joana'], [13, 30, 'Lena']], [[1, 30, 'Tom'], [4, 45, 'Callum'], [10, 60, 'Iris'], [14, 60, 'Noor']], [[0, 60, 'Dilan'], [5, 60, 'Freya'], [8, 45, 'Hana']]],
  [[[2, 60, 'Rosa'], [6, 60, 'Ines'], [12, 45, 'Mina']], [[0, 30, 'Sam'], [2, 45, 'Oscar'], [7, 30, 'Theo'], [11, 45, 'Jude']], [[1, 60, 'Elif'], [6, 45, 'Clara'], [10, 60, 'Maud']]],
  [[[0, 60, 'Greta'], [4, 45, 'Zoe'], [8, 60, 'Amina']], [[3, 30, 'Leo'], [5, 60, 'Marta'], [12, 30, 'Finn']], [[0, 45, 'Beth'], [3, 60, 'Sanne'], [9, 60, 'Olga'], [13, 45, 'Pia']]],
  [[[1, 45, 'Nell'], [5, 45, 'Farah'], [10, 60, 'June'], [14, 30, 'Tess']], [[0, 45, 'Kit'], [6, 60, 'Dora'], [9, 30, 'Ben']], [[2, 60, 'Asya'], [7, 60, 'Ruth'], [12, 60, 'Lou']]],
  [[[0, 30, 'Edie'], [2, 60, 'Carmen'], [7, 45, 'Wren'], [11, 60, 'Sofia']], [[1, 60, 'Max'], [8, 45, 'Ivy'], [13, 60, 'Arlo']], [[4, 60, 'Mei'], [8, 60, 'Gwen'], [14, 45, 'Ada']]],
];
const ROW = 44, ROWS = 16;
const S = { type: 'straight', off: 2, cm: false, day: 0, chair: null, at: null, name: '', done: false };
const size = (o) => S.cm ? `${+(o * 2.54).toFixed(o < 1 ? 1 : 0)} cm` : `${Math.floor(o) || ''}${o % 1 ? '½' : ''} inch${o > 1 ? 'es' : ''}`;
const tier = () => PRICE.find((p) => S.off <= p.to);
const clock = (i) => { const m = 570 + i * 30; return `${m / 60 | 0}:${String(m % 60).padStart(2, '0')}`; };
const ends = (o) => o <= 2 ? 'Tidier, and nobody at work will notice.' : o <= 5 ? 'People will notice.' : o <= 8 ? 'A different haircut.' : 'Bring a photo and a friend.';

const days = []; const now = new Date();
for (let i = 1; days.length < 5; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), holiday = !d.getMonth() && d.getDate() === 1; if (d.getDay() > 1 && !holiday) days.push(d); }
const say = (d, o) => d.toLocaleDateString('en-GB', o);

// Tape marks along x (flat) or y (upright). `zero` is the pixel of 0, `inch` the pixels per inch, `dir` the way it counts.
function marks({ w, h, zero, inch, dir, flat, from = 0, big = 22 }) {
  const L = flat ? w : h, T = flat ? h : w, step = S.cm ? inch / 2.54 : inch / 8, whole = S.cm ? 1 : 8; let o = '';
  const a = Math.ceil(Math.min(-dir * zero, dir * (L - zero)) / step), b = Math.floor(Math.max(-dir * zero, dir * (L - zero)) / step);
  for (let i = Math.max(from, a); i <= b; i++) {
    const p = (zero + dir * i * step).toFixed(1), n = i / whole, full = i % whole === 0, five = S.cm && i % 5 === 0;
    const len = T * (S.cm ? five ? .42 : .26 : full ? .42 : i % 4 === 0 ? .32 : i % 2 === 0 ? .23 : .14);
    o += flat ? `<path d="M${p} 0v${len}"/>` : `<path d="M0 ${p}h${len}"/>`;
    if (i > 0 && (S.cm ? five : full)) o += flat ? `<text x="${+p}" y="${T - 14}" text-anchor="middle">${n}</text>` : `<text x="${T - 6}" y="${+p + big * .34}" text-anchor="end">${n}</text>`;
  }
  return `<svg viewBox="0 0 ${w} ${h}" stroke="#24110a" stroke-width="1.6"><g font-family="Familjen Grotesk,sans-serif" font-weight="700" font-size="${big}" fill="#24110a" style="paint-order:stroke" stroke-linecap="butt">${o.replace(/<text/g, '<text stroke="none"')}</g></svg>`;
}

let geo = { zero: 0, inch: 1, top: 0 };
function measure() {
  const main = $('#top').getBoundingClientRect(), p = $('#photo').getBoundingClientRect(), k = HAIR[S.type];
  const scale = Math.max(p.width / k.w, p.height / k.h), H = k.h * scale, top = p.height - H;
  geo = { zero: top + H * k.tip, inch: H * k.inch, top: p.top - main.top, h: p.height, main: main.height };
  geo.max = Math.max(3, Math.min(11, Math.floor((geo.zero - 24) / geo.inch * 2) / 2)); if (S.off > geo.max) S.off = geo.max;
}
function drawCut() {
  measure(); const y = geo.zero - S.off * geo.inch, wide = innerWidth > 860, box = $('#read');
  $('#line').style.top = geo.top + y + 'px'; $('#gone').style.clipPath = `inset(${y}px 0 0 0)`;
  $('#size').textContent = size(S.off); $('#ends').textContent = ends(S.off);
  const room = geo.top + y - 24 - box.offsetHeight, need = wide ? $('.types').getBoundingClientRect().bottom - $('#top').getBoundingClientRect().top : geo.top;
  // Above the hair types the line stays on the photo and the number waits below them.
  box.classList.toggle('under', room < need); box.style.top = wide && room < need ? Math.max(16, need + 16 - geo.top - y) + 'px' : '';
  $('#line').classList.toggle('high', wide && geo.top + y < need + 10);
  const g = $('#grip'); g.setAttribute('aria-valuenow', S.off); g.setAttribute('aria-valuemax', geo.max); g.setAttribute('aria-valuetext', size(S.off) + ' off');
  $('#less').disabled = S.off <= .5; $('#more').disabled = S.off >= geo.max;
}
function drawTapes() {
  measure(); const t = $('#tape'), r = $('#roll'), e = $('#edge'), W = r.clientWidth, off = wide() ? 0 : geo.top;
  t.style.top = wide() ? 0 : geo.top + 'px';
  t.innerHTML = marks({ w: t.clientWidth, h: t.clientHeight, zero: geo.zero + geo.top - off, inch: geo.inch, dir: -1, big: wide() ? 24 : 17 });
  r.innerHTML = marks({ w: W, h: r.clientHeight, zero: 0, inch: W / 11.35, dir: 1, flat: true, big: wide() ? 34 : 20 });
  e.innerHTML = marks({ w: e.clientWidth, h: e.clientHeight, zero: 0, inch: 58, dir: 1, big: 18 });
}
const wide = () => innerWidth > 860;

const list = () => DIARY[S.day], busy = (c, at, min) => list()[c].some(([s, m]) => at * 30 < s * 30 + m && s * 30 < at * 30 + min);
const fits = (c, at) => at * 30 + tier().min <= ROWS * 30 && !busy(c, at, tier().min);
function drawBook() {
  const p = tier(); if (S.at !== null && !fits(S.chair, S.at)) S.at = S.chair = null;
  $('#dayname').textContent = say(days[S.day], { weekday: 'long', day: 'numeric', month: 'long' });
  $('#days').innerHTML = days.map((d, i) => `<button type="button" data-day="${i}" aria-pressed="${i === S.day}">${say(d, { weekday: 'short' })}<b>${d.getDate()}</b></button>`).join('');
  $('#need').textContent = `${size(S.off)} off ${S.type} hair takes ${p.min} minutes. Tap a white space that is long enough.`;
  $('#diary').innerHTML = '<h3 class="nil"></h3>' + CHAIR.map(([n, d]) => `<h3>${n}<small>${d}</small></h3>`).join('')
    + `<div class="times">${Array.from({ length: ROWS }, (_, i) => `<span>${clock(i)}</span>`).join('')}</div>`
    + CHAIR.map(([n], c) => `<div class="col">${list()[c].map(([s, m, who]) => `<div class="taken" style="top:${s * ROW}px;height:${m / 30 * ROW}px">${who}</div>`).join('')}${Array.from({ length: ROWS }, (_, i) => fits(c, i) && !(S.chair === c && S.at === i) ? `<button type="button" class="slot" data-c="${c}" data-i="${i}" style="top:${i * ROW}px" aria-label="${clock(i)} with ${n}">${clock(i)}</button>` : '').join('')}${S.chair === c ? `<div class="mine" style="top:${S.at * ROW}px;height:${p.min / 30 * ROW}px"><b></b>${p.min > 30 ? `<br>${size(S.off)}` : ''}</div>` : ''}</div>`).join('');
}
const mineName = () => { const m = $('.mine'); if (m) m.firstChild.textContent = S.name || 'You'; };
function drawCard() {
  mineName();
  const p = tier(), el = $('#slip'), when = S.at === null ? 'pick a space in the diary' : `${say(days[S.day], { weekday: 'long', day: 'numeric', month: 'long' })}, ${clock(S.at)}`;
  $('#card').classList.toggle('done', S.done);
  el.innerHTML = `<p id="hi"></p><p class="cut">${size(S.off)}</p><dl><dt>Hair</dt><dd>${S.type}</dd><dt>With</dt><dd>${S.chair === null ? 'whoever is free' : CHAIR[S.chair][0]}</dd><dt>When</dt><dd>${when}</dd><dt>Price</dt><dd>$${p.cost}</dd></dl>`
    + (S.done ? '<p class="note">Bring this card. If we go past the mark, the cut is free. (The salon is invented, so no real appointment was made.)</p><button type="button" class="link" id="again">Change it</button>'
      : '<label for="name">First name</label><input id="name" maxlength="18" autocomplete="given-name" placeholder="Write it here"><button class="go">Write me in</button><p class="err" id="err" role="alert"></p>');
  $('#hi').textContent = S.done ? `${S.name}, you are in the diary.` : 'We will take off';
  if (!S.done) $('#name').value = S.name;
}
function drawPrices() {
  $('#list').innerHTML = PRICE.map((p) => `<li><b>$${p.cost}</b><span><i>${S.cm ? p.cm : p.inch}, </i>${p.min} min</span></li>`).join('');
  $('#unit').textContent = S.cm ? 'Show inches' : 'Show centimetres';
}
const cut = (o) => { const v = Math.min(geo.max, Math.max(.5, Math.round(o * 2) / 2)); if (v === S.off) return; S.off = v; S.done = false; drawCut(); drawBook(); drawCard(); };

document.querySelectorAll('[name=type]').forEach((r) => r.addEventListener('change', () => { S.type = r.value; S.done = false; $('#now').src = $('#gone').src = `foto/${r.value}.webp`; drawTapes(); drawCut(); drawBook(); drawCard(); drawTapes(); }));
$('#less').onclick = () => cut(S.off - .5); $('#more').onclick = () => cut(S.off + .5);
$('#grip').addEventListener('keydown', (e) => { const d = { ArrowUp: .5, ArrowRight: .5, ArrowDown: -.5, ArrowLeft: -.5, PageUp: 2, PageDown: -2, Home: -99, End: 99 }[e.key]; if (d) { e.preventDefault(); cut(S.off + d); } });
{
  let from = null; const g = $('#grip');
  g.addEventListener('pointerdown', (e) => { from = { y: e.clientY, off: S.off }; g.setPointerCapture(e.pointerId); });
  g.addEventListener('pointermove', (e) => from && cut(from.off + (from.y - e.clientY) / geo.inch));
  for (const n of ['pointerup', 'pointercancel']) g.addEventListener(n, () => (from = null));
  $('#photo').addEventListener('click', (e) => cut((geo.zero - (e.clientY - $('#photo').getBoundingClientRect().top)) / geo.inch));
}
$('#unit').onclick = () => { S.cm = !S.cm; drawAll(); };
$('#days').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.day = +b.dataset.day; S.at = S.chair = null; S.done = false; drawBook(); drawCard(); $(`[data-day="${S.day}"]`).focus(); };
$('#diary').onclick = (e) => { const b = e.target.closest('.slot'); if (!b) return; S.chair = +b.dataset.c; S.at = +b.dataset.i; S.done = false; drawBook(); drawCard(); $('#name').focus({ preventScroll: wide() }); };
$('#card').addEventListener('input', (e) => { if (e.target.id !== 'name') return; S.name = e.target.value.trim(); $('#err').textContent = ''; const m = $('.mine'); if (m) m.firstChild.textContent = S.name || 'You'; });
$('#card').addEventListener('submit', (e) => { e.preventDefault(); const miss = S.at === null ? 'Pick a space in the diary first.' : S.name ? '' : 'We need a first name.'; if (miss) { $('#err').textContent = miss; if (S.at !== null) $('#name').focus(); return; } S.done = true; drawBook(); drawCard(); $('#again').focus(); });
$('#card').addEventListener('click', (e) => { if (e.target.id === 'again') { S.done = false; drawCard(); $('#name').focus(); } });
function drawAll() { drawPrices(); drawCut(); drawBook(); drawCard(); drawTapes(); }
addEventListener('load', () => ['wavy', 'curly'].forEach((t) => { new Image().src = `foto/${t}.webp`; }));
addEventListener('resize', () => { drawCut(); drawTapes(); }); document.fonts.ready.then(drawAll); drawAll();
