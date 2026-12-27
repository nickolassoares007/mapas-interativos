{
const $ = s => document.querySelector(s), T = window.TERRENO, W = T.w, H = T.h;
const LUG = window.LUGARES, REI = window.REINOS, RIO = window.RIOS, PES = window.PERSONAGENS, LIV = window.LIVROS.sort((a, b) => a.n - b.n);
const L = Object.fromEntries(LUG.map(l => [l.id, l])), svg = $('#mapa'), painel = $('#painel');
const semMov = matchMedia('(prefers-reduced-motion:reduce)');
const TIPO = {capital: 'Capital', cidade: 'Cidade', fortaleza: 'Fortaleza', aldeia: 'Povoado', local: 'Lugar'};

// ---------- estado
const INICIO = []; // ninguém começa com livro marcado: cada visitante marca os que já leu
let lidos = new Set(INICIO);
try { const g = JSON.parse(localStorage.getItem('witcher-lidos')); if (Array.isArray(g)) lidos = new Set(g.filter(n => LIV.some(b => b.n === n))); } catch {}
let vista = {t: 'inicio'}, pilha = [], livro = null, apagadas = new Set();
const livros = () => LIV.filter(b => lidos.has(b.n));
const cenas = () => livros().flatMap(b => b.eventos.map(e => ({...e, b})));
// lugar com segredo só existe para quem já leu um livro que passa por ele
const abertos = () => { const s = new Set(cenas().map(e => e.lugar)); return LUG.filter(l => !l.segredo || s.has(l.id)); };
const reinosAbertos = () => { const s = new Set(abertos().map(l => l.reino)); return Object.keys(REI).filter(r => !REI[r].segredo || s.has(r)); };
const conhecidos = () => new Set(cenas().flatMap(e => e.quem));

// ---------- desenho base
svg.innerHTML = `<g id="mundo">${T.svg}<path id="sombra" fill-rule="evenodd" d=""/><path id="aro" d=""/><g id="g-viz"></g><g id="g-rotas"></g><g id="g-lug"></g><g id="g-num"></g></g>`;
const mundo = $('#mundo'), icone = l => ({
  capital: '<circle class="p" r="7.5"/><circle class="n" r="3.4"/>', cidade: '<circle class="p" r="5.4"/>',
  fortaleza: '<path class="p" d="M-6.5 6V-6.5h3.4v3h2v-3h2.2v3h2v-3H6.500V6z"/>', aldeia: '<circle class="p" r="4"/>',
  local: '<path class="p" d="M0-7.500L7 0 0 7.500-7 0z"/>'}[l.tipo]);
$('#g-lug').innerHTML = LUG.map(l => `<g class="lg ${l.tipo} n${l.nivel}" data-l="${l.id}" tabindex="0" role="button" aria-label="${l.nome}"><circle r="17" fill="transparent"/>${icone(l)}<text dy="5.500">${l.nome}</text></g>`).join('');
const no = Object.fromEntries([...document.querySelectorAll('.lg')].map(g => [g.dataset.l, g]));
const contorno = Object.fromEntries([...document.querySelectorAll('.reino')].map(p => [p.dataset.r, p.getAttribute('d')]));

// ---------- câmera
let cam = {x: 0, y: 0, k: 1}, tam = {w: 800, h: 600}, rotulado = 0, anim = 0;
const limita = c => { const min = Math.min(tam.w / W, tam.h / H); c.k = Math.max(min, Math.min(7, c.k));
  const mx = tam.w / 2 / c.k, my = tam.h / 2 / c.k; c.x = Math.max(Math.min(mx, W / 2), Math.min(Math.max(W + 260 - mx, W / 2), c.x)); c.y = Math.max(Math.min(my, H / 2), Math.min(Math.max(H - my, H / 2), c.y)); return c; };
const aplica = () => { limita(cam);
  mundo.setAttribute('transform', `translate(${tam.w / 2 - cam.x * cam.k} ${tam.h / 2 - cam.y * cam.k}) scale(${cam.k})`);
  if (Math.abs(rotulado / cam.k - 1) > .015) rotula(); };
const voa = (alvo, ms = 750) => { cancelAnimationFrame(anim); alvo = limita({...alvo}); if (semMov.matches || document.hidden) { cam = alvo; aplica(); return; }
  const a = {...cam}, t0 = performance.now(); const q = t => { const u = Math.min(1, (t - t0) / ms), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
    cam = {k: a.k * (alvo.k / a.k) ** e, x: a.x + (alvo.x - a.x) * e, y: a.y + (alvo.y - a.y) * e}; aplica(); if (u < 1) anim = requestAnimationFrame(q); }; anim = requestAnimationFrame(q); };
const enquadra = (x0, y0, x1, y1, max = 3, folga = 70) => { const w = Math.max(60, x1 - x0), h = Math.max(60, y1 - y0), f = Math.min(folga, tam.w * .12);
  const k = Math.min(max, (tam.w - 2 * f - 40) / w, (tam.h - 2 * f - 50) / h); return {x: (x0 + x1) / 2 + 20 / k, y: (y0 + y1) / 2 + 25 / k, k}; };
const NORTE = () => enquadra(330, 110, 1880, 1960, 3, 6);

// Mostra só os nomes que cabem no zoom atual, por ordem de importância, sem um cobrir o outro
let ativos = new Set(), eleito = null, vizinhos = new Set();
const rotula = () => { rotulado = cam.k; const s = 1 / cam.k, k = cam.k, caixas = [];
  const peso = l => (l.id === eleito ? 100 : 0) + (vizinhos.has(l.id) ? 40 : 0) + (ativos.has(l.id) ? 30 : 0) + (l.tipo === 'capital' ? 5 : 0) - l.nivel * 6;
  const bate = b => caixas.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]);
  const vis = abertos().filter(l => l.id === eleito || vizinhos.has(l.id) || ativos.has(l.id) || l.nivel === 1 || k > (l.nivel === 2 ? .8 : 1.5));
  LUG.forEach(l => { no[l.id].style.display = vis.includes(l) ? '' : 'none'; no[l.id].setAttribute('transform', `translate(${l.x} ${l.y}) scale(${s * Math.min(1, .62 + k * .45)})`); });
  const z = Math.min(1, .62 + k * .45);
  vis.forEach(l => caixas.push([l.x * k - 7 * z, l.y * k - 7 * z, l.x * k + 7 * z, l.y * k + 7 * z]));
  vis.sort((a, b) => peso(b) - peso(a)).forEach(l => { const t = no[l.id].querySelector('text'), fs = l.id === eleito ? 20 : l.tipo === 'capital' ? 17 : l.nivel === 3 ? 14.500 : 16, w = l.nome.length * fs * .5 * z, h = fs * z, X = l.x * k, Y = l.y * k;
    const op = [['start', 11, 0, X + 11 * z, Y - h / 2], ['end', -11, 0, X - 11 * z - w, Y - h / 2], ['middle', 0, -17, X - w / 2, Y - 17 * z - h / 2], ['middle', 0, 18, X - w / 2, Y + 18 * z - h / 2]];
    const ok = op.find(o => !bate([o[3], o[4], o[3] + w, o[4] + h])) || (l.id === eleito && op[0]);
    t.style.display = ok ? '' : 'none'; if (ok) { t.setAttribute('text-anchor', ok[0]); t.setAttribute('x', ok[1]); t.setAttribute('y', ok[2]); caixas.push([ok[3], ok[4], ok[3] + w, ok[4] + h]); } });
  document.querySelectorAll('.num').forEach(n => n.setAttribute('transform', `translate(${n.dataset.x} ${n.dataset.y}) scale(${s})`)); };

