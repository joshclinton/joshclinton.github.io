{
const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const el = (t, p = {}, ...c) => { const e = document.createElement(t); for (const k in p) k in e && k !== 'list' ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...c); return e; };
const sv = (t, p = {}, txt) => { const e = document.createElementNS(NS, t); for (const k in p) e.setAttribute(k, p[k]); if (txt != null) e.textContent = txt; return e; };
const css = (v, at = document.body) => { const e = el('i'); e.style.color = `var(${v})`; at.append(e); const c = getComputedStyle(e).color; e.remove(); return c; };
const mean = a => a.reduce((s, x) => s + x, 0) / a.length, fmt = x => x == null ? '' : typeof x !== 'number' ? String(x) : Number.isInteger(x) ? x.toLocaleString() : Math.abs(x) >= 100 ? x.toFixed(0) : Math.abs(x) >= 10 ? x.toFixed(1) : x.toFixed(Math.abs(x) < .1 ? 3 : 2);
const AND = 'turnout_participation trust_legitimacy knowledge_information ideology_values media_communication campaigns_mobilization race_ethnicity representation_institutions environment_resources terrorism_violence security_arms cooperation_institutions foreign_aid_development migration_refugees international_law_norms coercion_deterrence finance_investment alliances_alignment demographic_socioeconomic media_information geographic_contextual temporal_generational geography_territory temporal_historical third_parties_alliances power_capabilities information_bargaining gender_women trade_finance leaders_elites archives_documents regime_governance capabilities_alliances'.split(' ');
const nice = s => { s = String(s); if (AND.includes(s)) { const i = s.lastIndexOf('_'); s = s.slice(0, i) + ' and ' + s.slice(i + 1); } s = s.replace(/_/g, ' ').replace(/\banes\b/, 'ANES').replace(/\bus\b/, 'US').replace(/ces cces/, 'CES'); return s[0].toUpperCase() + s.slice(1); };
const tip = (e, t) => { const b = $('tip'); if (!t) { b.style.display = 'none'; return; } b.textContent = t; b.style.display = 'block'; b.style.left = Math.max(6, Math.min(innerWidth - b.offsetWidth - 8, e.clientX + 12)) + 'px'; b.style.top = Math.max(6, e.clientY - b.offsetHeight - 10) + 'px'; };
const hov = (n, t) => { n.addEventListener('pointermove', e => tip(e, t)); n.addEventListener('pointerleave', e => tip(e)); return n; };
const ticks = (lo, hi, n = 5) => { const s = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(s || 1)), st = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= s) || p, o = []; for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + st * 1e-6; v += st) o.push(+v.toFixed(8)); return o; };
const load = async (f, on) => { const r = await fetch(f); if (!r.ok) throw Error(f + ' did not load'); if (!on || !r.body) return r.json(); const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; on(n); } return JSON.parse(await new Blob(parts).text()); };

const MET = { vendi: 'Vendi score (diversity)', effective_dimensions: 'Effective dimensions', dispersion: 'Dispersion', human_papers_covered: 'Share of human papers covered', distance_from_human: 'Distance from the human mean' };
const DEF = { vendi: 'Effective diversity of a set of 300 titles and abstracts, measured using embedding similarities.', effective_dimensions: 'Effective dimensionality of the mean-centered embeddings.', dispersion: 'One minus the average similarity between pairs of ideas.', human_papers_covered: 'The share of human papers that lie close to at least one idea in the set.', distance_from_human: 'Euclidean distance between the AI-generated and human-reference centroids.' };
const SH = [[1, 'All human', '--s4'], [.75, 'Three quarters human', '--s3'], [.5, 'Half human', '--s2'], [.25, 'A quarter human', '--s1'], [0, 'All AI', '--s0']];
let R, T, TP, MD, CL, TJ, TT;

