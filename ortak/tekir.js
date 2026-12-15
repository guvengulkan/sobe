/*
MAHALLE — Tekir, mahallenin kedisi
Ana sayfada tabelanın üstünde oturur; sayfa kayınca aşağı iner, kaldırımda yürür,
oyuncuya sıradaki adımı gösterir (kılık seç, oda kur, kodu gruba at...).

  import { tekirTabelaSVG, tekirRehber } from './ortak/tekir.js';

ÇİZİM
  tekirTabelaSVG()      -> önden, tabelanın kenarına tünemiş Tekir (SVG yazısı). Göz bebekleri .bebek
                           sınıfında; imleci izlemesi için tekirGozIzle(svgKok) kullan.
  tekirYanSVG()         -> yandan, eklemli Tekir (yürür, oturur, gösterir, uyur). Duruş, kök
                           öğedeki data-poz ile değişir: 'yuru' | 'otur' | 'goster' | 'uyu'.

REHBER
  tekirRehber({ adimlar, kok }) -> { git(x), soyle(metin, eylem), sus() }
    adimlar: [{ hedef: Element, laf: () => metin | null, eylem?: { yazi, yap() } }]
    Görünen ilk hedefin lafını söyler. "Sustur" denirse 'mahalle-tekir-sus' anahtarına yazar.
  Hareket azaltma tercihinde Tekir yürümez, yerinde belirir; balon yine çıkar.
*/

const MUR = '#2b2118';        // mürekkep
const TUY = '#c09b72';        // kürk
const TUY_K = '#9c7853';      // uzak bacaklar, gölge
const CIZ = '#6a4a33';        // tekir çizgileri
const AK = '#f6ead4';         // göğüs, patiler
const GOZ = '#cfe05a';
const PEMBE = '#ec8f86';
const TASMA = '#e23d22';
const PUL = '#ffd76a';