// ---------- rotas
const curva = P => { if (P.length === 2) { const [a, b] = P, d = Math.hypot(b[0] - a[0], b[1] - a[1]); P = [a, [(a[0] + b[0]) / 2 + (b[1] - a[1]) * .1, (a[1] + b[1]) / 2 - (b[0] - a[0]) * .1], b]; }
  const Q = [P[0], ...P, P.at(-1)], o = []; for (let i = 1; i < Q.length - 2; i++) for (let j = 0; j < 14; j++) { const t = j / 14, [a, b, c, d] = Q.slice(i - 1, i + 3);
    o.push([0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3))); } return [...o, P.at(-1)]; };
const lado = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = d * Math.min(1, i / 4, (P.length - 1 - i) / 4); return [p[0] - (b[1] - a[1]) / m * e, p[1] + (b[0] - a[0]) / m * e]; });
const paradas = (b, c) => (b.rotas[c] || []).map(r => ({...r, ev: b.eventos.find(e => e.id === r.e)})).map(r => ({...r, l: L[r.ev.lugar]}));
const trechos = (b, c) => { const ps = paradas(b, c), i0 = Object.keys(b.rotas).indexOf(c), n = Object.keys(b.rotas).length, out = []; ps.forEach((p, i) => { const de = i ? ps[i - 1].l : L[p.de]; if (!de || de === p.l) return;
  const pts = lado(curva([[de.x, de.y], ...(p.via || []), [p.l.x, p.l.y]]), (i0 - (n - 1) / 2) * 8); out.push({i, salto: p.salto, pts, d: 'M' + pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}); }); return out; };
