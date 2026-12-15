/*
MAHALLE — ortak karakter ("sokağa hangi kılıkla çıkıyorsun?")
Ana sayfa, karakter/ sayfası ve sekiz oyun aynı çocuğu buradan giydirir.
three'yi kendisi yüklemez; THREE dışarıdan verilir (oyunlardaki importmap ile aynı kopya).

  import { karakterOku, cocukGiydir } from '../ortak/karakter.js';

VERİ
  kar = { ad, ten, sac, sacRenk, bas, basRenk, ust, desen, alt, aksesuar }
    ad        : en çok 14 harf ('mahalle-ad' ile eş tutulur)
    ten       : 0-7   TENLER sırası (açıktan koyuya)
    sac       : 'uc' | 'kisa' | 'tas' | 'kivircik' | 'kut' | 'atkuyrugu' | 'orgu'
    sacRenk   : 0-5   SAC_RENKLERI
    bas       : 'yok' | 'bere' | 'kasket' | 'ters' | 'bandana' | 'kagit' | 'kurdele'
    basRenk   : 0-7   RENKLER (şapka, atkı, örgü tokası aynı renk)
    ust       : 0-7   RENKLER
    desen     : 'duz' | 'cizgili' | 'bant' | 'forma' | 'puantiye' | 'tulum'
    alt       : 0-5   ALT_RENKLERI (şort; tulumda askılar da)
    aksesuar  : [] içinde 'gozluk' | 'cil' | 'yarabandi' | 'atki' (birden çok olabilir)

SAKLAMA
  karakterOku()            -> kar. Kayıt yoksa varsayılan (ad 'mahalle-ad'den). Hiç hata atmaz.
  karakterVarMi()          -> oyuncu daha önce karakter kaydetmiş mi
  karakterYaz(kar)         -> düzeltilmiş kar; 'mahalle-karakter' (JSON) + 'mahalle-ad'
  karakterDuzelt(herhangi) -> eksik/bozuk alanları varsayılanla doldurur
  karakterKodla(kar)       -> 10 harflik kod, ör. "11203240a1". Ad içinde yok; adı ayrıca yolla.
  karakterCoz(kod)         -> kar (çöp gelirse varsayılan; ad boş)
  rastgeleKarakter(tohum)  -> tohum (sayı ya da yazı) aynıysa hep aynı, yakışan bir çocuk. Bot koltukları için.
  karakterRenkleri(kar)    -> { ten, sac, bas, ust, aksan, alt } onaltılık sayılar (kendi çocuğunu boyayan oyunlara)
  portreSVG(kar, {zemin})  -> three gerektirmeyen küçük vesikalık (SVG yazısı). Lobi listeleri için.

ÜÇ BOYUT — hangi oyun hangisini kullanır
  A) cocukGiydir(THREE, k, kar, { lam, sabitMat })
     Oyunun kendi kisi()'sinin döndürdüğü nesneyi (k.ic ya da k.g yeter) yerinde giydirir. Parçaları
     geometrilerinden tanır: kafa küresi, yarım küre bere, ponpon, atkı halkası, siperlik, gövde/kol kapsülü.
     Varsayılan bere + atkıyı gizler; saç, başlık, aksesuarı kafaya göre ekler (kafa nerede, kaç yarıçapsa oraya).
     Gövdeye desen dokusu koyar, kolları düz üst rengine, kafayı (ve aynı malzemeli elleri) tene boyar.
     k.pon varsa yerinde kalır (oyun zıplatmaya devam eder), yalnızca 'bere' seçiliyken görünür.
     Aynı k ile tekrar çağrılabilir (öncekini söker).  k'ye yazdıkları: kafa, govdeMat, kolMat, sapkaMat, kar.
     -> sobe, misket, dokuz-tas, celik-comak, seksek: kisi(...) çağrısından hemen sonra tek satır.
        yakan-top: şapka tek parça birleşik geometri, tanınamaz; kisi() içinde o mesh'i tut ve
        cocukGiydir(THREE, k, kar, { lam, sabitMat, gizle: [sapkaMesh] }) de. (Yüz birleşik; ağız zaten yok, eklenir.)
     Dikkat: govdeMat artık dokulu ve rengi beyaz. Oyun takım rengi için govdeMat.color.setHex(...) yapıyorsa
     (sobe: oyuncuRenkle / cevrimdenCik) karakterli çocukta bunu atla; yoksa doku o renge boyanır.
     sapkaMat.color değiştirmek serbest (başlık + atkı birlikte boyanır).

  B) kafaYap(THREE, kar, { lam, sabitMat, r })  +  karakterRenkleri(kar)
     Her şeyi tek geometriye eriten oyunlar için (mendil, ucurtma): kendi kisi()'nde bere/saç/atkı satırlarını
     çıkar, gövde-ten-şort renklerini karakterRenkleri'nden al, kafanın merkezine şunu ekle:
        const kafa = kafaYap(THREE, kar, { lam, sabitMat, r: 0.27 }); kafa.position.set(0, 1.34, 0); ic.add(kafa);
     (mendil: r 0.27, y 1.34;  ucurtma: r 0.3, y 1.38.)  Gövde deseni istersen: govdeDokusu(THREE, kar, geo).

  C) cocukYap(THREE, kar, { lam, sabitMat, ag, golge })
     Sıfırdan tam çocuk (karakter/ sayfası bunu kullanır). Dönen: { g, ic, govde, bas, gozler, ayak, kol, pon,
     govdeMat, kolMat, sapkaMat, kafa, kar }. Kollar omuzdan döner (celik-comak / ucurtma gibi), ayaklar ic içinde.
     Sahneye eklemez; g'yi sen ekle, ölçeği sen ver.

Çizim yükü: giydirme çocuk başına en çok 2 çizim çağrısı ekler (boyalı tek parça + başlık rengi tek parça).
Geometriler ve gövde dokuları anahtarla önbelleklenir, çocuklar arasında paylaşılır.
*/

