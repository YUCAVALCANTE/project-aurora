// A parte que explica: por que esta chance, como a falha acontece, o ano da antena e os acertos
(() => {
const $ = s => document.querySelector(s); let L = 'pt-BR', S = null, noite = 'treme';
const pt = () => L === 'pt-BR', MES = { 'pt-BR': ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
function explica(x) {
  L = x.L; const { P, M, c, k, s, n, em, dataL } = x, w = c.peso, o = P.sol, mes = +P.data.slice(5, 7) - 1, ano = M.ano[k.est], ep = ano[mes], nm = MES[L][mes], F = P.estacoes.brft.noites, ru = F.filter(z => z[1] >= 60).length;
  $('#sentido').innerHTML = pt() ? `<b>${em} em 100</b> quer dizer que, de cem noites parecidas com esta, umas ${em} seriam ruins.${n === 0 ? ' Chance baixa não é garantia.' : n === 2 ? ' Chance alta também não é certeza.' : ''}` : `<b>${em} in 100</b> means that out of a hundred nights like this one, about ${em} would be bad.${n === 0 ? ' A low chance is no guarantee.' : n === 2 ? ' A high chance is not a certainty either.' : ''}`;
  $('#pqT').textContent = pt() ? `Por que ${em} em 100 para ${k.nome}` : `Why ${em} in 100 for ${k.nome}`;
  $('#pqP').textContent = pt() ? 'A conta parte do que é comum na época e corrige com o que se sabe hoje.' : 'The estimate starts from what is usual at this time of year and corrects it with what is known today.';
  const ef = v => Math.abs(v) < 2 ? ['', pt() ? 'quase não muda' : 'little change', ''] : v > 0 ? ['sobe', pt() ? 'aumenta' : 'raises', pt() ? `cerca de ${v} pontos` : `by about ${v} points`] : ['desce', pt() ? 'diminui' : 'lowers', pt() ? `cerca de ${-v} pontos` : `by about ${-v} points`];
  const R = []; if (ep !== null) R.push([pt() ? 'A época do ano' : 'The time of year', pt() ? `Em ${nm}, ${ep} de cada 100 noites medidas pela antena de ${k.mun} foram ruins, juntando os anos do estudo.` : `In ${nm}, ${ep} out of 100 nights measured by the ${k.mun} antenna were bad, across the years of the study.`, ['', pt() ? `${ep} em 100` : `${ep} in 100`, pt() ? 'ponto de partida' : 'starting point']]);
  if (w) {
    if (o.f27) R.push([pt() ? 'O Sol' : 'The Sun', pt() ? `O índice de atividade do último mês é ${Math.round(o.f27)}. A média das noites do estudo é ${M.f107}. ${o.f27 < M.f107 - 10 ? 'Com o Sol mais fraco, as bolhas perdem força.' : o.f27 > M.f107 + 10 ? 'Com o Sol mais forte, as bolhas crescem.' : 'Está perto do comum.'}` : `The activity index for the past month is ${Math.round(o.f27)}. The average across the study nights is ${M.f107}. ${o.f27 < M.f107 - 10 ? 'With a weaker Sun, the bubbles lose strength.' : o.f27 > M.f107 + 10 ? 'With a stronger Sun, the bubbles grow.' : 'That is close to usual.'}`, ef(w.sol)]);
    R.push([pt() ? 'As últimas noites em Fortaleza' : 'The latest nights in Fortaleza', pt() ? `${ru} das últimas ${F.length} noites foram ruins lá, perto de onde as bolhas nascem. ${ru >= F.length / 2 ? 'É sinal de que a temporada está ativa.' : 'É sinal de que a temporada está fraca.'}` : `${ru} of the last ${F.length} nights were bad there, close to where the bubbles are born. ${ru >= F.length / 2 ? 'A sign that the season is active.' : 'A sign that the season is weak.'}`, ef(w.brft)]);
    if ('propria' in w) { const u = s.noites[s.noites.length - 1]; R.push([pt() ? `As noites da antena de ${k.mun}` : `The nights at the ${k.mun} antenna`, pt() ? `A última que ela publicou é de ${dataL(u[0], { day: 'numeric', month: 'long' })}.${c.modo === 'sem' ? ' Como já faz dias, pesa menos do que pesaria se fosse de ontem.' : ''}` : `The last one it published is from ${dataL(u[0], { day: 'numeric', month: 'long' })}.${c.modo === 'sem' ? ' It is days old, so it says less than last night would.' : ''}`, ef(w.propria)]); }
  }
  R.push([pt() ? 'Hoje à noite' : 'Tonight', pt() ? 'O resultado, com tudo junto.' : 'The result, with everything combined.', ['', pt() ? `${em} em 100` : `${em} in 100`, '']]);
  $('#passos').innerHTML = R.map(z => `<li><div><b>${z[0]}</b><p>${z[1]}</p></div><div class="v ${z[2][0]}">${z[2][1]}<small>${z[2][2]}</small></div></li>`).join('');
  $('#pqN').textContent = w ? (pt() ? 'Cada valor mostra quanto a chance mudaria sem aquela informação. Somar não dá o número exato, porque a rede neural combina tudo de uma vez.' : 'Each value shows how much the chance would change without that piece of information. They do not add up exactly, because the neural network combines everything at once.') : '';
  // o ano da antena
  const v = ano.filter(z => z !== null), mx = Math.max(...v), mm = ano.indexOf(mx), falta = ano.some(z => z === null);
  $('#anoT').textContent = pt() ? `O ano em ${k.mun}` : `The year in ${k.mun}`;
  $('#anoP').textContent = pt() ? `Noites ruins em cada 100, mês a mês. O pior costuma ser ${MES[L][mm]}, com ${mx}.` : `Bad nights out of every 100, month by month. The worst is usually ${MES[L][mm]}, with ${mx}.`;
  $('#ano').innerHTML = ano.map((z, i) => `<li class="${i === mes ? 'hoje' : ''}${z === null ? ' nada' : ''}" aria-label="${MES[L][i]}: ${z === null ? (pt() ? 'sem medida' : 'not measured') : z}"><span class="n" aria-hidden="true">${z === null ? '' : z}</span><i style="height:${z === null ? 0 : 4 + z * 1.3}px"></i><span aria-hidden="true">${MES[L][i][0].toUpperCase()}</span></li>`).join('');
  $('#anoN').textContent = (falta ? (pt() ? 'Os meses vazios ficaram fora do estudo ou têm poucas noites. De maio a agosto as bolhas são raras no Brasil. ' : 'Empty months were left out of the study or have too few nights. From May to August bubbles are rare in Brazil. ') : '') + (pt() ? 'A conta junta anos de Sol forte e de Sol fraco, então um ano só pode ser bem diferente.' : 'This mixes years of strong and weak Sun, so a single year can be quite different.');
  // acertos, por faixa de chance
  const fa = M.total.faixas[c.modo], al = M.total.alarme[c.modo], r100 = (a, b) => Math.round(100 * a / b);
  $('#faP').textContent = pt() ? 'Veja se a chance anunciada se cumpriu nas noites do teste:' : 'See whether the announced chance came true on the test nights:';
  $('#faixas').innerHTML = (pt() ? ['Quando ela disse “deve ficar firme”', 'Quando disse “pode tremer”', 'Quando disse “deve tremer”'] : ['When it said “should hold steady”', 'When it said “may shake”', 'When it said “expect shaking”']).map((t, i) => `<li class="${i === n ? 'hoje' : ''}"><span><b>${t}</b>${i === n ? (pt() ? ', como hoje' : ', as tonight') : ''}: ${pt() ? `${fa[i][1]} de cada 100 noites foram ruins` : `${fa[i][1]} out of 100 nights were bad`}</span><div class="bar"><i style="width:${fa[i][1]}%"></i></div></li>`).join('');
  $('#erros').textContent = pt() ? `Ela erra para os dois lados. De cada 100 alarmes de noite ruim, ${r100(al[1], al[0])} foram falsos. De cada 100 noites ruins, ${r100(al[3], al[2])} passaram sem alarme.` : `It is wrong in both directions. Out of 100 bad-night alarms, ${r100(al[1], al[0])} were false. Out of 100 bad nights, ${r100(al[3], al[2])} came without an alarm.`;
  document.querySelectorAll('.noites button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.n === noite); b.textContent = b.dataset.n === 'treme' ? (pt() ? 'Noite que tremeu' : 'A shaky night') : (pt() ? 'Noite firme' : 'A steady night'); });
  $('#hora').setAttribute('aria-label', pt() ? 'Hora da noite' : 'Hour of the night');
  $('.eixo').innerHTML = [18, 19, 20, 21, 22, 23, 0, 1, 2].map(h => `<span>${h}${pt() ? 'h' : ''}</span>`).join(''); hora();
}
// a noite real: riscos, desenho e relógio
const SAT = [[210, 120], [780, 90], [1300, 135]], ANT = [705, 926], BOL = [.47, .50, .48];
function feixe(i, ruim) {
  const [x, y] = SAT[i], dx = ANT[0] - x, dy = ANT[1] - y, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; let d = '';
  for (let t = .07; t <= 1; t += .012) { const a = ruim && t > BOL[i] - .1 ? Math.min(1, (t - BOL[i] + .1) * 9) * Math.min(1, (1 - t) * 14) * (15 * Math.sin(t * 95 + i) + 8 * Math.sin(t * 173 + 2 * i)) : 0; d += `${d ? 'L' : 'M'}${(x + dx * t + nx * a).toFixed(1)} ${(y + dy * t + ny * a).toFixed(1)}`; }
  return `<path class="f" d="${d}"/><path class="g${ruim ? ' ruim' : ''}" d="${d}"/>`;
}
function riscos() {
  const s = S[noite], h = 300 / s.linha.length;
  $('#riscos').innerHTML = s.linha.map((l, k) => { let d = '', on = false; l.forEach((v, i) => { if (v === null) { on = false; return; } d += `${on ? 'L' : 'M'}${i} ${(h * (k + .5) - v / 40 * h * .95).toFixed(1)}`; on = true; }); return `<path d="${d}"/>`; }).join('') + '<rect class="fx" y="0" width="10" height="300"/><path class="c"/>';
}
function hora() {
  if (!S) return; const s = S[noite], i = +$('#hora').value, m = 18 * 60 + i * 5, hh = Math.floor(m / 60) % 24, mi = String(m % 60).padStart(2, '0'), t = s.tremem[i], v = s.vistos[i], suave = s.tremem.slice(Math.max(0, i - 2), i + 3), med = suave.reduce((a, b) => a + b, 0) / suave.length;
  const q = Math.min(1, med / 3), data = new Date(s.data + 'T12:00:00Z').toLocaleDateString(L, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  $('#cenaB').style.opacity = q.toFixed(2); const n = t === 0 ? 0 : Math.max(1, Math.min(3, Math.round(3 * t / v)));
  $('#feixes').innerHTML = [1, 0, 2].map((k, j) => feixe(k, j < n)).join('');
  $('#riscos .fx').setAttribute('x', i * 10); $('#riscos .c').setAttribute('d', `M${i * 10 + 5} 0V300`);
  $('#relogio').textContent = pt() ? `${hh}h${mi}` : `${(hh + 11) % 12 + 1}:${mi} ${hh < 12 ? 'am' : 'pm'}`; $('#hora').setAttribute('aria-valuetext', $('#relogio').textContent);
  $('#contagem').textContent = pt() ? `${data}: ${t === 0 ? `nenhum dos ${v} satélites tremendo` : `${t} de ${v} satélites tremendo`}` : `${data}: ${t === 0 ? `none of the ${v} satellites shaking` : `${t} of ${v} satellites shaking`}`;
  const calma = noite === 'firme';
  $('#fase').textContent = pt() ? (i < 12 ? 'O Sol acabou de se pôr. Sem a luz dele, a parte de baixo da ionosfera perde carga depressa, e a de cima continua carregada.' : calma && t ? 'Um satélite oscila por instantes e logo volta. Não chega a atrapalhar.' : calma ? 'A camada se acomodou sem abrir bolhas. Os sinais passam retos e o receptor mantém os centímetros.' : t === 0 && i < 24 ? 'A camada está instável, com a parte pesada em cima da leve. Ainda não há tremor.' : t === 0 ? 'Com o passar da noite, as bolhas se desfazem e os sinais voltam a chegar firmes.' : t < 4 ? 'Bolhas quase vazias sobem pela camada carregada. O sinal que passa por uma delas se espalha e chega tremido.' : 'Há bolhas em boa parte do céu. Sobram poucos satélites firmes, e o receptor perde os centímetros.')
    : (i < 12 ? 'The Sun has just set. Without its light, the lower ionosphere quickly loses its charge while the upper part stays charged.' : calma && t ? 'One satellite wavers for a moment and soon recovers. Not enough to cause trouble.' : calma ? 'The layer settled without opening bubbles. Signals pass straight through and the receiver keeps its centimetres.' : t === 0 && i < 24 ? 'The layer is unstable, with the heavy part on top of the light one. No shaking yet.' : t === 0 ? 'As the night goes on, the bubbles fade and signals arrive steady again.' : t < 4 ? 'Nearly empty bubbles rise through the charged layer. A signal that crosses one is scattered and arrives shaking.' : 'Bubbles cover much of the sky. Few satellites stay steady, and the receiver loses its centimetres.');
}
explica.liga = j => {
  if (location.hash.length > 1) { const a = document.getElementById(location.hash.slice(1)); if (a) setTimeout(() => a.scrollIntoView(), 300); }
  const ab = [...document.querySelectorAll('.abas button')], abre = b => { ab.forEach(z => { const s = z === b; z.setAttribute('aria-selected', s); z.tabIndex = s ? 0 : -1; document.getElementById(z.getAttribute('aria-controls')).hidden = !s; }); };
  ab.forEach((b, i) => { b.onclick = () => abre(b); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const z = ab[(i + d + ab.length) % ab.length]; z.focus(); abre(z); } }; }); abre(ab[0]);
  $('#hora').oninput = hora; const r = $('#riscos'), vai = e => { const q = r.getBoundingClientRect(); $('#hora').value = Math.floor((e.clientX - q.left) / q.width * 96); hora(); };
  r.onpointerdown = vai; r.onpointermove = e => { if (e.buttons) vai(e); };
  document.querySelectorAll('.noites button').forEach(b => b.onclick = () => { noite = b.dataset.n; document.querySelectorAll('.noites button').forEach(z => z.setAttribute('aria-pressed', z === b)); riscos(); hora(); });
  j('dados/sinal.json').then(a => { S = a; riscos(); hora(); }).catch(() => { $('.tira').hidden = $('.lado').hidden = true; });
};
window.explica = explica;
})();