/* ---------- önden: tabelanın kenarında ---------- */
export function tekirTabelaSVG() {
  return `<svg class="tekir-svg" viewBox="0 0 220 210" aria-hidden="true">
  <defs>
    <clipPath id="tk-oturak"><rect x="0" y="0" width="220" height="132"/></clipPath>
    <clipPath id="tk-kafa"><path d="M34 70 C30 36 58 22 92 22 C128 22 154 38 150 72 C156 82 156 92 146 98 C150 110 138 118 128 116 C116 128 70 128 58 116 C46 118 36 110 40 98 C28 92 28 80 34 70 Z"/></clipPath>
  </defs>
  <!-- kuyruk: tabelanın önüne sarkar -->
  <g class="tk-kuyruk">
    <path d="M168 112 C198 116 204 152 190 178 C184 190 170 192 164 182" fill="none" stroke="${MUR}" stroke-width="24" stroke-linecap="round"/>
    <path d="M168 112 C198 116 204 152 190 178 C184 190 170 192 164 182" fill="none" stroke="${TUY}" stroke-width="15" stroke-linecap="round"/>
    <path d="M185 124 l11 -5 M191 143 l12 0 M189 162 l11 5" stroke="${CIZ}" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M172 184 C168 188 165 187 164 182" fill="none" stroke="${AK}" stroke-width="14" stroke-linecap="round"/>
  </g>
  <!-- gövde -->
  <g clip-path="url(#tk-oturak)">
    <path d="M40 136 C30 92 62 70 110 70 C158 70 186 96 178 136 Z" fill="${TUY}" stroke="${MUR}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M140 80 q10 16 5 34 M158 90 q9 14 5 30 M171 106 q4 9 2 20" fill="none" stroke="${CIZ}" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M70 136 C64 112 76 96 96 94 C116 96 128 112 122 136 Z" fill="${AK}"/>
  </g>
  <!-- kulaklar -->
  <g class="tk-kulak-s"><path d="M44 60 L36 12 L80 34 Z" fill="${TUY}" stroke="${MUR}" stroke-width="7" stroke-linejoin="round"/><path d="M48 44 L45 24 L64 36 Z" fill="${PEMBE}"/><path d="M48 46 l6 -8 M52 48 l4 -10" stroke="${AK}" stroke-width="2.5" stroke-linecap="round"/></g>
  <g class="tk-kulak-g"><path d="M140 60 L150 12 L106 34 Z" fill="${TUY}" stroke="${MUR}" stroke-width="7" stroke-linejoin="round"/><path d="M136 44 L141 24 L122 36 Z" fill="${PEMBE}"/><path d="M136 46 l-6 -8 M132 48 l-4 -10" stroke="${AK}" stroke-width="2.5" stroke-linecap="round"/></g>
  <!-- kafa: yanaklar tüylü -->
  <g class="tk-kafa">
    <path d="M34 70 C30 36 58 22 92 22 C128 22 154 38 150 72 C156 82 156 92 146 98 C150 110 138 118 128 116 C116 128 70 128 58 116 C46 118 36 110 40 98 C28 92 28 80 34 70 Z" fill="${TUY}" stroke="${MUR}" stroke-width="7" stroke-linejoin="round"/>
    <g clip-path="url(#tk-kafa)">
      <path d="M92 24 v16 M76 26 l4 15 M108 26 l-4 15" stroke="${CIZ}" stroke-width="6" stroke-linecap="round"/>
      <path d="M30 64 h16 M30 80 l15 -4 M154 64 h-16 M154 80 l-15 -4" stroke="${CIZ}" stroke-width="5.5" stroke-linecap="round"/>
      <ellipse cx="92" cy="98" rx="30" ry="22" fill="${AK}"/>
      <ellipse cx="56" cy="92" rx="11" ry="7" fill="${PEMBE}" opacity=".45"/>
      <ellipse cx="128" cy="92" rx="11" ry="7" fill="${PEMBE}" opacity=".45"/>
    </g>
    <g class="tk-goz">
      <ellipse cx="70" cy="70" rx="11.5" ry="12.5" fill="${GOZ}" stroke="${MUR}" stroke-width="4"/>
      <ellipse cx="114" cy="70" rx="11.5" ry="12.5" fill="${GOZ}" stroke="${MUR}" stroke-width="4"/>
      <g class="bebek"><ellipse cx="70" cy="71" rx="3.6" ry="9" fill="${MUR}"/><ellipse cx="114" cy="71" rx="3.6" ry="9" fill="${MUR}"/>
      <circle cx="73.5" cy="65" r="2.6" fill="#fff"/><circle cx="117.5" cy="65" r="2.6" fill="#fff"/></g>
    </g>
    <path d="M56 54 q12 -6 23 1 M128 54 q-12 -6 -23 1" fill="none" stroke="${MUR}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M86 88 h12 l-6 7 z" fill="${PEMBE}" stroke="${MUR}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M92 95 q-6 8 -13 2 M92 95 q6 8 13 2" fill="none" stroke="${MUR}" stroke-width="3.8" stroke-linecap="round"/>
    <g fill="${MUR}"><circle cx="74" cy="99" r="1.6"/><circle cx="69" cy="95" r="1.6"/><circle cx="110" cy="99" r="1.6"/><circle cx="115" cy="95" r="1.6"/></g>
    <path d="M62 96 l-34 -5 M62 103 l-32 7 M122 96 l34 -5 M122 103 l32 7" stroke="${MUR}" stroke-width="2.6" stroke-linecap="round"/>
  </g>
  <!-- tasma -->
  <path d="M60 124 C80 134 106 134 126 124" fill="none" stroke="${MUR}" stroke-width="13" stroke-linecap="round"/>
  <path d="M60 124 C80 134 106 134 126 124" fill="none" stroke="${TASMA}" stroke-width="7" stroke-linecap="round"/>
  <!-- patiler tabelanın kenarında -->
  <g fill="${AK}" stroke="${MUR}" stroke-width="6.5"><rect x="62" y="122" width="27" height="24" rx="12"/><rect x="99" y="122" width="27" height="24" rx="12"/></g>
  <path d="M71 137 v6 M80 137 v6 M108 137 v6 M117 137 v6" stroke="${MUR}" stroke-width="2.8" stroke-linecap="round"/>
  <g class="tk-pul"><circle cx="93" cy="137" r="7.5" fill="${PUL}" stroke="${MUR}" stroke-width="3.5"/><path d="M90 136 h6" stroke="${MUR}" stroke-width="2.2" stroke-linecap="round"/></g>
</svg>`;
}

