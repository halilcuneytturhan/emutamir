# Emu Tamir

Eski eşyaları temizleyip onardığın, süresiz ve kaybetmesiz 3D oyun (iOS, App Store). Emu Technologies ailesinden; marka dili EmuAstro ve Emu Kent ile aynı.

## Kullanıcıyla çalışma
- Türkçe, samimi konuş. Kullanıcı isim, tasarım ve oyun kararlarını sana bıraktı: **tasarım sorusu sorma, karar ver ve yap.**
- İstediği: insanların hiç düşünmeden oynayacağı, abone olmak isteyeceği, güzel görünen ve "yapay zekâ işi" gibi durmayan bir oyun.
- Yarım ya da "yakında" özellik bırakma. App Store'a gönderim, ücretli işlem, fiyat ve gizli anahtarlar kullanıcıda.

## Teknoloji
Vite + TypeScript + Three.js + Capacitor (iOS, SPM); Emu Kent ile aynı kurulum. Arayüz HTML/CSS, sahne WebGL.
Kayıt `@capacitor/preferences`, titreşim `@capacitor/haptics`, abonelik RevenueCat (`@revenuecat/purchases-capacitor`). Hesap ve reklam yok.
Dikey ekran, tek elle oynanır. Hedef 60 fps; piksel oranı en çok 2.
Komutlar: `npm run dev`, `npm test`, `npm run build`. `npm run ios` iOS projesiyle birlikte (7. adım) gelecek.

## Durum
- [x] Marka: `brand/logo.py` → `public/brand/*`, `brand/ikon_1024.png`, `brand/splash_2732.png`. Örnek kare: `brand/splash_ornek.png`
- [x] Yazı tipleri: `public/fonts` (Baloo 2, Figtree)
- [x] 1. Kurulum: Vite, TypeScript, Three.js, vitest
- [x] 2. **Dikey dilim: tek eşya (bakır cezve), pas kazıma + köpük + yıkama + parlatma.** Bu his iyi olmadan içerik üretme
- [x] 3. Splash, dükkân ekranı, raf, kayıt, öğretici
- [ ] 4. Kalan işlemler ve 12 eşyalık başlangıç koleksiyonu
- [ ] 5. Usta Kart (abonelik), ayarlar, TR/EN
- [ ] 6. 8 haftalık koli (haftada 3 eşya)
- [ ] 7. iOS projesi, ikon seti, TestFlight akışı, gizlilik sayfası, mağaza metinleri
- [ ] 8. Baştan sona oynayarak test, ekran görüntüleri

### Kodun düzeni
- `src/sim`: yüzey atlası (`yuzey`), kir ve işlemler (`kir`), kayıt. `src/esya`: eşya modelleri, saf fonksiyon; `hepsi.ts` sırayı tutar.
- `src/sahne`: three tarafı. `src/oyun.ts`: akış, girdi, kamera. `src/arayuz`: HTML. `src/metin/tr.ts`: bütün metinler.
- Maske işlemcide tutulur (512², `Kir.maske`), değişen satırlar GPU'ya yüklenir; geri okuma yoktur. Fırça 3B uzaklıkla çalışır.
- Yeni eşya: `cezve.ts` gibi yamalar yaz, `hepsi.ts`e ve `tr.ts`e ekle. `agirlik: 0` yerler kendiliğinden temizlenir.
- Görünen yüz bitince eşya kirli yüzünü kendisi döner; %80'den sonra fırça genişler.
- Yeni eşya kalmayınca zil, eski müşteriyi aynı eşyayla geri getirir.
- Henüz gerçek iPhone'da denenmedi: kare hızı, açılış süresi (hedef 2,5 sn), ses ve titreşim cihazda ayarlanacak.

## Oyun
Akış: müşteri emu gelir, eşyayı bırakır ve iki cümlelik derdini anlatır → tezgâhta işlemler → önce/sonra karşılaştırması → müşteri teslim alır ya da "sende kalsın" der → raf.
Süre, can, puan cezası ve başarısızlık yok. Bir eşya 2-4 dakika sürer; yarıda çıkılırsa kaldığı yerden devam eder.

### İşlemler (her eşya 4-6 tanesini kullanır)
| İşlem | Hareket | Geri bildirim |
|---|---|---|
| Pas kazıma | sürt | pul pul dökülen parçacık, tırtıklı titreşim |
| Köpük | sür | kabaran köpük |
| Yıkama | bas ve gezdir | akan kirli su, giderek berraklaşır |
| Vida | çevir | diş diş tık |
| Parça takma | sürükle, bırak | mıknatıs gibi oturur |
| Boya | sür | ıslaktan mata kurur |
| Parlatma | daire çiz | yansıma açılır, parıltı |

