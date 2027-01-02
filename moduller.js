// One "Modüller" group at the top of every panel page's side menu (decision 444): one place to reach every screen.
// Loaded by tahsilat.html, portfoy.html (Portföy + Satış) and tasima.html (Numara Taşıma). To add a module, add a row to MOD.
// Inside the shell (index.html, one frame per module) a click asks the shell to switch frames; opened alone, links navigate.
(() => {
  // Opened on its own instead of inside the shell (an old bookmark, or a browser still holding the old start page, which was
  // the Tahsilat page itself): go to the shell, asking for a fresh copy. Not for e-mail links (set password) or local test pages.
  let icte = false; try { icte = window.parent !== window && !!window.parent.dsGec; } catch {}
  const dosya = location.pathname.split('/').pop();
  if (!icte && window.top === window && !/deneme/.test(dosya) && !/access_token=|type=(recovery|invite|signup|magiclink)|[?&]code=|error_description=/.test(location.hash + location.search)) {
    const k = { 'portfoy.html': 'portfoy', 'tasima.html': 'tasima', 'omnichannel.html': 'omni' }[dosya] || 'tahsilat';
    let n = 0; try { n = +sessionStorage.getItem('dsKabuk') || 0; sessionStorage.setItem('dsKabuk', n + 1); } catch {}
    if (n < 2) { location.replace('index.html?y=' + Date.now() + '#' + k + (k === 'omni' && /^#eposta=/.test(location.hash) ? '/' + location.hash.slice(1) : '')); return; } // at most twice per tab, never a loop; Omnichannel's e-mail address is carried over
  }
  // Klasik / Sade (decision 882): one choice for the whole panel, kept in this browser; the look itself is the last part of kalip.css.
  const sadeKoy = () => document.documentElement.setAttribute('data-sade', '');   // one look (decision 975); Klasik is gone
  const sadeMi = () => document.documentElement.hasAttribute('data-sade');
  // A window opened from a row of a list is that row's card: it stands at the right like the firm and the job (decision 975). Windows opened by a button (new, edit, confirm) stay in the middle.
  let satirda = 0; document.addEventListener('click', (e) => { const s = e.target.closest && e.target.closest('.wrap .ds-tl tbody tr:not(.ds-tlg), .wrap [data-dskart]'); satirda = s && !e.target.closest('button, a, input, select') ? Date.now() : 0; }, true);
  { const ac = HTMLDialogElement.prototype.showModal; HTMLDialogElement.prototype.showModal = function () { this.classList.toggle('ds-yan', Date.now() - satirda < 1500); satirda = 0; if (this.classList.contains('ds-yan') && !this.querySelector(':scope > .ds-yk')) { const x = document.createElement('button'); x.type = 'button'; x.className = 'ds-simge ds-yk'; x.setAttribute('aria-label', 'Kapat'); x.textContent = '×'; x.autofocus = true; x.onclick = () => this.close(); this.append(x); } return ac.call(this); };
    document.addEventListener('click', (e) => { if (e.target.matches && e.target.matches('dialog.ds-yan[open]') && e.clientX < e.target.getBoundingClientRect().left) e.target.close(); }); }
  const gorYaz = () => document.querySelectorAll('.ds-gor, .ds-gor2 span').forEach((e) => { e.textContent = sadeMi() ? 'Klasik Görünüm' : 'Sade Görünüm'; });
  // Tema 1 / Tema 2 (owner, 2 Jan 2027, decision 976): one choice for the whole panel, kept in this browser. Tema 2 is the last part of kalip.css;
  // it has the product chooser under the logo, the open module's screens under its name and its own Bugün (dsGenel.bugun2).
  const tema2Mi = () => { try { return localStorage.getItem('dsTema2') === '1'; } catch { return false; } };
  const tema2Koy = () => { document.documentElement.toggleAttribute('data-tema2', tema2Mi()); const b = document.getElementById('dsTema2'); if (b) { b.querySelector('span').textContent = tema2Mi() ? 'Tema 1’e Dön' : 'Tema 2’yi Dene'; b.title = b.querySelector('span').textContent; } };
  tema2Koy(); addEventListener('storage', (e) => { if (e.key === 'dsTema2') tema2Koy(); });
  // The products. Until a product has its own management screens it says so and cannot be chosen; "Hepsi" comes with the second product.
  const URUN = [['Dijital CRM', 'Müşteri, Satış, Tahsilat', '#4361EE', '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>', 1], ['Dijital Santral', 'Hazırlanıyor', '#0E9F7E', '<path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'], ['Dijital Eksper', 'Hazırlanıyor', '#9B5DE5', '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>'], ['Dijital Agent', 'Hazırlanıyor', '#D9429C', '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>']];
  // THE WALL of Tema 2 (decision 977): columns of small blocks, one block a thing (a firm, a device, a step). Every module draws its own with this; Tema 1 hides it.
  // K: [{ ad, alt, ton, git (attributes of the column), kare: [[tone, text, attributes]], dip, tam (blocks fill the column) }] · tones: y done, m running, s waits for you, a amber, k late, b not started
  // Summary of a screen in Tema 2. Squares ("kareli") are for İşler only (owner, decision 986); every other screen shows its figures large, and a press on a box opens its list.
  const DV = {}, DVA = {}, kac = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'), sayiOku = (t) => Number(((String(t).match(/-?[\d.]+(,\d+)?/) || ['0'])[0]).replace(/\./g, '').replace(',', '.')) || 0;
  const TUT = '[−-]?(?:[\\d.]+(?:,\\d+)?|•+) ?(?:TL|₺)?';
  const sayiKol = (x) => { const alt = String(x.alt || ''), dip = String(x.dip || ''), a = dip.match(new RegExp('^(' + TUT + ')(?= ?(?:$|<| ·))')), b = alt.match(new RegExp('^(.*?)\\s*(' + TUT + ')\\s*$')), c = alt.match(/^(\d[\d.]*)\s+(.+)$/);
    if (x.buyuk != null) return { ...x, by: x.buyuk, kucuk: alt, em: dip };
    if (a && /TL|₺|•/.test(a[1])) return { ...x, by: a[1], kucuk: alt, em: dip.slice(a[1].length).replace(/^\s*·\s*/, '') };
    if (b && /TL|₺|•/.test(b[2])) return { ...x, by: b[2], kucuk: b[1], em: dip };
    if (c) return { ...x, by: c[1], kucuk: c[2], em: dip };
    return { ...x, by: (x.kare || []).length || '–', kucuk: alt, em: dip }; };
  /* a tile says what it is: the browser's own hint only covered the amount */
  document.addEventListener('mouseover', (e) => { const k = e.target.closest && e.target.closest('.ds-kutu[title], .t2-st[title], [data-kpi][title]'); if (k) k.removeAttribute('title'); }, true);
  window.dsDuvar = (bas, alt, K, lej, sinif) => { const e = kac, AD = { y: 'Bitti', m: 'Sürüyor', s: 'Sizi Bekliyor', a: 'Bekliyor', k: 'Gecikti', b: 'Başlamadı' }, H = 150, kareli = /\bkareli\b/.test(sinif || ''), dar = /\bt2-dar\b/.test(sinif || ''); DV[bas] = [bas, alt, K, lej, sinif];
    const kareKol = (x) => { const hep = x.kare || [], L = hep.length > 60 ? hep.slice(0, 59) : hep, n = L.length + (hep.length > L.length ? 1 : 0), yan = x.tam || n <= 5 ? 1 : n <= 14 ? 2 : n <= 30 ? 3 : 5, sat = Math.ceil(n / yan) || 1, h = Math.floor(Math.min(x.tam ? 200 : 34, (H - 4 * (sat - 1)) / sat));
      return '<div class="t2-st ' + (x.ton || 'm') + '"' + (x.git ? ' role="button" tabindex="0" ' + x.git : '') + '><b>' + e(x.ad) + '</b><small>' + (x.alt || '') + '</small><div class="t2-kr" style="--yan:' + yan + ';--h:' + h + 'px">' + L.map(([t, ad, oz]) => '<i class="' + t + '" title="' + e(ad) + '"' + (oz ? ' role="button" ' + oz : '') + '></i>').join('') + (hep.length > L.length ? '<i class="fz">+' + (hep.length - L.length) + '</i>' : '') + (n ? '' : '<u>Yok</u>') + '</div>' + (x.dip ? '<em>' + x.dip + '</em>' : '') + '</div>'; };
    const S = kareli ? [] : K.map(sayiKol), paraMi = (x) => /TL|₺|•/.test(x.by), karisik = S.some(paraMi) && S.some((x) => !paraMi(x) && sayiOku(x.by));
    if (S.some(paraMi)) S.forEach((x) => { if (!paraMi(x) && !sayiOku(x.by) && /^\d/.test(x.alt || '')) { x.by = '0 TL'; x.kucuk = x.alt; } });
    const olc = (x) => karisik ? (x.kare || []).length : Math.abs(sayiOku(x.by)), mx = Math.max(1, ...S.map(olc)), cokTon = S.some((x) => new Set((x.kare || []).map((k) => k[0])).size > 1), acil = (x) => !x.git && !dar && (x.kare || []).some((k) => k[2] || / · /.test(k[1]));
    // one bar per box: its length is the share of the largest box, its parts are the tones inside it
    const cubuk = (x) => { const T = {}; (x.kare || []).forEach(([t]) => { T[t] = (T[t] || 0) + 1; }); const n = (x.kare || []).length || 1, pay = cokTon && (T.b || T.bz) ? 100 : olc(x) * 100 / mx; return '<span class="t2-ol' + (dar ? ' dik' : '') + '"><span style="' + (dar ? 'height' : 'width') + ':' + (pay ? Math.max(2, pay) : 0).toFixed(1) + '%">' + Object.entries(T).map(([t, k]) => '<i class="' + t + '" style="flex:' + k / n + '"></i>').join('') + '</span></span>'; };
    const sayi = (x) => { const a = acil(x), ac = a && DVA[bas] === x.ad; return '<div class="t2-st sy"' + (x.git ? ' role="button" tabindex="0" ' + x.git : a ? ' role="button" tabindex="0" data-t2ac="' + e(bas + '|' + x.ad) + '" aria-expanded="' + ac + '" aria-pressed="' + ac + '"' : '') + '><b>' + e(x.ad) + '</b>' + (dar ? cubuk(x) : '') + '<strong>' + x.by + '</strong><small>' + (x.kucuk || '') + '</small>' + (dar ? '' : cubuk(x)) + '<em>' + (x.em || '') + '</em></div>'; };
    const ak = S.find((x) => acil(x) && DVA[bas] === x.ad), par = (t) => { const i = t.lastIndexOf(' · '); return i < 0 ? [t, ''] : [t.slice(0, i), t.slice(i + 3)]; };
    const liste = ak ? '<div class="t2-ls"><h3>' + e(ak.ad) + '<small>' + (ak.kare || []).length + ' kayıt</small></h3><div>' + ak.kare.slice().sort((a, b) => sayiOku(par(b[1])[1]) - sayiOku(par(a[1])[1])).map(([, t, oz]) => { const [x, y] = par(t); return '<' + (oz ? 'button type="button" ' + oz : 'div') + ' class="t2-lr"><span>' + e(x) + '</span><b>' + e(y) + '</b></' + (oz ? 'button' : 'div') + '>'; }).join('') + '</div></div>' : '';
    const alti = kareli ? alt : [...String(alt || '').split(/\s*[;·]\s*|,\s+(?=her kare)/).filter((t) => t && !/kare|^Her sütun/i.test(t)).map((t) => t.replace('sütuna', 'kutuya')), ...(S.some(acil) ? ['Bir kutuya basınca listesi açılır'] : [])].map((t) => t[0].toLocaleUpperCase('tr') + t.slice(1)).join(' · '), lejant = lej && (kareli || cokTon);
    return '<section class="ds-bolum t2-duvar' + (sinif ? ' ' + sinif : '') + (kareli ? '' : ' sayili') + '"><div class="t2-b"><div><h2>' + e(bas) + '</h2>' + (alti ? '<p>' + e(alti) + '</p>' : '') + '</div>' + (lejant ? '<div class="t2-an">' + lej.map((l) => '<span class="' + l[0] + '">' + e(l[1] || AD[l[0]]) + '</span>').join('') + '</div>' : '') + '</div><div class="t2-dv">' + (kareli ? K.map(kareKol) : S.map(sayi)).join('') + '</div>' + liste + '</section>'; };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-t2ac]'); if (!b || e.target.closest('button, a')) return; const [bas, ad] = b.dataset.t2ac.split('|'); DVA[bas] = DVA[bas] === ad ? '' : ad; const k = b.closest('.t2-duvar'), g = document.createElement('div'); g.innerHTML = window.dsDuvar(...DV[bas]); k.replaceWith(g.firstChild); });
  document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.t2-st[data-t2ac]')) { e.preventDefault(); e.target.click(); } });

  // Square chart over time (decision 987; the owner's reference: a grid of small squares that fills up day by day).
  // o = { id, para, seri: { key: { ad, lej: [[tone, label]], L: [{ t: 'YYYY-MM-DD', v, s: tone }] } } }. Day, week and month views come from the same list.
  const KG = {}, KGS = {}, gunS = (x) => x.toLocaleDateString('sv-SE'), AYK = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'], SAT = 18;
  const kgDilim = (L, d) => { const bu = new Date(new Date().toDateString()), ilk = L.length ? new Date(L.map((x) => x.t).sort()[0] + 'T00:00') : bu, K = []; const sinir = (n, a, b) => Math.min(b, Math.max(a, n));
    if (d === 'a') { const n = sinir((bu.getFullYear() - ilk.getFullYear()) * 12 + bu.getMonth() - ilk.getMonth() + 1, 6, 12); for (let i = n - 1; i >= 0; i--) { const x = new Date(bu.getFullYear(), bu.getMonth() - i, 1); K.push({ a: gunS(x), ad: AYK[x.getMonth()] + ' ' + x.getFullYear(), et: AYK[x.getMonth()] }); } }
    else if (d === 'h') { const pz = new Date(bu); pz.setDate(pz.getDate() - (pz.getDay() + 6) % 7); const n = sinir(Math.ceil((pz - ilk) / 6048e5) + 1, 12, 26); for (let i = n - 1; i >= 0; i--) { const x = new Date(pz); x.setDate(x.getDate() - 7 * i); const s = new Date(x); s.setDate(s.getDate() + 6); K.push({ a: gunS(x), ad: x.getDate() + ' ' + AYK[x.getMonth()] + ' – ' + s.getDate() + ' ' + AYK[s.getMonth()], et: (n - 1 - i) % 2 ? '' : x.getDate() + ' ' + AYK[x.getMonth()] }); } }
    else for (let i = 59; i >= 0; i--) { const x = new Date(bu); x.setDate(x.getDate() - i); K.push({ a: gunS(x), ad: x.getDate() + ' ' + AYK[x.getMonth()] + ' ' + x.toLocaleDateString('tr-TR', { weekday: 'long' }), et: i % 7 ? '' : x.getDate() + ' ' + AYK[x.getMonth()] }); }
    K.forEach((k) => { k.p = {}; k.v = 0; }); L.forEach((x) => { let i = K.length - 1; while (i >= 0 && K[i].a > x.t) i--; if (i >= 0) { K[i].p[x.s] = (K[i].p[x.s] || 0) + x.v; K[i].v += x.v; } }); return K; };
  window.dsKare = (o) => { KG[o.id] = o; const S = Object.keys(o.seri), st = KGS[o.id] = Object.assign({ d: 'g', s: S[0] }, KGS[o.id]); if (!o.seri[st.s]) st.s = S[0]; const X = o.seri[st.s], K = kgDilim(X.L, st.d), mx = Math.max(...K.map((k) => k.v), 1), us = Math.pow(10, Math.floor(Math.log10(mx / SAT))), br = Math.max(o.para ? 1 : 1, [1, 2, 2.5, 5, 10].map((x) => x * us).find((x) => x * SAT >= mx)), yz = (v) => Math.round(v).toLocaleString('tr-TR') + (o.para ? ' TL' : ''), kisa = (v) => v >= 1e6 ? (v / 1e6).toLocaleString('tr-TR') + ' Mn' : v >= 1e4 || (v >= 1e3 && o.para) ? (v / 1e3).toLocaleString('tr-TR') + ' B' : v.toLocaleString('tr-TR'), giz = o.gizli, top = K.reduce((a, k) => a + k.v, 0);
    const dg = (k, v, ad) => '<button type="button" class="ds-sekme" data-kg="' + o.id + '|' + k + '|' + v + '" aria-selected="' + (st[k] === v) + '">' + ad + '</button>', kol = (k) => { const P = X.lej.filter(([t]) => k.p[t] > 0); return '<div class="kg-k" tabindex="-1" data-ip="' + kac(k.ad + '|' + (giz ? '•••' : yz(k.v)) + (P.length > 1 && !giz ? P.map(([t, l]) => '|' + t + '~' + l + '~' + yz(k.p[t])).join('') : '')) + '">' + P.map(([t]) => '<i class="' + t + '" style="height:' + Math.max(1, Math.round(k.p[t] / br)) * 14 + 'px"></i>').join('') + '</div>'; };
    return '<section class="ds-bolum kg" data-kgid="' + o.id + '"><div class="kg-b"><div><h2>' + kac(o.bas) + '</h2><p><strong>' + (giz ? '••••' : yz(top)) + '</strong> ' + ({ g: 'son 60 günde', h: 'son ' + K.length + ' haftada', a: 'son ' + K.length + ' ayda' })[st.d] + '</p></div><div class="t2-an">' + X.lej.map((l) => '<span class="' + l[0] + '">' + kac(l[1]) + '</span>').join('') + '</div>' + (S.length > 1 ? '<div class="kg-s" role="tablist" aria-label="Ne">' + S.map((k) => dg('s', k, o.seri[k].ad)).join('') + '</div>' : '') + '<div class="kg-s" role="tablist" aria-label="Dönem">' + dg('d', 'g', 'Gün') + dg('d', 'h', 'Hafta') + dg('d', 'a', 'Ay') + '</div></div>'
      + '<div class="kg-g' + (st.d === 'g' ? ' gun' : '') + '"><div class="kg-y" aria-hidden="true">' + [6, 5, 4, 3, 2, 1, 0].map((n) => '<span>' + (giz && n ? '•' : kisa(n * 3 * br)) + '</span>').join('') + '</div><div class="kg-a"><div class="kg-al">' + K.map(kol).join('') + '</div><div class="kg-x" aria-hidden="true">' + K.map((k) => '<span>' + k.et + '</span>').join('') + '</div></div><div class="kg-ip" hidden></div></div></section>'; };
  // Small figure cards above the chart: figure, a few thin bars for the last weeks, a footer line.
  window.dsKareKart = (L) => '<div class="kg-kl">' + L.map((x) => { const m = Math.max(1, ...(x.mini || [0])); return '<' + (x.git ? 'button type="button" ' + x.git : 'div') + ' class="kg-kt"><span class="u"><span>' + kac(x.ad) + '</span><b>' + x.deger + '</b>' + (x.mini ? '<span class="mi" aria-hidden="true">' + x.mini.map((v, i) => '<i' + (i === x.mini.length - 1 ? ' class="s"' : '') + ' style="height:' + Math.max(8, v * 100 / m).toFixed(0) + '%"></i>').join('') + '</span>' : '') + '</span><small>' + (x.alt || '') + '</small></' + (x.git ? 'button' : 'div') + '>'; }).join('') + '</div>';
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-kg]'); if (!b) return; const [id, k, v] = b.dataset.kg.split('|'); KGS[id][k] = v; const g = document.createElement('div'); g.innerHTML = window.dsKare(KG[id]); b.closest('.kg').replaceWith(g.firstChild); });
  const kgIp = (e) => { const k = e.target.closest && e.target.closest('.kg-k'); document.querySelectorAll('.kg-ip:not([hidden])').forEach((x) => { if (!k || !k.closest('.kg-g').contains(x)) x.hidden = true; }); if (!k) return; const g = k.closest('.kg-g'), ip = g.querySelector('.kg-ip'), [a, v, ...P] = k.dataset.ip.split('|'); ip.innerHTML = '<b>' + kac(a) + '</b><strong>' + kac(v) + '</strong>' + P.map((x) => { const [t, l, y] = x.split('~'); return '<span class="' + kac(t) + '">' + kac(l) + '<em>' + kac(y) + '</em></span>'; }).join(''); ip.hidden = false;
    g.querySelectorAll('.kg-k.us').forEach((x) => x.classList.remove('us')); k.classList.add('us'); const r = k.getBoundingClientRect(), q = g.getBoundingClientRect(), sol = r.right - q.left + 10; ip.style.left = Math.max(0, sol + ip.offsetWidth > q.width ? r.left - q.left - ip.offsetWidth - 10 : sol) + 'px'; };
  document.addEventListener('pointerover', kgIp); document.addEventListener('pointerdown', kgIp);
  const tema2Kur = () => { const mk = document.querySelector('.side .sb-brand'), act = document.querySelector('.sb-act'); if (!mk || document.querySelector('.t2-us')) return;
    const yuz = (u) => '<i style="--ur:' + u[2] + '" aria-hidden="true">' + ic(u[3]) + '</i><span><b data-ham>' + u[0] + '</b><small>' + u[1] + '</small></span>';
    const k = document.createElement('div'); k.className = 't2-us'; k.innerHTML = '<button type="button" class="t2-ub" aria-expanded="false" aria-haspopup="true" title="Ürün Seç">' + yuz(URUN[0]) + '<u aria-hidden="true"></u></button><div class="t2-ul" hidden>' + URUN.map((u) => '<button type="button"' + (u[4] ? ' aria-current="true"' : ' disabled') + '>' + yuz(u) + '</button>').join('') + '</div>'; mk.after(k);
    const b = k.firstChild, l = k.lastChild, ac = (a) => { l.hidden = !a; b.setAttribute('aria-expanded', a); }; b.onclick = () => ac(l.hidden); l.onclick = (e) => { if (e.target.closest('button:not(:disabled)')) { ac(false); b.focus(); } };
    document.addEventListener('click', (e) => { if (!l.hidden && !k.contains(e.target)) ac(false); }); addEventListener('blur', () => ac(false)); k.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !l.hidden) { e.stopPropagation(); ac(false); b.focus(); } });
    if (act) { const t = document.createElement('button'); t.type = 'button'; t.id = 'dsTema2'; t.className = 'nv'; t.innerHTML = ic('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M13 9h4M13 13h4"/>') + '<span></span>'; t.onclick = () => { try { localStorage.setItem('dsTema2', tema2Mi() ? '0' : '1'); } catch {} tema2Koy(); }; act.insertBefore(t, act.querySelector('#dsCikisBtn, #cikis, .ds-kisi')); tema2Koy(); } };
  sadeKoy(); addEventListener('storage', (e) => { if (e.key === 'dsGorunum') { sadeKoy(); gorYaz(); } });
  const gorDegis = () => { try { localStorage.setItem('dsGorunum', sadeMi() ? 'klasik' : 'sade'); } catch {} sadeKoy(); gorYaz(); try { kabuk && kabuk.dsGorunum(); } catch {} };
  const gorDugme = () => {
    const sag = document.querySelector('.mhead .sag'), act = document.querySelector('.sb-act'), yap = (sinif, ic) => { const b = document.createElement('button'); b.type = 'button'; b.className = sinif; b.innerHTML = ic; b.onclick = gorDegis; return b; };
    gorYaz();
    // Sade only: the part that was just opened or changed to comes in softly. Tied to the click, so a data refresh never moves the screen.
    document.addEventListener('click', (e) => { if (!sadeMi() || matchMedia('(prefers-reduced-motion:reduce)').matches || !e.target.closest) return;
      const kart = e.target.closest('.pf-kart > h3'), satir = e.target.closest('.row [data-ac]'), tz = e.target.closest('.tz-b'), gb = e.target.closest('.pf-gb'), nv = e.target.closest('.side .sb-nav > .nv'), id = satir && satir.closest('.row').id;
      if (!kart && !satir && !tz && !gb && !nv) return;
      requestAnimationFrame(() => { const hedef = gb ? (gb.parentElement.classList.contains('ac') ? gb.parentElement.querySelector('.pf-fg') : null) : tz ? (tz.parentElement.classList.contains('ac') ? tz.parentElement.querySelector(':scope > .tz-ic') : null) : kart ? (kart.parentElement.classList.contains('kapali') ? null : kart.parentElement.querySelector(':scope > .bkg')) : satir ? (id ? document.getElementById(id) : satir.closest('.row')) : document.querySelector('.wrap');
        if (hedef && hedef.isConnected && (!satir || hedef.classList.contains('acik'))) hedef.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.23,1,.32,1)' }); }); });
  };
  // The same group at the top right of every page (decision 906): Klasik Görünüm, rates, eye, day / night, settings. Pages without an eye or without rates get them here;
  // the eye is one choice for the whole panel, so a page that hears it from another page follows.
  const gizliMi = () => { try { return localStorage.getItem('gizli') === '1'; } catch { return false; } };
  const ustGrup = () => {
    const sag = document.querySelector('.mhead .sag'), t2 = sag && sag.querySelector('#tema2'); let g = document.getElementById('gizle2');
    if (t2 && !g) { g = document.createElement('button'); g.type = 'button'; g.className = 'tog goz'; g.id = 'gizle2'; g.innerHTML = '<span class="g-ac"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg></span><span class="g-kap"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4M6.6 6.6A17.4 17.4 0 0 0 2 12s3.6 7 10 7a10.6 10.6 0 0 0 5.4-1.5M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg></span>'; t2.before(g);
      const yaz = () => { document.documentElement.toggleAttribute('data-gizli', gizliMi()); g.title = gizliMi() ? 'Tutarları Göster' : 'Tutarları Gizle'; g.setAttribute('aria-label', g.title); };
      g.onclick = () => { try { localStorage.setItem('gizli', gizliMi() ? '0' : '1'); } catch {} yaz(); }; yaz(); g.dsYaz = yaz; }
    addEventListener('storage', (e) => { if (e.key === 'gizli' && g && document.documentElement.hasAttribute('data-gizli') !== gizliMi()) g.dsYaz ? g.dsYaz() : g.click(); if (e.key === 'kur') kurCiz(); });
    const k = document.getElementById('kur'), kurCiz = () => { if (sayfa !== 'omni' || !k) return; let v = null; try { v = JSON.parse(localStorage.getItem('kur') || 'null'); } catch {} k.hidden = !v; if (v) k.querySelectorAll('b').forEach((b, i) => { b.textContent = [v.usd, v.eur][i].toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }); };
    kurCiz();
  };
  // Who is signed in, at the foot of the menu (decision 905). The shell reads the name and writes it to 'dsKisi'; text only, never HTML.
  const kisiCiz = () => {
    const act = document.querySelector('.sb-act'); if (!act) return; let v = null; try { v = JSON.parse(localStorage.getItem('dsKisi') || 'null'); } catch {}
    let k = act.querySelector('.ds-kisi'); if (!v || !v.ad) { if (k) k.remove(); return; }
    if (!k) { k = document.createElement('div'); k.className = 'ds-kisi'; k.innerHTML = '<i aria-hidden="true" data-ham></i><span><b data-ham></b><small></small></span>'; act.append(k); }
    const p = v.ad.trim().split(/\s+/), h = (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toLocaleUpperCase('tr-TR');
    k.title = v.ad; k.querySelector('i').textContent = h; k.querySelector('b').textContent = v.ad; k.querySelector('small').textContent = { yonetici: 'Yönetici', muhasebe: 'Muhasebe', teknik: 'Teknik Destek', vpn: 'VPN' }[v.rol] || '';
  };
  addEventListener('storage', (e) => { if (e.key === 'dsKisi') kisiCiz(); });
  const ic = (d) => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const sayfa = /portfoy\.html$/.test(location.pathname) ? 'portfoy' : /tasima\.html$/.test(location.pathname) ? 'tasima' : /omnichannel\.html$/.test(location.pathname) ? 'omni' : 'tahsilat';
  const MOD = [
    { ad: 'Bugün', k: 'bugun', href: 'index.html#bugun', i: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h3v3H8z"/>' },
    { ad: 'Not Defterim', k: 'not', href: 'index.html#not', i: '<path d="M6 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M6 3v18M10 8h5M10 12h5M10 16h3"/>' },
    { ad: 'Şirket Özeti', k: 'genel', yonetici: true, href: 'index.html#genel', i: '<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>' }, // charts for the manager (decision 884)
    // One Asistan for every module (owner, 14 Dec 2026). shortcut: today it opens Tahsilat's assistant screen, the only one
    // that works on the server; it becomes the all-module assistant when Claude is connected there (YAPILACAKLAR).
    { ad: 'Asistan', k: 'asistan', sayfa: 'tahsilat', href: 'tahsilat.html#v=asistan', v: 'asistan', i: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>' },
    { ad: 'Portföy', k: 'portfoy', sayfa: 'portfoy', href: 'portfoy.html', i: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.3-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.7.800 2.7 2.5 3 5.2"/>' },
    { ad: 'Satış', k: 'satis', sayfa: 'portfoy', href: 'portfoy.html#v=satis-ozet', v: 'satis-ozet', i: '<path d="M4 19V5M4 19h16"/><path d="M8 15l3.5-4 3 2.5L19 8"/>' },
    { ad: 'Tahsilat', k: 'tahsilat', sayfa: 'tahsilat', href: 'tahsilat.html', i: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v5M17.5 9.5v5"/>' },
    { ad: 'Numara Taşıma', k: 'tasima', sayfa: 'tasima', href: 'tasima.html', i: '<path d="M7 4L3 8l4 4"/><path d="M3 8h14"/><path d="M17 12l4 4-4 4"/><path d="M21 16H7"/>' },
    { ad: 'Omnichannel', k: 'omni', sayfa: 'omni', href: 'omnichannel.html', i: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.2-4.5A8 8 0 1 1 21 12z"/>' },
  ];
  // the page's own Asistan row is hidden (one Asistan at the top) but still opens its screen
  const ac = (v) => { const b = document.querySelector('.nv[data-v="' + v + '"]'); if (b && (b.offsetParent || v === 'asistan' || (innerWidth < 900 && !b.hidden && b.style.display !== 'none'))) { b.click(); return true; } };
  const ac2 = (v) => { if (ac(v)) return; let n = 0; const t = setInterval(() => { if (ac(v) || ++n > 60) clearInterval(t); }, 250); };
  window.dsAc = ac2; // the shell opens a screen of this page (Satış) through this

  // ---- five small movements for every module (owner, 31 Dec 2026, decision 890). They only watch what the modules already do: a pressed button that is
  // disabled is working, a notice that says "gönderildi" or "kopyalandı" is a success. No text of a button is ever changed; the looks are in kalip.css.
  const durgun = () => matchMedia('(prefers-reduced-motion: reduce)').matches, YOLU = 'cubic-bezier(.23,1,.32,1)';
  let basilan = null, basZaman = 0;
  // Sade's menu stays short (decision 897): one inner group open at a time, and a filter with no firm in it is not listed (the chosen one, Hepsi and Gönderilebilir always are).
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.side .sf-g[data-g]'); if (!b || !e.isTrusted || !document.documentElement.hasAttribute('data-sade')) return;
    setTimeout(() => { if (b.getAttribute('aria-expanded') === 'true') document.querySelectorAll('.side .sf-g[aria-expanded="true"]').forEach((x) => { if (x !== b) x.click(); }); }, 0); }, true);
  const sifirlar = () => document.querySelectorAll('.side .sb-f').forEach((k) => { const isle = () => k.querySelectorAll('.sf:not(.sf-g)').forEach((b) => { const m = b.querySelector('em'), a = b.dataset.sf ?? b.dataset.sek; b.classList.toggle('ds-sifir', !!m && m.textContent.trim() === '0' && b.getAttribute('aria-pressed') !== 'true' && !b.classList.contains('on') && !['', 'hepsi', 'hazir'].includes(a)); });
    isle(); new MutationObserver(isle).observe(k, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'] }); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', sifirlar) : sifirlar();
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button:not(.nv, .sf)'); if (!b) return; basilan = b; basZaman = Date.now();
    setTimeout(() => { if (!b.isConnected || !b.disabled || b.classList.contains('ds-bekler')) return; b.classList.add('ds-bekler'); const g = new MutationObserver(() => { if (!b.disabled) { b.classList.remove('ds-bekler'); g.disconnect(); } }); g.observe(b, { attributes: true, attributeFilter: ['disabled'] }); }, 60); }, true);
  const OLUMLU = /(gönderildi|kopyalandı|kaydedildi|eklendi|güncellendi|tamamlandı|işlendi|yazıldı|silindi|oluşturuldu)(?![a-zçğıöşü])/i, OLUMSUZ = /(medi|madı|amadı|emedi|hata|olmadı|bulunamadı|deneyin|önce )/i;
  window.dsTamam = (b, yazi) => { if (!b || !b.isConnected || !b.offsetWidth) return; b.dataset.dsTamam = yazi; clearTimeout(b._dsT); b._dsT = setTimeout(() => { delete b.dataset.dsTamam; }, 1600); };
  const bildirim = (k) => { const oku = () => { const t = k.textContent.trim(), iyi = !!t && !k.hidden && OLUMLU.test(t) && !OLUMSUZ.test(t); if (!iyi) { k.classList.remove('ds-ok'); k._dsS = ''; return; } if (k._dsS === t) return; k._dsS = t; k.classList.remove('ds-ok'); void k.offsetWidth; k.classList.add('ds-ok');
      const g = /kopyaland/i.test(t) ? 'Kopyalandı ✓' : /gönderildi/i.test(t) ? 'Gönderildi ✓' : ''; if (g && basilan && Date.now() - basZaman < 3e4) { window.dsTamam(basilan, g); basilan = null; } };
    new MutationObserver(oku).observe(k, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); };
  // a count in the menu that goes up: the row's icon swings once like a bell; e-mail that arrives leaves a dot on Omnichannel until it is opened
  const zil = (a) => { if (!a || durgun()) return; const s = a.querySelector('svg'); if (s) s.animate({ transform: [0, 16, -13, 9, -6, 3, 0].map((d) => 'rotate(' + d + 'deg)') }, { duration: 780, easing: 'ease-in-out' }); };
  window.dsZil = (k) => { const a = document.querySelectorAll('.md-grp a[data-md]')[MOD.findIndex((m) => m.k === k)]; if (!a || a.classList.contains('ds-on')) return; a.classList.add('ds-yeni'); zil(a); };
  const sayaclar = () => { const son = new WeakMap(), hazirZ = Date.now() + 6000, sayi = (e) => { const n = parseInt(e.textContent.replace(/\D/g, ''), 10); return isNaN(n) ? 0 : n; }, K = [...document.querySelectorAll('.side .sb-nav > .nv')];
    const bak = () => K.forEach((a) => { const e = a.querySelector('em, .say, .n, small'); if (!e) return; const n = sayi(e), o = son.get(a); son.set(a, n); if (o == null || n <= o || Date.now() < hazirZ) return; zil(a); if (!durgun()) e.animate({ transform: ['scale(1)', 'scale(1.45)', 'scale(1)'] }, { duration: 420, easing: YOLU }); }); bak();
    let t = 0; const g = new MutationObserver(() => { cancelAnimationFrame(t); t = requestAnimationFrame(bak); }); K.forEach((a) => g.observe(a, { childList: true, characterData: true, subtree: true })); };
  document.addEventListener('change', (e) => { const c = e.target; if (c.type === 'checkbox') c.classList.toggle('ds-yeniTik', c.checked); }, true);
  // sun and moon: the new sign turns in
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('#tema, #tema2, #pfTema'); if (!b || durgun()) return; requestAnimationFrame(() => { const s = [...b.querySelectorAll('svg')].find((x) => x.getClientRects().length); if (s) s.animate({ transform: ['rotate(-110deg) scale(.4)', 'none'], opacity: [0, 1] }, { duration: 420, easing: YOLU }); }); });
  const hareketKur = () => { document.querySelectorAll('#toast, #note').forEach(bildirim); sayaclar(); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', hareketKur) : hareketKur();
  let kabuk = null; try { if (window.parent !== window && window.parent.dsGec) kabuk = window.parent; } catch {}
  // Pages reached by a link: which module key each one is, for the shell.
  const SAYFA = { '': 'tahsilat', 'index.html': 'tahsilat', 'tahsilat.html': 'tahsilat', 'portfoy.html': 'portfoy', 'tasima.html': 'tasima', 'omnichannel.html': 'omni' };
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
    if (!m && u.hash === '#bugun') return;
    if (!k) return;
    e.preventDefault();
    // Asistan always brings its own screen (Tahsilat's Asistan view) and opens the question panel over it (owner, 23 Dec 2026, decision 697)
    if (k === 'asistan' && kabuk.dsAsistan) { kabuk.dsGec('asistan'); kabuk.dsAsistan(true); return; }
    if ((k === 'bugun' || k === 'not' || k === 'genel') && kabuk.dsBugun) { kabuk.dsBugun(true, k); return; } // the Asistan panel opens over the current module
    if (m && m.sayfa === sayfa) { window.dsModulAc(k); return; }
    kabuk.dsGec(k);
  }, true);

  // lists that draw their row lines with a 1px gap over a line-coloured ground (.list, .gd-liste) are not in it: their ground must stay
  // the boxes of every module (decisions 471, 472) and the thin line that lights them up
  // Sections, cards and collapsible sections are ONE name now: ds-bolum (decision 690, step 3 of moduller/TEK-YAPI-PLANI.md). The other names
  // below are bands, tables, rows and Omnichannel panes that steps 4 and 5 will move to their patterns.
  const KUTU = ':is(.ds-bolum,.lsum,.pf-tw,.gd-tw,.o-pan,.o-em,.o-eo,.list,.gd-liste,.ot-uyari,.o-il,.pf-bolum>.row,#v>.row,.list>.row,.gd-liste>.gd-r,.ds-isik)';
  // the light spreads from where the pointer is (--mx, --my) and travels with it
  const ISIK = (duz) => 'radial-gradient(620px circle at var(--mx) var(--my),' + ['#5470fe', '#a66ce6 34%', '#ff66c4 62%'].map((c) => { const [r, y] = c.split(' '); return 'color-mix(in srgb,' + r + ' var(--kp),' + duz + ') ' + (y || '0%'); }).join() + ',' + duz + ' 100%)';
  // No box is left without the light edge (owner, 23 Dec 2026, decision 673: "there are still places without it, you must see this yourself").
  // The list above names the known boxes; any other bordered, rounded box drawn on the surface colour is found the first time the pointer
  // comes over it and gets .ds-isik, which is in the list. Checked once per element (WeakMap), so moving the pointer costs nothing.
  let st3 = null; // the heading-weight sheet, appended last in basla()
  const isikBak = new WeakMap(); let yuzeyRenk = '';
  const arkaRenk = (x) => { for (let y = x.parentElement; y; y = y.parentElement) { const c = getComputedStyle(y); if (c.backgroundImage !== 'none') return c.backgroundImage.includes('var(') ? '' : (y.matches(KUTU) ? yuzeyRenk : ''); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)') return c.backgroundColor; } return ''; };
  document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || !e.target.closest || !e.target.closest('.wrap')) return;
    if (!yuzeyRenk) { const d = document.createElement('i'); d.style.cssText = 'position:absolute;visibility:hidden;background:var(--surface)'; document.body.appendChild(d); yuzeyRenk = getComputedStyle(d).backgroundColor; d.remove(); }
    for (let x = e.target; x && x.classList && !x.classList.contains('wrap'); x = x.parentElement) { let v = isikBak.get(x);
      if (v === undefined) { v = false; if (!/^(INPUT|TEXTAREA|SELECT|BUTTON|A|TABLE|TBODY|THEAD|TR|TD|TH|SVG|LABEL)$/i.test(x.tagName) && !x.matches(KUTU) && !x.matches('.ds-kutu,.ds-serit,.gd-ozet3,.gd-bas,.gd-5,.ot-kpi')) { const c = getComputedStyle(x);
          if (parseFloat(c.borderTopWidth) >= 1 && c.borderTopStyle !== 'none' && parseFloat(c.borderTopLeftRadius) >= 6 && c.backgroundImage === 'none' && (c.backgroundColor === yuzeyRenk || (c.backgroundColor === 'rgba(0, 0, 0, 0)' && arkaRenk(x) === yuzeyRenk))) { const r = x.getBoundingClientRect(); v = r.width >= 120 && r.height >= 40; } }
        isikBak.set(x, v); if (v) x.classList.add('ds-isik'); }
      if (v) break; } }, { passive: true });
  document.addEventListener('pointermove', (e) => {
    const k = e.pointerType === 'mouse' && e.target.closest && e.target.closest('.wrap :is(.ds-serit,.gd-ozet3,.gd-bas,.gd-5,.ot-kpi) .ds-kutu,.wrap ' + KUTU); if (!k) return;
    const q = k.getBoundingClientRect(); k.style.setProperty('--mx', Math.round(e.clientX - q.left) + 'px'); k.style.setProperty('--my', Math.round(e.clientY - q.top) + 'px');
  }, { passive: true });

  const rolYon = () => { try { return localStorage.getItem('dsRol') === 'yonetici'; } catch { return false; } };
  addEventListener('storage', (e) => { if (e.key === 'dsRol') document.querySelectorAll('[data-yon]').forEach((a) => { a.hidden = !rolYon(); }); });
  const kur = () => {
    const nav = document.querySelector('.sb-nav');
    if (!nav || nav.querySelector('.md-grp')) return;
    const kutu = document.createElement('div');
    kutu.className = 'md-grp';
    // Bugün and Asistan look at the whole company, they are not modules: on top without a heading; the modules follow under theirs (decision 468)
    kutu.innerHTML = MOD.map((m, k) => (m.k === 'portfoy' ? '<div class="sb-grp" aria-hidden="true">Modüller</div>' : '') +
      (m.yakinda
        ? '<span class="nv" style="opacity:.55;cursor:default" title="' + m.ad + ': hazırlanıyor">' + ic(m.i) + '<span>' + m.ad + '</span><em>Yakında</em></span>'
        : '<a class="nv"' + (m.yonetici ? ' data-yon' + (rolYon() ? '' : ' hidden') : '') + ' data-md="' + k + '" href="' + m.href + '" title="' + m.ad + '" style="text-decoration:none' + '' + '"' + (m.yeni ? ' target="_blank" rel="noopener"' : '') + '>' + ic(m.i) + '<span>' + m.ad + '</span></a>')).join('') +
      '<div class="sb-grp" aria-hidden="true">' + ({ portfoy: 'Portföy', tasima: 'Numara Taşıma', omni: 'Omnichannel' }[sayfa] || 'Tahsilat') + '</div>';
    nav.prepend(kutu);
    // A link to a screen of the page we are already on switches the screen instead of reloading.
    kutu.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-md]'), m = a && MOD[a.dataset.md];
      if (m && m.v && m.sayfa === sayfa && ac(m.v)) e.preventDefault();
    });
  };
  // One look for every module (owner, 14 Dec 2026): the website's colours (dijital-santral-web src/styles/tokens.css), clearer small text at night, one text-size scale.
  // ponytail: applied here, over each page's own stylesheet, so the three pages cannot drift apart;
  // move these values into the pages' stylesheets if the pages are ever merged into one.
  // 16 Dec 2026 (owner, decision 673): lighter cream, darker text everywhere.
  const GUN = '--bg:#F6F6EE;--surface:#FFFFFF;--line:#E3E2D6;--fg:#15223B;--muted:#455671;--quiet:#596985;--idle-soft:#EDEDE2;--send:#6045B4;--send-fg:#FFFFFF;--send-soft:#ECE8F8;--tk1:#4361EE;--tk2:#6045B4;--tk3:#8a5a00;--tk4:#9B5DE5';
  // Night: the panel's own softer navy (owner, 14 Dec 2026: the website's night blue was too dark for all-day work); small text stays the brighter tone.
  const GECE = '--bg:#0E1B2E;--surface:#16263B;--line:#31455F;--fg:#F7F9FE;--muted:#C2CFE3;--quiet:#A8B9D1;--idle-soft:#1d2c44;--send:#B9A6FF;--send-fg:#101A32;--send-soft:#2A2850;--tk1:#00BBF9;--tk2:#B9A6FF;--tk3:#e9b866;--tk4:#9B5DE5';
  // ONE text scale for every module (v5 standard, owner's brief 23 Dec 2026, decision 665; it replaces decision 461). Roles, size / line, weight:
  // page 28/36 400 · section 20/28 500 · title 16/24 500 · body and field 16/24 400 · data, column, label 14/20 400 · control 14/20 500 ·
  // meta 13/18 400 · count 24/32 500 · total 32/40 500. Only Google Sans 400 and 500 are drawn: heavier weights in page stylesheets become 500.
  // Letter spacing is normal everywhere. Old sizes map as 12→13, 13 and 14→14, 16→16, 20→24, 28→32; the role rules below set the rest.
  // font-size:0 hides a label on purpose (group names in the narrow menu) and is left alone.
  // Page stylesheets may say other sizes: they are rounded to this scale here. Do not set sizes per module.
  const BOLCEK = [[12.2, 13], [15.2, 14], [18.5, 16], [22, 20], [26, 24], [30, 28], [99, 32]];
  const gorunum = () => {
    const boy = (kurallar) => { for (const k of kurallar) {
      if (k.cssRules && !k.style) { boy(k.cssRules); continue; }
      const m = k.style && /^([\d.]+)px$/.exec(k.style.fontSize);
      if (m && +m[1] > 0) { const n = BOLCEK.find((x) => m[1] <= x[0])[1]; if (n != m[1]) k.style.setProperty('font-size', n + 'px', k.style.getPropertyPriority('font-size')); }
      if (k.style) { const w = k.style.fontWeight; if (w === 'bold' || +w >= 600) k.style.setProperty('font-weight', '500', k.style.getPropertyPriority('font-weight'));
        if (k.style.textTransform === 'uppercase') k.style.setProperty('text-transform', 'none', k.style.getPropertyPriority('text-transform'));
        if (k.style.letterSpacing && k.style.letterSpacing !== 'normal') k.style.setProperty('letter-spacing', 'normal', k.style.getPropertyPriority('letter-spacing'));
        if (/tabular-nums/.test(k.style.fontVariantNumeric) && !k.style.fontWeight) k.style.setProperty('font-weight', '500');
        if (k.style.padding === '16px 18px') k.style.setProperty('padding', '16px', k.style.getPropertyPriority('padding')); }
      if (k.cssRules && k.cssRules.length) boy(k.cssRules);
    } };
    // Numara Taşıma: drop the looks Tahsilat does not have (list made by build_web.py), when the whole rule is about that element.
    const sil = window.dsStilSil || [];
    if (sil.length) for (const s of document.styleSheets) try { for (const k of s.cssRules) {
      if (!k.selectorText || !k.style) continue;
      const sec = k.selectorText.split(',').map((x) => x.trim().replace(/\s+/g, ' '));
      for (const [se, oz] of sil) if (sec.length === 1 && sec[0] === se) k.style.removeProperty(oz);
    } } catch {}
    for (const s of document.styleSheets) try { if (s.ownerNode && (s.ownerNode.id === 'ds-kalin' || /kalip\.css/.test(s.href || ''))) continue; boy(s.cssRules); } catch {} // a font stylesheet from another site cannot be read: skip it
    // ONE THEME (owner's brief, 23 Dec 2026, decision 663; the Kasa screen is the measure). Main accent teal (--tk1), second accent purple
    // (--tk2). Every summary tile and section card carries the teal accent; purple marks the second of two things side by side. Green is
    // money that came in, amber a warning or something ending, pink an alarm: never decoration. No rotating colours. Amounts stay plain.
    // The purple-pink light edge (KUTU, ISIK) and the gradient on main buttons and the chosen menu row are untouched.
    const TK = '.wrap :is(.ds-serit,.gd-ozet3,.ot-kpi)>.ds-kutu', KT = '.wrap button.kutu:is(.stat,.opbtn)', BL = '.wrap :is(.kart,.pf-kart,details.ist-bol):not(#vGid *):not(.kart .kart):not(.pf-kart .pf-kart)';
    const don = (s) => s + '{--tkr:var(--tk1)}';
    const st2 = document.createElement('style'); st2.id = 'ds-bolum';
    // CALM (decision 664, owner 23 Dec 2026: "everywhere is teal, my eyes are tired"): tiles and section cards are plain again, no coloured
    // edge, no tint, labels in the muted ink. Teal is kept for what is chosen, for charts and progress bars and for the small title square.
    st2.textContent = don(TK) + don(KT) + don(BL) +
      '.wrap :is(details.kart,details.ist-bol):not(#vGid *)[open]>summary{background:color-mix(in srgb,var(--fg) 3%,var(--surface))}' +
      '.wrap .pf-kart>h3 .bi i{background:var(--muted)}' +
      // Omnichannel draws its own selected row and plain cards (approved layout, decisions 665-668)
      '';
    document.head.appendChild(st2);
    // Headings are Bold (owner, 23 Dec 2026, decision 678: "headings must be bold, they run into the normal text"). The page title is Medium.
    // Kept in its own sheet so the weight rounding in gorunum() leaves it alone. Text is never forced into capitals (same decision).
    st3 = document.createElement('style'); st3.id = 'ds-kalin';
    st3.textContent = '.wrap.wrap.wrap :is(h1,h2,h3,h4,.bolum,.tz-b>h2,.rh>h2,summary>b,summary>h3,summary>h4,.lsum>b,.pf-kart>h3,.row-head h2,.hk-t>b){font-weight:700}' +
      '.wrap.wrap.wrap details.kart.kart>summary>b{font-weight:700}.mhead .mod.mod.mod{font-weight:500}' +
      '.wrap.wrap.wrap button.kutu b,.wrap.wrap.wrap :is(.an-k,.top,.tar,.lv,.lsum,.kim)>:is(b,a),.wrap.wrap.wrap .lsum b,.wrap #vList .lsum .lv b,.wrap.wrap.wrap.wrap .gd-kasa .top b,.wrap.wrap.wrap.wrap tr.son td,.wrap.wrap.wrap :is(.gd-bas,.gd-kasa) span>b,.wrap.wrap.wrap tr.son td{font-weight:700}' +
      // Omnichannel draws the same roles with its own elements: message heading, job summary values, the firm name of a list row
      (sayfa === 'omni' ? '.wrap.wrap.wrap :is(.ic>header>span,.o-oz5 strong,.o-sat>b){font-weight:700}.wrap.wrap.wrap .ic>header>span>small{font-weight:400}' : '');
    // The selectors carry one more .wrap than the role rules, so they win wherever the sheet sits. On 23 Dec they had the same weight, the role
    // sheet came later, and only headings no other rule touched (Portföy's) came out bold: the owner saw the modules disagree. The weight
    // audit (every text of 16px or more must be 700, the page name 500) is run on all modules before publishing (decision 681).
    const st = document.createElement('style');
    st.textContent = '@media (prefers-color-scheme: light){:root:root:not([data-theme="dark"]){' + GUN + '}}:root:root[data-theme="light"]{' + GUN + '}' +
      '@media (prefers-color-scheme: dark){:root:root:not([data-theme="light"]){' + GECE + '}}:root:root[data-theme="dark"]{' + GECE + '}' +
      'body{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}' +
      // the modules' own Asistan rows: kept in the page (the one above opens Tahsilat's through it) but out of sight
      '.sb-brand .sb-t:not(.ds-crm){display:none!important}.sb-brand .sb-t.ds-crm{display:block!important}.app.dar .sb-brand .sb-t.ds-crm{display:none!important}' +
      '.ds-geri{grid-column:1/-1;justify-self:start;align-self:flex-start;border:none!important;background:none!important;box-shadow:none!important;color:var(--muted);cursor:pointer;font:inherit;font-size:13px;padding:4px 0!important;width:auto}.ds-geri:hover{color:var(--fg)}' +
      // the selected menu row reads white on the gradient, the same as a hovered one, day and night (owner, 14 Dec 2026)
      '.side .nv[aria-current=true],.side .nv[aria-current=true]>span,.side .nv[aria-current=true]>svg,.side a.nv:hover,.side button.nv:hover{color:#fff!important}' +
      // the open module looks like the open screen below it, so it is clear where one is; while Bugün or Asistan is open, the screen underneath is not lit (decision 473)
      '.side .md-grp a.nv.ds-on,.side .md-grp a.nv.ds-on :is(span,svg){color:#fff!important}.side .md-grp a.nv.ds-on{font-weight:500;background:var(--gecis)}' +
      '.ds-ustte .side .sb-nav>.nv[aria-current=true]:not(:hover),.ds-ustte .side .sb-nav>.nv[aria-current=true]:not(:hover)>:is(span,svg){color:var(--fg)!important}.ds-ustte .side .sb-nav>.nv[aria-current=true]:not(:hover){background:none;font-weight:500}' +
      '.sb-act #tema,.sb-act #gizle,.sb-act #btnSablon,.sb-act #btnAyar,.sb-act #pfTema,.sb-act a.nv[href="./"]{display:none!important}' +
      '' +
      // v5 text roles (decision 665): the same kind of text is the same size, weight and ink in every module
      '.wrap.wrap{font-size:.875rem;line-height:1.4286;font-synthesis:none}.wrap.wrap :is(small,sub,sup,time){font-size:.8125rem;line-height:1.3846}.wrap.wrap :is(small,time){color:var(--quiet,var(--muted))}' +
      '.wrap.wrap :is(b,strong):not(.ds-kutu>b){font-weight:500}' +
      '.wrap.wrap :is(h1,h2,.bolum){font-size:1.25rem;line-height:1.4;font-weight:500}.wrap.wrap :is(h3,h4,.tz-b>h2,.rh>h2,summary>b){font-size:1rem;line-height:1.5;font-weight:500}' +
      // one list look (decision 694): a closed row's name is 14/20 bold, its side padding 16; an open row is a card and keeps the card title size
      '@media (min-width:900px){.wrap.wrap :is(.gd-2,.gb3,#istOz,#vHat,.adimlar,.hl-wrap){gap:16px}.wrap.wrap #v{gap:16px}}' +
      // ONE card header everywhere (owner, 23 Dec 2026, decision 698): title 16/24 bold, the line under it 13/18 quiet. These cards had 14 and medium.
      '.wrap.wrap.wrap :is(.adm .bs>b,.takvim>.ad>b,.pf-kart>b:first-child,.gd-ne>div>b){font-size:16px;line-height:24px;font-weight:700}.wrap.wrap.wrap :is(.adm .sy,.takvim>.ad>span){font-size:13px;line-height:18px;font-weight:400;color:var(--quiet,var(--muted))}' +
      // explanations of how a screen works are gone (same decision: "I will ask if I need it"); data lines and real warnings stay
      '.wrap :is(.adm .ac,details.tz-not,.gd-yukn>p,.sub.kural,.gd-ne>div>span){display:none!important}' + // one gap between stacked boxes on desktop: 16 (it was 10, 12 or 14 in these groups)
      '.wrap.wrap :is(.gl>.r,.ot-lst>.ot-s,.as-l>.as-f){padding-top:10px;padding-bottom:10px}.wrap.wrap :is(.gl>.r>.a,.ot-s>.ad>b,.as-f>span:first-child){font-size:14px;line-height:20px;font-weight:700}' + // rows inside a card (decision 696): same height rhythm and a bold row name, like the customer lists
      '.wrap.wrap .list>.row:not(.acik) h2{font-size:14px;line-height:20px}.wrap.wrap .list>.row:not(.acik){padding-left:16px;padding-right:16px}.wrap.wrap .list>.row>b:first-child,.wrap.wrap .list>.row>span:first-child>b:first-child,.wrap.wrap .pf-mt .tbl td>b:first-child{font-weight:700}' +
      '.wrap.wrap :is(h1,h2,h3,h4,.bolum,summary>b,th,label){color:var(--fg);-webkit-text-fill-color:currentColor;text-shadow:none}' +
      '' +
      '.wrap.wrap :is(.gd-kasa .top b){font-size:2rem;line-height:1.25;font-weight:500}.wrap.wrap :is(td,th){font-size:.875rem;line-height:1.4286}.wrap.wrap th{font-weight:400}' +
      '.wrap.wrap :is(button,.btn,select):not(.ds-dugme):not(.ds-cip):not(.ds-sekme):not(.ds-simge):not(.ds-bag):not(.ds-kutu):not(.nv):not(.link):not(.sf):not([class^="o-"]){font-size:.875rem;line-height:1.4286;font-weight:500}' +
      '.wrap.wrap :is(input,textarea):not([type=checkbox]):not([type=radio]):not([class^="o-"]){font-size:1rem;line-height:1.5;font-weight:400}' +
      '.side .nv{font-size:.875rem;line-height:1.4286}' +
      '.wrap.wrap details.kart.kart>summary>b{font-size:1rem!important;line-height:1.5!important}.wrap.wrap button.kutu b{line-height:1.3333}.wrap.wrap .pf-kart{padding:16px}.wrap.wrap.wrap th{font-weight:500}.wrap.wrap.wrap :is(small,time){font-weight:400}' +
      '.wrap.wrap button.link{font-size:.875rem;line-height:1.4286;font-weight:500}' +
      // v5 spacing: 24px between sections, main buttons at least 40px high, six tiles as 6 / 3 / 2 / 1 equal columns (never 5+1); .ds-alti is set by altiKutu()
      '.wrap.wrap{gap:24px}.wrap.wrap :is(.btn.primary,button.primary,a.btn.primary){min-height:40px}' +
      // six tiles in 6, 3, 2 or 1 equal columns: the rule itself is in kalip.css (.ds-serit.ds-alti); altiKutu() below only marks the strips
      // number tiles are one strip with thin lines, plain secondary buttons: the same in every module (Tahsilat has it in its own stylesheet)
      (sayfa !== 'tahsilat' ? '' : '') +
      // Side menu: opening and closing it moves nothing (decision 466). The "d" of the wide and the small logo is drawn at the same size and
      // place, icons keep their column, group names and their thin line take the same height; only the width and the words change.
      '@media (min-width:900px){' +
      '.app.app{--yan:296px}.app.app.dar{--yan:76px}.ds-hazir .app.app{transition:grid-template-columns .24s cubic-bezier(.22,1,.36,1)}' +
      '.app.app .side{padding:14px 12px 16px;gap:10px;overflow-x:hidden}' +
      '.app.app .side .sb-brand{position:relative;display:block;height:56px!important;min-height:56px!important;padding:0!important;margin:0 -12px;border-radius:0;flex:none}' +
      '.app.app .side .sb-brand .sb-top{position:static;display:block}.app.app .side .sb-brand .tog{display:none}' +
      '.app.app .side .sb-brand img{position:absolute;max-width:none!important;transition:opacity .16s ease-out}' +
      '.app.app .side .sb-brand img.lg{left:17.1px;top:4px;height:34px!important}.app.app .side .sb-brand img.sm{left:15.6px;top:2.2px;height:31.6px!important}' +
      '.app.app .side .sb-brand img.l{display:var(--dl)!important}.app.app .side .sb-brand img.d{display:var(--dd)!important}' +
      '.app.app:not(.dar) .side .sb-brand img.sm,.app.app.dar .side .sb-brand img.lg{opacity:0}' +
      '.app.app .side .sb-brand .sb-t.ds-crm{position:absolute;left:18px;top:42px;margin:0;width:auto;visibility:visible;line-height:14px;font-size:12px;font-weight:500;letter-spacing:.06em;text-align:left;display:block!important;opacity:1!important;background:var(--gecis);-webkit-background-clip:text;background-clip:text;color:transparent!important}' +
      '.md-grp{padding-top:8px}.app.app .side .nv,.app.app.dar .side .nv{justify-content:flex-start;padding:8px 10px 8px 15px;white-space:nowrap}.app.app .side .nv svg{flex:none}' +
      '.app.app .side .sb-grp,.app.app.dar .side .sb-grp{box-sizing:border-box;height:32px;margin:0;padding:13px 0 0 15px;border:0;font-size:12px;line-height:15px;font-weight:500;letter-spacing:.06em;text-transform:none;color:var(--muted);white-space:nowrap;overflow:hidden}' +
      '.md-grp .nv[hidden]{display:none!important}' +
      '.app.app.dar .side .sb-grp{color:transparent;background:linear-gradient(var(--line),var(--line)) 14px 18px/23px 1px no-repeat}.app.app .side .sb-grp:has(+ .nv[hidden]){display:none}' +
      // One slim top row: Geri, the module's name in regular Google Sans like the mail card, and the tools; no title band pushing the page down (decisions 466, 467).
      '.wrap.wrap,.app.dar .wrap.wrap{padding-top:14px;padding-left:24px;padding-right:24px}' /* v5: page edge 24px, given once here; 16px on the phone layout below (starts at 899px, decision 529) */ +
      '.mhead.mhead{display:flex!important;flex-wrap:nowrap;align-items:center;gap:8px;height:36px;min-height:36px;margin:0}.mhead>.ph,.mhead>span:empty{display:none!important}' +
      '.mhead>.mod{order:-1;margin-left:var(--geri,0px);line-height:36px;transition:margin-left .2s cubic-bezier(.22,1,.36,1)}.mhead>.sag{margin-left:auto}' +
      '}' +
      '.mhead .mod.mod{font-family:"Google Sans",var(--sans);font-size:1.75rem!important;line-height:1.2857;font-weight:400;letter-spacing:normal;background:none;padding-bottom:0;text-align:left;color:var(--fg)}' +
      '@media (prefers-reduced-motion:reduce){.ds-hazir .app.app,.app.app .side .sb-brand img,.mhead>.mod{transition:none}}' +
      (sayfa === 'portfoy' ? '#v{display:flex;flex-direction:column;gap:14px}#v>*{margin-top:0;margin-bottom:0;min-width:0}#v>.pf-geri{align-self:flex-start}' : '') +
      // ONE box size for every module (owner, 16 Dec 2026, decision 471; Numara Taşıma's İstatistik is the measure): corner 10, inner space 16 by 18,
      // a closed section's row 14 by 18, title 14, second line 12. Tahsilat has the same numbers in giderler/temiz.css, Bugün in ana.html.
      '.wrap.wrap :is(.kart,.kutu,.adm,.hero,.lsum,.list,.note,.pf-kart,.pf-is,.pf-tw,.pf-ad,.mpanel,.nums,.dag,.ot-uyari,.gd-liste,.gd-hg,details.hk,details.hl-g){border-radius:10px}' +
      '@media (min-width:900px){.wrap.wrap :is(.hero,.pf-kart,.pf-is,.lsum,.adm,.kutu){padding:16px}.wrap.wrap details.hk>summary{padding:14px 16px}.wrap.wrap details.hk .hk-ic{padding-left:18px;padding-right:18px}}' +
      (sayfa === 'omni' ? ':root{--r:10px!important}.wrap.wrap :is(.o-b,.o-icnot,.o-kart){border-radius:10px}' : '') +
      // a box lights up with a hair-thin line in the logo's blue to pink when the pointer comes near (owner, decision 472). --kp is the share of colour
      // in the border; registered so it can fade, not inherited so inner boxes stay plain. Only the innermost box under the pointer lights up.
      '@property --kp{syntax:"<percentage>";inherits:false;initial-value:0%}@property --mx{syntax:"<length>";inherits:false;initial-value:140px}@property --my{syntax:"<length>";inherits:false;initial-value:0px}' +
      '.wrap.wrap ' + KUTU + '{border:1px solid transparent;background:linear-gradient(var(--surface),var(--surface)) padding-box,' + ISIK('var(--line)') + ' border-box;transition:--kp .24s ease-out}' +
      '' +
      // the tile's own light edge. This rule was lost in a rewrite on 23 Dec 2026 and the tiles went dark; the hover check now tests it (decision 679)
      // The light edge of a tile in a strip is drawn in ONE place now: kalip.css (.ds-serit > .ds-kutu::after). Do not add a copy here: on 23 Dec 2026 a
      // leftover copy with opacity:0 outranked the pattern's hover rule and every tile went dark again; kutu-isik.mjs tests it (decisions 679, 689).
      '.wrap.wrap :is(.list>.row,.gd-liste>.gd-r){background:linear-gradient(var(--surface),var(--surface)) padding-box,' + ISIK('var(--surface)') + ' border-box}' +
      // Colour (owner, 20 Dec 2026, decision 536): the İşler section of Portföy is the measure. One role, one colour in every module: the chosen
      // filter is teal (as "Bana Düşenler"), the main action keeps the purple gradient, notes are soft amber / lilac / teal pills, and green
      // is ONLY for money that came in (set on those figures in the pages; counts and other numbers stay in the text colour).
      ':is(.wrap,dialog) :is(.chip,.pf-btn.chip)[aria-pressed=true],:is(.wrap,dialog) .pf-btn.chip.ana{background:var(--send,#0e8f9a)!important;color:var(--send-fg,#fff)!important;border-color:var(--send,#0e8f9a)!important;font-weight:500}' +
      // the same thin blue-to-pink line on every bordered button, and the purple of that line on every field, when the pointer is on it (owner, decision 537)
      '@media (hover:hover) and (pointer:fine){:is(.wrap,dialog) :is(.pf-btn:not(.ana):not(.primary),.btn:not(.primary),button.sm,.xls,.chip:not([aria-pressed=true]),.o-btn:not(.main),.gd-filt>button:not(.primary),button:not([class]),.kutu.opbtn,.kutu.stat,.send,button.act,.gd-bolb,button.g,.ot-gun>button):not(:disabled):hover{border-color:transparent!important;color:var(--fg)!important;background:linear-gradient(var(--surface),var(--surface)) padding-box,linear-gradient(90deg,#5470fe,#a66ce6 50%,#ff66c4) border-box!important}' +
      ':is(.wrap,dialog) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea):not(:disabled):hover{border-color:#a66ce6}}' +
      // Omnichannel's own buttons keep their dark ground on hover, so their text must not take the dark-on-gradient colour of the page's generic hover rule (it vanished at night)
      ':is(.wrap,dialog) :is(.o-kb:not([aria-pressed=true]),.o-btn:not(.main),.o-ikb,.o-icb:not([aria-pressed=true]),.o-menu>div button):not(:disabled):hover{color:var(--fg)!important}:is(.wrap,dialog) :is(.o-kb[aria-pressed=true],.o-lnk):hover{color:var(--send)!important}:is(.wrap,dialog) .o-icb[aria-pressed=true]:hover{color:var(--warn)!important}' +
      '.lsum .odf button[aria-pressed=true]{background:var(--send,#0e8f9a)!important;border-color:var(--send,#0e8f9a)!important;color:var(--send-fg,#fff)!important}' +
      // kalip.css lights a hovered ds-bolum by itself; it cannot know the older boxes listed in KUTU, so this line keeps a section dark while the
      // pointer is on any lit box inside it (only the innermost lights). Published 141 missed this; icice.mjs tests it (decision 691).
      '.wrap.wrap .ds-bolum:has(' + KUTU + ':hover),.wrap.wrap .ds-bolum:has(.ds-kutu:hover){--kp:0%}' +
      '@media (hover:hover) and (pointer:fine){.wrap.wrap ' + KUTU + ':hover:not(:has(' + KUTU + ':hover)):not(:has(.ds-kutu:hover)){--kp:100%}.wrap.wrap :is(.adm:hover>.tz-o,.tz-b:hover>.tz-o,summary:hover .ok,summary:hover .iso){border-color:#a66ce6}}' +
      // the step that is active now stays lit; its light goes to the box the pointer is on and comes back after
      '.wrap.wrap .adm.adm.on{--kp:100%}.wrap.wrap:has(.adm:not(.on):hover) .adm.adm.on{--kp:0%}' +
      '@media (prefers-reduced-motion:reduce){.wrap.wrap ' + KUTU + '{transition:none}}' +
      // inside the panel the shell's own Geri is the only one shown; the card's button stays for the trail (decision 459)
      (icte ? '.row.acik>.ds-geri,.pf-geri{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%);padding:0!important;margin:0!important}' : '') +
      (sayfa === 'tasima' ? ':is(.wrap,dialog) :is(button.sm,.btn):not(.ds-dugme):not(.ds-cip):not(.ds-sekme):not(.ds-simge):not(.ds-bag):not(.primary):not(.tog):not(.link):not(.nv):not(.sf):not(.tab):not(.chip):not(.ds-kutu):not([data-op]):not(.ds-geri):not(.ok){background:var(--surface)!important;border:1px solid var(--line)!important;color:var(--fg)!important;border-radius:9px}:is(.wrap,dialog) :is(button.sm,.btn):not(.ds-dugme):not(.ds-cip):not(.ds-sekme):not(.ds-simge):not(.ds-bag):not(.primary):not(.tog):not(.link):not(.nv):not(.sf):not(.tab):not(.chip):not(.ds-kutu):not([data-op]):not(.ds-geri):not(.ok):not(:disabled):hover{background:var(--idle-soft)!important;border-color:var(--muted)!important}' : '') +
      (sayfa === 'portfoy' ? ':is(.wrap,dialog) .pf-btn:not(.ds-dugme):not(.ds-cip):not(.ds-sekme):not(.ds-simge):not(.ds-bag):not(.primary):not(.tog):not(.link):not(.nv):not(.sf):not(.tab):not(.chip):not(.ds-kutu):not(.gd-bolb):not(.ds-geri){background:var(--surface);border:1px solid var(--line);color:var(--fg);border-radius:9px}:is(.wrap,dialog) .pf-btn:not(.ds-dugme):not(.ds-cip):not(.ds-sekme):not(.ds-simge):not(.ds-bag):not(.primary):not(.tog):not(.link):not(.nv):not(.sf):not(.tab):not(.chip):not(.ds-kutu):not(.gd-bolb):not(.ds-geri):not(:disabled):hover{background:var(--idle-soft);color:var(--fg);border-color:var(--muted)}' : '') +
      // every screen uses the full width, like Omnichannel (owner, 16 Dec 2026); below 900px the pages' own phone layout stays
      '@media (min-width:900px){.wrap.wrap{max-width:none}}' +
      '@media (min-width:1400px){}' +
      // Phone (decision 528): the menu is closed, a tap on the three lines opens it full width with its words; one slim bar on top with
      // the screen's name; Geri sits in that bar (drawn by the shell), nothing floats over the page; filter rows wrap instead of being cut.
      '@media (max-width:899px){' +
      '.app.app:not(.mAcik) .side{display:none!important}.app.app.mAcik .side{width:min(88vw,330px)!important}' +
      '.wrap.wrap,.app.dar .wrap.wrap{padding-top:0!important;padding-left:max(16px,env(safe-area-inset-left,0px))!important;padding-right:max(16px,env(safe-area-inset-right,0px))!important;gap:18px}' +
      '.mhead.mhead{display:flex!important;position:sticky;top:0;z-index:14;flex-wrap:nowrap;align-items:center;gap:2px;height:48px;min-height:48px;margin:0 -16px 4px;padding:0 8px;background:var(--bg);border-bottom:1px solid var(--line)}' +
      '.mhead>.ph,.mhead>span:empty,.mhead img,.mhead #kur{display:none!important}' +
      '.mhead #mMenu{display:flex!important;flex:none;width:44px;height:44px;align-items:center;justify-content:center;border:0;background:none;color:var(--fg);border-radius:10px;padding:0}' +
      '.mhead .mod.mod{order:0;flex:1;min-width:0;margin-left:var(--geri,0px);font-size:1.25rem!important;font-weight:500;letter-spacing:normal;line-height:48px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.mhead>.sag{margin-left:auto;display:flex;flex:none;align-items:center;gap:0}.mhead>.sag .tog{width:40px;height:44px;display:flex!important;align-items:center;justify-content:center;padding:0}' +
      // CRM-DEV-MOBILE-UI-01 (decision 530): filter rows are ONE line that scrolls sideways; group headers keep amount and arrow on the
      // first line; a firm's name is written once; fields are 16px so iOS does not zoom; fewer icons in the bar while Geri is there.
      ':is(#chips,.gd-cips){display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;gap:8px!important;margin-inline:-16px!important;padding:0 28px 4px 16px!important;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent)}' +
      ':is(#chips,.gd-cips)::-webkit-scrollbar{display:none}:is(#chips,.gd-cips) .chip{flex:0 0 auto;white-space:nowrap;height:34px;padding:0 14px!important;display:inline-flex;align-items:center;gap:6px;font-size:13px}' +
      'details.gd-acil>summary:has(>.v){display:grid!important;grid-template-columns:auto minmax(0,1fr) auto 20px;column-gap:10px;row-gap:0;align-items:center}' +
      'details.gd-acil>summary:has(>.v)>.gd-dot{grid-column:1;grid-row:1/3}details.gd-acil>summary:has(>.v)>b:not(.v){grid-column:2;grid-row:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      'details.gd-acil>summary:has(>.v)>span:not(.ok){grid-column:2;grid-row:2;font-size:12px!important;line-height:1.3;white-space:nowrap}' +
      'details.gd-acil>summary:has(>.v)>.v{grid-column:3;grid-row:1/3;margin:0!important;white-space:nowrap;font-variant-numeric:tabular-nums;text-align:right}' +
      'details.gd-acil>summary:has(>.v)>.ok{grid-column:4;grid-row:1/3;margin:0!important;justify-self:center;flex:none}' +
      'summary.gd-alt{display:grid!important;grid-template-columns:minmax(0,1fr) auto 20px;column-gap:10px;align-items:center}summary.gd-alt>span{grid-column:1;grid-row:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}summary.gd-alt>small{grid-column:1;grid-row:2;white-space:nowrap}' +
      'summary.gd-alt>b{grid-column:2;grid-row:1/3;margin:0!important;white-space:nowrap;font-variant-numeric:tabular-nums;text-align:right}summary.gd-alt>.ok{grid-column:3;grid-row:1/3;margin:0!important;justify-self:center}' +
      '.gd-filt:has(>button[data-ga="alt-hepsi"]){display:grid;grid-template-columns:1fr 1fr;gap:8px}.gd-filt:has(>button[data-ga="alt-hepsi"])>button{margin:0!important;min-height:42px;white-space:nowrap}' +
      ':is(.wrap.wrap,dialog) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),select,textarea){font-size:17px!important}.wrap.wrap input[type=search]{min-height:44px}' +
      '.row-head h2{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.row-head{display:grid!important;grid-template-columns:minmax(0,1fr) 20px;column-gap:10px;row-gap:6px;align-items:center}.row-head>.rh{grid-column:1;grid-row:1}.row-head>.sd{grid-column:1;grid-row:2;justify-content:flex-start;margin:0!important;padding-left:0!important}.row-head>.ok{grid-column:2;grid-row:1/3;align-self:center;justify-self:end}' +
      // the day / night button stays in the phone bar next to Geri, and is also a row of the open menu (owner, 25 Dec 2026: "açık renk yapamıyorum, dönmüyor")
      '.sb-act.sb-act :is(#tema,#pfTema){display:flex!important}.wrap.wrap .bar>input{min-width:0;flex:1 1 0}' +
      // air on the phone (owner: "ekranlar çok sıkışık", decision 535): wider side margins, more room between and inside boxes
      '' +
      '.wrap.wrap :is(.gd-kasa,.lsum,.hero,.pf-kart,.pf-is,.adm,.kutu){padding:18px 16px}.wrap.wrap details:is(.hk,.gd-acil,.ist-bol,.io-l10)>summary{padding-top:16px;padding-bottom:16px}.wrap.wrap :is(#v,#vList,.gd-sayfa,#vIst,#vOzet)>*+*{margin-top:4px}' +
      (sayfa === 'omni' ? '' : '.wrap.wrap{padding-bottom:calc(48px + env(safe-area-inset-bottom,0px))!important}') +
      '}' +
      // phone: a pop-up window is a sheet as wide as the screen, rising from the bottom; a long one fills the screen and scrolls inside
      '@media (max-width:620px){dialog[open]{box-sizing:border-box;width:100%!important;max-width:100%!important;max-height:100dvh!important;margin:auto 0 0!important;border-radius:16px 16px 0 0!important}}' +
      '.sb-nav>.nv[data-v="asistan"]{display:none!important}' +
      // a name is written once on every width: a line that only repeats the card's title is not shown (design standards, decision 532)
      '.row-head .ayni{display:none!important}' +
      // Numara Taşıma's chip row is replaced by the drop-down beside the search, as in Portföy (decision 534)
      (sayfa === 'tasima' ? '#chips.chips{display:none!important}' : '') +
      // the menu group labels, for the page whose stylesheet has no .sb-grp (Numara Taşıma)
      (sayfa !== 'tasima' && sayfa !== 'omni' ? '' : '.md-grp .sb-grp{margin:8px 14px;font-size:0;border-top:1px solid var(--line)}' +
        '@media (min-width:900px){.md-grp .sb-grp{margin:12px 10px 4px;border:0;font-size:12px;font-weight:500;letter-spacing:.06em;text-transform:none;color:var(--muted);overflow:hidden;white-space:nowrap}.app.dar .md-grp .sb-grp{margin:8px 14px;font-size:0;border-top:1px solid var(--line)}}');  // narrow menu: a thin line, like the other pages
    document.body.append(st);
  };
  // Under the logo every module says "CRM" (owner, 14 Dec 2026). The page's own subtitle stays in the page, hidden
  // (Tahsilat reads it for its top title), and a "CRM" label takes its place.
  // The module's name stands right after the panel's Geri button; --geri is the room that button takes.
  const geriYeri = () => {
    // an English word: capitals without the Turkish dotted İ
    if (sayfa === 'omni') document.querySelectorAll('.mhead .mod, .side .sb-grp').forEach((e) => { if (/omnichannel/i.test(e.textContent)) e.lang = 'en'; });
    const g = kabuk && kabuk.document.getElementById('dsGeri'); if (!g) return;
    const yaz = () => { document.documentElement.style.setProperty('--geri', (g.offsetWidth ? g.offsetWidth + (matchMedia('(max-width:899px)').matches ? 8 : 18) : 0) + 'px'); document.documentElement.classList.toggle('ds-gerili', g.offsetWidth > 0); };
    // phone: the chosen filter is brought into sight in its one-line row
    document.addEventListener('click', (e) => { if (!e.target.closest || !e.target.closest('#chips,.gd-cips,.side') || !matchMedia('(max-width:899px)').matches) return; setTimeout(() => document.querySelectorAll(':is(#chips,.gd-cips) .ds-cip[aria-pressed=true]').forEach((c) => { if (c.offsetParent) c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }), 80); });
    matchMedia('(max-width:899px)').addEventListener('change', yaz);
    // a screen of this page picked from the menu while Bugün or Not Defterim covers it: uncover the page
    document.addEventListener('click', (e) => { if (bugunAcik && kabuk.dsBugun && e.target.closest && e.target.closest('.side') && !e.target.closest('.md-grp') && e.target.closest('.nv[data-v], .sf')) kabuk.dsBugun(false); }, true);
    // phone: a tap on a module row (links, not buttons) closes the open menu like the page's own rows do
    document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.md-grp a') && document.querySelector('.app.mAcik')) { const mb = document.getElementById('mBack'); if (mb) mb.click(); } }, true);
    yaz(); new ResizeObserver(yaz).observe(g, { box: 'border-box' });
    requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ds-hazir')));  // no opening animation on the first paint
  };
  const altYazi = () => {
    const e = document.querySelector('.sb-brand .sb-t'); if (!e || document.querySelector('.ds-crm')) return;
    const c = document.createElement('span'); c.className = 'sb-t ds-crm'; c.textContent = 'CRM';
    e.after(c);
  };
  // Clicking the logo narrows / widens the side menu on a computer. Tahsilat and Numara Taşıma do this themselves;
  // Portföy's page does not, so it is done here. The choice is kept in "menuDar", the key the other pages already use,
  // and followed by every module (also when it is changed in another one).
  const menuDar = () => {
    const app = document.getElementById('app'), logo = document.querySelector('.sb-brand'); if (!app || !logo) return;
    const genis = () => matchMedia('(min-width:900px)').matches;
    const uygula = () => { let d = false; try { d = localStorage.getItem('menuDar') === '1'; } catch {} app.classList.toggle('dar', d && genis()); };
    if (sayfa === 'portfoy') {
      uygula();
      logo.style.cursor = 'pointer';
      logo.addEventListener('click', (e) => {
        if (!genis() || e.target.closest('button')) return;
        try { localStorage.setItem('menuDar', app.classList.contains('dar') ? '0' : '1'); } catch {}
        uygula();
      });
      matchMedia('(min-width:900px)').addEventListener('change', uygula);
    }
    addEventListener('storage', (e) => { if (e.key === 'menuDar') uygula(); });
  };
  // folded menu: a row tells its name on hover. The open menu already shows the names, so there (and where the page draws its own name window, #fy) the
  // browser's yellow tip is taken off: it stayed behind over the rows above (owner, 31 Dec 2026, decision 894)
  document.addEventListener('mouseover', (e) => {
    const n = e.target.closest && e.target.closest('.side .nv'); if (!n) return; const ad = (n.querySelector('span') || n).textContent.trim();
    if (n.title) { n.dataset.t = n.title; if (!ad) n.setAttribute('aria-label', n.title); n.removeAttribute('title'); }
  }, true);
  // An open firm card always has a "← Geri" button at its top, as Portföy's cards do (owner, 14 Dec 2026).
  // Tahsilat and Numara Taşıma open a card in place (.row.acik) and redraw their lists, so the button is put back after every redraw.
  const kartGeri = () => {
    const koy = () => { for (const r of document.querySelectorAll('.row.acik')) {
      if (r.querySelector(':scope > .ds-geri') || !r.querySelector('[data-ac]')) continue;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ds-geri'; b.textContent = '← Geri'; b.title = 'Kartı Kapat';
      r.prepend(b);
    } };
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.ds-geri'); if (!b) return;
      e.stopPropagation();
      const r = b.closest('.row'), bas = r && r.querySelector('[data-ac]');
      if (bas) { bas.click(); r.scrollIntoView({ block: 'nearest' }); }
    }, true);
    koy(); new MutationObserver(koy).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  };
  // Asistan shows every module, not only Tahsilat (owner, 14 Dec 2026). The Asistan screen lives in the Tahsilat page;
  // here the other modules' own overview tiles are copied into it, so each module keeps doing its own counting.
  // ponytail: read from the module frames the shell already holds; replace with server queries when the assistant gets
  // its own server function (YAPILACAKLAR: Tek Asistan).
  const tumModuller = () => {
    const ekran = document.getElementById('vAsis'); if (!ekran || !kabuk) return;
    const belge = (s) => { const f = kabuk.document.querySelector('iframe[src^="' + s + '"]'); return f && f.dataset.hazir ? f.contentDocument : null; };
    const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
    const kutular = (d) => [...d.querySelectorAll('.ds-serit .ds-kutu')].filter((k) => !k.closest('.as-ozet') && !/sırası gelmiş adım/.test(k.textContent)).map((k) => {
      const c = document.importNode(k, true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); return c; });
    const goster = (d, f) => { const g = d.defaultView.dsGozAcik; return g ? g(f) : f(); }; // the eye may be closed: copy the real figures, this page hides them again itself
    // Satış's tiles exist only while its screen is drawn: draw it in the hidden Portföy frame, copy, and put the old screen back.
    const satis = async (d) => {
      const nv = d.querySelector('.nv[data-v="satis-ozet"]'), eski = d.querySelector('.nv[aria-current=true]');
      if (!nv || nv.hidden || d.defaultView.getComputedStyle(nv).display === 'none') return [];
      nv.click(); await bekle(500); const k = goster(d, () => kutular(d)); if (eski && eski !== nv) eski.click(); return k;
    };
    const bolum = (ad, alt, anahtar, k) => {
      const s = document.createElement('section'); s.className = 'ds-bolum kart as-ozet'; // NOT ds-ozet: that name is the list band pattern in kalip.css and its rules squeezed these sections (decision 698) s.dataset.git = anahtar; s.style.cursor = 'pointer';
      s.innerHTML = '<h3>' + ad + '<small>' + alt + '</small></h3><div class="ds-serit" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"></div>';
      const g = s.lastChild; k.forEach((x) => { x.style.pointerEvents = 'none'; g.append(x); });
      if (!k.length) g.outerHTML = '<p class="note" style="margin:0;background:var(--idle-soft);color:var(--muted)">Bu modülün özeti henüz yüklenmedi.</p>';
      return s;
    };
    let calisiyor = false, tamam = false;
    const ciz = async () => {
      if (calisiyor || ekran.hidden) return; calisiyor = true;
      try {
        const p = belge('portfoy.html'), n = belge('tasima.html'), yeni = [];
        if (p) {
          const o = p.querySelector('.nv[aria-current=true]'), oz = p.querySelector('.nv[data-v="ozet"]');
          if (oz && o !== oz) { oz.click(); await bekle(400); }
          const ust = p.querySelector('.hero .top'); const pk = goster(p, () => kutular(p));
          if (oz && o && o !== oz) o.click();
          yeni.push(bolum('Portföy', ust ? [...ust.children].map((x) => x.textContent.trim()).join(' ') : 'Müşteriler ve işler', 'portfoy', pk.slice(0, 8)));
          const sk = await satis(p); if (sk.length) yeni.push(bolum('Satış', 'Adaylar, teklifler, sevkiyat', 'satis', sk));
        }
        if (n) yeni.push(bolum('Numara Taşıma', 'Firmalar ve numaralar', 'tasima', kutular(n)));
        tamam = !!(p && n);
        ekran.querySelectorAll('.as-ozet').forEach((x) => x.remove());
        const ilk = ekran.querySelector('section'); (ilk ? ilk : ekran).after ? ilk.after(...yeni) : ekran.append(...yeni);
      } finally { calisiyor = false; }
    };
    const bas = ekran.querySelector('h3');
    if (bas && bas.firstChild && bas.firstChild.nodeType === 3) bas.firstChild.textContent = 'Asistan';
    for (const h of ekran.querySelectorAll('section:not(:first-of-type) > h3')) if (h.firstChild && h.firstChild.nodeType === 3 && !/^Tahsilat/.test(h.firstChild.textContent)) h.firstChild.textContent = 'Tahsilat · ' + h.firstChild.textContent;
    if (bas && bas.querySelector('small')) bas.querySelector('small').textContent = 'Bütün modüllerin güncel durumu';
    ekran.addEventListener('click', (e) => { const s = e.target.closest('.as-ozet'); if (s) kabuk.dsGec(s.dataset.git); });
    new MutationObserver(ciz).observe(ekran, { attributes: true, attributeFilter: ['hidden'] });
    // the other modules finish loading a little after this page: try again for a while
    let n = 0; const t = setInterval(() => { if (tamam || ++n > 12) return clearInterval(t); ciz(); }, 2500); ciz();
  };
  // Which module is on screen: Satış and Asistan live inside other pages, so read it from the page's selected screen.
  // The "Modüller" row of that module is marked, the top title says it, and the shell's tab title and address follow.
  const simdiki = () => {
    const v = (document.querySelector('.sb-nav .nv[aria-current=true]') || {}).dataset?.v || '';
    if (sayfa === 'tahsilat' && v === 'asistan') return 'asistan';
    if (sayfa === 'portfoy' && v.startsWith('satis-')) return 'satis';
    return sayfa;
  };
  const AD = { bugun: 'Bugün', not: 'Not Defterim', genel: 'Şirket Özeti', asistan: 'Asistan', satis: 'Satış', portfoy: 'Portföy', tahsilat: 'Tahsilat', tasima: 'Numara Taşıma', omni: 'Omnichannel' };
  let bugunAcik = false;
  window.dsBugunIsaret = (a, h) => { bugunAcik = a ? h || 'bugun' : false; isaretle(); };
  // Geri (owner, 16 Dec 2026: "bir yere tıklıyorum, geri gelemiyorum"): the shell draws one button for every screen and keeps the
  // trail; this page tells it which screen was left (with its list filter and scroll place) and can go back to one.
  const nerede = () => {
    const v = (document.querySelector('.sb-nav .nv[aria-current=true]') || {}).dataset?.v || '', s = v === 'musteri' ? document.querySelector('.side .sf.on[data-sf]') : null;
    return { k: simdiki(), v, s: s ? s.dataset.sf : '', d: document.querySelector('dialog[open]') ? acan : '' };
  };
  // A list opened in a window (e.g. "Toplam Alacak"): remember what opened it, so Geri can bring the same list back.
  let acan = '';
  const yol = (e) => { const p = []; for (; e && e !== document.body && !e.id && e.parentElement; e = e.parentElement) p.unshift(e.tagName + ':nth-child(' + ([...e.parentElement.children].indexOf(e) + 1) + ')'); return (e && e.id ? ['#' + CSS.escape(e.id), ...p] : ['body', ...p]).join('>'); };
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button,a,[role=button],[data-kl],.ds-kutu'); if (b && !b.closest('dialog, .side')) acan = yol(b); }, true);
  let sonYer = null, sonY = 0, izT = 0;
  addEventListener('scroll', () => { if (!izT) sonY = scrollY; }, { passive: true });
  const izBirak = () => {
    const y = nerede(); if (!sonYer) { sonYer = y; return; }
    if (izT) return;
    if (y.k === sonYer.k && y.v === sonYer.v && y.s === sonYer.s) { sonYer = y; return; }
    const eski = { ...sonYer, y: sonY };
    izT = setTimeout(() => { izT = 0; const yeni = nerede(); const ayni = yeni.k === eski.k && yeni.v === eski.v && yeni.s === eski.s; sonYer = yeni; sonY = scrollY; if (!ayni) try { kabuk.dsIz(window.frameElement, eski); } catch {} }, 60);
  };
  const detay = () => document.querySelector('dialog[open]') || [...document.querySelectorAll('.pf-geri, .row.acik > .ds-geri')].find((b) => b.offsetParent || b.closest('.pf-yan'));
  window.dsNerede = () => ({ ...nerede(), y: scrollY });
  window.dsDetay = () => { const d = detay(); return d ? (d.tagName === 'DIALOG' ? (d.id === 'dListe' ? 'pencere' : 'form') : 'kart') : ''; };
  // a form window is never closed from outside: what was typed in it would be lost
  window.dsDetayKapat = () => { const d = detay(); if (d && window.dsDetay() !== 'form') d.tagName === 'DIALOG' ? d.close() : d.click(); return !!d; };
  window.dsDon = (x) => {
    const n = nerede(); if (x.v && n.v !== x.v) ac(x.v);
    if (x.s) setTimeout(() => { const b = document.querySelector('.side .sf[data-sf="' + CSS.escape(x.s) + '"]'); if (b && !b.classList.contains('on')) b.click(); }, 0);
    setTimeout(() => { scrollTo(0, x.y || 0); if (x.d) { const b = document.querySelector(x.d); if (b) b.click(); } }, 80);
  };
  // v5: a tile row with exactly six tiles gets .ds-alti so it lays out as 6 / 3 / 2 / 1 columns. Checked when a screen is drawn, once per frame at most.
  let altiSira = 0; const altiKutu = () => { if (altiSira) return; altiSira = requestAnimationFrame(() => { altiSira = 0;
    document.querySelectorAll('.wrap .ds-serit:not(.an-bant)').forEach((g) => { let n = 0; for (const c of g.children) if (!c.hidden) n++; g.classList.toggle('ds-alti', n === 6); }); }); };
  // Sade: the top row says the screen, not only its module ("Portföy" stood over every one of its screens; owner, 31 Dec 2026, decision 898). The module's first screen keeps the module's name.
  window.dsEkranAdi = () => { if (!document.documentElement.hasAttribute('data-sade') || !['portfoy', 'tasima'].includes(sayfa)) return ''; if (innerWidth < 900 && document.querySelector('#v .pf-yan')) return document.querySelector('#v .pf-yan').getAttribute('aria-label');
    const n = document.querySelector('.sb-nav > .nv[aria-current=true]'); return !n || n.dataset.v === 'ozet' ? '' : n.querySelector('span').textContent.trim(); };
  let sonSec = null;
  const isaretle = () => {
    if (kabuk && kabuk.dsIz) { izBirak(); kabuk.dsGeriCiz(); }
    const k = bugunAcik || simdiki();
    document.querySelectorAll('.md-grp a[data-md]').forEach((a) => { const ac = MOD[a.dataset.md].k === k; a.classList.toggle('ds-on', ac); if (ac && a.classList.contains('ds-yeni')) a.classList.remove('ds-yeni'); }); // a remove() that changes nothing still counts as a mutation and would call this again without end
    if (document.documentElement.classList.contains('ds-ustte') !== (k === 'bugun' || k === 'not' || k === 'genel' || k === 'asistan')) document.documentElement.classList.toggle('ds-ustte');
    const mod = document.querySelector('.mhead .mod'), md = simdiki(); if (document.documentElement.dataset.mod !== md) document.documentElement.dataset.mod = md;
    if (mod && (k === 'asistan' || (sayfa === 'tahsilat' && mod.textContent === 'Asistan'))) { const ad = AD[k]; if (mod.textContent !== ad) mod.textContent = ad; }
    if (mod && ['portfoy', 'tasima'].includes(sayfa)) { const ad = window.dsEkranAdi() || AD[simdiki()]; if (mod.textContent !== ad) mod.textContent = ad; }
    // the open screen's row is never left under the closing rows (decision 921)
    const sec = document.documentElement.hasAttribute('data-sade') && document.querySelector('.side .sb-nav > .nv[aria-current="true"]'), sd = sec && sec.closest('.side'), alt = sd && sd.querySelector('.sb-act');
    if (sec && sec !== sonSec && alt && matchMedia('(min-width:900px)').matches && sec.offsetHeight) { sonSec = sec; const fark = sec.getBoundingClientRect().bottom + 12 - Math.min(alt.getBoundingClientRect().top, innerHeight); if (fark > 0) sd.scrollTop += fark; }
    if (kabuk && !bugunAcik && window.frameElement && window.frameElement.classList.contains('acik')) {
      if (kabuk.location.hash !== '#' + k && !(k === 'omni' && kabuk.location.hash.startsWith('#omni/'))) kabuk.history.replaceState(null, '', '#' + k);
      kabuk.document.title = AD[k] + ' · Dijital CRM';
    }
  };
  // Open a module inside this page: when another module's screen is showing here (Satış in Portföy, Asistan in Tahsilat),
  // go to the module's first screen.
  const ILK = { asistan: 'asistan', satis: 'satis-ozet', portfoy: 'ozet', tahsilat: 'ozet', tasima: 'ozet', omni: '' };
  // Bugün opens one conversation here. S, sec, dur… are the Omnichannel page's own top-level variables; its list may still be loading.
  if (sayfa === 'omni') window.dsYazismaAc = async (id) => {
    for (let n = 0; n < 40; n++) {
      const i = S.findIndex((x) => x.id === id);
      if (i >= 0) { dur = ''; ara = ''; kutu = ''; kanal = ''; ilkK = ''; turF = ''; kis = ''; sec = i; S[i].ok = 0; acik = true; gorunumSec('kutu'); return; }
      await new Promise((r) => setTimeout(r, 200));
    }
  };
  window.dsModulAc = (k) => { if (simdiki() !== k && ILK[k]) ac2(ILK[k]); };
  const izle = () => {
    isaretle();
    new MutationObserver(isaretle).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['aria-current', 'class', 'open'], childList: true, characterData: true }); new MutationObserver(isaretle).observe(document.documentElement, { attributes: true, attributeFilter: ['data-sade'] });
  };
  // One place for the closing buttons: Gece / Gündüz, Tutarları Gizle and Ayarlar are in the top bar of every module, so their
  // copies in the side menu are hidden (still there: the top-bar buttons click them); Çıkış Yap is always the last row.
  const altButonlar = () => {
    const act = document.querySelector('.sb-act'), cik = document.getElementById('dsCikisBtn');
    if (act && cik && cik.parentElement !== act) act.append(cik);
    const kisi = act && act.querySelector('.ds-kisi'); if (kisi && act.lastElementChild !== kisi) act.append(kisi);
  };
  if (kabuk) document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && kabuk.document.body.classList.contains('asisAcik')) kabuk.dsAsistan(false); });
  // One night sign for every page (owner, 18 Dec 2026): a plain crescent with a small star instead of the lopsided one drawn in each page.
  const ayIsareti = () => document.querySelectorAll('.t-gece').forEach((s) => { const w = s.querySelector('svg')?.getAttribute('width') || 18;
    s.innerHTML = `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/><path d="M19 3v4M17 5h4"/></svg>`; });
  // Edit windows show text that is stored in capitals in normal case, and hand the stored form back before the page reads the fields
  // (owner, 23 Dec 2026, decision 698). A field nobody touched gives back exactly what was stored; a changed field is written in capitals
  // again (Turkish rules), so what is stored never turns into mixed case. E-mail, link, phone, number and message fields are left alone.
  const harfAlan = (e) => (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && (e.type === 'text' || !e.getAttribute('type')))) && !e.readOnly && !e.disabled
    && !/tel|numeric|decimal|email|url/.test(e.getAttribute('inputmode') || '') && !/\bmono\b/.test(e.className)
    && !/(link|url|mail|eposta|mac|seri|iban|vkn|sifre|parola|kod|saat|tarih|mesaj|metin|sablon|not)/i.test((e.id || '') + ' ' + (e.name || ''));
  const harfGoster = (d) => { if (!window.dsAdYaz || !d.open) return; d.querySelectorAll('input, textarea').forEach((e) => { if (!harfAlan(e)) return;
    if (e.dataset.yaz) return; // being typed in: never touch it, the caret would jump
    if (e.dataset.gost !== undefined) { if (e.value === e.dataset.gost || e === document.activeElement) return; delete e.dataset.gost; delete e.dataset.asil; }
    const v = e.value; if (!v || /@|https?:\/\//.test(v) || v.length > 200) return; const y = window.dsAdYaz(v); if (y === v) return;
    e.dataset.asil = v; e.dataset.gost = y; e.value = y; }); };
  const harfTek = (e) => { e.value = e.value === e.dataset.gost ? e.dataset.asil : e.value.toLocaleUpperCase('tr-TR'); delete e.dataset.gost; delete e.dataset.asil; };
  const harfGeri = (d) => d.querySelectorAll('[data-gost]').forEach(harfTek);
  // shown again a moment later, so a handler that reads the fields after a short wait still gets the stored form
  const harfSonra = (d) => setTimeout(() => { if (d.isConnected && d.open) harfGoster(d); }, 250);
  const harfKur = () => {
    document.addEventListener('input', (e) => { if (e.target.closest && e.target.closest('dialog[open]') && harfAlan(e.target)) e.target.dataset.yaz = '1'; }, true);
    document.addEventListener('focusout', (e) => { const d = e.target.closest && e.target.closest('dialog[open]'); if (!d) return; delete e.target.dataset.yaz; harfSonra(d); }, true);
    for (const olay of ['click', 'change', 'submit']) document.addEventListener(olay, (e) => { const d = e.target.closest && e.target.closest('dialog[open]'); if (!d) return;
      if (olay === 'change') { if (e.target.dataset && e.target.dataset.gost !== undefined) harfTek(e.target); harfSonra(d); return; } // only the field that changed: the others stay as shown, so the caret of the next field never jumps
      if (olay === 'click' && !e.target.closest('button, a, [role=button], input[type=submit], input[type=button], input[type=checkbox], input[type=radio], label, summary')) return;
      if (olay === 'click' && e.target.closest('label') && !e.target.closest('button') && e.target.closest('label').querySelector('input[type=text], input:not([type]), textarea')) return; // a click on a text field's own label only focuses it
      harfGeri(d); harfSonra(d); }, true);
    document.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA') return; const d = e.target.closest && e.target.closest('dialog[open]'); if (d) { harfGeri(d); harfSonra(d); } }, true);
    new MutationObserver((M) => { const A = new Set(); for (const m of M) { const d = m.target.nodeType === 1 ? m.target.closest('dialog') : null; if (d && d.open) A.add(d); } A.forEach((d) => requestAnimationFrame(() => harfGoster(d))); })
      .observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
  };
  // names stored in capitals are shown in title case (decision 680); adlar.js is shared with the shell
  const adlarYukle = () => { if (document.getElementById('ds-adlar')) return; const s = document.createElement('script'); s.id = 'ds-adlar'; s.src = 'adlar.js?v=' + ((document.currentScript && document.currentScript.src.split('v=')[1]) || (document.querySelector('script[src*="moduller.js"]') || { src: '' }).src.split('v=')[1] || '0'); document.head.appendChild(s); };
  // A long drop-down (30 or more choices, in practice the firm lists) opens with a search box (decision 908, owner: "Firma seçemiyorum"; 374 names could only
  // be scrolled). The select itself stays: it shows the choice, it is what the form sends, and it gets 'input' and 'change' as if picked by hand.
  // The folded menu shows icons only: the name stands beside the icon at once, on hover, on a press and with the keyboard (owner, 31 Dec 2026, decision 918).
  // It is drawn in the shell, because Bugün and the other shell screens lie over this page to the right of the menu.
  const menuAdi = () => { let e = null, son = null; const gizle = () => { if (e) e.remove(); e = son = null; };
    const goster = (n) => { const app = document.querySelector('.app'); if (!n || !app || !app.classList.contains('dar') || app.classList.contains('mAcik') || innerWidth < 900 || (n.dataset.fy && document.querySelector('#' + n.dataset.fy + ' .sf') && !document.documentElement.classList.contains('ds-ustte'))) return gizle(); if (n === son && e && e.isConnected) return; gizle(); son = n;
      let D = document, dx = 0, dy = 0; try { if (window.frameElement) { const r = window.frameElement.getBoundingClientRect(); D = parent.document; dx = r.left; dy = r.top; } } catch (x) { D = document; }
      const duz = (x) => { const c = x.cloneNode(true); c.querySelectorAll('em, svg, .ok, img').forEach((y) => y.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, ad = duz(n) || n.getAttribute('aria-label') || n.dataset.t || '', sayi = (n.querySelector('em') || {}).textContent || ''; if (!ad) return;
      e = D.createElement('div'); e.className = 'ds-adi'; e.setAttribute('aria-hidden', 'true'); const b = D.createElement('b'); b.textContent = ad; /* only the row's own name, never the module before it (owner, 31 Dec 2026, decision 927) */ e.append(b); if (/^\d+$/.test(sayi.trim()) && +sayi) { const m = D.createElement('i'); m.textContent = sayi.trim(); e.append(m); }
      Object.assign(e.style, { position: 'fixed', zIndex: 2147483000, pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '10px', background: '#0F1C2E', color: '#fff', border: '1px solid rgb(255 255 255 / .16)', boxShadow: '0 8px 24px rgb(15 28 46 / .28)', font: '500 14px/20px "Google Sans", sans-serif', whiteSpace: 'nowrap' }); b.style.fontWeight = 700; const m = e.querySelector('i'); if (m) Object.assign(m.style, { fontStyle: 'normal', color: '#B6C2D6' });
      D.body.append(e); const r = n.getBoundingClientRect(); e.style.left = dx + r.right + 10 + 'px'; e.style.top = dy + r.top + r.height / 2 - e.offsetHeight / 2 + 'px'; };
    const bul = (x) => x && x.closest && x.closest('.side .nv, .side .ds-kisi');
    document.addEventListener('mouseover', (x) => goster(bul(x.target))); document.addEventListener('pointerdown', (x) => { const n = bul(x.target); if (n) goster(n); }, true); document.addEventListener('focusin', (x) => { const n = bul(x.target); if (n && n.matches(':focus-visible')) goster(n); else if (!n) gizle(); });
    document.documentElement.addEventListener('mouseleave', gizle); document.addEventListener('scroll', gizle, true); addEventListener('blur', gizle); addEventListener('resize', gizle); new MutationObserver(() => { const app = document.querySelector('.app'); if (e && (!app || !app.classList.contains('dar'))) gizle(); }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class'] }); };
  let kisaAc = null;   // the same list without its search box, for a field that has no room under it (decision 914)
  const uzunListe = () => { let kap = null, sel = null, L = [], ne = 0, ilk = null;
    const duz = (s) => s.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, ''), uzun = (s) => s && !s.disabled && !s.multiple && s.options.length >= 30;
    const kapat = (odak) => { if (!kap) return; const s = sel; kap.remove(); kap = sel = null; s.removeAttribute('aria-expanded'); if (odak) s.focus({ preventScroll: true }); };
    const sec = (o) => { const s = sel; kapat(true); if (!o || s.value === o.value) return; s.value = o.value; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); };
    const isaret = (n) => { const B = [...kap.querySelectorAll('[role=option]')]; ne = Math.max(0, Math.min(B.length - 1, n)); B.forEach((b, i) => b.classList.toggle('uzerinde', i === ne)); B[ne] && B[ne].scrollIntoView({ block: 'nearest' }); };
    const ciz = () => { const q = duz(kap.firstChild.value).split(/\s+/).filter(Boolean), k = kap.lastChild; L = [...sel.options].filter((o) => !o.disabled && (q.length ? o.value && q.every((w) => duz(o.textContent).includes(w)) : true)); let g = null; k.replaceChildren();
      for (const o of L) { const u = o.parentElement.label; if (u && u !== g) { g = u; k.append(Object.assign(document.createElement('small'), { textContent: u })); }
        const b = Object.assign(document.createElement('button'), { type: 'button', textContent: o.textContent.trim() }); b.setAttribute('role', 'option'); b.setAttribute('aria-selected', o.selected); b.tabIndex = -1; k.append(b); }
      if (!L.length) k.append(Object.assign(document.createElement('p'), { textContent: 'Bu adla kayıt bulunamadı.' })); k.scrollTop = 0; isaret(q.length ? 0 : L.findIndex((o) => o.selected));
      const ust = k.getBoundingClientRect().top, b = k.scrollTop > 0 && [...k.querySelectorAll('[role=option]')].find((x) => x.getBoundingClientRect().bottom > ust + 1); if (b && b.getBoundingClientRect().top < ust) k.scrollTop += b.getBoundingClientRect().bottom - ust; };   // starts on a whole row
    const ac = (s, harf = '') => { kapat(); sel = s; kap = document.createElement('div'); kap.className = 'ds-uzun'; kap.setAttribute('popover', 'manual');
      const a = Object.assign(document.createElement('input'), { type: 'search', placeholder: 'Aramak için yazın', autocomplete: 'off', value: harf }); a.setAttribute('aria-label', 'Listede Ara'); if (!uzun(s)) { kap.classList.add('kisa'); a.readOnly = true; a.setAttribute('aria-label', 'Seçenekler'); } const k = document.createElement('div'); k.setAttribute('role', 'listbox'); kap.append(a, k);
      (s.closest('dialog') || document.body).append(kap); s.setAttribute('aria-expanded', 'true'); const r = s.getBoundingClientRect(), alt = innerHeight - r.bottom - 12, ust = r.top - 12, yukari = alt < 240 && ust > alt, en = Math.min(Math.max(r.width, 300), innerWidth - 24);
      Object.assign(kap.style, { left: Math.max(12, Math.min(r.left, innerWidth - en - 12)) + 'px', width: en + 'px', maxHeight: Math.min(380, yukari ? ust : alt) + 'px', top: yukari ? 'auto' : r.bottom + 4 + 'px', bottom: yukari ? innerHeight - r.top + 4 + 'px' : 'auto' });
      kap.showPopover(); ciz(); a.focus({ preventScroll: true });
      a.oninput = ciz; kap.addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('[role=option]'); if (b) sec(L[[...kap.querySelectorAll('[role=option]')].indexOf(b)]); });
      kap.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); isaret(ne + (e.key === 'ArrowDown' ? 1 : -1)); } else if (e.key === 'Enter') { e.preventDefault(); sec(L[ne]); } else if (e.key === 'Escape') { e.preventDefault(); kapat(true); } else if (e.key === 'Tab') kapat(true); }); };
    kisaAc = ac;
    const hedef = (e) => { const s = e.target.closest && e.target.closest('select'); return uzun(s) ? s : null; };
    document.addEventListener('mousedown', (e) => { if (kap && !kap.contains(e.target)) { const s = sel; kapat(); if (e.target.closest && e.target.closest('select') === s) { e.preventDefault(); e.stopImmediatePropagation(); return; } } const s = e.button === 0 && hedef(e); if (s) { e.preventDefault(); e.stopImmediatePropagation(); ac(s); } }, true);
    document.addEventListener('touchstart', (e) => { ilk = hedef(e) ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { capture: true, passive: true });
    document.addEventListener('touchend', (e) => { const s = ilk && hedef(e), t = e.changedTouches[0]; if (s && Math.hypot(t.clientX - ilk[0], t.clientY - ilk[1]) < 10) { e.preventDefault(); ac(s); } ilk = null; }, { capture: true, passive: false });
    document.addEventListener('keydown', (e) => { const s = !kap && !e.metaKey && !e.ctrlKey && !e.altKey && hedef(e); if (!s) return; const harf = e.key.length === 1 && e.key !== ' '; if (harf || [' ', 'Enter', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); ac(s, harf ? e.key : ''); } }, true);
    addEventListener('resize', () => { if (kap && innerWidth > 899) kapat(); }); document.addEventListener('scroll', (e) => { if (kap && !kap.contains(e.target) && innerWidth > 899) kapat(); }, true); document.addEventListener('close', () => kapat(), true); };
  // A list near the end of the screen has no room to open downwards (decision 860): scroll first, then open it, so it never runs up over the card.
  const listeYeri = () => { if (!CSS.supports('appearance', 'base-select')) return;
    // Esc on an open list closes the list only, not the window behind it
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('select:open')) e.stopImmediatePropagation(); }, true);
    document.addEventListener('mousedown', (e) => { const s = e.button === 0 && e.target.closest && e.target.closest('select'); if (!s || s.disabled || s.matches(':open') || getComputedStyle(s).appearance !== 'base-select') return;
      const gerek = Math.min(300, s.options.length * 36 + 24) - (innerHeight - s.getBoundingClientRect().bottom), cok = s.options.length > 8 && kisaAc;
      if (gerek <= 0) { if (cok) { e.preventDefault(); e.stopImmediatePropagation(); kisaAc(s); } return; }   // more choices than fit: ours, which starts on a whole row
      // look for room only inside what the field stands in: behind a window (fixed, or a dialog) the page may scroll, but the field does not move with it
      let k = s.parentElement, sabit = false; while (k && !(k.scrollHeight - k.clientHeight - k.scrollTop > 1 && /auto|scroll/.test(getComputedStyle(k).overflowY))) { if (getComputedStyle(k).position === 'fixed' || k.localName === 'dialog') { sabit = true; k = null; break; } k = k.parentElement; }
      if (sabit) { if (kisaAc) { e.preventDefault(); e.stopImmediatePropagation(); kisaAc(s); } return; } k = k || document.scrollingElement;
      // the page cannot move far enough: Chrome would lay a cut list over the field, so ours opens on the side that has room (decision 914)
      if (k.scrollHeight - k.clientHeight - k.scrollTop < gerek && kisaAc) { e.preventDefault(); e.stopImmediatePropagation(); return kisaAc(s); }
      e.preventDefault(); k.scrollBy({ top: gerek, behavior: 'instant' }); s.focus({ preventScroll: true });
      document.addEventListener('mouseup', () => setTimeout(() => { try { if (cok) kisaAc(s); else s.showPicker(); } catch (x) {} }, 0), { once: true, capture: true }); }, true); };
  // Phone text size (decision 867): every 12 / 13 / 14 / 16 px in the page's rules becomes a name whose value kalip.css sets, larger on the phone.
  // Buttons, chips, tabs, menus and labels grow a little less than text. A line height given in px grows with its text; the computer sees no change.
  const telefonBoyu = () => { const AD = { 12: 'y12', 13: 'y13', 14: 'y14', 16: 'y16' }, DUG = /ds-dugme|ds-cip|ds-sekme|ds-etiket|\.pill|\.pf-et|\.o-rz|\.n-et|button|\.btn|select|\.nv\b|\.tog\b/;
    const yuru = (K) => { for (const k of K) { if (k.style) { const f = /^([\d.]+)(px|rem)$/.exec(k.style.fontSize), h = /^([\d.]+)px$/.exec(k.style.lineHeight), o = k.style.getPropertyPriority('font-size'), b = f && +f[1] * (f[2] === 'rem' ? 16 : 1), ad = b && AD[Math.round(b)];
        if (ad) { k.style.setProperty('font-size', `var(--${ad}${(b === 14 || b === 13) && DUG.test(k.selectorText || '') ? 'k' : ''},${b}px)`, o); if (h && +h[1] < 30) k.style.setProperty('line-height', `calc(${+h[1] / b} * 1em)`, k.style.getPropertyPriority('line-height')); }
        else if (!f && h && +h[1] >= 16 && +h[1] <= 24) k.style.setProperty('line-height', `max(${h[1]}px, var(--ysat, 0px))`, k.style.getPropertyPriority('line-height')); }
      if (k.cssRules && k.cssRules.length) yuru(k.cssRules); } };
    for (const s of document.styleSheets) try { yuru(s.cssRules); } catch {} };
  const basla = () => { uzunListe(); listeYeri(); menuAdi(); ayIsareti(); kur(); tema2Kur(); gorDugme(); ustGrup(); kisiCiz(); gorunum(); document.head.appendChild(st3); adlarYukle(); harfKur(); altiKutu(); { const w = document.querySelector('.wrap'); if (w) new MutationObserver(altiKutu).observe(w, { childList: true, subtree: true }); } altYazi(); geriYeri(); menuDar(); izle(); altButonlar(); setTimeout(altButonlar, 1500); if (sayfa !== 'portfoy') kartGeri(); if (sayfa === 'tahsilat') tumModuller(); telefonBoyu(); if (document.readyState !== 'complete') addEventListener('load', telefonBoyu, { once: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