/* ---- charts ---- */
/* ---- movement between two states of a plot. Parts that carry the same data-k before and after are moved; new parts fade in ---- */
const still = matchMedia('(prefers-reduced-motion: reduce)'), MS = 700, ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const play = (host, step) => { cancelAnimationFrame(host._af); const t0 = performance.now(), f = now => { const t = Math.min(1, Math.max(0, (now - t0) / MS)); step(ease(t), t === 1); if (t < 1) host._af = requestAnimationFrame(f); }; step(0, false); host._af = requestAnimationFrame(f); };
const GEO = ['d', 'cx', 'cy', 'x', 'y', 'width', 'x1', 'x2', 'y1', 'y2'], NUM = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;
function glide(s, draw) {
  const wide = () => s.getAttribute('viewBox')?.split(' ')[2], w = wide(), old = {}; for (const e of s.querySelectorAll('[data-k]')) old[e.dataset.k] = Object.fromEntries(GEO.map(a => [a, e.getAttribute(a)]));
  cancelAnimationFrame(s._af); draw(); if (still.matches || w !== wide() || !Object.keys(old).length) return;
  const mv = [], fresh = []; for (const e of s.querySelectorAll('[data-k]')) { const o = old[e.dataset.k]; if (!o) { fresh.push(e); continue; } for (const a of GEO) { const to = e.getAttribute(a), from = o[a]; if (to == null || from == null || to === from) continue; const A = from.match(NUM).map(Number), B = to.match(NUM).map(Number); if (A.length === B.length) mv.push([e, a, to, A, B]); } }
  play(s, (t, end) => { for (const [e, a, to, A, B] of mv) { let i = 0; e.setAttribute(a, end ? to : to.replace(NUM, () => { const v = A[i] + (B[i] - A[i]) * t; i++; return v.toFixed(2); })); } for (const e of fresh) end ? e.removeAttribute('opacity') : e.setAttribute('opacity', t); });
}
const lineChart = (s, o) => glide(s, () => lineChart0(s, o)), rowChart = (s, o) => glide(s, () => rowChart0(s, o));
function lineChart0(s, o) { // o: series [{name,color,pts:[[x,y]],faint}], refs [{name,y,dash}], xl, yl
  s.replaceChildren(); const W = Math.max(280, s.clientWidth), H = 380, m = { l: 48, r: 14, t: 14, b: 44 }, all = o.series.flatMap(d => d.pts), ys = all.map(p => p[1]).concat((o.refs || []).map(r => r.y)), xs = all.map(p => p[0]);
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.style.height = H + 'px'; const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(0, ...ys), y1 = Math.max(...ys) * 1.06 || 1, X = v => m.l + (x1 > x0 ? (v - x0) / (x1 - x0) : .5) * (W - m.l - m.r), Y = v => H - m.b - (v - y0) / (y1 - y0) * (H - m.t - m.b);
  for (const t of ticks(y0, y1)) s.append(sv('line', { x1: m.l, x2: W - m.r, y1: Y(t), y2: Y(t), stroke: 'var(--line)' }), sv('text', { x: m.l - 8, y: Y(t) + 4, 'text-anchor': 'end' }, fmt(t)));
  for (const t of xs.every(Number.isInteger) && x1 - x0 <= 12 ? [...new Set(xs)] : ticks(x0, x1)) s.append(sv('text', { x: X(t), y: H - m.b + 20, 'text-anchor': 'middle' }, String(t)));
  s.append(sv('text', { x: (m.l + W - m.r) / 2, y: H - 4, 'text-anchor': 'middle' }, o.xl || ''));
  for (const r of o.refs || []) s.append(sv('line', { 'data-k': 'r' + r.name, x1: m.l, x2: W - m.r, y1: Y(r.y), y2: Y(r.y), stroke: 'var(--hu)', 'stroke-dasharray': r.dash, 'stroke-width': 1.5 }), sv('text', { 'data-k': 'n' + r.name, x: W - m.r, y: Y(r.y) + (r.below ? 16 : -6), 'text-anchor': 'end', class: 'k' }, r.name));
  for (const d of o.series) { const p = [...d.pts].sort((a, b) => a[0] - b[0]); s.append(sv('path', { 'data-k': 'p' + d.name, d: 'M' + p.map(q => X(q[0]) + ',' + Y(q[1])).join('L'), fill: 'none', stroke: d.color, 'stroke-width': 2.2 })); for (const q of p) s.append(sv('circle', { 'data-k': 'c' + d.name + '|' + q[0], cx: X(q[0]), cy: Y(q[1]), r: 4, fill: d.color }), hov(sv('circle', { cx: X(q[0]), cy: Y(q[1]), r: 13, fill: 'transparent' }), `${d.name}\n${o.xl || 'x'} ${fmt(q[0])}: ${fmt(q[1])}`)); }
}
function rowChart0(s, o) { // o: rows [{name,v,lo,hi,color}], refs [{name,x,dash}], bars
  s.replaceChildren(); const W = Math.max(280, s.clientWidth), lw = Math.min(250, W * .42), rh = 27, top = (o.refs || []).length ? 44 : 10, H = top + o.rows.length * rh + 30, vs = o.rows.flatMap(r => [r.v, r.lo ?? r.v, r.hi ?? r.v]).concat((o.refs || []).map(r => r.x)), x0 = Math.min(0, ...vs), x1 = Math.max(0, ...vs) * 1.05 || 1, X = v => lw + 10 + (v - x0) / (x1 - x0) * (W - lw - 26);
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.style.height = H + 'px';
  for (const t of ticks(x0, x1, W < 520 ? 3 : 5)) s.append(sv('line', { x1: X(t), x2: X(t), y1: top - 4, y2: H - 24, stroke: 'var(--line)' }), sv('text', { x: X(t), y: H - 6, 'text-anchor': 'middle' }, fmt(t)));
  (o.refs || []).forEach((r, i) => s.append(sv('line', { 'data-k': 'r' + r.name, x1: X(r.x), x2: X(r.x), y1: top - 4, y2: H - 24, stroke: 'var(--hu)', 'stroke-width': 1.5, 'stroke-dasharray': r.dash }), sv('text', { 'data-k': 'n' + r.name, x: X(r.x) + (X(r.x) > W * .6 ? 0 : 4), y: 13 + i * 17, 'text-anchor': X(r.x) > W * .6 ? 'end' : 'start', class: 'k' }, r.name)));
  o.rows.forEach((r, i) => { const y = top + i * rh + rh / 2, c = r.color || 'var(--ai)', max = Math.floor(lw / 6.9), n = r.name.length > max ? r.name.slice(0, max - 1) + '…' : r.name; s.append(sv('text', { 'data-k': 't' + r.name, x: lw, y: y + 5, 'text-anchor': 'end', class: 'k' }, n));
    if (o.bars) s.append(sv('rect', { 'data-k': 'b' + r.name, x: Math.min(X(0), X(r.v)), y: y - 7, width: Math.max(1, Math.abs(X(r.v) - X(0))), height: 14, rx: 2, fill: c })); else { if (r.lo != null) s.append(sv('line', { 'data-k': 'l' + r.name, x1: X(r.lo), x2: X(r.hi), y1: y, y2: y, stroke: c, 'stroke-width': 2 })); s.append(sv('circle', { 'data-k': 'c' + r.name, cx: X(r.v), cy: y, r: 5, fill: c })); }
    s.append(hov(sv('rect', { x: 0, y: y - rh / 2, width: W, height: rh, fill: 'transparent' }), `${r.name}: ${fmt(r.v)}` + (r.lo != null && r.hi !== r.lo ? ` (runs ${fmt(r.lo)} to ${fmt(r.hi)})` : ''))); });
}
const opts = (s, a) => s.replaceChildren(...a.map(([v, t]) => el('option', { value: v, textContent: t })));

