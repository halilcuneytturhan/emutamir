# Emu Tamir: devam notu

Son güncelleme: 25 Aralık 2026. Oyunun kuralları ve kodun düzeni `CLAUDE.md`'de.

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
- 228 test geçiyor (`npm test`).

## Kalan
Kullanıcıda:
1. 8 GitHub secret (hiçbiri girilmedi): `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `APPLE_TEAM_ID`, `REVENUECAT_IOS_KEY`, `ADMOB_APP_ID_IOS`, `ADMOB_REWARDED_IOS`, `ADMOB_INTERSTITIAL_IOS`.
2. App Store Connect'te inceleme iletişim bilgileri.
3. App Privacy yanıtlarını yayınlama onayı. Yanıtlar dolduruldu, yayınlanmadı; onay gelmeden yayınlama.

Sonra:
4. `iOS TestFlight` akışını çalıştır, iPhone'da dene.
5. Üç aboneliği sürüme ekle. İncelemeye yalnız kullanıcı açıkça isteyince gönder.

## Denenmedi
- Gerçek iPhone: kare hızı, açılış süresi, ses, titreşim, bildirim (izin penceresi ve 18.30 haberi). Tarayıcıda bildirim gitmez, yalnız ayar değişir.
- Gerçek reklam ve satın alma. Tarayıcıda ikisi de örnektir.
- Düzeltmeden sonra parlatma görüntüsüne 8 eşyada gözle bakıldı: cezve, bisiklet zili, fotoğraf makinesi, gaz lambası, kahve değirmeni, telefon, terazi, ütü. Diğerlerinde yalnız testler var. Kullanıcı başka bir eşyada bozulma görürse adını sor.
- Mağazadaki raf görseli yeni düğmeden önce çekildi; ana sayfanın mağaza görseli yok. Görsellerde yeni dükkân eşyaları da yok.
- `magaza/metinler.md`'ye dükkân, bildirim ve günün işi cümleleri eklendi; App Store Connect'teki metinlere henüz geçirilmedi.
- Günün işi tarayıcıda lamba ile baştan sona (adımlar kodla geçilerek) denendi; saat, daktilo, tramvay ve telefon tek adımda görüldü. Reklamla erken bölüm deneme reklamıyla baştan sona denendi. Kalan bölümlerin görüntüsüne ve İngilizce ekranına bakılmadı.

## Sıradaki adım
Kullanıcı oyunu deniyor, bulduğu eksikleri düzelt. Anahtarlar girilince `iOS TestFlight` çalıştır.