/* göz bebekleri imleci (ya da hedefi) izlesin */
export function tekirGozIzle(svgKok) {
  const bebek = svgKok.querySelector('.bebek');
  if (!bebek || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = 0, hx = 0, hy = 0;
  addEventListener('pointermove', e => {
    hx = e.clientX; hy = e.clientY;
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      const r = svgKok.getBoundingClientRect();
      const dx = hx - (r.left + r.width * .42), dy = hy - (r.top + r.height * .34);
      const u = Math.hypot(dx, dy) || 1, k = Math.min(1, u / 260);
      bebek.style.transform = `translate(${(dx / u * 4.5 * k).toFixed(2)}px,${(dy / u * 3.5 * k).toFixed(2)}px)`;
    });
  }, { passive: true });
}

/* ---------- yandan: eklemli ---------- */
const bacak = (cls, x, renk, boy = 52) => `<g class="${cls}" style="transform-origin:${x + 11}px 96px">
    <path d="M${x} 92 v${boy} q0 11 11 11 q11 0 11 -11 v-${boy} z" fill="${renk}" stroke="${MUR}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M${x - 3} ${boy + 95} q14 -6 28 0 q2 10 -14 10 q-16 0 -14 -10 z" fill="${AK}" stroke="${MUR}" stroke-width="5.5" stroke-linejoin="round"/>
  </g>`;
const YAN_KAFA = `
  <path d="M190 40 L190 4 L218 26 Z" fill="${TUY_K}" stroke="${MUR}" stroke-width="6.5" stroke-linejoin="round"/>
  <path d="M230 26 L256 2 L258 46 Z" fill="${TUY}" stroke="${MUR}" stroke-width="6.5" stroke-linejoin="round"/>
  <path d="M240 26 L252 15 L253 36 Z" fill="${PEMBE}"/>
  <path d="M180 58 C178 32 200 22 222 22 C248 22 266 36 264 60 C270 68 268 80 260 84 C260 96 248 102 238 100 C228 108 206 108 196 100 C184 100 176 90 180 80 C172 74 174 64 180 58 Z" fill="${TUY}" stroke="${MUR}" stroke-width="6.5" stroke-linejoin="round"/>
  <path d="M222 24 v13 M209 26 l3 12 M235 26 l-3 12" stroke="${CIZ}" stroke-width="5" stroke-linecap="round"/>
  <path d="M182 62 h11 M184 76 l10 -3" stroke="${CIZ}" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="229" cy="84" rx="24" ry="16" fill="${AK}"/>
  <g class="ty-goz-ac">
    <ellipse cx="206" cy="60" rx="9" ry="10.5" fill="${GOZ}" stroke="${MUR}" stroke-width="3.8"/>
    <ellipse cx="239" cy="59" rx="9.5" ry="11" fill="${GOZ}" stroke="${MUR}" stroke-width="3.8"/>
    <ellipse cx="208" cy="61" rx="3" ry="7.5" fill="${MUR}"/><ellipse cx="241" cy="60" rx="3.2" ry="8" fill="${MUR}"/>
    <circle cx="210.5" cy="56" r="2.2" fill="#fff"/><circle cx="243.5" cy="55" r="2.3" fill="#fff"/>
  </g>
  <g class="ty-goz-kapa" fill="none" stroke="${MUR}" stroke-width="4" stroke-linecap="round"><path d="M198 62 q8 6 16 0"/><path d="M231 61 q8 6 17 0"/></g>
  <path d="M217 46 q-8 -5 -17 0 M231 45 q9 -5 17 0" fill="none" stroke="${MUR}" stroke-width="4" stroke-linecap="round"/>
  <path d="M227 76 h11 l-5.5 6 z" fill="${PEMBE}" stroke="${MUR}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M232.5 82 q-5 7 -11 2 M232.5 82 q5 7 11 2" fill="none" stroke="${MUR}" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M215 86 l-30 -2 M217 92 l-28 6 M249 86 l26 -6 M249 92 l24 4" stroke="${MUR}" stroke-width="2.4" stroke-linecap="round"/>`;