/* ---- results tab ---- */
/* ---- play buttons: step through the generations until paused, with a longer stop on the last one ---- */
function player(btn, gens, go, here) {
  let t = 0; const label = on => { btn.textContent = on ? '❚❚ Pause' : '▶ Play'; btn.setAttribute('aria-label', on ? 'Pause the generations' : 'Play the generations in order'); }, stop = () => { clearTimeout(t); t = 0; label(false); };
  const step = i => { const g = gens(); if (g.length < 2 || document.hidden || !here()) return stop(); i %= g.length; go(g[i]); t = setTimeout(step, i === g.length - 1 ? 2600 : 1300, i + 1); };
  btn.onclick = () => { if (t) stop(); else { label(true); step(0); } }; label(false); return stop;
}
const runGens = () => { const C = DB.cols, r = C.run.d.indexOf($('f-run').value), l = C.literature.d.indexOf($('f-lit').value), s = new Set(); for (let i = 0; i < DB.n; i++) if (C.literature.v[i] === l && (r < 0 || C.run.v[i] === r) && C.generation.v[i]) s.add(C.generation.v[i]); return [...s].sort((a, b) => a - b); };
let stopMap = () => {};
let gen = '01'; const GENS = Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, '0'));
// The ideas are different texts in each generation, so there is no true path for a dot. Dots are paired by where they sit in the cloud: strips along x, then order along y.
const flow = pts => { const n = pts.length, k = Math.ceil(Math.sqrt(n)), a = [...pts].sort((p, q) => p[0] - q[0]), o = []; for (let i = 0; i < n; i += k) o.push(...a.slice(i, i + k).sort((p, q) => p[1] - q[1])); return o; };
let mapSet, mapAt, mapE; const MAPS = {}, mapFile = (m, s) => `data/map_${m}_${s}.json`;
// 900 ideas for a model, human share and generation; GPT-4o mini's are already loaded for three of the shares, the rest are loaded when chosen
const mapPts = (m, s, g) => m === 'gpt-4o-mini' && (g === '01' || R.map[`g${g}_l${s}`]) ? R.map[g === '01' ? 'gen01' : `g${g}_l${s}`] : MAPS[mapFile(m, s)]?.[g];
const mapLoad = (f, now) => { $('mv').textContent = 'Loading the ideas…'; if (!(f in MAPS)) { MAPS[f] = null; load(f).then(d => { MAPS[f] = d; if (now()) mapDraw(); }).catch(() => { delete MAPS[f]; if (now()) $('mv').textContent = 'The ideas did not load. Choose them again to retry.'; }); } };
const oval = ([x, y, a, b, c], r) => { const l = Math.sqrt(a), k = b / l, q = Math.sqrt(Math.max(0, c - k * k)); return Array.from({ length: 121 }, (_, i) => { const t = i * Math.PI / 60, u = r * Math.cos(t), v = r * Math.sin(t); return [x + l * u, y + k * u + q * v]; }); };
function mapDraw() {
  const s = $('ms').value, m = $('mm').value, box = $('mm').closest('.b'); box.dataset.m = m;
  $('mg').replaceChildren(...GENS.map(g => { const b = el('button', { className: 'btn', type: 'button', textContent: +g, id: 'mg' + g, onclick: () => { stopMap(); gen = g; mapDraw(); $('mg' + g).focus(); } }); b.setAttribute('aria-pressed', g === gen); return b; }));
  const ai = mapPts(m, s, gen), hu = R.map.human, c = $('map'), W = c.clientWidth, H = Math.min(620, W * 1.02), d = devicePixelRatio || 1; if (!ai) return mapLoad(mapFile(m, s), () => $('ms').value === s && $('mm').value === m);
  c.width = W * d; c.height = H * d; c.style.height = H + 'px';
  const [a, b, e, f] = TJ.box, z = Math.min((W - 24) / (b - a), (H - 24) / (f - e)), X = v => W / 2 + (v - (a + b) / 2) * z, Y = v => H / 2 - (v - (e + f) / 2) * z,   // the same scale in both directions, as in the paper
     g = c.getContext('2d'), E = TJ.ai[m][s], n = +gen - 1; g.scale(d, d); g.lineJoin = 'round';
  const [ch, ca, cl, ink, bg] = ['--hu', '--ai', '--ail', '--ink', '--bg'].map(v => css(v, box)), line = (p, col, w, al = 1, dash = []) => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); g.strokeStyle = col; g.lineWidth = w; g.globalAlpha = al; g.setLineDash(dash); g.stroke(); };
  const spot = (p, r, col) => { g.beginPath(); g.arc(X(p[0]), Y(p[1]), r, 0, 7); g.globalAlpha = 1; g.fillStyle = col; g.fill(); g.setLineDash([]); g.strokeStyle = ink; g.lineWidth = 1.3; g.stroke(); };
  const paint = (dots, cur) => { g.globalAlpha = 1; g.clearRect(0, 0, W, H); for (const [pts, col, r, al] of [[hu, ch, 2.4, .4], [dots, ca, 2.4, .4]]) { g.fillStyle = col; g.globalAlpha = al; for (const p of pts) { g.beginPath(); g.arc(X(p[0]), Y(p[1]), r, 0, 7); g.fill(); } }
    line(oval(TJ.human, TJ.rh), ch, 1.8, 1, [7, 5]); for (let i = 0; i < n; i++) line(oval(E[i], TJ.r), cl, 1.3, .3 + .35 * i / 9);
    const o = oval(cur, TJ.r), w = [...E.slice(0, n), cur]; line(o, bg, 6); line(o, cl, 3.4); if (n) { line(w, bg, 5); line(w, ink, 2.2); } E.slice(0, n).forEach(p => spot(p, 3.6, ca)); spot(cur, 5.5, ca); };
  const to = flow(ai), from = mapAt, ef = mapE, et = E[n], key = m + gen + s; cancelAnimationFrame(c._af);
  if (from && mapSet !== key && from.length === to.length && !still.matches) play(c, (t, end) => { mapAt = end ? to : to.map((p, i) => [from[i][0] + (p[0] - from[i][0]) * t, from[i][1] + (p[1] - from[i][1]) * t]); mapE = end ? et : et.map((v, i) => ef[i] + (v - ef[i]) * t); paint(mapAt, mapE); }); else paint(mapAt = to, mapE = et); mapSet = key;
  c.onpointermove = ev => { const r = c.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top; let best = 110, t = ''; for (const [pts, n] of [[hu, 'Human paper: '], [ai, 'AI idea: ']]) for (const p of pts) { const z = (X(p[0]) - x) ** 2 + (Y(p[1]) - y) ** 2; if (z < best) { best = z; t = n + p[2]; } } tip(ev, t); }; c.onpointerleave = ev => tip(ev);
  const sh = +s / 100, v = (m === 'gpt-4o-mini' ? T.scores.filter(r => r.literature === 'ANES' && r.run === 'main') : MD[m]).filter(r => r.generation === +gen && (+gen === 1 || r.human_share === sh)).map(r => r.vendi), h = T.benchmarks.find(r => r.literature === 'ANES' && r.set === 'human').vendi;
  $('mv').textContent = `Diversity (Vendi score): ${fmt(mean(v))} for the AI ideas, ${fmt(h)} for human papers`;
}
const refs = (lit, k, key) => [['human', 'Human papers', '6 4'], ['paraphrase', 'Human papers, reworded by AI', '2 4']].map(([s, n, dash], i) => { const v = T.benchmarks.find(b => b.literature === lit && b.set === s)[k]; return { name: n, [key]: v, dash, below: i === 1 }; });
function lineDraw() {
  const k = $('lm').value, mod = $('lmod').value, gpt = mod === 'gpt-4o-mini'; $('lmod').closest('.b').dataset.m = mod; $('ll').disabled = !gpt; if (!gpt) $('ll').value = 'ANES';
  const lit = $('ll').value, S = gpt ? T.scores.filter(r => r.literature === lit && r.run === 'main') : MD[mod], use = SH.filter(([s]) => S.some(r => r.human_share === s));
  const series = use.map(([s, n, c]) => ({ name: n, color: `var(${c})`, pts: Array.from({ length: 10 }, (_, i) => [i + 1, mean(S.filter(r => r.generation === i + 1 && (i === 0 || r.human_share === s)).map(r => r[k]))]) })), rf = refs(lit, k, 'y'); if (rf[1].y > rf[0].y) { rf[0].below = true; rf[1].below = false; }
  lineChart($('line'), { series, refs: rf, xl: 'Generation' }); $('lk').replaceChildren(el('span', { textContent: 'Examples shown to the model:' }), ...use.map(([, n, c]) => { const i = el('i'); i.style.background = `var(${c})`; return el('span', {}, i, n); }));
  $('ld').textContent = DEF[k] + ' Lines are averages of three runs.' + (gpt ? '' : ' The Claude models were run on the ANES papers; the lines show the human shares run so far.');
}
const shade = (td, v) => { td.textContent = v === 0 ? '' : v < .01 ? '<1' : Math.round(v * 100); const A = [0, .05, .2, .55, 1], i = v >= .55 ? 3 : v >= .2 ? 2 : v >= .05 ? 1 : 0; td.style.background = `color-mix(in oklab, var(--h${i + 1}) ${((v - A[i]) / (A[i + 1] - A[i]) * 100).toFixed(1)}%, var(--${i ? 'h' + i : 'bg'}))`; td.style.color = v > .45 ? 'var(--on)' : ''; };
function heatTable(tab, note, cols, rows) { // rows: [key, label, one share per column]
  const old = tab._v || {}, now = {}, mv = []; cancelAnimationFrame(tab._af);
  const tb = el('tbody', {}, ...rows.map(([k, label, vs]) => el('tr', {}, el('th', { scope: 'row', textContent: label }), ...vs.map((v, i) => { const td = el('td', i < 2 ? { className: 'hum' } : {}), id = k + '|' + i; now[id] = v; shade(td, v); if (id in old && old[id] !== v) mv.push([td, old[id], v]); return td; }))));
  tab.replaceChildren(el('caption', { className: 'note', textContent: note, style: 'text-align:left;padding-bottom:6px' }), el('thead', {}, el('tr', {}, el('th', { textContent: '' }), ...cols.map(n => el('th', { textContent: n })))), tb); tab._v = now;
  if (mv.length && !still.matches) play(tab, (t, end) => mv.forEach(([td, a, b]) => shade(td, end ? b : a + (b - a) * t)));
}
const FABLE = 'claude-fable-5-2';
/* ---- model menus for the content, topic and lean sections: the Claude data stand in for GPT-4o mini's while a section is drawn ---- */
const SHARE = { hm: 'hs', tm: 'tp-s', bm: 'bs' }, ONLY = [0, .5, 1], runs = (id, d) => id === 'tm' ? Object.keys(d.tp['8'].ai).map(Number) : ONLY;
const SWAP = {
  hm: d => { const o = R.shares; R.shares = o.filter(r => r.kind !== 'ai').concat(d.shares); return () => { R.shares = o; }; },
  tm: (d, on) => { const o = [TP, T.topics], k = SH.splice(0); SH.push(...k.filter(([h]) => on.includes(h))); TP = d.tp; T.topics = o[1].filter(r => r.set !== 'arm7_generational_v1').concat(d.topic_scores); return () => { [TP, T.topics] = o; SH.splice(0, SH.length, ...k); }; },
  bm: d => { const o = R.liberal.sets; R.liberal.sets = d.liberal; return () => { R.liberal.sets = o; }; } };
