"""
Desenha o mapa do Continente (saga The Witcher, só livros) e grava dados/terreno.js.

Como funciona, em ordem:
  1. COSTA, RIOS e DIVISAS são listas de pontos (x cresce para leste, y para sul).
  2. Cada linha ganha irregularidade natural (fractal), sempre igual por causa da semente.
  3. Litoral + rios de fronteira + divisas são cruzados e viram "faces" fechadas.
  4. Cada face recebe o reino cuja semente (SEMENTES) está dentro dela.
  5. Relevo, florestas, mar e nomes são desenhados por cima.

Para mudar a geografia: altere os pontos e rode   python3 ferramentas/desenhar_mapa.py
Precisa de: pip install shapely
"""
import json, math, random, os
from shapely.geometry import LineString, Polygon, Point, MultiPolygon, MultiLineString
from shapely.ops import unary_union, polygonize, linemerge

W, H = 2000, 2960
AQUI = os.path.dirname(os.path.abspath(__file__))

# ---------------------------------------------------------------- geografia
COSTA = [  # de norte a sul, pelo oeste
    (330, -60), (300, 60), (345, 150), (318, 230), (380, 300), (470, 318), (540, 296), (620, 322), (700, 300),
    (762, 292), (800, 322), (812, 372), (832, 420), (826, 470), (800, 512), (752, 560), (742, 640), (700, 700),
    (712, 780), (668, 850), (650, 910), (676, 960), (706, 992), (700, 1030), (672, 1066), (684, 1110),
    (640, 1150), (606, 1186), (560, 1190), (500, 1206), (440, 1196), (372, 1222), (318, 1262), (300, 1318),
    (340, 1366), (352, 1410), (372, 1462), (356, 1520), (396, 1590), (420, 1650), (436, 1690), (412, 1742),
    (376, 1790), (330, 1838), (352, 1900), (420, 1946), (440, 2010), (400, 2080), (372, 2160), (410, 2240),
    (380, 2330), (420, 2410), (440, 2468), (470, 2540), (520, 2620), (500, 2720), (546, 2800), (600, 2900), (620, 3060)]
LESTE = [(3400, 3060), (3400, -60)]  # além de x=2000 a terra continua, para telas largas

RIOS = {  # nome: (pontos nascente -> foz, largura na foz)
    'toina':    ([(1010, 120), (950, 180), (884, 218), (820, 258), (752, 300)], 4),
    'braa':     ([(1120, 236), (1040, 290), (960, 330), (880, 352), (800, 366)], 4),
    'buina':    ([(1690, 150), (1580, 226), (1440, 290), (1290, 366), (1180, 396), (1070, 432), (950, 462), (880, 470), (812, 486)], 6),
    'gwenllech': ([(1716, 318), (1620, 372), (1500, 410), (1370, 414), (1262, 374)], 4),
    'nimnar':   ([(1064, 664), (1030, 590), (1012, 520), (1000, 446)], 3),
    'pontar':   ([(1740, 800), (1650, 822), (1560, 850), (1460, 872), (1370, 912), (1280, 930), (1180, 962), (1080, 972), (980, 990), (890, 1012), (800, 1006), (730, 1010), (670, 1012)], 9),
    'lixela':   ([(1650, 440), (1540, 510), (1420, 556), (1340, 600), (1306, 700), (1296, 800), (1262, 936)], 4),
    'dyfne':    ([(1700, 1110), (1610, 1070), (1530, 1030), (1470, 960), (1430, 880)], 4),
    'ismena':   ([(1236, 1286), (1184, 1230), (1130, 1196), (1070, 1160), (1010, 1130), (968, 1080), (964, 992)], 5),
    'adalatte': ([(478, 1262), (430, 1316), (380, 1352), (290, 1356)], 4),
    'fita':     ([(700, 1280), (668, 1340), (674, 1420), (640, 1500), (622, 1580), (600, 1662)], 4),
    'jaruga':   ([(1750, 1450), (1660, 1472), (1560, 1486), (1470, 1530), (1370, 1580), (1260, 1590), (1150, 1622), (1040, 1610), (930, 1632), (820, 1622), (710, 1656), (600, 1660), (500, 1690), (390, 1694)], 10),
    'ina':      ([(1160, 1440), (1100, 1490), (1030, 1530), (960, 1566), (920, 1636)], 4),
    'chotla':   ([(1070, 1390), (1050, 1450), (1034, 1532)], 3),
    'marnadal': ([(790, 1910), (730, 1850), (690, 1770), (664, 1656)], 3),
    'newi':     ([(1236, 1862), (1140, 1806), (1040, 1796), (960, 1760), (966, 1690), (936, 1634)], 4),
    'tango':    ([(590, 40), (612, 130), (600, 220), (622, 330)], 4),
    'sylte':    ([(1080, 2160), (960, 2200), (820, 2206), (690, 2184), (560, 2202), (440, 2190), (330, 2204)], 5),
    'velda':    ([(1570, 2186), (1400, 2222), (1250, 2232), (1090, 2262), (960, 2310), (840, 2342), (700, 2330), (560, 2350), (340, 2356)], 7),
    'lete':     ([(930, 2500), (880, 2420), (830, 2345)], 3),
    'arete':    ([(620, 2496), (670, 2420), (730, 2336)], 3),
    'alba':     ([(1290, 2690), (1120, 2724), (980, 2700), (840, 2750), (700, 2762), (600, 2790), (440, 2800)], 8),
}
ROTULO_RIO = {  # nome exibido, trecho do rio (0 nascente, 1 foz), tamanho, distância da linha
    'toina': ('Toina', .34, .80, 19, 5), 'braa': ('Braa', .30, .70, 18, 5), 'buina': ('Buina', .28, .44, 23, 6),
    'gwenllech': ('Gwenllech', .22, .72, 19, 5), 'nimnar': ('Nimnar', .02, .92, 16, 5),
    'pontar': ('Pontar', .13, .31, 32, 8), 'lixela': ('Lixela', .08, .36, 19, 5), 'dyfne': ('Dyfne', .10, .50, 19, -20),
    'ismena': ('Ismena', .08, .42, 17, -19), 'adalatte': ('Adalatte', .02, .72, 13, 4), 'fita': ('Fita', .30, .60, 19, 5),
    'jaruga': ('Jaruga', .23, .37, 33, 8), 'ina': ('Ina', .16, .56, 18, 5), 'chotla': ('Chotla', .02, .98, 15, 4),
    'marnadal': ('Marnadal', .20, .92, 17, 5), 'velda': ('Velda', .10, .28, 20, 6), 'newi': ('Newi', .10, .42, 16, 5), 'tango': ('Tango', .15, .75, 16, 5), 'sylte': ('Sylte', .30, .55, 18, 6), 'lete': ('Lete', .02, .9, 14, 4), 'arete': ('Arete', .02, .9, 14, 4), 'alba': ('Alba', .30, .55, 25, 6),
}
ROTULO_RIO2 = [('pontar', 'Pontar', .52, .67, 28, 8), ('jaruga', 'Jaruga', .60, .75, 28, 8)]

