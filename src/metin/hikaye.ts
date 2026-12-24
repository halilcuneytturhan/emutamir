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
    ],
    nuri: [
      ['1987’nin rövanşı oynanacak, kadrodayım.', 'Saati forma rengine boya, bu sefer kaçırmam.', 'Turuncu olmuş. Yediye kurdum.', 'Maç yedideydi, değil mi?', 'Kadroya alınmış. Kimin kadrosu, söylemiyor.'],
      ['Maç altıdaymış. Bir saat geç gittim.', 'Kalanını radyodan dinledim, o da çamura düştü.', 'Çalışıyor ama skoru söylemiyor.', 'Penaltılara kalmış diyorlar. Kimse bana bakmıyor.', 'Maça gitmiş. Çamurlu dönmüş, skoru yok.'],
      ['Hakemin düdüğü kayboldu.', 'Penaltılar bu zille çalınacak.', 'Bunu şehrin öbür ucu duyar.', 'İlk penaltı benim. Dizim bilmiyor daha.', 'Penaltılara bir zil lazımmış.'],
      ['Uğur olsun diye takım tramvayı yaptım.', 'Turuncu olacak. Çamurlusu uğursuzmuş.', 'Kalenin arkasına koyacağım.', 'Penaltı yarın. Uyku bugün de yok.', 'Penaltıdan önce uğur arıyormuş.'],
      ['Attım. Direk, kaleci, sonra gol.', 'Fotoğrafı var, makine çamurun içinde.', 'Filmde yalnız kalecinin eldiveni çıkmış.', 'Olsun. Bu sefer skoru biliyorum.', 'Penaltıyı atmış. Gerisini yüz yüze anlatacakmış.'],
    ],
    sukran: [
      ['Dün misafir çağırdım, bugün gelecek.', 'Heyecandan cezveyi ocakta unuttum.', 'Köpüğü tam olur bunda.', 'Misafir gelmedi. Dün dediysem yarını kastettim.', 'Misafiri varmış. Kim olduğunu ağzından kaçırmadı.'],
      ['Necati Bey dün arayacaktı.', 'Telefonu gül kurusu yap. Belki sesim de öyle çıkar.', 'Çaldı, açtım, kapattım. Heyecandan.', 'Bir daha ararsa telefon konuşsun, ben dinlerim.', 'Bir telefon bekliyormuş. Dünden beri.'],
      ['Necati Bey cumartesi geliyor.', 'Elbiseyi ütülerken dalmışım, ütü islendi.', 'Tabanı ayna gibi. Bir de kendime baktım.', 'Fena değilim. Dünkü gibiyim.', 'Dolaptan bir elbise çıkarmış. Yenisi, 1974’ten.'],
      ['Elbiseyi daralttım, sonra genişlettim.', 'Makine duman attı. Krem boya, misafire ağır başlı dursun.', 'Perdeleri de diktim.', 'Adam perdeye gelmiyor, biliyorum.', 'Sabaha kadar dikiş sesi gelmiş evinden.'],
      ['Necati Bey geldi. Kahveyi kendi çekti.', 'Değirmeni ocağa koymuş. O da heyecanlıymış.', 'Yarın yine gelecekmiş.', 'Bu sefer gerçekten yarın.', 'Misafir gelmiş. Anlatacakmış, sen sor.'],
    ],
    defne: [
      ['Dedektif oldum. İlk dava, çalınan bisikletim.', 'Tramvay gizli araç. Rengini değiştir, tanımasınlar.', 'Kimse tanımadı, ben bile.', 'Üstündeki reçel kanıttı ama. Onu da yıkamışsın.', 'Bir dava açmış. Şüpheliler arasında sen de varsın.'],
      ['Bahçede teker izi buldum.', 'Ölçerken zili çamura düşürdüm.', 'İz bizim kapıda bitiyor.', 'Demek hırsız evi biliyor.', 'Bahçede bir iz bulmuş. Cetvelle ölçüyor.'],
      ['Tutanak yazacağım, üç sayfa.', 'Hardal rengi olsun, polisinkiyle karışmasın.', 'Birinci şüpheli annem, ikincisi ben.', 'Yarın ifademi alacağım.', 'Tutanak yazacakmış. E harfini çok kullanıyor.'],
      ['İhbar hattı kurdum. Siyah olsun, ciddi dursun.', 'Reçel elimdeydi, sonra telefondaydı.', 'İlk arayan Nuri Emu’ydu, skoru sordu.', 'İkincisi fısıldadı: kömürlüğe bak.', 'İhbar hattı kurmuş. Numarayı kimseye vermiyor.'],
      ['Kömürlüğe bununla indim, islendi.', 'Turuncuya boya. Kahraman lambaları turuncu olur.', 'Bisiklet oradaymış. Kışın ben koymuşum.', 'Dava kapandı. Hırsız yakalandı, ceza yok.', 'Kömürlüğe inmiş. Yalnız çıkmamış.'],
    ],
    hikmet: [
      ['Mektupla sipariş geldi, içinde bir tane E yok.', 'Siyah daktilo istiyor. Boya senden, şüphe benden.', 'İki katını istedim, hemen kabul etti.', 'Pazarlık etmeyen adam tehlikelidir.', 'Tuhaf bir mektup almış. Bir harfi eksik.'],
      ['Aynı adam şimdi mürdüm dikiş makinesi istiyor.', '“Öyle renk yok” yazdım, “var” yazmış.', 'Varmış.', 'Üç katını yazdım. Bakalım kim bu.', 'Mektup yine gelmiş. Bu sefer bir renk istiyor.'],
      ['Üç katını da ödedi. Gece uyuyamadım.', 'Kahve çekecektim, değirmen de is içinde.', 'Zarfın arkasını okudum: “Romanım yarım kaldı.”', 'Bir romancıdan üç paraya bir şey almıştım. Neydi o?', 'Zarfın arkasında bir not bulmuş.'],
      ['Romancıyı buldum. Gömleği buruşuktu, konuşamadık.', 'Ütüyü ısıtayım dedim, is bastı.', 'Ütüledim, anlattı. Eski daktilosunu özlemiş.', 'Fiyatı düşünüyorum. Uykum yine kaçtı.', 'Mektubu yazanı bulmuş. Kapısında bekliyor.'],
      ['Romancı her akşam gelip senin dükkânda yazacak.', 'Daktilo krem olsun, eskiden öyleymiş.', 'Kira almıyorum. Kimseye söyleme, adım çıkar.', 'Romana beni de koymuş. Pazarlıkla.', 'Hayatında ilk kez bir şeyi bedava verecekmiş.'],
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
      ['Bunun rengi dün böyle değildi.', 'Eski rengi buydu, sen de hatırlarsın.', 'İşte dünkü rengi.', 'Necati Bey de beğenir. Dün söyledi.', 'Bir rengi hatırlamış. Dünden.'],
      ['Yeni perdelere uymuyor bu.', 'Perdeyi değiştirecek değilim, bunu boya.', 'Uydu. Perdeler de rahatladı.', 'Koltuğa uymuyor ama. Onu da getiririm.', 'Perdeleri değişmiş. Sıra eşyalarda.'],
      ['Necati Bey kahve yaparken ortalığı ise boğdu.', 'Hazır temizlenecek, rengi de değişsin.', 'Adama göstermeyeyim, yine heyecanlanır.', 'Rafına koy, dünkü yerine.', 'Mutfağından duman çıkmış. Keyfi yerinde.'],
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
    ],
    nuri: [
      ['They’re replaying the 1987 final, and I’m in the squad.', 'Paint the clock in team colours. I’m not missing this one.', 'Lovely orange. I’ve set it for seven.', 'Kick-off was seven, wasn’t it?', 'He’s been picked for a team. He won’t say whose.'],
      ['Kick-off was six. I got there at seven.', 'I heard the rest on the radio, until it fell in the mud.', 'It works, but it won’t tell me the score.', 'They say it went to penalties. Nobody will look at me.', 'He went to the match. He came back muddy, with no score.'],
      ['The referee lost his whistle.', 'They’ll have to start the penalties with this.', 'They’ll hear that across town.', 'I’m taking the first one. My knee hasn’t been told.', 'The penalties can’t start without a bell, apparently.'],
      ['I’ve made the tram our lucky charm.', 'It has to be orange. Muddy ones don’t work.', 'It’s going behind the goal.', 'Penalties tomorrow. No sleep tonight either.', 'He’s shopping for luck. The penalties are close.'],
      ['I took it. Post, goalkeeper, then in.', 'There’s a photo, but the camera’s full of mud.', 'All that came out was the goalkeeper’s glove.', 'Never mind. This time I know the score.', 'He’s taken the penalty. He wants to tell you in person.'],
    ],
    sukran: [
      ['I invited someone yesterday, for today.', 'I got flustered and left the pot on the stove.', 'It’ll make a proper foam now.', 'Nobody came. When I say yesterday, I sometimes mean tomorrow.', 'She’s expecting company. She nearly said who.'],
      ['Mr Necati was going to ring yesterday.', 'Make the phone dusty rose. Perhaps I’ll sound that way too.', 'It rang. I picked up and hung up. Nerves.', 'Next time the phone can talk and I’ll listen.', 'She’s waiting for a phone call. Since yesterday.'],
      ['Mr Necati is coming on Saturday.', 'I was ironing the dress, drifted off, and the iron went black.', 'I can see myself in it. So I had a look.', 'Not bad. Same as yesterday.', 'She’s taken out her new dress. It’s from 1974.'],
      ['I took the dress in. Then I let it out again.', 'Now the machine’s smoking. Paint it cream, something calm for visitors.', 'I made curtains as well.', 'He isn’t coming to see the curtains. I know that.', 'Her sewing machine was going all night.'],
      ['Mr Necati came. He ground the coffee himself.', 'Then he put the grinder on the stove. He was nervous too.', 'He’s coming again tomorrow.', 'Actual tomorrow, this time.', 'Her visitor came. She’d like you to ask about it.'],
    ],
    defne: [
      ['I’m a detective now. First case: my stolen bike.', 'The tram’s my undercover car. Change the colour so nobody knows.', 'Nobody recognised it. I didn’t either.', 'The jam was evidence, though. You washed the evidence.', 'She’s opened a case. You’re on the list of suspects.'],
      ['I found a tyre track in the garden.', 'I was measuring it and the bell fell in.', 'The track stops at our front door.', 'So the thief knows where we live.', 'She’s found a track in the garden. She has a ruler.'],
      ['I need to type my report. It’s three pages.', 'Make it mustard, so it doesn’t get mixed up with the police one.', 'Suspect one is Mum. Suspect two is me.', 'I’m questioning myself tomorrow.', 'She’s writing a report. It names names.'],
      ['This is the tip line. It should be black, so it’s serious.', 'I was holding the jam, and then the phone was.', 'The first caller was Nuri. He wanted the score.', 'The second one whispered: look in the coal shed.', 'She’s set up a tip line. She won’t give anyone the number.'],
      ['I took this down the coal shed and it went all sooty.', 'Paint it orange. Heroes have orange lamps.', 'The bike was in there. I put it there last winter.', 'Case closed. We got the thief and she’s very sorry.', 'She went into the coal shed. She didn’t come out alone.'],
    ],
    hikmet: [
      ['I’ve had an order by post. Not one letter E in it.', 'He wants a black typewriter. You bring the paint, I’ll bring the suspicion.', 'I asked for double and he said yes.', 'Never trust a man who doesn’t haggle.', 'He’s had an odd letter. There’s a letter missing from it.'],
      ['Same man. Now he wants a plum sewing machine.', 'I wrote back that nobody makes plum. He wrote: “You will.”', 'Well, now somebody does.', 'I’ve quoted triple. Let’s see who he is.', 'Another letter came. This one asks for a colour.'],
      ['He paid triple. I haven’t slept.', 'I went to make coffee, and the grinder’s black with soot.', 'There’s a note on the envelope: “My book is only half built.”', 'I once bought something off a novelist for next to nothing. What was it?', 'He turned the envelope over. There was a note.'],
      ['I found the novelist. His shirt was so creased we couldn’t talk.', 'I heated the iron for him and smoked it black.', 'I pressed the shirt and he told me. He misses his old typewriter.', 'I’m working out a price. It’s keeping me up.', 'He’s found the man behind the letters. He’s on the doorstep.'],
      ['The novelist will come and write in your shop, evenings.', 'Make the typewriter cream. It was, once.', 'I’m not charging him. Repeat that and I’ll deny it.', 'He’s put me in the book. We haggled over the adjectives.', 'He’s about to give something away. It’s never happened before.'],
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
      ['This wasn’t that colour yesterday.', 'It used to be this one. You remember.', 'There. That’s yesterday’s colour.', 'Mr Necati likes it. He told me yesterday.', 'She’s remembered a colour. From yesterday.'],
      ['It doesn’t go with the new curtains.', 'I’m not changing the curtains, so paint this.', 'It goes. The curtains look relieved.', 'It doesn’t go with the armchair, mind. I’ll bring that next.', 'She has new curtains. Everything else is in trouble.'],
      ['Mr Necati made coffee and smoked out the kitchen.', 'While you’re cleaning it, change the colour.', 'I won’t show him. He’ll get flustered again.', 'Put it back where it was yesterday.', 'There was smoke from her kitchen. She’s in a very good mood.'],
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