const pintaRotas = () => { let h = '', n = ''; const b = LIV.find(b => b.n === livro), p = vista.t === 'passo' ? vista : null;
  if (b && lidos.has(b.n) && ['livro', 'passo', 'lugar'].includes(vista.t)) for (const c of Object.keys(b.rotas)) { if (p ? p.c !== c : apagadas.has(c)) continue; const cor = PES[c].rota;
    trechos(b, c).forEach(t => { const cl = (t.salto ? ' salto' : '') + (p && t.i > p.i ? ' fut' : ''), at = p && t.i === p.i ? ' data-agora' : ''; if (!cl.includes('fut')) h += `<path class="rota halo${cl}" d="${t.d}"/>`; h += `<path class="rota${cl}"${at} stroke="${cor}" d="${t.d}"/>`; });
    if (p) { const vistos = {}; paradas(b, c).forEach((s, i) => (vistos[s.l.id] ||= []).push(i)); for (const [id, is] of Object.entries(vistos)) n += `<g class="num" data-x="${L[id].x}" data-y="${L[id].y}"><g transform="translate(0 -20)"><rect x="${-6 - is.length * 5}" y="-10" width="${12 + is.length * 10}" height="20" rx="10" fill="${is.includes(p.i) ? '#c4301c' : cor}" stroke="#fff8e6" stroke-width="2" opacity="${is[0] > p.i ? .5 : 1}"/><text y="4.500">${is.map(i => i + 1).join('·')}</text></g></g>`; } }
  $('#g-rotas').innerHTML = h; $('#g-num').innerHTML = n;
  const ag = $('[data-agora]'); if (ag && !semMov.matches && !ag.classList.contains('salto') && ag.animate) { const l = ag.getTotalLength() * cam.k * 3; ag.animate([{strokeDasharray: `${l}`, strokeDashoffset: l}, {strokeDasharray: `${l}`, strokeDashoffset: 0}], {duration: 1300, easing: 'ease-in-out'}); } };

// ---------- realces
const realca = (reino, rio) => { if (!contorno[reino]) reino = null; $('#sombra').setAttribute('d', reino ? `M-3000-3000H${W + 3000}V${H + 3000}H-3000Z${contorno[reino]}` : ''); const a = $('#aro'); a.setAttribute('d', reino ? contorno[reino] : ''); a.style.stroke = T.cor[reino] || '';
  document.querySelectorAll('.rio').forEach(g => g.classList.toggle('sel', !!rio && [].concat(rio).includes(g.dataset.a))); };
const DIR = ['a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste', 'ao norte', 'a nordeste'];
const rumo = (a, b) => DIR[(Math.round(Math.atan2(b.y - a.y, b.x - a.x) / (Math.PI / 4)) + 8) % 8];
const perto = l => l.reino === 'outromundo' ? [] : abertos().filter(o => o !== l && o.reino !== 'outromundo').map(o => ({o, d: Math.hypot(o.x - l.x, o.y - l.y)})).sort((a, b) => a.d - b.d).slice(0, 4).map(v => v.o);

