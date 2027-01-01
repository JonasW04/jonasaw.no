// Lager de små bildene i byvelgeren, offentlig/demo/by/<by>-liten.webp, med den samme 3D-tegneren som demoen.
// Kjør «node bygg.mjs» og start en server på dist/ først: node verktoy/bybilder.mjs <mappe med node_modules> [adresse]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(process.argv[2] + '/')('playwright-core'), url = process.argv[3] ?? 'http://localhost:4173/';
const rot = new URL('..', import.meta.url).pathname, mappe = readFileSync(`${rot}dist/index.html`, 'utf8').match(/\/v\/\w+\/demo/)[0];
const b = await chromium.launch({ ...(process.env.KROM ? { executablePath: process.env.KROM } : { channel: 'chrome' }), args: ['--enable-unsafe-swiftshader'] }), s = await b.newPage({ deviceScaleFactor: 2 });
await s.goto(url);
const bilder = await s.evaluate(async mappe => {
  const { lagScene } = await import(`${mappe}/by3d.js`), { SENTRUM } = await import(`${mappe}/lese.js`), c = document.createElement('canvas'), ut = {};
  c.style.cssText = 'position:fixed;inset:0 auto auto 0;width:432px;height:288px'; document.body.append(c);
  let ferdig; const scene = lagScene(c, { rolig: true, tegnet: () => ferdig?.() }); scene.storrelse();
  for (const [by, { x, y, retning, tilt }] of Object.entries(SENTRUM)) {
    await scene.vis(by, []); scene.gli({ x, y, retning, tilt: tilt + .12, avstand: 2000, natt: 0, varme: .3, solH: .6, solR: 3.6 }, 0);
    await new Promise(f => { ferdig = f; scene.be(); }); ferdig = null;
    scene.be(); await new Promise(f => { ferdig = () => { const l = document.createElement('canvas'); l.width = 216; l.height = 144; const t = l.getContext('2d'); t.fillStyle = '#f5f4ef'; t.fillRect(0, 0, 216, 144); t.imageSmoothingQuality = 'high'; t.drawImage(c, c.width * .12, c.height * .14, c.width * .76, c.height * .76, 0, 0, 216, 144); ut[by] = l.toDataURL('image/webp', .8).split(',')[1]; f(); }; }); ferdig = null;
  }
  return ut;
}, mappe);
for (const [by, data] of Object.entries(bilder)) writeFileSync(`${rot}offentlig/demo/by/${by}-liten.webp`, Buffer.from(data, 'base64'));
await b.close();
