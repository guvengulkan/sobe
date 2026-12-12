# Sobe! — tarayıcıda saklambaç

Akşamüstü bir mahalle bahçesinde üç boyutlu saklambaç. Tek dosyalık bir web oyunu (`index.html`, three.js).

- **Tek oyunculu:** saklan (yapay zekâ ebeden kaç, ocağa koşup "sobe" de) ya da ebe ol (dört arkadaşını bul).
- **Çevrimiçi:** "Arkadaşlarla oyna" ile oda kur, 4 harfli kodu ya da davet bağlantısını paylaş. Bir odada 12 kişiye kadar.
  Oyuncular sunucusuz WebRTC ile doğrudan bağlanır ([Trystero](https://github.com/dmotz/trystero), eşleşme için herkese açık Nostr röleleri).
- **Telefon:** sol yarıda joystick, sağ yarıda kamera, iki parmakla yakınlaştırma. Kalite kare hızına göre kendiliğinden ayarlanır.
- **Görünümler:** çizgi film, suluboya, ay ışığı, piksel.

## Yayın

GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*. Derleme adımı yok.

Yerelde denemek için herhangi bir statik sunucu yeter: `npx http-server .`
