import './stil.css';
import { Preferences } from '@capacitor/preferences';
import { Bildirim } from './bildirim';
import { ESYALAR } from './esya/hepsi';
import { SayfaYoneticisi } from './arayuz/sayfalar';
import { Magaza } from './magaza';
import { cihazDili, dilSec } from './metin/metin';
import { Oyun } from './oyun';
import { Reklam } from './reklam';
import { Ses } from './ses/ses';
import { kayitOku, type Kayit } from './sim/kayit';

const ANAHTAR = 'emutamir.kayit';
/** Dil değişince sayfa yenilenir; o açılışta splash beklenmez. */
const ATLA = 'emutamir.atla';
const HATA = ['Bu cihazda 3B görüntü açılamadı. Uygulamayı kapatıp yeniden açmayı dene.', 'The 3D view couldn’t start. Close the app and open it again.'];
const splash = document.getElementById('splash')!;
const bekle = (ms: number) => new Promise<void>((c) => setTimeout(c, ms));

/** Yazmalar sıraya girer; son yazılan her zaman son kayıttır. */
let sira = Promise.resolve();
function kaydet(k: Kayit): Promise<void> {
  const value = JSON.stringify(k);
  sira = sira.then(() => Preferences.set({ key: ANAHTAR, value })).catch(() => {});
  return sira;
}

async function baslat(): Promise<void> {
  const bas = performance.now();
  const hizli = sessionStorage.getItem(ATLA) !== null;
  sessionStorage.removeItem(ATLA);
  const atla = hizli ? Promise.resolve() : new Promise<void>((c) => splash.addEventListener('pointerdown', () => c(), { once: true }));
  await Promise.all([...splash.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
  const kayit = await Preferences.get({ key: ANAHTAR }).then((x) => x.value).catch(() => null);
  const k = kayitOku(kayit, ESYALAR);
  dilSec(k.dil ?? cihazDili());
  const ses = new Ses(k.ayar), kazi = splash.querySelector('.sil')?.getAnimations()[0];
  await bekle(0);
  // Sahne kurulurken ana iş parçacığı dolar; vuruşlar ondan önce sıraya girmeli. Ses izni yoksa beklemez.
  if (!hizli && !matchMedia('(prefers-reduced-motion: reduce)').matches) await Promise.race([ses.splash(() => Number(kazi?.currentTime ?? performance.now() - bas) / 1000), bekle(300)]);
  const bildirim = new Bildirim(k);
  const oyun = new Oyun(document.getElementById('sahne') as HTMLCanvasElement, document.getElementById('arayuz')!, ses, k, (x) => { void kaydet(x); bildirim.tazele(); });
  oyun.haberAyarla = (v) => bildirim.ayarla(v).then((r) => { void kaydet(k); return r; });
  const reklam = new Reklam({ usta: () => k.usta, dur: (v) => oyun.reklamAcik(v) });
  let acildi = false;
  const magaza = new Magaza((v) => { oyun.ustaOldu(v); if (acildi) void reklam.baslat(); });
  oyun.araVer = () => void reklam.gecis();
  new SayfaYoneticisi(oyun, k, magaza, reklam, () => {
    k.dil = document.documentElement.lang === 'tr' ? 'en' : 'tr';
    sessionStorage.setItem(ATLA, '1');
    void kaydet(k).then(() => location.reload());
  });
  await Promise.all([oyun.hazirla(), document.fonts.ready]);
  await Promise.race([atla, bekle(Math.max(0, 2150 - (performance.now() - bas)))]);
  oyun.basla();
  // Önce kart sorulur: abonede reklam SDK'sı hiç başlamaz. Mağaza yavaşsa son bilinen durum yeter.
  void Promise.race([magaza.denetle(), bekle(4000)]).then(() => { acildi = true; return reklam.baslat(); }).then(() => oyun.evTazele());
  void bildirim.kur();
  splash.classList.add('bitti');
  setTimeout(() => splash.remove(), 400);
  if (import.meta.env.DEV) Object.assign(window, { oyun, magaza, reklam, bildirim });
}

baslat().catch((e) => {
  console.error(e);
  const p = document.createElement('p');
  p.textContent = navigator.language.startsWith('tr') ? HATA[0] : HATA[1];
  p.style.cssText = 'position:absolute;left:32px;right:32px;bottom:12%;text-align:center;color:#FFF0D6;font:500 18px/1.4 Figtree,sans-serif';
  splash.append(p);
});