// ---------- pedaços do painel
const bt = (acao, id, txt, cls = 'f', st = '') => `<button class="${cls}" data-a="${acao}" data-id="${id}"${st && ` style="${st}"`}>${txt}</button>`;
const fReino = r => bt('reino', r, `<i style="background:${T.cor[r] || '#1a2a2f'}"></i>${REI[r].nome}`), fRio = r => bt('rio', r, `<i style="background:#2b7391"></i>${RIO[r].nome}`);
const fGente = q => `<div class="fichas">${q.map(c => bt('pessoa', c, (PES[c].rota ? `<i style="background:${PES[c].rota}"></i>` : '') + PES[c].nome)).join('')}</div>`;
const conferir = e => e.conferir ? '<p class="nota">A confirmar no livro: as fontes não detalham este ponto.</p>' : '';
const cena = (e, comLugar) => `<div class="cena"><h4>${e.titulo}</h4><small>${e.b.titulo}, ${e.cap}${comLugar ? ' · ' + L[e.lugar].nome : ''}</small><p>${e.texto}</p>${conferir(e)}${fGente(e.quem)}</div>`;
const cabeca = () => vista.t === 'inicio' ? '' : `<div class="volta">${pilha.length ? '<button data-a="volta">← Voltar</button>' : ''}<button data-a="inicio">Início</button></div>`;