// ---------------- Seçenekler ----------------
export const TENLER = [
  { ad: 'Süt beyazı', renk: 0xfbe0c8 }, { ad: 'Buğday', renk: 0xf3c9a0 }, { ad: 'Bal', renk: 0xe6b184 }, { ad: 'Yanık', renk: 0xd0935f },
  { ad: 'Tarçın', renk: 0xb5753f }, { ad: 'Kestane', renk: 0x93592f }, { ad: 'Kahve', renk: 0x6f4226 }, { ad: 'Abanoz', renk: 0x4e2d1c }
];
export const SAC_RENKLERI = [
  { ad: 'Kömür', renk: 0x241c19 }, { ad: 'Koyu kahve', renk: 0x4b2e1c }, { ad: 'Kestane', renk: 0x7c4a25 },
  { ad: 'Kumral', renk: 0xa9733a }, { ad: 'Sarı', renk: 0xe2b24c }, { ad: 'Kızıl', renk: 0xc8552a }
];
// giysi + başlık: sokağın boyaları. aksan = çizgi/puantiye rengi
export const RENKLER = [
  { ad: 'Domates', renk: 0xe23d22, aksan: 0xfff0d8 }, { ad: 'Hardal', renk: 0xf2b530, aksan: 0x2b2118 },
  { ad: 'Emaye mavi', renk: 0x1c4fa1, aksan: 0xfff0d8 }, { ad: 'Çimen', renk: 0x3f9a4f, aksan: 0xfff0d8 },
  { ad: 'Turkuaz', renk: 0x2aa7a0, aksan: 0xfff0d8 }, { ad: 'Gül kurusu', renk: 0xee8aa0, aksan: 0xfff0d8 },
  { ad: 'Mürdüm', renk: 0x7d4a9c, aksan: 0xffd76a }, { ad: 'Krem', renk: 0xfff0d8, aksan: 0xe23d22 }
];
export const ALT_RENKLERI = [
  { ad: 'Kot', renk: 0x2f4a7a }, { ad: 'Lacivert', renk: 0x232a4d }, { ad: 'Haki', renk: 0x8b7a45 },
  { ad: 'Kahve', renk: 0x6a4630 }, { ad: 'Kiremit', renk: 0xa8452c }, { ad: 'Füme', renk: 0x55524f }
];
export const SACLAR = [
  { id: 'uc', ad: 'Üç numara' }, { id: 'kisa', ad: 'Kısa' }, { id: 'tas', ad: 'Tas kesim' }, { id: 'kivircik', ad: 'Kıvırcık' },
  { id: 'kut', ad: 'Küt' }, { id: 'atkuyrugu', ad: 'At kuyruğu' }, { id: 'orgu', ad: 'İki örgü' }
];
export const BASLIKLAR = [
  { id: 'yok', ad: 'Başı açık' }, { id: 'bere', ad: 'Ponponlu bere' }, { id: 'kasket', ad: 'Kasket' }, { id: 'ters', ad: 'Ters şapka' },
  { id: 'bandana', ad: 'Bandana' }, { id: 'kagit', ad: 'Kâğıt külah' }, { id: 'kurdele', ad: 'Kurdele' }
];
export const DESENLER = [
  { id: 'duz', ad: 'Düz' }, { id: 'cizgili', ad: 'Çizgili' }, { id: 'bant', ad: 'Göğüs bandı' },
  { id: 'forma', ad: 'Forma' }, { id: 'puantiye', ad: 'Puantiye' }, { id: 'tulum', ad: 'Tulum' }
];
export const AKSESUARLAR = [
  { id: 'gozluk', ad: 'Gözlük' }, { id: 'cil', ad: 'Çil' }, { id: 'yarabandi', ad: 'Yara bandı' }, { id: 'atki', ad: 'Atkı' }
];
export const VARSAYILAN = Object.freeze({ ad: '', ten: 1, sac: 'kisa', sacRenk: 1, bas: 'bere', basRenk: 0, ust: 1, desen: 'cizgili', alt: 0, aksesuar: Object.freeze(['atki']) });

const ANAHTAR = 'mahalle-karakter', AD_ANAHTAR = 'mahalle-ad';
const MUREKKEP = 0x2b2118, AGIZ = 0x7a2a22, BANT = 0xfffaf0;
const idler = l => l.map(o => o.id);
const sayi = (v, n, vars) => (Number.isInteger(v) && v >= 0 && v < n ? v : vars);
const secenek = (v, liste, vars) => (idler(liste).includes(v) ? v : vars);

export function karakterDuzelt(h) {
  const v = VARSAYILAN; h = h && typeof h === 'object' ? h : {};
  const aks = Array.isArray(h.aksesuar) ? idler(AKSESUARLAR).filter(a => h.aksesuar.includes(a)) : [...v.aksesuar];
  return {
    ad: typeof h.ad === 'string' ? h.ad.trim().slice(0, 14) : '',
    ten: sayi(h.ten, TENLER.length, v.ten), sac: secenek(h.sac, SACLAR, v.sac), sacRenk: sayi(h.sacRenk, SAC_RENKLERI.length, v.sacRenk),
    bas: secenek(h.bas, BASLIKLAR, v.bas), basRenk: sayi(h.basRenk, RENKLER.length, v.basRenk),
    ust: sayi(h.ust, RENKLER.length, v.ust), desen: secenek(h.desen, DESENLER, v.desen), alt: sayi(h.alt, ALT_RENKLERI.length, v.alt),
    aksesuar: aks
  };
}

// ---------------- Saklama ----------------
const depoOku = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const depoYaz = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
export function karakterVarMi() { return !!depoOku(ANAHTAR); }
export function karakterOku() {
  let h = null;
  try { h = JSON.parse(depoOku(ANAHTAR) || 'null'); } catch (e) {}
  const kar = karakterDuzelt(h || { ...VARSAYILAN });
  const ad = (depoOku(AD_ANAHTAR) || '').trim().slice(0, 14);
  if (ad) kar.ad = ad; // oyunlar adı kendi menülerinden de değiştirebilir; son söz 'mahalle-ad'
  return kar;
}
export function karakterYaz(kar) {
  const k = karakterDuzelt(kar);
  depoYaz(ANAHTAR, JSON.stringify(k));
  if (k.ad) depoYaz(AD_ANAHTAR, k.ad);
  return k;
}

