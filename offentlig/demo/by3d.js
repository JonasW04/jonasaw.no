// Tegner byene i leseplasser-demoen i 3D med WebGL2, uten biblioteker. Filene i /demo/by/ lages av verktoy/bykart.py.
// Det tegnes bare når noe endrer seg, så en by som står stille, koster ingenting.
const TAU = Math.PI * 2, klem = (v, a, b) => Math.min(b, Math.max(a, v)), bland = (a, b, t) => a + (b - a) * t;
const myk = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

const FELLES = `#version 300 es
precision highp float; precision highp int;
uniform mat4 kamera, sol; uniform vec3 solretning, oye; uniform vec3 fokus; uniform float natt, varme, vekst, radius; uniform highp sampler2DShadow skygge;
float stig(vec2 p){ float d=length(p)/radius; return clamp(vekst*2.1-d*1.1,0.,1.); }
// Byen er en øy som blekner ut rundt det kameraet ser på. fokus er (x, y, rekkevidde).
float utsnitt(vec2 p){ return (1.-smoothstep(.70,1.,length(p-fokus.xy)/fokus.z))*(1.-smoothstep(.82,.97,length(p)/radius)); }
float sprett(float t){ return t>=1.?1.:1.-pow(1.-t,3.)*cos(t*4.2); }`;
const FARGE = `
in vec3 verden; out vec4 ut;
float lysfra(vec3 n){
  float l=max(dot(n,solretning),0.); if(l<=0.) return 0.;
  vec4 s=sol*vec4(verden+n*3.,1.); vec3 p=s.xyz*.5+.5; if(p.x<0.||p.y<0.||p.x>1.||p.y>1.) return l;
  float sum=0.; for(int i=0;i<4;i++) sum+=texture(skygge,vec3(p.xy+(vec2(i&1,i>>1)-.5)/2048.*1.4,p.z-.0012)); return l*sum*.25;
}
float kant(){ return utsnitt(verden.xy); }
vec3 belys(vec3 farge, vec3 n){
  float l=lysfra(n), himmel=.5+.5*n.z;
  vec3 dag=farge*(mix(vec3(.50,.55,.68),vec3(.70,.75,.86),himmel)+mix(vec3(.46,.42,.34),vec3(.62,.44,.22),varme)*l);
  vec3 kveld=farge*(mix(vec3(.36,.39,.55),vec3(.49,.53,.70),himmel)+vec3(.20,.20,.20)*l);
  return mix(dag,kveld,natt);
}
void ferdig(vec3 c, float a){ a*=kant(); ut=vec4(c*a,a); }`;

const BAKKE_V = `${FELLES}
layout(location=0) in vec3 pos; layout(location=1) in vec3 normal; out vec3 verden, n; out vec2 uv;
void main(){ verden=pos; n=normal; uv=vec2(pos.x/radius*.5+.5,.5-pos.y/radius*.5); gl_Position=kamera*vec4(pos,1.); }`;
const BAKKE_F = `${FELLES}${FARGE}
in vec3 n; in vec2 uv; uniform sampler2D veier, vann, gront;
void main(){
  float v=smoothstep(.35,.65,texture(vann,uv).r), g=texture(gront,uv).r, vei=smoothstep(.12,.8,texture(veier,uv).r);
  vec3 N=normalize(n); float snau=smoothstep(.97,.80,N.z)*(1.-v);
  vec3 mark=mix(vec3(.925,.910,.870),vec3(.800,.875,.690),smoothstep(.1,.6,g)); mark=mix(mark,vec3(.640,.760,.540),smoothstep(.62,1.,g)); mark=mix(mark,vec3(.80,.79,.75),snau*.5);
  mark=mix(mark,vec3(1.),vei*.85*(1.-natt*.7));
  vec3 c=belys(mark,N);
  vec3 blikk=normalize(oye-verden); float glans=pow(1.-max(blikk.z,0.),3.);
  vec3 sjo=mix(mix(vec3(.60,.80,.90),vec3(.80,.91,.96),glans),mix(vec3(.37,.47,.66),vec3(.60,.67,.82),glans),natt);
  sjo*=mix(.86+.14*lysfra(vec3(0,0,1))/max(solretning.z,.05),1.,natt); sjo=mix(sjo,vec3(1.,.80,.58),varme*glans*.8*(1.-natt));
  c=mix(c,sjo,v*(1.-vei*.9));
  float lykt=max(0.,textureLod(veier,uv,3.5).r-.04);
  c=mix(c,vec3(1.,.87,.62),natt*clamp(vei*vei*.9+lykt*.7*(1.-v),0.,.92));
  ferdig(c,1.);
}`;

