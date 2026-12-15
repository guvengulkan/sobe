/*
MAHALLE — Tekir, mahallenin kedisi
Ana sayfada tabelanın üstünde oturur; sayfa kayınca aşağı iner, kaldırımda yürür,
oyuncuya sıradaki adımı gösterir (kılık seç, oda kur, kodu gruba at...).

  import { tekirTabelaSVG, tekirRehber } from './ortak/tekir.js';

ÇİZİM
  tekirTabelaSVG()      -> önden, tabelanın kenarına tünemiş Tekir (SVG yazısı). Göz bebekleri .bebek
                           sınıfında; imleci izlemesi için tekirGozIzle(svgKok) kullan.
                           Tabelanın üst kenarı viewBox'ta y=160: patiler ve kuyruk onun altına sarkar.
  tekirYanSVG()         -> yandan Tekir. Duruş, kök öğedeki data-poz ile değişir:
                           'yuru' | 'otur' | 'goster' | 'uyu'. Üç ayrı gövde çizimi (.ty-yuru-g,
                           .ty-otur-g, .ty-uyu-g) ve hepsinin paylaştığı tek kafa (.ty-kafa) var;
                           kafanın yeri ve hangi gövdenin göründüğü sayfanın CSS'inde (index.html).

REHBER
  tekirRehber({ adimlar, kok }) -> { git(x), soyle(metin, eylem), sus() }
    adimlar: [{ hedef: Element, laf: () => metin | null, eylem?: { yazi, yap() } }]
    Görünen ilk hedefin lafını söyler. "Sustur" denirse 'mahalle-tekir-sus' anahtarına yazar.
  Hareket azaltma tercihinde Tekir yürümez, yerinde belirir; balon yine çıkar.
*/

const MUR = '#2b2118';        // mürekkep
const TUY = '#b89a7c';        // kürk
const TUY_K = '#96785c';      // uzak bacaklar, gölge
const CIZ = '#5a4233';        // tekir çizgileri
const AK = '#fbf0dc';         // ağız çevresi, göğüs, çoraplar
const AK_K = '#e2d2b6';       // uzak çoraplar
const GOZ = '#dbe45c';
const PEMBE = '#f0948a';
const TASMA = '#e23d22';
const PUL = '#ffd76a';

/* ---------- fırça yardımcıları ---------- */
const f = n => Math.round(n * 10) / 10;
// tekir çizgisi: dibi kalın, ucu sivri fırça darbesi. k: kavis
const dil = (x1, y1, x2, y2, w = 8, k = 0) => {
  const dx = x2 - x1, dy = y2 - y1, u = Math.hypot(dx, dy), nx = -dy / u, ny = dx / u, h = w / 2;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return `M${f(x1 + nx * h)} ${f(y1 + ny * h)}Q${f(mx + nx * (k + h * .9))} ${f(my + ny * (k + h * .9))} ${f(x2)} ${f(y2)}Q${f(mx + nx * (k - h * .9))} ${f(my + ny * (k - h * .9))} ${f(x1 - nx * h)} ${f(y1 - ny * h)}Z`;
};
const cizgiler = (...a) => `<path d="${a.map(c => dil(...c)).join('')}" fill="${CIZ}" stroke="${CIZ}" stroke-width="1.6" stroke-linejoin="round"/>`;
// biçim bir kez tanımlanır (defs), sonra boya + içi (kırpılı) + mürekkep
const tanim = (id, d) => `<path id="${id}" d="${d}"/><clipPath id="${id}c"><use href="#${id}"/></clipPath>`;
const boya = (id, ic = '', renk = TUY, sw = 7) => `<use href="#${id}" fill="${renk}"/><g clip-path="url(#${id}c)">${ic}</g><use href="#${id}" fill="none" stroke="${MUR}" stroke-width="${sw}" stroke-linejoin="round"/>`;
// kuyruk: uçtan dibe çizilir; halkalar çizgi kesikleriyle
const kuyruk = (d, sw = 16, halka = '10 11 6 12 6 13 6 14 5 999') => {
  const [, ux, uy] = d.match(/^M(-?[\d.]+)[ ,](-?[\d.]+)/);
  return `<path d="${d}" fill="none" stroke="${MUR}" stroke-width="${sw + 12}" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${TUY}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${CIZ}" stroke-width="${sw}" stroke-dasharray="${halka}"/>
    <path d="M${ux} ${uy}h.01" fill="none" stroke="${CIZ}" stroke-width="${sw}" stroke-linecap="round"/>`;
};
const tasma = (d, px, py) => `<path d="${d}" fill="none" stroke="${MUR}" stroke-width="13" stroke-linecap="round"/>
  <path d="${d}" fill="none" stroke="${TASMA}" stroke-width="6.5" stroke-linecap="round"/>
  <circle cx="${px}" cy="${py}" r="7.5" fill="${PUL}" stroke="${MUR}" stroke-width="3.5"/><circle cx="${px - 2}" cy="${py - 2}" r="1.8" fill="#fff"/>`;
