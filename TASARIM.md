# Mahalle ana sayfa: tasarım gerekçesi

## Eski sayfa neden "yapay zekâ işi" duruyordu
- Ortalanmış dev başlık + slogan + iki düğme; her açılış sayfasının kalıbı.
- Geometrik, kişiliksiz SVG evler ve yumurta kafalı çocuklar; en iyi malzeme (oyun görüntüleri) aşağıda küçük kalmış.
- Mor alacakaranlık degradesi, hap etiketler, daire içinde 1-2-3 adımlar.
- Aynı yuvarlak köşe ve aynı gölgeyle kart ızgaraları; "Sırada" ikon kartları.
- Her bölümde "başlık + açıklama + ızgara" tekrarı; metin tanıtım broşürü dili.

## Yön: sayfa bir sokak
- **Fikir:** üstte hardal badanalı duvar, duvarda emaye sokak tabelası (başlık tabelanın kendisi: "Aşağı gel, oyun var."), üstünde Tekir. Oyunlar duvarda numaralı pencereler (1, 2) gibi asılı; "kapı" denmez, "pencere" denir. Bordürün altı kaldırım: oda kurma bir **bilet**, sıradaki oyunlar tebeşirle çizilmiş **seksek** (3-8).
- **Yazı:** Bricolage Grotesque; başlıklarda dar ve 800 (tabela), metinde normal. Caveat Brush yalnızca tebeşir ve duvar yazısında.
- **Renk:** hardal `#f2c24f`, emaye mavi `#1c4fa1`, domates `#e23d22`, krem kâğıt `#fff6e6`, mürekkep `#2b2118`, asfalt `#383532`. Gece: lacivert `#19213f`.
- **Yerleşim:** sola yaslı, asimetrik; hafif yamuk asılmış nesneler; kart ızgarası yok.
- **Hareket:** yalnızca dokunuşa cevap: basınca çöken düğme, damgalanan oda kodu, "Lambaları yak" ile ay ışığı (gece ekran görüntüleri), Tekir'e dokununca laf.

## Oyun menülerini hizalarken
1. Aynı iki yazı tipi; başlık `wdth 75-80`, `800`.
2. 3-4 px mürekkep çizgi + sert, bulanıksız gölge; köşe 6-10 px. Hap biçim yok.
3. Ana eylem domates, ikincil krem, seçili durum sarı `#ffd76a`.
4. Oda kodu her yerde bilet kutucuklarıyla gösterilir.
5. Bilgi cümleyle yazılır ("2 ya da 4 kişi. Beş dakika kadar."), etiket rozetiyle değil.
6. Ses: kısa, sokak ağzı, abartısız. Gece teması `data-gece`, anahtar `mahalle-gece`.

## Tekir: mahallenin kedisi ve rehberi
- Çizim ve davranış tek yerde: `ortak/tekir.js`. Tabelada önden Tekir (`tekirTabelaSVG`: patileri tabelanın kenarında, kuyruğu önüne sarkar; göz bebekleri imleci izler, kulak oynatır, göz kırpar) ve yandan Tekir (`tekirYanSVG`: `yuru`, `otur`, `goster`, `uyu` duruşları, `data-poz` ile). Yandan çizimde üç ayrı gövde ve hepsinin paylaştığı tek kafa var; kafanın yeri ve duruş geçişleri `index.html` CSS'inde.
- Karakter: iri kafalı, kısa bacaklı sokak kedisi. Gözler iri ve yuvarlak (ince sarı-yeşil halka, büyük göz bebeği, tek parlama), burun ve ağız küçük ve gözlere yakın; kaş yok, asık surat yok. Sağ kulağı çentikli (kısırlaştırılmış sokak kedisi işareti), yanaklarında birer tüy tutamı.
- Görünüş: kürk `#b89a7c`, gölge tonu `#96785c` (uzak bacak, uzak kulak), tekir çizgileri `#5a4233`, krem ağız çevresi ve çoraplar `#fbf0dc`, domates tasma ve sarı pul. Çizgiler düz şerit değil, dibi kalın ucu sivri fırça darbesi (`dil()`); kuyruk halkalı, ucu koyu. Dış çizgi 7 birim mürekkep, yüz ayrıntıları 2.6-4.5.
- Ölçü: tabeladaki Tekir `viewBox` içinde y=160 çizgisine oturur; `.tekir` bu yüzden kendi yüksekliğinin %27.3'ü kadar aşağı kaydırılır (ölçekten bağımsız). 1280 px altında kulakları üst menüye değmesin diye tabela biraz aşağı iner.
- Davranış: tabela ekrandan çıkınca Tekir kaldırıma (ekranın altına) iner, görünen bölüme yürür, oturur ve sıradaki adımı söyler (kılık seç, adını yaz, oda kur, bağlantıyı gruba at, kodla katıl, lambaları yak). Balondaki kırmızı düğme o adımı yapar. 16 sn dokunulmazsa uyur.
- Saygı: balon 10 sn sonra kendiliğinden kapanır, "Tamam" denen laf tekrar edilmez, "Tekir sussun" `mahalle-tekir-sus` anahtarına yazılır (Tekir'e dokununca yeniden konuşur). Hareket azaltma tercihinde yürümez, yerinde belirir.