const PART = { hm: 'shares', tm: 'tp', bm: 'liberal' };
function modelDraw(id, f) {
  for (const o of [...$(id).options]) if (o.value !== 'gpt-4o-mini' && !CL[o.value]?.[PART[id]]) o.remove();
  const m = $(id).closest('.b').dataset.m = $(id).value, gpt = m === 'gpt-4o-mini', s = $(SHARE[id]), on = gpt ? null : runs(id, CL[m]); for (const o of s.options) o.disabled = !gpt && !on.includes(+o.value); if (s.selectedOptions[0]?.disabled) s.value = '0.5';
  if (id === 'hm') { if (!gpt) $('hl').value = 'ANES'; $('hl').disabled = !gpt; }
  if (gpt) return f(); const undo = SWAP[id](CL[m], on); try { f(); } finally { undo(); }
  if (id === 'bm') $('bn').textContent = `Zero is the mean human paper. ${CL[m].liberal[`${$('bg').value}|${+$('bs').value}`].n} scored ideas and ${CL[m].liberal.human.n} human papers (ANES). These scores come from a refit of the lean model that adds the Claude models' ideas, so the human papers sit slightly differently than in the GPT-4o mini view.` + (m === FABLE ? ' In the paper\'s direct comparisons, a first-generation Claude Fable 5.2 idea was judged more liberal than a human paper it drew on 73% of the time.' : '');
}
function heatDraw() { modelDraw('hm', heatDraw0); }
function topicDraw() { modelDraw('tm', topicDraw0); }
function heatDraw0() {
  const f = $('hf').value, lit = $('hl').value; $('hs').disabled = lit === 'IR'; if (lit === 'IR') $('hs').value = '0.5'; const s = +$('hs').value, S = R.shares.filter(r => r.literature === lit), hu = S.find(r => r.kind === 'human'), col = [['Human', hu], ['Reworded', S.find(r => r.kind === 'paraphrase')], ...Array.from({ length: 10 }, (_, i) => [String(i + 1), S.find(r => r.kind === 'ai' && r.human_share === s && r.generation === i + 1)])];
  heatTable($('heat'), 'Columns 1 to 10 are generations. Each text counts once, by its main code.' + (lit === 'IR' ? ' For international relations, only the half-human runs were coded.' : ''), col.map(c => c[0]), Object.keys(hu[f]).map(k => [lit + f + k, nice(k), col.map(([, r]) => r?.[f][k] || 0)]));
}
/* ---- themes of the titles, and the ideas furthest from the human papers; data/title_themes.json ---- */
function titleDraw() {
  const m = $('nm').value, s = $('ns').value; $('nm').closest('.b').dataset.m = m; const A = TT.ai[m][s];
  heatTable($('nt'), 'Percent of titles. Columns 1 to 10 are generations of 900 titles.', ['Human', 'Reworded', ...Array.from({ length: 10 }, (_, i) => String(i + 1))], TT.themes.map((n, i) => ['t' + i, n, [TT.human[i], TT.paraphrase[i], ...A.map(g => g[i])]]));
  $('nf').replaceChildren(el('caption', { className: 'note', textContent: `The five most distant titles among ${$('nm').selectedOptions[0].textContent}’s 900 ideas in generation 10.`, style: 'text-align:left;padding-bottom:6px' }), el('thead', {}, el('tr', {}, el('th', { className: 'n', textContent: 'Distance' }), el('th', { textContent: 'Generated idea' }), el('th', { textContent: 'Nearest human paper' }))),
    el('tbody', {}, ...TT.far[m][s].map(([d, t, h]) => el('tr', {}, el('td', { className: 'n', textContent: d.toFixed(3) }), el('td', { textContent: t }), el('td', { textContent: h })))));
}
/* ---- topic model; shares are in data/topics.json, scores in data/tables.json ---- */
const TDEF = { effective_topics: ['Effective number of topics', 'How evenly the texts in a set are spread over the topics. It is largest when every topic has the same share.'], dispersion: ['Dispersion', 'The average distance between the topic shares of two texts in the same set.'], human_papers_covered: ['Share of human papers covered', 'The share of human papers whose topics lie close to those of at least one idea in the set.'], distance_from_human: ['Distance from the human mean', 'The distance between the average topic shares of a set and those of the human papers.'] };
function topicDraw0() {
  const K = $('tp-k').value, s = $('tp-s').value, m = $('tp-m').value, D = TP[K], S = T.topics.filter(r => r.topics === +K && r.vocabulary === 'balanced');
  heatTable($('tp-heat'), 'Average share of each topic, in percent. Columns 1 to 10 are generations. Topics are named by their four most common words.', ['Human', 'Reworded', ...Array.from({ length: 10 }, (_, i) => String(i + 1))], D.topics.map((t, i) => [K + t, t, [D.human[i], D.paraphrase[i], ...D.ai[s].map(g => g[i])]]));
  const b = x => S.find(r => r.set === x)[m], hu = b('human_benchmark'), pa = b('human_paraphrase'), G = S.filter(r => r.set === 'arm7_generational_v1');
  lineChart($('tp-line'), { xl: 'Generation', series: SH.map(([h, n, c]) => ({ name: n, color: `var(${c})`, pts: G.filter(r => r.human_share === h).map(r => [r.generation, r[m]]) })), refs: [{ name: 'Human papers', y: hu, dash: '6 4', below: pa > hu }, { name: 'Human papers, reworded by AI', y: pa, dash: '2 4', below: pa <= hu }] });
  $('tp-key').replaceChildren(el('span', { textContent: 'Examples shown to the model:' }), ...SH.map(([, n, c]) => { const i = el('i'); i.style.background = `var(${c})`; return el('span', {}, i, n); })); $('tp-d').textContent = TDEF[m][1] + ' Lines are averages over three runs and five random splits of the human papers.';
}
const libDraw = () => modelDraw('bm', () => glide($('lib'), libDraw0));
function libDraw0() {
  const g = $('bg').value, s = +$('bs').value, h = R.liberal.sets.human, a = R.liberal.sets[`${g}|${s}`], E = R.liberal.edges, v = $('lib'); v.replaceChildren(); const W = Math.max(280, v.clientWidth), H = 320, mx = Math.max(...h.share, ...a.share) * 1.08, X = x => 10 + (x + 12) / 24 * (W - 20), Y = y => H - 46 - y / mx * (H - 92); v.setAttribute('viewBox', `0 0 ${W} ${H}`); v.style.height = H + 'px';
  for (const t of [-12, -8, -4, 0, 4, 8, 12]) v.append(sv('line', { x1: X(t), x2: X(t), y1: H - 46, y2: H - 41, stroke: 'var(--mut)' }), sv('text', { x: X(t), y: H - 26, 'text-anchor': 'middle' }, t)); v.append(sv('text', { x: 10, y: H - 5 }, '← more liberal'), sv('text', { x: W - 10, y: H - 5, 'text-anchor': 'end' }, 'less liberal →'));
  for (const [d, c, n, y] of [[h, '--hu', 'Human papers', 14], [a, '--ai', `AI ideas, generation ${g}`, 32]]) { v.append(sv('path', { 'data-k': 'p' + c, d: `M${X(-12)},${Y(0)}` + d.share.map((q, i) => `L${X(E[i])},${Y(q)}L${X(E[i + 1])},${Y(q)}`).join('') + `L${X(12)},${Y(0)}Z`, fill: `var(${c})`, 'fill-opacity': .28, stroke: `var(${c}l, var(${c}))`, 'stroke-width': 1.5 }), sv('line', { 'data-k': 'l' + c, x1: X(d.median), x2: X(d.median), y1: y + 4, y2: Y(0), stroke: `var(${c}l, var(${c}))`, 'stroke-dasharray': '2 3' }), sv('text', { 'data-k': 't' + c, x: X(d.median) + (d === a ? -6 : 6), y, 'text-anchor': d === a ? 'end' : 'start', class: 'k' }, `${n}, median ${d.median.toFixed(1)}`)); }
  $('bn').textContent = `Zero is the mean human paper. ${a.n} scored ideas and ${h.n} human papers (ANES). In the paper's direct comparisons, a first-generation idea was judged more liberal than a human paper it drew on 84% of the time.`;
}
const MOD = { 'gpt-4o-mini': 'GPT-4o mini (main design)', 'gpt-4o': 'GPT-4o', 'gpt-4.1-mini': 'GPT-4.1 mini', 'gpt-4.1': 'GPT-4.1', 'gpt-5-mini': 'GPT-5 mini', 'gpt-5': 'GPT-5', 'gpt-5.4-mini': 'GPT-5.4 mini', 'gpt-5.4': 'GPT-5.4', 'claude-haiku-4.5': 'Claude Haiku 4.5', 'gemini-3.5-flash-lite': 'Gemini 3.5 Flash-Lite', 'mistral-small': 'Mistral Small', 'qwen-flash': 'Qwen Flash', 'llama-3.3-70b': 'Llama 3.3 70B', 'claude-opus-5-5': 'Claude Opus 5.5', 'claude-fable-5-2': 'Claude Fable 5.2' };
const G = {
  models: ['Model', r => r.startsWith('static_') ? MOD[r.slice(7)] : { community_openai: 'Mix of eight OpenAI models', community_multi: 'Mix of six providers' }[r]],
  personas: ['Persona', r => r === 'personafix_ensemble' ? 'Mix of 16 subfield personas' : r.startsWith('personafix_') ? nice(r.slice(11)) : { persona: 'Random persona for each idea', 'static_gpt-4o-mini': 'No persona (main design)' }[r]],
  prompts: ['Prompt or discussion', r => ({ 'static_gpt-4o-mini': 'Main prompt', creative_a: 'Be creative and original', creative_b: 'Avoid obvious extensions', creative_c: 'Connect least related papers', creative_d2: 'Pick least usual of five', brainstorm: 'Two colleagues discuss', brainstorm_critic: 'Proposer and critic', brainstorm_critic_strict: 'Proposer and strict critic' })[r]],
  size: ['Number of human papers shown', r => ({ ctxsize_0: 'None', ctxanes_0: 'None, ANES named', 'static_gpt-4.1-mini': '20 papers' })[r] || (/^ctxsize_/.test(r) ? r.slice(8) + (r === 'ctxsize_1' ? ' paper' : ' papers') : null)],
  text: ['Abstracts or full papers', r => ({ fulltext_abstract: 'Titles and abstracts', fulltext_full: 'Full papers', fulltext_body: 'Papers without abstracts' })[r]] };
