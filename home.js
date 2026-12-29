// The four photographs of the door share one frame. The other three load after the page and wait hidden.
const SAYS = {
  polite: 'Polite notice. This invoice was due on Friday. We expect it slipped your mind.',
  second: 'Second notice. Two weeks have passed. Please name a day that suits you.',
  final: 'Final notice. Thirty days have passed. Work is on hold until this is paid.',
  paid: 'Thank you. Paid in full. This sign can come down now.',
};
const door = document.getElementById('door'), frames = { polite: door.firstElementChild };
const frame = (kind) => {
  if (frames[kind]) return frames[kind];
  const next = frames.polite.cloneNode(true);
  next.hidden = true;
  next.innerHTML = next.innerHTML.replaceAll('-polite.webp', `-${kind}.webp`);
  door.append(next);
  return (frames[kind] = next);
};
const ready = (kind) => frame(kind).querySelector('img').decode().catch(() => {});

let late = 'polite';
async function show(kind) {
  late = kind;
  // Once loaded, the change must not wait for anything.
  if (!frame(kind).querySelector('img').complete) await ready(kind);
  // Someone may have chosen again while the picture was loading.
  if (late !== kind) return;
  for (const [k, el] of Object.entries(frames)) el.hidden = k !== kind;
  frame(kind).querySelector('img').alt = `Sign on a green wooden door: ${SAYS[kind]}`;
  document.getElementById('says').textContent = SAYS[kind];
}
document.querySelectorAll('[name=late]').forEach((r) => r.addEventListener('change', () => show(r.value)));
addEventListener('load', () => Object.keys(SAYS).forEach(ready));
