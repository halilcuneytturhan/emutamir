"""Eldeki gerçek kayıtlardan malzemeye göre türetilen sesler: python arac/ses/turet.py (numpy, scipy, ffmpeg)

Kaynak döngülerin kendi içinde vuruşları vardı; parmak düz giderken ses kesik geliyordu.
Burada iç dalgası düzleştirilir, sesin gücünü yalnız parmağın hızı belirler."""
import os, sys
sys.argv = [sys.argv[0], '.']
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lab import *
from scipy.signal import resample_poly
P, K = 'public/ses/', 'arac/ses/kaynak/'
def al(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(float).copy()
def duz(x, w=.045, taban=.18):  # vuruşları düzle; çok sessiz yer gürültüye dönmesin
    e = np.sqrt(uniform_filter1d(x ** 2, int(w * SR)) + 1e-12); m = np.median(e)
    return x * m / np.maximum(e, m * taban)
def uzun(p, k):  # dört saniyelik döngüyü çoğalt, k kadar tizleştir
    x = duz(al(p)[int(.1 * SR):int(4.1 * SR)]); y = resample_poly(np.tile(x, 3), 100, round(100 * k))
    return y / np.sqrt((y ** 2).mean())
def dongu(n, x, r): save(P + n + '.mp3', rms(wrap(loop(duz(x, .09), 4, .6)), r), 32000, 5)
def kat(*p):
    n = min(len(x) for x, _ in p); return sum(x[:n] * g for x, g in p)
kaz = uzun(K + 'kazima.mp3', .92)
dongu('kazima', lp(kaz, 7000), .12)
# Bez: sert yüzeyde (metal, cam, emaye) ince ve kaygan; ahşapta, deride, keçede boğuk.
dongu('bez_sert', kat((hp(uzun(P + 'boya.mp3', 1.7), 450), 1), (hp(uzun(K + 'parlatma.mp3', 1.35), 900), .8), (lp(hp(kaz, 2500), 6000), .1)), .11)
dongu('bez_yumusak', kat((lp(hp(uzun(P + 'boya.mp3', 1.12), 160), 2400), 1), (lp(uzun(K + 'parlatma.mp3', .85), 2200), .45)), .11)
# Splash: raspanın üç vuruşu, stil.css'teki `surt` anahtar kareleriyle aynı anda (sn, animasyonun başından).
b = np.zeros(int(1.75 * SR)); BAS, SURE = .38, 1.1
for i, (a, c, g) in enumerate([(0, .18, .8), (.36, .56, .9), (.76, 1, 1)]):
    s, d = BAS + a * SURE, (c - a) * SURE + .07; n = int(d * SR); t = np.linspace(0, 1, n)
    v = resample_poly(kaz[int((.4 + i * .9) * SR):][:int(n * 1.3)], 100, round(100 * (.95 + i * .09)))[:n]
    b = add(b, v * np.sin(np.pi * t ** .7) ** 1.4 * g, s)
save(P + 'splash.mp3', peak(b, .5), 32000, 5)
for n in ('kazima', 'bez_sert', 'bez_yumusak', 'splash'):
    x = al(P + n + '.mp3'); S = np.abs(np.fft.rfft(x)) ** 2; fr = np.fft.rfftfreq(len(x), 1 / SR); e = np.array([np.sqrt((c ** 2).mean()) for c in np.array_split(x, max(1, int(len(x) / 2205)))])
    print(n, round(len(x) / SR, 2), 'sn, orta tını', int((S * fr).sum() / S.sum()), 'Hz, dalga', round(float(e.std() / e.mean()), 2), (e / e.max() * 9).astype(int).tolist()[:36])
