// Lager offentlig/demo/kart.json: tall per kommune (ingen enkeltsteder) og kystlinjer til det lille kartet.
// Kilder: kilder/kart.json (smilefjeskartet.no/data/kart.json) og kilder/land-10m.json (Natural Earth, fri bruk,
// via https://cdn.jsdelivr.net/npm/world-atlas@2/countries-10m.json).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const rot = new URL('..', import.meta.url).pathname;
const les = f => JSON.parse(readFileSync(rot + 'kilder/' + f, 'utf8'));
const S = 100000, [V, N, O, SOR] = [-36, 76, 68, 49];
const px = l => (l + 180) / 360 * S, py = b => (1 - Math.asinh(Math.tan(b * Math.PI / 180)) / Math.PI) / 2 * S;
const [x0, y0, x1, y1] = [px(V), py(N), px(O), py(SOR)];

const data = les('kart.json');
const k = data.kommuner.map(([nr, navn, fylke]) => ({ nr, navn, fylke, xs: [], ys: [], t: [0, 0, 0] }));
for (const s of data.steder) {
  const m = k[s[7]], verst = s[11]; // verste karakter siste tre år: 0 og 1 smil, 2 strekmunn, 3 sur munn
  m.xs.push(px(s[3])); m.ys.push(py(s[4])); m.t[verst < 2 ? 0 : verst - 1]++;
}
const median = a => a.sort((a, b) => a - b)[a.length >> 1];
const kommuner = k.filter(m => m.xs.length).map(m => [m.nr, m.navn, m.fylke, +(median(m.xs) - x0).toFixed(1), +(median(m.ys) - y0).toFixed(1), ...m.t]);

const topo = les('land-10m.json'), { scale: [a, b], translate: [c, d] } = topo.transform;
const forenkle = (p, tol) => {
  if (p.length < 3) return p;
  const behold = new Uint8Array(p.length), stabel = [[0, p.length - 1]]; behold[0] = behold[p.length - 1] = 1;
  while (stabel.length) {
    const [i, j] = stabel.pop(), [ax, ay] = p[i], dx = p[j][0] - ax, dy = p[j][1] - ay, l = Math.hypot(dx, dy); let maks = 0, m = 0;
    for (let q = i + 1; q < j; q++) {
      const e = l ? Math.abs(dy * (p[q][0] - ax) - dx * (p[q][1] - ay)) / l : Math.hypot(p[q][0] - ax, p[q][1] - ay);
      if (e > maks) maks = e, m = q;
    }
    if (maks > tol) behold[m] = 1, stabel.push([i, m], [m, j]);
  }
  return p.filter((_, i) => behold[i]);
};
// Norges egne grenser og kyst får flere detaljer enn resten.
const norske = new Set(topo.objects.countries.geometries.find(g => g.id === '578').arcs.flat(3).map(i => i < 0 ? ~i : i));
const buer = topo.arcs.map((arc, nr) => { let x = 0, y = 0; return forenkle(arc.map(([u, v]) => { x += u; y += v; return [px(x * a + c) - x0, py(Math.max(-80, Math.min(84, y * b + d))) - y0]; }), norske.has(nr) ? 1.6 : 8); });
const B = x1 - x0, H = y1 - y0;
const klipp = r => [[0, 0, 1], [0, B, -1], [1, 0, 1], [1, H, -1]].reduce((r, [i, g, s]) => {
  const ut = [];
  r.forEach((p, n) => {
    const q = r[(n + r.length - 1) % r.length], inne = v => (v[i] - g) * s >= 0;
    if (inne(p) !== inne(q)) { const t = (g - q[i]) / (p[i] - q[i]); ut.push([q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]); }
    if (inne(p)) ut.push(p);
  });
  return ut;
}, r);
const areal = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
let norge = '', andre = '';
for (const g of topo.objects.countries.geometries) for (const poly of g.type === 'Polygon' ? [g.arcs] : g.arcs ?? []) for (const ring of poly) {
  const no = g.id === '578', hel = [];
  for (const [x, y] of ring.flatMap(i => i < 0 ? [...buer[~i]].reverse() : buer[i])) { // Russland krysser datolinjen.
    const f = hel.at(-1)?.[0] ?? x; hel.push([x - Math.round((x - f) / S) * S, y]);
  }
  for (const flytt of [-S, 0, S]) {
  const r = klipp(hel.map(([x, y]) => [x + flytt, y]));
  if (r.length < 3 || areal(r) < (no ? 6 : 400)) continue;
  const h = r.map(p => p.map(Math.round)).filter((p, i, a) => !i || p + '' !== a[i - 1] + '');
  let s = `M${h[0]}l`; for (let i = 1; i < h.length; i++) s += `${i > 1 ? ' ' : ''}${h[i][0] - h[i - 1][0]},${h[i][1] - h[i - 1][1]}`;
  if (no) norge += s + 'z'; else andre += s + 'z';
  }
}
mkdirSync(rot + 'offentlig/demo', { recursive: true });
const ut = JSON.stringify({ dato: data.generert.slice(0, 10), b: Math.round(B), h: Math.round(H), norge, andre, kommuner });
writeFileSync(rot + 'offentlig/demo/kart.json', ut);
console.log(`${kommuner.length} kommuner, ${kommuner.reduce((s, m) => s + m[5] + m[6] + m[7], 0)} steder, ${(ut.length / 1024).toFixed(0)} kB (Norge ${(norge.length / 1024).toFixed(0)}, andre ${(andre.length / 1024).toFixed(0)})`);
