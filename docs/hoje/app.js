(() => {
const $ = s => document.querySelector(s), H = [19, 20, 21, 22, 23, 0];
const T = {
 'pt-BR': { onde: 'Hoje à noite em', fazerT: 'O que fazer', 
  orT: 'De onde vem esta medida', toque: 'Cada ponto é uma antena. Toque em uma para trocar de cidade.', acT: 'Quanto dá para confiar', foT: 'As fontes', proj: 'Como o Aurora funciona',
  foP: 'Estações de GPS do IBGE e da NOAA, medidas do Sol e do magnetismo da Terra da NOAA e da NASA. Uma rede neural própria junta tudo e calcula a noite. É uma estimativa, não uma garantia: confira sempre o seu equipamento.' },
 en: { onde: 'Tonight in', fazerT: 'What to do', 
  orT: 'Where this reading comes from', toque: 'Each dot is an antenna. Tap one to change city.', acT: 'How far to trust it', foT: 'The sources', proj: 'How Aurora works',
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
  const k = M.cidades.find(x => x.id === c.id), s = P.estacoes[k.est], so = P.estacoes.brft, av = []; if (P.data !== hojeBR()) av.push(pt() ? `Esta é a previsão da noite de ${dataL(P.data, { day: 'numeric', month: 'long' })}. A nova sai por volta das 17h.` : `This is the forecast for the night of ${dataL(P.data, { day: 'numeric', month: 'long' })}. The next one comes out around 5 pm Brasília time.`);
  if (c.modo === 'sem') av.push(pt() ? `A antena de ${k.mun} não publicou dados recentes. Hoje a conta usa o Sol, a época do ano e a antena de Fortaleza.` : `The antenna in ${k.mun} has no recent data. Today\u2019s estimate uses the Sun, the time of year and the Fortaleza antenna.`);
  if (/^(AC|AM|MT|MS|RO|RR)$/.test(k.uf)) av.push(pt() ? 'As horas são as de Brasília.' : 'Hours are in Brasília time.');
  $('#aviso').hidden = !av.length; $('#aviso').textContent = av.join(' ');
  origem(c, k, s, so);
  const F = s.noites.map(x => ({ data: x[0], minutos: x[1] })), ru = F.filter(x => x.minutos >= 60).length, me = F.length, cu = d => dataL(d, { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '');
  $('#passT').textContent = (pt() ? 'As últimas noites medidas em ' : 'The last nights measured in ') + k.mun;
  $('#passP').textContent = !me ? (pt() ? 'Esta antena ainda não tem noites medidas.' : 'This antenna has no measured nights yet.')
    : pt() ? `De ${cu(F[0].data)} a ${cu(F[me - 1].data)}, ${ru} de ${me} noites foram ruins: pelo menos uma hora de tremor entre 19h e 1h.` : `From ${cu(F[0].data)} to ${cu(F[me - 1].data)}, ${ru} of ${me} nights were bad: at least one hour of shaking between 7 pm and 1 am.`;
  $('#gotas').hidden = !me; $('#gotas').innerHTML = F.map(x => { const m = x.minutos, a = m === null ? 0 : 16 + m / 360 * 104, d = dataL(x.data, { day: '2-digit', month: '2-digit' }).slice(0, 5);
    return `<li title="${d}: ${m === null ? (pt() ? 'sem dados' : 'no data') : m + ' min'}"><svg viewBox="0 0 40 ${a + 6}" height="${a + 6}" preserveAspectRatio="none" aria-hidden="true">${m === null ? '' : `<path d="M20 ${a + 3}C17 ${a * .7} 4 ${a * .5} 4 ${Math.min(20, a * .4)}C4 -2 36 -2 36 ${Math.min(20, a * .4)}C36 ${a * .5} 23 ${a * .7} 20 ${a + 3}Z" fill="${m >= 60 ? '#54cfe4' : '#2c3a86'}" stroke="#14131d" stroke-width="3"/>`}</svg><span>${+x.data.slice(8)}</span></li>`; }).join('');
  const g = M.total, q = k[c.modo], N = g.noites.toLocaleString(L);
  $('#acP').textContent = (pt() ? `O teste usou ${N} noites que a rede nunca tinha visto, desde setembro de 2024, em ${g.antenas} antenas. Com o tipo de dado que esta cidade tem hoje, ela acertou ${g[c.modo]} de cada 100 noites; olhar só a época do ano acerta ${g.calendario}. `
    : `Tested on ${N} nights the network had never seen, since September 2024, at ${g.antenas} antennas. With the kind of data this city has today, it got ${g[c.modo]} out of 100 nights right; going by the time of year alone gets ${g.calendario}. `)
    + (!q ? (pt() ? `A antena de ${k.mun} teve poucas noites no período do teste, então não há número próprio para ela.` : `The antenna in ${k.mun} had too few nights in the test period, so it has no number of its own.`)
      : pt() ? `Na antena de ${k.mun}, foram ${q} de 100, contra ${k.calendario} da época do ano${q > k.calendario ? '.' : ': aqui a rede não ajuda a dizer sim ou não.'}` : `At the ${k.mun} antenna it was ${q} out of 100, against ${k.calendario} for the time of year${q > k.calendario ? '.' : ': here the network does not help with a yes or no.'}`);
  if (window.explica) explica({ L, P, M, c, k, s, n, em: em(p), dataL });
  artigos();
  $('#feito').textContent = (pt() ? 'Calculado em ' : 'Calculated on ') + new Date(P.feito).toLocaleString(L, { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }) + (pt() ? ', horário de Brasília.' : ', Brasília time.');
}
const xy = c => [(c.lon + 81.385) * .975 / 53.4 * 1000, (12.6 - c.lat) / 53.4 * 1000];
function origem(c, k, s, so) {
  const un = [...new Map(M.cidades.map(x => [x.est, x])).values()], [x, y] = xy(k), [fx, fy] = xy(M.cidades.find(z => z.est === 'brft')), sem = c.modo === 'sem';
  $('#luz').style.clipPath = `circle(9% at ${x / 10}% ${y / 10}%)`;
  $('#pontos').innerHTML = (sem ? `<path class="l" d="M${fx} ${fy}L${x} ${y}"/>` : '') + un.map(z => { const p = xy(z); return `<circle class="a" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="8"/>`; }).join('') + `<circle class="o" cx="${x}" cy="${y}" r="26"/><circle class="s" cx="${x}" cy="${y}" r="14"/>`;
  const on = k.km <= 3 ? (pt() ? 'na própria cidade' : 'in the city itself') : (pt() ? `a ${k.km} km do centro de ${k.nome}` : `${k.km} km from central ${k.nome}`), dono = k.est === 'brft' ? (pt() ? 'do IBGE, recebida pela NOAA' : 'run by IBGE, received through NOAA') : (pt() ? 'do IBGE' : 'run by IBGE');
  $('#antena').textContent = pt() ? `Quem ouve os satélites para ${k.nome} é a antena ${k.est.toUpperCase()}, ${dono}, em ${k.mun} (${k.uf}), ${on}.` : `The antenna listening to the satellites for ${k.nome} is ${k.est.toUpperCase()}, ${dono}, in ${k.mun} (${k.uf}), ${on}.`;
  const hora = z => new Date(z).toLocaleString(L, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }), u = s.noites[s.noites.length - 1], dia = d => dataL(d, { day: 'numeric', month: 'long', year: 'numeric' }), o = P.sol, l = [];
  const min = m => m === 0 ? (pt() ? 'sem tremor' : 'no shaking') : (pt() ? `${m} minutos de tremor` : `${m} minutes of shaking`);
  if (s.leitura) l.push([pt() ? 'Última leitura da antena' : 'Last antenna reading', hora(s.leitura), pt() ? `${s.satelites} satélites bem acima do horizonte` : `${s.satelites} satellites well above the horizon`]);
  if (u) l.push([pt() ? 'Última noite medida' : 'Last night measured', dia(u[0]), min(u[1])]);
  if (k.est !== 'brft' && so.leitura) l.push([pt() ? 'Antena de apoio, em Fortaleza' : 'Support antenna, in Fortaleza', hora(so.leitura), (pt() ? 'Fica perto de onde as bolhas nascem e publica de hora em hora. ' : 'It sits close to where the bubbles are born and reports every hour. ') + so.noites.length ? (pt() ? `Teve ${min(so.noites[so.noites.length - 1][1])} na noite de ${dia(so.noites[so.noites.length - 1][0])}` : `It had ${min(so.noites[so.noites.length - 1][1])} on the night of ${dia(so.noites[so.noites.length - 1][0])}`) : '']);
  const nv = (v, a, b, t) => t[v < a ? 0 : v < b ? 1 : 2], n0 = v => v.toLocaleString(L, { maximumFractionDigits: 0 });
  if (o.f1) l.push([pt() ? 'Atividade do Sol' : 'Solar activity', nv(o.f1, 90, 150, pt() ? ['Baixa', 'Média', 'Alta'] : ['Low', 'Medium', 'High']), (pt() ? `índice ${n0(o.f1)}, numa escala que vai de uns 65, no Sol calmo, a mais de 200. Quanto mais ativo, mais carregada a ionosfera e mais fortes as bolhas.` : `index ${n0(o.f1)}, on a scale from about 65, when the Sun is calm, to over 200. The more active it is, the more charged the ionosphere and the stronger the bubbles.`)]);
  if (o.kp24 !== undefined) l.push([pt() ? 'Magnetismo da Terra' : 'Earth\u2019s magnetism', nv(o.kp24, 40, 50, pt() ? ['Calmo', 'Agitado', 'Tempestade'] : ['Calm', 'Unsettled', 'Storm']), ((v) => pt() ? `índice Kp de até ${v} em 24 horas, numa escala de 0 a 9. A partir de 5 é tempestade magnética, que pode aumentar ou segurar as bolhas.` : `Kp index up to ${v} in 24 hours, on a scale from 0 to 9. From 5 it is a magnetic storm, which can boost the bubbles or hold them back.`)((o.kp24 / 10).toLocaleString(L, { maximumFractionDigits: 1 }))]);
  if (o.v24) l.push([pt() ? 'Vento solar' : 'Solar wind', n0(o.v24) + ' km/s', pt() ? 'média de 24 horas das partículas que o Sol sopra. O comum é perto de 400; mais rápido, mexe mais com o magnetismo da Terra.' : '24-hour average of the particles the Sun blows out. Around 400 is common; faster wind stirs Earth\u2019s magnetism more.']);
  $('#leituras').innerHTML = l.map(z => `<div><dt>${z[0]}</dt><dd>${z[1]}<small>${z[2]}</small></dd></div>`).join('');
}
// "no Rio", "do Rio", "o Rio"
function artigos() { if (pt()) document.querySelectorAll('#aviso,#antena,#passT,#acP,#pqT,#pqP,#passos p,#anoT,#anoP,#sentido').forEach(e => e.textContent = e.textContent.replace(/\bem Rio de Janeiro/g, 'no Rio de Janeiro').replace(/\bde Rio de Janeiro/g, 'do Rio de Janeiro').replace(/para Rio de Janeiro/g, 'para o Rio de Janeiro')); }
function troca(id) { cid = id; sel = null; guarda('cidade', id); $('#cidade').value = id; mostra(); }
const q = new URLSearchParams(location.search).get('lang'); L = q ? (q.startsWith('pt') ? 'pt-BR' : 'en') : guarda('idioma') || 'pt-BR'; if (L !== 'en') L = 'pt-BR';
document.querySelectorAll('.idiomas button').forEach(b => b.onclick = () => { L = b.dataset.l; guarda('idioma', L); mostra(); });
desenha(); mostra();
const j = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; return r.json(); });
// a rotina diária grava a previsão no ramo "dados"; se ele não responder, vale a cópia da página
const DIA = 'https://raw.githubusercontent.com/YUCAVALCANTE/project-aurora/dados/hoje.json';
Promise.all([j(DIA).catch(() => j('dados/hoje.json')).then(a => a.v === 2 ? a : j('dados/hoje.json')), j('dados/medida.json')]).then(([a, b]) => { P = a; M = b; if (P.v !== 2) throw 0;
  cid = guarda('cidade'); if (!P.cidades.some(c => c.id === cid)) cid = 'sao-paulo';
  const s = $('#cidade'); s.innerHTML = Object.entries(M.uf).map(([u, n]) => `<optgroup label="${n}">${M.cidades.filter(c => c.uf === u).map(c => `<option value="${c.id}">${c.nome}</option>`).join('')}</optgroup>`).join(''); s.value = cid; s.onchange = () => troca(s.value);
  $('#mapa').onclick = e => { const r = $('#pontos').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1000, y = (e.clientY - r.top) / r.width * 1000; let m = null, d = 60; M.cidades.forEach(c => { const p = xy(c), h = Math.hypot(p[0] - x, p[1] - y); if (h < d - .01) { d = h; m = c; } }); if (m) troca(m.id); }; if (window.explica) explica.liga(j);
  mostra();
}).catch(() => { $('#veredito').textContent = pt() ? 'Não consegui buscar a previsão' : 'Could not load the forecast'; $('#chance').textContent = pt() ? 'Confira a internet e abra de novo.' : 'Check your connection and reopen.'; });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