// ---------------- Kod (çevrim içi için) ----------------
// "1" + ten sac sacRenk bas basRenk ust desen alt (her biri 36'lık tek hane) + aksesuar (bit maskesi, 16'lık)
const H36 = '0123456789abcdefghijklmnopqrstuvwxyz';
export function karakterKodla(kar) {
  const k = karakterDuzelt(kar), i = (l, v) => H36[idler(l).indexOf(v)];
  let m = 0; AKSESUARLAR.forEach((a, n) => { if (k.aksesuar.includes(a.id)) m |= 1 << n; });
  return '1' + H36[k.ten] + i(SACLAR, k.sac) + H36[k.sacRenk] + i(BASLIKLAR, k.bas) + H36[k.basRenk] + H36[k.ust] + i(DESENLER, k.desen) + H36[k.alt] + H36[m];
}
export function karakterCoz(kod) {
  if (typeof kod !== 'string' || kod.length < 10 || kod[0] !== '1') return karakterDuzelt(null);
  const n = j => H36.indexOf(kod[j].toLowerCase()), id = (l, j) => (l[n(j)] || {}).id, m = n(9);
  return karakterDuzelt({
    ten: n(1), sac: id(SACLAR, 2), sacRenk: n(3), bas: id(BASLIKLAR, 4), basRenk: n(5), ust: n(6), desen: id(DESENLER, 7), alt: n(8),
    aksesuar: m >= 0 && m < 16 ? AKSESUARLAR.filter((a, i) => m & (1 << i)).map(a => a.id) : []
  });
}

// ---------------- Rastgele ama yakışan ----------------
const BOT_ADLARI = ['Cemile', 'Hasan', 'Zeynep', 'Memo', 'Elif', 'Tarık', 'Nazlı', 'Ökkeş', 'Fadime', 'Selo', 'Gülşen', 'Bekir', 'Şule', 'Kerim', 'Ayten', 'Rıza'];
function tohumla(t) {
  let a = 0x9e3779b9;
  for (const c of String(t ?? Math.random())) { a ^= c.codePointAt(0); a = Math.imul(a, 0x01000193); }
  a >>>= 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
export function rastgeleKarakter(tohum) {
  const r = tohumla(tohum), sec = l => l[(r() * l.length) | 0];
  const agirlikli = ciftler => { let t = 0; for (const c of ciftler) t += c[1]; let x = r() * t; for (const c of ciftler) { if ((x -= c[1]) < 0) return c[0]; } return ciftler[0][0]; };
  const ten = (r() * TENLER.length) | 0;
  const sacRenk = ten >= 5 ? agirlikli([[0, 6], [1, 3], [2, 1]]) : ten >= 3 ? agirlikli([[0, 4], [1, 4], [2, 2], [3, 1]]) : agirlikli([[0, 2], [1, 3], [2, 3], [3, 3], [4, 2], [5, 2]]);
  const sac = sec(SACLAR).id;
  let bas = agirlikli([['yok', 34], ['bere', 22], ['kasket', 10], ['ters', 11], ['bandana', 8], ['kagit', 4], ['kurdele', 11]]);
  if (bas === 'kurdele' && (sac === 'uc' || sac === 'kisa')) bas = 'yok';
  const ust = (r() * RENKLER.length) | 0;
  // başlık üstle aynı renk olmasın; birbirini açan çiftler
  const ESLER = [[2, 1, 7, 4], [0, 2, 6, 3], [1, 0, 7, 5], [1, 0, 7, 6], [1, 0, 5, 7], [2, 4, 7, 6], [1, 5, 4, 7], [0, 2, 3, 6]];
  const basRenk = sec(ESLER[ust]);
  const desen = agirlikli([['duz', 26], ['cizgili', 22], ['bant', 16], ['forma', 12], ['puantiye', 10], ['tulum', 14]]);
  let alt = (r() * ALT_RENKLERI.length) | 0;
  if (ust === 2 && alt < 2) alt = 2 + ((r() * 4) | 0); // mavi üst + mavi alt tek parça gibi durmasın
  const aksesuar = [];
  if (r() < 0.17) aksesuar.push('gozluk'); if (r() < 0.24) aksesuar.push('cil'); if (r() < 0.1) aksesuar.push('yarabandi');
  if (r() < (bas === 'bere' ? 0.6 : 0.16)) aksesuar.push('atki');
  return { ad: sec(BOT_ADLARI), ten, sac, sacRenk, bas, basRenk, ust, desen, alt, aksesuar };
}

// ---------------- Renkler ----------------
const karistir = (a, b, t) => { const k = c => Math.round(((a >> c) & 255) * (1 - t) + ((b >> c) & 255) * t) << c; return k(16) | k(8) | k(0); };
export function karakterRenkleri(kar) {
  const k = karakterDuzelt(kar), ten = TENLER[k.ten].renk, s = SAC_RENKLERI[k.sacRenk].renk;
  return {
    ten, sac: k.sac === 'uc' ? karistir(ten, s, ten < 0x900000 ? 0.8 : 0.62) : s, bas: RENKLER[k.basRenk].renk,
    ust: RENKLER[k.ust].renk, aksan: RENKLER[k.ust].aksan, alt: ALT_RENKLERI[k.alt].renk,
    cil: karistir(ten, 0x5a2a12, 0.42), yanak: k.ten >= 5 ? karistir(ten, 0xe2553f, 0.4) : 0xff9a8a
  };
}

// ---------------- Geometri: birleştirme + önbellek ----------------
const ONB = new Map();
function onbellek(anahtar, yap, sinir = 260) {
  let v = ONB.get(anahtar);
  if (v) { ONB.delete(anahtar); ONB.set(anahtar, v); return v; }
  v = yap(); ONB.set(anahtar, v);
  if (ONB.size > sinir) { const [ilk, eski] = ONB.entries().next().value; ONB.delete(ilk); if (eski && eski.dispose) eski.dispose(); }
  return v;
}
// liste: [{ geo, x,y,z, sx,sy,sz, rx,ry,rz, renk }]  -> tek BufferGeometry (renk verilmişse köşe renkli)
function birlestir(THREE, liste, renkli) {
  const poz = [], nor = [], ren = [], ind = []; let taban = 0;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), n3 = new THREE.Matrix3(), c = new THREE.Color();
  for (const p of liste) {
    e.set(p.rx || 0, p.ry || 0, p.rz || 0); q.setFromEuler(e); v.set(p.x || 0, p.y || 0, p.z || 0); s.set(p.sx ?? 1, p.sy ?? 1, p.sz ?? 1);
    m.compose(v, q, s); n3.getNormalMatrix(m);
    const P = p.geo.attributes.position, N = p.geo.attributes.normal, I = p.geo.index;
    if (renkli) c.set(p.renk ?? 0xffffff);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); poz.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z);
      if (renkli) ren.push(c.r, c.g, c.b);
    }
    if (I) for (let i = 0; i < I.count; i++) ind.push(I.getX(i) + taban); else for (let i = 0; i < P.count; i++) ind.push(taban + i);
    taban += P.count; p.geo.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  if (renkli) g.setAttribute('color', new THREE.Float32BufferAttribute(ren, 3));
  g.setIndex(ind); g.computeBoundingSphere();
  return g;
}

