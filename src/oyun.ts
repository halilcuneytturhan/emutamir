/** Oyunun akışı: müşteri → tezgâh → önce/sonra → teslim → raf. */
import * as THREE from 'three';
import { Arayuz, type Misafir } from './arayuz/arayuz';
import type { Esya } from './esya/esya';
import { kimlikOku } from './esya/pazar';
import { BOYALI, ICERIK, MUSTERI, type Musteri } from './esya/hepsi';
import { esyaBul, pazarMi } from './esya/bul';
import { esyaYazi, istekMetni, metin } from './metin/metin';
import { Alet, KESIM, UZAK, type AletIslem } from './sahne/aletler';
import { inceGurultu, isikLekesi, parilti } from './sahne/dokular';
import { Dukkan, DUVAR_Z, RAF_SAYFA, rafYeri } from './sahne/dukkan';
import { Emu } from './sahne/emu';
import { boyali, EsyaGorunum, esyaGeometrisi, rafCami, rafMalzemesi, resimDokusu } from './sahne/esyaGorunum';
import { Kabuk } from './sahne/kabuk';
import { PazarYeri } from './sahne/pazar';
import { ODUL_YER, Oduller } from './sahne/oduller';
import { ortamHaritasi } from './sahne/ortam';
import { Havuz, Isilti } from './sahne/parcacik';
import { Ses } from './ses/ses';
import { titresim } from './ses/titresim';
import { Adetli, elisiOku, elisiYaz, Takma, Vidalama } from './sim/elisi';
import { acikYeni, ARA_ESIGI, basladi, ekHakKalan, ekHakVer, esyaDurumu, gunDoldu, koliBaslat, sandikBitti, tarihYaz } from './sim/erisim';
import type { OdulSonucu } from './reklam';
import { erkenIsi, erkenVer, gelecek, gununIsi, RENK, type Gelecek, type Istek, type KirId } from './sim/istek';
import { KABUK_PARCA } from './sim/kabuk';
import { deger, malBul, malSec, nadirKilitli, pazarAcik, pazarRafa, sat, tezgah, topakAl, topakHakki, type MalId } from './sim/pazar';
import { aracOf, elle, fircali, type FircaIslem, type Islem } from './sim/islem';
import { yarinki } from './sim/haber';
import { gelenler, rutbe, RUTBE, sonrakiOdul, tamirSayisi, yeniOdul, type OdulId } from './sim/ilerleme';
import { b64Oku, b64Yaz, rafaKoy, type BitenEsya, type Kayit, type Sus } from './sim/kayit';
import { IPUCU, Kir, type Kopan } from './sim/kir';
import { vidaBoy } from './sim/vidaYeri';
import { bosYon, ornekler } from './sim/aletYeri';
import type { Yer } from './sim/yerBul';
import { Yuzey, type V3 } from './sim/yuzey';
import { sertlik } from './sim/dokunus';
import { ritimOlc, ritimPayi } from './sim/ritim';
import { gorunenSus } from './sim/sus';
import { aralik, cevap, SON_SOZ, tamirUcreti } from './sim/ucret';

type Hal = 'bos' | 'gelis' | 'dert' | 'dukkan' | 'tezgah' | 'karsi' | 'teslim' | 'rafaGit' | 'raf' | 'detay' | 'odul' | 'pazar' | 'sus';
interface Bakis { hedef: [number, number, number]; egim: number; en: number; boy: number }

const BAKIS: Record<'ev' | 'dukkan' | 'tezgah' | 'karsi' | 'raf' | 'detay' | 'pazar', Bakis> = {
  ev: { hedef: [0, 2.35, -1.6], egim: 0.12, en: 5.1, boy: 9.3 },
  dukkan: { hedef: [0, 3.0, -1.6], egim: 0.12, en: 5.1, boy: 9 },
  tezgah: { hedef: [0, 1.95, 0], egim: 0.2, en: 2.95, boy: 5.6 },
  karsi: { hedef: [0, 1.6, 0], egim: 0.18, en: 2.75, boy: 5.4 },
  raf: { hedef: [0, 7.1, DUVAR_Z + 0.5], egim: 0.03, en: 5.0, boy: 6 },
  pazar: { hedef: [0, 2.2, -1.0], egim: 0.16, en: 5.2, boy: 9.7 },
  detay: { hedef: [0, 7.0, 0], egim: 0.12, en: 2.8, boy: 5.4 },
};
const TEZGAH_YER = new THREE.Vector3(-0.05, 1.78, 0.15);
const DETAY_YER = new THREE.Vector3(0, 7.55, 0);

/** Fırça: yarıçap, birim yol başına güç, saniye başına güç. */
const FIRCA: Record<FircaIslem, { r: number; yol: number; sure: number }> = {
  kazima: { r: 0.26, yol: 2.5, sure: 0 },
  kopuk: { r: 0.34, yol: 2.4, sure: 0 },
  yikama: { r: 0.25, yol: 0.6, sure: 3.7 },
  boya: { r: 0.30, yol: 3.2, sure: 0 },
  parlatma: { r: 0.32, yol: 2.1, sure: 0 },
};

/** Dökülen kirin rengi: ton, doygunluk, açıklık. */
const KIR_TON: Record<KirId, [number, number, number]> = { camur: [0.075, 0.5, 0.2], tuz: [0.12, 0.16, 0.8], is: [0.05, 0.08, 0.09], recel: [0.975, 0.75, 0.3] };
const asilRenk = (e: Esya) => new THREE.Color(...e.yamalar.find((y) => y.malzeme.boya)!.malzeme.renk).getHex();

/** Müşterinin elindeki eşyanın boyu ve müşterinin uzayındaki yüksekliği. */
const TASIMA_BOY = 0.72, TASIMA_Y = 1.62;
/** Aynı topak tezgâhta ve pazarda aynı biçimdedir. */
const topakTohumu = (id: string) => kimlikOku(id)?.tohum ?? 1;
/** Leğende duran eşyanın merkezi; altı tabana değer. */
const legende = (e: Esya) => new THREE.Vector3(0, 0.06 + e.merkez[1] - e.alt, 0.15);
/** Rafta komşusuna değmeyecek boy. */
function rafBoy(e: Esya): number {
  const w = e.boyut[0] * Math.abs(Math.cos(e.durus)) + e.boyut[2] * Math.abs(Math.sin(e.durus));
  return Math.min(0.56, 1.04 / w, 0.98 / e.boyut[1]);
}
/** Oyuncu alet seçemiyorsa doğru alet bu kadar sonra sallanır (sn). */
const IPUCU_SURE = 6;
/** Usta takımı işi bu kadar hızlandırır; oyuncunun eli ölçülürken hesaptan düşülür. */
const USTA_HIZ = 1.5;
/** Oyunun açtığı ama kendi çizmediği sayfalar. */
export interface Sayfalar { dukkan(): void; susler(): void; koliler(): void; usta(): void; gunDoldu(istenen?: string): void; defter(): void; mallar(): void; odulVar(): boolean; odul(): Promise<OdulSonucu> }

interface Sizinti { p: V3; n: V3; hiz: number; omur: number }

export class Oyun {
  private readonly r: THREE.WebGLRenderer;
  private readonly sahne = new THREE.Scene();
  private readonly kamera = new THREE.PerspectiveCamera(34, 1, 0.5, 60);
  private readonly dukkan: Dukkan;
  private readonly oduller: Oduller;
  private readonly emu = new Emu();
  private readonly aletG = new THREE.Group();
  private readonly pazar: PazarYeri;
  private kabuk: Kabuk | null = null;
  private kirma = new Adetli(0);
  /** Raftan satışa indirilen pazar eşyası. */
  private raftan = false;
  private readonly aletler = {} as Record<AletIslem, Alet>;
  private readonly ince = inceGurultu();
  private readonly pullar: Havuz;
  private readonly damlalar: Havuz;
  private readonly sular: Havuz;
  private readonly kopukler: Havuz;
  private readonly isik: Isilti;
  private readonly toz: Isilti;
  private readonly sizintiAg: THREE.InstancedMesh;
  readonly arayuz: Arayuz;
  private readonly yuzeyler = new Map<string, Yuzey>();
  private readonly rafAg = new Map<string, THREE.Mesh>();
  private sayfa = 0;
  /** Sırası gelen işlem; hepsi bittiyse null. */
  private islem: Islem | null = null;
  private vidalama = new Vidalama(0);
  private takma = new Takma(0);
  private sokme = new Adetli(0);
  private cekic = new Adetli(0);
  /** Parmağın tuttuğu etiket. */
  private tutulan = -1;
  private vurT = 9;
  private vurIs = false;
  private readonly vurYer = new THREE.Vector3();
  private readonly vurYon = new THREE.Vector3(0, 0, 1);
  private elisiT = 0;
  private sonT = 0;
  private readonly parcaYer = new THREE.Vector3();
  private parcaBoy = 1;
  sayfalar!: Sayfalar;
  /** Biten iş rafa kondu, dükkâna dönüldü: araya reklam girebilecek tek yer. */
  araVer: () => void = () => {};
  /** Bildirim ayarını değiştirir; izin çıkmazsa false. */
  haberAyarla: (v: boolean) => Promise<boolean> = async () => false;
  private isBitti = false;
  /** Açılışta sıradaki müşteri için önceden kurulan eşya. */
  private hazir = '';
  /** Rafa bakılırken kurulan eşya, tezgâhtaki yarım işin yerini aldı. */
  private isKalkti = false;
  private musteriGeldi = false;
  private reklamda = false;
  private sonGun = '';
  private readonly hareketAz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  private hal: Hal = 'bos';
  private g!: EsyaGorunum;
  private esyaId = '';
  /** Eldeki eşya günün işiyse onun isteği. */
  private istek: Istek | null = null;
  private yaw = 0;
  private pitch = 0;
  private yawHiz = 0;
  private pitchHiz = 0;
  private donus: { y0: number; p0: number; y1: number; p1: number; t: number } | null = null;
  private readonly esyaYer = new THREE.Vector3();
  private readonly esyaHedef = new THREE.Vector3();
  private esyaBoy = 1;
  private esyaBoyH = 1;
  private readonly sars = new THREE.Vector3();
  private readonly sarsHiz = new THREE.Vector3();
  private tasiyor = false;
  /** Müşterinin göğsüyle taşıdığı eşyanın arası, müşterinin uzayında. */
  private tasimaZ = 1.1;
  /** Müşteriyle birlikte dönüşü; bırakılınca yumuşakça sıfırlanır. */
  private tasimaAci = 0;

  private readonly bakH = { hedef: new THREE.Vector3(), yer: new THREE.Vector3() };
  private readonly bakS = { hedef: new THREE.Vector3(), yer: new THREE.Vector3() };
  private bakis: Bakis = BAKIS.dukkan;
  private yakinlik = 1;

  private readonly parmak = new Map<number, { x: number; y: number }>();
  private kip: 'yok' | 'is' | 'cevir' = 'yok';
  private readonly imlec = { x: 0, y: 0, ox: 0, oy: 0, dokunma: false };
  private basX = 0;
  private basY = 0;
  private sonVurus: THREE.Vector3 | null = null;
  private vurdu = false;
  private readonly temas = new THREE.Vector3();
  private readonly temasN = new THREE.Vector3(0, 0, 1);
  private eldeki: AletIslem | null = null;
  /** Alet yuvasında duruyor; tek parmak eşyayı çevirir. */
  private birakti = false;
  private hiz = 0;
  private isOran = 0;
  /** Parmağın altındaki yüzeyin sertliği, 0..1; sesi belirler. */
  private sert = 0.5;
  private bosta = 0;
  private sizinti: Sizinti[] = [];
  private sizintiT = 0;
  private suT = 0;
  private citT = 0;
  private z = 0;
  private bitisT = -1;
  private ipucu = 0;
  private kayitT = 0;
  private ogretT = 0;
  private cevirdi = false;
  private bekleyen: { t: number; is: () => void }[] = [];
  private sonKare = 0;
  private durdu = false;
  private yavas = 0;

  constructor(private readonly tuval: HTMLCanvasElement, kok: HTMLElement, private readonly ses: Ses, private readonly k: Kayit, private readonly kaydet: (k: Kayit) => void) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(Math.min(2, devicePixelRatio));
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    const s = this.sahne;
    s.background = new THREE.Color(0x86261a);
    s.environment = ortamHaritasi(r);
    s.environmentIntensity = 0.66;
    const gun = new THREE.DirectionalLight(0xffe9cc, 2.3);
    gun.position.set(-6, 9.5, 7);
    gun.target.position.set(0, 2.4, -0.6);
    gun.castShadow = true;
    gun.shadow.mapSize.set(2048, 2048);
    Object.assign(gun.shadow.camera, { left: -5, right: 5, top: 7, bottom: -5.5, near: 2, far: 24 });
    gun.shadow.radius = 5;
    gun.shadow.normalBias = 0.03;
    gun.shadow.bias = -0.0004;
    s.add(gun, gun.target);

    this.dukkan = new Dukkan(this.hareketAz);
    this.oduller = new Oduller(this.hareketAz, () => metin.dilKodu);
    this.pazar = new PazarYeri(this.ince);
    s.add(this.dukkan.g, this.oduller.g, this.emu.g, this.aletG, this.pazar.g);
    (['kazima', 'kopuk', 'yikama', 'cekic', 'boya', 'vida', 'parlatma'] as AletIslem[]).forEach((i, n) => {
      this.aletler[i] = new Alet(i, -1.56 + n * 0.52, 4.42, DUVAR_Z + 0.1, this.aletG);
    });

    this.titret(k.ayar.titresim);
    this.arayuz = new Arayuz(kok, () => { this.ses.uyandir(); this.ses.tak(); titresim.vur(); });
    this.arayuz.yuva.onclick = () => this.yuvaBas();
    this.arayuz.geri.onclick = () => { this.ses.tak(); this.geriDon(); };

