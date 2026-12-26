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
- Bit Pazarı modu (26 Aralık 2026): 50 tür, 170 biçim. Kullanıcı isteğiyle `main`'e alındı; `main`'den alınacak ilk derlemeye girer. 14 eşya botla baştan sona bitirildi, 170 biçimin hepsine katalogda bakıldı. Mağaza metnine (`magaza/metinler.md`) eklendi, App Store Connect'e geçirilmedi; pazarın olmadığı bir sürüme (101) bu satırlar konmasın.
- 498 test geçiyor (`npm test`).

## Kalan
Kullanıcıda:
1. Yükleme Codemagic'ten yapılıyor (`codemagic.yaml`; Apple anahtarı orada "EmuFit ASC" adıyla kayıtlı). `emutamir_yayin` grubunda `REVENUECAT_IOS_KEY` girili. GitHub'daki `iOS TestFlight` akışı yedek; onun 8 secret'ı boş.
   - AdMob hesabı geçersiz trafik nedeniyle geçici askıda (25 Aralık 2026'da görüldü; süresi Google'ın e-postasında). Kimlikler girilmezse uygulama reklamsız derlenir. Askı kalkınca `ADMOB_APP_ID_IOS`, `ADMOB_REWARDED_IOS`, `ADMOB_INTERSTITIAL_IOS` aynı gruba eklenecek. Kendi reklamına tıklama, denemede test cihazı kullan. Reklam eklentisi gerçek birimi yalnız App Store kurulumunda açar; TestFlight'ta Google'ın test reklamı çıkar (`ReklamGuvenligi`, 101 sürümünde yok).
   - Codemagic'e uygulama eklendi; `com.emutamir.app` profili (`emutamir_appstore`, 15 Aralık 2027'ye kadar) oluşturuldu ve sertifikayla eşleşti. İlk derleme (1.0, 101; `35b4f78`, reklamsız) 25 Aralık 2026'da TestFlight'a yüklendi ve işlendi; iç test grubu `emugroup`.
2. App Store Connect → sürüm sayfası → App Review Information: ad, soyad, telefon, e-posta. Boşken inceleme notu da kaydedilemiyor; oradaki not hâlâ eski, reklamlı hâli. Alanlar dolunca `magaza/metinler.md`'deki reklamsız not geçirilecek.

App Store Connect'te yapılanlar (25 Aralık 2026): 32 mağaza görseli yüklendi, TR/EN açıklamalar reklamsız hâliyle kaydedildi, gizlilik yanıtları yayınlandı. Aylık aboneliğin iki dildeki kısa açıklaması "Reklamsız" sözünden arındırıldı.

Sonra:
3. Haftalık ve yıllık aboneliğin açıklamasını da değiştir: "Sınırsız tamir, yeni koliler, pirinç aletler" / "Unlimited repairs, new crates, brass tools".
4. Üç abonelikte inceleme görselini `magaza/abonelik_inceleme.png` ile yenile, inceleme notundan "Removes ads" sözünü çıkar. Aylıkta görsel yüklemesi yarıda kesildi, önce ona bak.
5. 102 Apple'a yüklendi ama `afc4eae`'den derlendi: alet yuvası, etiket sökme, göçük düzeltme, Bit Pazarı ve gerçek sesler içinde yok. Mağazaya 103 gitmeli: Codemagic'te `main`'den derle, sürüme bağla, iPhone'da dene.
   103 bağlanınca `magaza/metinler.md`'deki pazarlı açıklamaları ve inceleme notunu App Store Connect'e geçir; oradaki açıklamalar şimdilik pazarsız.
6. Üç abonelik sürümle birlikte "Add for Review" ile ekleniyor; bu düğmeye ve gönderime yalnız kullanıcı denemeden sonra "gönder" deyince basılır.

## Denenmedi
- Gerçek iPhone: kare hızı, açılış süresi, ses, titreşim, bildirim (izin penceresi ve 18.30 haberi). Tarayıcıda bildirim gitmez, yalnız ayar değişir.
- Gerçek reklam ve satın alma. Tarayıcıda ikisi de örnektir.
- Düzeltmeden sonra parlatma görüntüsüne 8 eşyada gözle bakıldı: cezve, bisiklet zili, fotoğraf makinesi, gaz lambası, kahve değirmeni, telefon, terazi, ütü. Diğerlerinde yalnız testler var. Kullanıcı başka bir eşyada bozulma görürse adını sor.
- Günün işi tarayıcıda lamba ile baştan sona (adımlar kodla geçilerek) denendi; saat, daktilo, tramvay ve telefon tek adımda görüldü. Reklamla erken bölüm deneme reklamıyla baştan sona denendi. Kalan bölümlerin görüntüsüne ve İngilizce ekranına bakılmadı.

## Sıradaki adım
Codemagic'te 103'ü derle; App Store Connect oturumu açıkken yukarıdaki 3, 4 ve 5. Kullanıcı 103'ü denesin, bulduğu eksikleri düzelt.