// Kafa parçaları. Ölçü: kafa merkezde, yarıçap 0.3, yüz +z'ye bakar (gözler y .04, z .27).
function kafaParcalari(THREE, k, R, o) {
  const PI = Math.PI, boyali = [], baslik = [];
  const kure = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b);
  const kep = (r, aci) => new THREE.SphereGeometry(r, 18, 9, 0, PI * 2, 0, aci);
  const sac = (geo, p = {}) => boyali.push({ geo, renk: R.sac, ...p });
  const bas = (geo, p = {}) => baslik.push({ geo, ...p });
  const ortulu = ['bere', 'kasket', 'ters', 'bandana'].includes(k.bas); // saçın tepesini kapatan başlıklar
  const tepe = !ortulu && k.bas !== 'kagit';

  // --- saç ---
  if (k.sac === 'uc') sac(kep(0.306, PI * 0.5), { rx: -0.42 });
  else if (k.sac === 'kisa') {
    sac(kep(0.32, PI * 0.5), { rx: -0.52 });
    if (tepe) { sac(kure(0.1), { x: 0.07, y: 0.285, z: 0.13, sx: 1.5, sy: 0.55, sz: 1, rz: -0.25 }); sac(kure(0.05, 8, 6), { x: -0.06, y: 0.33, z: -0.04, sy: 1.3, rz: 0.5 }); }
  } else if (k.sac === 'tas') {
    sac(kep(0.33, 1.26), { sx: 1.03, sz: 1.03, rx: -0.04 });
  } else if (k.sac === 'kivircik') {
    sac(kep(0.312, PI * 0.5), { rx: -0.5 });
    const bukle = (yuk, n, kac, r, atla) => { for (let i = 0; i < n; i++) { const a = (i + kac) / n * PI * 2; if (atla && Math.cos(a) > atla) continue; const c = Math.cos(yuk) * 0.275; sac(kure(r, 8, 6), { x: Math.sin(a) * c, y: Math.sin(yuk) * 0.275, z: Math.cos(a) * c }); } };
    if (tepe) { bukle(1.45, 1, 0, 0.125); bukle(0.92, 6, 0.5, 0.118); bukle(0.42, 9, 0, 0.11, 0.72); }
    bukle(-0.02, 10, 0.5, 0.1, 0.2); bukle(-0.42, 7, 0, 0.088, -0.3);
  } else if (k.sac === 'kut') {
    sac(kep(0.328, PI * 0.665), { rx: -1.08 });
    if (!ortulu) sac(kep(0.331, PI * 0.25), { rx: 0.52 });
  } else if (k.sac === 'atkuyrugu') {
    sac(kep(0.32, PI * 0.5), { rx: -0.6 });
    if (tepe) sac(kure(0.09), { x: 0.09, y: 0.27, z: 0.15, sx: 1.5, sy: 0.5, sz: 0.9, rz: -0.3 });
    sac(kure(0.075, 8, 6), { y: 0.13, z: -0.33 });
    sac(kure(0.1), { y: -0.05, z: -0.43, sx: 0.85, sy: 2.1, sz: 0.8, rx: 0.42 });
  } else if (k.sac === 'orgu') {
    sac(kep(0.32, PI * 0.5), { rx: -0.42 });
    for (const s of [-1, 1]) {
      sac(kure(0.078, 8, 6), { x: s * 0.285, y: -0.1, z: 0.03 }); sac(kure(0.07, 8, 6), { x: s * 0.3, y: -0.21, z: 0.06 }); sac(kure(0.062, 8, 6), { x: s * 0.305, y: -0.31, z: 0.09 });
      bas(kure(0.04, 8, 6), { x: s * 0.307, y: -0.375, z: 0.105 }); sac(kure(0.042, 8, 6), { x: s * 0.31, y: -0.43, z: 0.115, sy: 1.25 });
    }
  }

  // --- başlık ---
  if (k.bas === 'bere') {
    bas(kep(0.338, PI * 0.5), { y: 0.06 });
    bas(new THREE.TorusGeometry(0.33, 0.048, 6, 20), { y: 0.085, rx: PI / 2, sz: 1.25 });
    if (o.pon) bas(kure(0.09, 8, 6), { y: 0.4 });
  } else if (k.bas === 'kasket') {
    bas(kep(0.345, PI * 0.5), { y: 0.085, z: 0.035, sx: 1.06, sy: 0.74, sz: 1.14, rx: 0.14 });
    bas(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 14), { y: 0.085, z: 0.31, sz: 0.72, rx: 0.2 });
    bas(kure(0.038, 8, 6), { y: 0.335, z: 0.0, sy: 0.6 });
  } else if (k.bas === 'ters') {
    bas(kep(0.34, PI * 0.5), { y: 0.055, sy: 0.95 });
    bas(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 14), { y: 0.075, z: -0.33, sz: 0.8, rx: -0.3 });
    bas(kure(0.035, 8, 6), { y: 0.375, sy: 0.6 });
  } else if (k.bas === 'bandana') {
    bas(kep(0.334, PI * 0.43), { rx: -0.3 });
    bas(kure(0.05, 8, 6), { y: 0.0, z: -0.34 });
    for (const s of [-1, 1]) bas(kure(0.085, 8, 6), { x: s * 0.07, y: -0.1, z: -0.365, sx: 0.62, sy: 1.35, sz: 0.3, rz: s * 0.45, rx: 0.2 });
  } else if (k.bas === 'kagit') {
    bas(new THREE.ConeGeometry(0.36, 0.36, 4, 1), { y: 0.47, ry: PI / 4, sz: 0.42, rz: -0.07 });
    bas(new THREE.BoxGeometry(0.56, 0.085, 0.26), { y: 0.295, rz: -0.07 });
  } else if (k.bas === 'kurdele') {
    const c = { x: 0.13, y: 0.305, z: 0.08 }, e = -0.42;
    bas(kure(0.045, 8, 6), c);
    for (const s of [-1, 1]) bas(new THREE.ConeGeometry(0.085, 0.17, 8, 1), { x: c.x + s * 0.095 * Math.cos(e), y: c.y + s * 0.095 * Math.sin(e), z: c.z, rz: e + s * PI / 2, sz: 0.5 });
  }

  // --- aksesuar ---
  const A = k.aksesuar;
  const yuzeyZ = (x, y, pay = 0) => Math.sqrt(Math.max(0, 0.09 - x * x - y * y)) + pay;
  if (A.includes('atki')) {
    bas(new THREE.TorusGeometry(0.235, 0.075, 6, 16), { y: -0.265, rx: PI / 2 });
    bas(new THREE.BoxGeometry(0.13, 0.27, 0.055), { x: 0.13, y: -0.43, z: 0.265, rz: 0.14, rx: -0.12 });
  }
  if (A.includes('gozluk')) {
    for (const s of [-1, 1]) {
      boyali.push({ geo: new THREE.TorusGeometry(0.077, 0.014, 5, 18), renk: MUREKKEP, x: s * 0.113, y: 0.04, z: 0.296, ry: s * 0.36 });
      boyali.push({ geo: new THREE.BoxGeometry(0.014, 0.016, 0.24), renk: MUREKKEP, x: s * 0.245, y: 0.052, z: 0.16, ry: s * 0.38 });
    }
    boyali.push({ geo: new THREE.BoxGeometry(0.07, 0.016, 0.016), renk: MUREKKEP, y: 0.052, z: 0.318 });
  }
  if (A.includes('cil')) for (const [x, y] of [[0.055, -0.028], [0.105, -0.008], [0.085, -0.062], [0.14, -0.045], [-0.06, -0.022], [-0.11, -0.012], [-0.09, -0.066], [-0.145, -0.04], [0, -0.035]])
    boyali.push({ geo: kure(0.013, 6, 4), renk: R.cil, x, y, z: yuzeyZ(x, y, -0.002), sz: 0.4 });
  if (A.includes('yarabandi')) { const y = -0.028; for (const s of [-1, 0, 1]) boyali.push({ geo: new THREE.BoxGeometry(s ? 0.05 : 0.055, s ? 0.042 : 0.05, 0.014), renk: s ? BANT : 0xf3dcc0, x: s * 0.045, y: y + s * 0.006, z: yuzeyZ(s * 0.05, y, s ? 0.001 : 0.006), ry: s * 0.17, rz: 0.13 }); } // burnun üstünde
  if (o.agiz) boyali.push({ geo: kure(0.05, 8, 6), renk: AGIZ, y: -0.1, z: 0.285, sx: 1.1, sy: 0.5, sz: 0.5 });
  if (o.yuz) for (const s of [-1, 1]) {
    boyali.push({ geo: kure(0.05, 8, 6), renk: 0x1a1410, x: s * 0.11, y: 0.04, z: 0.27 });
    boyali.push({ geo: kure(0.05, 8, 6), renk: R.yanak, x: s * 0.18, y: -0.05, z: 0.25, sx: 1.2, sy: 0.7, sz: 0.5 });
  }
  return { boyali, baslik };
}

