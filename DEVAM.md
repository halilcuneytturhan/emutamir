# Emu Tamir: devam notu

Son güncelleme: 27 Aralık 2026. Oyunun kuralları ve kodun düzeni `CLAUDE.md`'de.

## Yapılan
- Oyun tamam: 36 eşya, raf, koliler, Usta Kart, reklam, TR/EN.
- App Store Connect kaydı, üç abonelik, AdMob ve RevenueCat kurulu. Fiyatlar: haftalık ₺29,99, aylık ₺109,99, yıllık ₺899,99.
- Ana sayfa eklendi; ilk açılış dahil her açılışta splash'tan sonra çıkar. Raf ve eşya kartında "Sıradaki müşteri" düğmesi var; önceden tamirden sonra oyuncu ne yapacağını bulamıyordu.
- Parlatma bozulmaları düzeltildi: cezvenin çekiç izleri ve iç tabanı, vida başları, telefon kordonu, eşyanın içine giren bez.
- Büyüyen dükkân: tamir ettikçe 10 kalıcı eşya ve 5 rütbe. Ana sayfada sıradaki ödül, karta dokununca liste.
- Yarının müşterisi: gün dolunca siluetli kart, isteğe bağlı bildirim (Ayarlar → Müşteri haberi).
- Günün işi ve süren müşteri hikâyeleri: her gün bir eşya özel renk ve kirle gelir; 40 bölüm iki dilde yazıldı, sonrası türetilir. Eşya rafta yeni rengiyle durur.
- Splash: raspa soldan sağa pası kazır, altından temiz logo çıkar (yalnız transform ve opacity). Akıcılığı cihazda görülmedi.
- Ödüllü reklam hikâyeye bağlandı: sandık bittikten sonra günün işi yapılınca kartta "Reklam izle, bugün gelsin" çıkar, günde bir bölüm. Usta Kart'ta reklamsız.
- Müşteri eşyayı önünde taşır, boynuna girmez (36 eşyada ölçüldü).
- Düğmelerin dokunma alanı genişledi: basınca çöken düğmenin kenarına basış artık boşa gitmiyor.
- Eldeki alet eşyanın içinden geçmez; değen alet hep eşyanın önünde çizilir. Yalnız cezvede gözle bakıldı.
- Yansıma odasının zemini düz renk değil; parlayan eşyanın altı artık mat durmuyor. Cezve, gaz lambası ve çalar saate bakıldı.
- Siyah pas hatası düzeltildi: özel kiri olmayan eşyalarda pas simsiyah çiziliyordu (boş `Vector4`). TestFlight 101'de var, 102'de yok.
- Mağaza görselleri baştan tasarlandı (10 kare, iki dil, iki boy; 104'ün hâliyle yeniden çekildi: Bit Pazarı, kabuk kırma ve fiyat söyleme eklendi, raf karesi çıktı). 1.0 reklamsız çıkacağı için mağaza metinleri, gizlilik sayfası ve Usta Kart maddeleri reklamsıza uyarlandı.
- Sağ altta alet yuvası: aleti bırakınca tek parmak eşyayı çevirir, geri alınca iş sürer (kullanıcı iPhone'da eşyayı çeviremediğini bildirdi). 102 sürümüne girmeli.
- Çeşit: iki yeni iş. Etiket sökme 11 eşyada, tokmakla göçük düzeltme 9 eşyada (sandığın 12 eşyasından 7'sinde). İş listesi değişen eşyanın eski sürümden yarım kaydı baştan başlar.
- Bit Pazarı modu (26 Aralık 2026): 50 tür, 170 biçim. Kullanıcı isteğiyle `main`'e alındı; `main`'den alınacak ilk derlemeye girer. 14 eşya botla baştan sona bitirildi, 170 biçimin hepsine katalogda bakıldı. Mağaza metninde anlatılıyor; pazarın olmadığı 101 ve 102 bu yüzden mağazaya gönderilmesin.
- 27 Aralık 2026, kullanıcının iPhone'da 103'ü denerken saydıkları (103'te yok, 104'te var): aleti oyuncu seçer, tornavida ortada, leğende biriken pas, fiyatı oyuncu söyler, sandıkta günde 3 müşteri, kendiliğinden Usta Kart ekranı yerine pazar tanıtımı, gümüş kilidi, herkese açık süsler (8 duvar, bayrak, balık), boş raf yazısı, rafta beş küçük dükkân parçası, yenilenen müşteri metinleri, malzemeye göre köpük ve bez sesi, splash'ta üç vuruş, oyuncunun eline göre ayar, ilk ay indirimi desteği, EmuFit düzeninde tam ekran Usta Kart sayfası. `magaza/abonelik_inceleme.png` yeni ekranla çekildi ve App Store Connect'teki üç aboneliğe yüklendi.
- Splash'taki EMU logosunu yassıltan sınıf çakışması düzeltildi (süs rozeti de `.kilit` adını taşıyordu; hata 103'te yok). `test/splash.test.ts` splash sınıflarıyla çakışan stil yazılınca kalır.
- `npm test` geçiyor.

## Kalan
Kullanıcıda:
1. Yükleme Codemagic'ten yapılıyor (`codemagic.yaml`; Apple anahtarı orada "EmuFit ASC" adıyla kayıtlı). `emutamir_yayin` grubunda `REVENUECAT_IOS_KEY` girili. GitHub'daki `iOS TestFlight` akışı yedek; onun 8 secret'ı boş.
   - AdMob hesabı geçersiz trafik nedeniyle geçici askıda (25 Aralık 2026'da görüldü; süresi Google'ın e-postasında). Kimlikler girilmezse uygulama reklamsız derlenir. Askı kalkınca `ADMOB_APP_ID_IOS`, `ADMOB_REWARDED_IOS`, `ADMOB_INTERSTITIAL_IOS` aynı gruba eklenecek. Kendi reklamına tıklama, denemede test cihazı kullan. Reklam eklentisi gerçek birimi yalnız App Store kurulumunda açar; TestFlight'ta Google'ın test reklamı çıkar (`ReklamGuvenligi`, 101 sürümünde yok).
   - Codemagic'e uygulama eklendi; `com.emutamir.app` profili (`emutamir_appstore`, 15 Aralık 2027'ye kadar) oluşturuldu ve sertifikayla eşleşti. İlk derleme (1.0, 101; `35b4f78`, reklamsız) 25 Aralık 2026'da TestFlight'a yüklendi ve işlendi; iç test grubu `emugroup`.
2. 104'ü iPhone'da denemek. İletişim bilgileri girildi, inceleme notu 104'e göre kaydedildi (27 Aralık 2026).

App Store Connect'te yapılanlar (27 Aralık 2026): 40 mağaza görseli yüklendi (104'ün hâli, her dil ve boyda 10; Media Manager yükleme sırasında bir iki dakika donar, sekmeyi kapatma), TR/EN açıklamalar reklamsız ve pazarlı hâliyle kaydedildi, gizlilik yanıtları yayınlandı. Üç aboneliğin açıklaması, inceleme görseli (`node arac/abonelik_cek.mjs`) ve notu reklamsıza çevrildi.