const ince = (d, sw = 2.6) => `<path d="${d}" fill="none" stroke="${MUR}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------- önden: tabelanın kenarında ---------- */
const ON_KAFA = 'M-58-22C-70-6-74 10-70 24q-6 4-14 3 6 10 20 15C-50 56-24 62 0 62S50 56 64 42q14-5 20-15-8 1-14-3C74 10 70-6 58-22 46-42 22-50 0-50S-46-42-58-22Z';

export function tekirTabelaSVG() {
  return `<svg class="tekir-svg" viewBox="0 -16 240 242" aria-hidden="true">
  <defs>
    ${tanim('tk-kb', ON_KAFA)}
    ${tanim('tk-gb', 'M36 164C32 128 50 104 96 100 150 92 212 104 218 164Z')}
    <clipPath id="tk-oturak"><rect x="0" y="-16" width="240" height="176"/></clipPath>
    <clipPath id="tk-gk"><ellipse cx="-30" cy="2" rx="13" ry="14"/><ellipse cx="30" cy="2" rx="13" ry="14"/></clipPath>
  </defs>
  <!-- kuyruk: tabelanın önüne sarkar -->
  <g class="tk-kuyruk">${kuyruk('M186 196C184 208 200 212 210 202 226 186 228 156 204 144')}</g>
  <!-- gövde -->
  <g clip-path="url(#tk-oturak)">
    ${boya('tk-gb', cizgiler([186, 100, 180, 132, 9, 2], [202, 106, 196, 140, 9, 2], [215, 126, 208, 152, 8, 2]) + `<ellipse cx="99" cy="164" rx="44" ry="30" fill="${AK}"/>`)}
  </g>
  <!-- kafa -->
  <g class="tk-kafa"><g transform="translate(98 74) rotate(-4)">
    <g class="tk-kulak-s"><path d="M-64-10C-72-38-70-62-62-84-42-74-22-60-8-44Z" fill="${TUY}" stroke="${MUR}" stroke-width="7" stroke-linejoin="round"/><path d="M-57-30C-61-46-60-58-57-68-45-60-35-52-27-45Z" fill="${PEMBE}"/></g>
    <g class="tk-kulak-g"><path d="M64-10C70-30 71-46 69-58l-9-4 6-11C65-77 63-81 62-84 42-74 22-60 8-44Z" fill="${TUY}" stroke="${MUR}" stroke-width="7" stroke-linejoin="round"/><path d="M57-30C60-42 60-50 57-59 46-56 35-50 27-45Z" fill="${PEMBE}"/></g>
    ${boya('tk-kb', cizgiler([0, -52, 0, -25, 10], [-19, -50, -14, -28, 9, -1.5], [19, -50, 14, -28, 9, 1.5], [-74, 2, -49, 5, 9], [-73, 19, -52, 17, 8], [74, 2, 49, 5, 9], [73, 19, 52, 17, 8]) + `
      <ellipse cx="0" cy="44" rx="36" ry="28" fill="${AK}"/>
      <ellipse cx="-50" cy="30" rx="10" ry="6" fill="${PEMBE}" opacity=".5"/><ellipse cx="50" cy="30" rx="10" ry="6" fill="${PEMBE}" opacity=".5"/>`)}
    <g class="tk-goz">
      <ellipse cx="-30" cy="2" rx="15" ry="16" fill="${GOZ}" stroke="${MUR}" stroke-width="4.5"/>
      <ellipse cx="30" cy="2" rx="15" ry="16" fill="${GOZ}" stroke="${MUR}" stroke-width="4.5"/>
      <g clip-path="url(#tk-gk)"><g class="bebek"><ellipse cx="-30" cy="3" rx="8.5" ry="11.5" fill="${MUR}"/><ellipse cx="30" cy="3" rx="8.5" ry="11.5" fill="${MUR}"/>
      <circle cx="-34" cy="-3" r="3.6" fill="#fff"/><circle cx="26" cy="-3" r="3.6" fill="#fff"/><circle cx="-26" cy="9" r="1.6" fill="#fff"/><circle cx="34" cy="9" r="1.6" fill="#fff"/></g></g>
    </g>
    <path d="M-7 20Q0 18 7 20 4 27 0 28-4 27-7 20Z" fill="${PEMBE}" stroke="${MUR}" stroke-width="3" stroke-linejoin="round"/>
    ${ince('M0 28v4M0 32q-6 8-14 3M0 32q6 8 14 3', 3.6)}
    ${ince('M-38 36C-54 34-72 36-92 42M-38 42C-54 46-68 52-84 62M38 36C54 34 72 36 92 42M38 42C54 46 68 52 84 62')}
  </g></g>
  <!-- tasma, pul, patiler tabelanın kenarında -->
  ${tasma('M76 139C90 146 108 146 122 139', 99, 152)}
  <g fill="${AK}" stroke="${MUR}" stroke-width="6.5"><rect x="50" y="136" width="31" height="39" rx="15.5"/><rect x="117" y="136" width="31" height="39" rx="15.5"/></g>
  ${ince('M61 165v6M70 165v6M128 165v6M137 165v6', 2.8)}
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
      const dx = hx - (r.left + r.width * .41), dy = hy - (r.top + r.height * .38);
      const u = Math.hypot(dx, dy) || 1, k = Math.min(1, u / 260);
      bebek.style.transform = `translate(${(dx / u * 4.5 * k).toFixed(2)}px,${(dy / u * 3.5 * k).toFixed(2)}px)`;
    });
  }, { passive: true });
}