# rios que também são fronteira
FRONTEIRA_RIO = ['braa', 'buina', 'pontar', 'dyfne', 'adalatte', 'fita', 'jaruga', 'velda', 'marnadal', 'sylte']

DIVISAS = {
    'kovir-narok':     [(860, -80), (836, 40), (800, 130), (780, 220), (752, 320)],
    'narok-braa':      [(1120, 236), (1150, 170), (1160, 60), (1180, -80)],
    'kestrel':         [(1120, 236), (1166, 300), (1180, 398), (1176, 500), (1150, 600), (1166, 700), (1190, 800), (1206, 880), (1204, 962)],
    'aedirn-temeria':  [(1204, 940), (1212, 1020), (1240, 1100), (1262, 1190), (1290, 1250)],
    'mahakam-norte':   [(1040, 1400), (1090, 1330), (1170, 1290), (1290, 1250), (1370, 1290), (1400, 1370), (1376, 1450), (1330, 1530), (1300, 1600)],
    'mahakam-oeste':   [(1040, 1400), (1086, 1470), (1130, 1530), (1160, 1640)],
    'aedirn-lyria':    [(1380, 1310), (1450, 1270), (1540, 1240), (1640, 1220), (1760, 1210), (1960, 1200)],
    'kaedwen-leste':   [(1740, 800), (1830, 790), (1960, 780)],
    'dolblathanna':    [(1700, 1110), (1780, 1090), (1960, 1086)],
    'temeria-brugge':  [(676, 1420), (760, 1400), (850, 1420), (910, 1440)],
    'brugge-sodden':   [(910, 1440), (880, 1500), (850, 1560), (840, 1640)],
    'temeria-sodden':  [(910, 1440), (980, 1420), (1046, 1394)],
    'temeria-brokilon': [(702, 1284), (660, 1250), (600, 1236), (540, 1246), (478, 1262)],
    'temeria-cidaris': [(478, 1262), (490, 1230), (486, 1180)],
    'brokilon-oeste':  [(478, 1262), (470, 1320), (486, 1400), (500, 1470), (560, 1520), (650, 1506)],
    'kerack-bremer':   [(486, 1330), (430, 1390), (330, 1404)],
    'kerack-verden':   [(496, 1462), (430, 1500), (320, 1530)],
    'cintra-trasrios': [(790, 1910), (800, 1950)],
    'amell-norte':     [(330, 1960), (430, 1956), (540, 1930), (660, 1938), (800, 1930), (940, 1920), (1080, 1902), (1210, 1880), (1340, 1870), (1460, 1840), (1580, 1790), (1690, 1720), (1790, 1660), (1860, 1590), (1880, 1500)],
    'trasrios-angren': [(1180, 1590), (1170, 1700), (1190, 1800), (1206, 1912)],
    'azuis-lyria':     [(1750, 1450), (1880, 1500)],
    'azuis-leste':     [(1905, -80), (1880, 160), (1872, 420), (1884, 700), (1900, 900), (1920, 1080), (1904, 1260), (1912, 1400), (1880, 1500)],
    'korath-norte':    [(1880, 1500), (1990, 1560), (2200, 1590), (3500, 1600)],
    'nazair-metinna':  [(800, 1920), (790, 2020), (750, 2110), (690, 2210)],
    'toussaint':       [(985, 1890), (972, 1980), (1066, 2032), (1180, 2028), (1254, 1960), (1246, 1850)],
    'metinna-maecht':  [(1066, 2010), (1096, 2090), (1080, 2160)],
    'ebbing-leste':    [(1080, 2160), (1092, 2262), (1060, 2380), (1062, 2560)],
    'nilf-norte':      [(330, 2530), (480, 2522), (640, 2506), (820, 2512), (1060, 2540), (1250, 2570), (1420, 2560), (1660, 2566)],
    'geso-korath':     [(1500, 1820), (1530, 1920), (1500, 2020), (1540, 2120), (1530, 2210), (1580, 2300), (1622, 2420), (1604, 2560), (1650, 2720), (1700, 3060)],
}

