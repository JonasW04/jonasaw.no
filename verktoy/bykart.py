"""Lager 3D-byene i leseplasser-demoen: offentlig/demo/by/<by>.bin (hus, trær og høyder) og <by>.webp (vann, grønt og veier).

Hus, vann, veier og trær kommer fra Overture Maps, som bygger på OpenStreetMap. Høydene er Mapzens terrengfliser, som bruker Kartverket i Norge.
Plasseringen av lesestedene kommer fra byfilene i leseplasser-repoet.

  python3 -m venv .tmp/py && .tmp/py/bin/pip install pyarrow shapely numpy pillow urllib3 certifi mapbox_earcut
  .tmp/py/bin/python verktoy/bykart.py ../leseplasser [by …]    # henter kartdata første gang
"""
import gzip, io, json, math, os, pickle, random, re, struct, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import certifi, mapbox_earcut, numpy as np, pyarrow as pa, pyarrow.parquet as pq, shapely, urllib3
from PIL import Image, ImageDraw
from shapely.geometry import Point

ROT = Path(__file__).resolve().parent.parent
LAGER, UT, DEMO = ROT / '.tmp/bykart', ROT / 'offentlig/demo/by', ROT / 'offentlig/demo/leseplasser.json'
UTGAVE = 'release/2026-12-16.0/'
OVERTURE = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
TERRENG = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'
# Midten av modellen. Samme tall må stå i SENTRUM i offentlig/demo/lese.js.
BYER = {'trondheim': (63.4245, 10.3975), 'oslo': (59.9175, 10.7400), 'bergen': (60.3890, 5.3290),
        'stavanger': (58.9700, 5.7330), 'kristiansand': (58.1490, 7.9990), 'tromso': (69.6520, 18.9560)}
R = 2100          # halve siden av modellen i meter
RUTER = 96        # høydekartet er RUTER + 1 punkter i hver retning
TYPER = {'hus': ('theme=buildings/type=building/', ['geometry', 'height', 'num_floors', 'subtype', 'class']),
         'vann': ('theme=base/type=water/', ['geometry', 'subtype', 'class']),
         'bruk': ('theme=base/type=land_use/', ['geometry', 'subtype', 'class']),
         'land': ('theme=base/type=land/', ['geometry', 'subtype', 'class']),
         'vei': ('theme=transportation/type=segment/', ['geometry', 'subtype', 'class'])}
VEIBREDDE = {'motorway': 16, 'trunk': 14, 'primary': 13, 'secondary': 12, 'tertiary': 10, 'residential': 7, 'unclassified': 7, 'living_street': 6, 'pedestrian': 6, 'service': 4}
ETASJER = {'house': 2, 'semidetached_house': 2, 'terrace': 2, 'apartments': 4, 'office': 5, 'university': 4, 'hospital': 5, 'hotel': 6, 'church': 5, 'cathedral': 9, 'dormitory': 4, 'retail': 3, 'commercial': 4}

proxy = os.environ.get('HTTPS_PROXY')
ca = os.environ.get('SSL_CERT_FILE') or certifi.where()
nett = (urllib3.ProxyManager(proxy, ca_certs=ca, maxsize=40) if proxy else urllib3.PoolManager(ca_certs=ca, maxsize=40))


class Fjernfil(io.RawIOBase):
    """En fil på S3 som leses bit for bit, så vi slipper å laste ned hele verden."""
    def __init__(self, sti, lengde): self.sti, self.lengde, self.pos = sti, lengde, 0
    def readable(self): return True
    def seekable(self): return True
    def tell(self): return self.pos
    def seek(self, til, fra=0): self.pos = til + (0, self.pos, self.lengde)[fra]; return self.pos
    def read(self, n=-1):
        n = min(self.lengde - self.pos, n if n >= 0 else self.lengde)
        if n <= 0: return b''
        svar = nett.request('GET', OVERTURE + self.sti, headers={'Range': f'bytes={self.pos}-{self.pos + n - 1}'})
        if svar.status != 206: raise OSError(f'{svar.status} fra Overture')
        self.pos += len(svar.data)
        return svar.data


def boks(c, r):
    dy, dx = r / 111132, r / 111320 / math.cos(math.radians(c[0]))
    return c[1] - dx, c[0] - dy, c[1] + dx, c[0] + dy


