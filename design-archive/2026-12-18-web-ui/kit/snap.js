// Runs inside every snapshot page (snap/<state>.html). Reads ?d=<direction>&t=<dark|light>:
// sets the theme, lays the direction's stylesheet over the real
// markup, reopens a saved dialog as a modal, and turns clicks on tabs, expanders and playlist
// links into hops between the saved states, keeping ?d and ?t. Nothing else does anything:
// it is a picture of the product you can click through, not the product.
{
  const q = new URLSearchParams(location.search);
  const dir = (q.get('d') || '').replace(/[^\w-]/g, '');
  const theme = q.get('t') === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', theme);

  if (dir) {
    // Every direction carries the round's shared fixes (the audit's "All directions fix it the
    // same way"); the original does not.
    document.getElementById('shared-css').disabled = false;
    document.getElementById('dir-css').href = '../dirs/' + dir + '.css';
    const s = document.createElement('script');
    s.src = '../kit/shared.js';
    document.body.append(s);
  }

  const dlg = document.querySelector('dialog[open]');
  if (dlg) { dlg.removeAttribute('open'); dlg.showModal(); }

  const hop = state => {
    const p = new URLSearchParams();
    if (dir) p.set('d', dir);
    p.set('t', theme);
    location.href = state + '.html?' + p;
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-go]');
    if (el) { e.preventDefault(); hop(el.getAttribute('data-go')); return; }
    // details/summary open and close natively; every other control is inert in a picture.
    if (e.target.closest('summary')) return;
    if (e.target.closest('a, button, input[type="checkbox"], input[type="radio"]')) e.preventDefault();
  });
  document.addEventListener('submit', e => e.preventDefault());
  // The comparison page shows which state a frame is on.
  try { parent.postMessage({ mmpState: location.pathname.split('/').pop().replace('.html', '') }, '*'); } catch (_) { /* no parent */ }
}