const tasma = (d, px, py) => `<path d="${d}" fill="none" stroke="${MUR}" stroke-width="13" stroke-linecap="round"/>
  <path d="${d}" fill="none" stroke="${TASMA}" stroke-width="7" stroke-linecap="round"/>
  <circle cx="${px}" cy="${py}" r="7" fill="${PUL}" stroke="${MUR}" stroke-width="3.5"/>`;

export function tekirYanSVG() {
  return `<svg class="tekir-yan" viewBox="0 0 280 180" data-poz="otur" aria-hidden="true">
  <ellipse class="ty-golge" cx="146" cy="166" rx="90" ry="8" fill="${MUR}" opacity=".18"/>
  <!-- yürürken / uyurken: eklemli gövde -->
  <g class="ty-yuru-g">
   <g class="ty-govde-g">
    <g class="ty-kuyruk" style="transform-origin:66px 84px">
      <path d="M68 84 C38 78 26 46 42 22" fill="none" stroke="${MUR}" stroke-width="23" stroke-linecap="round"/>
      <path d="M68 84 C38 78 26 46 42 22" fill="none" stroke="${TUY}" stroke-width="14" stroke-linecap="round"/>
      <path d="M46 70 l-9 7 M35 52 l-11 2 M36 36 l-10 -4" stroke="${CIZ}" stroke-width="5" stroke-linecap="round"/>
      <path d="M42 24 l0 -1" stroke="${AK}" stroke-width="14" stroke-linecap="round"/>
    </g>
    ${bacak('ty-bacak ty-ua', 104, TUY_K)}
    ${bacak('ty-bacak ty-uo', 150, TUY_K)}
    <path d="M62 82 C60 58 90 52 130 52 C170 52 194 58 196 84 C198 108 172 118 130 118 C90 118 64 108 62 82 Z" fill="${TUY}" stroke="${MUR}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M100 54 q4 12 -2 24 M121 52 q4 12 -1 24 M142 52 q4 12 -1 24 M163 54 q4 11 -1 22" fill="none" stroke="${CIZ}" stroke-width="6" stroke-linecap="round"/>
    <path d="M150 114 C164 104 184 100 194 90 C196 106 178 116 150 116 Z" fill="${AK}"/>
    <path d="M70 76 q10 -6 22 -2 M68 90 q12 -5 24 0" fill="none" stroke="${CIZ}" stroke-width="5.5" stroke-linecap="round"/>
    ${bacak('ty-bacak ty-ya', 80, TUY)}
    ${bacak('ty-bacak ty-yo', 170, TUY)}
    ${tasma('M188 52 C196 70 198 86 192 100', 196, 100)}
    <g class="ty-kafa" style="transform-origin:200px 84px"><g transform="translate(-6 2) scale(.94)" style="transform-origin:220px 60px">${YAN_KAFA}</g></g>
   </g>
  </g>
  <!-- otururken: ayrı çizim -->
  <g class="ty-otur-g">
    <g class="ty-okuyruk" style="transform-origin:118px 152px">
      <path d="M120 154 C88 162 58 160 54 136" fill="none" stroke="${MUR}" stroke-width="22" stroke-linecap="round"/>
      <path d="M120 154 C88 162 58 160 54 136" fill="none" stroke="${TUY}" stroke-width="13" stroke-linecap="round"/>
      <path d="M96 151 l1 9 M76 150 l-2 10" stroke="${CIZ}" stroke-width="5" stroke-linecap="round"/>
      <path d="M54 138 l0 -1" stroke="${AK}" stroke-width="13" stroke-linecap="round"/>
    </g>
    ${bacak('ty-ouzak', 176, TUY_K, 54)}
    <path d="M110 158 C92 156 92 118 108 98 C120 80 146 70 170 74 C192 80 200 104 194 128 C190 140 192 150 194 158 Z" fill="${TUY}" stroke="${MUR}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M128 82 q8 8 6 20 M144 74 q8 10 6 22 M112 104 q8 6 10 16" fill="none" stroke="${CIZ}" stroke-width="6" stroke-linecap="round"/>
    <path d="M170 80 C188 88 196 116 190 152 L176 152 C176 122 170 100 160 92 Z" fill="${AK}"/>
    <ellipse cx="128" cy="134" rx="28" ry="25" fill="${TUY}" stroke="${MUR}" stroke-width="6"/>
    <path d="M112 122 q12 -5 24 1 M110 136 q12 -5 26 1" fill="none" stroke="${CIZ}" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M100 153 q16 -7 34 0 q2 10 -17 10 q-19 0 -17 -10 z" fill="${AK}" stroke="${MUR}" stroke-width="5.5" stroke-linejoin="round"/>
    <g class="ty-oyakin">${bacak('', 158, TUY, 54)}</g>
    ${tasma('M146 78 C162 90 182 90 196 80', 176, 90)}
    <g class="ty-okafa" style="transform-origin:180px 70px"><g transform="translate(-40 -30) scale(.96)" style="transform-origin:220px 60px">${YAN_KAFA}</g></g>
    <g class="ty-el" style="transform-origin:169px 100px">${bacak('', 158, TUY, 50)}</g>
  </g>
  <g class="ty-zzz" fill="${MUR}" font-family="Caveat Brush, cursive" font-size="26"><text x="236" y="40">z</text><text x="250" y="24" font-size="20">z</text></g>
</svg>`;
}