const TELAS = {
  inicio: () => `<h2>Por onde a história passou</h2><p>${lidos.size ? 'Escolha um livro para ver os lugares, as pessoas e as rotas. Ou clique direto em uma cidade, um reino ou um rio.' : 'Marque abaixo os livros que você já leu para abrir as cenas, as pessoas e as rotas deles. Cidades, reinos e rios já estão no mapa.'}</p>
    <h3>Livros</h3>${LIV.map(b => `<div class="livro"><button data-a="livro" data-id="${b.n}"${lidos.has(b.n) ? '' : ' disabled'}>${b.n}. ${b.titulo}<small>${lidos.has(b.n) ? `${b.tipo} · ${b.eventos.length} cenas no mapa` : 'Bloqueado para evitar spoiler'}</small></button><label><input type="checkbox" id="li-${b.n}" data-li="${b.n}"${lidos.has(b.n) ? ' checked' : ''}>Já li</label></div>`).join('')}
    <p class="nota" style="margin-top:10px">Suas marcações ficam salvas só neste navegador. Enquanto um livro estiver desmarcado, as cenas, as rotas, as pessoas e os lugares próprios dele não aparecem em nenhuma parte do mapa.${window.PROXIMOS.length ? ' Ainda por vir: ' + window.PROXIMOS.map(b => b.titulo).join(', ') + '.' : ''}</p>
    <h3>Os quatro grandes reinos</h3><div class="fichas">${Object.keys(REI).filter(r => REI[r].grande).map(fReino).join('')}</div>
    <h3>Reinos menores e vizinhos</h3><div class="fichas">${reinosAbertos().filter(r => !REI[r].grande).map(fReino).join('')}</div>
    <h3>Rios</h3><div class="fichas">${Object.keys(RIO).map(fRio).join('')}</div>
    <h3>Sobre este mapa</h3><p class="nota">Sapkowski nunca publicou um mapa oficial. Este é um desenho original, montado a partir do que os livros contam: quem fica em qual margem, que rio passa em qual cidade, quem faz fronteira com quem. As distâncias são aproximadas. Nada aqui vem dos jogos ou da série. Projeto de fã, sem ligação com o autor ou as editoras.</p>`,
  livro: v => { const b = LIV.find(b => b.n === v.id), rs = Object.keys(b.rotas), q = [...new Set(b.eventos.flatMap(e => e.quem))];
    return `<h2>${b.titulo}</h2><p class="sub">Livro ${b.n} · ${b.tipo}</p><p class="nota">${b.nota}</p>
    <h3>Refazer o caminho de…</h3><div class="fichas">${rs.filter(c => b.rotas[c].length > 1).map(c => bt('passo', c, `${PES[c].nome.split(' ')[0]} · ${b.rotas[c].length} paradas`, 'f rt', `background:${PES[c].rota}`)).join('')}</div>
    <h3>Linhas no mapa</h3><div class="fichas">${rs.filter(c => b.rotas[c].length > 1).map(c => `<label class="f"><input type="checkbox" id="rt-${c}" data-rota="${c}"${apagadas.has(c) ? '' : ' checked'} style="accent-color:${PES[c].rota}">${PES[c].nome.split(' ')[0]}</label>`).join('')}</div>
    <h3>Cenas, na ordem do livro</h3>${b.eventos.map((e, i) => `<button class="ev" data-a="cena" data-id="${e.id}"><span>${i + 1}</span><span><b>${e.titulo}</b><small>${L[e.lugar].nome} · ${e.cap}</small></span></button>`).join('')}
    <h3>Quem aparece</h3>${fGente(q)}`; },
  passo: v => { const b = LIV.find(b => b.n === v.b), ps = paradas(b, v.c), p = ps[v.i], a = v.i ? ps[v.i - 1] : null, cor = PES[v.c].rota;
    return `<p class="sub" style="margin:0">${PES[v.c].nome} · ${b.titulo}</p><div class="trilha" style="--c:${cor}">${ps.map((_, i) => `<button class="${i <= v.i ? 'f0' : ''}" data-a="ir" data-id="${i}" aria-label="Parada ${i + 1}"></button>`).join('')}</div>
    <h2>${p.l.nome}</h2><p class="sub">Parada ${v.i + 1} de ${ps.length}${a && a.l !== p.l ? ` · ${rumo(a.l, p.l)} de ${a.l.nome}` : ''}</p><div class="fichas">${fReino(p.l.reino)}${bt('lugar', p.l.id, 'Abrir a ficha do lugar')}</div>
    <h3>${p.ev.titulo}</h3><p class="nota" style="margin-top:-4px">${p.ev.cap}</p><p>${p.ev.texto}</p>${conferir(p.ev)}${fGente(p.ev.quem)}
    <div class="andar" style="--c:${cor}"><button data-a="ir" data-id="${v.i - 1}"${v.i ? '' : ' disabled'}>← Anterior</button><button class="ir" data-a="ir" data-id="${v.i + 1}"${v.i < ps.length - 1 ? '' : ' disabled'}>Próxima →</button></div>
    ${v.i === ps.length - 1 ? `<p class="nota">Fim do caminho neste livro.</p>${bt('livro', b.n, 'Voltar ao livro')}` : ''}`; },
  lugar: v => { const l = L[v.id], cs = cenas().filter(e => e.lugar === l.id); return `<h2>${l.nome}</h2><p class="sub">${TIPO[l.tipo]}${l.outros ? ` · também ${l.outros}` : ''}</p>
    <div class="fichas">${fReino(l.reino)}${l.rios.map(fRio).join('')}</div><p style="margin-top:14px">${l.texto}</p>
    <h3>O que acontece aqui</h3>${cs.map(e => cena(e)).join('') || '<p class="nota">Nenhuma cena marcada nos livros que você já leu. O lugar está no mapa como referência.</p>'}
    ${perto(l).length ? '<h3>Cidades próximas</h3>' : ''}<div class="perto">${perto(l).map(o => bt('lugar', o.id, `<span>${o.nome}</span><small>${rumo(l, o)} · ${REI[o.reino].nome}</small>`, '')).join('')}</div>
    <p class="nota" style="margin-top:14px">${l.posicao === 'firme' ? 'Posição baseada em referências claras: rio, costa ou cidade vizinha.' : 'Posição aproximada: os livros dão só uma pista de onde fica.'}</p>`; },
  reino: v => { const r = REI[v.id], ls = abertos().filter(l => l.reino === v.id), rs = Object.keys(RIO).filter(a => RIO[a].separa.includes(v.id)), cs = cenas().filter(e => L[e.lugar].reino === v.id);
    return `<h2>${r.nome}</h2><p class="sub">${r.grande ? 'Um dos quatro grandes reinos do Norte' : r.parte || 'Reino ou região'}${r.outros ? ` · também ${r.outros}` : ''}</p><p>${r.texto}</p>
    <dl class="dl">${r.regente ? `<dt>Governo</dt><dd>${r.regente}</dd>` : ''}${r.capital ? `<dt>Sede</dt><dd><button data-a="lugar" data-id="${r.capital}">${L[r.capital].nome}</button></dd>` : ''}</dl>
    ${rs.length ? `<h3>Rios do território e da fronteira</h3><div class="fichas">${rs.map(fRio).join('')}</div>` : ''}
    ${ls.length ? `<h3>Lugares</h3><div class="fichas">${ls.map(l => bt('lugar', l.id, l.nome)).join('')}</div>` : ''}
    ${cs.length ? `<h3>Cenas</h3>${cs.map(e => `<button class="ev" data-a="cena" data-id="${e.id}"><span>${e.b.n}</span><span><b>${e.titulo}</b><small>${e.b.titulo} · ${L[e.lugar].nome}</small></span></button>`).join('')}` : ''}`; },
  rio: v => { const r = RIO[v.id], ls = abertos().filter(l => l.rios.includes(v.id)); return `<h2>${r.nome}</h2><p class="sub">Rio${r.outros ? ` · também ${r.outros}` : ''}</p><p>${r.texto}</p>
    <h3>Terras que ele banha</h3><div class="fichas">${r.separa.map(fReino).join('')}</div>${ls.length ? `<h3>Na margem ou bem perto</h3><div class="fichas">${ls.map(l => bt('lugar', l.id, l.nome)).join('')}</div>` : ''}`; },
  pessoa: v => { const p = PES[v.id], cs = cenas().filter(e => e.quem.includes(v.id)); return `<h2>${p.nome}</h2><p>${p.texto}</p>
    ${p.rota ? `<h3>Refazer o caminho em…</h3><div class="fichas">${livros().filter(b => (b.rotas[v.id] || []).length > 1).map(b => bt('passoem', b.n + ':' + v.id, b.titulo, 'f rt', `background:${p.rota}`)).join('')}</div>` : ''}
    <h3>Onde aparece</h3>${cs.map(e => cena(e, 1)).join('')}`; }
};

