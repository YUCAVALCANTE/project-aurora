// Idioma: ?lang= na URL, depois a escolha salva (a mesma da página inicial), depois o navegador.
const raiz = document.documentElement;
const META = JSON.parse(document.getElementById('meta-idiomas').textContent);
const L = (pt, en) => (raiz.lang === 'en' ? en : pt);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
let desenhar = () => {};
function aplicarIdioma(id) {
  raiz.lang = id === 'en' ? 'en' : 'pt-BR';
  document.title = META[id].titulo;
  $('meta[name="description"]').content = META[id].descricao;
  for (const b of $$('.idiomas button')) b.setAttribute('aria-pressed', String(b.dataset.lang === id));
  for (const el of $$('[data-en]')) {
    const attr = el.dataset.attr || 'alt';
    if (el.dataset.pt === undefined) el.dataset.pt = el.getAttribute(attr);
    el.setAttribute(attr, id === 'en' ? el.dataset.en : el.dataset.pt);
  }
  desenhar();
}
let salvo = null;
try { salvo = localStorage.getItem('idioma'); } catch (e) { /* armazenamento bloqueado */ }
const daUrl = new URLSearchParams(location.search).get('lang');
const inicial = [daUrl, salvo].find((x) => x === 'pt' || x === 'en') || ((navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en');
for (const b of $$('.idiomas button')) b.addEventListener('click', () => {
  aplicarIdioma(b.dataset.lang);
  try { localStorage.setItem('idioma', b.dataset.lang); } catch (e) { /* ignora */ }
});
const pausa = $('#pausa');
pausa.addEventListener('click', () => {
  const p = raiz.classList.toggle('parado');
  pausa.setAttribute('aria-pressed', String(p));
});

// A noite sobre o Brasil: desenho ilustrativo. As bolhas nascem a oeste e andam para leste.
const cv = $('#br'), cx = cv.getContext('2d'), h = $('#h');
const foto = (s) => { const i = new Image(); i.onload = () => desenhar(); i.src = s; return i; };
const base = foto('img/brasil.webp'), luz = foto('img/brasil-luz.webp');
const novo = (w, a) => Object.assign(document.createElement('canvas'), { width: w, height: a });
const tela = novo(1200, 1200), tx = tela.getContext('2d');
// cada peça de vidro acende inteira: o mapa de peças diz a qual delas pertence cada ponto
let dono = null, masc, mx, md;
const guia = new Image();
guia.onload = () => {
  masc = novo(guia.width, guia.height); mx = masc.getContext('2d', { willReadFrequently: true });
  mx.drawImage(guia, 0, 0); const d = mx.getImageData(0, 0, masc.width, masc.height).data;
  dono = new Uint16Array(d.length / 4); for (let i = 0; i < dono.length; i++) dono[i] = d[i * 4] + 256 * d[i * 4 + 1];
  md = mx.createImageData(masc.width, masc.height); desenhar();
};
guia.src = 'img/pecas.png';
const acender = (nivel) => {
  const a = PECAS.map((p) => Math.round(255 * Math.max(0, Math.min(1, p[2] === 2 ? 0 : nivel(.5 + (p[0] - .5) * 1.245, p[1] * 1.228 - .117, p[2])))));
  for (let i = 0; i < dono.length; i++) md.data[i * 4 + 3] = a[dono[i]];
  mx.putImageData(md, 0, 0);
  tx.globalCompositeOperation = 'destination-in'; tx.drawImage(masc, 0, 0, 1200, 1200); tx.globalCompositeOperation = 'source-over';
  cx.drawImage(tela, 0, 0);
};
const suave = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
// hora em que cada bolha se abre, onde, largura e quantas horas dura
const BOLHAS = [[19.1, .60, .05, 6.6], [19.6, .31, .06, 7.2], [20.4, .10, .05, 7], [21.3, -.06, .06, 6.6], [22.2, -.18, .05, 6]];
desenhar = () => {
  const t = +h.value, hh = Math.floor(t) % 24, mm = Math.round((t % 1) * 60);
  $('#h-v').textContent = raiz.lang === 'en' ? `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'am' : 'pm'}` : `${hh}h${String(mm).padStart(2, '0')}`;
  h.setAttribute('aria-valuetext', $('#h-v').textContent);
  const frase = t < 19 ? L('O sinal passa sem tropeço.', 'The signal passes without a stumble.')
    : t < 21 ? L('As primeiras bolhas se abrem.', 'The first bubbles open.')
      : t < 26 ? L('As bolhas seguem para leste. Embaixo delas, o sinal treme.', 'The bubbles drift east. Below them, the signal shakes.')
        : L('Aos poucos, elas costumam se desfazer.', 'Little by little, they usually fade.');
  if ($('#h-t').textContent !== frase) $('#h-t').textContent = frase;
  if (!base.complete || !base.naturalWidth) return;
  cx.clearRect(0, 0, 1200, 1200); cx.drawImage(base, 0, 0, 1200, 1200);
  const dia = Math.max(0, Math.min(1, (19 - t) / 2));
  if (!dia) { cx.fillStyle = 'rgba(8,8,30,.28)'; cx.globalCompositeOperation = 'source-atop'; cx.fillRect(0, 0, 1200, 1200); cx.globalCompositeOperation = 'source-over'; }
  if (!luz.complete || !luz.naturalWidth || !dono) return;
  tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, 1200, 1200); tx.drawImage(luz, 0, 0, 1200, 1200);
  if (dia) {
    // o resto do dia se recolhe para oeste, peça por peça
    const g = tx.createLinearGradient(0, 0, 1500 * dia + 200, 0);
    g.addColorStop(0, '#ffc27a'); g.addColorStop(.45, '#ee4d5a'); g.addColorStop(1, '#7a2a86');
    tx.globalCompositeOperation = 'saturation'; tx.fillStyle = '#888'; tx.fillRect(0, 0, 1200, 1200);
    tx.globalCompositeOperation = 'multiply'; tx.fillStyle = g; tx.fillRect(0, 0, 1200, 1200);
    acender((x) => suave((dia * 1.7 - x) / .5));
    return;
  }
  acender((x, y, br) => {
    let s = 0;
    for (const [ini, x0, larg, dura] of BOLHAS) {
      const v = (t - ini) / dura; if (v <= 0 || v >= 1.25) continue;
      const alc = suave(v * 3) * .48, k = Math.abs(y - .38) / alc; if (k >= 1) continue;
      const eixo = x0 + (t - ini) * .065 + (y - .38) * .2 - .05 * k * k, d = Math.abs(x - eixo) / (larg * (1.15 - .4 * k));
      s = Math.max(s, suave(1.7 - d) * Math.min(1, v * 6) * Math.min(1, (1.25 - v) * 3) * (1 - .35 * k));
    }
    return br ? s : s * .42; // fora do Brasil, a luz é só um rastro
  });
};
let anda = 0;
const parar = () => { cancelAnimationFrame(anda); anda = 0; };
h.addEventListener('input', () => { parar(); desenhar(); });
$('#toca').addEventListener('click', () => {
  parar(); const t0 = performance.now();
  const q = (n) => { const p = Math.min(1, (n - t0) / 14000); h.value = 17 + 12 * p; desenhar(); anda = p < 1 ? requestAnimationFrame(q) : 0; };
  anda = requestAnimationFrame(q);
});
aplicarIdioma(inicial);