const HUS_V = `${FELLES}
layout(location=0) in vec3 pos; layout(location=1) in vec3 normal; layout(location=2) in vec3 vegg; layout(location=3) in vec3 hus;
uniform sampler2D steder; uniform float valgt; out vec3 verden, n; out vec3 flate; flat out float fro; flat out vec4 sted; flat out vec2 fylt; flat out float er;
void main(){
  float t=sprett(stig(hus.xy)); vec3 p=pos; p.z=mix(vegg.z-1.,pos.z,t); int nr=int(hus.z+.5);
  verden=p; n=normal; flate=vec3(vegg.x,pos.z-vegg.z,vegg.y); fro=fract(sin(dot(hus.xy,vec2(12.9898,78.233)))*43758.5453);
  sted=nr>0?texelFetch(steder,ivec2(nr-1,0),0):vec4(0); fylt=nr>0?texelFetch(steder,ivec2(nr-1,1),0).rg:vec2(0); er=nr>0&&abs(float(nr)-valgt)<.5?1.:0.;
  gl_Position=t<=0.?vec4(2.,2.,2.,1.):kamera*vec4(p,1.);
}`;
const HUS_F = `${FELLES}${FARGE}
in vec3 n; in vec3 flate; flat in float fro; flat in vec4 sted; flat in vec2 fylt; flat in float er;
float slump(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+fro*91.)*43758.5453); }
void main(){
  vec3 N=normalize(n); bool tak=flate.z>.5;
  vec3 farge=tak?mix(vec3(.985,.975,.955),mix(vec3(.93,.80,.72),vec3(.86,.86,.87),step(.5,fro)),step(1.5,flate.z)*.75):vec3(.975,.965,.945)-fro*.04;
  // Huset fylles nedenfra etter hvor fullt det er, og taket får mer farge.
  float fyll=tak?.50+.48*fylt.y:mix(.34,.94,1.-smoothstep(-.25,.25,flate.y-fylt.x*128.));
  if(sted.a>0.) farge=mix(farge,sted.rgb,fyll);
  vec3 c=belys(farge,N); if(!tak) c*=mix(.80,1.,smoothstep(0.,9.,flate.y));
  if(!tak){
    vec2 rute=vec2(flate.x/3.4,(flate.y-.6)/3.1), i=floor(rute), f=fract(rute); float bredt=max(fwidth(rute.x),fwidth(rute.y));
    float vindu=step(.24,f.x)*step(f.x,.76)*step(.28,f.y)*step(f.y,.78), skarp=1.-smoothstep(.3,.9,bredt);
    float pa=step(sted.a>0.?.25:.66,slump(i));
    c=mix(c,c*mix(vec3(.80,.85,.92),vec3(.7),natt),vindu*skarp*(1.-natt));
    c=mix(c,vec3(.98,.80,.58),natt*.30*(1.-smoothstep(0.,11.,flate.y)));
    c=mix(c,mix(vec3(1.,.84,.50),sted.rgb+.25,step(.01,sted.a)*.5),natt*mix(.75*pa,vindu*pa,skarp));
  }
  if(sted.a>0.) c=mix(c,sted.rgb*mix(1.,tak?1.02:.86,natt),sted.a*natt*.86*fyll);
  c=mix(c,mix(c,vec3(1.),.22),er); ferdig(c,1.);
}`;

