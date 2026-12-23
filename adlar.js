(() => {
// Names stored in capitals are SHOWN in title case (owner, 23 Dec 2026, decision 680: "büyük-küçük göster"). Display only: the stored
// value, search, copy buttons and form fields are untouched. Turkish casing (İ/i, I/ı); known abbreviations and codes stay as written.
const DS_KISA = new Set('A.Ş. A.Ş AŞ A.O. T.C. T.A.Ş. VPN NAC SMS GSM IBAN CRM TL USD EUR API PBX IP KDV VKN TCKN TC PDF NGN AI SIP IVR POS EFT FAST QR NCVAV PTT PSTN FCT DID ID CC BCC URL SSL ERP İK IT BT TV UPS LED USB PC WAV MP3 SGK BES OSGB KOBİ KEP MERSİS NFC DTMF DECT WIFI LAN WAN FTP HTTP HTTPS XML CSV ISO CEO'.split(' '));
const DS_BAG = new Set(['VE', 'İLE', 'VEYA', 'YA', 'DA', 'DE']);
const dsHarf = /[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]/g;
// foreign brand and product words keep the plain i (Turkish casing would write a dotless ı)
const DS_YABANCI = new Set('YEALINK FANVIL GRANDSTREAM MIKROTIK LINKSYS CISCO ZOIPER MICROSIP WHATSAPP INSTAGRAM LINKEDIN IYZICO GOOGLE MICROSOFT WINDOWS OFFICE OUTLOOK GMAIL DRIVE ONLINE DIGITAL SIPGATE TELEKOM VODAFONE TURKCELL SUPERONLINE TURKNET NETGSM VERIMOR BULUTFON KARELPORT PANASONIC SAMSUNG XIAOMI IPHONE ANDROID WEBPHONE SOFTPHONE WIRELESS BLUETOOTH PREMIUM BUSINESS LIMITED'.split(' '));
function dsAdYaz(s) {
  const P = s.split(/([\s·\-–—\/(),:;"“”]+)/); const aday = P.map((t, i) => { if (i % 2) return false; const h = t.match(dsHarf); if (!h || h.length < 2 || /[\d@_]/.test(t) || t !== t.toLocaleUpperCase('tr-TR')) return false;
    const cip = t.replace(/[.,]+$/, ''); return !(DS_KISA.has(t) || DS_KISA.has(cip) || /^(?:[A-ZÇĞİÖŞÜ]\.){2,}$/.test(t)); });
  const uzun = (i) => (P[i].match(dsHarf) || []).length >= 5; const komsu = (i) => (i - 2 >= 0 && aday[i - 2] && /^\s+$/.test(P[i - 1])) || (i + 2 < P.length && aday[i + 2] && /^\s+$/.test(P[i + 1]));
  let ilk = true;
  return P.map((t, i) => { if (i % 2 || !t) return t; const bas = ilk; ilk = false; if (!aday[i] || !(uzun(i) || komsu(i))) return t; const cip = t.replace(/[.,]+$/, '');
    if (!bas && DS_BAG.has(cip)) return t.toLocaleLowerCase('tr-TR');
    const kucuk = DS_YABANCI.has(cip) ? t.toLowerCase() : t.toLocaleLowerCase('tr-TR');
    return kucuk.replace(/(^|\.)([a-zçğıöşüâîû])/g, (m, a, b) => a + (b === 'i' && !DS_YABANCI.has(cip) ? 'İ' : b.toLocaleUpperCase(DS_YABANCI.has(cip) ? 'en-US' : 'tr-TR'))); }).join('');
}
function dsAdGerek(s) { return /[A-ZÇĞİÖŞÜ]{2,}/.test(s); }
function dsAdKur(kok) {
  const atla = (e) => !e || e.closest('script,style,textarea,code,pre,kbd,svg,.sb-brand,[contenteditable],[data-ham]');
  const isle = (n) => { if (n.nodeType === 3) { const s = n.nodeValue; if (s.length > 3 && dsAdGerek(s) && !atla(n.parentElement)) { const y = dsAdYaz(s); if (y !== s) n.nodeValue = y; } return; }
    if (n.nodeType !== 1 || atla(n)) return; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t; const L = []; while ((t = w.nextNode())) L.push(t); L.forEach(isle); };
  let sira = 0; const bekleyen = new Set();
  const calis = () => { sira = 0; const L = [...bekleyen]; bekleyen.clear(); for (const n of L) if (n.isConnected) isle(n); };
  new MutationObserver((M) => { for (const m of M) { if (m.type === 'characterData') bekleyen.add(m.target); else m.addedNodes.forEach((n) => bekleyen.add(n)); } if (!sira && bekleyen.size) sira = requestAnimationFrame(calis); })
    .observe(kok, { childList: true, subtree: true, characterData: true });
  isle(kok);
}
  window.dsAdYaz = dsAdYaz;
  if (document.body) dsAdKur(document.body); else document.addEventListener('DOMContentLoaded', () => dsAdKur(document.body));
})();