SEMENTES = {
    'kovir': (600, 120), 'narok': (980, 60), 'hengfors': (960, 400), 'redania': (900, 700), 'kaedwen': (1420, 700),
    'aedirn': (1350, 1100), 'dolblathanna': (1700, 960), 'temeria': (900, 1300), 'mahakam': (1220, 1400),
    'lyria': (1550, 1380), 'cidaris': (400, 1260), 'kerack': (400, 1370), 'bremervoord': (430, 1450), 'brokilon': (580, 1380),
    'verden': (500, 1580), 'brugge': (760, 1500), 'sodden': (960, 1500), 'cintra': (540, 1820), 'trasrios': (900, 1780),
    'angren': (1300, 1740), 'nazair': (560, 2060), 'metinna': (940, 2080), 'maecht': (1300, 2100), 'geso': (1300, 2420),
    'toussaint': (1110, 1985), 'ebbing': (640, 2270), 'nilfgaard': (800, 2660), 'korath': (1750, 2080),
    'alem': (2050, 700),
}
SEMENTES_EXTRAS = [('ebbing', (760, 2440))]  # reino cortado por um rio de fronteira precisa de uma semente de cada lado
COR = {  # cor da aquarela de cada reino
    'kovir': '#5f86a8', 'narok': '#8a7fb0', 'hengfors': '#c08a3e', 'redania': '#b5382f', 'kaedwen': '#c9992b',
    'aedirn': '#8a4f7d', 'dolblathanna': '#5e9a5b', 'temeria': '#2f6ea3', 'mahakam': '#7a6a58', 'lyria': '#a8553f',
    'cidaris': '#3f8f90', 'bremervoord': '#6a78b5', 'kerack': '#b8763a', 'brokilon': '#3f7d46', 'verden': '#b0894a',
    'brugge': '#5d7fb8', 'sodden': '#4f9a86', 'cintra': '#3b62a0', 'trasrios': '#c07a4c', 'angren': '#6f8a4a',
    'nazair': '#a88b3a', 'metinna': '#6a6f7a', 'maecht': '#94705a', 'geso': '#86613f', 'ebbing': '#5a7480',
    'nilfgaard': '#3a3a3a', 'toussaint': '#b0568a', 'korath': '#c4a055', 'skellige': '#4f7f8f', 'alem': '#8c8672',
}
NOME_REINO = {  # texto, x, y, largura do arco, curvatura, tamanho, inclinação
    'kovir': ('KOVIR E POVISS', 560, 170, 360, 18, 27, 0), 'narok': ('NAROK', 985, 90, 170, 8, 19, 0),
    'hengfors': ('LIGA DE HENGFORS', 985, 402, 250, 8, 15, 10), 'redania': ('REDÂNIA', 925, 640, 300, 30, 46, -8),
    'kaedwen': ('KAEDWEN', 1420, 690, 380, 30, 50, -6), 'aedirn': ('AEDIRN', 1408, 1078, 240, 18, 38, 4),
    'dolblathanna': ('DOL BLATHANNA', 1650, 930, 205, 12, 17, -8), 'temeria': ('TEMERIA', 905, 1262, 330, 24, 46, 6),
    'mahakam': ('MAHAKAM', 1232, 1420, 200, 16, 22, 0), 'lyria': ('LYRIA E RÍVIA', 1580, 1380, 280, 18, 25, -4),
    'cidaris': ('CIDARIS', 402, 1262, 120, 4, 13, 0), 'kerack': ('KERACK', 424, 1366, 76, 3, 11, -18), 'bremervoord': ('BREMERVOORD', 424, 1452, 112, 3, 9, -14),
    'brokilon': ('BROKILON', 574, 1330, 150, 8, 19, 0), 'verden': ('VERDEN', 508, 1574, 150, 8, 18, 0),
    'brugge': ('BRUGGE', 758, 1520, 130, 6, 17, 0), 'sodden': ('SODDEN', 962, 1490, 120, 6, 16, -8),
    'cintra': ('CINTRA', 540, 1850, 200, 14, 30, 0), 'trasrios': ('TRÁSRIOS', 900, 1800, 210, 12, 22, 0),
    'angren': ('ANGREN', 1300, 1740, 230, 14, 27, -6), 'nazair': ('NAZAIR', 580, 2060, 210, 14, 25, 0),
    'metinna': ('METINNA', 940, 2100, 210, 12, 23, 0), 'toussaint': ('TOUSSAINT', 1110, 2008, 150, 6, 14, 0), 'maecht': ('MAECHT', 1310, 2110, 240, 14, 27, 0),
    'geso': ('GESO', 1300, 2450, 210, 12, 29, 0), 'ebbing': ('EBBING', 640, 2290, 300, 14, 34, 0),
    'nilfgaard': ('NILFGAARD', 900, 2650, 460, 26, 46, 0), 'korath': ('DESERTO DE KORATH', 1770, 2090, 330, 20, 23, 0),
}
SKELLIGE = [((120, 1640), 46), ((186, 1596), 26), ((62, 1598), 22), ((196, 1672), 24), ((104, 1710), 30), ((42, 1668), 16), ((172, 1732), 15)]
THANEDD = ((580, 1158), 9)