function dotDraw() {
  const k = $('dm').value, g = $('dg').value, f = G[g][1], by = {}; for (const r of T.scores) if (r.literature === 'ANES' && r.generation === 1 && f(r.run)) (by[f(r.run)] ||= []).push(r[k]);
  const rows = Object.entries(by).map(([name, v]) => ({ name, v: mean(v), lo: Math.min(...v), hi: Math.max(...v), color: `var(--${/main/i.test(name) ? 'ai' : /^Mix of|^Random persona/.test(name) ? 'mix' : { 'Claude Fable 5.2': 'fab', 'Claude Opus 5.5': 'opu' }[name] || 'one'})` })), num = n => n === 'None' ? -2 : n[0] === 'N' ? -1 : parseInt(n); rows.sort(g === 'size' ? (a, b) => num(a.name) - num(b.name) : (a, b) => b.v - a.v);
  rowChart($('dots'), { rows, refs: refs('ANES', k, 'x') });
}

/* ---- idea-level data, loaded when first needed ---- */
const MB = 41.8; let ideasP; const getIdeas = say => ideasP ||= (async () => { let a = 0, b = 0; const s = () => say?.(`Loading the ideas: ${((a + b) / 1e6).toFixed(1)} of about ${MB} MB`); s(); const [i, t] = await Promise.all([load('data/ideas.json', n => { a = n; s(); }), load('data/titles.json', n => { b = n; s(); })]); return { n: i.n, cols: i.cols, titles: t }; })().catch(e => { ideasP = null; throw e; });
const runName = r => ({ human: 'Human papers', paraphrase: 'Human papers, reworded by AI', main: 'GPT-4o mini, main design', 'static_claude-fable-5-2': 'Claude Fable 5.2, ten generations', 'static_claude-opus-5-5': 'Claude Opus 5.5, ten generations', accumulating: 'Earlier generations stay available', same_context_repeat: 'Same 20 papers, repeated', community_openai: 'Mix of eight OpenAI models', community_multi: 'Mix of six providers', persona: 'Random persona for each idea', brainstorm: 'Two colleagues discuss', brainstorm_critic: 'Proposer and critic', brainstorm_critic_strict: 'Proposer and strict critic', ctxanes_0: 'No papers shown, ANES named', ctxfree_160: '160 papers, separate draws' })[r] || (r.startsWith('static_') ? 'Model: ' + MOD[r.slice(7)].replace(' (main design)', '') : r.startsWith('personafix_') ? 'Persona: ' + nice(r.slice(11)) : r.startsWith('ctxsize_') ? 'Papers shown: ' + r.slice(8) : nice(r));
let DB, hits = [], off = 0;
async function openExplore() {
  if (DB) return; try { DB = await getIdeas(t => $('xs').textContent = t); } catch (e) { $('xs').textContent = 'The ideas did not load. Reopen this tab to try again.'; return; }
  const C = DB.cols, sel = (id, lab, o) => { const s = el('select', { id, onchange: filt }); opts(s, o); return el('label', {}, lab, s); }, any = [['', 'Any']];
  $('xf').replaceChildren(sel('f-lit', 'Literature', C.literature.d.map(x => [x, x])), sel('f-run', 'Run', any.concat(C.run.d.map(x => [x, runName(x)]))), sel('f-share', 'Human share of examples', any.concat([1, .75, .5, .25, 0].map(x => [x, x * 100 + '%']))), sel('f-gen', 'Generation', any.concat(Array.from({ length: 10 }, (_, i) => [i + 1, i + 1]))), el('button', { id: 'xp', className: 'btn', type: 'button' }), sel('f-out', 'Outcome', any.concat([...C.outcome.d].sort().map(x => [x, nice(x)]))), sel('f-exp', 'Explanation', any.concat([...C.explanation.d].sort().map(x => [x, nice(x)]))), sel('f-des', 'Research design', any.concat([...C.design.d].sort().map(x => [x, nice(x)]))), el('label', {}, 'Words in the title', el('input', { id: 'f-txt', type: 'search', oninput: () => { clearTimeout(filt.t); filt.t = setTimeout(filt, 250); } })), sel('f-by', 'Compare by', [['outcome', 'Outcome'], ['explanation', 'Explanation'], ['design', 'Research design'], ['data_source', 'Data source'], ['unit_of_analysis', 'Unit of analysis']]));
  $('f-run').value = 'main'; $('f-gen').value = '10'; $('f-share').value = '0.5'; $('xs').textContent = ''; $('xb').hidden = false; $('f-lit').onchange = $('f-run').onchange = relax; $('f-gen').addEventListener('change', player($('xp'), () => filt.gens, g => { $('f-gen').value = g; filt(); }, () => !$('explore').hidden)); filt();
}
// A new literature or run can clash with the other filters. Loosen as few of them as needed to show some titles.
function relax() {
  const put = (id, v) => { const m = $(id); if (![...m.options].some(o => o.value === v)) m.append(el('option', { value: v, textContent: v })); m.value = v; }, IDS = ['f-gen', 'f-share', 'f-des', 'f-exp', 'f-out'];
  filt(); if (hits.length) return; const g = runGens(), was = IDS.map(i => $(i).value), clear = i => put(i, i === 'f-gen' && g.length === 1 ? String(g[0]) : ''), all = () => { filt(); return hits.length; };
  for (let j = 0; j < IDS.length; j++) { clear(IDS[j]); if (all()) return; put(IDS[j], was[j]); }
  for (const i of IDS) { clear(i); if (all()) return; }
  IDS.forEach((i, j) => put(i, was[j])); filt();   // the words in the title are what rule everything out
}
function filt() {
  { const r = $('f-run').value; $('xb').dataset.m = ['static_claude-fable-5-2', 'static_claude-opus-5-5'].includes(r) ? r.slice(7) : r.startsWith('community_') ? 'mix' : /^(human|paraphrase)$/.test(r) ? 'human' : !r || /^(static_|ctx|fulltext)/.test(r) ? 'other' : 'gpt-4o-mini'; }
  const C = DB.cols, P = [], code = (id, k) => { const v = $(id).value; if (v !== '') { const i = C[k].d.indexOf(v), a = C[k].v; P.push([k, x => a[x] === i]); } }, nums = (id, k) => { const v = $(id).value; if (v !== '') { const a = C[k].v; P.push([k, x => a[x] === +v]); } };
  const one = $('f-gen').value === '1'; $('f-share').disabled = one;   // generation 1 is the same for every human share
  code('f-lit', 'literature'); const litOnly = P[0][1]; code('f-run', 'run'); nums('f-gen', 'generation'); { const v = $('f-share').value, a = C.human_share.v, g = C.generation.v; if (v !== '') P.push(['human_share', x => a[x] === +v || g[x] === 1]); } code('f-out', 'outcome'); code('f-exp', 'explanation'); code('f-des', 'design'); const w = $('f-txt').value.trim().toLowerCase(); if (w) P.push(['title', x => DB.titles[x].toLowerCase().includes(w)]);
  // Each menu counts the titles that match all the other filters, and leaves out options that have none. The run menu depends on the literature only.
  const MENU = { generation: 'f-gen', human_share: 'f-share', outcome: 'f-out', explanation: 'f-exp', design: 'f-des' }, F = Object.keys(MENU), cnt = Object.fromEntries(F.map(k => [k, {}])), runs = new Set();
  hits = []; const hu = [], H = C.kind.d.indexOf('human'), g1 = C.generation.v; for (let i = 0; i < DB.n; i++) { if (litOnly(i)) { runs.add(C.run.v[i]); if (C.kind.v[i] === H) hu.push(i); } let miss = '', out = false; for (const [k0, f] of P) if (!f(i)) { const k = k0 === 'human_share' && g1[i] === 1 ? 'generation' : k0; if ((miss && miss !== k) || !MENU[k]) { out = true; break; } miss = k; } if (out) continue; if (!miss) hits.push(i); for (const k of F) if (!miss || miss === k) { const c = C[k].v[i]; if (c != null && c !== -1) cnt[k][c] = (cnt[k][c] || 0) + 1; } }
  const fill = (id, a) => { const m = $(id), v = m.value; opts(m, a); m.value = v; };
  for (const k of ['outcome', 'explanation', 'design']) { const v = $(MENU[k]).value; fill(MENU[k], [['', 'Any'], ...C[k].d.map((x, i) => [x, nice(x), cnt[k][i] || 0]).filter(([x, , n]) => n || x === v).sort((a, b) => a[1].localeCompare(b[1])).map(([x, t, n]) => [x, `${t} (${n.toLocaleString()})`])]); }
  const vals = (k, id) => [...new Set([...Object.keys(cnt[k]), $(id).value].filter(x => x !== ''))].map(Number).sort((a, b) => a - b);
  filt.gens = Object.keys(cnt.generation).map(Number).sort((a, b) => a - b); fill('f-gen', [['', 'Any'], ...vals('generation', 'f-gen').map(x => [x, x])]); if (!one) fill('f-share', [['', 'Any'], ...vals('human_share', 'f-share').reverse().map(x => [x, x * 100 + '%'])]);
  fill('f-run', [['', 'Any'], ...C.run.d.map((x, i) => [x, runName(x), i]).filter(([, , i]) => runs.has(i)).map(([x, t]) => [x, t])]); $('xp').disabled = filt.gens.length < 2;
  $('xc').textContent = `${hits.length.toLocaleString()} ${hits.length === 1 ? 'title' : 'titles'} selected`; const by = $('f-by').value, A = C[by], sh = a => { const o = {}; let n = 0; for (const i of a) if (A.v[i] >= 0) { n++; o[A.v[i]] = (o[A.v[i]] || 0) + 1; } return [o, n]; }, [so, sn] = sh(hits), [ho, hn] = sh(hu);
  const ks = [...new Set([...Object.keys(so), ...Object.keys(ho)])].sort((a, b) => (so[b] || 0) / (sn || 1) - (so[a] || 0) / (sn || 1) || (ho[b] || 0) - (ho[a] || 0)).slice(0, 14), pc = (o, n, k) => n ? (o[k] || 0) / n * 100 : 0, m = Math.max(1, ...ks.flatMap(k => [pc(so, sn, k), pc(ho, hn, k)]));
  $('xbars').replaceChildren(...(sn ? ks.map(k => { const a = pc(so, sn, k), h = pc(ho, hn, k), b1 = el('b'), b2 = el('b', { className: 'h' }); b1.style.width = a / m * 100 + '%'; b2.style.width = h / m * 100 + '%'; return el('div', { className: 'bar' }, el('span', { textContent: nice(A.d[k]) }), el('span', {}, b1, b2), el('span', { className: 'mut', textContent: `${a.toFixed(a < 1 && a ? 1 : 0)}% / ${h.toFixed(h < 1 && h ? 1 : 0)}%` })); }) : [el('p', { textContent: hits.length ? 'These ideas were not given category codes.' : 'No titles match. Remove a filter to see more.' })])); off = 0; more();
  if (!still.matches) { const last = filt.bars || {}, box = $('xbars'), now = {}, opt = { duration: MS, easing: 'cubic-bezier(.65,0,.35,1)' }; for (const r of box.querySelectorAll('.bar')) { const k = by + r.firstChild.textContent, bs = [...r.querySelectorAll('b')], at = { y: r.offsetTop, w: bs.map(b => b.style.width) }, o = last[k]; now[k] = at; if (o) r.animate([{ transform: `translateY(${o.y - at.y}px)` }, { transform: 'none' }], opt); bs.forEach((b, i) => b.animate([{ width: o ? o.w[i] : '0%' }, { width: at.w[i] }], opt)); } filt.bars = now; }
}
function more() { const C = DB.cols, n = hits.length, pick = []; const step = Math.max(1, Math.floor(n / 25)); for (let k = 0; k < Math.min(25, n); k++) pick.push(hits[(k * step + off) % n]); off++; $('xt').replaceChildren(...pick.map(i => { const y = C.year.v[i], g = C.generation.v[i]; return el('li', {}, DB.titles[i], el('small', { textContent: y ? ` (${y})` : g ? ` (generation ${g})` : '' })); })); $('xm').hidden = n <= 25; }

