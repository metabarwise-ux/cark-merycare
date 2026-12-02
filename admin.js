/* Merycare Şans Çarkı — cihaz içi yönetim paneli
   Ayarlar ve istatistikler bu cihazın tarayıcısında (localStorage) saklanır. */
(function () {
  var root = document.querySelector('section.mcw');
  if (!root) return;
  var cfgEl = root.querySelector('[data-mcw-config]');
  var base = JSON.parse(cfgEl.textContent);
  var ADMIN_KEY = 'mcw-admin:' + base.id;
  var STATS_KEY = 'mcw:' + base.id;
  var LOG_KEY = 'mcw-log:' + base.id;
  var DEFAULT_PASS = 'merycare2026';
  function sig(p) { var s = JSON.stringify(p), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }
  var BASE_SIG = sig(base.prizes);

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* 1) Kayıtlı ayarları çark çizilmeden önce uygula */
  var over = load(ADMIN_KEY, null);
  if (over && over.cfg && over.baseSig !== BASE_SIG) { delete over.cfg; save(ADMIN_KEY, over); }
  if (over && over.cfg) {
    var merged = Object.assign({}, base, over.cfg, { id: base.id });
    cfgEl.textContent = JSON.stringify(merged);
  }
  function current() { return JSON.parse(cfgEl.textContent); }

  /* 2) Her sonucu zaman damgasıyla kaydet (istatistik / CSV için) */
  document.addEventListener('DOMContentLoaded', function () {
    var modal = root.querySelector('[data-mcw-modal]');
    if (!modal) return;
    new MutationObserver(function () {
      if (!modal.classList.contains('is-open')) return;
      var d = load(STATS_KEY, {}); var c = current();
      var p = c.prizes[d.lastPrize];
      if (!p || d.lastAt === modal._loggedAt) return;
      modal._loggedAt = d.lastAt;
      var log = load(LOG_KEY, []); log.push({ t: d.lastAt, p: p.label }); if (log.length > 5000) log = log.slice(-5000);
      save(LOG_KEY, log);
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  });

  /* 3) Panel arayüzü */
  var css = '' +
    '.mca-btn{position:fixed;right:14px;bottom:14px;z-index:50;width:40px;height:40px;border-radius:12px;border:1px solid rgba(253,246,236,.25);background:rgba(53,12,17,.35);color:#FDF6EC;opacity:.45;cursor:pointer;display:grid;place-items:center}' +
    '.mca-btn:hover{opacity:1}' +
    '.mca{position:fixed;inset:0;z-index:100;background:rgba(30,6,10,.7);display:none;place-items:center;padding:16px;font-family:Poppins,system-ui,sans-serif}' +
    '.mca.open{display:grid}' +
    '.mca-card{width:min(1040px,100%);max-height:92vh;overflow:auto;background:#FDF6EC;color:#3A1015;border-radius:24px;box-shadow:0 0 0 4px #D9A441,0 30px 70px rgba(0,0,0,.5);padding:24px 26px}' +
    '.mca h2{margin:0;font:800 28px/1.1 "Baloo 2",sans-serif;color:#882830}' +
    '.mca-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px}' +
    '.mca-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px}' +
    '.mca-tabs button{border:1px solid rgba(136,40,48,.3);background:#fff;color:#882830;border-radius:999px;padding:9px 16px;font:600 14px Poppins,sans-serif;cursor:pointer}' +
    '.mca-tabs button.on{background:#882830;color:#FDF6EC;border-color:#882830}' +
    '.mca table{width:100%;border-collapse:collapse;font-size:13px}' +
    '.mca th{text-align:left;font-weight:600;color:#6E1F27;padding:6px 4px;border-bottom:2px solid rgba(136,40,48,.2);white-space:nowrap}' +
    '.mca td{padding:5px 4px;border-bottom:1px solid rgba(58,16,21,.1);vertical-align:middle}' +
    '.mca input,.mca select,.mca textarea{font:500 13px Poppins,sans-serif;color:#3A1015;border:1px solid rgba(58,16,21,.25);border-radius:8px;padding:7px 8px;background:#fff;box-sizing:border-box;width:100%}' +
    '.mca select{min-width:96px}.mca input[type=number]{width:74px}.mca input[type=checkbox]{width:auto}' +
    '.mca .b{border:0;border-radius:10px;padding:10px 16px;font:600 14px Poppins,sans-serif;cursor:pointer;background:#882830;color:#FDF6EC}' +
    '.mca .b.gold{background:linear-gradient(180deg,#F5D98C,#D9A441);color:#3A1015}' +
    '.mca .b.ghost{background:transparent;color:#882830;border:1px solid rgba(136,40,48,.35)}' +
    '.mca .x{border:0;background:transparent;color:#882830;font-size:20px;cursor:pointer;padding:4px 8px}' +
    '.mca .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px}' +
    '.mca .note{font-size:13px;color:rgba(58,16,21,.75);margin:8px 0 0}' +
    '.mca .bad{color:#b3261e;font-weight:600}.mca .ok{color:#1f7a3a;font-weight:600}' +
    '.mca .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}' +
    '.mca label{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:600;color:#6E1F27}' +
    '.mca label.inline{flex-direction:row;align-items:center;gap:8px}' +
    '.mca .bar{height:8px;border-radius:999px;background:rgba(136,40,48,.12);min-width:80px}.mca .bar i{display:block;height:100%;border-radius:999px;background:#D9A441}' +
    '.mca .stat{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px}.mca .stat div{background:#fff;border-radius:14px;padding:12px 16px;min-width:140px}.mca .stat b{display:block;font:800 26px "Baloo 2",sans-serif;color:#882830}' +
    '.mca .scroll{overflow-x:auto}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'mca-btn'; btn.setAttribute('aria-label', 'Yönetim paneli');
  btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  var wrap = document.createElement('div');
  wrap.className = 'mca'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Yönetim paneli');
  wrap.innerHTML = '<div class="mca-card"></div>';
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(btn); document.body.appendChild(wrap); });
  var card = wrap.querySelector('.mca-card');

  async function hash(s) {
    try {
      var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mcw|' + s));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    } catch (e) { return 'plain:' + s; }
  }
  var authed = false, tab = 'prizes', draft = null;

  function open() { wrap.classList.add('open'); authed ? render() : renderLogin(); }
  function close() { wrap.classList.remove('open'); }
  btn.addEventListener('click', open);
  wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wrap.classList.contains('open')) close(); });

  function renderLogin() {
    card.innerHTML = '<div class="mca-head"><h2>Yönetim paneli</h2><button class="x" data-close aria-label="Kapat">×</button></div>' +
      '<form data-login style="max-width:360px"><label>Şifre<input type="password" data-pass autocomplete="current-password" required></label>' +
      '<p class="note bad" data-err hidden>Şifre hatalı.</p><div class="row"><button class="b" type="submit">Giriş</button></div></form>';
    card.querySelector('[data-close]').onclick = close;
    var f = card.querySelector('[data-login]'); var inp = f.querySelector('[data-pass]'); setTimeout(function () { inp.focus(); }, 30);
    f.onsubmit = async function (e) {
      e.preventDefault();
      var stored = load(ADMIN_KEY, {}).pass;
      var ok = stored ? (await hash(inp.value)) === stored : inp.value === DEFAULT_PASS;
      if (ok) { authed = true; draft = null; render(); } else { card.querySelector('[data-err]').hidden = false; }
    };
  }

  function getDraft() {
    if (!draft) {
      var c = current();
      draft = {
        prizes: c.prizes.map(function (p) { return Object.assign({}, p); }),
        duration: c.duration, sound: c.sound, kiosk: c.kiosk, autoReset: c.autoReset, cooldownHours: c.cooldownHours
      };
    }
    return draft;
  }

  function render() {
    var tabs = [['prizes', 'Ödüller ve oranlar'], ['settings', 'Ayarlar'], ['stats', 'İstatistik'], ['backup', 'Yedek']];
    card.innerHTML = '<div class="mca-head"><h2>Yönetim paneli</h2><button class="x" data-close aria-label="Kapat">×</button></div>' +
      '<div class="mca-tabs">' + tabs.map(function (t) { return '<button type="button" data-tab="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div data-body></div>';
    card.querySelector('[data-close]').onclick = close;
    card.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-tab'); render(); }; });
    var body = card.querySelector('[data-body]');
    ({ prizes: renderPrizes, settings: renderSettings, stats: renderStats, backup: renderBackup })[tab](body);
  }

  function persist(msgEl) {
    var d = getDraft(); var o = load(ADMIN_KEY, {});
    o.baseSig = BASE_SIG;
    o.cfg = { prizes: d.prizes, duration: d.duration, sound: d.sound, kiosk: d.kiosk, autoReset: d.autoReset, cooldownHours: d.cooldownHours };
    if (save(ADMIN_KEY, o)) { if (msgEl) { msgEl.className = 'note ok'; msgEl.textContent = 'Kaydedildi. Çark yenileniyor…'; } setTimeout(function () { location.reload(); }, 700); }
    else if (msgEl) { msgEl.className = 'note bad'; msgEl.textContent = 'Kaydedilemedi: tarayıcı depolaması kapalı olabilir.'; }
  }

  function renderPrizes(body) {
    var d = getDraft();
    var total = d.prizes.reduce(function (s, p) { return s + (Number(p.chance) > 0 ? Number(p.chance) : 0); }, 0);
    var rows = d.prizes.map(function (p, i) {
      var share = total ? (Math.max(0, Number(p.chance) || 0) / total * 100) : 0;
      return '<tr data-i="' + i + '">' +
        '<td><input data-f="label" value="' + esc(p.label) + '" aria-label="Dilim yazısı"></td>' +
        '<td><select data-f="style" aria-label="Renk"><option value="bordo"' + (p.style === 'bordo' ? ' selected' : '') + '>Bordo</option><option value="altin"' + (p.style === 'altin' ? ' selected' : '') + '>Altın</option><option value="krem"' + (p.style === 'krem' ? ' selected' : '') + '>Krem</option></select></td>' +
        '<td><input type="number" min="0" step="0.1" data-f="chance" value="' + esc(p.chance) + '" aria-label="Oran"></td>' +
        '<td style="min-width:110px"><div class="bar"><i style="width:' + share.toFixed(1) + '%"></i></div><small>%' + share.toFixed(1) + '</small></td>' +
        '<td><input type="number" min="0" step="1" data-f="gap" value="' + esc(p.gap || 0) + '" aria-label="Ara"></td>' +
        '<td><input type="number" min="0" step="1" data-f="max" value="' + esc(p.max || 0) + '" aria-label="Stok"></td>' +
        '<td><input data-f="text" value="' + esc(p.text) + '" aria-label="Sonuç metni"></td>' +
        '<td><input data-f="code" value="' + esc(p.code) + '" aria-label="İndirim kodu" style="width:110px"></td>' +
        '<td style="white-space:nowrap"><button class="x" type="button" data-up title="Yukarı" aria-label="Yukarı taşı">↑</button><button class="x" type="button" data-del title="Sil" aria-label="Sil">×</button></td></tr>';
    }).join('');
    body.innerHTML = '<p class="note" style="margin-top:0">Oranlar birbirine göre hesaplanır; toplamın 100 olması gerekmez. <b>Ara</b>: ödül çıktıktan sonra tekrar çıkması için gereken çevirme sayısı. <b>Stok</b>: en fazla kaç kez verileceği (0 = sınırsız).</p>' +
      '<p class="note">Toplam: <b class="' + (Math.abs(total - 100) < 0.01 ? 'ok' : '') + '">' + total.toFixed(1) + '</b></p>' +
      '<div class="scroll"><table><thead><tr><th>Dilim yazısı</th><th>Renk</th><th>Oran</th><th>Gerçek şans</th><th>Ara</th><th>Stok</th><th>Sonuç metni</th><th>İndirim kodu</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="row"><button class="b ghost" type="button" data-add>+ Ödül ekle</button><button class="b ghost" type="button" data-norm>Toplamı 100 yap</button><span style="flex:1"></span><button class="b gold" type="button" data-save>Kaydet ve uygula</button></div><p class="note" data-msg></p>';
    body.querySelectorAll('tr[data-i]').forEach(function (tr) {
      var i = Number(tr.getAttribute('data-i'));
      tr.querySelectorAll('[data-f]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          var f = inp.getAttribute('data-f'); var v = inp.value;
          d.prizes[i][f] = (f === 'chance' || f === 'gap' || f === 'max') ? Math.max(0, Number(v) || 0) : v;
          if (f === 'chance' || f === 'label' || f === 'style') renderPrizes(body);
        });
      });
      tr.querySelector('[data-del]').onclick = function () { if (d.prizes.length <= 2) { alertMsg(body, 'En az 2 ödül olmalı.'); return; } d.prizes.splice(i, 1); renderPrizes(body); };
      tr.querySelector('[data-up]').onclick = function () { if (i === 0) return; var t = d.prizes[i - 1]; d.prizes[i - 1] = d.prizes[i]; d.prizes[i] = t; renderPrizes(body); };
    });
    body.querySelector('[data-add]').onclick = function () {
      if (d.prizes.length >= 16) { alertMsg(body, 'En fazla 16 dilim olabilir.'); return; }
      d.prizes.push({ id: 'p' + Date.now(), label: 'Yeni ödül', chance: 5, gap: 0, max: 0, style: 'bordo', title: '', text: 'Hediyeni almak için bu ekranı görevliye göster.', code: '', cta: '', url: '' });
      renderPrizes(body);
    };
    body.querySelector('[data-norm]').onclick = function () {
      var t = d.prizes.reduce(function (s, p) { return s + (Number(p.chance) > 0 ? Number(p.chance) : 0); }, 0); if (!t) return;
      d.prizes.forEach(function (p) { p.chance = Math.round((Math.max(0, Number(p.chance) || 0) / t * 100) * 10) / 10; });
      renderPrizes(body);
    };
    body.querySelector('[data-save]').onclick = function () {
      if (!d.prizes.some(function (p) { return Number(p.chance) > 0; })) { alertMsg(body, 'En az bir ödülün oranı 0\'dan büyük olmalı.'); return; }
      persist(body.querySelector('[data-msg]'));
    };
  }
  function alertMsg(body, t) { var m = body.querySelector('[data-msg]'); if (m) { m.className = 'note bad'; m.textContent = t; } }

  function renderSettings(body) {
    var d = getDraft();
    body.innerHTML = '<div class="grid">' +
      '<label>Dönüş süresi (saniye)<input type="number" min="3" max="12" data-s="duration" value="' + esc(d.duration) + '"></label>' +
      '<label>Sonuç ekranı otomatik kapanma (sn, 0 = kapanmaz)<input type="number" min="0" max="300" data-s="autoReset" value="' + esc(d.autoReset) + '"></label>' +
      '<label class="inline"><input type="checkbox" data-s="sound"' + (d.sound ? ' checked' : '') + '>Tık ve kutlama sesi</label>' +
      '<label class="inline"><input type="checkbox" data-s="kiosk"' + (d.kiosk ? ' checked' : '') + '>Stant modu (her sonuçtan sonra yeni katılımcı)</label>' +
      '<label>Web modu: aynı cihaz kaç saat sonra tekrar çevirebilir (0 = sınırsız)<input type="number" min="0" data-s="cooldownHours" value="' + esc(d.cooldownHours) + '"></label>' +
      '</div><div class="row"><span style="flex:1"></span><button class="b gold" type="button" data-save>Kaydet ve uygula</button></div><p class="note" data-msg></p>' +
      '<hr style="border:0;border-top:1px solid rgba(58,16,21,.15);margin:20px 0"><h3 style="margin:0 0 10px;color:#882830">Şifre değiştir</h3>' +
      '<form data-pw class="grid"><label>Yeni şifre<input type="password" data-p1 minlength="6" autocomplete="new-password" required></label><label>Yeni şifre (tekrar)<input type="password" data-p2 minlength="6" autocomplete="new-password" required></label></form>' +
      '<div class="row"><button class="b" type="button" data-pwsave>Şifreyi güncelle</button></div><p class="note" data-pwmsg></p>';
    body.querySelectorAll('[data-s]').forEach(function (inp) {
      inp.addEventListener('change', function () { var k = inp.getAttribute('data-s'); d[k] = inp.type === 'checkbox' ? inp.checked : Math.max(0, Number(inp.value) || 0); });
    });
    body.querySelector('[data-save]').onclick = function () { d.duration = Math.min(12, Math.max(3, Number(d.duration) || 6)); persist(body.querySelector('[data-msg]')); };
    body.querySelector('[data-pwsave]').onclick = async function () {
      var a = body.querySelector('[data-p1]').value, b = body.querySelector('[data-p2]').value, m = body.querySelector('[data-pwmsg]');
      if (a.length < 6) { m.className = 'note bad'; m.textContent = 'Şifre en az 6 karakter olmalı.'; return; }
      if (a !== b) { m.className = 'note bad'; m.textContent = 'Şifreler aynı değil.'; return; }
      var o = load(ADMIN_KEY, {}); o.pass = await hash(a); save(ADMIN_KEY, o);
      m.className = 'note ok'; m.textContent = 'Şifre güncellendi (bu cihaz için).';
    };
  }

  function renderStats(body) {
    var s = load(STATS_KEY, {}); var log = load(LOG_KEY, []); var c = current();
    var total = s.spins || 0;
    var today = new Date().toDateString();
    var todayCount = log.filter(function (e) { return new Date(e.t).toDateString() === today; }).length;
    var chanceTotal = c.prizes.reduce(function (a, p) { return a + (p.chance > 0 ? p.chance : 0); }, 0) || 1;
    var rows = c.prizes.map(function (p) {
      var w = (s.wins || {})[p.label]; var n = w ? w.c : 0;
      var real = total ? n / total * 100 : 0;
      return '<tr><td>' + esc(p.label) + '</td><td>%' + (p.chance / chanceTotal * 100).toFixed(1) + '</td><td><b>' + n + '</b></td><td>%' + real.toFixed(1) + '</td><td>' + (p.max ? Math.max(0, p.max - n) + ' / ' + p.max : 'Sınırsız') + '</td></tr>';
    }).join('');
    body.innerHTML = '<div class="stat"><div>Toplam çevirme<b>' + total + '</b></div><div>Bugün<b>' + todayCount + '</b></div><div>Son çevirme<b style="font-size:16px">' + (s.lastAt ? new Date(s.lastAt).toLocaleString('tr-TR') : '—') + '</b></div></div>' +
      '<div class="scroll"><table><thead><tr><th>Ödül</th><th>Ayarlanan şans</th><th>Kazanılan</th><th>Gerçekleşen</th><th>Kalan stok</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="row"><button class="b ghost" type="button" data-csv>Kayıtları indir (CSV)</button><span style="flex:1"></span><button class="b" type="button" data-reset>İstatistikleri sıfırla</button></div>' +
      '<p class="note">İstatistikler sadece bu cihazdaki çevirmeleri gösterir.</p>';
    body.querySelector('[data-csv]').onclick = function () {
      var lines = ['Tarih;Saat;Ödül'].concat(load(LOG_KEY, []).map(function (e) { var dt = new Date(e.t); return dt.toLocaleDateString('tr-TR') + ';' + dt.toLocaleTimeString('tr-TR') + ';' + String(e.p).replace(/;/g, ','); }));
      var blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'merycare-cark-kayitlari.csv'; document.body.appendChild(a); a.click(); a.remove();
    };
    body.querySelector('[data-reset]').onclick = function () {
      if (!window.confirm('Bu cihazdaki tüm çevirme istatistikleri ve kayıtlar silinsin mi?')) return;
      save(STATS_KEY, {}); save(LOG_KEY, []); renderStats(body);
    };
  }

  function renderBackup(body) {
    body.innerHTML = '<p class="note" style="margin-top:0">Ayarları başka bir tablete taşımak için dışa aktarın, diğer cihazda içe aktarın.</p>' +
      '<div class="row"><button class="b ghost" type="button" data-exp>Ayarları indir (JSON)</button><label class="b ghost" style="flex-direction:row;cursor:pointer">Ayar dosyası yükle<input type="file" accept="application/json" data-imp style="display:none"></label><span style="flex:1"></span><button class="b" type="button" data-def>Varsayılan ayarlara dön</button></div><p class="note" data-msg></p>';
    body.querySelector('[data-exp]').onclick = function () {
      var o = load(ADMIN_KEY, {}); var data = { cfg: o.cfg || getDraft() };
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'merycare-cark-ayarlari.json'; document.body.appendChild(a); a.click(); a.remove();
    };
    body.querySelector('[data-imp]').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () {
        var m = body.querySelector('[data-msg]');
        try { var data = JSON.parse(r.result); if (!data.cfg || !Array.isArray(data.cfg.prizes) || data.cfg.prizes.length < 2) throw 0;
          var o = load(ADMIN_KEY, {}); o.cfg = data.cfg; o.baseSig = BASE_SIG; save(ADMIN_KEY, o); m.className = 'note ok'; m.textContent = 'Ayarlar yüklendi. Çark yenileniyor…'; setTimeout(function () { location.reload(); }, 700);
        } catch (err) { m.className = 'note bad'; m.textContent = 'Dosya okunamadı ya da geçersiz.'; }
      };
      r.readAsText(f);
    };
    body.querySelector('[data-def]').onclick = function () {
      if (!window.confirm('Ödül ve ayar değişiklikleri silinip varsayılana dönülsün mü? (Şifre ve istatistikler korunur.)')) return;
      var o = load(ADMIN_KEY, {}); delete o.cfg; save(ADMIN_KEY, o); location.reload();
    };
  }
})();

