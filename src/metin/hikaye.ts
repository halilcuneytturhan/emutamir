import type { Musteri } from '../esya/hepsi';
import type { KirId, RenkId } from '../sim/istek';

/** İki cümle dert, iki cümle teslim, bir gün önce görünen merak cümlesi. */
export type Bolum = [string, string, string, string, string];
export interface HikayeMetni { renk: Record<RenkId, string>; /** Pas yerine başka kir varken kazıma adımının adı. */ kirKazi: Record<KirId, string>; hikaye: Record<Musteri, Bolum[]>; genel: Record<Musteri, Bolum[]> }

/** Bölüm sırası `sim/istek.ts` içindeki HIKAYE ile aynıdır: eşya ve renk oradan gelir. */
export const trHikaye: HikayeMetni = {
  renk: { kiremit: 'Kiremit', turuncu: 'Turuncu', hardal: 'Hardal', sari: 'Kanarya sarısı', krem: 'Krem', zeytin: 'Zeytin yeşili', nane: 'Nane yeşili', petrol: 'Petrol yeşili', gok: 'Deniz mavisi', mavi: 'Lacivert', murdum: 'Mürdüm', gul: 'Gül kurusu', siyah: 'Siyah' },
  kirKazi: { camur: 'Çamuru kazı', tuz: 'Tuzu kazı', is: 'İsi kazı', recel: 'Reçeli kazı' },
  hikaye: {
    kaptan: [
      ['Üç gecedir sisin içinden biri bana ışık yakıyor.', 'Lambayı sarıya boya, ben de cevap vereyim.', 'Bu, sisin öbür ucundan görülür.', 'Gece iki kere yakıp söndüreceğim. Bakalım kim.', 'Sisin içinde bir ışık görmüş. Üç gecedir.'],
      ['Işık cevap verdi. Üç kısa, bir uzun.', 'Saat tutacaktım, denize düştü. Mavi olsun, deniz kendinden saysın.', 'Işık tam on ikide yanıyor.', 'Bu gece on ikide oradayım. Mazot yeterse.', 'Işık cevap vermiş. Ne dediğini anlamamış.'],
      ['Işığa yaklaştım, fotoğrafını çektim.', 'Dalga da makineyi çekti.', 'Filmde bir kol var, lamba tutuyor.', 'Ya el sallıyor ya git diyor.', 'Işığın fotoğrafını çekmiş. Makine ıslak.'],
      ['Telsiz bozuldu, radyoyu bağladım.', 'Karşıdan biri bana hava durumunu sordu.', 'Sesi tanıdım. Abim bu.', 'On iki yıldır hava durumundan küsüz.', 'Telsizde bir ses duymuş. Sesi tanıyor gibi.'],
      ['Abim karşı kıyıda fenerciymiş, ışık onunmuş.', 'Telefonu lacivert yap. Bugün arıyorum.', 'Aradım. Önce havadan konuştuk.', 'Parçalı bulutluymuş. İyi başladık.', 'Birini arayacakmış. On iki yıldır aramadığı birini.'],
      ['Abimi tekneye davet ettim, yelken yırtıldı.', 'Makineyi lacivert yap, denizde sırıtmasın.', 'Yelken tamam. Biraz perdeye benziyor.', 'Abim yarın biniyor. Fenerden on iki yıldır inmemiş.', 'Abisini tekneye davet etmiş. Yelken yırtık.'],
      ['Abim tekneye bindi, ilk dalgada kahve denize gitti.', 'Cezveyi ağla geri aldık.', 'Kahveyi tuzlu içti, sesini çıkarmadı.', 'On iki yılda en çok bunu özlemişim.', 'Abisiyle denize açılmış. Yanlarında kahve varmış.'],
      ['Fenerin ampulü patladı, abim karanlıkta kaldı.', 'Lambayı deniz mavisi yap, bu gece feneri bununla yakacağız.', 'Üç gemi geçti, üçü de selam verdi.', 'Abim hava durumunu söyledi. Karşı çıkmadım.', 'Fenerin ışığı sönmüş. Bu gece iki kişi nöbetteler.'],
    ],
    nuri: [
      ['1987’nin rövanşı oynanacak, kadrodayım.', 'Saati forma rengine boya, bu sefer kaçırmam.', 'Turuncu olmuş. Yediye kurdum.', 'Maç yedideydi, değil mi?', 'Kadroya alınmış. Kimin kadrosu, söylemiyor.'],
      ['Maç altıdaymış. Bir saat geç gittim.', 'Kalanını radyodan dinledim, o da çamura düştü.', 'Çalışıyor ama skoru söylemiyor.', 'Penaltılara kalmış diyorlar. Kimse bana bakmıyor.', 'Maça gitmiş. Çamurlu dönmüş, skoru yok.'],
      ['Hakemin düdüğü kayboldu.', 'Penaltılar bu zille çalınacak.', 'Bunu şehrin öbür ucu duyar.', 'İlk penaltı benim. Dizim bilmiyor daha.', 'Penaltılara bir zil lazımmış.'],
      ['Uğur olsun diye takım tramvayı yaptım.', 'Turuncu olacak. Çamurlusu uğursuzmuş.', 'Kalenin arkasına koyacağım.', 'Penaltı yarın. Uyku bugün de yok.', 'Penaltıdan önce uğur arıyormuş.'],
      ['Attım. Direk, kaleci, sonra gol.', 'Fotoğrafı var, makine çamurun içinde.', 'Filmde yalnız kalecinin eldiveni çıkmış.', 'Olsun. Bu sefer skoru biliyorum.', 'Penaltıyı atmış. Gerisini yüz yüze anlatacakmış.'],
      ['Attığım gol duyulmuş, çocuk takımını bana verdiler.', 'Telefonu turuncu yap, transfer görüşeceğim.', 'İlk transfer tamam. Defne, bir kavanoz reçel karşılığı.', 'Kaleye geçecek. Boyu direğin yarısı.', 'Ona bir iş vermişler. Düdüklü bir iş.'],
      ['İdman sabah altıda, çocuklar saati çamura gömmüş.', 'Sarıya boya, bir daha gömerlerse görünsün.', 'Bir saat ileri aldım, ne olur ne olmaz.', 'Ben o bir saati iyi bilirim.', 'İdman saatini iki kere kontrol etmiş. Saat kayıp.'],
      ['Finale kaldık. Çocuklar sahada, ben kenarda.', 'Heyecandan radyoyu çamura bastım, maçı ondan dinliyordum.', 'Maçın önünde duruyormuşum zaten. Defne son dakikada kurtardı.', 'Skoru biliyorum. İki kere sordum.', 'Çocuk takımı finale kalmış. Sesi kısık.'],
    ],
    sukran: [
      ['Akşama misafir bekliyorum.', 'Heyecandan cezveyi ocakta unuttum, islendi.', 'Bununla kahvenin köpüğü tam olur.', 'Misafir bugün gelemedi, yarına söz verdi.', 'Misafiri varmış. Kim olduğunu ağzından kaçırmadı.'],
      ['Necati Bey arayacaktı ama telefon is içinde.', 'Gül kurusuna boya, bari güzel bir telefonla konuşayım.', 'Çaldı, açtım, heyecandan kapattım.', 'Bir daha ararsa bu sefer konuşacağım, söz.', 'Bir telefon bekliyormuş. Eli hep ahizede.'],
      ['Necati Bey cumartesi geliyor.', 'Elbiseyi ütülerken dalmışım, ütü islendi.', 'Tabanı ayna gibi. Bir de kendime baktım.', 'Fena değilim. Cumartesiye hazırım.', 'Dolaptan bir elbise çıkarmış. 1974’ten kalma.'],
      ['Elbiseyi önce daralttım, sonra genişlettim.', 'Makine duman attı. Krem renge boya, sade dursun.', 'Elim alışmışken perdeleri de diktim.', 'Necati Bey perdeye bakmaya gelmiyor, biliyorum.', 'Sabaha kadar dikiş sesi gelmiş evinden.'],
      ['Necati Bey geldi, kahveyi kendi çekti.', 'Heyecandan değirmeni ocağa koymuş, islendi.', 'Yarın yine gelecekmiş.', 'Bu sefer değirmenin başında ben duracağım.', 'Misafir gelmiş. Anlatacakmış, sen sor.'],
      ['Necati Bey’le radyo dinliyorduk.', 'Kahveyi ocakta unuttuk, radyo islendi.', 'Aynı türküyü ikimiz de ezbere biliyormuşuz.', 'Bir daha çalsın diye iki saat bekledik.', 'Necati Bey’le ortak bir şey bulmuşlar.'],
      ['Necati Bey’le 1961’de bir tramvayda tanıştık.', 'Tramvay gül kurusuydu, bunu da o renge boya.', 'Tam bu renkti. Necati Bey yeşildi diyor, dinleme.', 'Sende dursun. O günün bileti hâlâ bende.', 'Necati Bey’le nerede tanıştıklarını hatırlamış.'],
      ['Necati Bey evlenme teklif etti, cevabı yazıyla vereceğim.', 'Daktiloyu gül kurusuna boya, özel olsun.', '“Evet” yazdım. İki E de tertemiz çıktı.', 'Mektubu postaya verdim. Düğüne beklerim.', 'Bir soruya cevap yazacakmış. Cevabı belli gibi.'],
    ],
    defne: [
      ['Dedektif oldum. İlk dava, çalınan bisikletim.', 'Tramvay gizli araç. Rengini değiştir, tanımasınlar.', 'Kimse tanımadı, ben bile.', 'Üstündeki reçel kanıttı ama. Onu da yıkamışsın.', 'Bir dava açmış. Şüpheliler arasında sen de varsın.'],
      ['Bahçede teker izi buldum.', 'Ölçerken zili çamura düşürdüm.', 'İz bizim kapıda bitiyor.', 'Demek hırsız evi biliyor.', 'Bahçede bir iz bulmuş. Cetvelle ölçüyor.'],
      ['Tutanak yazacağım, üç sayfa.', 'Hardal rengi olsun, polisinkiyle karışmasın.', 'Birinci şüpheli annem, ikincisi ben.', 'Yarın ifademi alacağım.', 'Tutanak yazacakmış. E harfini çok kullanıyor.'],
      ['İhbar hattı kurdum. Siyah olsun, ciddi dursun.', 'Reçel elimdeydi, sonra telefondaydı.', 'İlk arayan Nuri Emu’ydu, skoru sordu.', 'İkincisi fısıldadı: kömürlüğe bak.', 'İhbar hattı kurmuş. Numarayı kimseye vermiyor.'],
      ['Kömürlüğe bununla indim, islendi.', 'Turuncuya boya. Kahraman lambaları turuncu olur.', 'Bisiklet oradaymış. Kışın ben koymuşum.', 'Dava kapandı. Hırsız yakalandı, ceza yok.', 'Kömürlüğe inmiş. Yalnız çıkmamış.'],
      ['Yeni dava. Bir kavanoz reçelim kayboldu.', 'Şüphelilerin fotoğrafını çektim, makine yapıştı.', 'Fotoğrafların hepsinde Nuri Emu var.', 'Hepsinde ağzı dolu.', 'Kilerden bir kavanoz eksilmiş. Dava açıldı.'],
      ['Nuri Emu’yu sorguya çağıracağım.', 'Telefon sarı olsun, sarı kart gibi.', 'İtiraf etti. Reçel transfer ücretiymiş, benim transferim.', 'Kavanozu geri istedim, boş geldi.', 'Sorgu günü. Şüphelinin haberi yok.'],
      ['Şükran Hanım’ın düğününde kıyafetimi kendim dikiyorum.', 'Makine turuncu olsun, takımın rengi.', 'On iki cebi oldu. Biri reçel için.', 'Damadı araştırdım. Temiz çıktı.', 'Düğüne kıyafet dikiyormuş. Cebi çokmuş.'],
    ],
    hikmet: [
      ['Mektupla sipariş geldi, içinde bir tane E yok.', 'Siyah daktilo istiyor. Boya senden, şüphe benden.', 'İki katını istedim, hemen kabul etti.', 'Pazarlık etmeyen adam tehlikelidir.', 'Tuhaf bir mektup almış. Bir harfi eksik.'],
      ['Aynı adam şimdi mürdüm dikiş makinesi istiyor.', '“Öyle renk yok” yazdım, “var” yazmış.', 'Varmış.', 'Üç katını yazdım. Bakalım kim bu.', 'Mektup yine gelmiş. Bu sefer bir renk istiyor.'],
      ['Üç katını da ödedi. Gece uyuyamadım.', 'Kahve çekecektim, değirmen de is içinde.', 'Zarfın arkasını okudum: “Romanım yarım kaldı.”', 'Bir romancıdan üç paraya bir şey almıştım. Neydi o?', 'Zarfın arkasında bir not bulmuş.'],
      ['Romancıyı buldum. Gömleği buruşuktu, konuşamadık.', 'Ütüyü ısıtayım dedim, is bastı.', 'Ütüledim, anlattı. Eski daktilosunu özlemiş.', 'Fiyatı düşünüyorum. Uykum yine kaçtı.', 'Mektubu yazanı bulmuş. Kapısında bekliyor.'],
      ['Romancı her akşam gelip senin dükkânda yazacak.', 'Daktilo krem olsun, eskiden öyleymiş.', 'Kira almıyorum. Kimseye söyleme, adım çıkar.', 'Romana beni de koymuş. Pazarlıkla.', 'Hayatında ilk kez bir şeyi bedava verecekmiş.'],
      ['Romancı geceleri yazıyor, lambayı tüttürmüş.', 'Siyaha boya, is belli olmasın. Masraf da.', 'On yedinci bölüme gelmiş.', 'Kötü adam bir antikacıymış. Payımı artırdım.', 'Romandaki kötü adamı merak ediyor. Tanıyor gibi.'],
      ['Roman son bölümde tıkandı.', 'Daktiloyu mürdüm yap. Yazara değil, boyaya güveniyorum.', 'Gece üç sayfa çıkmış.', 'Antikacı sonunda iyi biri oluyormuş. Satışa zararı olur.', 'Roman bitmek üzereymiş. Sonunu söylemiyor.'],
      ['Düğün fotoğraflarını ben çekeceğim, hediye yerine geçer.', 'Makine depoda islendi. Flaşını sorma.', 'Herkes kadraja girdi. Bir tek ben yokum, daha iyi.', 'Kitap da çıktı. İlk sayfasında senin dükkân var, para istemedim.', 'Elinde fotoğraf makinesi. Bedava çekecekmiş, herkes endişeli.'],
    ],
  },
  genel: {
    kaptan: [
      ['Tuz bunu yine bulmuş.', 'Rengini de değiştir, tuz tanımasın.', 'Şimdi kendi kendine yüzer bu.', 'Yüzdürmeyelim, rafta dursun.', 'Kıyıya yanaşıyor. Elindeki bembeyaz, tuzdan.'],
      ['Abim aynısından almış, karışıyor.', 'Bunu başka renge boya.', 'Artık hangisi benim belli.', 'Abim de aynı rengi istemiş, söylemedim sana.', 'Abisiyle bir konuda anlaşamamış. Rengiyle ilgili.'],
      ['Teknenin yeni rengini deneyeceğim.', 'Önce bunda görelim, tekne pahalı.', 'Güzel. Teknede de böyle durur.', 'Ya da kalsın, balıklar eskisine alıştı.', 'Tekneyi boyatacakmış. Önce küçük bir deneme.'],
    ],
    nuri: [
      ['Yeni sezon, yeni forma.', 'Bunu da formaya uydur, uğuru kaçmasın.', 'Tam renk. Daha maç oynanmadı ama öndeyiz.', 'Rafta dursun, deplasman ona yaramaz.', 'Formanın rengi değişmiş. Telaşlı.'],
      ['Halı sahada kale direği diye kullandık.', 'Çamuru al, bir de rengini aç, gece görünmüyor.', 'Bunu gören kaleci kaçmaz artık.', 'Sende kalsın, yedek direk bulduk.', 'Halı sahadan geliyor. Elindeki direkmiş.'],
      ['İddiaya girdim, kaybeden boyatacaktı.', 'Boyatıyorum işte, soru sorma.', 'Kaybettiğime değmiş.', 'Haftaya rövanş var, rengi alıştırma.', 'Bir iddiayı kaybetmiş. Hangisini, söylemiyor.'],
    ],
    sukran: [
      ['Bunun rengi eskiden böyle değildi.', 'Şu renge boyarsan ilk hâline döner.', 'İşte, tam hatırladığım gibi.', 'Rafında dursun, Necati Bey de görsün.', 'Eski bir rengi hatırlamış.'],
      ['Yeni perdelere uymuyor bu.', 'Perdeyi değiştirecek değilim, bunu boya.', 'Uydu. Perdeler de rahatladı.', 'Koltuğa uymuyor ama. Onu da getiririm.', 'Perdeleri değişmiş. Sıra eşyalarda.'],
      ['Necati Bey kahve yaparken ortalığı ise boğdu.', 'Hazır temizlenecek, rengi de değişsin.', 'Adama göstermeyeyim, yine heyecanlanır.', 'Rafına koy, orada güvende olur.', 'Mutfağından duman çıkmış. Keyfi yerinde.'],
    ],
    defne: [
      ['Yeni dava var, eşya kayboldu.', 'Sonra buldum, ama başka renk olmalıydı.', 'Evet, kayıp olan buydu.', 'Dava kapandı. On dakika sürdü.', 'Yeni bir dava açmış. Kayıp olan elinde.'],
      ['Buna reçel sürdüm, deney yaptım.', 'Sonuç: yapışıyor. Rengi de sıkıcıymış.', 'Şimdi bilime uygun.', 'Rafa koy, ikinci deney ballı.', 'Bir deney yapmış. Sonucu yapışkan.'],
      ['Resim dersinde bu renkten yüz aldım.', 'Eşyalar da yüz alsın.', 'Yüz verdim, bir de yıldız.', 'Rafta dursun, öğretmenim görecek.', 'Yeni bir renk öğrenmiş. Her yere sürüyor.'],
    ],
    hikmet: [
      ['Bu rengin nadiri olur dediler.', 'Boyarsan nadiri olur, aramızda.', 'Son derece nadir. Bugünden beri.', 'Satmaya kıyamam, sende dursun.', 'Nadir bir parça arıyormuş. Yaptırmayı düşünüyor.'],
      ['Depoda soba tüttü, stok is oldu.', 'Rengini de değiştir, müşteri yeni gelmiş sansın.', 'Yeni gelmiş gibi. Fiyatı da öyle olur.', 'Olmaz ama, sen biliyorsun. Rafta kalsın.', 'Deposundan duman gelmiş. Zararı sana sayıyor.'],
      ['Romancı bunu romanına koymuş, rengini yanlış yazmış.', 'Kitap basıldı, eşyayı düzeltmek ucuz.', 'Kitaba uydu.', 'İkinci baskıda pay isterim.', 'Kitapta bir hata bulmuş. Kitabı değil seni düzeltecek.'],
    ],
  },
};