def hent(navn):
    """Alt av én type rundt alle byene. Finner først hvilke deler av filene som dekker byene."""
    lager = LAGER / f'{navn}.pkl'
    if lager.exists(): return pickle.loads(lager.read_bytes())
    mappe, kolonner = TYPER[navn]
    filer, neste = [], None
    while neste != '':
        felt = {'list-type': '2', 'prefix': UTGAVE + mappe, **({'continuation-token': neste} if neste else {})}
        xml = nett.request('GET', OVERTURE, fields=felt).data.decode()
        filer += [(k, int(s)) for k, s in re.findall(r'<Key>(.*?)</Key>.*?<Size>(\d+)</Size>', xml)]
        m = re.search(r'<NextContinuationToken>(.*?)<', xml)
        neste = m[1] if m else ''
    bokser = {by: boks(c, R * 1.2) for by, c in BYER.items()}
    apne = lambda f, md=None: pq.ParquetFile(pa.PythonFile(Fjernfil(*f), 'r'), metadata=md, pre_buffer=md is not None)
    with ThreadPoolExecutor(24) as pool: hoder = list(pool.map(lambda f: apne(f).metadata, filer))
    jobber = []
    for f, md in zip(filer, hoder):
        nr = {md.schema.column(i).path: i for i in range(md.num_columns)}
        for g in range(md.num_row_groups):
            s = lambda k: md.row_group(g).column(nr['bbox.' + k]).statistics
            a = s('xmin').min, s('ymin').min, s('xmax').max, s('ymax').max
            if any(a[0] <= b[2] and a[2] >= b[0] and a[1] <= b[3] and a[3] >= b[1] for b in bokser.values()): jobber.append((f, g, md))

    def les(jobb):
        f, g, md = jobb
        t = apne(f, md).read_row_group(g, columns=kolonner + ['bbox'])
        x0, y0, x1, y1 = (t['bbox'].combine_chunks().field(k).to_numpy(zero_copy_only=False) for k in ('xmin', 'ymin', 'xmax', 'ymax'))
        return {by: t.filter(pa.array((x0 <= b[2]) & (x1 >= b[0]) & (y0 <= b[3]) & (y1 >= b[1]))).select(kolonner).to_pylist() for by, b in bokser.items()}
    ut = {by: [] for by in BYER}
    with ThreadPoolExecutor(6) as pool:
        for del_ in pool.map(les, jobber):
            for by, rader in del_.items(): ut[by] += rader
    LAGER.mkdir(parents=True, exist_ok=True); lager.write_bytes(pickle.dumps(ut))
    return ut


def flis(z, x, y):
    fil = LAGER / f'{z}-{x}-{y}.png'
    if not fil.exists(): fil.write_bytes(nett.request('GET', f'{TERRENG}{z}/{x}/{y}.png').data)
    p = np.asarray(Image.open(fil).convert('RGB')).astype(float)
    return p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768


