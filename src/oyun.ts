/** Oyunun akışı: müşteri → tezgâh → önce/sonra → teslim → raf. */
import * as THREE from 'three';
import { Arayuz } from './arayuz/arayuz';
import { ESYALAR, SIRA } from './esya/hepsi';
import { tr } from './metin/tr';
import { Alet } from './sahne/aletler';
import { inceGurultu, isikLekesi, parilti } from './sahne/dokular';
import { Dukkan, DUVAR_Z, RAF_BOY, RAF_Y, rafYeri } from './sahne/dukkan';
import { Emu } from './sahne/emu';
import { EsyaGorunum, esyaGeometrisi, rafMalzemesi } from './sahne/esyaGorunum';
import { ortamHaritasi } from './sahne/ortam';
import { Havuz, Isilti } from './sahne/parcacik';
import { Ses } from './ses/ses';
import { titresim } from './ses/titresim';
import { b64Oku, b64Yaz, rafaKoy, type Kayit } from './sim/kayit';
import { IPUCU, Kir, type Islem, type Kopan } from './sim/kir';
import { Yuzey, type V3 } from './sim/yuzey';

type Hal = 'bos' | 'gelis' | 'dert' | 'dukkan' | 'tezgah' | 'karsi' | 'teslim' | 'rafaGit' | 'raf' | 'detay';
interface Bakis { hedef: [number, number, number]; egim: number; en: number; boy: number }

const BAKIS: Record<'dukkan' | 'tezgah' | 'karsi' | 'raf' | 'detay', Bakis> = {
  dukkan: { hedef: [0, 3.0, -1.6], egim: 0.12, en: 5.1, boy: 9 },
  tezgah: { hedef: [0, 1.95, 0], egim: 0.2, en: 2.95, boy: 5.6 },
  karsi: { hedef: [0, 1.6, 0], egim: 0.18, en: 2.75, boy: 5.4 },
  raf: { hedef: [0, 7.1, DUVAR_Z + 0.5], egim: 0.03, en: 5.0, boy: 6 },
  detay: { hedef: [0, 7.0, 0], egim: 0.12, en: 2.8, boy: 5.4 },
};
const TEZGAH_YER = new THREE.Vector3(-0.05, 1.78, 0.15);
const LEGENDE = new THREE.Vector3(0, 0.76, 0.15);
const DETAY_YER = new THREE.Vector3(0, 7.55, 0);

/** Fırça: yarıçap, birim yol başına güç, saniye başına güç. */
const FIRCA: Record<Islem, { r: number; yol: number; sure: number }> = {
  kazima: { r: 0.235, yol: 2.5, sure: 0 },
  kopuk: { r: 0.31, yol: 2.4, sure: 0 },
  yikama: { r: 0.23, yol: 0.5, sure: 3 },
  parlatma: { r: 0.28, yol: 1.7, sure: 0 },
};

interface Sizinti { p: V3; n: V3; hiz: number; omur: number }

export class Oyun {
  private readonly r: THREE.WebGLRenderer;
  private readonly sahne = new THREE.Scene();
  private readonly kamera = new THREE.PerspectiveCamera(34, 1, 0.5, 60);
  private readonly dukkan: Dukkan;
  private readonly emu = new Emu();
  private readonly aletler = {} as Record<Islem, Alet>;
  private readonly ince = inceGurultu();
  private readonly pullar: Havuz;
  private readonly damlalar: Havuz;
  private readonly sular: Havuz;
  private readonly kopukler: Havuz;
  private readonly isik: Isilti;
  private readonly toz: Isilti;
  private readonly sizintiAg: THREE.InstancedMesh;
  private readonly arayuz: Arayuz;
  private readonly ses: Ses;
  private readonly yuzeyler = new Map<string, Yuzey>();
  private readonly rafAg = new Map<string, THREE.Mesh>();
  private readonly rafMal = rafMalzemesi();
  private readonly hareketAz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  private hal: Hal = 'bos';
  private g!: EsyaGorunum;
  private esyaId = '';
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
  private eldeki: Islem | null = null;
  private hiz = 0;
  private isOran = 0;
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

