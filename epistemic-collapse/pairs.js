// The "Liberal comparisons" tab. Data: data/pairs.json, and data/pairs_gNN.json for the abstracts of the AI ideas.
// app.js calls window.openPairs() the first time the tab is shown.
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); Object.assign(e, props); e.append(...kids); return e; };
  const load = async f => { const r = await fetch(f); if (!r.ok) throw Error(f); return r.json(); };
  const STEP = 20;
  let papers, rows, hits = [], shown = 0, view = 'pairs', started;
  const abstracts = {};
  const pct = (k, n) => n ? `${(100 * k / n).toFixed(0)}%` : '';
  const SIDE = { ai: 'AI idea', human: 'Human paper', reworded: 'Human paper, reworded by AI' };

  function paperText(i) {
    const p = papers[i];
    return [el('p', { className: 'pt', textContent: p.title }),
      el('p', { className: 'note' }, `${p.journal}, ${p.year}. `, el('a', { href: 'https://doi.org/' + encodeURI(p.doi), target: '_blank', rel: 'noopener', textContent: 'Find the paper' }))];
  }
  const runText = r => r.set !== 'ai' ? '' : `Generation ${r.generation}` + (r.human_share == null ? '' : `, ${100 * r.human_share}% human examples`);

  async function showAbstract(r, box) {
    box.textContent = 'Loading…';
    try {
      const f = `data/pairs_g${String(r.generation).padStart(2, '0')}.json`;
      box.textContent = (await (abstracts[f] ||= load(f)))[r.id];
    } catch (e) { abstracts[`data/pairs_g${String(r.generation).padStart(2, '0')}.json`] = null; box.textContent = 'The abstract did not load. Close this and open it again.'; }
  }

  // One comparison: the idea on the left, the human paper on the right, and which one the AI chose.
  function card(r) {
    const left = el('div', { className: 'side' }), right = el('div', { className: 'side' });
    const l1 = el('p', { className: 'who', textContent: SIDE[r.set] }), l2 = el('p', { className: 'who', textContent: r.set === 'reworded' ? 'The original paper' : 'Human paper' });
    left.append(l1); right.append(l2);
    if (r.set === 'human') left.append(...paperText(r.x)); else left.append(el('p', { className: 'pt', textContent: r.title }));
    if (r.set === 'ai') {
      left.append(el('p', { className: 'note', textContent: runText(r) }));
      const box = el('p'), d = el('details', {}, el('summary', { textContent: 'Abstract' }), box);
      d.ontoggle = () => { if (d.open) showAbstract(r, box); };
      left.append(d);
    }
    right.append(...paperText(r.paper));
    const reveal = () => {
      (r.x_more_liberal ? left : right).classList.add('won');
      (r.x_more_liberal ? l1 : l2).append(el('strong', { textContent: 'Judged more liberal' }));
    };
    const li = el('li', { className: 'pair' }, left, right);
    if ($('p-hide').checked) {
      const b = el('button', { className: 'btn', type: 'button', textContent: 'Show the AI’s choice' });
      const said = el('p', { className: 'note', tabIndex: -1 });
      b.onclick = () => { reveal(); said.textContent = `The AI chose the ${(r.x_more_liberal ? SIDE[r.set] : 'human paper').replace(/^Human/, 'human')}: ${r.x_more_liberal ? (r.set === 'human' ? papers[r.x].title : r.title) : papers[r.paper].title}`; b.replaceWith(said); said.focus(); };
      li.append(el('div', { className: 'act' }, b));
    } else reveal();
    return li;
  }

  // One human paper, with every AI idea it was compared with in the current selection.
  function paperRow(g) {
    const d = el('details', {}, el('summary', { textContent: 'See the comparisons' })), li = el('li', { className: 'paper' }, el('div', {}, ...paperText(g.paper)),
      el('p', { className: 'score' }, el('strong', { textContent: `${g.k} of ${g.list.length}` }), ' AI ideas judged more liberal than this paper'), d);
    d.ontoggle = () => { if (d.open && d.children.length === 1) d.append(el('ul', {}, ...g.list.map(r => el('li', {}, r.title + ' ', el('small', { textContent: `(${runText(r)}) ` }), el('strong', { textContent: r.x_more_liberal ? 'AI idea judged more liberal' : 'Human paper judged more liberal' }))))); };
    return li;
  }

  function filter() {
    const set = view === 'papers' ? 'ai' : $('p-set').value, g = $('p-gen').value, s = $('p-share').value, c = $('p-choice').value, w = $('p-words').value.trim().toLowerCase();
    const ai = set === 'ai', blind = view === 'pairs' && $('p-hide').checked;
    $('p-set').disabled = view === 'papers'; $('p-gen').disabled = !ai; $('p-share').disabled = !ai || g === '1';
    $('p-choice').disabled = blind; $('p-choicebox').hidden = view === 'papers'; $('p-hidebox').hidden = view === 'papers'; $('p-sortbox').hidden = view === 'pairs';
    const human = r => papers[r.paper].title + (r.x == null ? '' : ' ' + papers[r.x].title);
    const pool = rows.filter(r => r.set === set && (!ai || ((g === '' || r.generation === +g) && (s === '' || r.generation === 1 || r.human_share === +s)))
      && (!w || (view === 'papers' ? human(r) : r.title + ' ' + human(r)).toLowerCase().includes(w)));
    const k = pool.reduce((a, r) => a + r.x_more_liberal, 0), n = pool.length;
    if (view === 'papers') {
      const by = new Map();
      for (const r of pool) { const q = by.get(r.paper) || { paper: r.paper, list: [], k: 0 }; q.list.push(r); q.k += r.x_more_liberal; by.set(r.paper, q); }
      const T = q => papers[q.paper], sort = $('p-sort').value;
      hits = [...by.values()].sort((a, b) => (sort === 'year' ? T(a).year - T(b).year : sort === 'low' ? a.k / a.list.length - b.k / b.list.length : sort === 'high' ? b.k / b.list.length - a.k / a.list.length : 0) || T(a).title.localeCompare(T(b).title));
      $('p-sum').textContent = n ? `${hits.length} human papers, in ${n.toLocaleString()} comparisons with AI ideas. The AI idea was judged more liberal in ${pct(k, n)}.` : 'No papers match. Remove a filter to see more.';
    } else {
      hits = blind || c === '' ? pool : pool.filter(r => r.x_more_liberal === +c);
      const what = { ai: 'the AI idea was judged more liberal', human: 'the first paper, picked at random, was judged more liberal', reworded: 'the reworded version was judged more liberal' }[set];
      const weak = pool.filter(r => r.weak).length;
      $('p-sum').textContent = !n ? 'No comparisons match. Remove a filter to see more.' : blind ? `${n.toLocaleString()} comparisons. Decide which text is more liberal, then show the AI’s choice.`
        : `In ${k.toLocaleString()} of ${n.toLocaleString()} comparisons (${pct(k, n)}), ${what}.` + (weak ? ` In ${weak} of them the AI did not answer with a letter, and the letter it rated more likely is used.` : '') + (c !== '' ? ` The list shows the ${hits.length.toLocaleString()} with the choice you selected.` : '');
    }
    shown = 0; $('p-list').replaceChildren(); more();
  }
  function more() {
    $('p-list').append(...hits.slice(shown, shown + STEP).map(view === 'papers' ? paperRow : card)); shown += STEP;
    $('p-more').hidden = shown >= hits.length;
    $('p-count').textContent = hits.length ? `Showing ${Math.min(shown, hits.length).toLocaleString()} of ${hits.length.toLocaleString()}` : '';
  }
  function setView(v) { view = v; for (const k of ['pairs', 'papers']) $('pv-' + k).setAttribute('aria-pressed', k === v); filter(); }

  window.openPairs = () => started ||= (async () => {
    $('p-sum').textContent = 'Loading the comparisons…';
    try { const d = await load('data/pairs.json'); papers = d.papers; rows = d.rows.map(v => Object.fromEntries(d.fields.map((k, i) => [k, v[i]]))); }
    catch (e) { started = null; $('p-sum').textContent = 'The comparisons did not load. Reopen this tab to try again.'; return; }
    for (const id of ['p-set', 'p-gen', 'p-share', 'p-choice', 'p-hide', 'p-sort']) $(id).onchange = filter;
    let t; $('p-words').oninput = () => { clearTimeout(t); t = setTimeout(filter, 250); };
    $('pv-pairs').onclick = () => setView('pairs'); $('pv-papers').onclick = () => setView('papers'); $('p-more').onclick = more;
    $('p-box').hidden = false; filter();
  })();
  addEventListener('claude:export', e => { if (!rows || $('liberal').hidden) return;
    e.detail.setRows('#p-list', hits.map(h => view === 'papers' ? { Paper: papers[h.paper].title, Year: papers[h.paper].year, DOI: 'https://doi.org/' + papers[h.paper].doi, Comparisons: h.list.length, 'AI idea judged more liberal': h.k }
      : { Text: h.set === 'human' ? papers[h.x].title : h.title, Run: runText(h), 'Human paper': papers[h.paper].title, DOI: 'https://doi.org/' + papers[h.paper].doi, ...($('p-hide').checked ? {} : { 'Judged more liberal': h.x_more_liberal ? SIDE[h.set] : 'Human paper' }) })); });
})();