/* ---------- yandan: üç gövde, tek kafa ---------- */
// bacaklar kalçadan (0,0) aşağı 60 birim; üstü açık, gövdeye karışır
const BACAK_O = 'M-12-8C-13 18-12 34-11 46-14 56-8 60 0 60h13C22 60 23 50 16 46 13 36 14 18 13-8';
const BACAK_A = 'M-17-8C-18 16-15 32-11 45-14 56-8 60 0 60h12C21 60 22 50 15 46 13 34 17 16 16-8';
const CORAP = 'M-7.5 42C-10 52-6 56.5 0 56.5h12.500C18 56.5 19 50 12.5 47.5 11.5 46 11.5 44 11.5 42Z';
const bacak = (cls, x, y, d, renk = TUY, ak = AK) => `<g class="${cls}" style="transform-origin:${x}px ${y}px"><g transform="translate(${x} ${y}) scale(1.12 1)">
    <path d="${d}" fill="${renk}" stroke="${MUR}" stroke-width="7" stroke-linejoin="round"/><path d="${CORAP}" fill="${ak}"/></g></g>`;

const YAN_KAFA = `
  <path d="M-54-8C-60-34-58-56-50-74-32-66-16-54-4-42Z" fill="${TUY}" stroke="${MUR}" stroke-width="7" stroke-linejoin="round"/><path d="M-48-26C-51-42-50-52-47-60-37-54-28-47-21-41Z" fill="${PEMBE}"/>
  <path d="M22-42C30-54 42-66 54-72 58-63 60-54 60-46l-8-2 7 11C58-30 56-24 54-20Z" fill="${TUY_K}" stroke="${MUR}" stroke-width="7" stroke-linejoin="round"/>
  ${boya('ty-kb', cizgiler([2, -48, 3, -25, 9], [-15, -46, -10, -27, 8, -1.5], [19, -46, 15, -28, 8, 1.5], [-64, 3, -43, 6, 8], [-63, 18, -45, 16, 7], [60, 2, 46, 4, 7]) + `
    <ellipse cx="10" cy="36" rx="31" ry="23" fill="${AK}"/>
    <ellipse cx="-38" cy="25" rx="9" ry="5.5" fill="${PEMBE}" opacity=".5"/><ellipse cx="48" cy="23" rx="6" ry="5" fill="${PEMBE}" opacity=".5"/>`)}
  <g class="ty-goz-ac">
    <ellipse cx="-18" cy="2" rx="13" ry="14.5" fill="${GOZ}" stroke="${MUR}" stroke-width="4.5"/>
    <ellipse cx="30" cy="1" rx="11.5" ry="14" fill="${GOZ}" stroke="${MUR}" stroke-width="4.5"/>
    <ellipse cx="-16.5" cy="3" rx="7.5" ry="10.5" fill="${MUR}"/><ellipse cx="31.5" cy="2" rx="6.6" ry="10" fill="${MUR}"/>
    <circle cx="-20.5" cy="-3" r="3.3" fill="#fff"/><circle cx="27.5" cy="-4" r="3" fill="#fff"/>
  </g>
  <g class="ty-goz-kapa">${ince('M-31 3q13 10 26 0M19 2q11 10 23 0', 4.6)}</g>
  <path d="M4 17Q10 15.5 16 17 14 23 10 24 6 23 4 17Z" fill="${PEMBE}" stroke="${MUR}" stroke-width="3" stroke-linejoin="round"/>
  ${ince('M10 24v3M10 27q-5 7-12 3M10 27q5 7 12 3', 3.4)}
  ${ince('M-22 32C-38 30-56 32-76 37M-22 38C-38 41-52 46-68 56M42 29C54 25 66 24 80 26M42 35C54 36 64 39 76 45')}`;