def hoydekart(c):
    """Høyden i et rutenett fra sørvest mot nordøst, glattet så hustak og trær ikke lager humper."""
    z, n = 13, 2 ** 13
    def piksel(lat, lon): return (lon + 180) / 360 * n * 256, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n * 256
    b = boks(c, R * 1.1); x0, y1 = piksel(b[1], b[0]); x1, y0 = piksel(b[3], b[2])
    fx, fy = range(int(x0 // 256), int(x1 // 256) + 1), range(int(y0 // 256), int(y1 // 256) + 1)
    kart = np.maximum(0, np.vstack([np.hstack([flis(z, x, y) for x in fx]) for y in fy]))
    for _ in range(3):
        k = np.pad(kart, 1, mode='edge'); kart = sum(k[1 + i:k.shape[0] - 1 + i, 1 + j:k.shape[1] - 1 + j] for i in (-1, 0, 1) for j in (-1, 0, 1)) / 9
    g = boks(c, R); ut = np.zeros((RUTER + 1, RUTER + 1))
    for j in range(RUTER + 1):
        for i in range(RUTER + 1):
            px, py = piksel(g[1] + (g[3] - g[1]) * j / RUTER, g[0] + (g[2] - g[0]) * i / RUTER)
            px, py = px - fx[0] * 256 - .5, py - fy[0] * 256 - .5; a, d = int(px), int(py); u, v = px - a, py - d
            ut[j, i] = (kart[d, a] * (1 - u) + kart[d, a + 1] * u) * (1 - v) + (kart[d + 1, a] * (1 - u) + kart[d + 1, a + 1] * u) * v
    return ut


def deler(g, slag):
    if g.is_empty: return []
    return [d for d in (g.geoms if hasattr(g, 'geoms') else [g]) if d.geom_type == slag]


def lag(by, leseplasser, demo):
    c = BYER[by]; kx, ky = 111320 * math.cos(math.radians(c[0])), 111132
    meter = lambda g: shapely.transform(shapely.from_wkb(g), lambda p: (p - [c[1], c[0]]) * [kx, ky])
    ramme = shapely.box(-R, -R, R, R)
    data = {t: hent(t)[by] for t in TYPER}

    # Masker: vann og grønt i 768 punkter, veier i 1536. Tegnes dobbelt så stort og krympes for myke kanter.
    def maske(px, figurer):
        s = px * 2; b = Image.new('L', (s, s)); t = ImageDraw.Draw(b); til = lambda p: [((x + R) / (2 * R) * s, (R - y) / (2 * R) * s) for x, y in p]
        for g, bredde, farge in figurer:
            g = shapely.make_valid(g).intersection(ramme) if g.geom_type.endswith('Polygon') else g.intersection(ramme)
            for f in deler(g, 'Polygon'):
                lokalt = Image.new('L', (s, s)) if f.interiors else None; d = ImageDraw.Draw(lokalt) if lokalt else t
                d.polygon(til(f.exterior.coords), fill=farge)
                for hull in f.interiors: d.polygon(til(hull.coords), fill=0)
                if lokalt: b.paste(farge, mask=lokalt.point(lambda v: 255 if v else 0))
            for f in deler(g, 'LineString'): t.line(til(f.coords), fill=farge, width=max(1, round(bredde / (2 * R) * s)), joint='curve')
        return b.resize((px, px), Image.LANCZOS)
    flater = [(meter(r['geometry']), r) for r in data['vann'] if r['subtype'] != 'human_made']
    vannflater = [g for g, _ in flater if g.geom_type.endswith('Polygon')]
    vann = maske(768, [(g, 0, 255) for g in vannflater] + [(g, 5, 255) for g, r in flater if r['subtype'] == 'stream' and g.geom_type.endswith('LineString')])
    skog = [meter(r['geometry']) for r in data['land'] if r['subtype'] == 'forest']
    lyst = [meter(r['geometry']) for r in data['land'] if r['subtype'] in ('grass', 'shrub')] + [meter(r['geometry']) for r in data['bruk'] if r['subtype'] in ('park', 'managed', 'golf', 'horticulture', 'cemetery', 'agriculture') or r['class'] in ('pitch', 'recreation_ground')]
    gront = maske(768, [(g, 0, 150) for g in lyst] + [(g, 0, 255) for g in skog if g.geom_type.endswith('Polygon')])
    rekke = sorted(((VEIBREDDE[r['class']], meter(r['geometry'])) for r in data['vei'] if r['class'] in VEIBREDDE), key=lambda v: v[0])
    veier = maske(1536, [(g, b, 255 if b >= 10 else 190 if b >= 6 else 110) for b, g in rekke])
    atlas = Image.new('L', (1536, 2304)); atlas.paste(veier, (0, 0)); atlas.paste(vann, (0, 1536)); atlas.paste(gront, (768, 1536))
    atlas.convert('RGB').save(UT / f'{by}.webp', quality=34, method=6)

    # Husene. Små skur og garasjer er kuttet, og hjørner under en meter er rettet ut.
    steder = {s['id']: s for s in leseplasser['steder']}
    punkter = {s['id']: ((steder[s['id']]['lon'] - c[1]) * kx, (steder[s['id']]['lat'] - c[0]) * ky) for s in demo['steder']}
    hus = []
    for r in data['hus']:
        if r['class'] in ('garage', 'garages', 'shed', 'roof', 'shelter', 'carport', 'bunker', 'greenhouse'): continue
        for g in deler(meter(r['geometry']), 'Polygon'):
            m = g.representative_point(); rad = math.hypot(m.x, m.y)
            if rad > R - 60: continue
            enkel = shapely.Polygon(g.exterior).simplify(1.1)
            if enkel.area < (55 if rad < 1300 else 80) or not enkel.is_valid or enkel.geom_type != 'Polygon': continue
            h = r['height'] or 3.1 * (r['num_floors'] or ETASJER.get(r['class'], 2 if g.area < 260 else 3 if g.area < 900 else 4)) + 1
            p = list(shapely.geometry.polygon.orient(enkel).exterior.coords)[:-1]
            if len(p) > 120: continue
            hus.append((g, p, min(110, max(3.5, h)), r['class'], m))
    tre = shapely.STRtree([h[0] for h in hus]); sted_hus = {}
    for id_, (x, y) in punkter.items():
        if math.hypot(x, y) > R - 150: continue
        n = tre.nearest(Point(x, y)); sted_hus[id_] = int(n) if hus[n][0].distance(Point(x, y)) < 35 else -1

    antall, hoyder, slag, xs, ys, trekanter = bytearray(), bytearray(), bytearray(), [], [], bytearray()
    for g, p, h, klasse, _ in hus:
        skra = len(p) == 4 and g.area < 420 and klasse in (None, 'house', 'semidetached_house', 'terrace', 'apartments', 'residential', 'church', 'farm', 'detached')
        antall.append(len(p)); hoyder.append(round(h * 2)); slag.append(1 if skra else 0)
        fx = fy = 0
        for i, (x, y) in enumerate(p):
            qx, qy = round(x * 4), round(y * 4); xs.append(qx - fx); ys.append(qy - fy); fx, fy = qx, qy
        if not skra: trekanter += bytes(mapbox_earcut.triangulate_float64(np.array(p), np.array([len(p)], dtype=np.uint32)).astype(np.uint8))

    # Trær: de som er kartlagt ett for ett, og noen strødd i skogen.
    tilf = random.Random(7); vannflate = shapely.unary_union([shapely.make_valid(g) for g in vannflater]); shapely.prepare(vannflate)
    enkle = [(g.x, g.y) for r in data['land'] if r['subtype'] == 'tree' and (g := meter(r['geometry'])).geom_type == 'Point' and math.hypot(g.x, g.y) < R - 60]
    traer = tilf.sample(enkle, min(len(enkle), 2200))
    skogflate = shapely.unary_union([shapely.make_valid(g) for g in skog if g.geom_type.endswith('Polygon')]).intersection(Point(0, 0).buffer(R - 60)); shapely.prepare(skogflate)
    mal, forsok = len(traer) + min(3200, int(skogflate.area / 260)), 0
    while len(traer) < mal and forsok < 400000:
        forsok += 1; x, y = tilf.uniform(-R, R), tilf.uniform(-R, R)
        if skogflate.contains(Point(x, y)) and not vannflate.contains(Point(x, y)): traer.append((x, y))
    traer.sort()

    hk = hoydekart(c); steg = max(1, float(hk.max())) / 65535
    def i16(v): a = np.array(v, dtype='<i2').tobytes(); return a[::2] + a[1::2]
    hq = np.round(hk / steg).astype('<u2').tobytes()
    tx, ty = [round(x * 4) for x, _ in traer], [round(y * 4) for _, y in traer]
    hode = struct.pack('<6I2f', len(hus), len(xs), len(trekanter), len(traer), RUTER, 0, R, steg)
    bin_ = hode + bytes(antall) + bytes(hoyder) + bytes(slag) + i16(xs) + i16(ys) + bytes(trekanter) + i16(tx) + i16(ty) + hq[::2] + hq[1::2]
    (UT / f'{by}.bin').write_bytes(gzip.compress(bin_, 9, mtime=0))
    for s in demo['steder']:
        if s['id'] in sted_hus: s['kart'] = [round(v) for v in punkter[s['id']]] + [sted_hus[s['id']]]
        else: s.pop('kart', None)
    print(f'{by}: {len(hus)} hus, {len(xs)} hjørner, {len(traer)} trær, {len(sted_hus)} av {len(punkter)} steder, høyeste punkt {hk.max():.0f} m, '
          f'{(UT / f"{by}.bin").stat().st_size // 1024} + {(UT / f"{by}.webp").stat().st_size // 1024} kB')


if __name__ == '__main__':
    kilde = Path(sys.argv[1]); UT.mkdir(parents=True, exist_ok=True); LAGER.mkdir(parents=True, exist_ok=True)
    demo = json.loads(DEMO.read_text())
    bare = sys.argv[2:]  # for eksempel «oslo bergen»
    for by in demo['byer']:
        if not bare or by['slug'] in bare: lag(by['slug'], json.loads((kilde / f'data/byer/{by["slug"]}.json').read_text()), by)
    DEMO.write_text(json.dumps(demo, ensure_ascii=False, separators=(',', ':')))