- Eşya iki parmakla döner; boş alandan tek parmakla da döner.
- Bir işlem %96'ya gelince kalan kısım kendiliğinden tamamlanır. Oyuncuya son lekeyi arattırma; %85'ten sonra kalan lekeler hafifçe parlar.
- Kir, UV uzayında maske dokusudur: fırça ışınla bulunan UV'ye damgalanır, malzeme gölgelendiricisi temiz ve paslı yüzeyi maskeye göre karıştırır. Yüzde, küçültülmüş maskeden hesaplanır (her karede tam okuma yapma). UV dikişlerinde fırça kesilmemeli.
- Mantık (`src/sim`) DOM ve three içermez, vitest ile sınanır.

### Başlangıç koleksiyonu: "Dedenin Sandığı"
Bakır cezve, transistörlü radyo, gaz lambası, daktilo, kömürlü ütü, çalar saat, kahve değirmeni, çevirmeli telefon, bisiklet zili, fotoğraf makinesi, dikiş makinesi, teneke oyuncak tramvay.

### Haftalık koliler (ilk 8)
Mutfak, Okul Yılları, Balıkçı Barınağı, Plakçı, Bakkal, Berber, Lunapark, Tren Garı.
Eşyalarda gerçek marka, logo ya da tanınan bir ürünün birebir tasarımı kullanılmaz.

### Müşteriler ve metin
- Müşterilerin hepsi emu, adları ve huyları var, geri gelirler: Nuri Emu (maç hastası), Şükran Hanım (her şeyi "daha dün aldım" der), Kaptan Rıfat, küçük Defne, antikacı Hikmet (hep pazarlık eder).
- Ton: kısa, kuru mizah, günlük Türkçe. Örnek, radyo: "Maç anlatırken sustu. 1987'den beri skoru bilmiyorum."
- Yasak: ünlem yağmuru, "Harika iş!" gibi genel övgü, motivasyon cümlesi, emoji.
- İngilizce metin çeviri gibi durmaz; şaka tutmuyorsa İngilizcesi yeniden yazılır.

## Usta Kart (abonelik)
- **Ücretsiz:** başlangıç koleksiyonu, ardından günde 1 eşya. Biten eşyalar hep oyuncuda kalır.
- **Usta Kart:** sınırsız tamir, her hafta yeni koli, özel aletler, dükkân süsleri. Haftalık ve yıllık seçenek; fiyatlar mağazadan okunur, koda yazılmaz.
- İlk teklif en erken 3. eşyadan sonra gösterilir. Kapat düğmesi baştan görünür. Yenilenme koşulu, fiyat, geri yükleme, gizlilik ve şartlar bağlantıları ekranda. Sahte geri sayım ve sahte indirim yok.
- Abonelik biterse ilerleme silinmez, yalnız yeni abone içeriği kapanır.
- Mağazada "her hafta yeni koli" vaadi, yalnız hazır koliler kadar verilebilir. 8 koli bitmeden yayına çıkma.

## Görsel dil
- Renkler: kiremit `#86261A` (splash zemini), açık kiremit `#BE4228`, altın `#F6B840`, krem `#FFF0D6`, ceviz `#5A3524`, usta tulumu mavisi `#2F5D8A` (az, vurgu için).
- Yazı: başlık Baloo 2, metin Figtree. Emoji ikon yok, SVG çiz. Mor-mavi geçişler, cam kartlar ve parlayan kenarlıklar yok.
- Dükkân: ahşap tezgâh, delikli alet panosu, pencereden giren öğleden sonra ışığı, havada toz. Aletler panodan alınır, menüden değil.
- Eşyalar kodla üretilen, yumuşak kenarlı, oyuncağımsı ama malzemesi gerçek duran modeller: bakır, emaye, ceviz, pirinç. Parlayan metal için ortam haritası şart.
- Raf: biten eşyalar yan yana durur, dokununca hikâyesi ve önce/sonrası açılır.

### Splash (EmuAstro standardı)
Zemin düz `#86261A`, native splash ile aynı. Sıra: paslı EMU ve paslı yay (`layer_emu_pas`, `layer_arc_pas`) → soldan sağa eğik silme ile temizleri (`layer_emu`, `layer_arc`) açılır → "— TAMİR —" belirir → altın yükleme çubuğu dolar. Arkada `cark.png` yavaş döner. Toplam en çok 2,5 sn; dokununca geçilir. "Hareketi azalt" açıksa çark dönmez.

## Ses
Oyunun yarısı ses. Kazıma, köpük, su, vida ve parlatma sesleri parmak hızına göre değişir; WebAudio ile kodda üretilir. Müzik çok hafif, ayrı kapatılır. Oyun sessizken de eksiksiz oynanır.

## Yayın
- `halilcuneytturhan/emuastro` deposundaki `.github/workflows/ios-testflight.yml` akışını Capacitor'a uyarla (imzasız arşiv + bulut imzalama).
  Secret'lar: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `APPLE_TEAM_ID`, `REVENUECAT_IOS_KEY`. Değerlerini kullanıcı girer; koda ya da sohbete yazılmaz.
- Önerilen paket kimliği: `com.emutamir.app`. "Emu Tamir" adı App Store Connect'te alınarak kesinleşir.
