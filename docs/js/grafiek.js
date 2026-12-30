// Eén lijn met een punt per workout, getekend als SVG.
import { getal } from './ui.js';

const B = 336, H = 200, LINKS = 40, RECHTS = 14, BOVEN = 14, ONDER = 30;
function svg(tag, eig, ...kinderen) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, w] of Object.entries(eig)) e.setAttribute(k, w);
  e.append(...kinderen);
  return e;
}

/** Ronde waarden voor de verticale as, ruim om alle waarden heen. */
export function schaal(waarden) {
  const min = Math.min(...waarden), max = Math.max(...waarden), ruw = (max - min) / 3 || Math.max(max / 10, 1);
  const tien = 10 ** Math.floor(Math.log10(ruw)), stap = [1, 2, 2.5, 5, 10].map((x) => x * tien).find((x) => x >= ruw - 1e-9);
  let laag = Math.floor(min / stap + 1e-9), hoog = Math.ceil(max / stap - 1e-9);
  if (laag === hoog) { laag = Math.max(0, laag - 1); hoog += 1; }
  return Array.from({ length: hoog - laag + 1 }, (_, i) => Math.round((laag + i) * stap * 1000) / 1000);
}

/** `kies(punt)` wordt aangeroepen voor het laatste punt en bij elk punt dat je aanwijst. */
export function grafiek(punten, titel, kies) {
  const lijnen = schaal(punten.map((p) => p.waarde)), laag = lijnen[0], hoog = lijnen.at(-1);
  const x = (i) => LINKS + 10 + (i * (B - LINKS - RECHTS - 10)) / (punten.length - 1);
  const y = (w) => H - ONDER - ((w - laag) * (H - ONDER - BOVEN)) / (hoog - laag);
  const straal = punten.length > 20 ? 4 : 5;
  const kruis = svg('line', { class: 'kruis', y1: BOVEN - 6, y2: H - ONDER });
  const stippen = punten.map((p, i) => svg('circle', { class: 'stip', cx: x(i), cy: y(p.waarde), r: straal }));
  // De laatste datum staat er altijd; de andere waar er plaats is.
  const datum = (p) => new Date(p.start).toLocaleDateString('nl-BE', { day: 'numeric', month: 'short' }), slot = datum(punten.at(-1));
  const data = [svg('text', { x: B, y: H - 8, 'text-anchor': 'end' }, slot)];
  let vorige = -Infinity;
  punten.slice(0, -1).forEach((p, i) => {
    const t = datum(p);
    if (x(i) - vorige < 62 || B - x(i) < 82 || t === slot) return;
    vorige = x(i);
    data.push(svg('text', { x: x(i), y: H - 8, 'text-anchor': 'middle' }, t));
  });
  const e = svg('svg', { class: 'grafiek', viewBox: `0 0 ${B} ${H}`, role: 'img', 'aria-label': titel, tabindex: 0 },
    ...lijnen.flatMap((w) => [svg('line', { class: 'raster', x1: LINKS, x2: B, y1: y(w), y2: y(w) }), svg('text', { x: 0, y: y(w) + 4 }, getal(w))]),
    ...data, kruis, svg('polyline', { class: 'lijn', points: punten.map((p, i) => `${x(i)},${y(p.waarde)}`).join(' ') }), ...stippen);

  let nu = -1;
  const wijs = (i) => {
    if (i === nu || i < 0 || i >= punten.length) return;
    stippen[nu]?.classList.remove('nu');
    nu = i;
    stippen[i].classList.add('nu');
    kruis.setAttribute('x1', x(i)); kruis.setAttribute('x2', x(i));
    kies(punten[i]);
  };
  const volg = (ev) => {
    const r = e.getBoundingClientRect(), px = ((ev.clientX - r.left) * B) / r.width;
    wijs(Math.min(punten.length - 1, Math.max(0, Math.round(((px - x(0)) * (punten.length - 1)) / (x(punten.length - 1) - x(0))))));
  };
  e.addEventListener('pointerdown', volg);
  e.addEventListener('pointermove', volg);
  e.addEventListener('keydown', (ev) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
    if (d) { ev.preventDefault(); wijs(nu + d); }
  });
  wijs(punten.length - 1);
  return e;
}
