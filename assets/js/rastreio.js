/* Rastreamento ARCA Sorocaba (Agência 2!H): envia eventos para o GTM-T7KL2PXM.
   generate_lead: formulário de contato ou voluntário enviado (abre o WhatsApp).
   contact: clique em link ou botão que abre o WhatsApp (exceto o bt_wpp da bio, que o GTM já mede pelo clique).
   pix_copy: clique em copiar a chave PIX. */
(function () {
  var w = window;
  w.dataLayer = w.dataLayer || [];
  var page = location.pathname;
  var WA = /wa\.me|api\.whatsapp\.com/;
  var last = 0;
  function push(o) { try { if (o.event === 'contact') { if (Date.now() - last < 1500) return; last = Date.now(); } w.dataLayer.push(o); } catch (e) {} }
  function txt(el) { return el && el.textContent ? el.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : ''; }

  var nativeOpen = w.open;
  w.open = function (url) {
    try {
      if (url && WA.test(String(url))) {
        var a = document.activeElement;
        var form = a && a.closest ? a.closest('form[data-wa-form]') : null;
        if (form) push({ event: 'generate_lead', form_id: form.getAttribute('data-wa-form'), form_location: page });
        else push({ event: 'contact', contact_method: 'whatsapp', link_text: txt(a) || 'whatsapp', link_location: page });
      }
    } catch (e) {}
    return nativeOpen.apply(w, arguments);
  };

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var a = t.closest('a[href]');
    if (a && a.id !== 'bt_wpp' && WA.test(a.getAttribute('href') || '')) {
      push({ event: 'contact', contact_method: 'whatsapp', link_text: txt(a), link_location: page });
    }
    if (t.closest('[data-pix-copy]')) push({ event: 'pix_copy', link_location: page });
  }, true);
})();
