// The audit's shared fixes that need markup, applied to the snapshot as the product would render
// them. In the product these are a few lines where the rows are built, not a script afterwards.
{
  // F2. The track list scrolls but could not be reached from the keyboard (axe: scrollable-region-
  // focusable, serious): it becomes a focusable, named region.
  document.querySelectorAll('.track-list').forEach(el => {
    el.tabIndex = 0;
    el.setAttribute('role', 'region');
    const name = el.closest('.pl-row')?.querySelector('.pl-name')?.textContent || 'Playlist';
    el.setAttribute('aria-label', 'Tracks in ' + name);
  });
  // F7. Each History cell carries its column's name, for the phone layout.
  document.querySelectorAll('.table').forEach(t => {
    const heads = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
    t.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((td, i) => { if (heads[i]) td.dataset.l = heads[i]; }));
  });
}