let _renkliMat = null;
const yedekMat = THREE => ({ lam: (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o }) });
function malzemeler(THREE, o = {}) {
  const lam = o.lam || yedekMat(THREE).lam;
  const M = malzemeler.M ||= {};
  const sabitMat = o.sabitMat || (c => (M[c] ||= lam(c)));
  const renkliMat = o.renkliMat || (_renkliMat ||= lam(0xffffff, { vertexColors: true }));
  return { lam, sabitMat, renkliMat };
}

/* Saç + başlık + aksesuar; kafanın merkezine konacak grup. r: oyundaki kafa yarıçapı.
   secenek: { lam, sabitMat, renkliMat, sapkaMat, r = 0.3, pon = true, agiz = true, yuz = false, golge = true }
   pon: bere seçiliyken ponponu da çiz (oyunun kendi ponponu duruyorsa false).  yuz: göz + yanak da çizilsin. */
export function kafaYap(THREE, kar, secenek = {}) {
  const k = karakterDuzelt(kar), R = karakterRenkleri(k), { lam, renkliMat } = malzemeler(THREE, secenek);
  const o = { pon: secenek.pon !== false, agiz: secenek.agiz !== false, yuz: !!secenek.yuz };
  const anahtar = karakterKodla(k).slice(1, 6) + karakterKodla(k)[9] + (o.pon ? 'p' : '') + (o.agiz ? 'a' : '') + (o.yuz ? 'y' : '');
  const geo = onbellek('kafa' + anahtar, () => {
    const p = kafaParcalari(THREE, k, R, o);
    const g = { boyali: p.boyali.length ? birlestir(THREE, p.boyali, true) : null, baslik: p.baslik.length ? birlestir(THREE, p.baslik, false) : null };
    g.dispose = () => { g.boyali && g.boyali.dispose(); g.baslik && g.baslik.dispose(); };
    return g;
  });
  const grup = new THREE.Group(), golge = secenek.golge !== false;
  const sapkaMat = secenek.sapkaMat || lam(R.bas);
  const ekle = (g, mat) => { if (!g) return; const m = new THREE.Mesh(g, mat); m.castShadow = golge; m.receiveShadow = golge; grup.add(m); };
  ekle(geo.boyali, renkliMat); ekle(geo.baslik, sapkaMat);
  grup.scale.setScalar((secenek.r || 0.3) / 0.3);
  grup.userData.karakterEki = true; grup.userData.sapkaMat = sapkaMat;
  return grup;
}