const TRE_V = `${FELLES}
layout(location=0) in vec3 pos; layout(location=1) in vec3 normal; layout(location=2) in vec3 rot; out vec3 verden, n; out float mork;
void main(){ float s=fract(rot.x*.137+rot.y*.311), h=sprett(stig(rot.xy)); verden=rot+pos*vec3(3.6,3.6,8.)*(.75+s*.7)*h; n=normal; mork=s; gl_Position=h<=0.?vec4(2.,2.,2.,1.):kamera*vec4(verden,1.); }`;
const TRE_F = `${FELLES}${FARGE}
in vec3 n; in float mork; void main(){ ferdig(belys(mix(vec3(.58,.74,.50),vec3(.42,.62,.44),mork),normalize(n)),1.); }`;
const SKYGGE_F = `#version 300 es
precision lowp float; void main(){}`;
// Glorien rundt åpne steder om natta.
const GLO_V = `${FELLES}
layout(location=0) in vec2 hjorne; layout(location=1) in vec3 midt; layout(location=2) in vec4 tone; uniform vec2 forhold; out vec2 p; out vec4 f;
void main(){ vec4 q=kamera*vec4(midt,1.); q.xy+=hjorne*forhold*95.*tone.a; gl_Position=q; p=hjorne; f=tone; f.a*=natt*stig(midt.xy)*utsnitt(midt.xy); }`;
const GLO_F = `#version 300 es
precision highp float; in vec2 p; in vec4 f; out vec4 ut; void main(){ float d=max(0.,1.-length(p)); ut=vec4(f.rgb*d*d*d*.22*f.a,0.); }`;

const gang = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[i * 4 + j] += a[k * 4 + j] * b[i * 4 + k]; return r; };
const minus = (a, b) => a.map((v, i) => v - b[i]), prikk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kryss = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], enhet = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
function sePa(oye, mot, opp = [0, 0, 1]) {
  const z = enhet(minus(oye, mot)), x = enhet(kryss(opp, z)), y = kryss(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -prikk(x, oye), -prikk(y, oye), -prikk(z, oye), 1]);
}