export const enHikaye: HikayeMetni = {
  renk: { kiremit: 'Brick red', turuncu: 'Orange', hardal: 'Mustard', sari: 'Canary yellow', krem: 'Cream', zeytin: 'Olive', nane: 'Mint', petrol: 'Teal', gok: 'Sea blue', mavi: 'Navy', murdum: 'Plum', gul: 'Dusty rose', siyah: 'Black' },
  kirKazi: { camur: 'Scrape the mud', tuz: 'Scrape the salt', is: 'Scrape the soot', recel: 'Scrape the jam' },
  hikaye: {
    kaptan: [
      ['Three nights now, someone’s been flashing a light at me through the fog.', 'Paint the lamp yellow. I mean to answer.', 'They’ll see that from the far side of the fog.', 'Two flashes tonight. Then we’ll know who.', 'He’s seen a light in the fog. Three nights running.'],
      ['The light answered. Three short, one long.', 'I went to time it and dropped the clock in. Make it blue, so the sea thinks it’s one of its own.', 'The light comes on at midnight sharp.', 'I’ll be there tonight, if the diesel holds.', 'The light wrote back. He can’t read it.'],
      ['I got close enough for a photograph.', 'Then a wave got close enough for the camera.', 'There’s an arm in the picture, holding a lamp.', 'It’s waving hello. Or go away.', 'He took a picture of the light. The camera is soaked.'],
      ['The ship’s radio died, so I wired this one in.', 'A voice came on and asked me about the weather.', 'I know that voice. It’s my brother.', 'We fell out twelve years ago. Over the weather.', 'He heard a voice on the radio. He thinks he knows it.'],
      ['My brother keeps the lighthouse across the bay. It was him all along.', 'Make the phone navy. I’m calling him today.', 'I called. We started with the weather.', 'Partly cloudy. It’s going well.', 'He has a call to make. It’s twelve years late.'],
      ['I asked my brother aboard, and the sail tore.', 'Make the machine navy, so it looks right at sea.', 'The sail’s done. It looks a bit like a curtain.', 'He comes aboard tomorrow. He hasn’t left that lighthouse in twelve years.', 'He’s invited his brother aboard. The sail is in two halves.'],
      ['My brother came aboard, and the first wave took the coffee.', 'We got the pot back in the net.', 'He drank it salty and never said a word.', 'Twelve years, and that’s what I’d missed.', 'He’s been to sea with his brother. They took coffee.'],
      ['The lighthouse bulb went, and my brother’s in the dark.', 'Make the lamp sea blue. Tonight it’s the lighthouse.', 'Three ships went by. All three said hello.', 'My brother gave the forecast. I let him have it.', 'The lighthouse has gone dark. Two men are on watch tonight.'],
    ],
    nuri: [
      ['They’re replaying the 1987 final, and I’m in the squad.', 'Paint the clock in team colours. I’m not missing this one.', 'Lovely orange. I’ve set it for seven.', 'Kick-off was seven, wasn’t it?', 'He’s been picked for a team. He won’t say whose.'],
      ['Kick-off was six. I got there at seven.', 'I heard the rest on the radio, until it fell in the mud.', 'It works, but it won’t tell me the score.', 'They say it went to penalties. Nobody will look at me.', 'He went to the match. He came back muddy, with no score.'],
      ['The referee lost his whistle.', 'They’ll have to start the penalties with this.', 'They’ll hear that across town.', 'I’m taking the first one. My knee hasn’t been told.', 'The penalties can’t start without a bell, apparently.'],
      ['I’ve made the tram our lucky charm.', 'It has to be orange. Muddy ones don’t work.', 'It’s going behind the goal.', 'Penalties tomorrow. No sleep tonight either.', 'He’s shopping for luck. The penalties are close.'],
      ['I took it. Post, goalkeeper, then in.', 'There’s a photo, but the camera’s full of mud.', 'All that came out was the goalkeeper’s glove.', 'Never mind. This time I know the score.', 'He’s taken the penalty. He wants to tell you in person.'],
      ['They heard about my goal. I’ve been given the children’s team.', 'Make the phone orange. I’ve got transfers to discuss.', 'First signing done. Defne, for one jar of jam.', 'She’s in goal. She’s half as tall as the post.', 'He’s been offered a job. It comes with a whistle.'],
      ['Training’s at six, and the children have buried the clock.', 'Paint it yellow, so I can spot it next time.', 'I’ve set it an hour fast, to be safe.', 'I know all about that hour.', 'He’s checked the training time twice. The clock is missing.'],
      ['We’re in the final. They’re on the pitch, I’m on the touchline.', 'I got excited and trod the radio into the mud. I was listening to the match on it.', 'Turns out I was standing in front of the match. Defne saved it in the last minute.', 'I know the score. I asked twice.', 'The children’s team is in the final. He’s lost his voice.'],
    ],
    sukran: [
      ['I’m expecting someone this evening.', 'I got flustered and left the pot on the stove.', 'It’ll make a proper foam now.', 'He couldn’t come today. He’s promised me tomorrow.', 'She’s expecting company. She nearly said who.'],
      ['Mr Necati said he’d ring, and the phone’s black with soot.', 'Make it dusty rose. Perhaps I’ll sound that way too.', 'It rang. I picked up and hung up. Nerves.', 'Next time I’ll say something. I promise.', 'She’s waiting for a phone call. She won’t leave the hall.'],
      ['Mr Necati is coming on Saturday.', 'I was ironing the dress, drifted off, and the iron went black.', 'I can see myself in it. So I had a look.', 'Not bad. I’m ready for Saturday.', 'She’s taken out a dress. It’s from 1974.'],
      ['I took the dress in. Then I let it out again.', 'Now the machine’s smoking. Paint it cream, something calm for visitors.', 'I made curtains as well.', 'He isn’t coming to see the curtains. I know that.', 'Her sewing machine was going all night.'],
      ['Mr Necati came. He ground the coffee himself.', 'Then he put the grinder on the stove. He was nervous too.', 'He’s coming again tomorrow.', 'This time I’ll mind the grinder.', 'Her visitor came. She’d like you to ask about it.'],
      ['Mr Necati and I were listening to the radio.', 'The coffee stayed on the stove again, and the radio got the smoke.', 'It turns out we know the same song.', 'We waited two hours for them to play it again.', 'She and Mr Necati have found something in common.'],
      ['Mr Necati and I met on a tram in 1961.', 'It was dusty rose. Paint this one to match.', 'That’s the very colour. He says green. Ignore him.', 'You keep it. I still have the ticket.', 'She’s remembered where she met Mr Necati.'],
      ['Mr Necati has proposed, and I’d like to answer in writing.', 'Make the typewriter dusty rose. It’s an occasion.', 'I typed “yes”. The E came out beautifully.', 'It’s in the post. You’re coming to the wedding.', 'She has a question to answer. It isn’t a hard one.'],
    ],
    defne: [
      ['I’m a detective now. First case: my stolen bike.', 'The tram’s my undercover car. Change the colour so nobody knows.', 'Nobody recognised it. I didn’t either.', 'The jam was evidence, though. You washed the evidence.', 'She’s opened a case. You’re on the list of suspects.'],
      ['I found a tyre track in the garden.', 'I was measuring it and the bell fell in.', 'The track stops at our front door.', 'So the thief knows where we live.', 'She’s found a track in the garden. She has a ruler.'],
      ['I need to type my report. It’s three pages.', 'Make it mustard, so it doesn’t get mixed up with the police one.', 'Suspect one is Mum. Suspect two is me.', 'I’m questioning myself tomorrow.', 'She’s writing a report. It names names.'],
      ['This is the tip line. It should be black, so it’s serious.', 'I was holding the jam, and then the phone was.', 'The first caller was Nuri. He wanted the score.', 'The second one whispered: look in the coal shed.', 'She’s set up a tip line. She won’t give anyone the number.'],
      ['I took this down the coal shed and it went all sooty.', 'Paint it orange. Heroes have orange lamps.', 'The bike was in there. I put it there last winter.', 'Case closed. We got the thief and she’s very sorry.', 'She went into the coal shed. She didn’t come out alone.'],
      ['New case. One of my jars of jam is gone.', 'I took photos of the suspects and the camera got sticky.', 'Nuri’s in every single photo.', 'His mouth’s full in all of them.', 'A jar is missing from the pantry. There’s a case.'],
      ['I’m calling Nuri in for questioning.', 'The phone should be yellow, like a yellow card.', 'He confessed. The jam was a transfer fee. I was the transfer.', 'I asked for the jar back. It came back empty.', 'It’s questioning day. The suspect hasn’t been told.'],
      ['I’m making my own outfit for Mrs Shukran’s wedding.', 'The machine has to be orange. Team colours.', 'It’s got twelve pockets. One’s for jam.', 'I looked into the groom. He’s clean.', 'She’s sewing something for a wedding. It has a lot of pockets.'],
    ],
    hikmet: [
      ['I’ve had an order by post. Not one letter E in it.', 'He wants a black typewriter. You bring the paint, I’ll bring the suspicion.', 'I asked for double and he said yes.', 'Never trust a man who doesn’t haggle.', 'He’s had an odd letter. There’s a letter missing from it.'],
      ['Same man. Now he wants a plum sewing machine.', 'I wrote back that nobody makes plum. He wrote: “You will.”', 'Well, now somebody does.', 'I’ve quoted triple. Let’s see who he is.', 'Another letter came. This one asks for a colour.'],
      ['He paid triple. I haven’t slept.', 'I went to make coffee, and the grinder’s black with soot.', 'There’s a note on the envelope: “My book is only half built.”', 'I once bought something off a novelist for next to nothing. What was it?', 'He turned the envelope over. There was a note.'],
      ['I found the novelist. His shirt was so creased we couldn’t talk.', 'I heated the iron for him and smoked it black.', 'I pressed the shirt and he told me. He misses his old typewriter.', 'I’m working out a price. It’s keeping me up.', 'He’s found the man behind the letters. He’s on the doorstep.'],
      ['The novelist will come and write in your shop, evenings.', 'Make the typewriter cream. It was, once.', 'I’m not charging him. Repeat that and I’ll deny it.', 'He’s put me in the book. We haggled over the adjectives.', 'He’s about to give something away. It’s never happened before.'],
      ['The novelist writes at night and he’s smoked up the lamp.', 'Paint it black, so the soot won’t show. Nor the cost.', 'He’s on chapter seventeen.', 'The villain’s an antique dealer. I’ve put my cut up.', 'He’s wondering about the villain in the book. He sounds familiar.'],
      ['The novel’s stuck on the last chapter.', 'Make the typewriter plum. I don’t trust writers, I trust paint.', 'Three pages came out overnight.', 'The dealer turns out to be decent. That’ll hurt sales.', 'The novel’s nearly done. He won’t say how it ends.'],
      ['I’m taking the wedding photographs, in place of a present.', 'The camera got sooty in storage. Don’t ask about the flash.', 'Everyone’s in the picture but me. It’s better that way.', 'The book’s out too. Your shop’s on page one, and I didn’t charge.', 'He’s got a camera and he isn’t charging. People are worried.'],
    ],
  },
  genel: {
    kaptan: [
      ['The salt found it again.', 'Change the colour, so it won’t know where to look.', 'You could float that.', 'Let’s not. Put it on the shelf.', 'He’s coming ashore with something white. It’s salt.'],
      ['My brother bought the same one and we keep mixing them up.', 'Paint mine another colour.', 'Now I know which one’s mine.', 'He’s asked for that colour too. I didn’t tell you that.', 'He and his brother disagree again. It’s about a colour.'],
      ['I’m thinking of a new colour for the boat.', 'Try it on this first. Boats are expensive.', 'Very smart. It’d suit her.', 'Or I’ll leave her be. The fish are used to the old one.', 'He wants to paint the boat. He’s starting small.'],
    ],
    nuri: [
      ['New season, new shirt.', 'This has to match or the luck runs out.', 'Spot on. We haven’t played yet and we’re winning.', 'Leave it on the shelf. It doesn’t travel well.', 'The team changed its colours. He’s taking it hard.'],
      ['We used it as a goalpost.', 'Get the mud off, and pick a colour we can see at night.', 'No goalkeeper’s missing that.', 'You keep it. We found another post.', 'He’s come from five-a-side, carrying a goalpost.'],
      ['I lost a bet, and the loser had to get this painted.', 'So I’m getting it painted. No questions.', 'Worth losing for.', 'There’s a rematch next week, so don’t get attached.', 'He’s lost a bet. He won’t say which one.'],
    ],
    sukran: [
      ['This used to be another colour.', 'Paint it the one I’m thinking of.', 'There. Exactly as I remember it.', 'Leave it on the shelf. Mr Necati should see it.', 'She’s remembered an old colour.'],
      ['It doesn’t go with the new curtains.', 'I’m not changing the curtains, so paint this.', 'It goes. The curtains look relieved.', 'It doesn’t go with the armchair, mind. I’ll bring that next.', 'She has new curtains. Everything else is in trouble.'],
      ['Mr Necati made coffee and smoked out the kitchen.', 'While you’re cleaning it, change the colour.', 'I won’t show him. He’ll get flustered again.', 'Put it on your shelf. It’s safer there.', 'There was smoke from her kitchen. She’s in a very good mood.'],
    ],
    defne: [
      ['New case. This went missing.', 'Then I found it, but it was meant to be another colour.', 'Yes, that’s the missing one.', 'Case closed. It took ten minutes.', 'She has a new case. The missing item is in her hand.'],
      ['I put jam on it. It was an experiment.', 'Result: sticky. Also the colour’s boring.', 'Now it’s proper science.', 'Shelf, please. The next one’s with honey.', 'She’s done an experiment. The results are sticky.'],
      ['I got full marks for this colour in art.', 'I think things should get full marks too.', 'Ten out of ten and a star.', 'Leave it out. My teacher’s coming to look.', 'She’s learned a new colour. It’s on everything.'],
    ],
    hikmet: [
      ['They tell me it’s very rare in this colour.', 'It will be once you’ve painted it. Between us.', 'Extremely rare. As of today.', 'I couldn’t bear to sell it. You keep it.', 'He’s looking for a rare piece. He may have one made.'],
      ['The stove smoked and my whole stock’s gone black.', 'Change the colour too, so it looks like new stock.', 'Looks new. The price will as well.', 'No, you’d know. Leave it on the shelf.', 'There’s been smoke at his place. He’s adding it to your bill.'],
      ['The novelist put this in his book and got the colour wrong.', 'The book’s printed. Fixing this is cheaper.', 'It matches the book.', 'I want a cut of the second edition.', 'He’s found a mistake in a book. He’d like you to correct the world.'],
    ],
  },
};
