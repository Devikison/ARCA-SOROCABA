/* ARCA Sorocaba | Rastreamento 2!H
   1) Envia ao GTM (dataLayer) os cliques de WhatsApp, PIX e formulários.
   2) Acrescenta um código de origem na mensagem do WhatsApp, ex.: [IG-GUARDIAO],
      para a equipe da ARCA saber de onde veio cada contato sem precisar perguntar. */
(function () {
  var w = window; w.dataLayer = w.dataLayer || [];
  var path = location.pathname;
  var WA = /wa\.me|api\.whatsapp\.com/;
  var last = 0;

  // ---------- origem da visita (guardada na sessão) ----------
  function srcCode() {
    var KEY = 'arca_origem';
    try { var saved = sessionStorage.getItem(KEY); if (saved) return saved; } catch (e) {}
    var q = new URLSearchParams(location.search);
    var s = (q.get('utm_source') || '').toLowerCase();
    var m = (q.get('utm_medium') || '').toLowerCase();
    var code = '';
    if (s) {
      if (/^(ig|instagram)/.test(s)) code = 'IG';
      else if (/^(fb|facebook|meta)/.test(s)) code = m && /cpc|paid|ads/.test(m) ? 'META-ADS' : 'FB';
      else if (/gmn|google_business|gbp/.test(s)) code = 'GMN';
      else if (/google/.test(s)) code = /cpc|paid|ads/.test(m) ? 'GADS' : 'GOOGLE';
      else if (/whats|wpp/.test(s)) code = 'WPP';
      else code = s.replace(/[^a-z0-9]/g, '').slice(0, 10).toUpperCase();
    } else if (q.get('fbclid')) code = 'META';
    else if (q.get('gclid')) code = 'GADS';
    else {
      var r = (document.referrer || '').toLowerCase();
      if (!r || r.indexOf(location.hostname) > -1) code = 'SITE';
      else if (/instagram\./.test(r)) code = 'IG';
      else if (/facebook\.|fb\./.test(r)) code = 'FB';
      else if (/google\./.test(r)) code = 'GOOGLE';
      else code = 'LINK';
    }
    try { sessionStorage.setItem(KEY, code); } catch (e) {}
    return code;
  }
  function pageCode() {
    if (/\/bio\/?/.test(path)) return 'BIO';
    if (/guardiao/.test(path)) return 'GUARDIAO';
    if (/historia/.test(path)) return 'HISTORIA';
    if (/transparencia/.test(path)) return 'TRANSP';
    if (/blog|post/.test(path)) return 'BLOG';
    if (/privacidade/.test(path)) return 'PRIV';
    return 'HOME';
  }
  var ORIGEM = srcCode() + '-' + pageCode();

  function tagUrl(url) {
    try {
      var u = new URL(url, location.href);
      if (!WA.test(u.hostname + u.pathname)) return url;
      var t = u.searchParams.get('text') || 'Olá!';
      if (t.indexOf('[' ) > -1 && /\[[A-Z0-9-]+\]\s*$/.test(t)) return u.toString();
      u.searchParams.set('text', t + ' [' + ORIGEM + ']');
      return u.toString();
    } catch (e) { return url; }
  }

  // ---------- dataLayer ----------
  function push(o) {
    try {
      if (o.event === 'contact') { if (Date.now() - last < 1500) return; last = Date.now(); }
      o.origem = ORIGEM;
      w.dataLayer.push(o);
    } catch (e) {}
  }
  function txt(el) { return el && el.textContent ? el.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : ''; }

  var nativeOpen = w.open;
  w.open = function (url) {
    var args = Array.prototype.slice.call(arguments);
    try {
      if (url && WA.test(String(url))) {
        args[0] = tagUrl(String(url));
        var a = document.activeElement;
        var form = a && a.closest ? a.closest('form[data-wa-form]') : null;
        if (form) push({ event: 'generate_lead', form_id: form.getAttribute('data-wa-form'), form_location: path });
        else push({ event: 'contact', contact_method: 'whatsapp', link_text: txt(a) || 'whatsapp', link_location: path });
      }
    } catch (e) {}
    return nativeOpen.apply(w, args);
  };

  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var a = t.closest('a[href]');
    if (a && WA.test(a.getAttribute('href') || '')) {
      a.setAttribute('href', tagUrl(a.href));
      if (a.id !== 'bt_wpp') push({ event: 'contact', contact_method: 'whatsapp', link_text: txt(a), link_location: path });
    }
    if (t.closest('[data-pix-copy]')) push({ event: 'pix_copy', link_location: path });
  }, true);
})();