/** Leser <by>.bin og bygger nettet av hus, trær og terreng. */
async function lesBy(slug) {
  const [bin, bilde] = await Promise.all([
    fetch(`/demo/by/${slug}.bin`).then(async r => {
      if (!r.ok) throw new Error(`${slug}.bin: ${r.status}`);
      const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2);
      return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
    }),
    fetch(`/demo/by/${slug}.webp`).then(r => { if (!r.ok) throw new Error(`${slug}.webp: ${r.status}`); return r.blob(); }).then(createImageBitmap),
  ]);
  const d = new DataView(bin), [nHus, nHj, nTri, nTre, N] = Array.from({ length: 5 }, (_, i) => d.getUint32(i * 4, true)), R = d.getFloat32(24, true), steg = d.getFloat32(28, true);
  let o = 32;
  const u8 = n => new Uint8Array(bin, (o += n) - n, n), ord = n => { const a = u8(n), b = u8(n); return i => a[i] | b[i] << 8; }, i16 = n => { const f = ord(n); return i => f(i) << 16 >> 16; };
  const antall = u8(nHus), hoyder = u8(nHus), slag = u8(nHus), dx = i16(nHj), dy = i16(nHj), tri = u8(nTri), tx = i16(nTre), ty = i16(nTre), hk = ord((N + 1) ** 2);
  const rute = (i, j) => hk(klem(j, 0, N) * (N + 1) + klem(i, 0, N)) * steg;
  const z = (x, y) => { const u = (x + R) / (2 * R) * N, v = (y + R) / (2 * R) * N, i = klem(Math.floor(u), 0, N - 1), j = klem(Math.floor(v), 0, N - 1), a = u - i, b = v - j; return bland(bland(rute(i, j), rute(i + 1, j), a), bland(rute(i, j + 1), rute(i + 1, j + 1), a), b); };

  const bakke = new Float32Array((N + 1) ** 2 * 6), bi = new Uint16Array(N * N * 6), celle = 2 * R / N;
  for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++, k += 6) bakke.set([-R + i * celle, -R + j * celle, rute(i, j), ...enhet([rute(i - 1, j) - rute(i + 1, j), rute(i, j - 1) - rute(i, j + 1), 2 * celle])], k);
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 6) { const a = j * (N + 1) + i, c = a + N + 1; bi.set([a, a + 1, c, a + 1, c + 1, c], k); }

  // 12 tall per punkt: sted, normal, (meter langs veggen, flatetype, grunnhøyde), (husets midtpunkt, nummer på lesestedet)
  const punkter = new Float32Array((nHj * 6 + nTri + nHus * 12) * 12); let p = 0;
  const husene = [];
  for (let h = 0, a = 0, t = 0; h < nHus; h++) {
    const n = antall[h], xy = []; let x = 0, y = 0, mx = 0, my = 0, bunn = 1e9;
    for (let i = 0; i < n; i++, a++) { x += dx(a); y += dy(a); xy.push([x / 4, y / 4]); mx += x / 4 / n; my += y / 4 / n; bunn = Math.min(bunn, z(x / 4, y / 4)); }
    const hoy = hoyder[h] / 2, topp = bunn + hoy, start = p / 12;
    const sett = (q, nr, u, type) => { punkter.set([q[0], q[1], q[2], nr[0], nr[1], nr[2], u, type, bunn, mx, my, 0], p); p += 12; };
    const flate = (qs, type, u = [0, 0, 0]) => { const nr = enhet(kryss(minus(qs[1], qs[0]), minus(qs[2], qs[0]))); qs.forEach((q, i) => sett(q, nr, u[i], type)); };
    const skra = slag[h] === 1, L = (i, j) => Math.hypot(xy[i][0] - xy[j][0], xy[i][1] - xy[j][1]), kort = skra && L(0, 1) < L(1, 2) ? 0 : 1;
    const gesims = skra ? topp - Math.min(hoy * .35, Math.min(L(0, 1), L(1, 2)) * .32) : topp;
    for (let i = 0; i < n; i++) {
      const A = xy[i], B = xy[(i + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const q = [[...A, bunn - 1], [...B, bunn - 1], [...B, gesims], [...A, gesims]];
      flate([q[0], q[1], q[2]], 0, [0, l, l]); flate([q[0], q[2], q[3]], 0, [0, l, 0]);
    }
    if (skra) {
      const H = i => [...xy[(i + kort) % 4], gesims], midt = (A, B) => [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, topp], a0 = H(0), b0 = H(1), c0 = H(2), d0 = H(3), m1 = midt(a0, b0), m2 = midt(c0, d0), l = L(kort, (kort + 1) % 4);
      flate([a0, b0, m1], 0, [0, l, l / 2]); flate([c0, d0, m2], 0, [0, l, l / 2]);
      flate([b0, c0, m2], 2); flate([b0, m2, m1], 2); flate([d0, a0, m1], 2); flate([d0, m1, m2], 2);
    } else for (const slutt = t + (n - 2) * 3; t < slutt && t < nTri; t += 3) {
      const q = [0, 1, 2].map(k => [...xy[tri[t + k]], topp]); if (kryss(minus(q[1], q[0]), minus(q[2], q[0]))[2] < 0) q.reverse(); flate(q, 1);
    }
    husene.push({ x: mx, y: my, topp, hoy: gesims - bunn, start, antall: p / 12 - start });
  }
  const traer = new Float32Array(nTre * 3); for (let i = 0; i < nTre; i++) traer.set([tx(i) / 4, ty(i) / 4, z(tx(i) / 4, ty(i) / 4)], i * 3);
  return { slug, R, z, bakke, bi, punkter: punkter.subarray(0, p), husene, traer, bilde };
}
const lagret = new Map();
export const hentBy = slug => { if (!lagret.has(slug)) lagret.set(slug, lesBy(slug).catch(f => { lagret.delete(slug); throw f; })); return lagret.get(slug); };

/** Solhøyde og retning (fra nord mot øst) i radianer. */
export function solen(ms, lat, lon) {
  const r = Math.PI / 180, n = ms / 864e5 - 10957.5, g = (357.528 + .9856003 * n) * r, l = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * r, e = 23.439 * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), dek = Math.asin(Math.sin(e) * Math.sin(l)), t = (280.46061837 + 360.98564736629 * n + lon) * r - ra, b = lat * r;
  return { hoyde: Math.asin(Math.sin(b) * Math.sin(dek) + Math.cos(b) * Math.cos(dek) * Math.cos(t)), retning: Math.atan2(-Math.sin(t) * Math.cos(dek), Math.sin(dek) * Math.cos(b) - Math.cos(dek) * Math.cos(t) * Math.sin(b)) };
}