// ---------------- Gövde dokusu (üst + desen + şort) ----------------
// Kapsülün v koordinatı yükseklikle doğrusal değil (silindir kısmı dokunun onda birine sıkışır);
// gövde geometrisinin v'si bir kez yüksekliğe göre yeniden yazılır. Dokusuz malzemeler bundan etkilenmez.
function govdeUV(geo) {
  if (!geo || geo.userData.karakterUV || !geo.attributes.uv) return;
  geo.computeBoundingBox(); const uv = geo.attributes.uv, p = geo.attributes.position, a = geo.boundingBox.min.y, h = geo.boundingBox.max.y - a || 1;
  for (let i = 0; i < uv.count; i++) uv.setY(i, (p.getY(i) - a) / h);
  uv.needsUpdate = true; geo.userData.karakterUV = true;
}
export function govdeDokusu(THREE, kar, geo) {
  const k = karakterDuzelt(kar), R = karakterRenkleri(k);
  govdeUV(geo);
  return onbellek('doku' + k.ust + k.desen + k.alt, () => {
    const N = 256, tuval = document.createElement('canvas'); tuval.width = tuval.height = N;
    const c = tuval.getContext('2d'), im = c.createImageData(N, N), d = im.data;
    const yBul = v => -0.51 + v * 1.02;
    const rgb = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255], UST = rgb(R.ust), AKS = rgb(R.aksan), ALT = rgb(R.alt), KEMER = rgb(karistir(R.alt, 0x000000, 0.35));
    const BEL = -0.2;
    for (let j = 0; j < N; j++) {
      const y = yBul(1 - (j + 0.5) / N);
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) / N, on = Math.min(u, 1 - u) * Math.PI * 2; // on: ön ortadan açı (0 ön, pi arka)
        let r = UST;
        if (k.desen === 'cizgili') { if (y > BEL && Math.floor((y - BEL) / 0.072) % 2 === 1) r = AKS; }
        else if (k.desen === 'bant') { if ((y > 0.0 && y < 0.15) || (y > 0.19 && y < 0.225)) r = AKS; }
        else if (k.desen === 'forma') { if (Math.floor(u * 10 + 0.5) % 2 === 0) r = AKS; }
        else if (k.desen === 'puantiye') {
          const sat = Math.floor((y + 0.6) / 0.125), yy = (y + 0.6) / 0.125 - sat - 0.5, uu = u * 10 + (sat % 2 ? 0.5 : 0), ux = uu - Math.floor(uu) - 0.5;
          if ((ux * 0.188) ** 2 + (yy * 0.125) ** 2 < 0.043 ** 2) r = AKS;
        } else if (k.desen === 'tulum') {
          if (y < 0.1 && on < 0.6) r = ALT; // önlük
          if (y < 0.02 && on > 2.45) r = ALT; // arka
          if (y >= 0.02 && on > 0.34 && on < 0.6) r = ALT; // askılar
          if (y >= 0.02 && on > 2.45 && on < 2.75) r = ALT;
          if (y > 0.035 && y < 0.085 && on > 0.4 && on < 0.54) r = AKS; // düğmeler
        }
        if (y < BEL) r = ALT;
        if (k.desen !== 'tulum' && y < BEL && y > BEL - 0.035) r = KEMER;
        const q = (j * N + i) * 4; d[q] = r[0]; d[q + 1] = r[1]; d[q + 2] = r[2]; d[q + 3] = 255;
      }
    }
    c.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(tuval);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
    return t;
  }, 40); // en çok 40 doku (~14 MB ekran kartı belleği); eskisi atılır
}

// ---------------- A) Oyunun çocuğunu yerinde giydir ----------------
/* k: kisi()'nin döndürdüğü nesne (k.ic ya da k.g şart; k.kol, k.bacak, k.pon, k.govdeMat, k.sapkaMat varsa kullanılır)
   secenek: { lam, sabitMat, renkliMat, gizle: [mesh...], golge = true } */
export function cocukGiydir(THREE, k, kar, secenek = {}) {
  const K = karakterDuzelt(kar), R = karakterRenkleri(K), { lam, sabitMat } = malzemeler(THREE, secenek);
  const kok = k.ic || k.g;
  if (!kok) return k;
  if (k.kafa && k.kafa.userData.karakterEki) k.kafa.removeFromParent();
  kok.updateMatrixWorld(true);
  const ters = new THREE.Matrix4().copy(kok.matrixWorld).invert(), yer = m => new THREE.Vector3().setFromMatrixPosition(m.matrixWorld).applyMatrix4(ters);

  // parçaları tanı
  const hepsi = []; kok.traverse(m => { if (m.isMesh && !(m.parent && m.parent.userData.karakterEki)) hepsi.push(m); });
  const par = m => (m.geometry && m.geometry.parameters) || {}, tip = m => (m.geometry && m.geometry.type) || '';
  let kafa = k._kafaMesh || null, govde = k._govdeMesh || null;
  if (!kafa) for (const m of hepsi) { const p = par(m); if (tip(m) === 'SphereGeometry' && p.radius >= 0.25 && p.radius <= 0.31 && (p.thetaLength ?? Math.PI) > 3 && (!kafa || yer(m).y > yer(kafa).y)) kafa = m; }
  if (!govde) for (const m of hepsi) { const p = par(m); if (tip(m) === 'CapsuleGeometry' && p.radius >= 0.2 && (!govde || p.radius > par(govde).radius)) govde = m; }
  const kr = kafa ? par(kafa).radius : 0.3, kp = kafa ? yer(kafa) : new THREE.Vector3(0, 1.38, 0);
  const eskiTen = kafa ? kafa.material : null, kolSet = new Set(), bacakSet = new Set();
  const topla = (liste, set) => { for (const o of liste || []) o && o.traverse && o.traverse(m => { if (m.isMesh) set.add(m); }); };
  topla(k.kol, kolSet); topla(k.bacak, bacakSet);
  let pon = k.pon && k.pon.isMesh ? k.pon : null, agizVar = false;
  const gizle = new Set(secenek.gizle || []);
  for (const m of hepsi) {
    if (m === kafa || m === govde) continue;
    const p = par(m), t = tip(m), q = yer(m), uzak = q.distanceTo(kp), dy = q.y - kp.y;
    if (t === 'SphereGeometry') {
      if ((p.thetaLength ?? Math.PI) < 2.4 && p.radius > 0.24 && uzak < 0.25) gizle.add(m); // yarım küre şapka / saç
      else if (p.radius <= 0.1 && p.radius >= 0.06 && uzak < 0.47 * kr / 0.3 + 0.02) { if (!pon && dy > 0.26 && Math.abs(q.x - kp.x) < 0.05) pon = m; else if (m !== pon) gizle.add(m); } // ponpon, örgü topları
      else if (p.radius < 0.06 && uzak < 0.34 && Math.abs(q.x - kp.x) < 0.03 && dy < -0.04) agizVar = true;
    } else if (t === 'TorusGeometry') { if (uzak < 0.5) gizle.add(m); }
    else if (t === 'CylinderGeometry') { if (uzak < 0.42 && dy > -0.05) gizle.add(m); }
    else if (t === 'CapsuleGeometry' && !k.kol && p.radius < 0.12 && Math.abs(q.x - kp.x) > 0.22 && q.y > kp.y - 0.75) kolSet.add(m);
  }
  if (pon) gizle.delete(pon);

  // boya
  const tenMat = sabitMat(R.ten);
  if (kafa) kafa.material = tenMat;
  if (eskiTen) for (const m of hepsi) if (m.material === eskiTen) m.material = tenMat; // eller
  const kolMat = k.kolMat || lam(R.ust); kolMat.color.setHex(R.ust);
  for (const m of kolSet) if (tip(m) === 'CapsuleGeometry' || (govde && m.material === govde.material)) m.material = kolMat;
  for (const m of bacakSet) if (tip(m) === 'CapsuleGeometry') m.material = sabitMat(R.alt);
  let govdeMat = k.govdeMat || (govde && govde.material) || null;
  if (govde) {
    if (!govdeMat || govde.material !== govdeMat) govdeMat = k.govdeMat = lam(0xffffff);
    govdeMat.color.setHex(0xffffff); govdeMat.map = govdeDokusu(THREE, K, govde.geometry); govdeMat.needsUpdate = true;
    govde.material = govdeMat;
  }
  const sapkaMat = k.sapkaMat || lam(R.bas); sapkaMat.color.setHex(R.bas);
  for (const m of gizle) m.visible = false;
  if (pon) { pon.visible = K.bas === 'bere'; pon.material = sapkaMat; }

  // ekle
  const ek = kafaYap(THREE, K, { ...secenek, lam, sabitMat, sapkaMat, r: kr, pon: !pon, agiz: !agizVar });
  const ebeveyn = kafa ? kafa.parent : kok;
  if (kafa) ek.position.copy(kafa.position); else ek.position.copy(kp);
  ebeveyn.add(ek);
  Object.assign(k, { kafa: ek, govdeMat, kolMat, sapkaMat, kar: K, _kafaMesh: kafa, _govdeMesh: govde });
  if (pon && !k.pon) k.pon = pon;
  return k;
}

