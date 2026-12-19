// Draws the comparison page from kit/round.js. Text from round.js is the round's own writing (no
// outside data), but it still goes in through textContent except where a field is marked as HTML.
{
  const R = window.ROUND;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const html = (tag, cls, markup) => { const e = el(tag, cls); e.innerHTML = markup; return e; };   // round.js prose only

  let state = '07-library', theme = 'dark', view = 'both';
  try { const s = JSON.parse(localStorage.getItem('mmp-round1') || '{}'); state = s.state || state; theme = s.theme || theme; view = s.view || view; } catch (_) { /* private mode */ }
  if (location.hash && R.states.some(s => '#' + s.id === location.hash)) state = location.hash.slice(1);
  const save = () => { try { localStorage.setItem('mmp-round1', JSON.stringify({ state, theme, view })); } catch (_) { /* fine */ } };

  // Screen picker.
  const sel = $('state');
  for (const s of R.states) { const o = el('option', null, s.label); o.value = s.id; sel.append(o); }
  sel.value = state;
  sel.addEventListener('change', () => { state = sel.value; history.replaceState(null, '', '#' + state); save(); point(); });
  for (const b of document.querySelectorAll('[data-t]')) b.addEventListener('click', () => { theme = b.dataset.t; save(); point(); });
  for (const b of document.querySelectorAll('[data-v]')) b.addEventListener('click', () => { view = b.dataset.v; save(); point(); });

  // Summary.
  $('summary').append(html('div', 'callout', R.summary));

  // One block per option: frames + facts.
  const frames = [];
  const opts = $('options');
  opts.append(html('h2', null, 'The options'));
  for (const o of R.options) {
    const box = el('article', 'opt');
    const head = el('div', 'opt-head');
    const h = el('h3', null, o.name);
    if (o.pick) h.append(el('span', 'pick', 'My pick'));
    head.append(h, el('p', null, o.idea));
    box.append(head);
    const left = el('div');
    const row = el('div', 'frames');
    for (const dev of ['desk', 'phone']) {
      const [w, hgt, scale] = dev === 'desk' ? [1280, 800, 0.5] : [390, 844, 0.6];
      const wrapf = el('div');
      const f = el('div', 'frame');
      f.style.width = Math.round(w * scale) + 'px'; f.style.height = Math.round(hgt * scale) + 'px';
      const ifr = el('iframe');
      ifr.width = w; ifr.height = hgt; ifr.style.transform = `scale(${scale})`;
      ifr.title = `${o.name}, ${dev === 'desk' ? 'desktop 1280x800' : 'phone 390x844'}`;
      ifr.loading = 'lazy';
      f.append(ifr);
      const cap = el('div', 'frame-cap');
      const open = el('a', 'open', 'Open full size');
      open.target = '_blank'; open.rel = 'noopener';
      cap.append(el('span', null, dev === 'desk' ? '1280 × 800 · ' : '390 × 844 · '), open);
      wrapf.append(f, cap);
      row.append(wrapf);
      frames.push({ o, dev, ifr, open, wrapf });
    }
    left.append(row);
    if (o.moves?.length) {
      const mv = el('div', 'moves');
      mv.append(el('h3', null, 'Moves'));
      o.moves.forEach((m, i) => mv.append(html('p', 'move', `<strong>${i + 1}. ${m.what}</strong>: ${m.from} → ${m.to}. ${m.why}`)));
      left.append(mv);
    }
    box.append(left);
    const dl = el('dl', 'facts');
    for (const [k, v] of o.facts) { dl.append(el('dt', null, k)); dl.append(html('dd', null, v)); }
    box.append(dl);
    opts.append(box);
  }

  function point() {
    document.documentElement.dataset.theme = theme;
    for (const b of document.querySelectorAll('[data-t]')) b.setAttribute('aria-pressed', String(b.dataset.t === theme));
    for (const b of document.querySelectorAll('[data-v]')) b.setAttribute('aria-pressed', String(b.dataset.v === view));
    sel.value = state;
    for (const f of frames) {
      const q = new URLSearchParams({ t: theme });
      if (f.o.dir) q.set('d', f.o.dir);
      const url = `snap/${state}.html?${q}`;
      if (f.ifr.getAttribute('src') !== url) f.ifr.src = url;
      f.open.href = url;
      f.wrapf.hidden = !(view === 'both' || view === f.dev);
    }
  }
  // A click inside a frame moves that frame; the picker follows the last one moved.
  addEventListener('message', e => { if (e.data?.mmpState && R.states.some(s => s.id === e.data.mmpState)) { sel.value = e.data.mmpState; } });
  point();

  // The audit.
  const au = $('audit');
  au.append(el('h2', null, 'The audit: what today gets wrong, measured'));
  au.append(html('p', null, R.auditIntro));
  const ol = el('ol', 'findings');
  for (const f of R.findings) {
    const li = el('li');
    const d = el('div');
    const t = el('div');
    t.append(html('h3', null, f.title), html('p', null, f.body), html('p', 'where', f.where));
    d.append(t);
    if (f.img) { const im = el('img'); im.src = f.img; im.alt = f.alt || ''; im.loading = 'lazy'; d.append(im); }
    li.append(d);
    ol.append(li);
  }
  au.append(ol);
  au.append(html('div', 'callout', R.sharedFixes), html('div', 'callout', R.keptByAll));

  // The record.
  const rec = $('record');
  rec.append(el('h2', null, 'How this round was made'));
  rec.append(html('div', null, R.record));
}