/** Kobler en by til et lerret. `tegnet` kalles etter hvert bilde, så navnelappene kan flyttes med. */
export function lagScene(lerret, { tegnet, rolig }) {
  const gl = lerret.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [t, k] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  const P = { bakke: program(BAKKE_V, BAKKE_F), hus: program(HUS_V, HUS_F), tre: program(TRE_V, TRE_F), glo: program(GLO_V, GLO_F), husSkygge: program(HUS_V, SKYGGE_F), treSkygge: program(TRE_V, SKYGGE_F) };
  const buffer = (data, type = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
  const felt = (i, n, steg, fra, per = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, steg * 4, fra * 4); gl.vertexAttribDivisor(i, per); };
  const tekstur = (enhet_, bilde, intern, format, filter, mip) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + enhet_); gl.bindTexture(gl.TEXTURE_2D, t);
    if (bilde) gl.texImage2D(gl.TEXTURE_2D, 0, intern, format, gl.UNSIGNED_BYTE, bilde);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : filter); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  };
  // Skyggekart
  const SK = 2048, skygge = tekstur(0, null, 0, 0, gl.LINEAR); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SK, SK);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const ramme = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, ramme); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, skygge, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // Et tre er en kjegle med seks sider.
  const kjegle = new Float32Array(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU, b = (i + 1) / 6 * TAU, m = (a + b) / 2; return [[Math.cos(a), Math.sin(a), 0], [Math.cos(b), Math.sin(b), 0], [0, 0, 1]].flatMap(q => [...q, ...enhet([Math.cos(m), Math.sin(m), .45])]); }).flat());
  const kjegleB = buffer(kjegle), firkantB = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), gloB = gl.createBuffer(), stedT = tekstur(4, null, 0, 0, gl.NEAREST), gloVao = gl.createVertexArray();
  gl.bindVertexArray(gloVao); gl.bindBuffer(gl.ARRAY_BUFFER, firkantB); felt(0, 2, 2, 0); gl.bindBuffer(gl.ARRAY_BUFFER, gloB); felt(1, 3, 7, 0, 1); felt(2, 4, 7, 3, 1); gl.bindVertexArray(null);

  let by = null, nett = null, steder = [], glorier = 0, venter = 0, skyggeGammel = true, synlig = true, matrise = new Float32Array(16), generasjon = 0, skyggeSol = [0, 0, 0], solM = null;
  // Alt som glir, har en verdi nå og et mål: [fra, til, start, varighet]
  const verdi = { x: 0, y: 0, avstand: 3000, retning: 0, tilt: .8, natt: 0, varme: 0, solH: .6, solR: 2.6, vekst: 0 }, baner = new Map();
  const be = () => { if (!venter && synlig) venter = requestAnimationFrame(tegn); };
  function gli(mal, ms, jevnt = false) {
    for (const [k, til] of Object.entries(mal)) {
      let t = til; if (k === 'retning' || k === 'solR') t = verdi[k] + (((til - verdi[k]) % TAU) + TAU * 1.5) % TAU - Math.PI;
      if (rolig || !ms) { verdi[k] = t; baner.delete(k); } else if (Math.abs(t - verdi[k]) > 1e-5) baner.set(k, [verdi[k], t, performance.now(), ms, jevnt]); else baner.delete(k);
    }
    be();
  }

  function last(b) {
    skyggeGammel = true;
    if (nett) { nett.buffere.forEach(x => gl.deleteBuffer(x)); nett.vaoer.forEach(x => gl.deleteVertexArray(x)); nett.teksturer.forEach(x => gl.deleteTexture(x)); }
    const nr = new Map(); steder.forEach((s, i) => { if (s.hus >= 0 && !nr.has(s.hus)) nr.set(s.hus, i + 1); });
    b.husene.forEach((h, i) => { const v = nr.get(i) ?? 0; for (let k = h.start; k < h.start + h.antall; k++) b.punkter[k * 12 + 11] = v; });
    const vao = f => { const v = gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; }, buffere = [];
    const B = (d, t) => { const x = buffer(d, t); buffere.push(x); return x; };
    const bakke = vao(() => { B(b.bakke); felt(0, 3, 6, 0); felt(1, 3, 6, 3); B(b.bi, gl.ELEMENT_ARRAY_BUFFER); });
    const hus = vao(() => { B(b.punkter); for (let i = 0; i < 4; i++) felt(i, 3, 12, i * 3); });
    const tre = vao(() => { gl.bindBuffer(gl.ARRAY_BUFFER, kjegleB); felt(0, 3, 6, 0); felt(1, 3, 6, 3); B(b.traer); felt(2, 3, 3, 0, 1); });
    const klipp = (x, y, s) => { const c = document.createElement('canvas'); c.width = c.height = s; c.getContext('2d').drawImage(b.bilde, x, y, s, s, 0, 0, s, s); return c; };
    const teksturer = [[1, 0, 0, 1536], [2, 0, 1536, 768], [3, 768, 1536, 768]].map(([e, x, y, s]) => tekstur(e, klipp(x, y, s), gl.R8, gl.RED, gl.LINEAR, true));
    nett = { buffere, vaoer: [bakke, hus, tre], teksturer, nB: b.bi.length, nH: b.punkter.length / 12, nT: b.traer.length / 3 };
  }

  const rekkevidde = () => verdi.avstand * .47;
  const solvektor = () => { const h = Math.max(verdi.solH, .30); return [Math.sin(verdi.solR) * Math.cos(h), Math.cos(verdi.solR) * Math.cos(h), Math.sin(h)]; };
  function kameraet() {
    const b = lerret.width, h = lerret.height, a = verdi.avstand, t = verdi.tilt, bz = by.z(klem(verdi.x, -by.R, by.R), klem(verdi.y, -by.R, by.R));
    const mot = [verdi.x, verdi.y, bz], oye = [mot[0] - Math.sin(verdi.retning) * Math.cos(t) * a, mot[1] - Math.cos(verdi.retning) * Math.cos(t) * a, bz + Math.sin(t) * a];
    oye[2] = Math.max(oye[2], by.z(klem(oye[0], -by.R, by.R), klem(oye[1], -by.R, by.R)) + 60);
    const f = 1 / Math.tan(.30), n = Math.max(20, a * .08), fj = a + by.R * 2.6;
    return { oye, f, m: gang(new Float32Array([f * h / b, 0, 0, 0, 0, f, 0, 0, 0, 0, (fj + n) / (n - fj), -1, 0, 0, 2 * fj * n / (n - fj), 0]), sePa(oye, mot)) };
  }
  function tegn() {
    venter = 0; if (!by || !nett || !synlig || gl.isContextLost()) return;
    const na = performance.now();
    for (const [k, [a, b, start, ms, jevnt]] of baner) { const t = klem((na - start) / ms, 0, 1); verdi[k] = bland(a, b, k === 'vekst' || jevnt ? t : myk(t)); if (k === 'vekst') skyggeGammel = true; if (t >= 1) baner.delete(k); }
    const sv = solvektor(), k = kameraet(), S = by.R * 1.02;
    // Skyggene tegnes bare på nytt når sola har flyttet seg merkbart.
    if (Math.hypot(...sv.map((v, i) => v - skyggeSol[i])) > .02) skyggeGammel = true;
    if (skyggeGammel) { skyggeSol = sv; solM = gang(new Float32Array([1 / S, 0, 0, 0, 0, 1 / S, 0, 0, 0, 0, -1 / (S * 1.6), 0, 0, 0, -1, 1]), sePa(sv.map(x => x * S * 1.6), [0, 0, 0])); }
    const bruk = pr => { const { p, u } = pr; gl.useProgram(p);
      gl.uniformMatrix4fv(u.kamera, false, pr.skygge ? solM : k.m); gl.uniformMatrix4fv(u.sol ?? null, false, solM); gl.uniform3fv(u.solretning ?? null, sv); gl.uniform3fv(u.oye ?? null, k.oye); gl.uniform3f(u.fokus ?? null, verdi.x, verdi.y, rekkevidde());
      for (const n of ['natt', 'varme', 'vekst']) gl.uniform1f(u[n] ?? null, verdi[n]); gl.uniform1f(u.radius ?? null, by.R); gl.uniform1f(u.valgt ?? null, valgtNr);
      gl.uniform1i(u.skygge ?? null, 0); gl.uniform1i(u.veier ?? null, 1); gl.uniform1i(u.vann ?? null, 2); gl.uniform1i(u.gront ?? null, 3); gl.uniform1i(u.steder ?? null, 4); return u; };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
    nett.teksturer.forEach((t, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, stedT);
    const [vB, vH, vT] = nett.vaoer;
    if (skyggeGammel) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, ramme); gl.viewport(0, 0, SK, SK); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
      P.husSkygge.skygge = P.treSkygge.skygge = true;
      bruk(P.husSkygge); gl.bindVertexArray(vH); gl.drawArrays(gl.TRIANGLES, 0, nett.nH); bruk(P.treSkygge); gl.bindVertexArray(vT); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, nett.nT);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); skyggeGammel = false;
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, skygge);
    gl.viewport(0, 0, lerret.width, lerret.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    bruk(P.bakke); gl.bindVertexArray(vB); gl.drawElements(gl.TRIANGLES, nett.nB, gl.UNSIGNED_SHORT, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    bruk(P.hus); gl.bindVertexArray(vH); gl.drawArrays(gl.TRIANGLES, 0, nett.nH);
    bruk(P.tre); gl.bindVertexArray(vT); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, nett.nT);
    if (glorier && verdi.natt > .01) {
      gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE); const u = bruk(P.glo); gl.uniform2f(u.forhold, k.f * lerret.height / lerret.width, k.f);
      gl.bindVertexArray(gloVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, glorier);
    }
    gl.bindVertexArray(null); matrise = k.m; tegnet(api); if (baner.size) be();
  }

  let valgtNr = 0;
  const api = {
    verdi, gli, be,
    /** steder: [{ x, y, hus }]. Huset de ligger i, får fargen til det første stedet der. */
    async vis(slug, nye) {
      const g = ++generasjon; if (by && !rolig) gli({ vekst: 0 }, 420);
      const [b] = await Promise.all([hentBy(slug), new Promise(f => setTimeout(f, by && !rolig ? 430 : 0))]); if (g !== generasjon) return false;
      by = b; valgtNr = 0; steder = nye.map(s => ({ ...s, z: s.hus >= 0 ? b.husene[s.hus].topp : b.z(s.x, s.y) + 4 })); last(b); verdi.vekst = 0; baner.delete('vekst'); gli({ vekst: 1 }, 1500); return true;
    },
    /** farger: [r, g, b, styrke, hvor fullt] per sted i samme rekkefølge, 0 til 1. */
    fargelegg(farger) {
      const byte = new Uint8Array(256 * 8), glo = [], delt = new Map();
      steder.forEach((s, i) => { const f = farger[i]; if (!f) return; const n = s.hus >= 0 ? steder.findIndex(t => t.hus === s.hus) : i, d = delt.get(n); if (!d || f[3] > d[3]) delt.set(n, f); });
      for (const [n, f] of delt) { const full = f[4] ?? 1, hoy = steder[n].hus >= 0 ? by.husene[steder[n].hus].hoy : 0; byte.set([...f.slice(0, 4).map(v => Math.round(v * 255))], n * 4); byte.set([Math.round(Math.min(1, full * hoy / 128) * 255), Math.round(full * 255)], (256 + n) * 4); if (f[3] > .5) glo.push(steder[n].x, steder[n].y, steder[n].z, ...f.slice(0, 4)); }
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, stedT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, byte);
      gl.bindBuffer(gl.ARRAY_BUFFER, gloB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(glo), gl.DYNAMIC_DRAW); glorier = glo.length / 7; be();
    },
    velg(i) { const s = steder[i]; valgtNr = !s ? 0 : s.hus >= 0 ? steder.findIndex(t => t.hus === s.hus) + 1 : 0; be(); },
    /** Hvor et sted havner på lerretet, i CSS-piksler. */
    plass(i) {
      const s = steder[i]; if (!s || Math.hypot(s.x - verdi.x, s.y - verdi.y) > rekkevidde() * .88) return null; const m = matrise, w = m[3] * s.x + m[7] * s.y + m[11] * s.z + m[15]; if (w <= 0) return null;
      const X = (m[0] * s.x + m[4] * s.y + m[8] * s.z + m[12]) / w, Y = (m[1] * s.x + m[5] * s.y + m[9] * s.z + m[13]) / w;
      return [(X + 1) / 2 * lerret.clientWidth, (1 - Y) / 2 * lerret.clientHeight, w];
    },
    storrelse() {
      const d = Math.min(devicePixelRatio || 1, 2), b = Math.round(lerret.clientWidth * d), h = Math.round(lerret.clientHeight * d);
      if (b && h && (lerret.width !== b || lerret.height !== h)) { lerret.width = b; lerret.height = h; be(); }
    },
    synlig(ja) { synlig = ja; if (ja) be(); },
  };
  lerret.addEventListener('webglcontextlost', e => { e.preventDefault(); lerret.dispatchEvent(new Event('tapt')); });
  return api;
}