SERRAS = [  # linha de cume, largura, altura do pico, densidade
    ([(700, -20), (900, 20), (1100, 60), (1300, 70), (1500, 60), (1700, 40)], 60, 34, 1.0),     # Montanhas do Dragão
    ([(1160, 190), (1172, 330), (1196, 470), (1160, 580), (1170, 660)], 34, 27, 1.0),           # Kestrel
    ([(1850, 80), (1810, 250), (1790, 420), (1810, 600), (1800, 760), (1830, 900), (1850, 1050), (1830, 1200), (1850, 1350), (1830, 1500), (1880, 1620)], 88, 40, 1.25),  # Azuis
    ([(1150, 1330), (1230, 1340), (1320, 1350), (1250, 1470), (1210, 1550)], 66, 33, 1.25),     # Mahakam
    ([(560, 1934), (720, 1960), (900, 1946), (1080, 1930), (1250, 1900), (1420, 1870), (1580, 1810), (1720, 1730), (1850, 1640)], 40, 34, 1.15),  # Amell
    ([(1560, 1960), (1570, 2100), (1610, 2250), (1680, 2400), (1700, 2560), (1740, 2740), (1760, 2960)], 44, 32, 1.0),       # Tir Tochair
    ([(520, 2508), (660, 2500), (800, 2506), (960, 2520), (1060, 2540)], 22, 28, 1.3),          # sul de Ebbing
]
NOME_SERRA = [('Montanhas do Dragão', 1330, 116, 330, 8, 21, 0), ('Montanhas Kestrel', 1232, 520, 240, 0, 16, 84),
              ('Montanhas Azuis', 1868, 700, 330, 0, 25, 88), ('Montes Amell', 1190, 1976, 0, 0, 0, 0),
              ('Tir Tochair', 1712, 2330, 200, 0, 18, 58)]
FLORESTAS = [  # centro, raio x, raio y, quantidade
    ((572, 1380), 78, 104, 120), ((1520, 330), 90, 34, 44), ((1430, 480), 110, 40, 60), ((1560, 640), 100, 70, 80),
    ((1400, 800), 60, 40, 32), ((1080, 830), 60, 40, 34), ((830, 850), 60, 36, 28), ((1060, 1060), 60, 30, 26),
    ((800, 1330), 70, 30, 32), ((1100, 1270), 40, 26, 18), ((1480, 1190), 70, 26, 28), ((1620, 1010), 50, 36, 30),
    ((880, 1850), 80, 28, 34), ((1420, 1720), 80, 40, 40), ((620, 1760), 50, 30, 20), ((960, 540), 60, 30, 26),
    ((520, 210), 90, 28, 30), ((1180, 2380), 70, 40, 34), ((900, 2600), 90, 24, 30), ((1400, 2700), 90, 50, 40), ((980, 2440), 50, 30, 22), ((1420, 2140), 70, 26, 26), ((640, 2130), 80, 24, 24), ((820, 1380), 40, 18, 12)]
PANTANOS = [((1230, 1680), 100, 40, 30), ((760, 1090), 60, 26, 14), ((1230, 1730), 40, 30, 12), ((770, 2375), 84, 30, 34), ((700, 2305), 60, 16, 10)]

# ---------------------------------------------------------------- utilidades
def rng(s): return random.Random('continente-' + str(s))

def irregular(pts, aspereza, semente, passo=7):
    r = rng(semente)
    def div(a, b):
        d = math.dist(a, b)
        if d < passo: return [a]
        nx, ny = -(b[1] - a[1]) / d, (b[0] - a[0]) / d
        k = r.gauss(0, 1) * d * aspereza
        k = max(-d * .3, min(d * .3, k))
        m = ((a[0] + b[0]) / 2 + nx * k, (a[1] + b[1]) / 2 + ny * k)
        return div(a, m) + div(m, b)
    out = []
    for a, b in zip(pts, pts[1:]): out += div(a, b)
    return out + [pts[-1]]

def suave(pts, n=10):
    P = [pts[0]] + list(pts) + [pts[-1]]; out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return out + [pts[-1]]

def meandro(pts, semente, amp=5):
    r = rng(semente); s = suave(pts, 14); L = LineString(s); n = int(L.length / 6); out = []
    f1, f2, o1, o2 = r.uniform(.045, .06), r.uniform(.1, .14), r.uniform(0, 6), r.uniform(0, 6)
    for i in range(n + 1):
        d = L.length * i / n; p = L.interpolate(d); q = L.interpolate(min(L.length, d + 2)); p0 = L.interpolate(max(0, d - 2))
        dx, dy = q.x - p0.x, q.y - p0.y; m = math.hypot(dx, dy) or 1
        env = min(1, d / 40, (L.length - d) / 40)
        k = env * amp * (math.sin(d * f1 + o1) + .6 * math.sin(d * f2 + o2))
        out.append((p.x - dy / m * k, p.y + dx / m * k))
    return out