/* ---- pop-up boxes on methods and measures; text is in methods.js ---- */
const M = window.METHODS, dlg = $('how'); let codebook;
async function codes(box, f0, l0) { // category definitions, for one field and literature at a time
  const F = { outcome: 'Outcome', explanation: 'Explanation', design: 'Research design', data_source: 'Data source', unit_of_analysis: 'Unit of analysis' }, f = el('select'), l = el('select'), out = el('dl'); opts(f, Object.entries(F)); opts(l, [['ANES', 'ANES'], ['IR', 'IR']]); f.value = F[f0] ? f0 : 'outcome'; l.value = l0 === 'IR' ? 'IR' : 'ANES';
  box.append(el('h3', { textContent: 'Category definitions' }), el('div', { className: 'c' }, el('label', {}, 'Field', f), el('label', {}, 'Literature', l)), out);
  try { codebook ||= await load('data/codebook.json'); } catch (e) { out.replaceWith(el('p', { className: 'note', textContent: 'The definitions did not load. Close this box and open it again.' })); return; }
  (f.onchange = l.onchange = () => out.replaceChildren(...Object.entries(codebook[l.value][f.value]).flatMap(([k, v]) => [el('dt', { textContent: nice(k) }), el('dd', { textContent: v })])))();
}
function how(k) {
  const m = M[k], b = $('hb'); $('ht').textContent = m.t; $('ho').value = k; b.replaceChildren(); const ex = !$('explore').hidden;
  for (const p of m.b) if (typeof p === 'string') b.append(el('p', { textContent: p })); else if (p.f) b.append(el('p', { className: 'f', textContent: p.f })); else if (p.pre) b.append(el('pre', { textContent: p.pre })); else if (p.dl) b.append(el('dl', {}, ...p.dl.flatMap(([t, d]) => [el('dt', { textContent: t }), el('dd', { textContent: d })]))); else if (p.codes) { const c = el('div'); b.append(c); codes(c, ex ? $('f-by')?.value : $('hf').value, ex ? $('f-lit')?.value : $('hl').value); }
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $('ht').focus({ preventScroll: true });
}
opts($('ho'), Object.entries(M).map(([k, m]) => [k, m.t])); $('ho').onchange = () => how($('ho').value); $('hx').onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
document.querySelectorAll('[data-how]').forEach(b => b.onclick = () => { const k = b.dataset.how; how(k[0] === '@' ? $(k.slice(1)).value : k); });

