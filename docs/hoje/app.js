(() => {
const $ = s => document.querySelector(s), H = [19, 20, 21, 22, 23, 0];
const T = {
 'pt-BR': { onde: 'Hoje à noite em', fazerT: 'O que fazer', celular: 'Celular e carro quase nunca sentem isso. O aviso é para o GPS de precisão, o de poucos centímetros, usado em trator, topografia e obra.',
  passT: 'As últimas noites em Fortaleza', acT: 'Quanto dá para confiar', foT: 'De onde vem', proj: 'Como o Aurora funciona',
  foP: 'Estações de GPS do IBGE e da NOAA, medidas do Sol e do magnetismo da Terra da NOAA e da NASA. Uma rede neural própria junta tudo e calcula a noite. É uma estimativa, não uma garantia: confira sempre o seu equipamento.' },
 en: { onde: 'Tonight in', fazerT: 'What to do', celular: 'Phones and cars almost never notice. This is for precision GPS, accurate to a few centimetres, used in tractors, surveying and construction.',
  passT: 'The last nights in Fortaleza', acT: 'How far to trust it', foT: 'Where it comes from', proj: 'How Aurora works',
  foP: 'GPS stations from IBGE and NOAA, and measurements of the Sun and of Earth\u2019s magnetism from NOAA and NASA. Our own neural network puts it together and works out the night. It is an estimate, not a guarantee: always check your equipment.' } };
let L, P, M, cid, sel = null;
const guarda = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
const pt = () => L === 'pt-BR', hh = h => pt() ? h + 'h' : (h === 0 ? '12 am' : h - 12 + ' pm'), em = p => Math.min(99, Math.max(1, Math.round(p * 100)));
const hojeBR = () => new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
const dataL = (s, o) => new Date(s + 'T12:00:00Z').toLocaleDateString(L, Object.assign({ timeZone: 'UTC' }, o));
// seis recortes em leque, um por bolha; 1 = a imagem inteira, centro no sol
const CX = (800 - 16) / 1568 * 100, CY = (850 - 66) / 900 * 100, R = 800 / 1568 * 100, K = 1568 / 900;
const pt2 = (a, r) => [CX + Math.cos(a * Math.PI / 180) * r, CY - Math.sin(a * Math.PI / 180) * r * K];
function desenha() {
  $('#bolhas').innerHTML = H.map((_, i) => { const a = 165 - 30 * i, p = [[CX, CY], pt2(a + 15, R * 1.3), pt2(a, R * 1.4), pt2(a - 15, R * 1.3)];
    return `<i style="clip-path:polygon(${p.map(q => q.map(v => v.toFixed(2) + '%').join(' ')).join(',')})"></i>`; }).join('');
  $('#horas').innerHTML = H.map((h, i) => { const q = pt2(165 - 30 * i, R * 1.085); return `<button style="left:${q[0].toFixed(1)}%;top:${q[1].toFixed(1)}%" data-i="${i}"></button>`; }).join('');
  $('#horas').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; sel = sel === i ? null : i; mostra(); };
}
function trechos(h) { // horas seguidas com menos de 30% de chance
  const o = []; h.forEach((p, i) => { if (p < .3) { const u = o[o.length - 1]; if (u && u[1] === i) u[1] = i + 1; else o.push([i, i + 1]); } }); return o;
}
function janela(h) {
  const t = trechos(h), f = i => hh(i === 6 ? 1 : H[i]), pior = h.indexOf(Math.max(...h));
  if (t.length === 1 && t[0][1] - t[0][0] === 6) return pt() ? 'Boa noite para trabalhar, das 19h à 1h.' : 'A good night to work, 7 pm to 1 am.';
  const a = t[0] && t[0][0] === 0 ? t[0][1] : 0, z = t.length && t[t.length - 1][1] === 6 ? t[t.length - 1][0] : 6, hpt = i => (i === 5 ? 'da meia-noite' : 'das ' + f(i));
  if (a && z < 6) return pt() ? `Mais firme até as ${f(a)} e depois ${hpt(z)}.` : `Steadier until ${f(a)} and after ${f(z)}.`;
  if (a) return pt() ? `Mais firme até as ${f(a)}.` : `Steadier until ${f(a)}.`;
  if (z < 6) return pt() ? `Mais firme depois ${hpt(z)}.` : `Steadier after ${f(z)}.`;
  const g = h[pior] >= .5; return pt() ? (g ? `Pior hora: ${pior === 5 ? 'da meia-noite à 1h' : 'das ' + f(pior) + ' às ' + (pior === 4 ? '24h' : f(pior + 1))}.` : 'Nenhuma hora se destaca.') : (g ? `Worst hour: from ${f(pior)}.` : 'No hour stands out.');
}
function mostra() {
  document.documentElement.lang = L; const t = T[L]; document.querySelectorAll('[data-t]').forEach(e => e.textContent = t[e.dataset.t]);
  document.querySelectorAll('.idiomas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L));
  document.title = pt() ? 'Aurora: o GPS hoje à noite' : 'Aurora: GPS tonight'; $('#horas').setAttribute('aria-label', pt() ? 'Chance em cada hora' : 'Chance in each hour');
  if (!P) return; const c = P.cidades.find(x => x.id === cid) || P.cidades[0], p = c.noite, n = p >= .65 ? 2 : p >= .35 ? 1 : 0;
  document.querySelectorAll('#bolhas i').forEach((e, i) => { e.style.opacity = Math.pow(c.horas[i], .8).toFixed(2); e.className = c.horas[i] >= .6 ? 'forte' : ''; e.style.animationDelay = -i * .7 + 's'; });
  document.querySelectorAll('#horas button').forEach((b, i) => { b.textContent = hh(H[i]); b.setAttribute('aria-pressed', sel === i); b.setAttribute('aria-label', `${hh(H[i])}: ${em(c.horas[i])}%`); });
  $('#veredito').textContent = (pt() ? ['Deve ficar firme', 'Pode tremer', 'Deve tremer'] : ['Should hold steady', 'May shake', 'Expect shaking'])[n];
  $('#chance').textContent = sel === null ? (pt() ? `Chance de noite ruim para o GPS de precisão: ${em(p)} em 100` : `Chance of a bad night for precision GPS: ${em(p)} in 100`)
    : pt() ? `${sel === 5 ? 'Da meia-noite à 1h' : `Das ${H[sel]}h às ${H[sel] + 1}h`}: chance de tremer, ${em(c.horas[sel])} em 100` : `From ${hh(H[sel])}: chance of shaking, ${em(c.horas[sel])} in 100`;
  $('#janela').textContent = janela(c.horas);
  $('#fazer').textContent = (pt() ? ['Pode marcar o trabalho da noite. Se o equipamento perder a precisão, espere alguns minutos e confira.', 'Deixe o serviço que exige centímetro para as horas mais firmes e repita as medidas importantes.', 'Se puder, adiante ou adie o serviço que exige centímetro. Se não puder, repita as medidas e desconfie de saltos.']
    : ['Go ahead with night work. If the equipment loses precision, wait a few minutes and check.', 'Keep centimetre-level work for the steadier hours and repeat the measurements that matter.', 'If you can, do centimetre-level work earlier or another day. If you cannot, repeat measurements and distrust sudden jumps.'])[n];
  const av = []; if (P.data !== hojeBR()) av.push(pt() ? `Esta é a previsão da noite de ${dataL(P.data, { day: 'numeric', month: 'long' })}. A nova sai por volta das 17h.` : `This is the forecast for the night of ${dataL(P.data, { day: 'numeric', month: 'long' })}. The next one comes out around 5 pm Brasília time.`);
  if (!c.estacao) av.push(pt() ? 'A estação desta cidade não publicou dados recentes. Hoje a conta usa o Sol, a época do ano e a estação de Fortaleza, e costuma acertar um pouco menos.' : 'This city\u2019s station has no recent data. Today\u2019s estimate uses the Sun, the time of year and the Fortaleza station, and is usually a little less accurate.');
  if (c.id === 'cuiaba' || c.id === 'boa-vista') av.push(pt() ? 'As horas são as de Brasília.' : 'Hours are in Brasília time.');
  $('#aviso').hidden = !av.length; $('#aviso').textContent = av.join(' ');
  const F = P.fortaleza, ru = F.filter(x => x.minutos >= 60).length, me = F.filter(x => x.minutos !== null).length;
  $('#passP').textContent = pt() ? `${ru} das últimas ${me} noites medidas foram ruins: pelo menos uma hora de tremor entre 19h e 1h.` : `${ru} of the last ${me} measured nights were bad: at least one hour of shaking between 7 pm and 1 am.`;
  $('#gotas').innerHTML = F.map(x => { const m = x.minutos, a = m === null ? 0 : 16 + m / 360 * 104, d = dataL(x.data, { day: '2-digit', month: '2-digit' }).slice(0, 5);
    return `<li title="${d}: ${m === null ? (pt() ? 'sem dados' : 'no data') : m + ' min'}"><svg viewBox="0 0 40 ${a + 6}" height="${a + 6}" preserveAspectRatio="none" aria-hidden="true">${m === null ? '' : `<path d="M20 ${a + 3}C17 ${a * .7} 4 ${a * .5} 4 ${Math.min(20, a * .4)}C4 -2 36 -2 36 ${Math.min(20, a * .4)}C36 ${a * .5} 23 ${a * .7} 20 ${a + 3}Z" fill="${m >= 60 ? '#54cfe4' : '#2c3a86'}" stroke="#14131d" stroke-width="3"/>`}</svg><span>${+x.data.slice(8)}</span></li>`; }).join('');
  if (M) { const g = M.com.todas, q = M[c.estacao ? 'com' : 'sem'][c.id], N = g.noites.toLocaleString(L), nm = M.nomes[c.id];
    $('#acP').textContent = pt() ? `O teste usou ${N} noites que a rede nunca tinha visto, de setembro de 2024 a dezembro de 2026. Ela acertou ${g.acerto} de cada 100 noites; olhar só a época do ano acerta ${g.calendario}. Para ${nm}, com os dados de hoje, são ${q.acerto} de 100, contra ${q.calendario} ${q.acerto > q.calendario ? 'da época do ano.' : 'da época do ano: sem a estação da cidade, a rede não ajuda a dizer sim ou não.'}`
      : `Tested on ${N} nights the network had never seen, from September 2024 to December 2026. It got ${g.acerto} out of 100 nights right; going by the time of year alone gets ${g.calendario}. For ${nm}, with today\u2019s data, it is ${q.acerto} out of 100, against ${q.calendario} ${q.acerto > q.calendario ? 'for the time of year.' : 'for the time of year: without the city\u2019s station, the network does not help with a yes or no.'}`; }
  $('#feito').textContent = (pt() ? 'Calculado em ' : 'Calculated on ') + new Date(P.feito).toLocaleString(L, { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }) + (pt() ? ', horário de Brasília.' : ', Brasília time.');
}
const q = new URLSearchParams(location.search).get('lang'); L = q ? (q.startsWith('pt') ? 'pt-BR' : 'en') : guarda('idioma') || 'pt-BR'; if (L !== 'en') L = 'pt-BR';
document.querySelectorAll('.idiomas button').forEach(b => b.onclick = () => { L = b.dataset.l; guarda('idioma', L); mostra(); });
desenha(); mostra();
const j = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); });
// a rotina diária grava a previsão no ramo "dados"; se ele não responder, vale a cópia da página
const DIA = 'https://raw.githubusercontent.com/YUCAVALCANTE/project-aurora/dados/hoje.json';
Promise.all([j(DIA).catch(() => j('dados/hoje.json')), j('dados/medida.json')]).then(([a, b]) => { P = a; M = b; cid = guarda('cidade'); if (!P.cidades.some(c => c.id === cid)) cid = P.cidades[0].id;
  const s = $('#cidade'); s.innerHTML = P.cidades.map(c => `<option value="${c.id}">${M.nomes[c.id]}</option>`).join(''); s.value = cid; s.onchange = () => { cid = s.value; sel = null; guarda('cidade', cid); mostra(); }; mostra();
}).catch(() => { $('#veredito').textContent = pt() ? 'Não consegui buscar a previsão' : 'Could not load the forecast'; $('#chance').textContent = pt() ? 'Confira a internet e abra de novo.' : 'Check your connection and reopen.'; });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