// ---------------- C) Sıfırdan tam çocuk ----------------
export function cocukYap(THREE, kar, secenek = {}) {
  const { lam, sabitMat } = malzemeler(THREE, secenek), golge = secenek.golge !== false;
  const G = onbellek('taban', () => ({
    deri: new THREE.SphereGeometry(0.3, 20, 14), govde: new THREE.CapsuleGeometry(0.3, 0.42, 4, 14), goz: new THREE.SphereGeometry(0.05, 8, 6),
    ayak: new THREE.SphereGeometry(0.13, 8, 6), kol: new THREE.CapsuleGeometry(0.08, 0.3, 3, 6).translate(0, -0.2, 0), pon: new THREE.SphereGeometry(0.09, 8, 6)
  }));
  const ag = secenek.ag || ((geo, mat, x, y, z, ebe) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = golge; m.position.set(x, y, z); ebe.add(m); return m; });
  const K = karakterDuzelt(kar), R = karakterRenkleri(K);
  const g = new THREE.Group(), ic = new THREE.Group(); g.add(ic);
  const gm = lam(0xffffff), sm = lam(R.bas), km = lam(R.ust);
  const govde = ag(G.govde, gm, 0, 0.72, 0, ic), bas = ag(G.deri, sabitMat(R.ten), 0, 1.38, 0, ic);
  const gozler = [], yanakMat = sabitMat(R.yanak);
  for (const s of [-1, 1]) { const e = ag(G.goz, sabitMat(0x1a1410), s * 0.11, 1.42, 0.27, ic); e.castShadow = false; gozler.push(e); }
  for (const s of [-1, 1]) { const y = ag(G.goz, yanakMat, s * 0.18, 1.33, 0.25, ic); y.scale.set(1.2, 0.7, 0.5); y.castShadow = false; }
  const pon = ag(G.pon, sm, 0, 1.78, 0, ic);
  const ayak = [], kol = [];
  for (const s of [-1, 1]) { const a = ag(G.ayak, sabitMat(0x3b2c22), s * 0.16, 0.12, 0.08, ic); a.scale.set(1, 0.8, 1.4); ayak.push(a); }
  for (const s of [-1, 1]) { const c = ag(G.kol, km, s * 0.36, 1.0, 0.02, ic); c.rotation.z = s * 0.18; kol.push(c); }
  const k = { g, ic, govde, bas, gozler, ayak, kol, pon, govdeMat: gm, kolMat: km, sapkaMat: sm, _kafaMesh: bas, _govdeMesh: govde };
  return cocukGiydir(THREE, k, K, { ...secenek, lam, sabitMat });
}