  constructor(private readonly tuval: HTMLCanvasElement, kok: HTMLElement, private readonly k: Kayit, private readonly kaydet: (k: Kayit) => void) {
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
    s.add(this.dukkan.g, this.emu.g);
    (['kazima', 'kopuk', 'yikama', 'parlatma'] as Islem[]).forEach((i, n) => {
      this.aletler[i] = new Alet(i, -1.35 + n * 0.9, 4.42, DUVAR_Z + 0.1, s);
    });

    this.titret(k.ayar.titresim);
    this.ses = new Ses(k.ayar);
    this.arayuz = new Arayuz(kok, k.ayar, (a) => { this.ses.ayarla(a); this.titret(a.titresim); this.kaydet(k); }, () => { this.ses.uyandir(); this.ses.tak(); titresim.vur(); });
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
        this.ses.uyandir();
        this.durdu = false;
        this.sonKare = 0;
      }
    });
    addEventListener('pointerdown', () => this.ses.uyandir(), { capture: true });
  }

  private titret(v: boolean): void { titresim.acik = v; }

  /** Ağır işler splash çizilirken yapılır; aralarda kare bırakılır. */
  async hazirla(): Promise<void> {
    const ara = () => new Promise((c) => setTimeout(c, 0));
    const is = this.k.is, sirada = is?.esya ?? this.siradaki();
    await ara();
    this.yuzey(sirada);
    await ara();
    this.esyaKur(sirada, is?.tohum ?? this.yeniTohum(), is?.adim ?? 0, is?.veri ?? null);
    await ara();
    for (const b of this.k.raf) this.rafaDiz(b.esya);
    this.bakisKur(BAKIS.dukkan, true);
    this.g.grup.visible = false;
    await ara();
    this.r.compile(this.sahne, this.kamera);
    this.kare(performance.now());
  }

  basla(): void {
    this.r.setAnimationLoop((t) => this.kare(t));
    if (this.k.is) {
      this.esyaKoy(LEGENDE, true);
      if (this.k.is.adim >= this.g.esya.islemler.length) this.karsilastir();
      else {
        this.hal = 'dukkan';
        this.arayuz.dugmeler({ yazi: tr.devam, is: () => this.tezgaha() });
      }
    } else if (SIRA.some((e) => !this.k.raf.some((b) => b.esya === e))) this.musteriGelsin();
    else this.bosDukkan();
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

  private siradaki(): string {
    const yeni = SIRA.find((e) => !this.k.raf.some((b) => b.esya === e));
    if (yeni) return yeni;
    return [...this.k.raf].sort((a, b) => a.kac - b.kac)[0].esya;
  }

  private yeniTohum(): number { return 1 + Math.floor(Math.random() * 1e9); }

  private yuzey(id: string): Yuzey {
    let y = this.yuzeyler.get(id);
    if (!y) this.yuzeyler.set(id, (y = new Yuzey(ESYALAR[id].yamalar)));
    return y;
  }

  private esyaKur(id: string, tohum: number, adim: number, veri: string | null): void {
    const e = ESYALAR[id], kir = new Kir(this.yuzey(id), tohum);
    if (adim >= e.islemler.length) kir.parlat();
    else if (veri) kir.yukle(e.islemler[adim], b64Oku(veri) ?? new Uint8Array());
    else kir.baslat(e.islemler[adim]);
    if (this.g) this.g.yokEt();
    this.g = new EsyaGorunum(e, kir, this.ince);
    this.g.grup.rotation.order = 'XYZ';
    this.esyaId = id;
    this.yaw = e.durus;
    this.pitch = 0.12;
    this.yawHiz = this.pitchHiz = 0;
    this.donus = null;
    this.sahne.add(this.g.grup);
  }

  private esyaKoy(p: THREE.Vector3, hemen = false, boy = 1): void {
    this.g.grup.visible = true;
    this.esyaHedef.copy(p);
    this.esyaBoyH = boy;
    if (hemen) { this.esyaYer.copy(p); this.esyaBoy = boy; }
  }

  private bosDukkan(): void {
    this.hal = 'dukkan';
    this.bakisKur(BAKIS.dukkan);
    this.arayuz.geriGoster(false);
    this.arayuz.kartGoster(null);
    this.arayuz.karsilastir(false);
    this.arayuz.dugmeler({ yazi: tr.raf, ikinci: true, is: () => this.rafaBak() }, { yazi: tr.zil, is: () => this.zil() });
  }

  private zil(): void {
    if (this.hal !== 'dukkan' || this.k.is) return;
    this.hal = 'bos';
    this.arayuz.dugmeler();
    this.arayuz.notGoster(null);
    this.dukkan.zilCal();
    this.ses.zil();
    titresim.vur();
    this.sonra(0.7, () => {
      this.esyaKur(this.siradaki(), this.yeniTohum(), 0, null);
      this.musteriGelsin();
    });
  }

  private musteriGelsin(): void {
    this.hal = 'gelis';
    this.bakisKur(BAKIS.dukkan);
    this.tasiyor = true;
    this.emu.gel();
    this.esyaKoy(new THREE.Vector3(6, 1.6, -1.3), true, 0.72);
  }

  private dertAnlat(): void {
    const m = tr.esya[this.esyaId], yine = this.k.raf.some((b) => b.esya === this.esyaId);
    this.hal = 'dert';
    this.tasiyor = false;
    this.esyaKoy(LEGENDE);
    this.sonra(0.35, () => { this.ses.tok(); titresim.vur(); this.tozKalk(new THREE.Vector3(0, 0.3, 0.6), 5); });
    this.sonra(0.55, () => {
      this.emu.soyle(1.7);
      this.ses.emu();
      this.arayuz.soyle(m.musteri, yine ? m.yine : m.dert);
      this.arayuz.dugmeler({ yazi: tr.tezgaha, is: () => {
        this.k.is = { esya: this.esyaId, tohum: this.g.kir.tohum, adim: 0, veri: null };
        this.kaydet(this.k);
        this.tezgaha();
      } });
    });
  }

  private tezgaha(): void {
    this.hal = 'tezgah';
    this.arayuz.soyle('', null);
    this.arayuz.dugmeler();
    this.arayuz.geriGoster(true);
    this.emu.git();
    this.bakisKur(BAKIS.tezgah);
    this.esyaKoy(TEZGAH_YER);
    this.cevirHedef(this.g.esya.durus, 0.28);
    this.eldeki = null;
    this.bosta = 0;
    this.ogretT = 0;
    this.adimGoster();
  }

  private adimGoster(): void {
    const i = this.g.kir.islem;
    this.arayuz.metreGoster(tr.islem[i]);
    this.arayuz.metreYaz(this.g.kir.oran);
    this.dukkan.suAyarla(i === 'yikama' ? 0.04 + 0.17 * this.g.kir.oran : 0, this.g.kir.oran);
    if (i !== 'kazima') this.pullar.temizle();
  }

  private adimBitti(): void {
    const is = this.k.is!, l = this.g.esya.islemler;
    this.eldeki = null;
    this.kip = 'yok';
    this.sizinti = [];
    this.ses.bitti(is.adim);
    titresim.vur();
    is.adim++;
    is.veri = null;
    this.ogretT = 0;
    this.arayuz.elGoster(null);
    this.arayuz.notGoster(null);
    this.parla(8);
    if (is.adim === 1) this.ogren('kazima');
    if (is.adim < l.length) {
      this.g.kir.baslat(l[is.adim]);
      this.adimGoster();
      this.cevirHedef(this.g.esya.durus, 0.28);
    } else {
      this.arayuz.metreGoster(null);
      this.arayuz.geriGoster(false);
      this.bitisT = 0;
      this.cevirHedef(this.g.esya.durus + Math.PI * 2, 0.3, 0.55);
      this.sonra(0.15, () => this.ses.tamam());
      this.sonra(1.9, () => this.karsilastir());
    }
    this.kaydet(this.k);
  }

  private karsilastir(): void {
    this.hal = 'karsi';
    this.bitisT = -1;
    this.dukkan.suAyarla(0, 1);
    this.pullar.temizle();
    this.bakisKur(BAKIS.karsi);
    this.esyaKoy(TEZGAH_YER);
    this.cevirHedef(this.g.esya.durus, 0.3);
    this.arayuz.karsilastir(true);
    this.arayuz.geriGoster(false);
    this.arayuz.dugmeler({ yazi: tr.teslim, is: () => this.teslim() });
  }

  private teslim(): void {
    this.hal = 'teslim';
    this.arayuz.karsilastir(false);
    this.arayuz.dugmeler();
    this.bakisKur(BAKIS.dukkan);
    this.esyaKoy(LEGENDE);
    this.cevirHedef(this.g.esya.durus, 0.12);
    this.emu.gel();
  }

  private tesekkur(): void {
    const m = tr.esya[this.esyaId], yine = this.k.raf.some((b) => b.esya === this.esyaId);
    this.hal = 'bos';
    this.emu.soyle(1.9);
    this.ses.emu();
    this.arayuz.soyle(m.musteri, yine ? m.yineTeslim : m.teslim);
    this.arayuz.dugmeler({ yazi: tr.rafa, is: () => this.rafaKoy() });
  }

  private rafaKoy(): void {
    this.arayuz.soyle('', null);
    this.arayuz.dugmeler();
    this.emu.git();
    const id = this.esyaId, eski = this.k.raf.some((b) => b.esya === id);
    const b = rafaKoy(this.k, id, this.g.kir.tohum, new Date().toISOString().slice(0, 10));
    this.kaydet(this.k);
    this.dukkan.rafDolu(this.k.raf.length);
    if (eski) this.rafAg.get(id)!.visible = false;
    const y = this.rafKonum(this.k.raf.indexOf(b), id);
    this.hal = 'rafaGit';
    this.bakisKur(BAKIS.raf);
    this.sonra(0.45, () => this.esyaKoy(y.clone().add(new THREE.Vector3(0, 0.25, 0.5)), false, RAF_BOY));
    this.sonra(1.35, () => this.esyaKoy(y, false, RAF_BOY));
    this.sonra(1.75, () => {
      this.ses.tok();
      titresim.vur();
      this.tozKalk(new THREE.Vector3(y.x, y.y - 0.35, y.z + 0.3), 6, 0.5);
      this.rafaDiz(id);
      this.g.grup.visible = false;
      this.rafaBak();
    });
  }

  private rafaBak(): void {
    if (this.hal === 'gelis' || this.hal === 'dert') return;
    this.hal = 'raf';
    this.arayuz.notGoster(this.k.raf.length ? tr.rafIpucu : null, 3500);
    this.arayuz.dugmeler();
    this.arayuz.kartGoster(null);
    this.arayuz.karsilastir(false);
    this.arayuz.geriGoster(true);
    this.bakisKur(BAKIS.raf);
  }

  private detay(id: string): void {
    const b = this.k.raf.find((x) => x.esya === id)!, m = tr.esya[id];
    if (this.k.is) return;
    this.hal = 'detay';
    this.ses.tak();
    titresim.vur();
    if (this.esyaId !== id || !this.g.kir.bitti || this.g.kir.islem !== 'parlatma') this.esyaKur(id, b.tohum, 99, null);
    const a = this.rafAg.get(id)!;
    a.visible = false;
    this.esyaKoy(a.position, true, RAF_BOY);
    this.esyaKoy(DETAY_YER);
    this.yaw = this.g.esya.durus;
    this.pitch = 0;
    this.cevirHedef(this.g.esya.durus, 0.28);
    this.bakisKur(BAKIS.detay);
    this.arayuz.notGoster(null);
    this.arayuz.karsilastir(true, true);
    const t = b.tarih ? new Date(`${b.tarih}T12:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    this.arayuz.kartGoster({ ad: m.ad, hikaye: m.hikaye, alt: [m.musteri, t, tr.kacKez(b.kac)].filter(Boolean).join('  ·  ') });
  }

  private geriDon(): void {
    this.arayuz.notGoster(null);
    this.arayuz.elGoster(null);
    if (this.hal === 'detay') {
      const a = this.rafAg.get(this.esyaId)!;
      this.arayuz.kartGoster(null);
      this.arayuz.karsilastir(false);
      this.esyaKoy(a.position, false, RAF_BOY);
      this.cevirHedef(this.g.esya.durus, 0);
      this.hal = 'bos';
      this.bakisKur(BAKIS.raf);
      this.sonra(0.5, () => { a.visible = true; this.g.grup.visible = false; this.ses.tok(); this.rafaBak(); });
    } else if (this.hal === 'raf') this.bosDukkan();
    else if (this.hal === 'tezgah') {
      this.yarimiSakla();
      this.eldeki = null;
      this.kip = 'yok';
      this.hal = 'dukkan';
      this.arayuz.geriGoster(false);
      this.arayuz.metreGoster(null);
      this.dukkan.suAyarla(0, 1);
      this.bakisKur(BAKIS.dukkan);
      this.esyaKoy(LEGENDE);
      this.cevirHedef(this.g.esya.durus, 0.12);
      this.arayuz.dugmeler({ yazi: tr.devam, is: () => this.tezgaha() });
    }
  }

  private yarimiSakla(): void {
    const is = this.k.is;
    if (!is || this.hal !== 'tezgah' || is.adim >= this.g.esya.islemler.length || this.g.kir.oran === 0) return;
    is.veri = b64Yaz(this.g.kir.sakla());
    this.kayitT = 0;
    this.kaydet(this.k);
  }

  // --- Raf ----------------------------------------------------------------

  private rafKonum(sira: number, id: string): THREE.Vector3 {
    const p = rafYeri(sira), y = this.yuzey(id);
    p.y += (ESYALAR[id].merkez[1] - y.min[1]) * RAF_BOY;
    p.x += 0.02;
    return p;
  }

  private rafaDiz(id: string): void {
    let a = this.rafAg.get(id);
    if (!a) {
      const e = ESYALAR[id];
      a = new THREE.Mesh(esyaGeometrisi(e, null, 0.42, false), this.rafMal);
      a.scale.setScalar(RAF_BOY);
      a.rotation.y = e.durus;
      a.castShadow = true;
      a.userData.id = id;
      this.rafAg.set(id, a);
      this.sahne.add(a);
    }
    a.position.copy(this.rafKonum(this.k.raf.findIndex((b) => b.esya === id), id));
    a.visible = true;
    this.dukkan.rafDolu(this.k.raf.length);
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
    if (b === BAKIS.dukkan) this.bakH.hedef.y -= 0.8 * THREE.MathUtils.smoothstep(this.kamera.aspect, 0.48, 0.56);
    this.bakH.yer.set(0, Math.sin(b.egim) * d, Math.cos(b.egim) * d).add(this.bakH.hedef);
    if (hemen) { this.bakS.hedef.copy(this.bakH.hedef); this.bakS.yer.copy(this.bakH.yer); }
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

  /** Görünen yüz bittiyse eşya kendiliğinden en kirli yüzünü döner. */
  private kirliYuzuBul(): void {
    const k = this.g.kir, s = k.gorunen(this.bakYon(this.yaw, this.pitch));
    const acele = k.oran > IPUCU;
    if (!acele && s.kalan / (s.tum || 1) > 0.14) return;
    let en = 0, y = 0, p = 0;
    for (let i = 0; i < 16; i++) for (const q of [-0.75, 0.25, 0.95]) {
      const a = this.yaw + (i / 16) * Math.PI * 2, g = k.gorunen(this.bakYon(a, q));
      const uz = Math.abs(Math.atan2(Math.sin(a - this.yaw), Math.cos(a - this.yaw)));
      const puan = g.kalan * (1 - 0.06 * uz) * (q === 0.25 ? 1.12 : 1);
      if (puan > en) { en = puan; y = a; p = q; }
    }
    if (en < 0.002 || (acele && s.kalan * 1.5 > en)) return;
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
    return this.isinKur(x, y).intersectObject(this.g.vekil, false)[0] ?? null;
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
    if (this.hal === 'tezgah' && this.bitisT < 0) {
      const v = this.vur(e.clientX, e.clientY - this.pay) ?? this.vur(e.clientX, e.clientY);
      if (v && !this.g.kir.tamamlaniyor) {
        if (!this.eldeki) this.aletAl(this.g.kir.islem);
        this.kip = 'is';
        this.donus = null;
        this.yawHiz = this.pitchHiz = 0;
        this.sonVurus = null;
        return;
      }
      const l = Object.values(this.aletler), h = this.isinKur(e.clientX, e.clientY).intersectObjects(l.map((a) => a.hedef), false)[0];
      if (h) {
        const a = l.find((q) => q.hedef === h.object)!;
        if (a.islem === this.g.kir.islem) { if (this.eldeki !== a.islem) this.aletAl(a.islem); } else if (this.eldeki !== a.islem) {
          a.uyar();
          this.arayuz.notGoster(tr.once_alet[this.g.kir.islem], 1500);
        }
        return;
      }
      this.kip = 'cevir';
    } else if (this.hal === 'karsi' || this.hal === 'detay') this.kip = 'cevir';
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
    if (this.kip === 'is') { this.bosta = 0; if (this.kayitT > 2) this.yarimiSakla(); }
    this.kip = 'yok';
    this.sonVurus = null;
    if (!dokunus) return;
    const i = this.isinKur(e.clientX, e.clientY);
    if (this.hal === 'dukkan') {
      if (i.intersectObject(this.dukkan.zilHedef)[0]) this.zil();
      else if (!this.k.is && i.intersectObject(this.dukkan.rafHedef)[0]) { this.ses.tak(); this.rafaBak(); }
    } else if (this.hal === 'raf') {
      const h = i.intersectObjects([...this.rafAg.values()].filter((a) => a.visible), false)[0];
      if (h) this.detay(h.object.userData.id as string);
    }
  }

  private aletAl(i: Islem): void {
    this.eldeki = i;
    this.aletler[i].kopuklu(true);
    this.ses.tak();
    titresim.vur();
    this.bosta = 0;
    if (this.k.is!.adim > 0) this.ogren('alet');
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

  private readonly v1 = new THREE.Vector3();
  private readonly v2 = new THREE.Vector3();

  private esyaNokta(d: THREE.Vector3): V3 {
    const l = this.g.grup.worldToLocal(this.v1.copy(d)), m = this.g.esya.merkez;
    return [l.x + m[0], l.y + m[1], l.z + m[2]];
  }
  private dunyaNokta(p: V3): THREE.Vector3 { return this.g.grup.localToWorld(this.g.yerel(p)); }
  private dunyaYon(n: V3): THREE.Vector3 { return new THREE.Vector3(...n).applyQuaternion(this.g.grup.quaternion); }

  private calis(dt: number): void {
    const k = this.g.kir, i = this.imlec, f = FIRCA[k.islem];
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
      w += m;
      const guc = m * f.yol + (dt * f.sure) / adet;
      if (guc > 0) {
        // Sona doğru fırça sezdirmeden genişler; kimse son lekeyi aramasın.
        const son = THREE.MathUtils.smoothstep(k.oran, 0.8, 0.93);
        toplam += k.damga(p, n, f.r * (1 + son * 0.6), guc * (1 + son), (q) => this.pulKop(q, yon));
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
    const yesil = q.ton > 0.52;
    const at = (b: number, dag: number) => {
      const r = () => Math.random() - 0.5;
      if (yesil && Math.random() < 0.8) renk.setHSL(0.43, 0.32, 0.36 + Math.random() * 0.16);
      else renk.setHSL(0.055 + Math.random() * 0.02, 0.6, 0.17 + Math.random() * 0.16);
      const h = n.clone().multiplyScalar(1.3 + Math.random() * 1.3).addScaledVector(yon, 0.6 + Math.random() * 1.6);
      h.z *= 0.3; h.x *= 0.7;
      h.x += r() * dag; h.y += 0.9 + r() * dag; h.z += r() * dag * 0.6 + 0.15;
      this.pullar.at(p.clone().addScaledVector(n, 0.04), h, b, 6, renk);
    };
    at(0.024 + boy * 0.036, 1);
    if (Math.random() < 0.75) at(0.012 + Math.random() * 0.012, 2.2);
    if (Math.random() < 0.4) at(0.008 + Math.random() * 0.01, 2.8);
    if (Math.random() < 0.2) this.toz.at(p.addScaledVector(n, 0.08), 0.35, 0.8, n.multiplyScalar(0.25), yesil ? 0xa9bfa6 : 0xc79a72);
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
    if (this.isOran > 0.25 && Math.random() < dt * 14) this.kopukSic(this.temas, this.temasN);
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
    const k = this.k.ogrenildi, kir = this.g.kir, adim = this.k.is!.adim;
    if (this.kip !== 'yok') {
      if (this.ogretT > 0) { this.arayuz.elGoster(null); this.arayuz.notGoster(null); }
      this.ogretT = -1.2;
      if (this.cevirdi) this.ogren('cevir');
      return;
    }
    if (kir.tamamlaniyor || this.bitisT >= 0) return;
    const once = this.ogretT;
    this.ogretT += dt;
    if (this.ogretT < 0.9) return;
    const t = this.z;
    let ne: 'kazima' | 'alet' | 'cevir' | null = null;
    if (adim === 0 && !k.includes('kazima')) { if (kir.oran > 0.05) this.ogren('kazima'); else ne = 'kazima'; } else if (adim > 0 && !this.eldeki && !k.includes('alet')) ne = 'alet';
    else if (!k.includes('cevir') && kir.oran > 0.12) ne = 'cevir';
    if (!ne) return;
    if (once < 0.9) this.arayuz.notGoster(tr.ogret[ne]);
    if (ne === 'alet') {
      const a = this.aletler[kir.islem].asili, p = this.ekran(this.v2.set(a.x, a.y + 0.5, a.z));
      this.arayuz.elGoster({ x: p.x, y: p.y + 7 * Math.sin(t * 4) }, Math.sin(t * 4) < 0);
    } else if (ne === 'kazima') {
      const p = this.ekran(TEZGAH_YER);
      this.arayuz.elGoster({ x: p.x - 28 + 62 * Math.sin(t * 3), y: p.y + 24 + 16 * Math.sin(t * 6) }, true);
    } else {
      const f = (t * 0.55) % 1, p = this.ekran(this.v2.set(0, 0.35, 1.2));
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
      this.esyaHedef.set(this.emu.g.position.x, 1.62 + this.emu.g.position.y, -1.25);
      if (this.tasiyor) this.esyaYer.copy(this.esyaHedef);
      if (this.emu.geldi) this.dertAnlat();
    } else if (this.hal === 'teslim' && this.emu.geldi) this.tesekkur();
    this.arayuz.balonYeri(this.ekran(this.v2.copy(this.emu.basYeri).setY(this.emu.basYeri.y + 0.62)).y - 18);

    this.esyaGuncelle(dt);
    if (this.hal === 'tezgah') this.tezgahKare(dt);
    else this.ses.surt(null, 0, 0, dt);
    this.aletKare(dt);

    // Önce/sonra sınırı; oyuncu dokunana kadar kendiliğinden bir kez gezinir.
    const bol = (this.hal === 'karsi' || this.hal === 'detay');
    this.bolT = bol ? this.bolT + dt : 0;
    if (bol && !this.arayuz.bolmeDegisti) this.arayuz.bol(0.43 + 0.3 * Math.sin(this.bolT * 1.5) * Math.exp(-this.bolT * 0.32));
    this.g.d.bolme.value = bol ? this.arayuz.bolme * this.r.domElement.width : -1;

    this.g.guncelle(dt);
    this.dukkan.guncelle(dt);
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
    g.position.copy(this.esyaYer).add(this.sars);
    g.position.y += Math.sin(this.z * 1.3) * 0.018 * suz;
    g.rotation.set(this.pitch - this.sars.y * 0.9, this.yaw + this.sars.x * 0.9, 0);
    g.scale.setScalar(this.esyaBoy);
    g.updateMatrixWorld(true);
  }

  private tezgahKare(dt: number): void {
    const k = this.g.kir;
    this.kayitT += dt;
    if (this.kip === 'is' && !k.tamamlaniyor && this.bitisT < 0) {
      this.calis(dt);
      this.bosta = 0;
    } else {
      this.hiz *= Math.exp(-14 * dt);
      this.vurdu = false;
      this.bosta += dt;
      if (this.kip === 'yok' && !this.donus && this.eldeki && this.bosta > 0.4 && this.bosta - dt <= 0.4 && this.bitisT < 0 && !k.tamamlaniyor) this.kirliYuzuBul();
    }
    this.sizdir(dt);
    if (k.ilerlet(dt, (q) => this.pulKop(q, new THREE.Vector3(0, 0.3, 0)))) this.adimBitti();
    this.arayuz.metreYaz(k.oran);
    this.ses.surt(this.hiz > 0.02 ? k.islem : null, this.hiz, this.isOran, dt);
    if (k.islem === 'yikama') this.dukkan.suAyarla(0.04 + 0.17 * k.oran, k.oran ** 1.6);

    this.ipucu += ((k.oran > IPUCU && !k.tamamlaniyor && this.bitisT < 0 ? 1 : 0) - this.ipucu) * Math.min(1, dt * 3);
    const u = this.g.d.ipucu.value, i = this.ipucu;
    u.set(k.islem === 'kazima' ? i : 0, k.islem === 'kopuk' ? i : 0, k.islem === 'yikama' ? i : 0, k.islem === 'parlatma' ? i : 0);
    const isl = this.g.d.islak;
    isl.value += ((k.islem === 'yikama' && k.oran > 0 ? 1 : 0) - isl.value) * Math.min(1, dt * (k.islem === 'yikama' ? 3 : 0.55));
    if (this.bitisT >= 0) {
      const o = this.bitisT;
      this.bitisT += dt;
      if (Math.floor(o * 5) !== Math.floor(this.bitisT * 5) && this.bitisT < 1.6) this.parla(4);
    } else if (this.k.is) this.ogret(dt);
  }

  private readonly elYer = new THREE.Vector3();
  private readonly elYon = new THREE.Vector3();
  private readonly gozYon = new THREE.Vector3();
  private aletKare(dt: number): void {
    const goz = this.gozYon.copy(this.kamera.position).sub(this.esyaYer).normalize();
    for (const a of Object.values(this.aletler)) {
      if (a.islem !== this.eldeki || this.hal !== 'tezgah') {
        a.kopuklu(false);
        a.panoda(dt, this.z, this.hal === 'tezgah' && !this.eldeki && this.bitisT < 0 && a.islem === this.g.kir.islem);
        continue;
      }
      if (this.kip === 'is' && this.vurdu) {
        this.elYer.copy(this.temas).addScaledVector(this.temasN, 0.02);
        // Sap sağ alta, ele doğru uzanır; yüzeye göre biraz yatar.
        this.elYon.set(0.62, -0.42, 0.25).addScaledVector(goz, 0.55).addScaledVector(this.temasN, a.islem === 'parlatma' ? 1.7 : 0.55);
        if (a.islem === 'kazima') this.elYon.x += 0.1 * Math.sin(this.z * 55) * this.hiz;
        a.tut(this.elYer, this.elYon, goz, dt, true);
      } else if (this.kip === 'is') {
        const r = this.isinKur(this.imlec.x, this.imlec.y - this.pay).ray;
        r.at(r.origin.distanceTo(this.esyaYer) - 1.1, this.elYer);
        a.tut(this.elYer, this.elYon.set(0.62, -0.42, 0.25).addScaledVector(goz, 0.55), goz, dt, true);
      } else {
        // Dinlenirken sağ altta bekler.
        this.elYer.set(0.72, 0.62 + Math.sin(this.z * 1.9) * 0.02, 1.45);
        if (a.islem === 'yikama') this.elYer.x -= 0.2;
        a.tut(this.elYer, this.elYon.set(0.42, -0.35, 0.6), goz, dt, false);
      }
    }
  }

  /** Geliştirme denemeleri için; yayın paketinde kullanılmaz. */
  durum() {
    return { hal: this.hal, islem: this.g.kir.islem, oran: this.g.kir.oran, eldeki: this.eldeki, yaw: this.yaw, pitch: this.pitch, uc: this.r.info.render.triangles, cagri: this.r.info.render.calls, raf: this.k.raf.length, esya: this.ekran(this.esyaYer), donuyor: !!this.donus };
  }
  rafEkran(): { x: number; y: number } { return this.ekran(rafYeri(0).setY(RAF_Y[1] + 0.35)); }
}

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
