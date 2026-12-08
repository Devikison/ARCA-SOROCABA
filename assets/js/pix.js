/* ARCA Sorocaba: copiar a chave PIX (CNPJ) em todas as páginas.
   Qualquer botão com data-pix-copy copia a chave; data-pix-tempo (ms) define quanto
   tempo o aviso fica na tela. Dentro de uma pílula (.pix-pill), o ícone vira um check verde. */
(function () {
  'use strict';
  var PIX_KEY = '19.831.448/0001-85';

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(area);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }

  function iniciar() {
    document.querySelectorAll('[data-pix-copy]').forEach(function (btn) {
      if (btn.dataset.pixPronto) return;
      btn.dataset.pixPronto = '1';
      var scope = btn.closest('[data-pix-scope]') || btn.parentElement;
      var msg = scope.querySelector('[data-pix-msg]');
      var pilula = btn.closest('.pix-pill');
      var timer;
      btn.addEventListener('click', function () {
        copyText(btn.getAttribute('data-pix-key') || PIX_KEY);
        if (msg) msg.classList.add('is-visible');
        if (pilula) pilula.classList.add('is-copiado');
        btn.classList.add('is-copiado');
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (msg) msg.classList.remove('is-visible');
          if (pilula) pilula.classList.remove('is-copiado');
          btn.classList.remove('is-copiado');
        }, Number(btn.getAttribute('data-pix-tempo')) || 9000);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
