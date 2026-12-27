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
- Mağaza görselleri baştan tasarlandı (8 kare, iki dil, iki boy). 1.0 reklamsız çıkacağı için mağaza metinleri, gizlilik sayfası ve Usta Kart maddeleri reklamsıza uyarlandı.
- Sağ altta alet yuvası: aleti bırakınca tek parmak eşyayı çevirir, geri alınca iş sürer (kullanıcı iPhone'da eşyayı çeviremediğini bildirdi). 102 sürümüne girmeli.
- Çeşit: iki yeni iş. Etiket sökme 11 eşyada, tokmakla göçük düzeltme 9 eşyada (sandığın 12 eşyasından 7'sinde). İş listesi değişen eşyanın eski sürümden yarım kaydı baştan başlar.
- Bit Pazarı modu (26 Aralık 2026): 50 tür, 170 biçim. Kullanıcı isteğiyle `main`'e alındı; `main`'den alınacak ilk derlemeye girer. 14 eşya botla baştan sona bitirildi, 170 biçimin hepsine katalogda bakıldı. Mağaza metninde anlatılıyor; pazarın olmadığı 101 ve 102 bu yüzden mağazaya gönderilmesin.
- 27 Aralık 2026, kullanıcının iPhone'da 103'ü denerken saydıkları (103'te yok, 104'te var): aleti oyuncu seçer, tornavida ortada, leğende biriken pas, fiyatı oyuncu söyler, sandıkta günde 3 müşteri, kendiliğinden Usta Kart ekranı yerine pazar tanıtımı, gümüş kilidi, herkese açık süsler (8 duvar, bayrak, balık), boş raf yazısı, rafta beş küçük dükkân parçası, yenilenen müşteri metinleri, malzemeye göre köpük ve bez sesi, splash'ta üç vuruş, oyuncunun eline göre ayar, ilk ay indirimi desteği, EmuFit düzeninde tam ekran Usta Kart sayfası. `magaza/abonelik_inceleme.png` yeni ekranla çekildi; App Store Connect'teki üç aboneliğe henüz yüklenmedi.
- Splash'taki EMU logosunu yassıltan sınıf çakışması düzeltildi (süs rozeti de `.kilit` adını taşıyordu; hata 103'te yok). `test/splash.test.ts` splash sınıflarıyla çakışan stil yazılınca kalır.
- `npm test` geçiyor.

## Kalan
Kullanıcıda:
1. Yükleme Codemagic'ten yapılıyor (`codemagic.yaml`; Apple anahtarı orada "EmuFit ASC" adıyla kayıtlı). `emutamir_yayin` grubunda `REVENUECAT_IOS_KEY` girili. GitHub'daki `iOS TestFlight` akışı yedek; onun 8 secret'ı boş.
   - AdMob hesabı geçersiz trafik nedeniyle geçici askıda (25 Aralık 2026'da görüldü; süresi Google'ın e-postasında). Kimlikler girilmezse uygulama reklamsız derlenir. Askı kalkınca `ADMOB_APP_ID_IOS`, `ADMOB_REWARDED_IOS`, `ADMOB_INTERSTITIAL_IOS` aynı gruba eklenecek. Kendi reklamına tıklama, denemede test cihazı kullan. Reklam eklentisi gerçek birimi yalnız App Store kurulumunda açar; TestFlight'ta Google'ın test reklamı çıkar (`ReklamGuvenligi`, 101 sürümünde yok).
   - Codemagic'e uygulama eklendi; `com.emutamir.app` profili (`emutamir_appstore`, 15 Aralık 2027'ye kadar) oluşturuldu ve sertifikayla eşleşti. İlk derleme (1.0, 101; `35b4f78`, reklamsız) 25 Aralık 2026'da TestFlight'a yüklendi ve işlendi; iç test grubu `emugroup`.
2. 104'ü iPhone'da denemek. İletişim bilgileri girildi, inceleme notu reklamsız ve pazarlı hâliyle kaydedildi (27 Aralık 2026).

App Store Connect'te yapılanlar (27 Aralık 2026): 32 mağaza görseli yüklendi, TR/EN açıklamalar reklamsız ve pazarlı hâliyle kaydedildi, gizlilik yanıtları yayınlandı. Üç aboneliğin açıklaması, inceleme görseli (`node arac/abonelik_cek.mjs`) ve notu reklamsıza çevrildi.

Sonra:
3. 103 (`c8db93b`; Bit Pazarı, alet yuvası, etiket, göçük, gerçek sesler) 27 Aralık 2026'da TestFlight'a yüklendi, işlendi ve App Store sürümüne (1.0) bağlandı. 104 (`2bad23a`) aynı gün Codemagic'ten Apple'a hatasız yüklendi; App Store Connect oturumu kapalı olduğundan işlenmesi ve `emugroup`'a düşmesi görülmedi, sürüme bağlı olan hâlâ 103.
4. Üç abonelik sürümle birlikte "Add for Review" ile ekleniyor; bu düğmeye ve gönderime yalnız kullanıcı denemeden sonra "gönder" deyince basılır.
5. Mağaza görsellerinde Bit Pazarı ve alet yuvası yok; görseller 26 Aralık'tan önce çekildi.

## Denenmedi
- Yeni kazıma, bez ve splash sesleri kulakla dinlenmedi; yalnız ölçüldü. Kullanıcı beğenmezse yeni bez kaydı gerekir (indirmeden önce sor).
- "Müşteri başına 2-3 eşya" isteği yapılmadı.
- İlk ay indirimi App Store Connect'te kurulmadı (adımlar `magaza/metinler.md`); gerçek mağaza cevabıyla denenmedi.
- Gerçek iPhone: kare hızı, açılış süresi, ses, titreşim, bildirim (izin penceresi ve 18.30 haberi). Tarayıcıda bildirim gitmez, yalnız ayar değişir.
- Gerçek reklam ve satın alma. Tarayıcıda ikisi de örnektir.
- Düzeltmeden sonra parlatma görüntüsüne 8 eşyada gözle bakıldı: cezve, bisiklet zili, fotoğraf makinesi, gaz lambası, kahve değirmeni, telefon, terazi, ütü. Diğerlerinde yalnız testler var. Kullanıcı başka bir eşyada bozulma görürse adını sor.
- Günün işi tarayıcıda lamba ile baştan sona (adımlar kodla geçilerek) denendi; saat, daktilo, tramvay ve telefon tek adımda görüldü. Reklamla erken bölüm deneme reklamıyla baştan sona denendi. Kalan bölümlerin görüntüsüne ve İngilizce ekranına bakılmadı.

## Sıradaki adım
104'ün TestFlight'ta işlendiğine bak ve sürüme bağla; App Store Connect'te açıklama, tanıtım metni ve inceleme notunu `magaza/metinler.md`'ye göre, üç aboneliğin inceleme görselini `magaza/abonelik_inceleme.png` ile güncelle (hepsi kullanıcı onayıyla). Kullanıcı 104'ü iPhone'da denesin. "Gönder" derse abonelikleri sürüme ekle ve incelemeye yolla.