/* ---------- rehber ---------- */
export function tekirRehber({ adimlar = [], kok = document.body, giris = null } = {}) {
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const oku = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const yaz = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };

  const el = document.createElement('div');
  el.className = 'rehber';
  el.innerHTML = `<button class="rehber-kedi" type="button" aria-label="Tekir. Dokun, ne yapacağını söylesin.">${tekirYanSVG()}</button>
    <div class="rehber-balon" role="status" aria-live="polite" hidden>
      <p class="rb-laf"></p>
      <div class="rb-dug"><button type="button" class="rb-eylem" hidden></button><button type="button" class="rb-kapa" aria-label="Kapat">Tamam</button></div>
      <button type="button" class="rb-sus">Tekir sussun</button>
    </div>`;
  kok.appendChild(el);
  const svg = el.querySelector('.tekir-yan'), kedi = el.querySelector('.rehber-kedi');
  const balon = el.querySelector('.rehber-balon'), laf = el.querySelector('.rb-laf');
  const eylemDug = el.querySelector('.rb-eylem');

  let kapaSure, x = -0.2, yon = 1, poz = 'otur', acik = false, gorunur = false, sonLaf = '', eylem = null, uykuSure, yurSure, kapandi = new Set();
  const pozla = p => { poz = p; svg.dataset.poz = p; };
  pozla('otur');

  // x: ekran genişliğinin oranı (0 sol, 1 sağ). Tekir oraya yürür.
  const yerlestir = () => {
    const w = innerWidth, kw = kedi.offsetWidth || 120;
    const px = Math.max(6, Math.min(w - kw - 6, x * (w - kw)));
    el.style.setProperty('--x', px + 'px');
    el.style.setProperty('--yon', yon);
    // balon kedinin hangi yanında açılsın
    el.classList.toggle('sagda', px > w / 2);
  };
  const git = (hx, sonra) => {
    clearTimeout(yurSure); clearTimeout(uykuSure);
    if (acik) kapat();
    if (az || Math.abs(hx - x) < 0.02) { x = hx; yerlestir(); pozla('otur'); sonra && sonra(); return; }
    yon = hx > x ? 1 : -1; x = hx;
    const mesafe = Math.abs(hx - parseFloat(getComputedStyle(el).getPropertyValue('--x') || 0) / innerWidth);
    const sure = Math.max(700, Math.min(2600, 1000 + mesafe * 2600));
    el.style.setProperty('--sure', sure + 'ms');
    pozla('yuru'); yerlestir();
    yurSure = setTimeout(() => { pozla('otur'); sonra && sonra(); uykuyaHazirla(); }, sure);
  };
  const uykuyaHazirla = () => { clearTimeout(uykuSure); uykuSure = setTimeout(() => { if (!acik) pozla('uyu'); }, 16000); };

  const soyle = (metin, e) => {
    if (!metin) return;
    sonLaf = metin; eylem = e || null;
    laf.textContent = metin;
    eylemDug.hidden = !eylem; if (eylem) eylemDug.textContent = eylem.yazi;
    balon.hidden = false; acik = true; balon.style.translate = '';
    requestAnimationFrame(() => {
      // balon ekrandan taşmasın
      // ölçerken balon küçültülmüş durur; genişliği offsetWidth'ten al
      const r = balon.getBoundingClientRect(), w = balon.offsetWidth;
      const sol = el.classList.contains('sagda') ? r.right - w : r.left, sag = sol + w;
      let k = 0;
      if (sag > innerWidth - 8) k = innerWidth - 8 - sag;
      if (sol + k < 8) k = 8 - sol;
      balon.style.translate = k + 'px 0';
      balon.classList.add('var');
    });
    pozla(eylem ? 'goster' : 'otur');
    clearTimeout(uykuSure); clearTimeout(kapaSure);
    kapaSure = setTimeout(function bekle() { if (balon.matches(':hover,:focus-within')) kapaSure = setTimeout(bekle, 3000); else kapat(); }, 10000);
  };
  const kapat = () => { balon.classList.remove('var'); acik = false; setTimeout(() => { if (!acik) balon.hidden = true; }, 200); if (poz === 'goster') pozla('otur'); uykuyaHazirla(); };

  eylemDug.addEventListener('click', () => { const e = eylem; kapat(); e && e.yap(); });
  el.querySelector('.rb-kapa').addEventListener('click', () => { kapandi.add(sonLaf); kapat(); });
  el.querySelector('.rb-sus').addEventListener('click', () => { yaz('mahalle-tekir-sus', '1'); kapat(); });

  // şu an görünen adım
  const aktif = () => {
    let en = null, enSkor = -1;
    for (const a of adimlar) {
      const r = a.hedef.getBoundingClientRect();
      const gor = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      const skor = gor / Math.min(innerHeight, r.height || 1);
      if (gor > 80 && skor > enSkor) { en = a; enSkor = skor; }
    }
    return en;
  };
  let sonAdim = null;
  const bak = () => {
    const a = aktif();
    if (!gorunur || !a || a === sonAdim) return;
    sonAdim = a;
    const metin = a.laf();
    const hedefX = a.x != null ? a.x : (a.hedef.getBoundingClientRect().left + 40) / innerWidth;
    git(Math.max(0, Math.min(1, hedefX)), () => {
      if (metin && oku('mahalle-tekir-sus') !== '1' && !kapandi.has(metin)) soyle(metin, a.eylem && a.eylem());
      else if (acik) kapat();
    });
  };
  // tıkla: o anki adımın lafı (susturulmuş olsa bile söyler)
  kedi.addEventListener('click', () => {
    if (acik) { kapat(); return; }
    if (poz === 'uyu') { pozla('otur'); soyle('Mırr... uyumuyordum.'); return; }
    yaz('mahalle-tekir-sus', null);
    const a = aktif() || adimlar[0];
    soyle((a && a.laf()) || 'Miyav.', a && a.eylem && a.eylem());
  });

  let kaydir = 0;
  addEventListener('scroll', () => { if (!kaydir) kaydir = requestAnimationFrame(() => { kaydir = 0; bak(); }); }, { passive: true });
  addEventListener('resize', yerlestir);

  // görünür olma: giris (tabela) ekrandan çıkınca Tekir aşağı iner
  const goster = ac => {
    if (ac === gorunur) return;
    gorunur = ac; el.classList.toggle('acik', ac);
    if (ac) { x = yon > 0 ? -0.15 : 1.15; yerlestir(); requestAnimationFrame(() => { sonAdim = null; bak(); }); }
    else { kapat(); sonAdim = null; }
  };
  if (giris) new IntersectionObserver(([g]) => goster(!g.isIntersecting), { threshold: 0 }).observe(giris);
  else goster(true);

  return { git, soyle, kapat, guncelle: () => { sonAdim = null; bak(); }, el };
}
