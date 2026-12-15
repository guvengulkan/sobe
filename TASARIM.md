# Mahalle ana sayfa: tasarım gerekçesi

## Eski sayfa neden "yapay zekâ işi" duruyordu
- Ortalanmış dev başlık + slogan + iki düğme; her açılış sayfasının kalıbı.
- Geometrik, kişiliksiz SVG evler ve yumurta kafalı çocuklar; en iyi malzeme (oyun görüntüleri) aşağıda küçük kalmış.
- Mor alacakaranlık degradesi, hap etiketler, daire içinde 1-2-3 adımlar.
- Aynı yuvarlak köşe ve aynı gölgeyle kart ızgaraları; "Sırada" ikon kartları.
- Her bölümde "başlık + açıklama + ızgara" tekrarı; metin tanıtım broşürü dili.

## Yön: sayfa bir sokak
- **Fikir:** üstte hardal badanalı duvar, duvarda emaye sokak tabelası (başlık tabelanın kendisi: "Aşağı gel, oyun var."), üstünde Tekir. Oyunlar kapı numarasıyla (1, 2) asılı. Bordürün altı kaldırım: oda kurma bir **bilet**, sıradaki oyunlar tebeşirle çizilmiş **seksek** (3-8).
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
- Çizim ve davranış tek yerde: `ortak/tekir.js`. Tabelada önden oturan Tekir (`tekirTabelaSVG`, göz bebekleri imleci izler, kulak oynatır, göz kırpar) ve yandan eklemli Tekir (`tekirYanSVG`: `yuru`, `otur`, `goster`, `uyu` duruşları, `data-poz` ile).
- Görünüş: tekir kürk `#c09b72`, çizgiler `#6a4a33`, krem göğüs ve patiler, domates tasma ve sarı pul. Her yerde 6-7 px mürekkep çizgi.
- Davranış: tabela ekrandan çıkınca Tekir kaldırıma (ekranın altına) iner, görünen bölüme yürür, oturur ve sıradaki adımı söyler (kılık seç, adını yaz, oda kur, bağlantıyı gruba at, kodla katıl, lambaları yak). Balondaki kırmızı düğme o adımı yapar. 16 sn dokunulmazsa uyur.
- Saygı: balon 10 sn sonra kendiliğinden kapanır, "Tamam" denen laf tekrar edilmez, "Tekir sussun" `mahalle-tekir-sus` anahtarına yazılır (Tekir'e dokununca yeniden konuşur). Hareket azaltma tercihinde yürümez, yerinde belirir.