    // Pul: beş köşeli, hafif çarpık ince levha.
    const pg = new THREE.CylinderGeometry(1, 0.82, 0.24, 6, 1), pp = pg.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), z = pp.getZ(i), q = 1 + 0.26 * Math.sin(Math.atan2(z, x) * 2.7 + 1);
      pp.setXYZ(i, x * q, pp.getY(i) + x * z * 0.12, z * q);
    }
    pg.computeVertexNormals();
    let sonDus = 0;
    this.pullar = new Havuz({
      geo: pg, malzeme: new THREE.MeshStandardMaterial({ roughness: 0.92 }), adet: 700, yercekimi: 9.5, kal: true, zemin: this.dukkan,
      inince: () => { if (this.z - sonDus > 0.05) { sonDus = this.z; this.ses.dustu(); } },
    });
    this.pullar.ag.castShadow = true;
    const suMal = new THREE.MeshStandardMaterial({ color: 0xe8f4f4, roughness: 0.05, transparent: true, opacity: 0.62, envMapIntensity: 1.8, emissive: 0xbcd8dc, emissiveIntensity: 0.22 });
    const kure = new THREE.SphereGeometry(1, 10, 8);
    let sonDamla = 0;
    this.damlalar = new Havuz({
      geo: kure, malzeme: suMal, adet: 260, yercekimi: 9.5, kal: false, zemin: this.dukkan, uza: 0.12,
      inince: (_x, _y, _z, h) => { if (h > 2 && this.z - sonDamla > 0.07) { sonDamla = this.z; this.ses.damla(); } },
    });
    this.sular = new Havuz({ geo: kure, malzeme: suMal, adet: 220, yercekimi: 1, kal: false, uza: 0.42 });
    this.kopukler = new Havuz({
      geo: new THREE.IcosahedronGeometry(1, 2), adet: 160, yercekimi: 5, kal: false, zemin: this.dukkan, surtunme: 1.6,
      malzeme: new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.3, emissive: 0xfff2dd, emissiveIntensity: 0.12 }),
    });
    this.isik = new Isilti(parilti(), 40, 'parilti');
    this.toz = new Isilti(isikLekesi(), 40, 'toz');
    this.sizintiAg = new THREE.InstancedMesh(kure, suMal, 40);
    this.sizintiAg.frustumCulled = this.sizintiAg.visible = false;
    s.add(this.pullar.ag, this.damlalar.ag, this.sular.ag, this.kopukler.ag, this.isik.grup, this.toz.grup, this.sizintiAg);

    this.boyutla();
    addEventListener('resize', () => this.boyutla());
    tuval.addEventListener('pointerdown', (e) => this.bas(e));
    tuval.addEventListener('pointermove', (e) => this.gez(e));
    for (const o of ['pointerup', 'pointercancel'] as const) tuval.addEventListener(o, (e) => this.birak(e));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this.yarimiSakla(); this.ses.uyu(); this.durdu = true; } else {
        if (!this.reklamda) this.surdur();
        // Gece arka planda geçtiyse günlük hak yenilenmiştir.
        if (this.hal === 'dukkan' && !this.k.is && this.sonGun && this.sonGun !== this.bugun) this.bosDukkan();
      }
    });
    addEventListener('pointerdown', () => this.ses.uyandir(), { capture: true });
  }

  private surdur(): void {
    this.ses.uyandir();
    this.durdu = false;
    this.sonKare = 0;
  }
  /** Reklam ekrandayken oyun ve ses durur. */
  reklamAcik(v: boolean): void {
    this.reklamda = v;
    if (v) { this.ses.uyu(); this.durdu = true; } else if (!document.hidden) this.surdur();
  }
  /** Reklam sonradan hazır olursa ana sayfadaki kart da öğrenir. */
  evTazele(): void { if (this.hal === 'dukkan') this.evAc(); }
  private erkenIs(): Istek | null { return erkenIsi(this.k, ICERIK, BOYALI, this.k.usta, this.bugun); }
  /** Bugün beklemeden gelebilecek hikâyenin müşterisi. */
  get erkenKim(): string | null { const i = this.erkenIs(); return i && metin.musteri[i.kim]; }
  /** Karttan: Usta Kart'ta hemen, değilse reklam sonuna kadar izlenince. */
  private async erkenGelsin(): Promise<void> {
    if (!this.k.usta) {
      const r = await this.sayfalar.odul();
      if (r !== 'kazandi') {
        this.evTazele();
        this.arayuz.notGoster(r === 'yarida' ? metin.reklamYarida : metin.reklamYok, 3200);
        return;
      }
    }
    this.ekHak();
  }
  /** Ödüllü reklam bitti: bugünün hakkı artar, sıradaki müşteri hemen gelir. */
  ekHak(istenen?: string): void {
    const is = istenen ? null : this.erkenIs();
    if (is) erkenVer(this.k, this.k.usta, this.bugun); else ekHakVer(this.k, this.bugun);
    this.kaydet(this.k);
    if (this.hal !== 'dukkan' || this.k.is) return;
    this.bosDukkan();
    this.zil(istenen ?? is?.esya, is);
  }
  get ekHakKaldi(): number { return ekHakKalan(this.k, this.bugun); }

  private titret(v: boolean): void { titresim.acik = v; }
  ayarla(): void { this.ses.ayarla(this.k.ayar); this.titret(this.k.ayar.titresim); this.kaydet(this.k); }

  private get bugun(): string { return tarihYaz(new Date()); }

  /** Kartın durumu değişti: aletler, süsler ve koli takvimi buna uyar. */
  ustaOldu(v: boolean): void {
    const once = this.k.usta;
    this.k.usta = v;
    const koli = koliBaslat(this.k, ICERIK, v, this.bugun);
    if (once !== v || koli) this.kaydet(this.k);
    this.donat();
    this.susle();
    if (once !== v && this.hal === 'pazar') this.pazarSoz();
    if (once !== v && this.hal === 'dukkan' && !this.k.is) this.bosDukkan();
  }
  susle(): void { this.dukkan.susle(gorunenSus(this.k.sus, this.k.usta)); }
  /** Kilitli süsü dükkânda gösterir; seçim kaydedilmez. Dükkân görünmüyorsa false. */
  susDene(s: Partial<Sus>, ad: string): boolean {
    if (this.hal !== 'dukkan') return false;
    this.hal = 'sus';
    this.dukkan.susle({ ...gorunenSus(this.k.sus, false), ...s });
    this.bakisKur(BAKIS.dukkan);
    this.arayuz.geriGoster(true);
    this.arayuz.notGoster(metin.denemeNot(ad));
    this.arayuz.dugmeler({ yazi: metin.denemeGeri, ikinci: true, is: () => { this.susBirak(); this.sayfalar.susler(); } }, { yazi: metin.denemeAl, is: () => { this.susBirak(); this.sayfalar.usta(); } });
    return true;
  }
  private susBirak(): void { this.arayuz.notGoster(null); this.susle(); this.bosDukkan(); }

  /** Pazardan alınan leğen ve sap rengi. */
  private donat(): void {
    const p = this.k.pazar;
    for (const a of Object.values(this.aletler)) a.giy(this.k.usta, malBul(p.sap)?.renk ?? null);
    this.dukkan.legenKur(p.legen);
  }
  malAl(id: MalId): boolean {
    const once = this.k.pazar.para;
    if (!malSec(this.k, id)) return false;
    if (once !== this.k.pazar.para) this.ses.imza('kasa'); else this.ses.tak();
    this.donat();
    this.kaydet(this.k);
    if (this.hal === 'pazar') this.arayuz.paraGoster(metin.pz.para(this.k.pazar.para));
    return true;
  }

  /** Koliler sayfasından seçilen eşya. */
  esyaGelsin(id: string): void {
    if (this.hal !== 'dukkan') return;
    if (this.k.is) { this.arayuz.notGoster(metin.isVar, 2200); return; }
    if (esyaDurumu(this.k, ICERIK, id, this.k.usta, this.bugun) !== 'acik') return;
    if (gunDoldu(this.k, ICERIK, this.k.usta, this.bugun)) { this.sayfalar.gunDoldu(id); return; }
    this.zil(id);
  }
  rafGoster(id: string): void {
    if (this.hal !== 'dukkan') return;
    this.sayfa = Math.floor(this.k.raf.findIndex((b) => b.esya === id) / RAF_SAYFA);
    this.rafaBak();
    this.sonra(0.7, () => { if (this.hal === 'raf') this.detay(id); });
  }

  /** Ağır işler splash çizilirken yapılır; aralarda kare bırakılır. */
  async hazirla(): Promise<void> {
    const ara = () => new Promise((c) => setTimeout(c, 0));
    const is = this.k.is, gel = this.siradaki(), sirada = is?.esya ?? gel?.esya ?? this.k.raf[this.k.raf.length - 1].esya;
    // Saatin kadranı ve takvim bu yazıyla çizilir.
    await Promise.all([700, 800].map((a) => document.fonts.load(`${a} 60px 'Baloo 2'`))).catch(() => {});
    this.oduller.yaz();
    this.yuzey(sirada);
    await ara();
    this.esyaKur(sirada, is?.tohum ?? this.yeniTohum(), is?.adim ?? 0, is?.veri ?? null, is ? is.istek : gel?.istek);
    if (!is) this.hazir = sirada;
    await ara();
    this.sayfa = Math.max(0, Math.ceil(this.k.raf.length / RAF_SAYFA) - 1);
    this.rafDiz();
    this.ustaOldu(this.k.usta);
    this.oduller.goster(gelenler(tamirSayisi(this.k)));
    this.bakisKur(BAKIS.ev, true);
    this.g.grup.visible = false;
    await ara();
    this.r.compile(this.sahne, this.kamera);
    this.kare(performance.now());
  }

  basla(): void {
    this.r.setAnimationLoop((t) => this.kare(t));
    if (this.k.is) {
      this.esyaKoy(legende(this.g.esya), true);
      if (this.k.is.adim >= this.g.esya.islemler.length) this.karsilastir();
      else {
        this.hal = 'dukkan';
        this.evAc();
      }
    } else this.bosDukkan();
  }

  // --- Akış ---------------------------------------------------------------

  /** Gecikmeli iş; oyun saatiyle işler, uygulama arka plandayken durur. */
  private sonra(sn: number, is: () => void): void { this.bekleyen.push({ t: this.z + sn, is }); }

  private bekleyenler(): void {
    const l = this.bekleyen.filter((b) => b.t <= this.z);
    if (!l.length) return;
    this.bekleyen = this.bekleyen.filter((b) => b.t > this.z);
    for (const b of l) b.is();
  }

  private siradaki(): Gelecek | null { return gelecek(this.k, ICERIK, BOYALI, this.k.usta, this.bugun); }
  private get kim(): Musteri { return this.istek?.kim ?? MUSTERI[this.esyaId] ?? 'hikmet'; }
  private get arac(): AletIslem | null { return this.islem && !elle(this.islem) ? aracOf(this.islem) : null; }
  /** Raftaki her şey: müşterilerin bıraktıkları, sonra pazardan çıkanlar. */
  private get rafL(): BitenEsya[] { return [...this.k.raf, ...this.k.pazar.raf.map((b) => ({ ...b, kac: 1 }))]; }

  private yeniTohum(): number { return 1 + Math.floor(Math.random() * 1e9); }

  private yuzey(id: string): Yuzey {
    let y = this.yuzeyler.get(id);
    if (!y) {
      // Atlas birkaç megabayt; yalnız son ikisi elde tutulur.
      if (this.yuzeyler.size > 1) this.yuzeyler.delete(this.yuzeyler.keys().next().value!);
      this.yuzeyler.set(id, (y = new Yuzey(esyaBul(id).yamalar)));
    }
    return y;
  }

  private esyaKur(id: string, tohum: number, adim: number, veri: string | null, istek: Istek | null = null): void {
    // Raftaki eşya son boyandığı renktedir; istek varsa üstüne yenisi gelir.
    const eski = this.k.raf.find((b) => b.esya === id)?.renk, renk = istek?.renk ?? eski;
    const e = boyali(esyaBul(id), renk ? RENK[renk] : null), kir = new Kir(this.yuzey(id), tohum);
    if (this.g) this.g.yokEt();
    this.kabuk?.yokEt();
    this.kabuk = null;
    this.hazir = '';
    this.istek = istek;
    this.g = new EsyaGorunum(e, kir, this.ince, { eskiRenk: istek?.renk ? (eski ? RENK[eski] : asilRenk(esyaBul(id))) : null, kir: istek?.kir ?? null });
    this.g.grup.rotation.order = 'XYZ';
    this.esyaId = id;
    this.yaw = e.durus;
    this.pitch = 0.12;
    this.yawHiz = this.pitchHiz = 0;
    this.donus = null;
    this.sahne.add(this.g.grup);
    this.adimKur(adim, veri);
  }

  /** Eşyayı `adim`ıncı işin başına (ya da yarıda kaldığı yere) getirir. */
  private adimKur(adim: number, veri: string | null = null): void {
    const e = this.g.esya, l = e.islemler, i = (this.islem = l[adim] ?? null), k = this.g.kir;
    if (!i) k.parlat();
    else if (fircali(i) && veri) k.yukle(l, adim, b64Oku(veri) ?? new Uint8Array());
    else k.adimKur(l, adim);
    const eli = (x: Islem, n: number) => (i === x ? elisiOku(veri) : adim > l.indexOf(x) ? new Array<number>(n).fill(1) : []);
    this.vidalama = new Vidalama(e.vidalar.length, eli('vida', e.vidalar.length));
    this.takma = new Takma(e.parcalar.length, eli('takma', e.parcalar.length));
    this.sokme = new Adetli(this.g.etiket.length, eli('sokme', this.g.etiket.length));
    this.cekic = new Adetli(this.g.gocukler.length, eli('cekic', this.g.gocukler.length));
    this.kirma = new Adetli(l.includes('kabuk') ? KABUK_PARCA : 0, eli('kabuk', KABUK_PARCA));
    this.dagil = false;
    if (i === 'kabuk') {
      if (!this.kabuk) { this.kabuk = new Kabuk(e, topakTohumu(e.id), this.ince, this.sahne); this.g.grup.add(this.kabuk.grup); }
      this.kabuk.goster(this.kirma.pay);
    } else if (this.kabuk) this.kabuk.grup.visible = false;
    this.sokme.pay.forEach((p, n) => { if (p === 1) this.g.etiket[n].sokuk(); });
    this.g.gocukGoster(this.cekic.pay);
    this.tutulan = -1;
    this.elisiT = this.emekT = this.emekO = this.isSure = 0;
    this.olculur = !veri;
    this.secT = this.yanlis = 0;
    this.bosuna = false;
    this.g.kopuklu = l.includes('kopuk') && (i === 'kopuk' || i === 'yikama');
    const b = l.indexOf('boya'), v = l.indexOf('vida'), y = l.indexOf('yikama');
    this.g.d.boyaModu.value = b < 0 || adim < b ? 0 : adim === b ? 1 : 2;
    this.g.vidaGoster(v >= 0 && adim >= v ? this.vidalama.tur : null);
    this.g.camKiri(adim <= y ? 1 : 0);
    this.g.hayalet(-1, 0);
    this.g.parcaAg.forEach((p, n) => {
      p.visible = this.takma.tamam[n];
      p.scale.setScalar(1);
      p.position.copy(this.g.yerel(e.parcalar[n].merkez));
    });
    if (i === 'boya') { const m = e.yamalar.find((q) => q.malzeme.boya)!.malzeme.renk; this.aletler.boya.boyaRengi(new THREE.Color(...m)); }
  }

  /** Parmağın eşyada geçirdiği süre; yalnız baştan yapılan iş ölçülür. */
  private isSure = 0;
  private olculur = true;
  /** Alet seçilmeden geçen süre ve yanlış seçim sayısı. */
  private secT = 0;
  private yanlis = 0;
  /** Aletlerin panodan öne çıkışı, 0..1. */
  private aletOne = 0;
  /** Leğen dolu, boşaltılmayı bekliyor ya da boşalıyor. */
  private legen: 'yok' | 'dolu' | 'dokuluyor' = 'yok';
  private get secmeli(): boolean { return this.hal === 'tezgah' && !!this.arac && !this.eldeki && this.bitisT < 0 && this.legen === 'yok'; }

  private get oran(): number {
    return this.islem === 'kabuk' ? this.kirma.oran : this.islem === 'vida' ? this.vidalama.oran : this.islem === 'takma' ? this.takma.oran : this.islem === 'sokme' ? this.sokme.oran : this.islem === 'cekic' ? this.cekic.oran : this.g.kir.oran;
  }

  private esyaKoy(p: THREE.Vector3, hemen = false, boy = 1): void {
    this.g.grup.visible = true;
    this.esyaHedef.copy(p);
    this.esyaBoyH = boy;
    if (hemen) { this.esyaYer.copy(p); this.esyaBoy = boy; }
  }

  /** Ana sayfayı duruma göre gösterir. */
  private evAc(): void {
    this.bakisKur(BAKIS.ev);
    this.arayuz.kartGoster(null);
    const { k } = this, n = k.raf.length, t = ICERIK.sandik.length + ICERIK.koliler.reduce((a, q) => a + q.esyalar.length, 0);
    const say = tamirSayisi(k), s = sonrakiOdul(say);
    this.arayuz.ev({
      ana: this.ileriYazi(metin.dukkaniAc), is: () => this.ileri(),
      rutbe: metin.rutbeler[rutbe(say)], esya: metin.esyaSayisi(n, t), oran: s ? s.oran : 1,
      sonraki: s ? metin.odulKalan(s.kalan, metin.odul[s.id][0]) : metin.odulTamam, dukkan: () => this.sayfalar.dukkan(),
      misafir: this.misafir(),
      pazar: { acik: pazarAcik(k), yeni: !k.is && topakHakki(k, k.usta, this.bugun), is: () => this.pazaraGit() },
      raf: () => this.rafaBak(), koli: () => this.sayfalar.koliler(), usta: () => this.sayfalar.usta(),
    });
  }
  /** Bugünün işi; yoksa yarın gelecek müşteri; ondan önce bir kez, haber verme önerisiyle sıradaki. */
  private misafir(): Misafir | null {
    const { k, bugun } = this, dolu = gunDoldu(k, ICERIK, k.usta, bugun);
    if (k.is) return null;
    const is = dolu ? null : gununIsi(k, BOYALI, bugun);
    if (is) {
      return {
        resim: is.esya, baslik: metin.bugunIs(metin.musteri[is.kim]), ipucu: istekMetni(is).yarin, dugme: metin.isiAl, acik: false, kapat: null,
        bas: () => { if (this.hal === 'dukkan') this.zil(is.esya, is); },
      };
    }
    // Bugünün işi bitti: sıradaki bölüm reklamla ya da Usta Kart'la bugün, beklenirse yarın gelir.
    const e = this.erkenIs(), erken = e && (k.usta || this.sayfalar.odulVar()) ? e : null;
    const yarin = !!erken || dolu || (k.istek.tarih === bugun && sandikBitti(k, ICERIK) && !acikYeni(k, ICERIK, k.usta, bugun));
    if (!(yarin || (!k.ayar.bildirim && !k.haberSoruldu && k.raf.length >= 2))) return null;
    const g = erken ? { esya: erken.esya, istek: erken } : yarin ? yarinki(k, ICERIK, BOYALI, k.usta, bugun) : this.siradaki();
    if (!g) return null;
    const kim = g.istek?.kim ?? MUSTERI[g.esya], sordu = () => { k.haberSoruldu = true; this.kaydet(k); };
    return {
      resim: g.esya, baslik: (yarin ? metin.yarinGelen : metin.siradaGelen)(metin.musteri[kim]), ipucu: g.istek ? istekMetni(g.istek).yarin : metin.yarinIpucu[kim],
      dugme: k.ayar.bildirim ? metin.haberKurulu : metin.haberVer, acik: k.ayar.bildirim,
      ...(erken ? { erken: { yazi: k.usta ? metin.erkenUsta : metin.erkenIzle, bas: () => void this.erkenGelsin() } } : {}),
      kapat: yarin ? null : () => { sordu(); this.evAc(); },
      bas: async () => {
        const oldu = await this.haberAyarla(true);
        sordu();
        if (this.hal === 'dukkan') this.evAc();
        this.arayuz.notGoster(oldu ? metin.haberAcildi : metin.haberYok, 3200);
      },
    };
  }
  private ileriYazi(ilk = metin.siradaki): string {
    return this.k.is ? metin.devam : gunDoldu(this.k, ICERIK, this.k.usta, this.bugun) ? metin.birDaha : this.musteriGeldi ? metin.siradaki : ilk;
  }
  /** Oyunun her yerdeki "devam" düğmesi: yarım işe döner ya da sıradaki müşteriyi çağırır. */
  private ileri(): void {
    if (this.hal === 'detay') { this.rafAg.get(this.esyaId)!.visible = true; this.g.grup.visible = false; }
    const tanitim = this.hal !== 'dukkan' && this.bosDukkan();
    if (this.k.is) this.tezgaha();
    else if (tanitim) return;
    else if (gunDoldu(this.k, ICERIK, this.k.usta, this.bugun)) this.sayfalar.gunDoldu();
    else this.zil();
  }

  /** Dükkâna, yani ana sayfaya döner. Bit pazarının açıldığı söylenecekse true. */
  private bosDukkan(): boolean {
    this.hal = 'dukkan';
    this.sonGun = this.bugun;
    this.arayuz.geriGoster(false);
    this.arayuz.kartGoster(null);
    this.arayuz.karsilastir(false);
    const { is } = this.k;
    if (is) {
      if (this.isKalkti) this.esyaKur(is.esya, is.tohum, is.adim, is.veri, is.istek);
      this.isKalkti = false;
      this.esyaKoy(legende(this.g.esya), true);
    }
    this.evAc();
    const tanitim = !is && pazarAcik(this.k) && !this.k.pazar.tohum && !this.k.ogrenildi.includes('pazar');
    if (tanitim) {
      this.ogren('pazar');
      this.ses.zil();
      this.arayuz.kartGoster({ ad: metin.pazarKuruldu, hikaye: metin.pazarKurulduAlt, alt: '' });
      const kapat = () => { this.arayuz.kartGoster(null); this.evAc(); };
      this.arayuz.dugmeler({ yazi: metin.dahaSonra, ikinci: true, is: kapat }, { yazi: metin.pazaraGit, is: () => { kapat(); this.pazaraGit(); } });
    } else if (this.isBitti && this.k.raf.length >= ARA_ESIGI) this.araVer();
    this.isBitti = false;
    return tanitim;
  }

  private zil(istenen?: string, istek: Istek | null = null): void {
    if (this.hal !== 'dukkan' || this.k.is) return;
    const s: Gelecek | null = istenen ? { esya: istenen, istek } : this.siradaki(), id = s?.esya;
    this.dukkan.zilCal();
    this.arayuz.kartGoster(null);
    this.bakisKur(BAKIS.dukkan);
    this.ses.zil();
    titresim.vur();
    if (!id) { this.sayfalar.gunDoldu(); return; }
    this.hal = 'bos';
    this.arayuz.dugmeler();
    this.arayuz.notGoster(null);
    const gelsin = () => {
      // Önceki müşteri kapıdan çıkmadan yenisi girmez.
      if (!this.emu.gitti) { this.sonra(0.15, gelsin); return; }
      if (this.hazir !== id || this.istek?.no !== s!.istek?.no) this.esyaKur(id, this.yeniTohum(), 0, null, s!.istek);
      this.hazir = '';
      this.musteriGelsin();
    };
    this.sonra(0.7, gelsin);
  }

  private musteriGelsin(): void {
    this.hal = 'gelis';
    this.musteriGeldi = true;
    this.bakisKur(BAKIS.dukkan);
    this.tasiyor = true;
    this.emu.ol(this.kim);
    this.emu.gel();
    this.esyaKoy(new THREE.Vector3(6, 1.6, -1.3), true, TASIMA_BOY);
    const s = TASIMA_BOY / this.emu.g.scale.x, don = new THREE.Euler(this.pitch, this.yaw, 0), n: number[] = [], v = new THREE.Vector3();
    this.g.grup.updateMatrixWorld(true);
    for (const a of [this.g.ag, ...this.g.parcaAg, ...this.g.camlar]) {
      const p = a.geometry.attributes.position;
      for (let i = 0; i < p.count; i += 3) n.push(...v.fromBufferAttribute(p, i).add(a.position).applyEuler(don).multiplyScalar(s));
    }
    this.tasimaZ = this.emu.tasimaUzakligi(n, TASIMA_Y);
  }

  private dertAnlat(): void {
    this.hal = 'dert';
    this.tasiyor = false;
    this.esyaKoy(legende(this.g.esya));
    this.sonra(0.35, () => { this.ses.tok(); titresim.vur(); this.tozKalk(new THREE.Vector3(0, 0.3, 0.6), 5); });
    this.sonra(0.55, () => {
      this.emu.soyle(1.7);
      this.ses.emu(this.emu.ses);
      this.arayuz.soyle(...this.soz('dert'), this.istek?.renk ? { renk: `#${RENK[this.istek.renk].toString(16).padStart(6, '0')}`, yazi: metin.istek(metin.renk[this.istek.renk]) } : null);
      this.arayuz.geriGoster(true);
      this.arayuz.dugmeler({ yazi: metin.tezgaha, is: () => {
        this.k.is = { esya: this.esyaId, tohum: this.g.kir.tohum, adim: 0, veri: null, ...(this.istek ? { istek: this.istek } : {}) };
        if (this.istek) this.k.istek.tarih = this.bugun;
        basladi(this.k, this.esyaId, this.bugun);
        this.kaydet(this.k);
        this.tezgaha();
      } });
    });
  }

  /** Müşterinin adı ve o anki sözü; geri gelen müşteri başka konuşur. */
  private soz(ne: 'dert' | 'teslim'): [string, string[]] {
    if (this.istek) return [metin.musteri[this.istek.kim], istekMetni(this.istek)[ne]];
    const m = metin.esya[this.esyaId], kim = MUSTERI[this.esyaId], b = this.k.raf.find((x) => x.esya === this.esyaId);
    const l = ne === 'dert' ? metin.yine[kim] : metin.yineTeslim[kim];
    return [metin.musteri[kim], b ? [...l[(b.kac - 1) % l.length]] : ne === 'dert' ? [m[1], m[2]] : [m[3], m[4]]];
  }

  private tezgaha(): void {
    this.hal = 'tezgah';
    this.arayuz.soyle('', null);
    this.arayuz.dugmeler();
    this.arayuz.geriGoster(true);
    this.emu.git();
    this.bakisKur(BAKIS.tezgah);
    this.esyaKoy(TEZGAH_YER);
    // Yarım işe dönen oyuncunun aleti elinde durur.
    this.eldeki = this.oran > 0 ? this.arac : null;
    this.birakti = false;
    this.legen = 'yok';
    this.bosta = 0;
    this.ogretT = 0;
    this.adimGoster();
  }

  /** Alet seçilene kadar metrede soru, sonra işin adı durur. */
  private metreAdi(): string {
    const i = this.islem!;
    if (!elle(i) && !this.eldeki) return i === 'yikama' && !this.g.esya.islemler.includes('kopuk') ? metin.yikaSor : metin.sor[i];
    return i === 'kazima' && this.istek ? metin.kirKazi[this.istek.kir] : metin.islem[i];
  }

  private adimGoster(): void {
    const i = this.islem!;
    this.arayuz.metreGoster(this.metreAdi());
    this.arayuz.metreYaz(this.oran);
    this.dukkan.suAyarla(i === 'yikama' ? 0.04 + 0.17 * this.oran : 0, i === 'yikama' ? this.oran : 1);
    if (i !== 'kazima') this.pullar.temizle();
    this.dukkan.pasAyarla(i === 'kazima' ? this.oran : 0, this.pasRengi());
    this.yakinlik = 1;
    this.esyaKoy(TEZGAH_YER);
    // Vidaya yaklaşınca pano görünmez; önce tornavida seçilir.
    if (i === 'vida' && this.eldeki) this.vidayaDon();
    else if (i === 'sokme' || i === 'cekic' || i === 'kabuk') this.yereDon();
    else if (i === 'takma') { this.parcaYer.set(2.6, 0.7, 1.3); this.yuvayaDon(); } else this.cevirHedef(this.g.esya.durus, 0.28);
    this.bakisKur(this.bakis);
  }

  private pasRengi(): THREE.Color {
    const k = this.istek?.kir, c = new THREE.Color();
    return k ? c.setHSL(KIR_TON[k][0], KIR_TON[k][1], KIR_TON[k][2] * 0.9) : c.setHSL(0.055, 0.6, 0.17);
  }
  /** Kazıma bitti: biriken pas leğeni doldurdu, oyuncu dokunup boşaltır. */
  private legenDoldu(): void {
    this.legen = 'dolu';
    this.dukkan.pasAyarla(1);
    this.arayuz.metreGoster(null);
    this.esyaKoy(TEZGAH_YER);
    this.cevirHedef(this.g.esya.durus, 0.28);
    this.sonra(0.5, () => { if (this.legen === 'dolu' && this.hal === 'tezgah') this.arayuz.notGoster(metin.legenDolu); });
  }
  private legenBosalt(): void {
    this.legen = 'dokuluyor';
    this.ogren('legen');
    this.arayuz.notGoster(null);
    this.arayuz.elGoster(null);
    this.ses.tuttu();
    titresim.vur();
    this.pullar.temizle();
    this.esyaKoy(TEZGAH_YER.clone().add(new THREE.Vector3(0, 0.75, -1.3)));
    this.sonra(0.75, () => { this.ses.dokul(); titresim.vur(); });
    this.sonra(this.dukkan.bosalt(), () => {
      if (this.legen !== 'dokuluyor' || this.hal !== 'tezgah') return;
      this.legen = 'yok';
      this.ses.tok();
      this.adimGoster();
    });
  }
  private legenKare(dt: number): void {
    if (this.legen === 'dolu') {
      this.ogretT += dt;
      if (this.ogretT < 1 || this.kip !== 'yok') return;
      const p = this.ekran(this.v2.set(0.35, 0.3, -0.5)), s = Math.sin(this.z * 4);
      this.arayuz.elGoster({ x: p.x, y: p.y + 7 * s }, s < 0);
      return;
    }
    const n = Math.floor(dt * 190 + Math.random());
    for (let i = 0; i < n; i++) {
      const p = this.dukkan.dokulen(this.v2);
      if (!p) return;
      const r = this.pasRengi().multiplyScalar(0.8 + Math.random() * 0.7);
      this.pullar.at(p.clone(), new THREE.Vector3((Math.random() - 0.5) * 0.7, -0.4 - Math.random(), 0.9 + Math.random() * 1.1), 0.02 + Math.random() * 0.05, 1.6, r);
      if (Math.random() < 0.06) this.toz.at(p, 0.6, 0.9, new THREE.Vector3(0, 0.2, 0.3), 0xc79a72);
    }
  }

  private adimBitti(): void {
    const is = this.k.is!, l = this.g.esya.islemler;
    if (this.islem && fircali(this.islem) && this.olculur) this.k.ritim = ritimOlc(this.k.ritim, this.isSure * (this.k.usta ? USTA_HIZ : 1));
    this.eldeki = null;
    this.birakti = false;
    this.kip = 'yok';
    this.sizinti = [];
    this.ses.bitti(is.adim);
    titresim.vur();
    is.adim++;
    is.veri = null;
    is.islem = l[is.adim];
    this.ogretT = 0;
    this.arayuz.elGoster(null);
    this.arayuz.notGoster(null);
    this.parla(8);
    const biten = l[is.adim - 1];
    if (biten === 'kazima' || !fircali(biten) || biten === 'boya') this.ogren(biten);
    this.adimKur(is.adim);
    if (is.adim < l.length) {
      if (biten === 'kazima') this.legenDoldu(); else this.adimGoster();
      if (biten === 'kabuk') {
        const { imza } = this.g.esya;
        this.arayuz.notGoster(metin.pz.cikan(esyaYazi(this.esyaId).ad), 3200);
        this.ogretT = -3.2;
        this.sonra(0.5, () => this.ses.imza(imza));
      }
    } else {
      this.arayuz.metreGoster(null);
      this.arayuz.geriGoster(false);
      this.yakinlik = 1;
      this.bakisKur(this.bakis);
      this.esyaKoy(TEZGAH_YER);
      this.bitisT = 0;
      this.cevirHedef(this.g.esya.durus + Math.PI * 2, 0.3, 0.55);
      this.sonra(0.15, () => this.ses.tamam());
      const imza = this.g.esya.imza;
      this.sonra(1.0, () => this.ses.imza(imza));
      this.sonra(2.1, () => this.karsilastir());
    }
    this.kaydet(this.k);
  }

  private karsilastir(): void {
    this.hal = 'karsi';
    this.bitisT = -1;
    this.dukkan.suAyarla(0, 1);
    this.dukkan.pasAyarla(0);
    this.pullar.temizle();
    this.bakisKur(BAKIS.karsi);
    this.esyaKoy(TEZGAH_YER);
    this.cevirHedef(this.g.esya.durus, 0.3);
    this.arayuz.karsilastir(true);
    this.arayuz.geriGoster(false);
    if (pazarMi(this.esyaId)) {
      this.arayuz.dugmeler({ yazi: metin.pz.satHikmet, ikinci: true, is: () => { this.raftan = false; this.teslim(); } }, { yazi: metin.rafa, is: () => { this.arayuz.karsilastir(false); this.rafaKoy(); } });
    } else this.arayuz.dugmeler({ yazi: metin.teslim, is: () => this.teslim() });
  }

  private teslim(): void {
    this.hal = 'teslim';
    this.arayuz.karsilastir(false);
    this.arayuz.dugmeler();
    this.bakisKur(BAKIS.dukkan);
    this.esyaKoy(legende(this.g.esya));
    this.cevirHedef(this.g.esya.durus, 0.12);
    this.emu.ol(this.kim);
    this.emu.gel();
  }

  private tesekkur(): void {
    if (pazarMi(this.esyaId)) { this.hikmeteSat(); return; }
    this.hal = 'bos';
    if (this.k.is && !this.k.is.odendi) { this.ucretAl(); return; }
    this.ugurla();
  }

  /** Müşterinin o anki sözü; pazarlıkta ağzı bir kez oynar. */
  private konus(kim: Musteri, l: string[]): void {
    this.emu.soyle(1.3);
    this.ses.emu(this.emu.ses);
    this.arayuz.soyle(metin.musteri[kim], l);
  }
  /**
   * Fiyatı oyuncu söyler. Makulse el sıkışılır, fazlaysa karşı teklif gelir; en geç üçüncü sözde son fiyat söylenir.
   * `kal` varsa satıştan vazgeçilebilir. Kötü sonucu yoktur.
   */
  private fiyatSor(kim: Musteri, enCokVerir: number, tohum: number, sor: string[], bitti: (n: number, soz: string) => void, kal?: () => void): void {
    const h = metin.ucret[kim], { enAz, enCok, ilk } = aralik(enCokVerir, tohum), vazgec = kal ? [{ yazi: metin.pz.rafta, ikinci: true, is: kal }] : [];
    let son = ilk, kacinci = 0;
    const sec = () => {
      this.arayuz.fiyat({ enAz, enCok, deger: son, yazi: metin.pz.para, degisti: (n) => { son = n; } });
      this.arayuz.dugmeler(...vazgec, { yazi: metin.buFiyat, is: soyle });
    };
    const soyle = () => {
      const c = cevap(enCokVerir, son, kacinci++);
      this.arayuz.fiyat(null);
      if (c.tur === 'kabul' || c.tur === 'ucuz') { bitti(c.fiyat, c.tur === 'kabul' ? h.kabul : h.ucuz(c.fiyat)); return; }
      this.konus(kim, [h[c.tur](c.fiyat)]);
      this.arayuz.dugmeler(...vazgec, ...(kacinci <= SON_SOZ ? [{ yazi: metin.tekrarSoyle, ikinci: true, is: sec }] : []), { yazi: metin.anlas(c.fiyat), is: () => bitti(c.fiyat, h.kabul) });
    };
    this.konus(kim, sor);
    this.arayuz.paraGoster(metin.pz.para(this.k.pazar.para));
    sec();
  }
  private ucretAl(): void {
    const { kim, k } = this, tohum = this.g.kir.tohum;
    this.fiyatSor(kim, tamirUcreti(this.g.esya.islemler.length, tohum), tohum, [metin.ucret[kim].sor], (n, soz) => {
      k.pazar.para += n;
      k.is!.odendi = true;
      this.kaydet(k);
      this.ses.imza('kasa');
      titresim.vur();
      this.arayuz.dugmeler();
      this.arayuz.paraGoster(metin.pz.para(k.pazar.para));
      this.konus(kim, [soz]);
      this.arayuz.notGoster(metin.pz.kazandin(n), 1900);
      this.sonra(2, () => { this.arayuz.paraGoster(null); this.ugurla(); });
    });
  }
  /** Müşteri eşyayı bırakır: son sözü, sonra raf. */
  private ugurla(): void {
    this.emu.soyle(1.9);
    this.ses.emu(this.emu.ses);
    this.arayuz.soyle(...this.soz('teslim'));
    this.arayuz.dugmeler({ yazi: metin.rafa, is: () => this.rafaKoy() });
  }

  private rafaKoy(): void {
    this.arayuz.soyle('', null);
    this.arayuz.dugmeler();
    this.emu.git();
    const id = this.esyaId, boy = rafBoy(esyaBul(id));
    if (pazarMi(id)) pazarRafa(this.k, id, this.g.kir.tohum, this.bugun); else rafaKoy(this.k, id, this.g.kir.tohum, this.bugun, this.istek ?? undefined);
    if (this.istek?.renk) this.raftanSil(id);
    koliBaslat(this.k, ICERIK, this.k.usta, this.bugun);
    this.kaydet(this.k);
    this.isBitti = true;
    const sira = this.rafL.findIndex((b) => b.esya === id);
    this.sayfa = Math.floor(sira / RAF_SAYFA);
    this.rafDiz();
    this.rafAg.get(id)!.visible = false;
    const y = this.rafKonum(sira, id);
    this.hal = 'rafaGit';
    this.bakisKur(BAKIS.raf);
    this.sonra(0.45, () => this.esyaKoy(y.clone().add(new THREE.Vector3(0, 0.25, 0.5)), false, boy));
    this.sonra(1.35, () => this.esyaKoy(y, false, boy));
    this.sonra(1.75, () => {
      this.ses.tok();
      titresim.vur();
      this.tozKalk(new THREE.Vector3(y.x, y.y - 0.35, y.z + 0.3), 6, 0.5);
      this.rafAg.get(id)!.visible = true;
      this.g.grup.visible = false;
      const o = yeniOdul(tamirSayisi(this.k));
      if (o) this.sonra(0.7, () => this.odulGeldi(o)); else this.rafaBak();
    });
  }

  /** Dükkâna yeni bir şey yerleşir: kamera ona yaklaşır, kartı okunur, ana sayfaya dönülür. */
  private odulGeldi(id: OdulId): void {
    this.hal = 'odul';
    const { yer, bak, en } = ODUL_YER[id], n = tamirSayisi(this.k), m = metin.odul[id];
    this.bakisKur({ hedef: [yer[0], yer[1] + bak - en * 0.24, yer[2]], egim: 0.12, en, boy: en * 1.7 });
    this.sonra(0.75, () => {
      this.oduller.gelsin(id);
      this.ses.tok();
      this.ses.tamam();
      titresim.vur();
      this.tozKalk(new THREE.Vector3(yer[0], yer[1] + bak, yer[2] + 0.3), 7, 0.5);
    });
    this.sonra(1.2, () => {
      this.arayuz.kartGoster({ ad: m[0], hikaye: m[1], alt: RUTBE.includes(n) ? metin.yeniRutbe(metin.rutbeler[rutbe(n)]) : metin.odulGeldi });
      this.arayuz.dugmeler({ yazi: metin.tamamD, is: () => this.bosDukkan() });
    });
  }

  private rafaBak(): void {
    if (this.hal === 'gelis' || this.hal === 'dert') return;
    this.hal = 'raf';
    if (this.rafL.length) this.arayuz.notGoster(metin.rafIpucu, 2600); else this.arayuz.notGoster(metin.rafBos);
    this.sayfaDugme();
    this.arayuz.kartGoster(null);
    this.arayuz.karsilastir(false);
    this.arayuz.geriGoster(true);
    this.bakisKur(BAKIS.raf);
  }

  private sayfaDugme(): void {
    const son = Math.floor(Math.max(0, this.rafL.length - 1) / RAF_SAYFA), l: { yazi: string; ikinci?: boolean; is: () => void }[] = [];
    if (this.sayfa > 0) l.push({ yazi: metin.onceki, ikinci: true, is: () => this.sayfaCevir(-1) });
    if (this.sayfa < son) l.push({ yazi: metin.sonrakiRaf, ikinci: true, is: () => this.sayfaCevir(1) });
    this.arayuz.dugmeler(...l, { yazi: this.ileriYazi(), is: () => this.ileri() });
  }
  private sayfaCevir(y: number): void {
    const n = this.sayfa + y;
    if (this.hal !== 'raf' || n < 0 || n > Math.floor((this.rafL.length - 1) / RAF_SAYFA)) return;
    this.sayfa = n;
    this.ses.hisirti();
    this.rafDiz();
    this.sayfaDugme();
  }

  private detay(id: string): void {
    const b = this.rafL.find((x) => x.esya === id)!, m = esyaYazi(id), boy = rafBoy(esyaBul(id)), q = kimlikOku(id);
    if (this.k.is) this.isKalkti = true;
    this.hal = 'detay';
    this.ses.tak();
    titresim.vur();
    if (this.esyaId !== id || this.islem || this.istek) this.esyaKur(id, b.tohum, 99, null);
    this.arayuz.dugmeler(...(q ? [{ yazi: metin.pz.satHikmet, ikinci: true, is: () => this.raftanSat() }] : []), { yazi: this.ileriYazi(), is: () => this.ileri() });
    this.sonra(0.7, () => { if (this.hal === 'detay' && this.esyaId === id) this.ses.imza(esyaBul(id).imza); });
    const a = this.rafAg.get(id)!;
    a.visible = false;
    this.esyaKoy(a.position, true, boy);
    this.esyaKoy(DETAY_YER);
    this.yaw = this.g.esya.durus;
    this.pitch = 0;
    this.cevirHedef(this.g.esya.durus, 0.28);
    this.bakisKur(BAKIS.detay);
    this.arayuz.notGoster(null);
    this.arayuz.karsilastir(true, true);
    const t = b.tarih ? new Date(`${b.tarih}T12:00`).toLocaleDateString(metin.dilKodu, { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    this.arayuz.kartGoster({ ad: m.ad, hikaye: m.hikaye, alt: (q ? [q.nadir ? metin.pz.nadir : metin.pz.pazardan, q.nadir ? '' : q.metal ? metin.pz.metal[q.metal] : metin.renk[q.renk], t] : [metin.musteri[MUSTERI[id]], b.renk && metin.renk[b.renk], t, metin.kacKez(b.kac)]).filter(Boolean).join('  ·  ') });
  }

  private geriDon(): void {
    this.arayuz.notGoster(null);
    this.arayuz.elGoster(null);
    if (this.hal === 'detay') {
      const a = this.rafAg.get(this.esyaId)!;
      this.arayuz.kartGoster(null);
      this.arayuz.karsilastir(false);
      this.esyaKoy(a.position, false, rafBoy(this.g.esya));
      this.cevirHedef(this.g.esya.durus, 0);
      this.hal = 'bos';
      this.bakisKur(BAKIS.raf);
      this.sonra(0.5, () => { a.visible = true; this.g.grup.visible = false; this.ses.tok(); this.rafaBak(); });
    } else if (this.hal === 'raf') this.bosDukkan();
    else if (this.hal === 'sus') { this.susBirak(); this.sayfalar.susler(); }
    else if (this.hal === 'pazar') this.pazardanCik(() => this.bosDukkan());
    else if (this.hal === 'dert') {
      this.arayuz.soyle('', null);
      this.emu.git();
      this.esyaKoy(new THREE.Vector3(7, 1.6, -1.3));
      this.bosDukkan();
    }
    else if (this.hal === 'tezgah') {
      this.yarimiSakla();
      this.eldeki = null;
      this.birakti = false;
      this.kip = 'yok';
      this.hal = 'dukkan';
      this.arayuz.geriGoster(false);
      this.arayuz.metreGoster(null);
      this.dukkan.suAyarla(0, 1);
      this.dukkan.pasAyarla(0);
      this.legen = 'yok';
      this.bakisKur(BAKIS.dukkan);
      this.g.hayalet(-1, 0);
      if (this.islem === 'takma') this.g.parcaAg.forEach((p, i) => { p.visible = this.takma.tamam[i]; });
      this.esyaKoy(legende(this.g.esya));
      this.cevirHedef(this.g.esya.durus, 0.12);
      this.evAc();
    }
  }

  private yarimiSakla(): void {
    const is = this.k.is;
    if (!is || this.hal !== 'tezgah' || is.adim >= this.g.esya.islemler.length || this.oran === 0) return;
    is.islem = this.islem!;
    is.veri = this.islem === 'kabuk' ? elisiYaz(this.kirma.pay) : this.islem === 'vida' ? elisiYaz(this.vidalama.tur) : this.islem === 'takma' ? elisiYaz(this.takma.tamam) : this.islem === 'sokme' ? elisiYaz(this.sokme.pay) : this.islem === 'cekic' ? elisiYaz(this.cekic.pay) : b64Yaz(this.g.kir.sakla());
    this.kayitT = 0;
    this.kaydet(this.k);
  }

  // --- Raf ----------------------------------------------------------------

  private rafKonum(sira: number, id: string): THREE.Vector3 {
    const p = rafYeri(sira % RAF_SAYFA), e = esyaBul(id);
    p.y += (e.merkez[1] - e.alt) * rafBoy(e);
    p.x += 0.02;
    return p;
  }

  /** Görünen sayfanın eşyalarını kurar, ötekileri bellekten atar. */
  private raftanSil(id: string): void {
    const a = this.rafAg.get(id);
    if (!a) return;
    a.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
    a.removeFromParent();
    this.rafAg.delete(id);
  }

  private rafDiz(): void {
    const hepsi = this.rafL, l = hepsi.slice(this.sayfa * RAF_SAYFA, (this.sayfa + 1) * RAF_SAYFA).map((b) => b.esya);
    for (const id of [...this.rafAg.keys()]) if (!l.includes(id)) this.raftanSil(id);
    this.dukkan.rafDolu(l.length);
    l.forEach((id, i) => {
      const v = this.rafAg.get(id);
      if (v) { v.position.copy(this.rafKonum(i, id)); return; }
      const renk = hepsi.find((b) => b.esya === id)!.renk, e = boyali(esyaBul(id), renk ? RENK[renk] : null), a = new THREE.Mesh(esyaGeometrisi(e, null, 0.42, false), rafMalzemesi(resimDokusu(e)));
      for (const c of e.camlar) a.add(new THREE.Mesh(esyaGeometrisi({ ...e, yamalar: [c.yama] }, null, 0.6, true), rafCami(c.renk)));
      a.scale.setScalar(rafBoy(e));
      a.rotation.y = e.durus;
      a.castShadow = true;
      a.userData.id = id;
      a.position.copy(this.rafKonum(i, id));
      this.rafAg.set(id, a);
      this.sahne.add(a);
    });
  }

  // --- Kamera ve duruş ----------------------------------------------------

  private boyutla(): void {
    const w = innerWidth, h = innerHeight;
    this.r.setSize(w, h, false);
    this.kamera.aspect = w / h;
    this.kamera.updateProjectionMatrix();
    this.bakisKur(this.bakis, true);
  }

  private bakisKur(b: Bakis, hemen = false): void {
    if (this.bakis !== b) this.yakinlik = 1;
    this.bakis = b;
    const t = Math.tan((this.kamera.fov * Math.PI) / 360);
    const d = Math.max(b.en / (2 * t * this.kamera.aspect), b.boy / (2 * t)) / this.yakinlik;
    this.bakH.hedef.set(...b.hedef);
    // Kısa ekranda alttaki düğme leğeni örtmesin.
    if (b === BAKIS.dukkan) this.bakH.hedef.y -= 0.35 * THREE.MathUtils.smoothstep(this.kamera.aspect, 0.48, 0.56);
    this.bakH.yer.set(0, Math.sin(b.egim) * d, Math.cos(b.egim) * d).add(this.bakH.hedef);
    if (hemen) { this.bakS.hedef.copy(this.bakH.hedef); this.bakS.yer.copy(this.bakH.yer); }
  }

  /** Verilen yön kameraya baksın; `yan` kadar da sağa dönük dursun ki alet görünsün. */
  private yuzeCevir(n: V3, yan: number, yukari: number, enCok = 1.35): void {
    const h = Math.hypot(n[0], n[2]);
    const y = (h < 0.15 ? this.g.esya.durus : -Math.atan2(n[0], n[2])) + yan;
    this.cevirHedef(y, THREE.MathUtils.clamp(Math.atan2(n[1], h) - 0.2 - yukari, -1.15, enCok));
  }
  /** Eşyayı, `p` noktası ekranın ortasına yaklaşacak biçimde kaydırır. */
  private ortala(p: V3, oran: number): void {
    const v = this.g.yerel(p).clone().applyEuler(new THREE.Euler(this.donus!.p1, this.donus!.y1, 0));
    this.esyaKoy(TEZGAH_YER.clone().sub(v.multiplyScalar(oran)));
  }
  private vidayaDon(): void {
    const v = this.g.vidaYeri[this.vidalama.sira];
    if (!v) return;
    this.yuzeCevir(v.yon, 0.16, 0.24);
    this.yakinlik = 1.45;
    // Vida ile tornavidanın sapı birlikte ortada dursun.
    this.ortala(v.yer, 1);
    const n = new THREE.Vector3(...v.yon).applyEuler(new THREE.Euler(this.donus!.p1, this.donus!.y1, 0));
    this.esyaHedef.x -= n.x * 0.62;
    this.esyaHedef.y -= n.y * 0.42;
    this.bakisKur(this.bakis);
  }
  /** Sıradaki etiket ya da göçük; `yakin` verilirse önce göze bakanlar. */
  private yerler(): { l: Yer[]; pay: number[] } {
    return this.islem === 'kabuk' ? { l: this.kabukYer, pay: this.kirma.pay } : this.islem === 'sokme' ? { l: this.g.etiket.map((e) => e.yer), pay: this.sokme.pay } : { l: this.g.gocukler, pay: this.cekic.pay };
  }
  private yereDon(): void {
    const { l, pay } = this.yerler();
    let en = -9, s = -1;
    // Eşya en az dönerek görünen ilk yere gider.
    l.forEach((y, i) => { if (pay[i] < 1) { const q = this.dunyaYon(y.n).z; if (q > en) { en = q; s = i; } } });
    if (s < 0 || en > 0.72) return;
    this.yuzeCevir(l[s].n, 0.2, 0.05);
  }
  /** Parmağa en yakın, göze bakan ve bitmemiş yer. */
  private yerSec(x: number, y: number, esik: number): number {
    const { l, pay } = this.yerler();
    let en = esik, s = -1;
    l.forEach((a, i) => {
      if (pay[i] >= 1 || this.dunyaYon(a.n).z < 0.1) return;
      const p = this.ekran(this.dunyaNokta(a.yer)), d = Math.hypot(p.x - x, p.y - y);
      if (d < en) { en = d; s = i; }
    });
    return s;
  }
  /** Görünürde iş kalmadıysa ve parmak boştaysa sıradaki yere döner; oyuncunun çevirdiği açıya daha uzun dokunmaz. */
  private yerBekle(dt: number): void {
    const o = this.bosta;
    this.bosta = this.kip === 'yok' ? o + dt : this.kip === 'is' ? 0 : 1;
    const an = (t: number) => o <= t && this.bosta > t;
    if (this.kip === 'yok' && !this.donus && !this.birakti && (an(0.35) || an(2.5)) && this.yerSec(innerWidth / 2, innerHeight / 2, 9e9) < 0) this.yereDon();
  }
  private yuvayaDon(): void {
    const p = this.g.esya.parcalar[this.takma.sira];
    if (!p) return;
    this.yuzeCevir(p.yon, 0.3, 0.05, 0.55);
    this.ortala(p.merkez, 0.12);
    this.esyaHedef.y += 0.22;
  }

  private cevirHedef(y: number, p: number, hiz = 1): void {
    // En kısa yoldan dön (tam tur istenmedikçe).
    let f = y - this.yaw;
    if (hiz === 1) f = Math.atan2(Math.sin(f), Math.cos(f));
    this.yawHiz = this.pitchHiz = 0;
    this.donus = { y0: this.yaw, p0: this.pitch, y1: this.yaw + f, p1: p, t: 0 };
    this.donusHiz = hiz;
  }
  private donusHiz = 1;

  private readonly goz = new THREE.Vector3();
  /** Eşyadan göze yön, eşya uzayında, verilen duruş için. */
  private bakYon(yaw: number, pitch: number): V3 {
    const v = this.goz.copy(this.bakH.yer).sub(TEZGAH_YER).normalize();
    v.applyAxisAngle(X, -pitch).applyAxisAngle(Y, -yaw);
    return [v.x, v.y, v.z];
  }

  private bosuna = false;
  private emekT = 0;
  private emekO = 0;
  /** Üç saniyelik emekte iş ilerlemediyse bu yüzde yapılacak kalmamıştır. */
  private emekOlc(dt: number, o: number): void {
    this.emekT += dt;
    if (this.emekT < 3 && o >= this.emekO) return;
    this.bosuna = this.emekT >= 3 && o - this.emekO < 0.035;
    if (this.bosuna) this.g.kir.bosEmek();
    this.emekT = 0;
    this.emekO = o;
  }
  /** Görünen yüz bittiyse eşya kendiliğinden en kirli yüzünü döner. */
  private kirliYuzuBul(): void {
    const k = this.g.kir, s = k.gorunen(this.bakYon(this.yaw, this.pitch));
    // Kalan yer başka bir parçanın ardındaysa görünür sayılır ama fırça değmez; çalıştıkça ilerlemiyorsa buradan ayrılınır.
    const bosuna = this.bosuna, acele = k.oran > IPUCU;
    this.bosuna = false;
    if (!acele && !bosuna && s.kalan / (s.tum || 1) > 0.14) return;
    let en = 0, y = 0, p = 0;
    for (let i = 0; i < 16; i++) for (const q of [-0.75, 0.25, 0.95]) {
      const a = this.yaw + (i / 16) * Math.PI * 2, g = k.gorunen(this.bakYon(a, q));
      const uz = Math.abs(Math.atan2(Math.sin(a - this.yaw), Math.cos(a - this.yaw)));
      if (bosuna && uz < 0.7 && Math.abs(q - this.pitch) < 0.5) continue;
      const puan = g.kalan * (1 - 0.06 * uz) * (q === 0.25 ? 1.12 : 1);
      if (puan > en) { en = puan; y = a; p = q; }
    }
    if (en < 0.002 || (acele && !bosuna && s.kalan * 1.5 > en)) return;
    this.cevirHedef(y, p);
    this.ses.hisirti();
  }

  // --- Girdi --------------------------------------------------------------

  private readonly isin = new THREE.Raycaster();
  private isinKur(x: number, y: number): THREE.Raycaster {
    this.isin.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.kamera);
    return this.isin;
  }

  /** Parmak ucu işi kapatmasın diye temas noktası dokunuşun biraz üstündedir. */
  private get pay(): number { return this.imlec.dokunma ? 24 : 0; }

  private vur(x: number, y: number): THREE.Intersection | null {
    const i = this.isinKur(x, y);
    return (this.islem === 'kabuk' && this.kabuk && i.intersectObjects(this.kabuk.duran, false)[0]) || (i.intersectObject(this.g.vekil, false)[0] ?? null);
  }

  private bas(e: PointerEvent): void {
    this.tuval.setPointerCapture(e.pointerId);
    this.parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.imlec.dokunma = e.pointerType !== 'mouse';
    this.basX = e.clientX;
    this.basY = e.clientY;
    if (this.parmak.size === 2) { this.kip = 'cevir'; this.sonVurus = null; return; }
    if (this.parmak.size > 2) return;
    Object.assign(this.imlec, { x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY });
    this.kip = 'yok';
    if (this.hal === 'tezgah' && this.legen !== 'yok') { if (this.legen === 'dolu') this.legenBosalt(); return; }
    if (this.secmeli) { if (!this.aletSec(e.clientX, e.clientY)) this.kip = 'cevir'; return; }
    if (this.hal === 'tezgah' && this.bitisT < 0 && this.birakti) this.kip = 'cevir';
    else if (this.hal === 'tezgah' && this.bitisT < 0) {
      const v = this.vur(e.clientX, e.clientY - this.pay) ?? this.vur(e.clientX, e.clientY), is = this.islem!;
      if (this.isTutar(e.clientX, e.clientY, !!v)) {
        if (elle(is)) { this.ses.tuttu(); titresim.tik(); }
        if (is === 'sokme') this.tutulan = this.yerSec(e.clientX, e.clientY, 120);
        if ((is === 'cekic' || is === 'kabuk') && this.vurT > 0.12) this.vur0();
        this.kip = 'is';
        this.donus = null;
        this.yawHiz = this.pitchHiz = 0;
        this.sonVurus = null;
        return;
      }
      if (!this.aletSec(e.clientX, e.clientY)) this.kip = 'cevir';
    } else if (this.hal === 'karsi' || this.hal === 'detay') this.kip = 'cevir';
  }

  /** Panodaki alete dokunuldu mu? Doğruysa ele gelir, yanlışsa sallanır ve neden olmadığını söyler. */
  private aletSec(x: number, y: number): boolean {
    const l = Object.values(this.aletler), h = this.isinKur(x, y).intersectObjects(l.map((a) => a.hedef), false)[0];
    if (!h) return false;
    const a = l.find((q) => q.hedef === h.object)!;
    if (a.islem === this.eldeki) return true;
    if (a.islem === this.arac) { this.aletAl(a.islem); return true; }
    a.uyar();
    this.ses.tak();
    titresim.vur();
    this.yanlis++;
    this.arayuz.elGoster(null);
    this.arayuz.notGoster(this.arac ? metin.yanlis[a.islem] : metin.elIsi, 2400);
    return true;
  }

  /** Dokunuş işe mi yarıyor, yoksa eşyayı mı çeviriyor? */
  private isTutar(x: number, y: number, vurdu: boolean): boolean {
    if (this.islem === 'takma') {
      const p = this.takma.sira < 0 ? null : this.ekran(this.parcaYer);
      return !!p && Math.hypot(p.x - x, p.y - y) < 105;
    }
    if (this.islem === 'sokme') return this.yerSec(x, y, 120) >= 0;
    if (this.islem === 'kabuk') return this.kirma.sira >= 0 && (vurdu || this.yerSec(x, y, 90) >= 0);
    if (this.islem === 'cekic') return this.cekic.sira >= 0 && (vurdu || this.yerSec(x, y, 90) >= 0);
    if (this.islem === 'vida') {
      const v = this.g.vidaYeri[this.vidalama.sira], p = v && this.ekran(this.dunyaNokta(v.yer));
      return !!p && (vurdu || Math.hypot(p.x - x, p.y - y) < 150);
    }
    // Alet eldeyken kenarı kıl payı kaçıran parmak eşyayı çevirmesin.
    const kenar = () => this.eldeki !== null && [0, 1, 2, 3, 4, 5, 6, 7].some((i) => this.vur(x + 42 * Math.cos(i * Math.PI / 4), y - this.pay + 42 * Math.sin(i * Math.PI / 4)));
    return !this.g.kir.tamamlaniyor && (vurdu || kenar());
  }

  private gez(e: PointerEvent): void {
    const p = this.parmak.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (this.kip === 'cevir') {
      const n = this.parmak.size;
      if (n >= 2) {
        const o = [...this.parmak.entries()].find(([i]) => i !== e.pointerId)![1];
        const once = Math.hypot(p.x - o.x, p.y - o.y), sonra = Math.hypot(e.clientX - o.x, e.clientY - o.y);
        if (once > 20) {
          this.yakinlik = THREE.MathUtils.clamp(this.yakinlik * (sonra / once), 1, 1.8);
          this.bakisKur(this.bakis);
        }
      }
      this.donus = null;
      const h = 0.0105 / Math.min(2, n);
      this.yaw += dx * h;
      this.pitch = THREE.MathUtils.clamp(this.pitch + dy * h * 0.85, -1.15, 1.35);
      this.yawHiz = this.yawHiz * 0.5 + dx * h * 30;
      this.pitchHiz = this.pitchHiz * 0.5 + dy * h * 22;
      if (Math.hypot(e.clientX - this.basX, e.clientY - this.basY) > 40) this.cevirdi = true;
    }
    p.x = e.clientX;
    p.y = e.clientY;
    if (this.parmak.size === 1) { this.imlec.x = p.x; this.imlec.y = p.y; }
  }

  private birak(e: PointerEvent): void {
    if (!this.parmak.delete(e.pointerId)) return;
    const dokunus = Math.hypot(e.clientX - this.basX, e.clientY - this.basY) < 12;
    if (this.parmak.size) return;
    if (this.kip === 'is' && this.islem === 'takma') this.parcaBirak(120);
    this.tutulan = -1;
    if (this.kip === 'is') { this.bosta = 0; if (this.kayitT > 2) this.yarimiSakla(); }
    // Oyuncunun seçtiği açı hemen bozulmasın; kendiliğinden dönüş yeniden çalışınca başlar.
    if (this.kip === 'cevir') this.bosta = 1;
    this.kip = 'yok';
    this.sonVurus = null;
    if (!dokunus) {
      const dx = e.clientX - this.basX;
      if (this.hal === 'raf' && Math.abs(dx) > 50) this.sayfaCevir(dx < 0 ? 1 : -1);
      return;
    }
    const i = this.isinKur(e.clientX, e.clientY);
    // Aletsiz eşyaya dokunuldu.
    if (this.secmeli && this.vur(e.clientX, e.clientY)) { this.secT = Math.max(this.secT, IPUCU_SURE - 1.5); this.arayuz.notGoster(metin.aletSec, 2400); }
    if (this.hal === 'dukkan') {
      if (i.intersectObject(this.dukkan.zilHedef)[0]) this.zil();
      else if (i.intersectObject(this.dukkan.rafHedef)[0]) { this.ses.tak(); this.rafaBak(); }
    } else if (this.hal === 'raf') {
      const h = i.intersectObjects([...this.rafAg.values()].filter((a) => a.visible), false)[0];
      if (h) this.detay(h.object.userData.id as string);
    } else if (this.hal === 'pazar') {
      const h = i.intersectObjects(this.pazar.hedefler, false)[0];
      if (h) this.topakSec(h.object.userData.topak as number);
    }
  }

  private aletAl(i: AletIslem): void {
    this.eldeki = i;
    this.aletler[i].kopuklu(true);
    this.ses.tak();
    titresim.vur();
    this.bosta = 0;
    this.arayuz.notGoster(null);
    this.arayuz.elGoster(null);
    this.arayuz.metreGoster(this.metreAdi());
    this.ogretT = 0;
    this.ogren('alet');
    if (i === 'vida' && this.islem === 'vida') this.vidayaDon();
  }

  /** Sağ alttaki yuva: aleti bırakır ya da geri alır. */
  private yuvaBas(): void {
    if (this.hal !== 'tezgah' || !this.yuvaAcik) return;
    this.ses.tak();
    titresim.vur();
    this.birakti = !this.birakti;
    this.arayuz.elGoster(null);
    this.arayuz.notGoster(null);
    this.ogretT = 0.4;
    this.kip = 'yok';
    this.sonVurus = null;
    // Alet geri alınınca eşya oyuncunun bıraktığı açıda kalır.
    this.bosta = 1;
    if (this.islem !== 'vida') return;
    if (!this.birakti) { this.vidayaDon(); return; }
    this.yakinlik = 1;
    this.esyaKoy(TEZGAH_YER);
    this.bakisKur(this.bakis);
  }
  private get yuvaAcik(): boolean {
    return this.hal === 'tezgah' && !!this.eldeki && !!this.islem && this.bitisT < 0 && !this.g.kir.tamamlaniyor && (this.islem !== 'vida' || this.vidalama.sira >= 0) && (this.islem !== 'cekic' || this.cekic.sira >= 0) && (this.islem !== 'kabuk' || this.kirma.sira >= 0);
  }

  private ogren(s: string): void {
    if (this.k.ogrenildi.includes(s)) return;
    this.k.ogrenildi.push(s);
    this.arayuz.elGoster(null);
    this.arayuz.notGoster(null);
    this.ogretT = 0;
    this.kaydet(this.k);
  }

  // --- Tezgâhta iş --------------------------------------------------------

  private readonly renk1 = new THREE.Color();
  private readonly v1 = new THREE.Vector3();
  private readonly v2 = new THREE.Vector3();

  private esyaNokta(d: THREE.Vector3): V3 {
    const l = this.g.grup.worldToLocal(this.v1.copy(d)), m = this.g.esya.merkez;
    return [l.x + m[0], l.y + m[1], l.z + m[2]];
  }
  private dunyaNokta(p: V3): THREE.Vector3 { return this.g.grup.localToWorld(this.g.yerel(p)); }
  private dunyaYon(n: V3): THREE.Vector3 { return new THREE.Vector3(...n).applyQuaternion(this.g.grup.quaternion); }

  private calis(dt: number): void {
    const k = this.g.kir, i = this.imlec, usta = (this.k.usta ? 1.2 : 1) * ritimPayi(this.k.ritim), f = FIRCA[k.islem];
    const dx = i.x - i.ox, dy = i.y - i.oy, yol = Math.hypot(dx, dy);
    const adet = Math.min(28, Math.max(1, Math.ceil(yol / 9)));
    let toplam = 0, sayi = 0, w = 0;
    this.vurdu = false;
    const yon = this.v2.set(dx, -dy, 0).divideScalar(yol || 1).clone();
    for (let a = 1; a <= adet; a++) {
      const v = this.vur(i.ox + (dx * a) / adet, i.oy + (dy * a) / adet - this.pay);
      if (!v) { this.sonVurus = null; continue; }
      const p = this.esyaNokta(v.point), t = k.yuzey.enYakin(p, null, 0.12);
      if (t < 0) continue;
      const n: V3 = [k.yuzey.yon[t * 3], k.yuzey.yon[t * 3 + 1], k.yuzey.yon[t * 3 + 2]];
      const m = this.sonVurus ? Math.min(0.5, this.sonVurus.distanceTo(v.point)) : 0;
      (this.sonVurus ??= new THREE.Vector3()).copy(v.point);
      this.temas.copy(v.point);
      this.temasN.copy(this.dunyaYon(n));
      this.vurdu = true;
      this.sert = sertlik(k.yuzey.yamalar[k.yuzey.yamaNo[t]].malzeme);
      w += m;
      if (k.islem === 'boya') { const q = k.yuzey.yamalar[k.yuzey.yamaNo[t]].malzeme; if (q.boya) this.aletler.boya.boyaRengi(this.renk1.setRGB(...q.renk)); }
      const guc = m * f.yol + (dt * f.sure) / adet;
      if (guc > 0) {
        // Sona doğru fırça sezdirmeden genişler; kimse son lekeyi aramasın.
        const son = THREE.MathUtils.smoothstep(k.oran, 0.8, 0.93);
        toplam += k.damga(p, n, f.r * usta * (1 + son * 0.6), guc * usta * (1 + son), (q) => this.pulKop(q, yon));
        sayi++;
      }
      if (k.islem === 'kopuk' && m > 0.02 && Math.random() < 0.12) this.kopukSic(v.point, this.temasN);
    }
    i.ox = i.x;
    i.oy = i.y;
    this.isOran = sayi ? toplam / sayi : this.isOran * 0.9;
    const sular = k.islem === 'yikama';
    const h = this.vurdu ? (sular ? 0.8 : Math.min(1, w / Math.max(dt, 0.008) / 6)) : 0;
    this.hiz += (h - this.hiz) * Math.min(1, dt * 18);
    if (w > 0 && !sular) {
      // Eşya elin altında hafifçe esner.
      this.sarsHiz.addScaledVector(yon, Math.min(0.3, w) * (k.islem === 'kazima' ? 1.7 : 0.8));
      if (this.isOran > 0.1) titresim.tik(k.islem === 'kazima' ? 55 : 110);
    }
    if (sular && this.vurdu) this.suAk(dt);
    if (k.islem === 'parlatma' && w > 0.02 && this.isOran < 0.75 && Math.random() < dt * 5) {
      const s = this.temas.clone().addScaledVector(this.temasN, 0.05);
      s.x += (Math.random() - 0.5) * 0.4; s.y += (Math.random() - 0.5) * 0.4;
      this.isik.at(s, 0.35 + Math.random() * 0.3, 0.45);
    }
  }

  private pulKop(q: Kopan, yon: THREE.Vector3): void {
    const p = this.dunyaNokta(q.yer), n = this.dunyaYon(q.yon), boy = Math.min(1, q.boy / 13);
    const renk = new THREE.Color();
    const kir = this.istek?.kir, yesil = !kir && q.tur === 'bakir' && q.ton > 0.52;
    const at = (b: number, dag: number) => {
      const r = () => Math.random() - 0.5;
      if (kir) renk.setHSL(KIR_TON[kir][0], KIR_TON[kir][1], KIR_TON[kir][2] * (0.75 + Math.random() * 0.5));
      else if (yesil && Math.random() < 0.8) renk.setHSL(0.43, 0.32, 0.36 + Math.random() * 0.16);
      else if (q.tur === 'toz') renk.setHSL(0.075 + Math.random() * 0.015, 0.26, 0.2 + Math.random() * 0.16);
      else renk.setHSL(0.055 + Math.random() * 0.02, q.tur === 'demir' ? 0.72 : 0.6, 0.17 + Math.random() * 0.16);
      const h = n.clone().multiplyScalar(1.3 + Math.random() * 1.3).addScaledVector(yon, 0.6 + Math.random() * 1.6);
      h.z *= 0.3; h.x *= 0.7;
      h.x += r() * dag; h.y += 0.9 + r() * dag; h.z += r() * dag * 0.6 + 0.15;
      this.pullar.at(p.clone().addScaledVector(n, 0.04), h, b, 6, renk);
    };
    at(0.024 + boy * 0.036, 1);
    if (Math.random() < 0.75) at(0.012 + Math.random() * 0.012, 2.2);
    if (Math.random() < 0.4) at(0.008 + Math.random() * 0.01, 2.8);
    if (Math.random() < 0.2) this.toz.at(p.addScaledVector(n, 0.08), 0.35, 0.8, n.multiplyScalar(0.25), kir === 'tuz' ? 0xf0ece2 : kir === 'is' ? 0x5a5350 : yesil ? 0xa9bfa6 : 0xc79a72);
    if (this.z - this.citT > 0.022) { this.citT = this.z; this.ses.cit(boy); titresim.tik(38); }
  }

  private kopukSic(p: THREE.Vector3, n: THREE.Vector3): void {
    const h = n.clone().multiplyScalar(0.8 + Math.random());
    h.x += (Math.random() - 0.5) * 1.4; h.y += 0.8 + Math.random(); h.z += (Math.random() - 0.5);
    this.kopukler.at(p, h, 0.018 + Math.random() * 0.035, 2.2);
  }

  private suAk(dt: number): void {
    this.suT += dt * 150;
    const uc = this.aletler.yikama.g, bas = uc.position, x = new THREE.Vector3(), h = new THREE.Vector3(), d = new THREE.Vector3();
    while (this.suT > 1) {
      this.suT--;
      const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * 0.1;
      x.set(Math.cos(a) * r, 0, Math.sin(a) * r).applyQuaternion(uc.quaternion).add(bas);
      d.copy(this.temas);
      d.x += (Math.random() - 0.5) * 0.2; d.y += (Math.random() - 0.5) * 0.2;
      h.copy(d).sub(x);
      const sure = h.length() / 7.5;
      x.addScaledVector(h, Math.random() * 0.5);
      this.sular.at(x, h.divideScalar(sure), 0.013 + Math.random() * 0.006, sure * 0.55);
      if (Math.random() < 0.34) {
        h.copy(this.temasN).multiplyScalar(0.9 + Math.random() * 1.6);
        h.x += (Math.random() - 0.5) * 2.4; h.y += Math.random() * 1.5; h.z += (Math.random() - 0.5) * 1.6;
        this.damlalar.at(d, h, 0.011 + Math.random() * 0.016, 3);
      }
    }
    if (this.g.kir.kopuklu && this.isOran > 0.25 && Math.random() < dt * 14) this.kopukSic(this.temas, this.temasN);
    this.sizintiT -= dt;
    if (this.sizintiT <= 0 && this.sizinti.length < 40) {
      this.sizintiT = 0.055;
      const w = this.temas.clone();
      w.x += (Math.random() - 0.5) * 0.34;
      const p = this.esyaNokta(w), t = this.g.kir.yuzey.enYakin(p, null, 0.12);
      if (t >= 0) {
        const Y3 = this.g.kir.yuzey;
        this.sizinti.push({
          p: [Y3.yer[t * 3], Y3.yer[t * 3 + 1], Y3.yer[t * 3 + 2]], n: [Y3.yon[t * 3], Y3.yon[t * 3 + 1], Y3.yon[t * 3 + 2]],
          hiz: 0.7 + Math.random() * 0.9, omur: 2.4,
        });
      }
    }
  }

  /** Yüzeyden aşağı süzülen su izleri köpüğü yol yol açar. */
  private sizdir(dt: number): void {
    const k = this.g.kir, y = k.yuzey, m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    const a = new THREE.Vector3(0, -1, 0).applyQuaternion(this.g.grup.quaternion.clone().invert());
    this.sizinti = this.sizinti.filter((x) => {
      x.omur -= dt;
      const d = a.x * x.n[0] + a.y * x.n[1] + a.z * x.n[2];
      const t: V3 = [a.x - x.n[0] * d, a.y - x.n[1] * d, a.z - x.n[2] * d], l = Math.hypot(...t);
      let bitti = x.omur <= 0 || l < 0.2;
      if (!bitti) {
        const h = (x.hiz * dt * Math.min(1, l * 1.4)) / l;
        const p: V3 = [x.p[0] + t[0] * h, x.p[1] + t[1] * h, x.p[2] + t[2] * h], i = y.enYakin(p, x.n, 0.08);
        if (i < 0) bitti = true;
        else {
          x.p = [y.yer[i * 3], y.yer[i * 3 + 1], y.yer[i * 3 + 2]];
          x.n = [y.yon[i * 3], y.yon[i * 3 + 1], y.yon[i * 3 + 2]];
          k.damga(x.p, x.n, 0.065, dt * 7);
        }
      }
      if (bitti) this.damlalar.at(this.dunyaNokta(x.p), new THREE.Vector3(0, -0.2, 0), 0.024, 3);
      return !bitti;
    });
    for (let i = 0; i < 40; i++) {
      const x = this.sizinti[i];
      if (x) {
        const n = this.dunyaYon(x.n), p = this.dunyaNokta(x.p).addScaledVector(n, 0.012);
        m.compose(p, q, s.set(0.024, 0.042, 0.024));
      } else m.makeScale(0, 0, 0);
      this.sizintiAg.setMatrixAt(i, m);
    }
    this.sizintiAg.visible = this.sizinti.length > 0;
    this.sizintiAg.instanceMatrix.needsUpdate = true;
  }

  private parla(adet: number): void {
    const y = this.g.kir.yuzey, g = this.kamera.position;
    for (let i = 0, d = 0; i < adet && d < 400; d++) {
      const t = Math.floor(Math.random() * y.n) * 3;
      const p = this.dunyaNokta([y.yer[t], y.yer[t + 1], y.yer[t + 2]]), n = this.dunyaYon([y.yon[t], y.yon[t + 1], y.yon[t + 2]]);
      if (n.dot(this.v1.copy(g).sub(p).normalize()) < 0.4) continue;
      i++;
      this.sonra(Math.random() * 0.5, () => this.isik.at(p.addScaledVector(n, 0.06), 0.3 + Math.random() * 0.45, 0.5 + Math.random() * 0.35));
    }
  }

  private tozKalk(p: THREE.Vector3, adet: number, boy = 0.9): void {
    for (let i = 0; i < adet; i++) {
      const a = (i / adet) * 6.28;
      this.toz.at(p, boy, 0.9, new THREE.Vector3(Math.cos(a) * 0.9, 0.25, Math.sin(a) * 0.5), 0xe8c79c);
    }
  }

  // --- Öğretici -----------------------------------------------------------

  private ekran(p: THREE.Vector3): { x: number; y: number } {
    const v = this.v1.copy(p).project(this.kamera);
    return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight };
  }

  private ogret(dt: number): void {
    const k = this.k.ogrenildi, kir = this.g.kir;
    if (this.kip !== 'yok') {
      if (this.ogretT > 0) { this.arayuz.elGoster(null); this.arayuz.notGoster(null); }
      this.ogretT = -1.2;
      if (this.cevirdi) this.ogren('birak');
      return;
    }
    if (kir.tamamlaniyor || this.bitisT >= 0) return;
    // Aleti ilk kez seçen oyuncuya el gösterir; sonrakilerde yalnız panodaki alet sallanır.
    if (this.secmeli && k.includes('alet')) return;
    const once = this.ogretT, i = this.islem!;
    this.ogretT += dt;
    if (this.ogretT < 0.9) return;
    const t = this.z;
    let ne: keyof typeof metin.ogret | null = null;
    if (this.secmeli) ne = 'alet';
    else if (i === 'kazima' && !k.includes('kazima')) { if (this.oran > 0.05) this.ogren('kazima'); else ne = 'kazima'; } else if (i === 'takma' && !k.includes('takma')) ne = 'takma';
    else if (i === 'sokme') { if (!k.includes('sokme')) ne = 'sokme'; }
    else if ((i === 'vida' || i === 'boya' || i === 'cekic' || i === 'kabuk') && !k.includes(i)) { if (this.oran > 0.25) this.ogren(i); else ne = i; } else if (fircali(i) && !k.includes('birak') && this.oran > 0.12) ne = this.birakti ? 'cevir' : 'birak';
    // Alet yuvadayken iş dersi verilmez.
    if (!ne || (this.birakti && ne !== 'cevir')) return;
    if (once < 0.9) this.arayuz.notGoster(metin.ogret[ne]);
    if (ne === 'birak') { const y = this.arayuz.yuvaYeri(); this.arayuz.elGoster({ x: y.x, y: y.y + 7 * Math.sin(t * 4) }, Math.sin(t * 4) < 0); return; }
    if (ne === 'sokme' || ne === 'cekic' || ne === 'kabuk') {
      const { l, pay } = this.yerler(), s = this.yerSec(innerWidth / 2, innerHeight / 2, 9e9), y = l[s < 0 ? pay.findIndex((q) => q < 1) : s];
      if (!y) return;
      const p = this.ekran(this.dunyaNokta(y.yer)), f = (t * 0.6) % 1, g = Math.min(1, f * 1.3);
      if (ne !== 'sokme') this.arayuz.elGoster({ x: p.x, y: p.y + 5 + 9 * Math.sin(t * 7) }, Math.sin(t * 7) < 0);
      else this.arayuz.elGoster({ x: p.x + 26 - 110 * g * g * (3 - 2 * g), y: p.y - 14 * g }, f > 0.05 && f < 0.95);
      return;
    }
    if (ne === 'alet') {
      const a = this.aletler[this.arac!].asili, p = this.ekran(this.v2.set(a.x, a.y + 0.5, a.z));
      this.arayuz.elGoster({ x: p.x, y: p.y + 7 * Math.sin(t * 4) }, Math.sin(t * 4) < 0);
    } else if (ne === 'vida') {
      const p = this.ekran(this.dunyaNokta(this.g.vidaYeri[Math.max(0, this.vidalama.sira)].yer));
      this.arayuz.elGoster({ x: p.x + 46 * Math.cos(t * 4), y: p.y + 46 * Math.sin(t * 4) }, true);
    } else if (ne === 'takma') {
      const a = this.ekran(this.parcaYer), b = this.ekran(this.dunyaNokta(this.g.esya.parcalar[Math.max(0, this.takma.sira)].merkez));
      const f = Math.min(1, ((t * 0.5) % 1) * 1.35), g = f * f * (3 - 2 * f);
      this.arayuz.elGoster({ x: a.x + (b.x - a.x) * g, y: a.y + (b.y - a.y) * g + 20 }, f > 0.05 && f < 0.98);
    } else if (ne === 'kazima' || ne === 'boya') {
      const p = this.ekran(TEZGAH_YER);
      this.arayuz.elGoster({ x: p.x - 28 + 62 * Math.sin(t * 3), y: p.y + 24 + 16 * Math.sin(t * 6) }, true);
    } else {
      const f = (t * 0.55) % 1, p = this.ekran(TEZGAH_YER);
      this.arayuz.elGoster({ x: p.x - 95 + 190 * (f * f * (3 - 2 * f)), y: p.y }, true);
    }
  }

  // --- Kare ---------------------------------------------------------------

  private kare(t: number): void {
    if (this.durdu) return;
    const gercek = this.sonKare ? (t - this.sonKare) / 1000 : 0.016;
    const dt = Math.min(0.05, gercek);
    this.sonKare = t;
    this.z += dt;
    this.bekleyenler();
    this.hizla(gercek);

    // Kamera
    const f = 1 - Math.exp(-4.6 * dt);
    this.bakS.hedef.lerp(this.bakH.hedef, f);
    this.bakS.yer.lerp(this.bakH.yer, f);
    this.kamera.position.copy(this.bakS.yer);
    this.kamera.lookAt(this.bakS.hedef);
    this.kamera.updateMatrixWorld();

    this.emu.guncelle(dt);
    if (this.hal === 'gelis') {
      // Eşya müşterinin önündedir; o dönünce onunla döner.
      this.emu.g.updateMatrixWorld();
      this.emu.g.localToWorld(this.esyaHedef.set(0, TASIMA_Y, this.tasimaZ));
      if (this.tasiyor) this.esyaYer.copy(this.esyaHedef);
      if (this.emu.geldi) this.dertAnlat();
    } else if (this.hal === 'teslim' && this.emu.geldi) this.tesekkur();
    this.arayuz.balonYeri(this.ekran(this.v2.copy(this.emu.basYeri).setY(this.emu.basYeri.y + 0.66)).y - 18);

    this.esyaGuncelle(dt);
    if (this.hal === 'tezgah') this.tezgahKare(dt);
    else this.ses.surt(null, 0, 0, dt);
    this.aletKare(dt);

    // Önce/sonra sınırı; oyuncu dokunana kadar kendiliğinden bir kez gezinir.
    const bol = (this.hal === 'karsi' || this.hal === 'detay');
    this.bolT = bol ? this.bolT + dt : 0;
    if (bol && !this.arayuz.bolmeDegisti) this.arayuz.bol(0.43 + 0.3 * Math.sin(this.bolT * 1.5) * Math.exp(-this.bolT * 0.32));
    this.g.d.bolme.value = bol ? this.arayuz.bolme * this.r.domElement.width : -1;
    this.g.d.bolOran.value = bol ? this.arayuz.bolme : -9;
    this.g.etiket.forEach((e, i) => e.guncelle(this.sokme.pay[i], dt, bol));

    this.g.guncelle(dt);
    this.kabuk?.guncelle(dt);
    this.pazar.guncelle(dt);
    this.dukkan.guncelle(dt);
    this.oduller.guncelle(dt);
    for (const h of [this.pullar, this.damlalar, this.sular, this.kopukler]) h.guncelle(dt);
    this.isik.guncelle(dt);
    this.toz.guncelle(dt);
    this.r.render(this.sahne, this.kamera);
  }
  private bolT = 0;

  /** Cihaz yetişemiyorsa çözünürlüğü bir basamak düşürür. */
  private hizla(dt: number): void {
    if (import.meta.env.DEV) return;
    this.yavas = Math.max(0, this.yavas + (dt > 0.021 && dt < 0.2 ? dt : -dt * 2));
    const o = this.r.getPixelRatio();
    if (this.yavas > 2.5 && o > 1.25) {
      this.yavas = 0;
      this.r.setPixelRatio(o - 0.25);
      this.boyutla();
    }
  }

  private esyaGuncelle(dt: number): void {
    const g = this.g.grup, f = 1 - Math.exp(-7 * dt);
    if (!this.tasiyor) this.esyaYer.lerp(this.esyaHedef, f);
    this.esyaBoy += (this.esyaBoyH - this.esyaBoy) * f;
    if (this.donus) {
      const d = this.donus;
      d.t = Math.min(1, d.t + (dt / 0.85) * this.donusHiz);
      const e = d.t < 0.5 ? 4 * d.t ** 3 : 1 - (-2 * d.t + 2) ** 3 / 2;
      this.yaw = d.y0 + (d.y1 - d.y0) * e;
      this.pitch = d.p0 + (d.p1 - d.p0) * e;
      if (d.t >= 1) this.donus = null;
    } else if (this.kip !== 'cevir') {
      this.yaw += this.yawHiz * dt;
      this.pitch = THREE.MathUtils.clamp(this.pitch + this.pitchHiz * dt, -1.15, 1.35);
      const s = Math.exp(-4.5 * dt);
      this.yawHiz *= s;
      this.pitchHiz *= s;
    }
    // Yaylı esneme
    this.sarsHiz.addScaledVector(this.sars, -170 * dt).multiplyScalar(Math.exp(-11 * dt));
    this.sars.addScaledVector(this.sarsHiz, dt);
    const suz = this.hal === 'tezgah' || this.hal === 'karsi' || this.hal === 'detay' ? 1 : 0;
    this.tasimaAci = this.tasiyor ? this.emu.g.rotation.y : this.tasimaAci * (1 - f);
    g.position.copy(this.esyaYer).add(this.sars);
    g.position.y += Math.sin(this.z * 1.3) * 0.018 * suz;
    g.rotation.set(this.pitch - this.sars.y * 0.9, this.yaw + this.sars.x * 0.9 + this.tasimaAci, 0);
    g.scale.setScalar(this.esyaBoy);
    g.updateMatrixWorld(true);
  }

  private tezgahKare(dt: number): void {
    const k = this.g.kir, i = this.islem;
    this.kayitT += dt;
    if (this.legen !== 'yok') { this.ses.surt(null, 0, 0, dt); this.legenKare(dt); return; }
    this.secT = this.secmeli ? this.secT + dt : 0;
    if (i === 'vida') this.vidaKare(dt);
    else if (i === 'takma') this.takmaKare(dt);
    else if (i === 'sokme') this.sokmeKare(dt);
    else if (i === 'cekic') this.cekicKare(dt);
    else if (i === 'kabuk') this.kabukKare(dt);
    else if (this.kip === 'is' && !k.tamamlaniyor && this.bitisT < 0) {
      this.calis(dt);
      if (this.vurdu) this.isSure += dt;
      if (i === 'kazima') this.dukkan.pasAyarla(this.oran);
      this.emekOlc(dt, k.oran);
      this.bosta = 0;
      // Sona gelindiyse çalışılan her saniye bitişi yaklaştırır.
      if (k.oran > IPUCU && (this.sonT += dt) > 1.2) { this.sonT = 0; k.sabret(); }
    } else {
      this.hiz *= Math.exp(-14 * dt);
      this.vurdu = false;
      this.bosta += dt;
      if (this.kip === 'yok' && !this.donus && this.eldeki && this.bosta > 0.4 && this.bosta - dt <= 0.4 && this.bitisT < 0 && !k.tamamlaniyor) this.kirliYuzuBul();
    }
    this.sizdir(dt);
    const f = i && fircali(i) ? i : null;
    if (f) { k.kurut(dt); if (k.ilerlet(dt, (q) => this.pulKop(q, new THREE.Vector3(0, 0.3, 0)))) this.adimBitti(); }
    if (this.islem) this.arayuz.metreYaz(this.oran);
    this.ses.surt(f && this.hiz > 0.02 ? f : null, this.hiz, this.isOran, dt, this.sert);
    // Yıkama bu karede bittiyse kir yeni işe geçmiştir; oranı artık suyu anlatmaz.
    if (this.islem === 'yikama') { this.dukkan.suAyarla(0.04 + 0.17 * k.oran, k.oran ** 1.6); this.g.camKiri(1 - k.oran); }

    this.ipucu += ((f && k.oran > IPUCU && !k.tamamlaniyor && this.bitisT < 0 ? 1 : 0) - this.ipucu) * Math.min(1, dt * 3);
    const u = this.g.d.ipucu.value, p = this.ipucu;
    u.set(i === 'kazima' ? p : 0, i === 'kopuk' || i === 'boya' ? p : 0, i === 'yikama' ? p : 0, i === 'parlatma' ? p : 0);
    const gi = this.g.d.gocIpucu;
    gi.value += ((i === 'cekic' ? 1 : 0) - gi.value) * Math.min(1, dt * 3);
    const isl = this.g.d.islak;
    isl.value += ((i === 'yikama' && k.oran > 0 ? 1 : 0) - isl.value) * Math.min(1, dt * (i === 'yikama' ? 3 : 0.55));
    if (this.bitisT >= 0) {
      const o = this.bitisT;
      this.bitisT += dt;
      if (Math.floor(o * 5) !== Math.floor(this.bitisT * 5) && this.bitisT < 1.6) this.parla(4);
    } else if (this.k.is) this.ogret(dt);
  }

  /** Parmak vidanın çevresinde döndükçe diş diş sıkar; gelişigüzel sürtmek de işe yarar. */
  private vidaKare(dt: number): void {
    const s = this.vidalama.sira, m = this.imlec;
    this.hiz *= Math.exp(-14 * dt);
    this.vurdu = false;
    if (s < 0) {
      this.elisiT += dt;
      if (this.elisiT > 0.45) this.adimBitti();
      return;
    }
    const dx = m.x - m.ox, dy = m.y - m.oy;
    if (this.kip === 'is' && !this.donus) {
      const p = this.ekran(this.dunyaNokta(this.g.vidaYeri[s].yer)), a = [m.ox - p.x, m.oy - p.y], b = [m.x - p.x, m.y - p.y];
      const aci = Math.hypot(...a) > 14 && Math.hypot(...b) > 14 ? Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) : 0;
      const r = this.vidalama.cevir(Math.min(1.2, Math.max(aci, Math.hypot(dx, dy) / 95)) * (this.k.usta ? 1.25 : 1));
      this.vurdu = true;
      if (r.dis) { this.ses.dis(this.vidalama.tur[s]); titresim.tik(24); }
      if (r.bitti) {
        this.ses.vidaOturdu();
        titresim.vur();
        this.sarsHiz.y -= 0.55;
        this.isik.at(this.dunyaNokta(this.g.vidaYeri[s].yer).addScaledVector(this.dunyaYon(this.g.vidaYeri[s].yon), 0.1), 0.5, 0.5);
        this.elisiT = 0;
        this.sonra(0.28, () => { if (this.islem === 'vida' && this.hal === 'tezgah') this.vidayaDon(); });
        this.yarimiSakla();
      }
    }
    m.ox = m.x;
    m.oy = m.y;
    this.g.vidaGoster(this.vidalama.tur);
  }

  private sokT = 0;
  /** Etiket, parmak nereye çekerse çeksin yol aldıkça sökülür; bırakılırsa olduğu yerde bekler. */
  private sokmeKare(dt: number): void {
    const m = this.imlec, yol = Math.hypot(m.x - m.ox, m.y - m.oy), s = this.tutulan;
    this.hiz = 0;
    this.sokT += dt;
    m.ox = m.x;
    m.oy = m.y;
    if (this.sokme.sira < 0) {
      this.elisiT += dt;
      if (this.elisiT > 0.65) this.adimBitti();
      return;
    }
    this.yerBekle(dt);
    if (this.kip !== 'is' || s < 0 || yol < 0.4) return;
    const y = this.g.etiket[s].yer, a = this.ekran(this.dunyaNokta(y.yer)), b = this.ekran(this.v2.copy(this.dunyaNokta(y.yer)).add(new THREE.Vector3(y.r, 0, 0)));
    const hiz = Math.min(1, yol / Math.max(dt, 0.008) / 900);
    if (this.sokT > 0.045) { this.sokT = 0; this.ses.sok(hiz); titresim.tik(50); }
    this.sarsHiz.addScaledVector(this.dunyaYon(y.n), Math.min(0.12, yol * 0.004));
    // Tek kare sıçrasa da etiket bir anda kopmaz.
    if (!this.sokme.ekle(s, Math.min(0.12, yol / (Math.max(24, Math.hypot(b.x - a.x, b.y - a.y)) * 2.1)) * (this.k.usta ? 1.25 : 1))) return;
    this.ses.koptu();
    titresim.vur();
    this.sarsHiz.addScaledVector(this.dunyaYon(y.n), 0.7);
    this.tozKalk(this.dunyaNokta(y.yer).addScaledVector(this.dunyaYon(y.n), 0.08), 4, 0.3);
    this.tutulan = -1;
    this.elisiT = 0;
    this.yarimiSakla();
  }

  /** Tokmak kalkar; yüze değdiği an `cekicKare` işi yapar. */
  private vur0(): void {
    const m = this.imlec, s = this.yerSec(m.x, m.y - this.pay * 0.5, 95), v = this.vur(m.x, m.y - this.pay * 0.5) ?? this.vur(m.x, m.y);
    if (this.islem === 'kabuk') {
      // Parça parmağın altındaysa o, açıkta kalan eşyaya vurulduysa en yakındaki kırılır.
      const o = v?.object.userData.kabuk as number | undefined, i = o ?? s;
      if (i < 0) return;
      this.vurYon.copy(this.dunyaYon(this.kabuk!.parcalar[i].n));
      this.vurYer.copy(o === undefined ? this.dunyaNokta(this.kabuk!.parcalar[i].orta) : v!.point);
      this.vurHedef = i;
      this.vurT = 0;
      this.vurIs = true;
      return;
    }
    if (s >= 0) {
      const y = this.g.gocukler[s];
      this.vurYon.copy(this.dunyaYon(y.n));
      this.vurYer.copy(this.dunyaNokta(y.yer)).addScaledVector(this.vurYon, -0.34 * y.r * (1 - this.cekic.pay[s]) * 0.6);
    } else if (v) {
      const p = this.esyaNokta(v.point), k = this.g.kir.yuzey, t = k.enYakin(p, null, 0.12);
      if (t < 0) return;
      this.vurYon.copy(this.dunyaYon([k.yon[t * 3], k.yon[t * 3 + 1], k.yon[t * 3 + 2]]));
      this.vurYer.copy(v.point);
    } else return;
    this.vurHedef = s;
    this.vurT = 0;
    this.vurIs = true;
  }
  private vurHedef = -1;
  private readonly gocPay: number[] = [];
  private cekicKare(dt: number): void {
    this.hiz = 0;
    this.vurdu = false;
    this.vurT += dt;
    if (this.vurIs && this.vurT > 0.07) {
      this.vurIs = false;
      const s = this.vurHedef, n = this.vurYon;
      this.sarsHiz.addScaledVector(n, -1.0);
      titresim.vur();
      if (s < 0 || this.cekic.pay[s] >= 1) this.ses.cekic(1);
      else {
        const bitti = this.cekic.ekle(s, this.k.usta ? 0.5 : 0.34);
        this.ses.cekic(this.cekic.pay[s]);
        this.tozKalk(this.vurYer.clone().addScaledVector(n, 0.05), 3, 0.22);
        if (bitti) {
          for (let i = 0; i < 3; i++) this.isik.at(this.vurYer.clone().addScaledVector(n, 0.08).add(new THREE.Vector3((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0)), 0.4 + Math.random() * 0.2, 0.5);
          this.elisiT = 0;
          this.yarimiSakla();
        }
      }
    }
    // Basılı tutan parmak vurmayı sürdürür.
    if (this.kip === 'is' && this.vurT > 0.34 && this.cekic.sira >= 0 && !this.donus) this.vur0();
    // Sac yerine yaylanarak oturur.
    this.g.gocukGoster(this.cekic.pay.map((p, i) => (this.gocPay[i] = (this.gocPay[i] ?? p) + (p - (this.gocPay[i] ?? p)) * (1 - Math.exp(-26 * dt)))));
    if (this.cekic.sira >= 0) { this.yerBekle(dt); return; }
    this.elisiT += dt;
    if (this.elisiT > 0.6) this.adimBitti();
  }

  private dagil = false;
  private get kabukYer(): Yer[] { return this.kabuk!.parcalar.map((p) => ({ yer: p.orta, n: p.n, r: p.r }) as Yer); }
  /** Topağın kabuğu: iki vuruşta bir parça kopar, komşuları da çatlar; son parçalar kendiliğinden dökülür. */
  private kabukKare(dt: number): void {
    const q = this.kirma, kb = this.kabuk!;
    this.hiz = 0;
    this.vurdu = false;
    this.vurT += dt;
    const vurulsun = (i: number, guc: number) => {
      if (q.pay[i] >= 1 || !q.ekle(i, guc)) return false;
      const n = this.dunyaYon(kb.parcalar[i].n), p = this.dunyaNokta(kb.parcalar[i].orta).clone();
      kb.kopar(i, n);
      this.tozKalk(p, 4, 0.4);
      for (let k = 0; k < 9; k++) {
        const h = n.clone().multiplyScalar(0.8 + Math.random() * 1.8);
        h.x += (Math.random() - 0.5) * 2; h.y += Math.random() * 1.6; h.z += (Math.random() - 0.5) * 1.2;
        this.pullar.at(p.clone().add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(0.4)), h, 0.02 + Math.random() * 0.05, 6, this.renk1.setHSL(0.07, 0.32, 0.2 + Math.random() * 0.14));
      }
      this.elisiT = 0;
      return true;
    };
    if (this.vurIs && this.vurT > 0.07) {
      this.vurIs = false;
      const s = this.vurHedef, n = this.vurYon;
      this.sarsHiz.addScaledVector(n, -0.9);
      titresim.vur();
      const kop = vurulsun(s, this.k.usta ? 0.7 : 0.5);
      this.ses.catir(kop);
      if (!kop) this.tozKalk(this.vurYer.clone().addScaledVector(n, 0.05), 3, 0.22);
      kb.parcalar.forEach((p, i) => { const a = kb.parcalar[s].n; if (i !== s && p.n[0] * a[0] + p.n[1] * a[1] + p.n[2] * a[2] > 0.6) vurulsun(i, 0.16); });
      kb.goster(q.pay.map((p) => Math.min(p, 0.99)));
      this.yarimiSakla();
    }
    if (this.kip === 'is' && this.vurT > 0.3 && q.sira >= 0 && !this.donus) this.vur0();
    if (q.sira >= 0) {
      if (q.oran > 0.8 && !this.dagil) {
        this.dagil = true;
        q.pay.forEach((p, i) => { if (p < 1) this.sonra(0.12 + 0.09 * (i % 7), () => { if (this.islem === 'kabuk' && this.kabuk === kb && vurulsun(i, 1)) this.ses.catir(true); }); });
      }
      this.yerBekle(dt);
      return;
    }
    this.elisiT += dt;
    if (this.elisiT > 0.75) this.adimBitti();
  }

  // --- Bit pazarı ---------------------------------------------------------

  /** Dükkân ile pazar aynı yerde durur; ekran kararıp açılırken yer değiştirirler. */
  private sahneSec(pazar: boolean): void {
    this.pazar.g.visible = pazar;
    this.dukkan.g.visible = this.oduller.g.visible = this.aletG.visible = !pazar;
    for (const a of this.rafAg.values()) a.visible = !pazar;
    this.g.grup.visible = false;
  }
  pazaraGit(): void {
    const { k } = this;
    if (this.hal !== 'dukkan') return;
    if (!pazarAcik(k)) { this.arayuz.notGoster(metin.pz.kapali, 2600); return; }
    if (!k.pazar.tohum) { k.pazar.tohum = this.yeniTohum(); this.kaydet(k); }
    this.hal = 'bos';
    this.arayuz.dugmeler();
    this.arayuz.perde(true);
    this.sonra(0.24, () => {
      this.pazar.diz(tezgah(k.pazar));
      this.sahneSec(true);
      this.emu.ol('hikmet');
      this.emu.burada(true);
      this.bakisKur(BAKIS.pazar, true);
      this.bakS.yer.z += 1.6;
      this.hal = 'pazar';
      this.arayuz.geriGoster(true);
      this.arayuz.paraGoster(metin.pz.para(k.pazar.para));
      this.arayuz.perde(false);
      this.pazarSoz();
    });
  }
  private pazardanCik(sonra: () => void): void {
    this.hal = 'bos';
    this.arayuz.soyle('', null);
    this.arayuz.dugmeler();
    this.arayuz.geriGoster(false);
    this.arayuz.notGoster(null);
    this.arayuz.perde(true);
    this.sonra(0.24, () => {
      this.sahneSec(false);
      this.emu.burada(false);
      this.arayuz.paraGoster(null);
      this.arayuz.perde(false);
      sonra();
      this.bakisKur(this.bakis, true);
    });
  }
  private hikmet(l: string[]): void {
    this.emu.soyle(1.5);
    this.ses.emu(this.emu.ses);
    this.arayuz.soyle(metin.musteri.hikmet, l);
  }
  private pazarDugme(...son: { yazi: string; ikinci?: boolean; is: () => void }[]): void {
    this.arayuz.dugmeler({ yazi: metin.pz.defter, ikinci: true, is: () => this.sayfalar.defter() }, { yazi: metin.pz.mallar, ikinci: true, is: () => this.sayfalar.mallar() }, ...son);
  }
  private pazarSoz(): void {
    const { k } = this;
    this.pazar.secili = -1;
    if (k.is) {
      this.hikmet(metin.pz.dolu);
      this.pazarDugme({ yazi: metin.devam, is: () => this.pazardanCik(() => { this.bosDukkan(); this.tezgaha(); }) });
    } else if (!topakHakki(k, k.usta, this.bugun)) {
      this.hikmet(metin.pz.yarin);
      this.pazarDugme({ yazi: metin.pz.sinirsiz, is: () => this.sayfalar.usta() });
    } else {
      this.hikmet(metin.pz.giris);
      this.pazarDugme();
      this.arayuz.notGoster(metin.pz.ipucu, 3000);
    }
  }
  private topakSec(i: number): void {
    this.ses.tuttu();
    titresim.vur();
    const { k } = this, id = this.pazar.sec(i);
    if (k.is || !topakHakki(k, k.usta, this.bugun)) { this.pazarSoz(); return; }
    this.arayuz.notGoster(null);
    if (nadirKilitli(k, id, k.usta)) {
      this.hikmet(metin.pz.nadirKilit);
      this.pazarDugme({ yazi: metin.pz.nadirUsta, is: () => this.sayfalar.usta() });
      return;
    }
    this.hikmet([metin.pz.ses[esyaBul(id).imza as keyof typeof metin.pz.ses]]);
    this.pazarDugme({ yazi: metin.pz.sec, is: () => this.topakAl(id) });
  }
  private topakAl(id: string): void {
    const { k } = this, tohum = topakTohumu(id);
    if (k.is || !topakHakki(k, k.usta, this.bugun) || nadirKilitli(k, id, k.usta)) return;
    topakAl(k, id, this.bugun);
    k.is = { esya: id, tohum, adim: 0, veri: null, islem: 'kabuk' };
    this.kaydet(k);
    this.ses.tok();
    this.pazardanCik(() => {
      this.esyaKur(id, tohum, 0, null);
      this.esyaKoy(legende(this.g.esya), true);
      this.tezgaha();
    });
  }

  /** Raftaki pazar eşyası satılmak üzere tezgâha iner. */
  private raftanSat(): void {
    this.raftan = true;
    this.arayuz.kartGoster(null);
    this.arayuz.geriGoster(false);
    this.teslim();
    this.esyaKoy(legende(this.g.esya), true);
  }
  private hikmeteSat(): void {
    const id = this.esyaId, q = kimlikOku(id)!, h = metin.pz, soz = h.sor[q.tohum % h.sor.length];
    this.hal = 'bos';
    this.fiyatSor('hikmet', deger(id), q.tohum, q.nadir ? [soz, h.nadirSoz] : [soz], (n, s) => this.satildi(n, s), () => {
      this.arayuz.fiyat(null);
      this.arayuz.paraGoster(null);
      if (!this.raftan) { this.rafaKoy(); return; }
      this.arayuz.soyle('', null);
      this.emu.git();
      this.rafAg.get(id)!.visible = true;
      this.g.grup.visible = false;
      this.rafaBak();
    });
  }
  private satildi(n: number, soz: string): void {
    const id = this.esyaId, { k } = this, h = metin.pz;
    sat(k, id, n);
    this.kaydet(k);
    this.raftanSil(id);
    this.sayfa = Math.min(this.sayfa, Math.floor(Math.max(0, this.rafL.length - 1) / RAF_SAYFA));
    this.rafDiz();
    this.ses.imza('kasa');
    titresim.vur();
    this.arayuz.dugmeler();
    this.arayuz.paraGoster(h.para(k.pazar.para));
    this.hikmet([soz, h.satildi[topakTohumu(id) % h.satildi.length]]);
    this.arayuz.notGoster(h.kazandin(n), 2600);
    this.sonra(2.3, () => { this.arayuz.soyle('', null); this.emu.git(); this.esyaKoy(new THREE.Vector3(7, 1.6, -1.3), false, TASIMA_BOY); });
    this.sonra(3.6, () => {
      this.arayuz.notGoster(null);
      this.g.grup.visible = false;
      this.arayuz.paraGoster(null);
      if (this.raftan) { this.rafaBak(); return; }
      const o = yeniOdul(tamirSayisi(k));
      if (o) this.odulGeldi(o); else this.bosDukkan();
    });
  }

  private readonly hedefP = new THREE.Vector3();
  private takmaKare(dt: number): void {
    const n = this.takma.sira, p = this.g.esya.parcalar;
    this.hiz = 0;
    // Oturan parça yuvasına yumuşakça iner.
    this.g.parcaAg.forEach((a, i) => {
      if (!this.takma.tamam[i]) return;
      const f = 1 - Math.exp(-20 * dt);
      a.visible = true;
      a.position.lerp(this.v1.copy(this.g.yerel(p[i].merkez)), f);
      a.scale.setScalar(a.scale.x + (1 - a.scale.x) * f);
    });
    if (n < 0) {
      this.g.hayalet(-1, 0);
      this.elisiT += dt;
      if (this.elisiT > 0.7) this.adimBitti();
      return;
    }
    const a = this.g.parcaAg[n], yuva = this.dunyaNokta(p[n].merkez).clone(), kucuk = Math.min(1, 1.15 / p[n].boy);
    let yakin = 0;
    if (this.kip === 'is') {
      const m = this.imlec, r = this.isinKur(m.x, m.y - this.pay * 1.6).ray, d = this.yuvaUzak(yuva);
      r.at(r.origin.distanceTo(yuva) - 0.45, this.hedefP);
      yakin = 1 - THREE.MathUtils.smoothstep(d, 34, 125);
      this.hedefP.lerp(yuva, yakin * 0.8);
      if (d < 40) this.parcaBirak(40);
    } else this.hedefP.set(0.42, 0.5 + p[n].boy * kucuk * 0.28 + Math.sin(this.z * 2) * 0.025, 1.4);
    this.parcaYer.lerp(this.hedefP, 1 - Math.exp(-(this.kip === 'is' ? 26 : 7) * dt));
    this.parcaBoy += ((this.kip === 'is' ? 1 : kucuk) - this.parcaBoy) * Math.min(1, dt * 9);
    a.visible = true;
    a.scale.setScalar(this.parcaBoy);
    a.position.copy(this.g.grup.worldToLocal(this.v1.copy(this.parcaYer)));
    if (this.takma.sira === n) this.g.hayalet(n, 0.2 + 0.1 * Math.sin(this.z * 4.5) + yakin * 0.25);
  }
  private yuvaUzak(yuva: THREE.Vector3): number {
    const e = this.ekran(yuva);
    return Math.hypot(e.x - this.imlec.x, e.y - this.imlec.y + this.pay * 1.6);
  }
  private parcaBirak(esik: number): void {
    const n = this.takma.sira;
    if (n < 0) return;
    const p = this.g.esya.parcalar[n];
    if (!this.takma.birak(this.yuvaUzak(this.dunyaNokta(p.merkez)), esik)) return;
    this.ses.oturdu();
    titresim.vur();
    this.sarsHiz.addScaledVector(this.dunyaYon(p.yon), -1.1);
    for (let i = 0; i < 5; i++) this.isik.at(this.dunyaNokta(p.merkez).clone().add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, 0.25).multiplyScalar(p.boy * 0.8)), 0.4, 0.5);
    this.kip = 'yok';
    this.elisiT = 0;
    this.parcaYer.set(2.6, 0.7, 1.3);
    this.yarimiSakla();
    this.sonra(0.35, () => { if (this.islem === 'takma' && this.hal === 'tezgah') this.yuvayaDon(); });
  }

  private readonly elYer = new THREE.Vector3();
  private readonly elYon = new THREE.Vector3();
  private readonly gozYon = new THREE.Vector3();
  /** Sapın kalkıklığı: 0 olağan duruş, 1 yukarı, 2 doğrudan göze. */
  private elKalk = 0;
  private engel: { g: EsyaGorunum; parca: string; n: Float32Array } | null = null;
  private elYonu(islem: AletIslem, goz: THREE.Vector3, k: number, v: THREE.Vector3): THREE.Vector3 {
    v.set(0.62, -0.42, 0.25).addScaledVector(goz, 0.55).addScaledVector(this.temasN, islem === 'parlatma' ? 1.7 : 0.55).normalize();
    const ust = YUKARI_SAG.clone().addScaledVector(goz, 0.7).normalize();
    return (k < 1 ? v.lerp(ust, k) : v.copy(ust).lerp(goz, k - 1)).normalize();
  }
  /** Alet eşyanın içinden geçecekse sapı yukarı, gerekirse göze doğru kaldırır. Dokunulan yer görünür olduğundan göz yönü hep açıktır. */
  private elYonBul(islem: AletIslem, goz: THREE.Vector3, dt: number): void {
    const { g } = this, parca = g.parcaAg.map((p) => +p.visible).join('');
    if (this.engel?.g !== g || this.engel.parca !== parca) this.engel = { g, parca, n: ornekler(g.kir.yuzey, g.esya.merkez, (p) => !p || parca[p - 1] === '1') };
    const m = g.grup, q = m.quaternion.clone().invert(), t = m.worldToLocal(this.temas.clone()), yonler: V3[] = [];
    for (let i = 0; i <= 10; i++) yonler.push(this.elYonu(islem, goz, i / 5, new THREE.Vector3()).applyQuaternion(q).toArray());
    const h = bosYon(this.engel.n, t.toArray(), yonler, UZAK[islem], KESIM[islem]) / 5;
    // Çabuk kalkar, yavaş iner; sınırda titremez.
    this.elKalk += (h - this.elKalk) * (1 - Math.exp(-(h > this.elKalk ? 22 : 5) * dt));
    this.elYonu(islem, goz, this.elKalk, this.elYon);
  }

  private aletKare(dt: number): void {
    const goz = this.gozYon.copy(this.kamera.position).sub(this.esyaYer).normalize();
    this.arayuz.yuvaGoster(this.yuvaAcik, this.birakti);
    this.aletOne += ((this.secmeli ? 1 : 0) - this.aletOne) * Math.min(1, dt * 5);
    const ipucu = this.secmeli && (this.secT > IPUCU_SURE || this.yanlis > 1 || !this.k.ogrenildi.includes('alet'));
    for (const a of Object.values(this.aletler)) {
      a.onde = a.islem === this.eldeki && a.islem !== 'vida' && this.kip === 'is' && this.hal === 'tezgah';
      if (a.islem !== this.eldeki || this.hal !== 'tezgah') {
        a.kopuklu(false);
        a.panoda(dt, this.z, ipucu && a.islem === this.arac, this.aletOne);
        continue;
      }
      if (a.islem === 'vida' && !this.birakti) {
        const v = this.g.vidaYeri[this.vidalama.sira];
        if (v) {
          const n = this.dunyaYon(v.yon), b = vidaBoy(v.r), c = (1 - this.vidalama.tur[this.vidalama.sira]) * b * 1.7 + b * 0.3;
          this.elYer.copy(this.dunyaNokta(v.yer)).addScaledVector(n, c + (this.kip === 'is' ? 0 : 0.22 + Math.sin(this.z * 2) * 0.02));
          a.ic.rotation.y = -this.vidalama.tur[this.vidalama.sira] * Math.PI * 5.2;
          a.tut(this.elYer, n, goz, dt, !this.donus);
          continue;
        }
      }
      if (a.islem === 'cekic' && !this.birakti && this.vurT < 0.9) {
        const t = this.vurT, k = t < 0.07 ? 1 - (t / 0.07) ** 2 : 1 - Math.exp(-(t - 0.07) * 9);
        a.vur(this.elYer.copy(this.vurYer).addScaledVector(this.vurYon, 0.42 * k), this.vurYon, dt);
        continue;
      }
      if (this.kip === 'is' && this.vurdu) {
        this.elYer.copy(this.temas).addScaledVector(this.temasN, 0.02);
        // Sap sağ alta, ele doğru uzanır; yüzeye göre biraz yatar.
        this.elYonBul(a.islem, goz, dt);
        if (a.islem === 'kazima') this.elYon.x += 0.1 * Math.sin(this.z * 55) * this.hiz;
        a.tut(this.elYer, this.elYon, goz, dt, true);
      } else if (this.kip === 'is') {
        const r = this.isinKur(this.imlec.x, this.imlec.y - this.pay).ray;
        r.at(r.origin.distanceTo(this.esyaYer) - 1.1, this.elYer);
        a.tut(this.elYer, this.elYon.set(0.62, -0.42, 0.25).addScaledVector(goz, 0.55), goz, dt, true);
      } else {
        // Dinlenirken sağ alttaki yuvasında durur.
        const y = this.arayuz.yuvaYeri(), r = this.isinKur(y.x, y.y).ray;
        this.elYon.set(0.5, 0.86, 0).applyQuaternion(this.kamera.quaternion);
        r.at(YUVA_UZAK, this.elYer);
        a.yuvada(this.elYer, this.elYon, r.direction, dt);
      }
    }
  }

  /** Geliştirme denemeleri için; yayın paketinde kullanılmaz. */
  durum() {
    return { hal: this.hal, islem: this.islem, oran: this.oran, id: this.esyaId, adim: this.k.is?.adim ?? -1, parca: this.ekran(this.parcaYer), yuva: this.islem === 'takma' && this.takma.sira >= 0 ? this.ekran(this.dunyaNokta(this.g.esya.parcalar[this.takma.sira].merkez)) : null, vida: this.islem === 'vida' && this.vidalama.sira >= 0 ? this.ekran(this.dunyaNokta(this.g.vidaYeri[this.vidalama.sira].yer)) : null, topak: this.hal === 'pazar' ? this.pazar.hedefler.map((_, i) => this.ekran(this.pazar.ekranda(i))) : [], yerler: this.islem === 'sokme' || this.islem === 'cekic' || this.islem === 'kabuk' ? this.yerler().l.map((y, i) => ({ ...this.ekran(this.dunyaNokta(y.yer)), z: this.dunyaYon(y.n).z, pay: this.yerler().pay[i] })) : [], eldeki: this.eldeki, birakti: this.birakti, yaw: this.yaw, pitch: this.pitch, uc: this.r.info.render.triangles, cagri: this.r.info.render.calls, raf: this.k.raf.length, esya: this.ekran(this.esyaYer), donuyor: !!this.donus };
  }
  rafEkran(): { x: number; y: number } { return this.ekran(rafYeri(0).add(new THREE.Vector3(0, 0.35, 0))); }
}

/** Yuvadaki aletin kameraya uzaklığı; yakınlaşınca boyu değişmesin diye sabittir. */
const YUVA_UZAK = 4.5;
const YUKARI_SAG = new THREE.Vector3(0.45, 0.95, 0);
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
