// Gjør Vardes landskap om til ferdig utonede WebP-bilder i offentlig/demo. Mye billigere å vise enn SVG med masker.
// Trenger Chrome, playwright-core og cwebp: node verktoy/landskap.mjs <mappe med node_modules>
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { scene, alle } from './scener.mjs';
const { chromium } = createRequire(process.argv[2] + '/')('playwright-core');
const rot = new URL('..', import.meta.url).pathname, les = f => JSON.parse(readFileSync(rot + 'kilder/' + f, 'utf8')), finn = n => alle.find(s => s.name === n);
const lopere = les('scenery.json').destinations.training.front;
const b = await chromium.launch({ channel: 'chrome' }), s = await b.newPage({ deviceScaleFactor: 3 });
for (const [navn, tegning, w] of [['trondheim', les('trondheim.json'), 300], ['fyrlykta', finn('Fyrlykta'), 142], ['toppstien', finn('Toppstien'), 250], ['veiskillet', finn('Veiskillet'), 250], ['rorbuer', finn('Rorbuer'), 250], ['loper', { ...finn('Veiskillet'), front: lopere }, 250]]) {
  const svg = scene(tegning, 'twilight', true).replace(/<rect width="240"[^>]*\/>/, ''), png = `${rot}.tmp/${navn}.png`;
  await s.setContent(`<style>body{margin:0}div{width:${w}px;height:${w * .55}px;-webkit-mask:linear-gradient(90deg,#0000 4%,#000 52%),linear-gradient(#000 74%,#0000);-webkit-mask-composite:source-in}svg{display:block;width:100%;height:100%}</style><div>${svg}</div>`);
  await s.locator('div').screenshot({ path: png, omitBackground: true });
  execFileSync('cwebp', ['-quiet', '-q', '82', '-alpha_q', '85', '-m', '6', png, '-o', `${rot}offentlig/demo/${navn}.webp`]); rmSync(png);
}
await b.close();
