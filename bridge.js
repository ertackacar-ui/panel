// Stands in for window.claude (claude.ai) on our own address, backed by Supabase.
// panel.html stays unchanged. Gmail bank import and reminder e-mails go through server functions; capabilities without a server version yet (sample) return null.
(() => {
  const URL_ = 'https://iktdtvkcvxstjqcpoqyl.supabase.co';
  const KEY = 'sb_publishable_ULCRgGyDSeNnMSBAeDee0Q_D03eyXQz'; // public by design; RLS protects the data
  const TABLE = 'tahsilat_belgeler';
  const sb = window.supabase.createClient(URL_, KEY);
  const cols = {}; // name -> { docs: Map(id -> row), subs: Set, ready: Promise, loaded }

  const fail = (e) => { const x = new Error(e.message); x.code = e.code === '42501' ? 'permission_denied' : (e.code || 'unavailable'); return x; };
  const snap = (row) => ({ id: row.id, exists: true, data: () => structuredClone(row.veri) });
  const fire = (c) => c.subs.forEach(([cb]) => cb({ docs: [...c.docs.values()].map(snap), metadata: { fromCache: false } }));
  const put = (name, row) => {
    const c = cols[name]; if (!c) return;
    const old = c.docs.get(row.id);
    if (old && old.surum >= row.surum) return;
    c.docs.set(row.id, row); if (c.loaded) fire(c);
  };

  async function load(name) {
    const c = cols[name];
    const { data, error } = await sb.from(TABLE).select('id,veri,surum').eq('koleksiyon', name);
    if (error) return c.subs.forEach(([, err]) => err && err(fail(error)));
    data.forEach((r) => put(name, r)); c.loaded = true; fire(c);
  }
  function col(name) {
    if (!cols[name]) {
      cols[name] = { docs: new Map(), subs: new Set(), loaded: false };
      // Realtime may truncate large rows, so only the id is taken from the event and the row is re-read.
      sb.channel('t-' + name).on('postgres_changes', { event: '*', schema: 'public', table: TABLE, filter: 'koleksiyon=eq.' + name },
        async (p) => {
          const id = (p.new && p.new.id) || (p.old && p.old.id); if (!id) return;
          const { data } = await sb.from(TABLE).select('id,veri,surum').eq('koleksiyon', name).eq('id', id).maybeSingle();
          if (data) put(name, data); else { cols[name].docs.delete(id); fire(cols[name]); }
        }).subscribe((s) => { if (s === 'SUBSCRIBED') load(name); });
      load(name);
    }
    return cols[name];
  }

  async function write(fn, name, id, data) {
    const { data: row, error } = await sb.rpc(fn, { p_koleksiyon: name, p_id: id, p_veri: data });
    if (error) throw fail(error);
    put(name, { id: row.id, veri: row.veri, surum: row.surum });
  }
  // Decision 513: a firm leaves its document on the server (crm or tasima); the page learns the new document at once.
  window.dsFirmaSil = async (name, key, supheli) => {
    const { data: row, error } = await sb.rpc('tahsilat_firma_sil', { p_koleksiyon: name, p_anahtar: key, p_supheli: !!supheli });
    if (error) throw fail(error);
    put(name, { id: row.id, veri: row.veri, surum: row.surum });
    if (cols[name]) load(name); if (supheli && cols.gider) load('gider');   // its invoice list, queue and the doubtful list changed too
  };
  // Decision 985: what is sold and not invoiced yet; read from the jobs and offers, never written into a firm's debt.
  window.dsKesilecek = async () => { const { data, error } = await sb.rpc('tahsilat_kesilecek'); if (error) throw fail(error); return data; };
  window.dsKesildi = async (k, geri) => { const { error } = await sb.rpc('tahsilat_kesildi_yaz', { p_k: k, p_geri: !!geri }); if (error) throw fail(error); };
  const db = {
    collection: (name) => ({ onSnapshot: (cb, err) => {
      const c = col(name), sub = [cb, err]; c.subs.add(sub); if (c.loaded) setTimeout(() => fire(c));
      return () => c.subs.delete(sub);
    } }),
    doc: (path) => {
      const [name, id] = path.split('/');
      return {
        get: async () => {
          const { data, error } = await sb.from(TABLE).select('id,veri,surum').eq('koleksiyon', name).eq('id', id).maybeSingle();
          if (error) throw fail(error);
          return data ? snap(data) : { id, exists: false, data: () => undefined };
        },
        set: (v) => write('tahsilat_yaz', name, id, v),
        update: (v) => write('tahsilat_guncelle', name, id, v),
      };
    },
  };
  const downloads = { save: async ({ filename, data }) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  } };

  // Gmail: the bank import's two read calls (tahsilat-gmail) and sending a reminder (tahsilat-mail).
  async function gmail(body, fn = 'tahsilat-gmail') {
    const { data, error } = await sb.functions.invoke(fn, { body });
    if (error || !data) throw { code: 'unavailable' };
    if (data.code) throw { code: data.code };
    return data;
  }
  // Plain text of a raw e-mail (base64 of the whole message): text/plain part, else text/html without tags.
  function mimeText(b64) {
    const bin = atob(b64 || ''), utf8 = (str) => { try { return new TextDecoder('utf-8').decode(Uint8Array.from(str, (c) => c.charCodeAt(0))); } catch (e) { return str; } };
    const parts = [];
    (function walk(msg) {
      const i = msg.search(/\r?\n\r?\n/); if (i < 0) return;
      const head = msg.slice(0, i).replace(/\r?\n[ \t]+/g, ' '), body = msg.slice(i).replace(/^\r?\n\r?\n/, '');
      const type = (head.match(/^content-type:\s*([^;\s]+)/im) || [, 'text/plain'])[1].toLowerCase();
      const bd = head.match(/boundary="?([^";\r\n]+)"?/i);
      if (type.startsWith('multipart/') && bd) { body.split('--' + bd[1]).slice(1).forEach((p) => { if (!/^--/.test(p)) walk(p.replace(/^\r?\n/, '')); }); return; }
      if (!type.startsWith('text/')) return;
      const enc = (head.match(/^content-transfer-encoding:\s*(\S+)/im) || [, ''])[1].toLowerCase();
      let t = body;
      if (enc === 'base64') { try { t = atob(body.replace(/\s+/g, '')); } catch (e) {} }
      else if (enc === 'quoted-printable') t = body.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
      parts.push({ type, text: utf8(t) });
    })(bin);
    const p = parts.find((x) => x.type === 'text/plain') || parts.find((x) => x.type === 'text/html');
    if (!p) return '';
    return p.type === 'text/html' ? p.text.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)) : p.text;
  }
  const kinds = new Map(); // message id -> which fixed server search it came from
  const mcp = { callTool: async (server, tool, args) => {
    if (server === 'Gmail' && tool === 'search_threads') {
      const q = args && args.query || '';
      const kind = /nac\.com\.tr/.test(q) ? 'nac' : /parasut\.com/.test(q) ? 'parasut' : 'bank';
      const { messages } = await gmail({ action: 'list', kind });
      messages.forEach((m) => kinds.set(m.id, kind));
      // NAC (Numara Taşıma): one "thread" per message, so the page can skip mails it has already handled
      if (kind === 'nac') return { payload: { threads: messages.map((m) => ({ id: m.id, tek: true })) } };
      return { payload: { threads: messages.map((m) => ({ messages: [m] })) } };
    }
    if (server === 'Gmail' && tool === 'get_thread' && kinds.get(args && args.threadId) === 'nac') {
      const r = await gmail({ action: 'get', id: args.threadId, kind: 'nac' });
      return { payload: { messages: [{ id: args.threadId, date: r.date, plaintextBody: mimeText(r.raw) }] } };
    }
    if (server === 'Gmail' && tool === 'get_message') return { payload: await gmail({ action: 'get', id: args.messageId, kind: kinds.get(args.messageId) }) };
    if (server === 'Gmail' && tool === 'send_message') return { payload: await gmail(args, 'tahsilat-mail') };
    throw { code: 'capability_disabled' };
  } };

  // Paraşüt customer balances (read-only), used by the "Paraşüt'ten Getir" button.
  window.dsParasutBorc = async () => (await gmail({}, 'tahsilat-parasut')).musteriler;
  // Portföy santral type per phone number (read-only), so Numara Taşıma's NAC note follows Portföy (decision 415).
  window.dsPortfoySantral = async () => {
    await ready;
    const [m, n] = await Promise.all([sb.from('portfoy_musteri').select('id,santral_turu').range(0, 4999), sb.from('portfoy_numara').select('numara,musteri_id').range(0, 9999)]);
    if (m.error || n.error) throw { code: 'unavailable' };
    const tur = {}, out = {};
    m.data.forEach((r) => { if (r.santral_turu) tur[r.id] = r.santral_turu; });
    n.data.forEach((r) => { const k = String(r.numara || '').replace(/\D/g, ''); if (k && tur[r.musteri_id]) out[k] = tur[r.musteri_id]; });
    return out;
  };
  // Portföy people per firm (read-only), for Numara Taşıma's "Rehbere Kaydet" QR codes (decision 436).
  // byNo: phone number (digits) -> Portföy firm id; kisi: firm id -> [{ad, gorev, ana, tel[], eposta[]}]. Nothing is written.
  window.dsPortfoyKisiler = async () => {
    await ready;
    const hepsi = async (t, kolon) => { const out = []; for (let a = 0; ; a += 1000) { const r = await sb.from(t).select(kolon).range(a, a + 999); if (r.error) throw { code: 'unavailable' }; out.push(...r.data); if (r.data.length < 1000) return out; } };
    const [n, k, i] = await Promise.all([hepsi('portfoy_numara', 'numara,musteri_id'), hepsi('portfoy_kisi', 'id,musteri_id,ad,gorev,ana'), hepsi('portfoy_iletisim', 'musteri_id,kisi_id,tur,deger')]);
    const byNo = {}, kisi = {}, per = {};
    n.forEach((r) => { const d = String(r.numara || '').replace(/\D/g, ''); if (d && r.musteri_id) byNo[d.length === 10 ? '90' + d : d.length === 11 && d[0] === '0' ? '9' + d : d] = r.musteri_id; });
    k.forEach((r) => { const x = { ad: r.ad, gorev: r.gorev || '', ana: !!r.ana, tel: [], eposta: [] }; per[r.id] = x; (kisi[r.musteri_id] = kisi[r.musteri_id] || []).push(x); });
    i.forEach((r) => { const x = r.kisi_id && per[r.kisi_id]; if (x) (r.tur === 'eposta' ? x.eposta : x.tel).push(r.deger); });
    Object.values(kisi).forEach((l) => l.sort((a, b) => b.ana - a.ana));
    return { byNo, kisi };
  };
  let me = null, signedIn;
  const ready = new Promise((r) => { signedIn = r; });
  // canEdit shows Giderler / Kasa: owner and accounting both see them
  const user = { canEdit: async () => !!me, id: async () => me && me.user_id, isOwner: async () => !!me && me.rol === 'yonetici' };
  window.claude = { use: async (n) => { await ready; return { db, user, downloads, mcp }[n] || null; } };

  // ---- login screen ----
  const box = document.createElement('div');
  box.id = 'girisEkrani';
  box.innerHTML = `<style>
    #girisEkrani{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;background:#0f1535;font-family:'Google Sans',system-ui,sans-serif}
    #girisEkrani form{width:min(360px,100%);display:grid;gap:12px;background:#fff;color:#0f1535;padding:28px;border-radius:18px}
    #girisEkrani h1{margin:0 0 6px;font-size:20px;text-align:center}
    #girisEkrani label{display:grid;gap:4px;font-size:13px}
    #girisEkrani input{font:inherit;font-size:16px;padding:11px 12px;border:1px solid #c9ccdc;border-radius:10px;background:#fff;color:#0f1535}
    #girisEkrani button{font:inherit;font-size:16px;font-weight:700;padding:12px;border:0;border-radius:10px;color:#fff;background:linear-gradient(90deg,#896eef,#cb6ad8);cursor:pointer}
    #girisEkrani p{margin:0;min-height:1.4em;font-size:13px;color:#b3261e;text-align:center}
  </style>
  <form><h1>Dijital Santral Tahsilat</h1>
    <label>E-posta Adresi<input name="email" type="email" autocomplete="username" required></label>
    <label>Şifre<input name="password" type="password" autocomplete="current-password" required></label>
    <button>Giriş Yap</button><p role="alert"></p></form>`;
  const msg = (t) => { box.querySelector('p').textContent = t; };

  // sign-out button at the end of the panel's side menu
  function addSignOut() {
    const nav = document.querySelector('.sb-nav'); if (!nav || document.getElementById('dsCikisBtn')) return;
    const b = document.createElement('button');
    b.id = 'dsCikisBtn'; b.type = 'button'; b.className = 'nv'; b.title = 'Çıkış Yap'; b.setAttribute('aria-label', 'Çıkış Yap');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg><span>Çıkış Yap</span>';
    b.addEventListener('click', (e) => { e.stopPropagation(); window.dsCikis(); });
    nav.appendChild(b);
  }
  async function enter(session) {
    const { data, error } = await sb.from('tahsilat_kullanicilar').select('user_id,rol').eq('user_id', session.user.id).eq('aktif', true).maybeSingle();
    if (error) return msg('Sunucuya ulaşılamadı. Biraz sonra yeniden deneyin.');
    if (!data) { await sb.auth.signOut(); return msg('Bu hesabın panele giriş yetkisi yok.'); }
    me = data; box.remove(); signedIn();
    addSignOut();
  }
  box.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault(); msg('');
    const f = new FormData(e.target);
    const { data, error } = await sb.auth.signInWithPassword({ email: f.get('email'), password: f.get('password') });
    if (error) return msg(error.status === 400 ? 'E-posta adresi ya da şifre hatalı.' : 'Giriş yapılamadı. İnternet bağlantınızı kontrol edin.');
    enter(data.session);
  });
  window.dsCikis = async () => { await sb.auth.signOut(); location.reload(); };
  document.addEventListener('DOMContentLoaded', async () => {
    document.body.appendChild(box);
    const { data } = await sb.auth.getSession();
    if (data.session) enter(data.session);
  });
})();