// ---------- mostrar uma tela
const mostra = (v, guarda = true) => { if (guarda && JSON.stringify(v) !== JSON.stringify(vista) && !(v.t === 'passo' && vista.t === 'passo')) pilha.push({v: vista, livro}); vista = v;
  if (v.t === 'inicio') { pilha = []; livro = null; } if (v.t === 'livro') livro = v.id; if (v.t === 'passo') livro = v.b;
  if (livro && !lidos.has(livro)) livro = null;
  painel.innerHTML = cabeca() + TELAS[v.t](v); painel.scrollTop = 0;
  const b = LIV.find(b => b.n === livro); eleito = null; vizinhos = new Set(); ativos = new Set(b ? b.eventos.map(e => e.lugar) : []);
  let alvo = null, rr = null, ra = null, viz = '';
  if (v.t === 'inicio') alvo = NORTE();
  if (v.t === 'livro') { const s = b.eventos.map(e => L[e.lugar]).filter(l => l.id !== 'nilfgaard' && l.reino !== 'outromundo'); alvo = enquadra(...caixa(s)); }
  if (v.t === 'passo') { const ps = paradas(b, v.c), p = ps[v.i]; eleito = p.l.id; const de = v.i ? ps[v.i - 1].l : L[p.de]; alvo = de && de !== p.l ? enquadra(...caixa([de, p.l, ...(p.via || []).map(([x, y]) => ({x, y}))]), 1.9, 110) : {x: p.l.x, y: p.l.y, k: 1.500}; ativos = new Set(ps.map(p => p.l.id)); }
  if (v.t === 'lugar') { const l = L[v.id], n = perto(l), q = T.caixa[l.reino] || [l.x - 200, l.y - 200, l.x + 200, l.y + 200]; eleito = l.id; vizinhos = new Set(n.map(o => o.id)); rr = l.reino; ra = l.rios; viz = n.map(o => `<line class="viz" x1="${l.x}" y1="${l.y}" x2="${o.x}" y2="${o.y}"/>`).join('');
    const c = caixa([l, ...n]); alvo = enquadra(Math.min(c[0], q[0]), Math.min(c[1], q[1]), Math.max(c[2], q[2]), Math.max(c[3], q[3]), 2.200, 40); alvo.k = Math.max(alvo.k, .95); const mx = tam.w * .32 / alvo.k, my = tam.h * .3 / alvo.k; alvo.x = Math.max(l.x - mx, Math.min(l.x + mx, alvo.x)); alvo.y = Math.max(l.y - my, Math.min(l.y + my, alvo.y)); }
  if (v.t === 'reino') { rr = v.id; ativos = new Set(abertos().filter(l => l.reino === v.id).map(l => l.id)); alvo = enquadra(...(T.caixa[v.id] || caixa(abertos().filter(l => l.reino === v.id))), 2.400, 50); }
  if (v.t === 'rio') { ra = v.id; ativos = new Set(abertos().filter(l => l.rios.includes(v.id)).map(l => l.id)); const g = document.querySelector(`.rio[data-a="${v.id}"] .hit`).getBBox(); alvo = enquadra(g.x, g.y, g.x + g.width, g.y + g.height, 2.200, 60); }
  if (v.t === 'pessoa') { ativos = new Set(cenas().filter(e => e.quem.includes(v.id)).map(e => e.lugar)); const s = [...ativos].map(i => L[i]); if (s.length) alvo = enquadra(...caixa(s), 1.600); }
  realca(rr, ra); $('#g-viz').innerHTML = viz;
  const foco = eleito || ativos.size; LUG.forEach(l => { no[l.id].classList.toggle('sel', l.id === eleito); no[l.id].classList.toggle('longe', !!foco && l.id !== eleito && !ativos.has(l.id) && !vizinhos.has(l.id) && !(rr && l.reino === rr)); });
  pintaRotas(); abas(); rotula(); if (alvo) voa(alvo); };
