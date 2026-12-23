// Lager SVG-filer av Vardes egne illustrasjoner (kilder/scenery.json).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const rot = new URL('..', import.meta.url).pathname;
const art = JSON.parse(readFileSync(rot + 'kilder/scenery.json', 'utf8'));
const pine = '0,0 -.13,.41 -.07,.38 -.19,.68 -.11,.65 -.23,.95 -.034,.93 -.034,1 .034,1 .034,.93 .23,.95 .11,.65 .19,.68 .07,.38 .13,.41';
for (const m of ['utkast/img/scene', '.tmp']) mkdirSync(rot + m, { recursive: true });
export function scene(s, light, fri = false) {
  const c = { ...art.details.light, ...art.palettes.light[light] };
  const lag = shapes => shapes.map(([ink, p]) => {
    if (p.includes(' ')) return `<polygon points="${p}" fill="${c[ink]}"/>`;
    const [x, y, r] = p.split(',');
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c[ink]}"/>`;
  }).join('');
  const natt = light === 'night', skumring = light === 'twilight';
  const y = light === 'day' ? 33 : natt ? 32 : skumring ? 76 : 54;
  const stjerner = Array.from({ length: 39 }, (_, i) => `<circle cx="${(19 + i * 47) % 239}" cy="${3 + (43 * i + i * i) % 63}" r="${i % 4 ? .52 : 1}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 132" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c.top}"/><stop offset=".39" stop-color="${c.air}"/><stop offset=".7" stop-color="${c.horizon}"/></linearGradient><radialGradient id="g"><stop stop-color="${c.sun}" stop-opacity=".7"/><stop offset="1" stop-color="${c.sun}" stop-opacity="0"/></radialGradient></defs><rect width="240" height="132" fill="url(#s)"/>${natt && !fri ? `<g fill="#75fad1" opacity=".3">${art.aurora.map(p => `<polygon points="${p}"/>`).join('')}</g>` : ''}${natt ? `<g fill="${c.ice}">${stjerner}</g>` : ''}<circle cx="${s.sun}" cy="${y}" r="${Math.min(natt ? 34 : 61, fri ? y : 99)}" fill="url(#g)"/>${skumring ? '' : `<circle cx="${s.sun}" cy="${y}" r="${natt ? 11 : 18}" fill="${c.sun}"/>`}${lag(s.back)}${(s.trees ?? []).map(([x, b, h]) => `<polygon transform="translate(${x} ${b - h}) scale(${h})" points="${pine}" fill="${c.pine}"/>`).join('')}${lag(s.front)}</svg>`;
}
export const alle = [...art.scenes, ...art.landmarks];
if (process.argv[1]?.endsWith('scener.mjs')) {
  for (const s of alle) for (const l of ['day', 'dawn', 'dusk', 'twilight', 'night'])
    writeFileSync(`${rot}utkast/img/scene/${s.name.toLowerCase()}-${l}.svg`, scene(s, l));
  // Uten nordlys og avkuttet solglød, så himmelen kan fortsette over bildet.
  for (const [n, l] of [['Seilasen', 'dawn'], ['Toppstien', 'day'], ['Varden', 'dusk'], ['Rorbuer', 'night']])
    writeFileSync(`${rot}utkast/img/scene/${n.toLowerCase()}-${l}-fri.svg`, scene(alle.find(s => s.name === n), l, true));
  console.log(alle.map(s => s.name).join(' '));
  let h = '<style>img{width:300px;margin:4px}</style>';
  for (const l of ['day', 'dusk', 'night']) for (const s of alle) h += `<img src="${rot}utkast/img/scene/${s.name.toLowerCase()}-${l}.svg">`;
  writeFileSync(rot + '.tmp/scener.html', '<!DOCTYPE html>' + h);
}
