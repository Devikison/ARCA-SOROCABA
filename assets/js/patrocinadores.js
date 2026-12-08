/* Faixa de empresas parceiras (patrocinadores) da ARCA.
   Para incluir ou tirar uma empresa: edite só a lista abaixo.
   Arquivo da logo: assets/img/patrocinadores/<arquivo>.webp, com 144 px de altura. */
(function () {
  var PARCEIROS = [
    ['Tauste Supermercados', 'tauste-supermercados'],
    ['Banco Sicredi', 'banco-sicredi'],
    ['Oftalcenter', 'oftalcenter'],
    ['Hyster Yale', 'hyster-yale'],
    ['Confiança Supermercados', 'confianca-supermercados'],
    ['Ótica Edna Gonçalves', 'otica-edna-goncalves'],
    ['Cincotto & Drigo Exames', 'cincotto-drigo-exames'],
    ['HM Soluções Industriais', 'hm-solucoes-industriais'],
    ['Padaria Sabores da Vida', 'padaria-sabores-da-vida'],
    ['Genki Construtora', 'genki-construtora'],
    ['Persiplast', 'persiplast'],
    ['Studio Lion', 'studio-lion'],
    ['Pesqueiro Paraíso da Pesca', 'pesqueiro-paraiso-da-pesca'],
    ['André’s Pizzaria', 'andres-pizzaria'],
    ['Poiato Recicla', 'poiato-recicla'],
    ['Tintas Pig', 'tintas-pig'],
    ['ABCx Consultoria Imobiliária', 'abcx-consultoria-imobiliaria'],
    ['Óticas Precisão', 'oticas-precisao'],
    ['RAD Treinamentos', 'rad-treinamentos'],
    ['Óticas Malu Rehder', 'oticas-malu-rehder'],
    ['Instituto Adimax', 'empresa-adimax'],
    ['Óticas A Pontual', 'oticas-a-pontual'],
    ['Ótica Casa dos Óculos', 'otica-casa-dos-oculos'],
    ['Construtora Planeta', 'construtora-planeta'],
    ['Restaurante Lig-Lig', 'restaurante-lig-lig'],
    ['Auto Posto Cedro', 'auto-posto-cedro'],
    ['Almeria Barbearia', 'almeria-barbearia'],
    ['Lava-Rápido Speed Wash', 'lava-rapido-speed-wash'],
    ['Banco de Alimentos de Sorocaba', 'banco-de-alimentos'],
    ['Arquidiocese de Sorocaba', 'arquidiocese-de-sorocaba'],
    ['Óticas Carol', 'oticas-carol'],
    ['Paróquia São Paulo Apóstolo', 'paroquia-sao-paulo-apostolo']
  ];

  function lista(copia) {
    var ul = document.createElement('ul');
    ul.className = 'parceiros-lista';
    if (copia) ul.setAttribute('aria-hidden', 'true');
    PARCEIROS.forEach(function (p) {
      var li = document.createElement('li');
      var img = document.createElement('img');
      img.src = 'assets/img/patrocinadores/' + p[1] + '.webp';
      img.alt = copia ? '' : p[0];
      img.title = p[0];
      img.height = 144;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.draggable = false;
      li.appendChild(img);
      ul.appendChild(li);
    });
    return ul;
  }

  function montar(alvo) {
    if (alvo.dataset.pronto) return;
    alvo.dataset.pronto = '1';
    var trilho = document.createElement('div');
    trilho.className = 'parceiros-trilho';
    trilho.appendChild(lista(false));
    trilho.appendChild(lista(true));
    alvo.appendChild(trilho);
    animar(alvo, trilho);
  }

  /* Passa sozinho o tempo todo (não para com o mouse em cima).
     Segurar e arrastar, com mouse ou dedo, leva as logos para frente ou para trás;
     ao soltar, volta com suavidade ao ritmo normal. */
  function animar(janela, trilho) {
    var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var RITMO = -42;     // px por segundo (negativo = para a esquerda)
    var RETOMADA = 2.4;  // quanto maior, mais rápido volta ao ritmo depois de soltar
    var x = 0, v = semMovimento ? 0 : RITMO, volta = 0;
    var arrastando = false, ultimoX = 0, ultimoT = 0, moveu = 0;

    function medir() { volta = trilho.children[1].offsetLeft - trilho.children[0].offsetLeft; }
    function posicionar() {
      if (volta > 0) {
        while (x <= -volta) x += volta;
        while (x > 0) x -= volta;
      }
      trilho.style.transform = 'translate3d(' + x + 'px,0,0)';
    }
    medir();
    window.addEventListener('resize', medir);
    window.addEventListener('load', medir);
    Array.prototype.forEach.call(trilho.querySelectorAll('img'), function (img) {
      if (!img.complete) img.addEventListener('load', medir);
    });

    janela.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      arrastando = true; moveu = 0; v = 0;
      ultimoX = e.clientX; ultimoT = e.timeStamp;
      janela.classList.add('is-dragging');
      janela.setPointerCapture(e.pointerId);
    });
    janela.addEventListener('pointermove', function (e) {
      if (!arrastando) return;
      var dx = e.clientX - ultimoX;
      var dt = Math.max(e.timeStamp - ultimoT, 1) / 1000;
      x += dx; moveu += Math.abs(dx);
      v = 0.75 * (dx / dt) + 0.25 * v;
      ultimoX = e.clientX; ultimoT = e.timeStamp;
      posicionar();
    });
    function soltar(e) {
      if (!arrastando) return;
      arrastando = false;
      janela.classList.remove('is-dragging');
      if (e.timeStamp - ultimoT > 90) v = 0;  // segurou parado antes de soltar: sem embalo
      v = Math.max(-2400, Math.min(2400, v));
    }
    janela.addEventListener('pointerup', soltar);
    janela.addEventListener('pointercancel', soltar);
    janela.addEventListener('dragstart', function (e) { e.preventDefault(); });

    var visivel = true, antes = 0;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; antes = 0; }).observe(janela);
    }
    (function passo(agora) {
      requestAnimationFrame(passo);
      if (!visivel || arrastando) { antes = 0; return; }
      var dt = antes ? Math.min((agora - antes) / 1000, 0.05) : 0;
      antes = agora;
      var alvo = semMovimento ? 0 : RITMO;
      v += (alvo - v) * (1 - Math.exp(-dt * RETOMADA));
      x += v * dt;
      posicionar();
    })(0);
  }

  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-parceiros]'), montar);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