Sonra:
3. 103 (`c8db93b`; Bit Pazarı, alet yuvası, etiket, göçük, gerçek sesler) 27 Aralık 2026'da TestFlight'a yüklendi, işlendi. 104 (`2bad23a`) aynı gün yüklendi, işlendi, `emugroup`'a düştü ve App Store sürümüne (1.0) 103'ün yerine bağlandı. TR/EN açıklama, tanıtım metni ve inceleme notu `magaza/metinler.md` ile aynı. iPhone'da denenmedi.
4. **1.0 (104) 27 Aralık 2026, 15.03'te kullanıcının onayıyla incelemeye gönderildi**, üç abonelik ve "Usta Kart" grubuyla birlikte (5 öğe, durum: Waiting for Review). Onaylanınca kendiliğinden yayına girer. İnceleme sürerken sürüme dokunma. Sonraki sürümde grup ve her abonelik ayrı ayrı kendi sayfasından taslağa eklenir.

## Denenmedi
- Yeni kazıma, bez ve splash sesleri kulakla dinlenmedi; yalnız ölçüldü. Kullanıcı beğenmezse yeni bez kaydı gerekir (indirmeden önce sor).
- "Müşteri başına 2-3 eşya" isteği yapılmadı.
- İlk ay indirimi App Store Connect'te kurulmadı (adımlar `magaza/metinler.md`); gerçek mağaza cevabıyla denenmedi.
- Gerçek iPhone: kare hızı, açılış süresi, ses, titreşim, bildirim (izin penceresi ve 18.30 haberi). Tarayıcıda bildirim gitmez, yalnız ayar değişir.
- Gerçek reklam ve satın alma. Tarayıcıda ikisi de örnektir.
- Düzeltmeden sonra parlatma görüntüsüne 8 eşyada gözle bakıldı: cezve, bisiklet zili, fotoğraf makinesi, gaz lambası, kahve değirmeni, telefon, terazi, ütü. Diğerlerinde yalnız testler var. Kullanıcı başka bir eşyada bozulma görürse adını sor.
- Günün işi tarayıcıda lamba ile baştan sona (adımlar kodla geçilerek) denendi; saat, daktilo, tramvay ve telefon tek adımda görüldü. Reklamla erken bölüm deneme reklamıyla baştan sona denendi. Kalan bölümlerin görüntüsüne ve İngilizce ekranına bakılmadı.

## Sıradaki adım
Apple'ın cevabını bekle (App Store Connect → App Review; en çok 48 saat diyor). Ret gelirse gerekçeyi oku, düzelt, yeni derlemeyle yeniden gönder (yine kullanıcı onayıyla). Bu arada kullanıcı 104'ü TestFlight'tan iPhone'da denesin, özellikle satın almayı.