def f(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def caminho(pts, fecha=False): return 'M' + 'L'.join(f(x) + ' ' + f(y) for x, y in pts) + ('Z' if fecha else '')
def poligono(g):
    if g.is_empty: return ''
    gs = g.geoms if hasattr(g, 'geoms') else [g]
    return ''.join(caminho(p.exterior.coords[:-1], True) + ''.join(caminho(i.coords[:-1], True) for i in p.interiors) for p in gs if p.geom_type == 'Polygon')
def linhas(g):
    if g.is_empty: return ''
    gs = g.geoms if hasattr(g, 'geoms') else [g]
    return ''.join(caminho(l.coords) for l in gs if l.geom_type in ('LineString', 'LinearRing'))

def ilha(c, r, s, pontos=9):
    R = rng(s); p = [(c[0] + r * R.uniform(.7, 1.15) * math.cos(a), c[1] + r * R.uniform(.6, 1.0) * math.sin(a)) for a in [2 * math.pi * i / pontos for i in range(pontos)]]
    return Polygon(irregular(p + [p[0]], .16, s, 4)).buffer(0)

# ---------------------------------------------------------------- terra, rios e reinos
costa = irregular(COSTA, .17, 'costa', 6)
terra = Polygon(costa + LESTE).buffer(0)
if hasattr(terra, 'geoms'): terra = max(terra.geoms, key=lambda g: g.area)
lago = Polygon(irregular([(968, 1112), (1000, 1100), (1034, 1116), (1040, 1142), (1006, 1160), (974, 1148), (968, 1112)], .12, 'lago', 4)).buffer(0)
lago2 = Polygon(irregular([(1560, 700), (1610, 676), (1668, 690), (1688, 724), (1650, 754), (1592, 750), (1560, 726), (1560, 700)], .1, 'lago2', 4)).buffer(0).difference(Point(1626, 716).buffer(13))
delta = [meandro([(800, 1006), (750, 1030), (694, 1048), (650, 1052)], 'delta1', 3), meandro([(790, 1006), (740, 990), (690, 984), (650, 984)], 'delta2', 2)]
rio = {k: meandro(p, k, 3.2 if w < 5 else 5.5) for k, (p, w) in RIOS.items()}
DESAGUA = {'gwenllech': 'buina', 'nimnar': 'buina', 'lixela': 'pontar', 'dyfne': 'pontar', 'ismena': 'pontar', 'fita': 'jaruga', 'ina': 'jaruga', 'chotla': 'ina', 'marnadal': 'jaruga', 'newi': 'jaruga', 'lete': 'velda', 'arete': 'velda'}
for k in ('buina', 'pontar', 'jaruga', 'ina', 'chotla', 'gwenllech', 'nimnar', 'lixela', 'dyfne', 'ismena', 'fita', 'marnadal', 'velda', 'newi', 'lete', 'arete'):  # afluente encosta no rio principal
    if k in DESAGUA:
        L = LineString(rio[DESAGUA[k]]); q = L.interpolate(L.project(Point(rio[k][-1])))
        rio[k] = [p for p in rio[k] if math.dist(p, (q.x, q.y)) > 3] + [(q.x, q.y)]
div = {k: irregular(suave(p, 6), .10, k, 7) for k, p in DIVISAS.items()}

moldura = Polygon([(-20, -20), (3300, -20), (3300, H + 20), (-20, H + 20)])
terra = terra.intersection(moldura)
if hasattr(terra, 'geoms'): terra = max(terra.geoms, key=lambda g: g.area)
def estica(p, d=6):  # alonga as pontas para garantir o cruzamento
    (a, b), (y, z) = p[:2], p[-2:]
    u = lambda s, t: (t[0] + (t[0] - s[0]) / (math.dist(s, t) or 1) * d, t[1] + (t[1] - s[1]) / (math.dist(s, t) or 1) * d)
    return [u(b, a)] + p + [u(y, z)]
rede = unary_union([LineString(terra.exterior.coords)] + [LineString(estica(rio[k], 12)) for k in FRONTEIRA_RIO] + [LineString(estica(p, 14)) for p in div.values()])
faces = [p for p in polygonize(rede) if terra.contains(p.representative_point())]
dono, erros = {}, []
for k, s in SEMENTES.items():
    a = [i for i, p in enumerate(faces) if p.contains(Point(s))]
    if not a or a[0] in dono:
        erros.append((k, dono[a[0]] if a else 'fora da terra')); continue
    dono[a[0]] = k
for k, q in SEMENTES_EXTRAS:
    i = [i for i, p in enumerate(faces) if p.contains(Point(q))][0]
    if i in dono and dono[i] != k: raise SystemExit('Semente extra em face de ' + dono[i])
    dono[i] = k
if erros: raise SystemExit('Reinos sem divisa fechada: %s' % erros)
falta = [i for i in range(len(faces)) if i not in dono]
grandes = [(round(faces[i].area), [round(v) for v in faces[i].representative_point().coords[0]]) for i in falta if faces[i].area > 1500]
while falta:  # retalhos passam ao vizinho com maior fronteira comum
    melhor = max(((faces[i].buffer(.01).intersection(faces[j]).area, i, j) for i in falta for j in dono), key=lambda t: t[0])
    dono[melhor[1]] = dono[melhor[2]]; falta.remove(melhor[1])
reino = {k: unary_union([faces[i].buffer(.02) for i, d in dono.items() if d == k]).buffer(0) for k in SEMENTES}
ilhas = [ilha(c, r, 'sk%d' % i) for i, (c, r) in enumerate(SKELLIGE)]
reino['skellige'] = MultiPolygon([g for g in ilhas if g.geom_type == 'Polygon'])
thanedd = ilha(*THANEDD, 'thanedd', 7)
reino['temeria'] = unary_union([reino['temeria'], thanedd])
toda = unary_union([terra, thanedd] + ilhas)
print('faces grandes sem dono:', grandes)
print({k: round(v.area / 1000) for k, v in reino.items()})

# ---------------------------------------------------------------- relevo e plantas
import re
LUG = os.path.join(AQUI, '..', 'dados', 'lugares.js')
cidades = [(float(a), float(b)) for a, b in re.findall(r'x:\s*(\d+),\s*y:\s*(\d+)', open(LUG, encoding='utf8').read())] if os.path.exists(LUG) else []
rios_g = unary_union([lago2] + [LineString(p) for p in rio.values()] + [LineString(p) for p in delta])
perto_cidade = lambda x, y, d: any(abs(x - a) < d * 1.25 and -d * .9 < y - b < d * 1.5 for a, b in cidades)
interior = toda.buffer(-7)
itens = []  # (y, svg) para pintar de norte a sul
picos = []
for n, (cume, larg, alt, dens) in enumerate(SERRAS):
    r = rng('serra%d' % n); L = LineString(suave(cume, 8)); q = int(L.length / 15 * dens * larg / 42)
    for _ in range(q * 3):
        if q <= 0: break
        d = r.uniform(0, L.length); p = L.interpolate(d); lado = r.gauss(0, .5) * larg
        p2 = L.interpolate(min(L.length, d + 3)); dx, dy = p2.x - p.x, p2.y - p.y; m = math.hypot(dx, dy) or 1
        x, y = p.x - dy / m * lado, p.y + dx / m * lado
        h = alt * (1.12 - min(1, abs(lado) / larg) * .5) * r.uniform(.75, 1.15); w = h * r.uniform(.58, .74)
        if not (0 < x < W + 10 and 14 < y < H) or not interior.contains(Point(x, y)): continue
        if reino['toussaint'].buffer(-11).contains(Point(x, y)): continue
        if perto_cidade(x, y, 17) or rios_g.distance(Point(x, y - h * .3)) < 9: continue
        if any(abs(x - a) < 13 and abs(y - b) < 8 for a, b in picos): continue
        picos.append((x, y)); q -= 1
        j = lambda k: r.uniform(-k, k); tx = x + j(3); ty = y - h
        esq = [(x - w, y + j(1)), (x - w * .62, y - h * .34 + j(2)), (x - w * .30, y - h * .66 + j(2)), (tx, ty)]
        dir_ = [(x + w * .26, y - h * .70 + j(2)), (x + w * .56, y - h * .40 + j(2)), (x + w, y + j(1))]
        crista = [(tx, ty), (x + w * .06, y - h * .68), (x - w * .04, y - h * .42), (x + w * .10, y - h * .16), (x + w * .04, y)]
        itens.append((y, '<path class="pk" d="%s"/><path class="ps" d="%s"/><path class="ph" d="%s"/>' % (
            caminho(esq + dir_), caminho(crista + dir_[::-1], True),
            ''.join(caminho([(x + w * a, y - h * b), (x + w * (a + .16), y - h * (b - .2))]) for a, b in ((.16, .62), (.3, .5), (.44, .34)))
            + caminho([(x - w * .36, y - h * .42), (x - w * .46, y - h * .18)]))))
arv = []
for n, (c, rx, ry, q) in enumerate(FLORESTAS):
    r = rng('mata%d' % n); t = 0
    while q > 0 and t < 3000:
        t += 1; a, d = r.uniform(0, 6.283), math.sqrt(r.random()); x, y = c[0] + rx * d * math.cos(a), c[1] + ry * d * math.sin(a)
        if n == 0 and not reino['brokilon'].buffer(-6).contains(Point(x, y)): continue
        if not interior.contains(Point(x, y)) or perto_cidade(x, y, 13) or rios_g.distance(Point(x, y)) < 8: continue
        if any(abs(x - u) < 9 and abs(y - v) < 6 for u, v in arv) or any(abs(x - u) < 18 and abs(y - v) < 16 for u, v in picos): continue
        arv.append((x, y)); q -= 1; s = r.uniform(5.2, 7.2)
        if (n in (1, 2, 3, 16) or r.random() < .22) and n != 0:
            d_ = 'M%s %sL%s %sL%s %sZM%s %sv%s' % (f(x - s * .7), f(y), f(x), f(y - s * 2.3), f(x + s * .7), f(y), f(x), f(y), f(s * .45))
        else:
            d_ = 'M%s %sa%s %s 0 1 1 %s 0zM%s %sv%s' % (f(x - s * .8), f(y - s * .5), f(s * .8), f(s * .9), f(s * 1.6), f(x), f(y), f(s * .5))
        itens.append((y, '<path class="tr" d="%s"/>' % d_))
colinas = 0; r = rng('soltas')
for _ in range(3000):  # colinas e árvores soltas enchem os vazios
    x, y = r.uniform(300, 1990), r.uniform(30, 2940); P = Point(x, y)
    if not interior.contains(P) or reino['korath'].contains(P) or perto_cidade(x, y, 19) or rios_g.distance(P) < 13 or lago.distance(P) < 14: continue
    if any(abs(x - u) < 30 and abs(y - v) < 24 for u, v in picos) or any(abs(x - u) < 24 and abs(y - v) < 17 for u, v in arv): continue
    arv.append((x, y)); s = r.uniform(5, 6.6)
    if r.random() < .36:
        w = r.uniform(11, 17); colinas += 1
        itens.append((y, '<path class="co" d="M%s %sq%s %s %s 0m%s %sq%s %s %s 1"/>' % (f(x - w), f(y), f(w), f(-w * 1.05), f(2 * w), f(-w * .72), f(-w * .36), f(w * .3), f(w * .2), f(w * .34))))
    else:
        for i in range(r.choice((1, 2, 3))):
            a, b = x + i * 9 - 6, y + (i % 2) * 5
            itens.append((b, '<path class="tr" d="M%s %sa%s %s 0 1 1 %s 0zM%s %sv%s"/>' % (f(a - s * .7), f(b - s * .5), f(s * .7), f(s * .8), f(s * 1.4), f(a), f(b), f(s * .5))))
pant = ''
for n, (c, rx, ry, q) in enumerate(PANTANOS):
    r = rng('p%d' % n)
    for _ in range(q):
        a, d = r.uniform(0, 6.283), math.sqrt(r.random()); x, y = c[0] + rx * d * math.cos(a), c[1] + ry * d * math.sin(a)
        if interior.contains(Point(x, y)) and not perto_cidade(x, y, 12) and rios_g.distance(Point(x, y)) > 7:
            pant += 'M%s %sh14M%s %sv-6M%s %sl-3 -5M%s %sl3 -5' % (f(x - 7), f(y), f(x), f(y - 1), f(x - 2), f(y - 1), f(x + 2), f(y - 1))
dunas = ''; r = rng('dunas'); kor = reino['korath'].buffer(-14)
for _ in range(290):
    x, y = r.uniform(1500, 2000), r.uniform(1700, 2940)
    if kor.contains(Point(x, y)) and not perto_cidade(x, y, 14) and not any(abs(x - u) < 26 and abs(y - v) < 22 for u, v in picos):
        w = r.uniform(9, 17); dunas += 'M%s %sq%s %s %s 0' % (f(x - w), f(y), f(w), f(-w * .7), f(2 * w))
itens.sort(key=lambda t: t[0])
relevo = ''.join(s for _, s in itens)

# ---------------------------------------------------------------- mar
quadro = Polygon([(0, 0), (3200, 0), (3200, H), (0, H)])
ondas = ''
for i, d in enumerate((5, 12, 21, 33, 48)):
    b = toda.buffer(d).simplify(.8).boundary.intersection(quadro.buffer(-1))
    ondas += '<path d="%s" opacity="%s"/>' % (linhas(b), f([.75, .5, .34, .22, .13][i]))
r = rng('mar'); mar_livre = quadro.difference(toda.buffer(62)); marolas = ''
for _ in range(260):
    x, y = r.uniform(10, 860), r.uniform(10, H - 10)
    if mar_livre.contains(Point(x, y)):
        marolas += 'M%s %sq4 -4 8 0t8 0' % (f(x), f(y))

# ---------------------------------------------------------------- rótulos
defs, rot_r, rot_s, rot_a = '', '', '', ''
def arco(ident, x, y, larg, curva, ang):
    a = math.radians(ang); c, s = math.cos(a), math.sin(a); g = lambda u, v: (x + u * c - v * s, y + u * s + v * c)
    p, q, m = g(-larg / 2, curva / 2), g(larg / 2, curva / 2), g(0, -curva * 1.5)
    return '<path id="%s" d="M%s %sQ%s %s %s %s"/>' % (ident, *map(f, p), *map(f, m), *map(f, q))
for k, (t, x, y, lw, cv, tam, ang) in NOME_REINO.items():
    defs += arco('nr-' + k, x, y, lw + tam, cv, ang)
    n = len(t); esp = max(0, (lw - n * tam * .62) / max(1, n - 1))
    rot_r += '<text class="nr" data-r="%s" font-size="%s" letter-spacing="%s"><textPath href="#nr-%s" startOffset="50%%">%s</textPath></text>' % (k, tam, f(esp), k, t)
for i, (t, x, y, lw, cv, tam, ang) in enumerate(NOME_SERRA):
    if tam:
        defs += arco('ns-%d' % i, x, y, lw + tam, cv, ang)
        rot_s += '<text class="ns" font-size="%s" letter-spacing="2"><textPath href="#ns-%d" startOffset="50%%">%s</textPath></text>' % (tam, i, t)
rot_s += '<text class="ns" font-size="20" letter-spacing="3" text-anchor="middle" x="850" y="1990">Montes Amell</text>'
def rot_rio(k, t, a, b, tam, dist, n):
    L = LineString(suave(RIOS[k][0], 14)); p = [L.interpolate(a + (b - a) * i / 12, normalized=True) for i in range(13)]
    p = [(q.x, q.y) for q in p]
    if p[0][0] > p[-1][0]: p = p[::-1]
    o = []
    for i, (x, y) in enumerate(p):
        u, v = p[max(0, i - 1)], p[min(12, i + 1)]; m = math.dist(u, v) or 1
        o.append((x + (v[1] - u[1]) / m * dist * 1.25, y - (v[0] - u[0]) / m * dist * 1.25))
    return '<path id="na-%s%d" d="%s"/>' % (k, n, caminho(o)), '<text class="na" data-a="%s" font-size="%s"><textPath href="#na-%s%d" startOffset="50%%">%s</textPath></text>' % (k, tam, k, n, t)
for k, (t, a, b, tam, dist) in ROTULO_RIO.items():
    d, s = rot_rio(k, t, a, b, tam, dist, 0); defs += d; rot_a += s
for k, t, a, b, tam, dist in ROTULO_RIO2:
    d, s = rot_rio(k, t, a, b, tam, dist, 1); defs += d; rot_a += s

# ---------------------------------------------------------------- rios com largura crescente
rios_svg = ''; dentro = toda.buffer(3)
for k, p in rio.items():
    w = RIOS[k][1]; g = LineString(p).intersection(dentro)
    if hasattr(g, 'geoms'): g = max(g.geoms, key=lambda q: q.length)
    c = list(g.coords); n = len(c); e = []; d = []
    for i, (x, y) in enumerate(c):
        u, v = c[max(0, i - 1)], c[min(n - 1, i + 1)]; m = math.dist(u, v) or 1; h = .45 + (w / 2 - .45) * (i / (n - 1)) ** .8
        nx, ny = -(v[1] - u[1]) / m * h, (v[0] - u[0]) / m * h; e.append((x + nx, y + ny)); d.append((x - nx, y - ny))
    extra = ''.join(caminho(list(LineString(q).intersection(dentro).coords) if LineString(q).intersection(dentro).geom_type == 'LineString' else q) for q in delta) if k == 'pontar' else ''
    rios_svg += '<g class="rio" data-a="%s"><path class="hit" d="%s"/>%s<path class="ag" d="%s"/></g>' % (k, caminho(c[::3] + [c[-1]]), '<path class="dl" d="%s"/>' % extra if extra else '', caminho(e + d[::-1], True))

# ---------------------------------------------------------------- reinos: aquarela + faixa colorida na borda
rein_svg, bandas, contornos = '', '', {}
for k, g in reino.items():
    if k == 'alem': continue  # terra sem nome, atrás das montanhas
    s = g.intersection(quadro.buffer(6)).simplify(.35); b = s.difference(s.buffer(-9 if g.area > 60000 else -5)).simplify(.3)
    contornos[k] = [round(v) for v in s.intersection(Polygon([(0, 0), (W, 0), (W, H), (0, H)])).bounds]
    rein_svg += '<path class="reino" data-r="%s" fill="%s" d="%s"/>' % (k, COR[k], poligono(s))
    bandas += '<path fill="%s" d="%s"/>' % (COR[k], poligono(b))
secas = unary_union([g.boundary for g in reino.values()]).intersection(toda.buffer(-2.5)).difference(unary_union([LineString(rio[k]) for k in FRONTEIRA_RIO]).buffer(2.2))
if secas.geom_type == 'MultiLineString': secas = linemerge(secas)

def rosa(x, y, r):  # rosa dos ventos
    o = '<circle cx="%d" cy="%d" r="%s"/><circle cx="%d" cy="%d" r="%s"/>' % (x, y, f(r * .74), x, y, f(r * .66)); cheio = ''
    for i in range(16):
        a = i * math.pi / 8; c = r * (1 if i % 4 == 0 else .72 if i % 2 == 0 else .5); w = r * (.16 if i % 4 == 0 else .12 if i % 2 == 0 else .05)
        p = (x + c * math.sin(a), y - c * math.cos(a)); q = lambda k: (x + w * math.sin(a + k), y - w * math.cos(a + k))
        o += '<path d="%s"/>' % caminho([(x, y), q(-.8), p], True); cheio += caminho([(x, y), q(.8), p], True)
    letras = ''.join('<text x="%s" y="%s">%s</text>' % (f(x + (r + 17) * a), f(y + (r + 17) * b + 7), t) for t, a, b in (('N', 0, -1), ('S', 0, 1), ('L', 1, 0), ('O', -1, 0)))
    return o + '<path class="ch" d="%s"/>%s' % (cheio, letras)
def navio(x, y, e):
    g = lambda *p: caminho([(x + a * e, y + b * e) for a, b in p])
    return '<path class="vela" d="%sZ%sZ%sZ"/><path d="%s%s%s%s"/>' % (g((-2, -44), (22, -36), (25, -20), (20, -10), (-2, -12)), g((-6, -34), (-24, -26), (-26, -14), (-6, -12)), g((-34, -6), (38, -8), (30, 8), (-24, 8)),
        g((-4, -52), (-4, -6)), g((-4, -52), (10, -56), (-4, -59)), g((-52, 14), (-40, 10), (-28, 14), (-14, 10), (0, 14), (14, 10), (28, 14), (42, 10), (54, 14)), g((-30, 0), (34, -2)))
decor = ('<g id="g-decor"><g class="rosa">' + rosa(190, 1010, 74) + '</g><g class="navio">' + navio(470, 1010, 1) + navio(150, 2120, .8) + '</g>'
  '<text class="mar" font-size="44" x="250" y="790" letter-spacing="6">O Grande Mar</text>'
  '<text class="mar" font-size="22" x="600" y="430" letter-spacing="3">Golfo de Praxeda</text>'
  '<text class="mar" font-size="17" x="190" y="2230">O sul foi encurtado</text><text class="mar" font-size="17" x="190" y="2252">para caber na folha.</text></g>')
base = ('<defs>%s</defs>' % defs +
  '<g id="g-mar" fill="none" stroke="var(--onda)" stroke-width="1.1">%s<path d="%s" opacity=".34"/></g>' % (ondas, marolas) +
  decor + '<path id="terra" d="%s"/>' % poligono(toda.intersection(quadro.buffer(6)).simplify(.3)) +
  '<g id="g-reinos">%s</g><g id="g-bandas">%s</g>' % (rein_svg, bandas) +
  '<path id="divisas" d="%s"/>' % linhas(secas.simplify(.4)) +
  '<path id="costa" d="%s"/>' % poligono(toda.intersection(quadro.buffer(6)).simplify(.3)) +
  '<g id="g-rios">%s<path class="lago" d="%s"/></g>' % (rios_svg, poligono(lago) + poligono(lago2)) +
  '<g id="g-relevo"><path class="pt" d="%s"/><path class="du" d="%s"/>%s</g>' % (pant, dunas, relevo) +
  '<g id="g-nomes">%s%s</g><g id="g-nomes-rios">%s</g>' % (rot_s, rot_r, rot_a))
saida = os.path.join(AQUI, '..', 'dados', 'terreno.js')
with open(saida, 'w', encoding='utf8') as arq:
    arq.write('// Gerado por ferramentas/desenhar_mapa.py. Não edite à mão: mude os pontos lá e rode de novo.\n')
    arq.write('window.TERRENO = ' + json.dumps({'w': W, 'h': H, 'cor': COR, 'caixa': contornos, 'svg': base}, ensure_ascii=False) + ';\n')
print('picos', len(picos), 'árvores', len(arv), 'KB', os.path.getsize(saida) // 1024)

# de que reino é cada cidade? (conferência)
if cidades:
    for nome, a, b, rr in re.findall(r"id:\s*'([^']+)'.*?x:\s*(\d+),\s*y:\s*(\d+).*?reino:\s*'([^']+)'", open(LUG, encoding='utf8').read()):
        onde = [k for k, g in reino.items() if g.buffer(3).contains(Point(float(a), float(b)))]
        if rr not in onde: print('  CONFERIR', nome, 'está em', onde or 'mar', 'mas foi declarado em', rr)
