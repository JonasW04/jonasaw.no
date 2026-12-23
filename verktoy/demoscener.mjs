// Lager landskapene i Varde-demoen (offentlig/demo/*.svg) av Vardes egne illustrasjoner.
import { scene, alle } from './scener.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const t = JSON.parse(readFileSync(new URL('../kilder/trondheim.json', import.meta.url)));
const ut = (f, s) => writeFileSync(new URL('../offentlig/demo/' + f, import.meta.url), scene(s, 'twilight', true).replace(/<rect width="240"[^>]*\/>/, ''));
ut('trondheim.svg', t); ut('fyrlykta.svg', alle.find(s => s.name === 'Fyrlykta'));
const art = JSON.parse(readFileSync(new URL('../kilder/scenery.json', import.meta.url))), finn = n => alle.find(s => s.name === n);
ut('toppstien.svg', finn('Toppstien')); ut('veiskillet.svg', finn('Veiskillet')); ut('rorbuer.svg', finn('Rorbuer'));
ut('loper.svg', { ...finn('Veiskillet'), front: art.destinations.training.front });