/* ---- start ---- */
const tabs = ['results', 'liberal', 'explore'], show = (k, f) => { tabs.forEach(t => { const b = $('t-' + t), on = t === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(b.getAttribute('aria-controls')).hidden = !on; }); if (f) $('t-' + k).focus(); if (k === 'explore') openExplore(); if (k === 'liberal') window.openPairs(); redraw(); };
const redraw = () => { if (!$('results').hidden && T && R) [mapDraw, lineDraw, heatDraw, titleDraw, topicDraw, libDraw, dotDraw].forEach(f => f()); };
tabs.forEach((t, i) => { const b = $('t-' + t); b.onclick = () => { history.replaceState(null, '', '#' + t); show(t); }; b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) show(tabs[(i + d + tabs.length) % tabs.length], true); }; });
$('xm').onclick = more; $('golib').onclick = () => { history.replaceState(null, '', '#liberal'); show('liberal', true); $('t-liberal').scrollIntoView({ block: 'start' }); };
opts($('lm'), Object.entries(MET)); opts($('tp-m'), Object.entries(TDEF).map(([k, v]) => [k, v[0]])); opts($('dm'), Object.entries(MET)); opts($('dg'), Object.entries(G).map(([k, v]) => [k, v[0]])); opts($('bg'), Array.from({ length: 10 }, (_, i) => [i + 1, i + 1]));
{ const on = () => !$('results').hidden && !!R && !!T, all = () => GENS.map(Number); stopMap = player($('mp'), all, g => { gen = GENS[g - 1]; mapDraw(); }, on); $('bg').addEventListener('change', player($('bp'), all, g => { $('bg').value = g; libDraw(); }, on)); }
for (const [ids, f] of [[['mm', 'ms'], mapDraw], [['nm', 'ns'], titleDraw], [['lm', 'll', 'lmod'], lineDraw], [['hm', 'hf', 'hs', 'hl'], heatDraw], [['tm', 'tp-k', 'tp-s', 'tp-m'], topicDraw], [['bm', 'bs', 'bg'], libDraw], [['dg', 'dm'], dotDraw]]) ids.forEach(i => $(i).onchange = f);
(async () => { try { let more; [TT, TJ, R, T, TP, more, MD, CL] = await Promise.all([load('data/title_themes.json'), load('data/trajectories.json'), load('data/results.json'), load('data/tables.json'), load('data/topics.json'), load('data/map_more.json'), load('data/models.json'), load('data/claude.json')]); Object.assign(R.map, more); } catch (e) { $('results').prepend(el('p', { role: 'alert', textContent: 'The results did not load. Please reload the page.' })); return; }
  const from = () => { const h = location.hash.slice(1); show(tabs.includes(h) ? h : 'results'); }; addEventListener('hashchange', from); from();
  { let used = still.matches; const auto = () => { if (used || document.hidden || $('results').hidden) return; used = true; $('mp').click(); }; for (const i of ['mg', 'mp', 'ms', 'mm']) for (const k of ['pointerdown', 'keydown']) $(i).addEventListener(k, () => { used = true; }); document.addEventListener('visibilitychange', auto); $('t-results').addEventListener('click', () => setTimeout(auto)); auto(); }
  let w = innerWidth, t; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; clearTimeout(t); t = setTimeout(redraw, 120); } }); new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw); })();
}
