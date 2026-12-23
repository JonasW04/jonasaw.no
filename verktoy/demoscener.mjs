// Lager offentlig/demo/trondheim.svg og fyrlykta.svg av Vardes egne illustrasjoner.
import { scene, alle } from './scener.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const t = JSON.parse(readFileSync(new URL('../kilder/trondheim.json', import.meta.url)));
const ut = (f, s) => writeFileSync(new URL('../offentlig/demo/' + f, import.meta.url), scene(s, 'twilight', true).replace(/<rect width="240"[^>]*\/>/, ''));
ut('trondheim.svg', t); ut('fyrlykta.svg', alle.find(s => s.name === 'Fyrlykta'));