const caixa = s => [Math.min(...s.map(l => l.x)), Math.min(...s.map(l => l.y)), Math.max(...s.map(l => l.x)), Math.max(...s.map(l => l.y))];
const abas = () => { $('#abas').innerHTML = LIV.map(b => lidos.has(b.n) ? `<button data-a="livro" data-id="${b.n}" class="${livro === b.n ? 'on' : ''}">${b.n}. ${b.titulo}</button>` : `<button data-a="inicio" class="fechado" title="${b.titulo}: marque Já li na tela inicial para abrir" aria-label="${b.n}. ${b.titulo}, bloqueado">${b.n}</button>`).join(''); const on = $('#abas .on'); if (on) $('#abas').scrollLeft = on.offsetLeft - 60; };

// ---------- comandos
const faz = (a, id) => { const n = +id;
  if (a === 'volta') { const p = pilha.pop(); livro = p.livro; mostra(p.v, false); }
  else if (a === 'inicio') mostra({t: 'inicio'}, false);
  else if (a === 'livro') { apagadas.clear(); mostra({t: 'livro', id: n}); }
  else if (a === 'passo') mostra({t: 'passo', b: livro, c: id, i: 0});
  else if (a === 'passoem') { const [b, c] = id.split(':'); mostra({t: 'passo', b: +b, c, i: 0}); }
  else if (a === 'ir') mostra({...vista, i: n});
  else if (a === 'cena') { const e = cenas().find(e => e.id === id); mostra({t: 'lugar', id: e.lugar}); }
  else mostra({t: a, id}); };
document.addEventListener('click', ev => { const b = ev.target.closest('button[data-a]'); if (b && !b.disabled) { faz(b.dataset.a, b.dataset.id); if (b.closest('#achados')) { $('#achados').hidden = true; $('#busca').value = ''; $('#busca').blur(); } } else if (!ev.target.closest('#procura')) $('#achados').hidden = true; });
document.addEventListener('change', ev => { const d = ev.target.dataset;
  if (d.li) { ev.target.checked ? lidos.add(+d.li) : lidos.delete(+d.li); try { localStorage.setItem('witcher-lidos', JSON.stringify([...lidos])); } catch {} const id = ev.target.id, y = painel.scrollTop; painel.innerHTML = TELAS.inicio(); painel.scrollTop = y; document.getElementById(id).focus(); abas(); rotula(); }
  if (d.rota) { ev.target.checked ? apagadas.delete(d.rota) : apagadas.add(d.rota); pintaRotas(); } });
for (const c of ['reinos', 'rios', 'relevo']) $('#c-' + c).onchange = e => svg.classList.toggle('sem-' + c, !e.target.checked);

