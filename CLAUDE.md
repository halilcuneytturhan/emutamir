# Emu Tamir

Eski eşyaları temizleyip onardığın, süresiz ve kaybetmesiz 3D oyun (iOS, App Store). Emu Technologies ailesinden; marka dili EmuAstro ve Emu Kent ile aynı.

## Kullanıcıyla çalışma
- Türkçe, samimi konuş. Kullanıcı isim, tasarım ve oyun kararlarını sana bıraktı: **tasarım sorusu sorma, karar ver ve yap.**
- İstediği: insanların hiç düşünmeden oynayacağı, abone olmak isteyeceği, güzel görünen ve "yapay zekâ işi" gibi durmayan bir oyun.
- Yarım ya da "yakında" özellik bırakma. App Store'a gönderim, ücretli işlem, fiyat ve gizli anahtarlar kullanıcıda.

## Teknoloji
Vite + TypeScript + Three.js + Capacitor (iOS, SPM); Emu Kent ile aynı kurulum. Arayüz HTML/CSS, sahne WebGL.
Kayıt `@capacitor/preferences`, titreşim `@capacitor/haptics`, bildirim `@capacitor/local-notifications`, abonelik RevenueCat (`@revenuecat/purchases-capacitor`), reklam AdMob (`src/reklam.ts` + `plugins/reklam`, resmî SDK). Hesap yok.
Dikey ekran, tek elle oynanır. Hedef 60 fps; piksel oranı en çok 2.
Komutlar: `npm run dev`, `npm test`, `npm run build`, `npm run ios` (Mac'te: derler, eşitler, Xcode'u açar). Capacitor CLI Node 24 ister.

## Durum
Son durum, kalanlar ve sıradaki adım: `DEVAM.md`.

- [x] Marka: `brand/logo.py` → `public/brand/*`, `brand/ikon_1024.png`, `brand/splash_2732.png`. Örnek kare: `brand/splash_ornek.png`
- [x] Yazı tipleri: `public/fonts` (Baloo 2, Figtree)
- [x] 1. Kurulum: Vite, TypeScript, Three.js, vitest
- [x] 2. **Dikey dilim: tek eşya (bakır cezve), pas kazıma + köpük + yıkama + parlatma.** Bu his iyi olmadan içerik üretme
- [x] 3. Splash, dükkân ekranı, raf, kayıt, öğretici
- [x] 4. Kalan işlemler ve 12 eşyalık başlangıç koleksiyonu
- [x] 5. Usta Kart (abonelik), ayarlar, TR/EN
- [x] 6. 8 haftalık koli (haftada 3 eşya)
- [x] 6b. Reklam: günlük hak bitince ödüllü reklam (+1 eşya, günde 3), iş bitip dükkâna dönünce geçiş reklamı
- [x] 7. iOS projesi, ikon seti, TestFlight akışı, gizlilik sayfası, mağaza metinleri
- [x] 8. Baştan sona oynayarak test, ekran görüntüleri (`magaza/ekran/6.9` 1320×2868, `magaza/ekran/6.3` 1206×2622; `arac/ekran_cek.mjs` + `ekran_kur.mjs` üretir: üstte başlığı taşıyan dükkân tentesi, altta oyun). 36 eşya tarayıcıda botla bitirildi; iPhone denemesi bekliyor
- [x] 9. Paneller (24 Aralık 2026): App Store Connect kaydı (metinler, görseller, yaş 4+, ücretsiz, 145 ülke; AB, Çin, Güney Kore ve Vietnam kapalı), "Usta Kart" grubu ve üç abonelik, AdMob uygulaması, iki reklam birimi ve GDPR mesajı, RevenueCat projesi (`usta` hakkı, `default` teklif)
- [ ] 10. Kalan: App Privacy yanıtlarını yayınla, inceleme iletişim bilgileri, Codemagic'te `iOS TestFlight` çalıştır (`codemagic.yaml`), iPhone'da reklam ve satın alma denemesi, abonelikleri sürüme ekle, incelemeye gönder

