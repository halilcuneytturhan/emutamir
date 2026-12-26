# Emu Tamir: devam notu

Son güncelleme: 26 Aralık 2026. Oyunun kuralları ve kodun düzeni `CLAUDE.md`'de.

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
- Arayüz yenilendi (26 Aralık 2026): eski tamirci dükkânı görünümü, yeni yazı tipleri ve kendi ikonlarımız. Yerleşim, metin ve kurallar aynı. 390 ve 320 genişlikte tarayıcıda bakıldı; iPhone'da denenmedi. `magaza/ekran` görselleri eski yazı tipiyle ve eski görünümle duruyor, yeniden çekilmeli.
- Alet seçimi düzeltildi (26 Aralık 2026, kullanıcı bildirdi): raspa ekran dışında kalıyordu, alet bırakılınca panoya dokunmak işe yaramıyordu, kalkışı gelmeyen parmak işi kilitliyordu. Tarayıcıda dokunmayla denendi (390 ve 320 genişlik), iPhone'da denenmedi.
- 498 test geçiyor (`npm test`).

## Kalan
Kullanıcıda:
1. Yükleme Codemagic'ten yapılıyor (`codemagic.yaml`; Apple anahtarı orada "EmuFit ASC" adıyla kayıtlı). `emutamir_yayin` grubunda `REVENUECAT_IOS_KEY` girili. GitHub'daki `iOS TestFlight` akışı yedek; onun 8 secret'ı boş.
   - AdMob hesabı geçersiz trafik nedeniyle geçici askıda (25 Aralık 2026'da görüldü; süresi Google'ın e-postasında). Kimlikler girilmezse uygulama reklamsız derlenir. Askı kalkınca `ADMOB_APP_ID_IOS`, `ADMOB_REWARDED_IOS`, `ADMOB_INTERSTITIAL_IOS` aynı gruba eklenecek. Kendi reklamına tıklama, denemede test cihazı kullan. Reklam eklentisi gerçek birimi yalnız App Store kurulumunda açar; TestFlight'ta Google'ın test reklamı çıkar (`ReklamGuvenligi`, 101 sürümünde yok).
   - Codemagic'e uygulama eklendi; `com.emutamir.app` profili (`emutamir_appstore`, 15 Aralık 2027'ye kadar) oluşturuldu ve sertifikayla eşleşti. İlk derleme (1.0, 101; `35b4f78`, reklamsız) 25 Aralık 2026'da TestFlight'a yüklendi ve işlendi; iç test grubu `emugroup`.
2. App Store Connect'te inceleme iletişim bilgileri.
3. App Privacy yanıtlarını yayınlama onayı. Yanıtlar dolduruldu, yayınlanmadı; onay gelmeden yayınlama.

Sonra:
4. Codemagic'te 102'yi derle, sürüme 101 yerine onu bağla, iPhone'da dene.
5. Üç aboneliği sürüme ekle. İncelemeye yalnız kullanıcı açıkça isteyince gönder.

## Denenmedi
- Gerçek iPhone: kare hızı, açılış süresi, ses, titreşim, bildirim (izin penceresi ve 18.30 haberi). Tarayıcıda bildirim gitmez, yalnız ayar değişir.
- Gerçek reklam ve satın alma. Tarayıcıda ikisi de örnektir.
- Düzeltmeden sonra parlatma görüntüsüne 8 eşyada gözle bakıldı: cezve, bisiklet zili, fotoğraf makinesi, gaz lambası, kahve değirmeni, telefon, terazi, ütü. Diğerlerinde yalnız testler var. Kullanıcı başka bir eşyada bozulma görürse adını sor.
- `magaza/metinler.md`'ye dükkân, bildirim ve günün işi cümleleri eklendi; App Store Connect'teki metinlere henüz geçirilmedi.
- Günün işi tarayıcıda lamba ile baştan sona (adımlar kodla geçilerek) denendi; saat, daktilo, tramvay ve telefon tek adımda görüldü. Reklamla erken bölüm deneme reklamıyla baştan sona denendi. Kalan bölümlerin görüntüsüne ve İngilizce ekranına bakılmadı.

## Sıradaki adım
Kullanıcı oyunu deniyor, bulduğu eksikleri düzelt. App Store Connect'te görselleri, metinleri ve sürümü (102) yenile, abonelikleri ekle. Kullanıcı 25 Aralık 2026'da gönderimi istedi; iletişim bilgileri ve gizlilik yayını onayı eksik.
