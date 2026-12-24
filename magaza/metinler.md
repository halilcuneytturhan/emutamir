# App Store metinleri

Bağlantılar GitHub Pages açılınca çalışır (Settings → Pages → Deploy from a branch → varsayılan dal, `/docs`).

- Gizlilik: `https://halilcuneytturhan.github.io/emutamir/gizlilik.html`
- Destek: `https://halilcuneytturhan.github.io/emutamir/destek.html`
- Şartlar: Apple standart EULA
- Paket kimliği: `com.emutamir.app` · Kategori: Oyunlar → Simülasyon, Gündelik

## Türkçe

**Ad (30):** Emu Tamir: Eski Eşya Onarımı

**Alt başlık (30):** Pası kazı, parlat, rafa koy

**Tanıtım metni (170):** Şükran Hanım cezveyi “daha dün” almış. Pasını kazı, köpükle, yıka, parlat. Süre yok, kaybetmek yok; raf senin.

**Anahtar kelimeler (100):** onarım,restorasyon,temizlik,rahatlatıcı,pas,antika,sakin,parlatma,yıkama,boyama,asmr,vida,usta,3d

**Açıklama:**

Dedenin dükkânı artık sende. Kapıdan biri giriyor, elinde paslı bir şey, dilinde uzun bir hikâye. Eşyayı tezgâha koy, gerisi parmağında.

Pası kazırsın, pul pul leğene dökülür. Köpük kabarır, su önce kararır, sonra durulur. Vidayı çevirir, kopan parçayı yerine oturtur, boyayı tazelersin. Bez geçtikçe metal parlar. Sonunda önceki haline bir daha bakarsın, inanmazsın.

• 36 eşya: cezve, radyo, gaz lambası, daktilo, gramofon, semaver, lokomotif ve başkaları
• Yedi iş: kazıma, köpük, yıkama, vida, parça takma, boya, parlatma
• Huyu suyu belli müşteriler: 1987’den beri skoru bekleyen Nuri Emu, her şeyi dün almış Şükran Hanım, hep pazarlık eden Hikmet
• Süre yok, can yok, kaybetmek yok
• Biten eşya rafta durur; dokun, hikâyesini oku, önceki haline bak
• Hesap yok, reklam yok, internetsiz de oynanır

ÜCRETSİZ
12 eşyalık Dedenin Sandığı baştan sona ücretsiz. Sonra her gün bir eşya tamir edebilirsin.

USTA KART
İsteğe bağlı abonelik, haftalık ya da yıllık. Sınırsız tamir, haftada bir açılan 8 koli (üçer eşya), pirinç alet takımı ve dükkân süsleri.
Ödeme, onayladığında Apple hesabından alınır. Dönem bitmeden en az 24 saat önce iptal edilmezse abonelik aynı tutarla yenilenir. App Store hesabındaki Abonelikler’den yönetir, iptal edersin. Abonelik biterse tamir ettiklerin sende kalır.

Gizlilik: https://halilcuneytturhan.github.io/emutamir/gizlilik.html
Şartlar: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

## English

**Name (30):** Emu Tamir: Fix & Restore

**Subtitle (30):** Scrape rust, polish, display

**Promotional text (170):** Mrs Shukran bought that coffee pot “just yesterday”. Scrape it, soap it, rinse it, shine it. No timer, no losing, and a shelf that’s all yours.

**Keywords (100):** restoration,repair,relaxing,cleaning,rust,antique,calm,asmr,polish,wash,paint,satisfying,cozy,3d

**Description:**

Grandad’s repair shop is yours now. Someone walks in with something rusty and a long story about it. Put it on the bench. The rest is up to your finger.

Rust comes off in flakes and rattles into the basin. Foam puffs up. The water runs brown, then clear. Turn the screws, snap the missing part back in, freshen the paint. Metal starts to gleam wherever the cloth goes. Then slide back to what it looked like before.

• 36 items: coffee pot, radio, oil lamp, typewriter, gramophone, samovar, locomotive and more
• Seven jobs: scraping, foaming, rinsing, screws, fitting parts, painting, polishing
• Regulars with habits: Nuri has been waiting for a score since 1987, Mrs Shukran bought everything yesterday, Hikmet always haggles
• No timer, no lives, no losing
• Finished items stay on your shelf; tap one for its story and its “before”
• No account, no ads, works offline

FREE
Grandad’s Trunk, all 12 items, is free from start to finish. After that you can fix one item a day.

WORKSHOP PASS
An optional weekly or yearly subscription: unlimited repairs, 8 crates of three items with one opening each week, the brass tool set and shop decorations.
Payment is charged to your Apple account when you confirm. The subscription renews at the same price unless you cancel at least 24 hours before the period ends. Manage or cancel under Subscriptions in your App Store account. If it ends, everything you fixed stays yours.

Privacy: https://halilcuneytturhan.github.io/emutamir/gizlilik.html
Terms: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/

## App Privacy cevapları

- Veri toplanıyor mu: Evet → **Satın Alma Geçmişi** (Purchases → Purchase History)
- Amaç: Uygulama işlevselliği · Kimliğe bağlı: Hayır · Takip: Hayır

RevenueCat ya da oyunun kaydettiği veri değişirse bu bölüm, `docs/gizlilik.html` ve `ios/App/App/PrivacyInfo.xcprivacy` birlikte güncellenir.

## İnceleme notu (App Review)

> No account or login is needed. The first 12 items are free. To see the subscription, open Settings (top right) → Workshop Pass. The optional subscription unlocks unlimited repairs, weekly crates, wider brass tools and shop decorations. A free player can fix one item per day after the first 12.

## Abonelik kurulumu

1. App Store Connect → Abonelikler: bir grup, iki ürün (1 hafta, 1 yıl). Fiyatı sen belirlersin; oyun mağazadan okur.
2. RevenueCat: iOS uygulaması `com.emutamir.app`, entitlement kimliği **`usta`**, iki ürün de ona bağlı.
3. RevenueCat → Offerings: geçerli (current) teklifte **Weekly** ve **Annual** paketleri.
4. `appl_` ile başlayan herkese açık anahtarı GitHub secret `REVENUECAT_IOS_KEY` olarak gir.