// ---------- busca
const chao = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const indice = () => { const c = conhecidos(); return [...abertos().map(l => ['lugar', l.id, l.nome, TIPO[l.tipo] + ' · ' + REI[l.reino].nome, l.outros]), ...reinosAbertos().map(k => [k, REI[k]]).map(([k, r]) => ['reino', k, r.nome, 'Reino ou região', r.outros]), ...Object.entries(RIO).map(([k, r]) => ['rio', k, r.nome, 'Rio', r.outros]), ...Object.entries(PES).filter(([k]) => c.has(k)).map(([k, p]) => ['pessoa', k, p.nome, 'Personagem'])]; };
const procura = () => { const q = chao($('#busca').value.trim()), a = $('#achados'); if (!q) { a.hidden = true; return; } const r = indice().map(i => [chao(i[2] + ' ' + (i[4] || '')).indexOf(q), i]).filter(i => i[0] >= 0).sort((x, y) => x[0] - y[0]).slice(0, 9);
  a.innerHTML = r.map(([, i], n) => `<button data-a="${i[0]}" data-id="${i[1]}" class="${n ? '' : 'on'}"><span>${i[2]}</span><small>${i[3]}</small></button>`).join('') || '<p>Nada com esse nome nos livros marcados como lidos.</p>'; a.hidden = false; };
$('#busca').oninput = procura; $('#busca').onfocus = procura;
$('#busca').onkeydown = e => { if (e.key === 'Enter') $('#achados button')?.click(); if (e.key === 'Escape') { $('#achados').hidden = true; e.target.blur(); } };

// ---------- mouse, toque e teclado
const dedos = new Map(); let andou = 0, pinca = 0;
const ponto = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const zoomEm = (px, py, f) => { cancelAnimationFrame(anim); const wx = cam.x + (px - tam.w / 2) / cam.k, wy = cam.y + (py - tam.h / 2) / cam.k; cam.k *= f; limita(cam); cam.x = wx - (px - tam.w / 2) / cam.k; cam.y = wy - (py - tam.h / 2) / cam.k; aplica(); };
svg.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); if (!dedos.size) andou = 0; dedos.set(e.pointerId, ponto(e)); pinca = 0; });
addEventListener('pointermove', e => { if (!dedos.has(e.pointerId)) return; const a = dedos.get(e.pointerId), b = ponto(e); dedos.set(e.pointerId, b);
  if (dedos.size === 1) { andou += Math.hypot(b[0] - a[0], b[1] - a[1]); if (andou > 5) { svg.classList.add('arrasta'); cam.x -= (b[0] - a[0]) / cam.k; cam.y -= (b[1] - a[1]) / cam.k; aplica(); } }
  else { andou = 99; const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinca) zoomEm((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, d / pinca); pinca = d; } });
const solta = e => { dedos.delete(e.pointerId); pinca = 0; if (!dedos.size) svg.classList.remove('arrasta'); }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
const abre = t => { const l = t.closest('.lg'), a = t.closest('.rio'), r = t.closest('.reino'); if (l) mostra({t: 'lugar', id: l.dataset.l}); else if (a) mostra({t: 'rio', id: a.dataset.a}); else if (r) mostra({t: 'reino', id: r.dataset.r}); };
svg.addEventListener('click', e => { if (andou <= 5) abre(e.target); });
svg.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = ponto(e); zoomEm(x, y, Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 24 : 1))) * .0022)); }, {passive: false});
svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.lg')) { e.preventDefault(); abre(e.target); return; }
  const d = 70 / cam.k, m = {ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d]}[e.key]; if (m && vista.t !== 'passo') { e.preventDefault(); cam.x += m[0]; cam.y += m[1]; aplica(); } if (e.key === '+' || e.key === '=') zoomEm(tam.w / 2, tam.h / 2, 1.300); if (e.key === '-') zoomEm(tam.w / 2, tam.h / 2, 1 / 1.300); });
addEventListener('keydown', e => { if (vista.t !== 'passo' || e.target.matches('input')) return; const n = paradas(LIV.find(b => b.n === vista.b), vista.c).length, i = vista.i + ({ArrowRight: 1, ArrowLeft: -1}[e.key] || 0); if (i !== vista.i && i >= 0 && i < n) { e.preventDefault(); mostra({...vista, i}); } });
$('#mais').onclick = () => voa({...cam, k: cam.k * 1.600}, 300); $('#menos').onclick = () => voa({...cam, k: cam.k / 1.600}, 300); $('#tudo').onclick = () => voa(NORTE());

let pronto = false; const vigia = new ResizeObserver(() => { const r = $('#palco').getBoundingClientRect(); tam = {w: r.width || 800, h: r.height || 600}; if (!pronto) { pronto = true; cam = limita(NORTE()); mostra({t: 'inicio'}, false); } else aplica(); }); vigia.observe($('#palco'));
}
