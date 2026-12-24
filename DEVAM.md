# Emu Tamir: devam notu

Son güncelleme: 24 Aralık 2026. Oyunun kuralları ve kodun düzeni `CLAUDE.md`'de.

## Yapılan
- Oyun tamam: 36 eşya, raf, koliler, Usta Kart, reklam, TR/EN.
- App Store Connect kaydı, üç abonelik, AdMob ve RevenueCat kurulu. Fiyatlar: haftalık ₺29,99, aylık ₺109,99, yıllık ₺899,99.
- Ana sayfa eklendi; ilk açılış dahil her açılışta splash'tan sonra çıkar. Raf ve eşya kartında "Sıradaki müşteri" düğmesi var; önceden tamirden sonra oyuncu ne yapacağını bulamıyordu.
- Parlatma bozulmaları düzeltildi: cezvenin çekiç izleri ve iç tabanı, vida başları, telefon kordonu, eşyanın içine giren bez.
- 205 test geçiyor (`npm test`).

## Kalan
Kullanıcıda:
1. 8 GitHub secret (hiçbiri girilmedi): `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `APPLE_TEAM_ID`, `REVENUECAT_IOS_KEY`, `ADMOB_APP_ID_IOS`, `ADMOB_REWARDED_IOS`, `ADMOB_INTERSTITIAL_IOS`.
2. App Store Connect'te inceleme iletişim bilgileri.
3. App Privacy yanıtlarını yayınlama onayı. Yanıtlar dolduruldu, yayınlanmadı; onay gelmeden yayınlama.

Sonra:
4. `iOS TestFlight` akışını çalıştır, iPhone'da dene.
5. Üç aboneliği sürüme ekle. İncelemeye yalnız kullanıcı açıkça isteyince gönder.

## Denenmedi
- Gerçek iPhone: kare hızı, açılış süresi, ses, titreşim.
- Gerçek reklam ve satın alma. Tarayıcıda ikisi de örnektir.
- Düzeltmeden sonra parlatma görüntüsüne 8 eşyada gözle bakıldı: cezve, bisiklet zili, fotoğraf makinesi, gaz lambası, kahve değirmeni, telefon, terazi, ütü. Diğerlerinde yalnız testler var. Kullanıcı başka bir eşyada bozulma görürse adını sor.
- Mağazadaki raf görseli yeni düğmeden önce çekildi; ana sayfanın mağaza görseli yok.

## Sıradaki adım
Kullanıcı oyunu deniyor, bulduğu eksikleri düzelt. Anahtarlar girilince `iOS TestFlight` çalıştır.
