"""index.html'deki splash pullarını üretir: yerleri ve renkleri paslı logodan, zamanları raspanın geçişinden gelir.
Süreler src/stil.css içindeki `sil` ile aynı kalmalı. Çalıştır: python arac/splash_pul.py"""
import io, math, os, random, re
from PIL import Image

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BAS, SURE, EGRI = 0.38, 1.1, (.45, .1, .55, .95)
KENAR = (-.56, .62)  # Raspanın yazıya göre yolu; eğim 12 derece.
N = 40

def an(oran):
    """Eğrinin `oran` yola vardığı an, 0..1."""
    x1, y1, x2, y2 = EGRI
    b = lambda t, a, c: 3 * a * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + t ** 3
    lo, hi = 0., 1.
    for _ in range(40):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if b(m, y1, y2) < oran else (lo, m)
    return b(lo, x1, x2)

r = random.Random(8)
a = Image.open(f'{KOK}/public/brand/layer_emu_pas.png').convert('RGBA').resize((300, 299))
a.alpha_composite(Image.open(f'{KOK}/public/brand/layer_arc_pas.png').convert('RGBA').resize((300, 299)))
dolu = [(x, y) for y in range(299) for x in range(300) if a.getpixel((x, y))[3] > 200]
s = []
for x, y in sorted(r.sample(dolu, N)):
    u, v = x / 300 - .5, y / 299 - .5
    yol = (u * math.cos(math.radians(12)) + v * math.sin(math.radians(12)) - KENAR[0]) / (KENAR[1] - KENAR[0])
    p = [min(255, round(c * 1.35 + 12)) for c in a.getpixel((x, y))[:3]]
    s.append(f'<i style="left:{x / 3:.1f}%;top:{y / 2.99:.1f}%;width:{r.uniform(2.4, 5.4):.1f}%;color:#{p[0]:02x}{p[1]:02x}{p[2]:02x};'
             f'--x:{r.uniform(-.02, .16):.3f};--y:{r.uniform(.5, .85):.2f};--d:{r.randint(-420, 420)}deg;animation-delay:{BAS + SURE * an(yol):.2f}s"></i>')
d = f'{KOK}/index.html'
h = io.open(d, encoding='utf-8', newline='').read()
h = re.sub(r'(<div class="pullar">).*?(</div>)', lambda m: m[1] + ''.join(s) + m[2], h, flags=re.S)
io.open(d, 'w', encoding='utf-8', newline='').write(h)