/* Mobil / küçük ekran ve eski tarayıcı uyumu */
(function () {
  var root = document.querySelector('section.mcw');
  if (!root || !root.id) return;
  var R = 'section#' + root.id + '.mcw';
  var css = '' +
    R + ' .mcw-modal,' + R + ' canvas.mcw-confetti{top:0;right:0;bottom:0;left:0}' +
    R + ' .mcw-wheel-wrap::before{top:-6%;right:-6%;bottom:-6%;left:-6%}' +
    '@supports not (aspect-ratio:1/1){' + R + ' .mcw-wheel-wrap::after{content:"";display:block;padding-top:100%}' + R + ' svg.mcw-svg{position:absolute;top:0;left:0}}' +
    '@media (max-width:900px){' +
      R + ' .mcw-inner{padding:72px 16px 28px;gap:14px}' +
      R + ' .mcw-wheel-wrap{width:min(90vw,500px,50vh)}' +
      R + ' .mcw-pill{padding:9px 16px;font-size:11px;letter-spacing:.24em}' +
      R + ' .mcw-text{font-size:15px;line-height:1.5;margin:10px 0 12px}' +
      R + ' .mcw-text--small{font-size:13px;margin-top:10px}' +
      R + ' .mcw-steps{gap:6px;margin-bottom:14px}' +
      R + ' .mcw-steps li{padding:6px 12px 6px 7px;font-size:13px;gap:7px}' +
      R + ' .mcw-title{font-size:32px;margin-bottom:6px}' +
      R + ' .mcw-step-label{margin-bottom:8px}' +
      R + ' .mcw-btn{padding:16px 28px;font-size:16px}' +
      R + ' .mcw-follow{gap:12px;padding:12px;margin:4px 0 14px}' +
      R + ' .mcw-qr{flex-basis:96px;width:96px;height:96px;padding:6px}' +
      R + ' .mcw-logo img{height:38px}' +
      '.mca-btn{top:18px;bottom:auto;right:66px}' +
    '}' +
    '@media (max-width:900px) and (max-height:780px) and (orientation:portrait){' +
      R + ' .mcw-inner{padding-top:64px}' +
      R + ' .mcw-wheel-wrap{width:min(90vw,46vh)}' +
      R + ' .mcw-steps{display:none}' +
    '}' +
    '@media (max-width:900px) and (max-height:640px) and (orientation:portrait){' +
      R + ' .mcw-pill{display:none}' +
      R + ' .mcw-text{font-size:14px;line-height:1.45;margin-top:4px}' +
      R + ' .mcw-title{font-size:28px}' +
    '}' +
    '@media (max-width:900px) and (max-height:520px) and (orientation:landscape){' +
      R + ' .mcw-inner{grid-template-columns:1fr 1fr;text-align:left;padding:64px 20px 16px;gap:20px}' +
      R + ' .mcw-stage{order:0}' +
      R + ' .mcw-wheel-wrap{width:min(46vw,80vh)}' +
      R + ' .mcw-steps{justify-content:flex-start}' +
      R + ' .mcw-btn{width:auto}' +
    '}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* Adım değişince yeni adımı ekranda göster; çark dönerken çarkı göster */
  function inView(el) { var r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= (window.innerHeight || document.documentElement.clientHeight); }
  var lastScreen = root.getAttribute('data-screen');
  new MutationObserver(function () {
    var s = root.getAttribute('data-screen');
    if (s === lastScreen) return;
    lastScreen = s;
    var el = root.querySelector('.mcw-screen[data-s="' + s + '"]');
    if (el && !inView(el)) { try { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { el.scrollIntoView(false); } }
  }).observe(root, { attributes: true, attributeFilter: ['data-screen'] });
  new MutationObserver(function () {
    if (!root.classList.contains('is-spinning')) return;
    var w = root.querySelector('.mcw-wheel-wrap');
    if (w && !inView(w)) { try { w.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { w.scrollIntoView(); } }
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
})();