export function tekirYanSVG() {
  return `<svg class="tekir-yan" viewBox="0 0 320 200" data-poz="otur" aria-hidden="true">
  <defs>
    ${tanim('ty-kb', 'M-50-18C-60-6-64 8-60 20q-6 4-12 4 5 8 16 11C-40 46-16 48 4 48 26 48 42 44 50 34q7 0 12-6-5-1-8-5C62 8 58-12 48-24 36-40 16-46-2-46-22-46-40-36-50-18Z')}
    ${tanim('ty-yb', 'M52 116C48 92 72 77 112 76 150 75 196 74 216 86 232 96 230 128 212 140 192 151 116 153 84 148 64 144 54 134 52 116Z')}
    ${tanim('ty-ob', 'M150 92C122 100 98 132 98 164 98 180 110 188 126 188H202C212 188 212 177 206 173 203 150 210 122 198 100 190 88 168 86 150 92Z')}
    ${tanim('ty-ub', 'M60 188C44 160 70 112 136 110 190 108 232 130 240 170 242 182 236 188 226 188Z')}
  </defs>
  <ellipse class="ty-golge" cx="160" cy="189" rx="108" ry="7" fill="${MUR}" opacity=".16"/>
  <!-- yürürken -->
  <g class="ty-yuru-g"><g class="ty-govde-g">
    <g class="ty-kuyruk" style="transform-origin:64px 108px">${kuyruk('M58 30C50 20 34 28 30 46 24 72 34 100 66 108')}</g>
    ${bacak('ty-bacak ty-ua', 100, 129, BACAK_A, TUY_K, AK_K)}
    ${bacak('ty-bacak ty-uo', 209, 129, BACAK_O, TUY_K, AK_K)}
    ${boya('ty-yb', cizgiler([92, 74, 98, 106, 10, 2], [114, 72, 119, 104, 10, 2], [136, 72, 140, 102, 10, 2], [158, 72, 161, 100, 10, 2], [180, 72, 182, 96, 9, 2], [48, 106, 70, 103, 8, -1]) + `<ellipse cx="226" cy="124" rx="18" ry="24" fill="${AK}"/>`)}
    ${bacak('ty-bacak ty-ya', 82, 129, BACAK_A)}
    ${bacak('ty-bacak ty-yo', 190, 129, BACAK_O)}
    ${tasma('M204 122C212 136 224 136 232 120', 222, 136)}
  </g></g>
  <!-- otururken -->
  <g class="ty-otur-g" transform="translate(10 0)">
    <g class="ty-okuyruk" style="transform-origin:112px 172px">${kuyruk('M58 142C50 136 42 148 48 160 56 176 86 178 112 172')}</g>
    ${boya('ty-ob', cizgiler([128, 100, 150, 112, 9, -2], [110, 120, 133, 130, 9, -2], [99, 142, 122, 148, 8, -2]) + `<path d="M186 112h40v90h-40z" fill="${TUY_K}"/><path d="M186 173h30v22h-30z" fill="${AK_K}"/>`)}
    ${ince('M124 187C104 176 105 142 133 138 155 136 167 154 163 174', 5)}
    <path d="M140 189C135 178 145 171 157 171 169 171 175 180 171 189Z" fill="${AK}" stroke="${MUR}" stroke-width="6" stroke-linejoin="round"/>
    ${cizgiler([112, 156, 132, 152, 7, 1], [118, 170, 136, 164, 6, 1])}
    <g class="ty-oyakin"><path d="M166 118C164 140 166 160 168 174 164 184 170 189 178 189H190C198 189 199 180 193 176 190 160 192 140 192 118" fill="${TUY}" stroke="${MUR}" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M171.5 172C169 181 172 185.5 178 185.5h12C195 185.5 196 180 190 177.5 189.5 176 189.5 174 189.5 172Z" fill="${AK}"/></g>
    ${tasma('M152 110C166 122 192 122 204 108', 177, 123)}
  </g>
  <!-- uyurken -->
  <g class="ty-uyu-g" transform="translate(10 0)">
    <g class="ty-nefes" style="transform-origin:150px 188px">${boya('ty-ub', cizgiler([98, 116, 103, 146, 10, 2], [122, 110, 126, 140, 10, 2], [146, 108, 149, 136, 10, 2], [54, 158, 76, 152, 8, -1]))}
    ${ince('M86 187C70 160 92 136 124 144', 5)}</g>
    <g class="ty-ukuyruk">${kuyruk('M126 176C104 180 80 183 62 178 52 176 47 170 50 163')}</g>
  </g>
  <!-- kafa: bütün duruşlarda aynı; yeri CSS'te -->
  <g class="ty-kafa"><g class="ty-kafa-i"><g transform="scale(.92)">${YAN_KAFA}</g></g></g>
  <g class="ty-el" style="transform-origin:199px 136px"><g transform="translate(199 136)"><path d="${BACAK_O}" fill="${TUY}" stroke="${MUR}" stroke-width="7" stroke-linejoin="round"/><path d="${CORAP}" fill="${AK}"/></g></g>
  <g class="ty-zzz" fill="${MUR}" font-family="Caveat Brush, cursive" font-size="30"><text x="276" y="90">z</text><text x="292" y="66" font-size="23">z</text></g>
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