// ---------------- İki boyutlu vesikalık (three'siz) ----------------
const hex = n => '#' + n.toString(16).padStart(6, '0');
let portreSayac = 0;
export function portreSVG(kar, secenek = {}) {
  const k = karakterDuzelt(kar), R = karakterRenkleri(k), M = '#2b2118';
  const ten = hex(R.ten), sac = hex(R.sac), bas = hex(R.bas), ust = hex(R.ust), aks = hex(R.aksan), alt = hex(R.alt);
  const cz = `stroke="${M}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const ortulu = ['bere', 'kasket', 'ters', 'bandana'].includes(k.bas);
  let arka = '', govde = '', sacOn = '', sapka = '', yuz = '', boyun = '';
  // gövde
  let des = '';
  if (k.desen === 'cizgili') des = `<path d="M10 84h80M10 94h80" stroke="${aks}" stroke-width="5"/>`;
  else if (k.desen === 'bant') des = `<path d="M10 88h80" stroke="${aks}" stroke-width="8"/>`;
  else if (k.desen === 'forma') des = `<path d="M30 74v30M50 74v30M70 74v30" stroke="${aks}" stroke-width="9"/>`;
  else if (k.desen === 'puantiye') des = `<g fill="${aks}"><circle cx="30" cy="86" r="3.2"/><circle cx="50" cy="92" r="3.2"/><circle cx="70" cy="86" r="3.2"/><circle cx="40" cy="99" r="3.2"/><circle cx="62" cy="99" r="3.2"/></g>`;
  else if (k.desen === 'tulum') des = `<path d="M36 74v12h28v-12M34 86h32v20h-32z" fill="${alt}"/><circle cx="38.5" cy="89" r="1.8" fill="${aks}"/><circle cx="61.5" cy="89" r="1.8" fill="${aks}"/>`;
  const pid = 'pg' + (++portreSayac);
  govde = `<clipPath id="${pid}"><path d="M16 104c0-20 12-31 34-31s34 11 34 31z"/></clipPath><path d="M16 104c0-20 12-31 34-31s34 11 34 31z" fill="${ust}"/><g clip-path="url(#${pid})">${des}</g><path d="M16 104c0-20 12-31 34-31s34 11 34 31" fill="none" ${cz}/>`;
  if (k.aksesuar.includes('atki')) boyun = `<path d="M28 72q22 10 44 0l2 8q-24 11 -48 0z" fill="${bas}" ${cz}/><path d="M58 78l10 -2l3 18l-11 2z" fill="${bas}" ${cz}/>`;
  // saç arkası
  if (k.sac === 'kut') arka = `<path d="M21 46c0-22 58-22 58 0v20q0 8 -8 8h-42q-8 0 -8 -8z" fill="${sac}" ${cz}/>`;
  if (k.sac === 'atkuyrugu') arka = `<path d="M74 30c14-2 18 14 12 30c-3 -8 -8 -10 -13 -12z" fill="${sac}" ${cz}/>`;
  if (k.sac === 'orgu') arka = [-1, 1].map(s => `<g transform="translate(${50 + s * 30} 0)"><ellipse cx="0" cy="58" rx="6.5" ry="7" fill="${sac}" ${cz}/><ellipse cx="${s}" cy="69" rx="6" ry="6.5" fill="${sac}" ${cz}/><circle cx="${s * 1.5}" cy="78" r="3.6" fill="${bas}" ${cz}/></g>`).join('');
  if (k.sac === 'kivircik') arka = `<g fill="${sac}" ${cz}>${[[22, 50], [78, 50], [24, 38], [76, 38]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="9"/>`).join('')}</g>`;
  // saç önü
  const kep = { uc: 'M23 44c0-30 54-30 54 0c-8-10-46-10-54 0z', kisa: 'M22 46c-3-34 59-34 56 0c-4-10-12-15-22-16c-14 3-28 5-34 16z', tas: 'M22 50c-4-38 60-38 56 0c0-8-2-10-4-12h-48c-2 2-4 4-4 12z',
    kivircik: 'M23 44c0-30 54-30 54 0c-8-10-46-10-54 0z', kut: 'M22 52c-4-40 60-40 56 0c0-8-2-12-5-14h-46c-3 2-5 6-5 14z', atkuyrugu: 'M22 46c-3-34 59-34 56 0c-3-9-9-14-18-16c-15 2-32 5-38 16z', orgu: 'M22 47c-3-35 59-35 56 0c-6-12-18-18-28-19c-10 1-22 7-28 19z' }[k.sac];
  sacOn = `<path d="${kep}" fill="${sac}" ${cz}/>`;
  if (k.sac === 'kivircik' && !ortulu) sacOn = `<g fill="${sac}" ${cz}>${[[28, 30], [72, 30], [38, 21], [62, 21], [50, 18], [50, 27], [36, 31], [64, 31]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="9.5"/>`).join('')}</g>`;
  // başlık
  if (k.bas === 'bere') sapka = `<circle cx="50" cy="10" r="6.5" fill="${bas}" ${cz}/><path d="M20 40c0-34 60-34 60 0z" fill="${bas}" ${cz}/><rect x="17" y="35" width="66" height="10" rx="5" fill="${bas}" ${cz}/>`;
  else if (k.bas === 'kasket') sapka = `<path d="M19 38c-2-30 64-30 62 0z" fill="${bas}" ${cz}/><path d="M22 37q28 -9 56 0q4 6 -2 8q-26 -7 -52 0q-6 -2 -2 -8z" fill="${bas}" ${cz}/>`;
  else if (k.bas === 'ters') sapka = `<path d="M20 40c0-34 60-34 60 0z" fill="${bas}" ${cz}/><path d="M34 40q16 -12 32 0" fill="none" ${cz}/>`;
  else if (k.bas === 'bandana') sapka = `<path d="M21 42c-2-32 60-32 58 0q-29 -9 -58 0z" fill="${bas}" ${cz}/><path d="M78 38l12 2l-8 8z" fill="${bas}" ${cz}/>`;
  else if (k.bas === 'kagit') sapka = `<path d="M24 27l24 -24l28 22z" fill="${bas}" ${cz}/><path d="M20 26l60 -3l1 9l-60 3z" fill="${bas}" ${cz}/>`;
  else if (k.bas === 'kurdele') sapka = `<g transform="rotate(-18 66 22)"><path d="M66 22l-13 -8v16zM66 22l13 -8v16z" fill="${bas}" ${cz}/><circle cx="66" cy="22" r="4" fill="${bas}" ${cz}/></g>`;
  // yüz
  yuz = `<circle cx="39" cy="50" r="3.8" fill="#1a1410"/><circle cx="61" cy="50" r="3.8" fill="#1a1410"/><ellipse cx="31" cy="59" rx="5" ry="3.2" fill="${hex(R.yanak)}"/><ellipse cx="69" cy="59" rx="5" ry="3.2" fill="${hex(R.yanak)}"/><path d="M45.5 63q4.5 4 9 0" fill="none" stroke="#7a2a22" stroke-width="3" stroke-linecap="round"/>`;
  if (k.aksesuar.includes('cil')) yuz += `<g fill="${hex(R.cil)}">${[[43, 56], [47, 58.5], [53, 58.5], [57, 56], [50, 55.5]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.3"/>`).join('')}</g>`;
  if (k.aksesuar.includes('yarabandi')) yuz += `<rect x="42.5" y="52.5" width="15" height="5.5" rx="1.5" transform="rotate(-7 50 55)" fill="#fffaf0" stroke="${M}" stroke-width="1.8"/>`;
  if (k.aksesuar.includes('gozluk')) yuz += `<g fill="none" stroke="${M}" stroke-width="2.6"><circle cx="39" cy="50" r="8.5"/><circle cx="61" cy="50" r="8.5"/><path d="M47.5 49h5M30.5 49l-8 -2M69.5 49l8 -2"/></g>`;
  const zemin = secenek.zemin === undefined ? '#1c4fa1' : secenek.zemin;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 104" role="img" aria-label="${(k.ad || 'Çocuk').replace(/[<>&"]/g, '')}">${zemin ? `<rect width="100" height="104" fill="${zemin}"/>` : ''}${arka}${govde}${boyun}<circle cx="50" cy="48" r="28" fill="${ten}" ${cz}/>${ortulu ? '' : sacOn}${yuz}${sapka}</svg>`;
}
