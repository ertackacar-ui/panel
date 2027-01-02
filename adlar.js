(() => {
// Names stored in capitals are SHOWN in title case (owner, 23 Dec 2026, decision 680: "büyük-küçük göster"). Display only: the stored
// value, search, copy buttons and form fields are untouched. Turkish casing (İ/i, I/ı); known abbreviations and codes stay as written.
const DS_KISA = new Set('VOIP POE VDSL ADSL LTE SFP PMR A.Ş. A.Ş AŞ A.O. T.C. T.A.Ş. DS VAE VPN NAC SMS GSM IBAN CRM TL USD EUR API PBX IP KDV VKN TCKN TC PDF NGN AI SIP IVR POS EFT FAST QR NCVAV PTT PSTN FCT DID ID CC BCC URL SSL ERP İK IT BT TV UPS LED USB PC WAV MP3 SGK BES OSGB KOBİ KEP MERSİS NFC DTMF DECT WIFI LAN WAN FTP HTTP HTTPS XML CSV ISO CEO'.split(' '));
const DS_BAG = new Set(['VE', 'İLE', 'VEYA', 'YA', 'DA', 'DE']);
const dsHarf = /[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]/g;
// foreign brand and product words keep the plain i (Turkish casing would write a dotless ı)
const DS_YABANCI = new Set('YEALINK GIGASET MIRAX RUIJIE LINK SWITCH WIFI GIGABIT FANVIL GRANDSTREAM MIKROTIK LINKSYS CISCO ZOIPER MICROSIP WHATSAPP INSTAGRAM LINKEDIN IYZICO GOOGLE MICROSOFT WINDOWS OFFICE OUTLOOK GMAIL DRIVE ONLINE DIGITAL SIPGATE TELEKOM VODAFONE TURKCELL SUPERONLINE TURKNET NETGSM VERIMOR BULUTFON KARELPORT PANASONIC SAMSUNG XIAOMI IPHONE ANDROID WEBPHONE SOFTPHONE WIRELESS BLUETOOTH PREMIUM BUSINESS LIMITED'.split(' '));
// A token is "in capitals" when every letter is capital, or the only small letters are stray i / ı among at least two capitals (EKSPERTiZ).
function dsBuyukMu(t) { if (t === t.toLocaleUpperCase('tr-TR')) return true; const k = t.replace(/[iı]/g, ''); return k !== t && k === k.toLocaleUpperCase('tr-TR') && (k.match(/[A-ZÇĞİÖŞÜ]/g) || []).length >= 2; }
// Frequent business words are often saved without Turkish dots (SIGORTA, HIZMETLERI, DEGERLEME). They are shown correctly; the key is the
// word folded to plain capitals. Only whole words on this list are corrected, a name is never guessed.
const DS_SOZLUK = {}; ('Sigorta Ekspertiz Eksperlik Eksper Hizmetleri Hizmet Limited Şirketi Şirket Anonim Ticaret Sanayi İnşaat Gayrimenkul Değerleme Danışmanlık Aracılık ' +
  'Uluslararası Otomotiv Bilgisayar İletişim Elektronik Mühendislik Mimarlık Müşavirlik Turizm Taşımacılık Nakliyat Lojistik Tekstil Gıda Sağlık Eğitim Kurumları Yatırım Enerji Makine Yazılım Bilişim ' +
  'Teknoloji Telekomünikasyon Pazarlama İthalat İhracat Dış İç Hasar Reasürans Brokerlik Acentelik Acentesi Avukatlık Hukuk Bürosu Muhasebe Mali Müşavir Yeminli Kliniği Klinik Tıp Merkezi Diş Göz ' +
  'Özel İstanbul İzmir Ankara Bursa Antalya Adana Konya Kayseri Gaziantep Mersin Eskişehir Diyarbakır Samsun Denizli Şanlıurfa Trabzon Malatya Erzurum Sakarya Kocaeli Tekirdağ Muğla Aydın Balıkesir Manisa Hatay ' +
  'Mahallesi Caddesi Sokak Sokağı Bulvarı İş Merkezi Plaza Kat Daire Apartmanı Sitesi Blok Köyü İlçesi Yolu Küçük Büyük Yeni Üniversitesi Belediyesi Müdürlüğü Dairesi Vergi').split(' ').forEach((w) => { DS_SOZLUK[dsDuz(w)] = w; });
function dsDuz(w) { return w.toLocaleUpperCase('tr-TR').replace(/İ/g, 'I').replace(/Ş/g, 'S').replace(/Ğ/g, 'G').replace(/Ü/g, 'U').replace(/Ö/g, 'O').replace(/Ç/g, 'C').replace(/Â/g, 'A').replace(/Î/g, 'I').replace(/Û/g, 'U'); }
function dsAdYaz(s) {
  const P = s.split(/([\s·\-–—\/(),:;"“”]+)/); const aday = P.map((t, i) => { if (i % 2) return false; const h = t.match(dsHarf); if (!h || h.length < 2 || /[\d@_]/.test(t) || !dsBuyukMu(t)) return false;
    const cip = t.replace(/[.,]+$/, ''); return !(DS_KISA.has(t) || DS_KISA.has(cip.split(/['’]/)[0]) || /^(?:[A-ZÇĞİÖŞÜ]\.){2,}$/.test(t)); });
  const uzun = (i) => (P[i].match(dsHarf) || []).length >= 5 || !!DS_SOZLUK[dsDuz(P[i].replace(/[iı]/g, 'I').replace(/[.,]+$/, ''))]; const komsu = (i) => (i - 2 >= 0 && aday[i - 2] && /^\s+$/.test(P[i - 1])) || (i + 2 < P.length && aday[i + 2] && /^\s+$/.test(P[i + 1]));
  let ilk = true;
  return P.map((t, i) => { if (i % 2 || !t) return t; const bas = ilk; ilk = false; if (!aday[i] || !(uzun(i) || komsu(i))) return t; const cip = t.replace(/[.,]+$/, '');
    if (!bas && DS_BAG.has(cip)) return t.toLocaleLowerCase('tr-TR');
    const buyuk = t.replace(/[iı]/g, (c) => (c === 'i' ? 'İ' : 'I')); const soz = DS_SOZLUK[dsDuz(buyuk.replace(/[.,]+$/, ''))]; if (soz) return soz + t.slice(cip.length);
    const kucuk = DS_YABANCI.has(cip) ? t.toLowerCase() : buyuk.toLocaleLowerCase('tr-TR');
    return kucuk.replace(/(^|\.)([a-zçğıöşüâîû])/g, (m, a, b) => a + (b === 'i' && !DS_YABANCI.has(cip) ? 'İ' : b.toLocaleUpperCase(DS_YABANCI.has(cip) ? 'en-US' : 'tr-TR'))); }).join('');
}
function dsAdGerek(s) { return /[A-ZÇĞİÖŞÜ]{2,}|[A-ZÇĞİÖŞÜ][iı][A-ZÇĞİÖŞÜ]/.test(s); }
function dsAdKur(kok) {
  const atla = (e) => !e || e.closest('script,style,textarea,code,pre,kbd,svg,.sb-brand,[contenteditable],[data-ham]');
  // money is written one way on every screen (decision 975): "78.340 ₺", the kuruş only when there are any. Not in the inbox: what a customer wrote stays as written.
  const PARA = /(\d[\d.]*|•••)(,\d{2})? ?(?:TL|₺)(?![A-Za-zçğıöşüÇĞİÖŞÜ])/g, posta = /omnichannel\.html$/.test(location.pathname);
  const paraYaz = (n) => { const s = n.nodeValue, e = n.parentElement; if (posta || !/TL|₺|,\d\d$/.test(s) || atla(e) || e.closest('.prev,.n-m,#asCev,option')) return;
    const buyuk = e.matches('.ds-serit > .ds-kutu > b, .t2-st.sy > :is(strong, em), .kg-kt b, .kg-b strong');   // headline figures carry no kuruş (decision 989); the exact amount stands in the list or table below
    const yuvar = (a, b) => buyuk && b && a !== '•••' ? Math.round(Number(a.replace(/\./g, '') + '.' + b.slice(1))).toLocaleString('tr-TR') : a + (b && b !== ',00' ? b : '');
    let y = s.replace(/₺ ?TL(?![A-Za-zçğıöşü])/g, '₺').replace(PARA, (m, a, b) => yuvar(a, b) + ' ₺'); if (s.trim() === 'TL' && /[\d•]\s*$/.test(n.parentElement.previousSibling?.nodeValue || n.previousSibling?.nodeValue || '')) y = ' ₺';
    if (/^-?\d[\d.]*,\d\d$/.test(s.trim()) && e.matches('.ds-kutu > b')) y = (buyuk ? s.trim().replace(/(\d[\d.]*)(,\d\d)/, (m, a, b) => yuvar(a, b)) : s.trim().replace(/,00$/, '')) + ' ₺'; if (/^[-−+]?\d[\d.]*,\d\d$/.test(s.trim()) && e.closest('#vOzet, #vGid .gl') && !e.matches('.ds-kutu > b')) y = s.trim().replace(/,00$/, '') + ' ₺'; if (y !== s) n.nodeValue = y; };
  // one size for every amount that is not a headline figure (decision 991): the class is put on the element that holds nothing but the amount
  const TUTAR = /^[-−+]?(\d[\d.]*|•••)(,\d\d)? ?₺$|^[-−+]?\d[\d.]*,\d\d$/;
  const tutar = (n) => { const e = n.parentElement; if (posta || !e || !/\d|•/.test(n.nodeValue) || atla(e) || e.classList.contains('ds-tut') || e.closest('button.ds-dugme,a.ds-dugme,input,option,dialog,.ny,.kg-ip,.prev,.n-m,#asCev,.mhead,[class*="kur"],[id*="kur"],[id*="Kur"]') || e.matches('.ds-serit > .ds-kutu > b, .t2-duvar:not(.t2-dar) .t2-st > strong, .kg-kt b, .kg-b strong, .gd-kasa .top > b, .t2-duvar:not(.t2-dar) em')) return; if (TUTAR.test(e.textContent.trim()) && !(parseFloat(getComputedStyle(e).fontSize) >= 19)) e.classList.add('ds-tut'); };
  const isle = (n) => { if (n.nodeType === 3) { paraYaz(n); tutar(n); const s = n.nodeValue; if (s.length > 3 && dsAdGerek(s) && !atla(n.parentElement)) { const y = dsAdYaz(s); if (y !== s) n.nodeValue = y; } return; }
    if (n.nodeType !== 1 || atla(n)) return; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t; const L = []; while ((t = w.nextNode())) L.push(t); L.forEach(isle); };
  let sira = 0; const bekleyen = new Set();
  const calis = () => { sira = 0; const L = [...bekleyen]; bekleyen.clear(); for (const n of L) if (n.isConnected) isle(n); };
  new MutationObserver((M) => { for (const m of M) { if (m.type === 'characterData') bekleyen.add(m.target); else m.addedNodes.forEach((n) => bekleyen.add(n)); } if (!sira && bekleyen.size) sira = requestAnimationFrame(calis); })
    .observe(kok, { childList: true, subtree: true, characterData: true });
  isle(kok);
}
// An address (decision 801): the same casing, and the short words an address is full of (MAH, CAD, NO, KAT) as well; only real abbreviations stay.
const DS_ADRES = new Set('OSB AVM TOKİ PTT KKTC TEM ODTÜ İTÜ DSİ TBMM'.split(' '));
function dsAdresYaz(s) { const SOZ = /[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû\d]+/g, H = String(s || ''), O = H.match(SOZ) || []; let n = -1; return dsAdYaz(H).replace(SOZ, (w) => { const o = O[++n], bas = !n;   // words stay in the same order, so an abbreviation is taken back from the original
  if (DS_ADRES.has(o) || /^[IVX]{2,}$/.test(o)) return o; if (!/^[A-ZÇĞİÖŞÜÂÎÛ]{2,}$/.test(w)) return w; const k = w.toLocaleLowerCase('tr-TR'); return !bas && DS_BAG.has(w) ? k : k[0].toLocaleUpperCase('tr-TR') + k.slice(1); }); }
  window.dsAdYaz = dsAdYaz; window.dsAdresYaz = dsAdresYaz;
  if (document.body) dsAdKur(document.body); else document.addEventListener('DOMContentLoaded', () => dsAdKur(document.body));
})();

// THE EYE (decision 907, owner 31 Dec 2026: "göz kapattığın zaman bütün istatistikleri, sayıları kapatmalı; tüm ekranlarda"). While <html data-gizli> is set
// every figure on the page reads "•••". Display only: the digits of a text node are kept in memory and put back when the eye opens. Dates, clock times,
// phone numbers, codes (DS-1001), ordinals and lengths of time stay, they are not figures. Forms, windows, message texts and the open firm are left alone,
// because their text is copied or saved from there; amounts in them are already hidden by the pages themselves.
(() => {
  const AY = '(?:Oca|Şub|Mar|Nis|May|Haz|Tem|Ağu|Eyl|Eki|Kas|Ara)[a-zçğıöşü]*', IM = '\u2060•••';
  const KORU = new RegExp('(' + ['\\d{1,2}[./]\\d{1,2}[./]\\d{2,4}', '\\d{1,2}:\\d{2}(?:[–-]\\d{1,2}:\\d{2})?', '\\d{1,2}(?:[–-]\\d{1,2})? ' + AY + '(?: 20\\d\\d)?', AY + ' 20\\d\\d', '\\+?(?:90 ?)?\\(?0\\d{3}\\)?[ ]?\\d{3}[ ]?\\d{2}[ ]?\\d{2}', '\\b(?:0850|444) (?=[A-ZÇĞİÖŞÜ])',
    '[A-Za-zÇĞİÖŞÜçğıöşü]+-?\\d[\\w-]*', '(?:[İi]lk|[Ss]on|Borçlu|Öncelikli|Ayın|7/) ?\\d+', '^\\d{1,2} · (?=\\d|Ayın|Ciddi)', '\\d{1,2}\\. (?=[A-Za-zÇĞİÖŞÜçğıöşü])', '\\d\\+(?= )', '\\d{1,2}[–-]\\d{1,2}(?=$| gün)', '\\d+ ?(?:gün|saat|dk|dakika|hafta|ay|yıl|Gün|Saat|Ay|Yıl)(?![a-zçğıöşü]{4})'].join('|') + ')|\\d+(?:[.,]\\d+)*', 'g');
  const HARIC = 'script,style,textarea,input,pre,code,[contenteditable],[data-ham],.kur,dialog,.ny,.pf-yan,.num .no,.side,#asCev,.gn-is text,.n-m,#notForm,.tk,.ot-gun', kok = document.documentElement, eski = new WeakMap(), izli = new Set(), omni = /omnichannel\.html$/.test(location.pathname);
  const olur = (e) => e && !e.closest(HARIC) && !(omni && !e.closest('.o-kuy, .o-sel, .o-kn')) && (omni || !e.closest('option') || e.closest('#fSuz')) && !(e.closest('#v') && document.querySelector('#v .pf-fh'));
  const ort = (n) => { const s = n.data; if (!/\d/.test(s) || !olur(n.parentElement)) return; const T = [], y = s.replace(KORU, (m, k) => { if (k) return m; T.push(m); return IM; }); if (!T.length) return; eski.set(n, T); izli.add(n); n.data = y; };
  const gez = (k) => { if (k.nodeType === 3) return ort(k); if (k.nodeType !== 1) return; const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(ort); };
  const ac = () => { for (const n of izli) { const T = eski.get(n); let i = 0; if (n.data.includes(IM)) n.data = n.data.replaceAll(IM, () => T[i++] ?? ''); eski.delete(n); } izli.clear(); };
  const kapali = () => kok.hasAttribute('data-gizli');
  const goz = new MutationObserver((M) => { for (const m of M) { if (m.type === 'characterData') ort(m.target); else { m.addedNodes.forEach(gez); m.removedNodes.forEach((n) => { if (n.nodeType === 3) izli.delete(n); }); } } });
  const kur = () => { goz.disconnect(); if (kapali()) { gez(document.body); goz.observe(document.body, { childList: true, subtree: true, characterData: true }); } else ac(); };
  // for code that reads or copies figures off the page: they are there while f runs
  window.dsGozAcik = (f) => { if (!kapali()) return f(); goz.disconnect(); ac(); try { return f(); } finally { kur(); } };
  // the real text of an element without touching the page (parts matching 'haric' left out)
  window.dsGozOku = (e, haric) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let s = ''; while (w.nextNode()) { const n = w.currentNode, x = haric && n.parentElement.closest(haric); if (x && x !== e && e.contains(x)) continue; const T = eski.get(n); let i = 0; s += T ? n.data.replaceAll(IM, () => T[i++] ?? '') : n.data; } return s; };
  const basla = () => { kur(); new MutationObserver(kur).observe(kok, { attributes: true, attributeFilter: ['data-gizli'] }); };
  document.body ? basla() : document.addEventListener('DOMContentLoaded', basla);
})();