### Kodun düzeni
- `src/sim`: yüzey atlası (`yuzey`), fırçalı işler (`kir`), vida ve parça (`elisi`), kayıt, erişim kuralları (`erisim`: günlük hak, koli takvimi, teklif zamanı).
- `src/esya`: eşya modelleri, saf fonksiyon. `kit.ts` parçaları kurar, `sandik.ts` ve `koliler.ts` eşyaları tanımlar, `hepsi.ts` sırayı ve müşterileri tutar.
- `src/sahne`: three tarafı. `src/oyun.ts`: akış, girdi, kamera. `src/arayuz`: HTML (`sayfalar.ts`: ayarlar, koliler, Usta Kart, süsler). `src/magaza.ts`: RevenueCat, hak adı `usta`.
- `src/metin/tr.ts`, `en.ts`: bütün metinler, aynı anahtarlar. Dil değişince sayfa yenilenir.
- `docs/`: gizlilik (oyun da aynı dosyayı gösterir) ve destek sayfası, GitHub Pages için. `magaza/metinler.md`: mağaza metinleri ve abonelik kurulumu.
- Geliştirmede `?magaza=1` örnek fiyatla, `?magaza=usta` abone olarak açar. `/arac/katalog.html` bütün eşyaları yan yana çizer.
- Maske işlemcide tutulur (512², `Kir.maske`), değişen satırlar GPU'ya yüklenir; geri okuma yoktur. Fırça 3B uzaklıkla çalışır.
- Yeni eşya: `Kit` ile kur, `hepsi.ts`e ve iki dilin metnine ekle, `node arac/kucuk.cjs` ile küçük resmini çiz. Testler vida, parça ve boyanın yerinde olduğunu, her yüzeyin bittiğini denetler. `agirlik: 0` yerler kendiliğinden temizlenir.
- Görünen yüz bitince eşya kirli yüzünü kendisi döner; %80'den sonra fırça genişler.
- %85'ten sonra çalışılan her saniye bitiş eşiğini indirir (`Kir.sabret`); parmağın ulaşamadığı leke işi kilitlemez.
- Ana sayfa (`Arayuz.ev`, `Oyun.evAc`) dükkânın kendisidir: tabela, ilerleme, büyük düğme, Raf / Koliler / Usta Kart. İlk açılış dahil her açılışta splash'tan sonra bu sayfa gelir. Geri oku her yerden buraya döner.
- Büyüyen dükkân (`sim/ilerleme.ts`, `sahne/oduller.ts`): her tamir (tekrarlar dahil) sayılır, 10 ödül ve 5 rütbe bu sayıdan çıkar, ayrıca kaydedilmez. Ödüller ücretsiz ve kalıcıdır; Usta Kart süslerinden ayrıdır. Eşik değiştirirken kimsenin elindekini geri alma.
- Aleti oyuncu seçer (`Oyun.secmeli`, `aletSec`): fırçalı işler, vida ve tokmakta metre soru sorar (`metin.sor`), panodaki doğru alet alınmadan iş başlamaz. Yanlış alet sallanır ve nedenini söyler, ceza yoktur; 6 saniye ya da iki yanlıştan sonra doğrusu sallanır. Yarım işe dönünce alet elde gelir. Takma ve etikette seçim yok.
- Kazınan pas leğende birikir (`Dukkan.pasAyarla`), kazıma bitince oyuncu dokunup boşaltır (`Oyun.legenBosalt`).
- Ücreti oyuncu söyler (`sim/ucret.ts`, `Oyun.fiyatSor`): hem müşteriye hem Hikmet'e satışta. İlk gösterilen fiyat hep kabul edilir, en geç üçüncü sözde son fiyat gelir. Ücret bir kez alınır (`YarimIs.odendi`).
- Oyuncunun eline göre ayar (`sim/ritim.ts`): yalnız baştan yapılan fırçalı işte parmağın eşyada geçen süresi ölçülür; fırça en çok %10 daralır, %16 genişler. Oyuncuyu reklama ya da karta itmek için kullanılmaz.
- Süsler (`sim/sus.ts`): 8 duvar, bayrak, ampul, kedi, balık. 3 duvar ve bayrak herkese açık. Kilitliye dokununca dükkânda denenir (`Oyun.susDene`), kaydedilmez.
- Raftaki dükkân parçaları (`Dukkan.rafSusKur`): saksı, kaktüs, defterler, kavanozlar, bezler. Az sayıda, tamir eşyasına benzemez (kullanıcı ikisini karıştırmıştı, tamamen boş raf da çıplak geldi); eşya geldikçe yerini bırakır.
- Yarının müşterisi (`sim/haber.ts`, `src/bildirim.ts`): gün dolunca ana sayfada silueti çıkar. Bildirim yalnız cihazda kurulur (18.30; 1., 3., 7. gün ve koli açılan gün), günde en çok bir. İzin yalnız oyuncu düğmeye basınca istenir. Seri, ceza ve suçlayan metin yok.
- Günün işi (`sim/istek.ts`, metinler `metin/hikaye.ts`): ilk günden sonra her gün bir müşteri, raftaki bir eşyaya özel istekle gelir (renk ve pas yerine çamur, tuz, is ya da reçel). Önce 40 bölümlük hikâye (5 müşteri × 8) sırayla gelir, bitince istek raftan türetilir. Günlük haktan yer. Sandıktan sonra, sıradaki bölüm ödüllü reklamla (Usta Kart'ta reklamsız) günde bir kez öne alınır (`erkenIsi`, `erkenVer`); izlemeyene yarın aynı bölüm bedava gelir; kaçan gün bölüm kaybettirmez. Yeni eşya varsa zil önce onu getirir. Renk `BitenEsya.renk`te kalır, `boyali()` yalnız ana boyayı değiştirir. HIKAYE sırası ile metin sırası aynı kalmalı.
- Müşteri eşyayı önünde taşır: uzaklığı her eşyanın biçimine göre hesaplanır (`Emu.tasimaUzakligi`), boyna ve tüylere girmez.
- Alet eşyanın içinden geçmez: sapı engel varsa yukarı, sonra göze doğru kalkar (`sim/aletYeri.ts`, `Oyun.elYonBul`; kaba biçimler `KESIM`). Kalan değmeler görünmez: eşyaya değen alet derinliğin ön diliminde, hep eşyanın önünde çizilir (`Alet.onde`; vida hariç).
- Yansıma odasının zemini düz renk olmamalı (`sahne/ortam.ts`): parlayan eşyanın altı mat boya gibi durur.
- `Oyun.ileri` tek "devam" düğmesidir (ana sayfa, raf, eşya kartı): yarım işe döner ya da sıradaki müşteriyi çağırır. Yarım iş varken de raf gezilebilir.
- Parlak yüzeyde keskin sırt yansımayı kırar: ince kabartma, ağın birkaç köşesine yayılacak kadar yumuşak olmalı (`test/parlatma.test.ts`). Vidalar yüzeye kendiliğinden oturur (`sim/vidaYeri.ts`).
- Etiket (`sokme`, 11 eşya) ve göçük (`cekic`, 9 eşya) yerleri elle yazılmaz: `sim/yerBul.ts` tohumdan bulur, her gelişte başka yerdedir. Bu işler eşyaya eklenirken başka bir iş çıkarıldı (köpük ya da vida); eşyalar aynı sırayla ilerlemesin. Köpüksüz eşyada su isi doğrudan söker (`Kir.kopuklu`). Göçük köşe gölgelendiricisinde çöker (`GOCUK_BAS`), etiketi `sahne/etiket.ts` kıvırır. İşlerin sırası `SIRA`; yarım iş kayıtta adıyla da durur (`YarimIs.islem`).
- Bit Pazarı (`src/esya/pazar.ts`, `sim/pazar.ts`, `sahne/pazar.ts`, metinler `metin/pazar.ts`): üç eşyadan sonra ana sayfadan açılır. Ne olduğu belli olmayan çamurlu topak alınır, kabuğu tokmakla kırılır (`kabuk` işi, `sim/kabuk.ts`, `sahne/kabuk.ts`), tamir edilir, rafa konur ya da pazarlıkla Hikmet'e satılır. 50 tür, 170 biçim (`pazar.ts` ve `pazar2.ts`). Bütün türler bir kez çıkmadan hiçbiri yinelenmez; yinelenen başka biçim ve renkte gelir (nadir gümüş, %8, aynı biçime denk gelebilir).
- Pazar eşyasının kimliği her şeyini söyler: `pz_<tür>_<kaçıncı>_<tohum>`; `esyaBul` ikisini de çözer. Yeni tür listenin sonuna eklenir; sıra, biçim sayısı ya da renk hesabı değişirse oyuncunun rafındaki eşya değişir. Hepsi `/arac/pazar.html`de adlarıyla görünür; defter resimlerini `arac/kucuk.cjs` çizer.
- Pazar eşyaları `k.pazar.raf`ta durur, `k.raf`a girmez (koleksiyon, günün işi ve koliler ondan türer). Tamir sayısına girerler. Ücretsiz günde bir topak, Usta Kart'ta sınırsız; ilk gümüş herkese, sonrakiler Usta Kart'a ayrılır (`nadirKilitli`), tezgâhta hep alınabilecek topak kalır; müşterilerin günlük hakkından yemez, reklam yeri değildir. Akçe yalnız tamir ücreti ve satışla kazanılır, gerçek parayla satılmaz; leğen ve alet sapı alır (`MALLAR`).
- Yeni eşya kalmayınca zil, eski bir müşteriyi aynı eşyayla geri getirir.
- Henüz gerçek iPhone'da denenmedi: kare hızı, açılış süresi (hedef 2,5 sn), ses ve titreşim cihazda ayarlanacak.

## Oyun
Akış: müşteri emu gelir, eşyayı bırakır ve iki cümlelik derdini anlatır → tezgâhta işlemler → önce/sonra karşılaştırması → müşteri teslim alır ya da "sende kalsın" der → raf.
Süre, can, puan cezası ve başarısızlık yok. Bir eşya 2-4 dakika sürer; yarıda çıkılırsa kaldığı yerden devam eder.

### İşlemler (her eşya 4-6 tanesini kullanır)
| İşlem | Hareket | Geri bildirim |
|---|---|---|
| Kabuk kırma (yalnız pazar) | dokun (tokmak) | çatlayıp dökülen çamur, kuru çatırtı |
| Pas kazıma | sürt | pul pul dökülen parçacık, tırtıklı titreşim |
| Köpük | sür | kabaran köpük |
| Yıkama | bas ve gezdir | akan kirli su, giderek berraklaşır |
| Vida | çevir | diş diş tık |
| Parça takma | sürükle, bırak | mıknatıs gibi oturur |
| Etiket sökme | tut, çek | kıvrılarak kalkan kâğıt, yapışkan hışırtısı |
| Göçük düzeltme | dokun (tokmak) | sac yerine yaylanır, sesi tokluktan çınlamaya döner |
| Boya | sür | ıslaktan mata kurur |
| Parlatma | daire çiz | yansıma açılır, parıltı |

- Sağ alttaki yuva (`Oyun.yuvaBas`) aleti bırakır: tek parmak ekranın her yerinden eşyayı çevirir. Aleti geri alınca eşya o açıda kalır, iş sürer (vidada sıradaki vidaya döner). İki parmak ve boş alandan tek parmak da çevirir.
- Bir işlem %96'ya gelince kalan kısım kendiliğinden tamamlanır. Oyuncuya son lekeyi arattırma; %85'ten sonra kalan lekeler hafifçe parlar.
- Kir, UV uzayında maske dokusudur: fırça ışınla bulunan UV'ye damgalanır, malzeme gölgelendiricisi temiz ve paslı yüzeyi maskeye göre karıştırır. Yüzde, küçültülmüş maskeden hesaplanır (her karede tam okuma yapma). UV dikişlerinde fırça kesilmemeli.
- Mantık (`src/sim`) DOM ve three içermez, vitest ile sınanır.

### Başlangıç koleksiyonu: "Dedenin Sandığı"
Bakır cezve, transistörlü radyo, gaz lambası, daktilo, kömürlü ütü, çalar saat, kahve değirmeni, çevirmeli telefon, bisiklet zili, fotoğraf makinesi, dikiş makinesi, teneke oyuncak tramvay.

### Haftalık koliler (ilk 8)
Mutfak, Okul Yılları, Balıkçı Barınağı, Plakçı, Bakkal, Berber, Lunapark, Tren Garı.
Eşyalarda gerçek marka, logo ya da tanınan bir ürünün birebir tasarımı kullanılmaz.

### Müşteriler ve metin
- Müşterilerin hepsi emu, adları ve huyları var, geri gelirler: Nuri Emu (maç hastası), Şükran Hanım (her şeyi ocakta unutur), Kaptan Rıfat, küçük Defne, antikacı Hikmet (hep pazarlık eder).
- Ton: kısa, kuru mizah, günlük Türkçe. Örnek, radyo: "Maç anlatırken sustu. 1987'den beri skoru bilmiyorum."
- Yasak: ünlem yağmuru, "Harika iş!" gibi genel övgü, motivasyon cümlesi, emoji.
- İngilizce metin çeviri gibi durmaz; şaka tutmuyorsa İngilizcesi yeniden yazılır.

## Usta Kart (abonelik)
- **Ücretsiz:** başlangıç koleksiyonu (günde 3 müşteri), ardından günde 1 eşya (`GUNLUK`). Biten eşyalar hep oyuncuda kalır.
- **Usta Kart:** reklamsız, sınırsız tamir, her hafta yeni koli, özel aletler, dükkân süsleri. Haftalık, aylık ve yıllık seçenek; fiyatlar mağazadan okunur, koda yazılmaz.
- Usta Kart ekranı kendiliğinden açılmaz (kullanıcı kararı, 27 Aralık 2026): yalnız sınıra, kilitli süse ya da gümüşe takılınca ve oyuncu isteyince. 3. eşyadan sonra bunun yerine Bit Pazarı tanıtılır. İlk dönem indirimi mağazada tanımlıysa ve hesap uygunsa yazılır. Kapat düğmesi baştan görünür. Yenilenme koşulu, fiyat, geri yükleme, gizlilik ve şartlar bağlantıları ekranda. Sahte geri sayım ve sahte indirim yok.
- Ekran EmuFit üyelik ekranının düzenindedir (kullanıcı isteği, 27 Aralık 2026): tam ekran, logo, söz, yuvarlak simgeler, dönem seçici, kayan kartlar (`SayfaYoneticisi.usta`, `fiyatlar`). Ortadaki kart seçilidir; yıllık seçili açılır. Tasarruf yüzdesi mağaza fiyatından hesaplanır (`tasarruf`).
- Abonelik biterse ilerleme silinmez, yalnız yeni abone içeriği kapanır.
- Mağazada "her hafta yeni koli" vaadi, yalnız hazır koliler kadar verilebilir. 8 koli bitmeden yayına çıkma.

## Reklam (kullanıcı kararı, 24 Aralık 2026)
- Yalnız iki yer: günlük hak dolunca isteğe bağlı ödüllü reklam (sıradaki hikâye bölümü bugün gelir, o yoksa +1 eşya; toplam günde en çok 3) ve eşya rafa konup dükkâna dönülünce geçiş reklamı (ilk 3 eşyada yok, en sık 4 dakikada bir). Tamir sırasında reklam çıkmaz.
- Usta Kart varken SDK hiç başlatılmaz. Kişiselleştirilmemiş (npa=1), G derecesi, ATT istenmez; AB'de Google onay formu.
- Kimlikler koda yazılmaz: `ADMOB_APP_ID_IOS`, `ADMOB_REWARDED_IOS`, `ADMOB_INTERSTITIAL_IOS`. Kimlik yoksa reklam hiç görünmez; tarayıcıda deneme perdesi çıkar.

## Görsel dil
- Renkler: kiremit `#86261A` (splash zemini), açık kiremit `#BE4228`, altın `#F6B840`, krem `#FFF0D6`, ceviz `#5A3524`, usta tulumu mavisi `#2F5D8A` (az, vurgu için).
- Yazı: başlık Baloo 2, metin Figtree. Emoji ikon yok, SVG çiz. Mor-mavi geçişler, cam kartlar ve parlayan kenarlıklar yok.
- Dükkân: ahşap tezgâh, delikli alet panosu, pencereden giren öğleden sonra ışığı, havada toz. Aletler panodan alınır, menüden değil.
- Eşyalar kodla üretilen, yumuşak kenarlı, oyuncağımsı ama malzemesi gerçek duran modeller: bakır, emaye, ceviz, pirinç. Parlayan metal için ortam haritası şart.
- Raf: biten eşyalar yan yana durur, dokununca hikâyesi ve önce/sonrası açılır.

### Splash (EmuAstro standardı)
Zemin düz `#86261A`, native splash ile aynı. Sıra: paslı EMU ve paslı yay (`layer_emu_pas`, `layer_arc_pas`) → raspa soldan sağa pası kazır, pullar dökülür, altından temizleri (`layer_emu`, `layer_arc`) çıkar, parıltı geçer → "— TAMİR —" belirir → altın yükleme çubuğu dolar. Arkada `cark.png` yavaş döner. Toplam en çok 2,5 sn; dokununca geçilir. "Hareketi azalt" açıksa çark dönmez, temiz logo yumuşakça belirir. Yükleme ana iş parçacığını doldurur; splash'ta yalnız `transform` ve `opacity` canlandır, yoksa kare atlar. Pulları `arac/splash_pul.py` üretir.

## Ses
Oyunun yarısı ses. Kazıma, köpük, su, vida ve parlatma sesleri parmak hızına göre değişir; hepsi gerçek kayıttır (`public/ses`, üretimi `arac/ses/tamir.py`, kaynaklar `arac/ses/KAYNAK.md`). Kazıma, köpük ve bez sesi yüzeyin sertliğine göre değişir (`sim/dokunus.ts`); bez ve splash sesleri `arac/ses/turet.py` ile eldeki kayıtlardan türetilir. Döngülerin kendi vuruşu olmamalı, sesi parmak yönetir. Kodla sentez ses üretme. Müzik çok hafif, ayrı kapatılır. Oyun sessizken de eksiksiz oynanır.

## Yayın
- Yükleme Codemagic'ten: `codemagic.yaml`, değişken grubu `emutamir_yayin`. AdMob kimlikleri yoksa reklamsız derlenir. Aşağıdaki GitHub akışı yedektir.
- `halilcuneytturhan/emuastro` deposundaki `.github/workflows/ios-testflight.yml` akışını Capacitor'a uyarla (imzasız arşiv + bulut imzalama).
  Secret'lar: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `APPLE_TEAM_ID`, `REVENUECAT_IOS_KEY` ve üç AdMob kimliği. Değerlerini kullanıcı girer; koda ya da sohbete yazılmaz.
- Önerilen paket kimliği: `com.emutamir.app`. "Emu Tamir" adı App Store Connect'te alınarak kesinleşir.
