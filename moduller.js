// One "Modüller" group at the top of every panel page's side menu (decision 444): one place to reach every screen.
// Loaded by tahsilat.html, portfoy.html (Portföy + Satış) and tasima.html (Numara Taşıma). To add a module, add a row to MOD.
// Inside the shell (index.html, one frame per module) a click asks the shell to switch frames; opened alone, links navigate.
(() => {
  const ic = (d) => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const sayfa = /portfoy\.html$/.test(location.pathname) ? 'portfoy' : /tasima\.html$/.test(location.pathname) ? 'tasima' : 'tahsilat';
  const MOD = [
    { ad: 'Portföy', k: 'portfoy', sayfa: 'portfoy', href: 'portfoy.html', i: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.7.800 2.7 2.5 3 5.2"/>' },
    { ad: 'Satış', k: 'satis', sayfa: 'portfoy', href: 'portfoy.html#v=satis-ozet', v: 'satis-ozet', i: '<path d="M4 19V5M4 19h16"/><path d="M8 15l3.5-4 3 2.5L19 8"/>' },
    { ad: 'Tahsilat', k: 'tahsilat', sayfa: 'tahsilat', href: 'tahsilat.html', i: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v5M17.5 9.5v5"/>' },
    { ad: 'Numara Taşıma', k: 'tasima', sayfa: 'tasima', href: 'tasima.html', i: '<path d="M7 4L3 8l4 4"/><path d="M3 8h14"/><path d="M17 12l4 4-4 4"/><path d="M21 16H7"/>' },
    { ad: 'Omnichannel', yakinda: true, i: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.2-4.5A8 8 0 1 1 21 12z"/>' },
  ];
  const ac = (v) => { const b = document.querySelector('.nv[data-v="' + v + '"]'); if (b && b.offsetParent) { b.click(); return true; } };
  const ac2 = (v) => { if (ac(v)) return; let n = 0; const t = setInterval(() => { if (ac(v) || ++n > 60) clearInterval(t); }, 250); };
  window.dsAc = ac2; // the shell opens a screen of this page (Satış) through this
  let kabuk = null; try { if (window.parent !== window && window.parent.dsGec) kabuk = window.parent; } catch {}
  // Pages reached by a link: which module key each one is, for the shell.
  const SAYFA = { '': 'tahsilat', 'index.html': 'tahsilat', 'tahsilat.html': 'tahsilat', 'portfoy.html': 'portfoy', 'tasima.html': 'tasima' };
  // portfoy.html#v=<screen> opens that screen once the page is signed in and drawn.
  const hedef = (location.hash.match(/^#v=([\w-]+)$/) || [])[1];
  if (hedef) ac2(hedef);
  // In the shell, any link to another panel page (the menu group, or a page's own link such as Portföy's "Tahsilat") switches frames.
  if (kabuk) document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !u.pathname.startsWith(location.pathname.replace(/[^/]*$/, ''))) return;
    const m = a.dataset.md && MOD[a.dataset.md], k = m ? m.k : SAYFA[u.pathname.split('/').pop()];
    if (!k) return;
    e.preventDefault();
    if (m && m.v && m.sayfa === sayfa) { ac2(m.v); kabuk.history.replaceState(null, '', '#' + k); return; }
    kabuk.dsGec(k);
  }, true);

  const kur = () => {
    const nav = document.querySelector('.sb-nav');
    if (!nav || nav.querySelector('.md-grp')) return;
    const kutu = document.createElement('div');
    kutu.className = 'md-grp';
    kutu.innerHTML = '<div class="sb-grp" aria-hidden="true">Modüller</div>' + MOD.map((m, k) =>
      m.yakinda
        ? '<span class="nv" style="opacity:.55;cursor:default" title="' + m.ad + ': hazırlanıyor">' + ic(m.i) + '<span>' + m.ad + '</span><em>Yakında</em></span>'
        : '<a class="nv" data-md="' + k + '" href="' + m.href + '" title="' + m.ad + '" style="text-decoration:none' + (m.sayfa === sayfa && !m.v ? ';color:var(--fg);font-weight:600' : '') + '"' + (m.yeni ? ' target="_blank" rel="noopener"' : '') + '>' + ic(m.i) + '<span>' + m.ad + '</span></a>').join('') +
      '<div class="sb-grp" aria-hidden="true">' + ({ portfoy: 'Portföy', tasima: 'Numara Taşıma' }[sayfa] || 'Tahsilat') + '</div>';
    nav.prepend(kutu);
    // A link to a screen of the page we are already on switches the screen instead of reloading.
    kutu.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-md]'), m = a && MOD[a.dataset.md];
      if (m && m.v && m.sayfa === sayfa && ac(m.v)) e.preventDefault();
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
