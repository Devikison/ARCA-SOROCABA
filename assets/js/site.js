/* ARCA Sorocaba: comportamentos compartilhados por todas as páginas */
(function () {
  'use strict';

  var WA_NUMBER = '5515997124769';

  function waLink(text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }

  // ---------- menu mobile ----------
  var menuToggle = document.getElementById('menuToggle');
  var mobileNav = document.getElementById('mobileNav');

  function closeMenu() {
    mobileNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1120) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // ---------- perguntas frequentes ----------
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    var sign = item.querySelector('.faq-sign');
    var resposta = item.querySelector('.faq-a');
    if (resposta) {  // embrulha a resposta para abrir e fechar com transição suave de altura
      var caixa = document.createElement('div');
      caixa.className = 'faq-box';
      resposta.parentNode.insertBefore(caixa, resposta);
      caixa.appendChild(resposta);
    }
    btn.addEventListener('click', function () {
      var isOpen = item.classList.toggle('is-open');
      if (isOpen) {  // só uma resposta aberta por vez: fecha a que estava aberta
        var lista = item.parentElement;
        Array.prototype.forEach.call(lista.querySelectorAll(':scope > .faq-item.is-open'), function (outro) {
          if (outro === item) return;
          outro.classList.remove('is-open');
          outro.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
          outro.querySelector('.faq-sign').textContent = '+';
        });
      }
      btn.setAttribute('aria-expanded', String(isOpen));
      sign.textContent = isOpen ? '−' : '+';
    });
  });

  // ---------- doação da home: valor + frequência, PIX ou WhatsApp ----------
  var doarRoot = document.getElementById('doar');
  if (doarRoot && doarRoot.querySelector('[data-freq]')) {
    var freqButtons = doarRoot.querySelectorAll('[data-freq]');
    var valorButtons = doarRoot.querySelectorAll('[data-valor]');
    var impactoText = document.getElementById('impactoText');
    var otherWrap = document.getElementById('doarOther');
    var otherInput = document.getElementById('doarOtherInput');
    var doarBtn = document.getElementById('doarWhatsBtn');
    var state = { freq: 'mensal', valor: 30 };
    var CUSTO_MES = 30000; // valor informado pela ARCA

    // só o valor de R$ 30 tem significado definido pela ARCA
    var IMPACTOS = {
      30: 'Com R$ 30 você mantém um dia de oficina.',
      other: 'Qualquer valor ajuda a manter a casa de portas abertas.'
    };

    function currentValue() {
      if (state.valor === 0) {
        var n = parseFloat(String(otherInput.value).replace(/\./g, '').replace(',', '.'));
        return isNaN(n) || n <= 0 ? 0 : n;
      }
      return state.valor;
    }

    function fmt(n) {
      return 'R$ ' + (n % 1 === 0 ? String(n) : n.toFixed(2).replace('.', ','));
    }

    // PIX Copia e Cola (BR Code estático do Banco Central) com o valor já preenchido
    var PIX_CHAVE = '19831448000185', PIX_NOME = 'ARCA SOROCABA', PIX_CIDADE = 'SOROCABA';
    function campo(id, valor) { return id + ('0' + valor.length).slice(-2) + valor; }
    function crc16(txt) {
      var crc = 0xFFFF;
      for (var i = 0; i < txt.length; i++) {
        crc ^= txt.charCodeAt(i) << 8;
        for (var j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
      }
      return ('000' + crc.toString(16).toUpperCase()).slice(-4);
    }
    function codigoPix(valor) {
      var corpo = campo('00', '01') +
        campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', PIX_CHAVE)) +
        campo('52', '0000') + campo('53', '986') +
        campo('54', valor.toFixed(2)) +
        campo('58', 'BR') + campo('59', PIX_NOME) + campo('60', PIX_CIDADE) +
        campo('62', campo('05', '***')) + '6304';
      return corpo + crc16(corpo);
    }
    window.arcaCodigoPix = codigoPix;
    var pixBtn = doarRoot.querySelector('.btn-pix');
    var qrBox = document.getElementById('pixQr'), qrImg = document.getElementById('pixQrImg');

    function refresh() {
      var v = currentValue();
      var mensal = state.freq === 'mensal';
      impactoText.textContent = IMPACTOS[state.valor] || IMPACTOS.other;
      otherWrap.classList.toggle('is-visible', state.valor === 0);
      var resumo = document.getElementById('doarResumo');
      var pixMensal = document.getElementById('pixMensal');
      if (resumo) {
        resumo.innerHTML = v > 0
          ? '<span class="resumo-valor">' + fmt(v) + '</span> <span class="resumo-freq"><span class="freq-desk">' +
            (mensal ? 'por mês' : 'uma vez') + '</span><span class="freq-mob">' + (mensal ? 'Doação todo mês' : 'Doação só uma vez') + '</span></span>'
          : '<span class="resumo-valor">Escolha um valor</span>';
        resumo.classList.toggle('is-longo', resumo.textContent.length > 30);
      }
      doarRoot.querySelectorAll('.pix-valor').forEach(function (el) { el.textContent = fmt(v); });
      var p1 = document.getElementById('pixPasso1'), p2 = document.getElementById('pixPasso2'), p3 = document.getElementById('pixPasso3');
      var rot = document.getElementById('pixBtnRot'), aviso = document.getElementById('pixMsg');
      if (v > 0) {
        var cents = Math.round(v * 100) / 100;
        if (pixBtn) pixBtn.setAttribute('data-pix-key', codigoPix(cents));
        if (rot) rot.textContent = 'Copiar PIX de ' + fmt(v);
        if (p1) p1.innerHTML = 'Copie o código <span class="pix-nobr">PIX de <strong class="pix-valor">' + fmt(v) + '</strong>.</span>';
        if (p2) p2.innerHTML = 'No app do seu banco, escolha <strong class="pix-nobr">PIX Copia e Cola</strong> e cole o código.';
        if (p3) p3.innerHTML = 'O valor de <strong class="pix-valor">' + fmt(v) + '</strong> já aparece preenchido. Confira o nome da ARCA e confirme.';
        if (aviso) aviso.textContent = 'Código PIX de ' + fmt(v) + ' copiado. Abra o app do seu banco, escolha PIX Copia e Cola e cole.';
        if (qrBox && window.arcaQR) {
          var codigo = codigoPix(cents);
          if (qrBox.dataset.codigo !== codigo) {
            qrBox.dataset.codigo = codigo;
            qrImg.innerHTML = window.arcaQR.svg(codigo, 'QR Code do PIX de ' + fmt(v) + ' para a ARCA Sorocaba');
          }
          qrBox.hidden = false;
          doarRoot.querySelectorAll('.pix-qr-valor').forEach(function (el) { el.textContent = fmt(v); });
        }
      } else {
        if (pixBtn) pixBtn.removeAttribute('data-pix-key');
        if (qrBox) qrBox.hidden = true;
        if (rot) rot.textContent = 'Copiar chave PIX';
        if (p1) p1.textContent = 'Copie a chave PIX da ARCA (é o CNPJ da associação).';
        if (p2) p2.innerHTML = 'No app do seu banco, escolha <strong>PIX</strong> e cole a chave.';
        if (p3) p3.textContent = 'Digite o valor que você escolheu e confirme.';
        if (aviso) aviso.textContent = 'Chave PIX copiada. Agora é só colar no app do seu banco.';
      }
      if (pixMensal) pixMensal.classList.toggle('is-visible', mensal);
      var contaBig = document.getElementById('contaBig');
      var contaText = document.getElementById('contaText');
      if (contaBig && contaText) {
        var quantos = v > 0 ? Math.ceil(CUSTO_MES / v) : 0;
        if (mensal && quantos > 0) {
          contaBig.textContent = quantos.toLocaleString('pt-BR') + (quantos === 1 ? ' Guardião' : ' Guardiões');
          contaText.textContent = 'doando ' + fmt(v) + ' por mês fecham a conta da casa, que custa cerca de R$ 30 mil por mês.';
        } else {
          contaBig.textContent = 'R$ 30 mil por mês';
          contaText.textContent = 'é o custo aproximado para manter a casa aberta. Toda doação, de qualquer valor, ajuda.';
        }
      }
    }
    otherInput.addEventListener('input', refresh);

    freqButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        freqButtons.forEach(function (b) { b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        state.freq = btn.dataset.freq;
        refresh();
      });
    });
    valorButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        valorButtons.forEach(function (b) { b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        state.valor = Number(btn.dataset.valor);
        refresh();
        if (state.valor === 0) otherInput.focus();
      });
    });

    doarBtn.addEventListener('click', function (e) {
      e.preventDefault();
      var v = currentValue();
      var tipo = state.freq === 'mensal' ? 'mensal' : 'única';
      var msg = v > 0
        ? 'Olá! Quero fazer uma doação ' + tipo + ' de ' + fmt(v) + ' para a ARCA Sorocaba.'
        : 'Olá! Quero fazer uma doação ' + tipo + ' para a ARCA Sorocaba.';
      window.open(waLink(msg), '_blank', 'noopener');
    });

    refresh();
  }

  // ---------- chips de seleção múltipla ----------
  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('click', function () {
      chip.classList.toggle('is-selected');
      chip.setAttribute('aria-pressed', chip.classList.contains('is-selected') ? 'true' : 'false');
    });
  });

  // ---------- validação dos formulários: o erro aparece abaixo do campo ----------
  function validate(form) {
    var first = null;
    form.querySelectorAll('input, textarea').forEach(function (field) {
      var old = field.parentElement.querySelector('.field-error');
      if (old) old.remove();
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
      var msg = '';
      if (field.required && !field.value.trim()) msg = 'Preencha este campo para continuar.';
      else if (field.type === 'email' && field.value.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(field.value.trim())) msg = 'Confira o e-mail. Exemplo: voce@email.com';
      if (msg) {
        var err = document.createElement('span');
        err.className = 'field-error';
        err.id = field.name + '-erro-' + form.getAttribute('data-wa-form');
        err.textContent = msg;
        field.parentElement.appendChild(err);
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', err.id);
        if (!first) first = field;
      }
    });
    if (first) first.focus();
    return !first;
  }

  // ---------- formulários que abrem o WhatsApp da ARCA ----------
  // O site é estático: em vez de fingir que enviou, montamos a mensagem e abrimos o WhatsApp.
  document.querySelectorAll('form[data-wa-form]').forEach(function (form) {
    var done = form.parentElement.querySelector('.form-done');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var kind = form.getAttribute('data-wa-form');
      var val = function (name) {
        var el = form.elements[name];
        return el ? String(el.value).trim() : '';
      };
      var chips = Array.prototype.map.call(form.querySelectorAll('.chip.is-selected'), function (c) {
        return c.textContent.trim();
      });
      var text;
      if (kind === 'voluntario') {
        text = 'Olá! Meu nome é ' + (val('nome') || '(nome)') + ' e quero ser voluntário(a) na ARCA Sorocaba.';
        if (chips.length) text += ' Posso ajudar: ' + chips.join(', ') + '.';
        if (val('whatsapp')) text += ' Meu WhatsApp: ' + val('whatsapp') + '.';
      } else {
        text = 'Olá! Meu nome é ' + (val('nome') || '(nome)') + '.';
        if (val('email')) text += ' Meu e-mail: ' + val('email') + '.';
        if (val('mensagem')) text += ' ' + val('mensagem');
      }
      window.open(waLink(text), '_blank', 'noopener');
      if (done) done.classList.add('is-visible');
    });
  });
  // ---------- carrossel de fotos: passa sozinho, pode ser arrastado e retoma com suavidade ----------
  var marquee = document.getElementById('marquee');
  if (marquee) {
    var semMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var parado = semMovimento;
    var RETOMADA = 2.6;  // quanto maior, mais rápido volta ao ritmo normal depois de soltar
    var trilhos = Array.prototype.map.call(marquee.querySelectorAll('.marquee-track'), function (track, i) {
      var originais = Array.prototype.slice.call(track.children);
      originais.forEach(function (li) {
        var copia = li.cloneNode(true);
        copia.setAttribute('aria-hidden', 'true');
        copia.querySelector('img').alt = '';
        track.appendChild(copia);
      });
      return {
        el: track,
        primeiraCopia: track.children[originais.length],
        x: 0,
        ritmo: i % 2 ? 30 : -38,  // px por segundo; cada fileira vai para um lado
        v: i % 2 ? 30 : -38,
        volta: 0,
        arrastando: false
      };
    });

    function medir() {
      trilhos.forEach(function (t) { t.volta = t.primeiraCopia.offsetLeft - t.el.children[0].offsetLeft; });
    }
    function posicionar(t) {
      if (t.volta > 0) {
        while (t.x <= -t.volta) t.x += t.volta;
        while (t.x > 0) t.x -= t.volta;
      }
      t.el.style.transform = 'translateX(' + t.x + 'px)';
    }
    medir();
    window.addEventListener('resize', medir);
    window.addEventListener('load', medir);

    trilhos.forEach(function (t) {
      var ultimoX = 0, ultimoT = 0;
      t.el.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        t.arrastando = true;
        t.v = 0;
        ultimoX = e.clientX;
        ultimoT = e.timeStamp;
        t.el.classList.add('is-dragging');
        t.el.setPointerCapture(e.pointerId);
      });
      t.el.addEventListener('pointermove', function (e) {
        if (!t.arrastando) return;
        var dx = e.clientX - ultimoX;
        var dt = Math.max(e.timeStamp - ultimoT, 1) / 1000;
        t.x += dx;
        t.v = 0.75 * (dx / dt) + 0.25 * t.v;
        ultimoX = e.clientX;
        ultimoT = e.timeStamp;
        posicionar(t);
      });
      function soltar(e) {
        if (!t.arrastando) return;
        t.arrastando = false;
        t.el.classList.remove('is-dragging');
        // se a pessoa segurou parada antes de soltar, não há embalo
        if (e.timeStamp - ultimoT > 90) t.v = 0;
        t.v = Math.max(-2600, Math.min(2600, t.v));
      }
      t.el.addEventListener('pointerup', soltar);
      t.el.addEventListener('pointercancel', soltar);
      t.el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });

    // teclado: setas movem as fotos
    marquee.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      trilhos.forEach(function (t) { t.v = e.key === 'ArrowLeft' ? 900 : -900; });
    });

    var visivel = true, antes = 0;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; antes = 0; }).observe(marquee);
    }
    (function passo(agora) {
      requestAnimationFrame(passo);
      if (!visivel) return;
      var dt = antes ? Math.min((agora - antes) / 1000, 0.05) : 0;
      antes = agora;
      trilhos.forEach(function (t) {
        if (t.arrastando) return;
        var alvo = parado ? 0 : t.ritmo;
        t.v += (alvo - t.v) * (1 - Math.exp(-dt * RETOMADA));
        t.x += t.v * dt;
        posicionar(t);
      });
    })(performance.now());

    var marqueeToggle = document.getElementById('marqueeToggle');
    if (marqueeToggle) {
      marqueeToggle.setAttribute('aria-pressed', String(parado));
      marqueeToggle.textContent = parado ? 'Continuar as fotos' : 'Pausar as fotos';
      marqueeToggle.addEventListener('click', function () {
        parado = !parado;
        marqueeToggle.setAttribute('aria-pressed', String(parado));
        marqueeToggle.textContent = parado ? 'Continuar as fotos' : 'Pausar as fotos';
      });
    }
  }

  // ---------- faixas de texto infinitas ----------
  if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    document.querySelectorAll('[data-ticker] ul').forEach(function (ul) {
      var originais = Array.prototype.slice.call(ul.children);
      for (var i = 0; i < 3; i++) {
        originais.forEach(function (li) {
          var copia = li.cloneNode(true);
          copia.setAttribute('aria-hidden', 'true');
          ul.appendChild(copia);
        });
      }
      ul.parentElement.classList.add('is-ready');
    });
  }

  // ---------- surgimento ao rolar ----------
  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var observados = [];

  // títulos: cada palavra sobe de trás de uma máscara
  function dividir(no, contador) {
    Array.prototype.slice.call(no.childNodes).forEach(function (filho) {
      if (filho.nodeType === 3) {
        var frag = document.createDocumentFragment();
        filho.textContent.split(/(\s+)/).forEach(function (parte) {
          if (!parte) return;
          if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'w';
          var dentro = document.createElement('span'); dentro.textContent = parte;
          dentro.style.setProperty('--i', contador.n++);
          w.appendChild(dentro); frag.appendChild(w);
        });
        no.replaceChild(frag, filho);
      } else if (filho.nodeType === 1) {
        dividir(filho, contador);
      }
    });
  }
  if (!calmo) {
    document.querySelectorAll('.hero h1, .pg-title, .h2').forEach(function (t) {
      t.classList.remove('reveal');
      t.classList.add('split');
      dividir(t, { n: 0 });
      observados.push(t);
    });

    // textos, botões e pílulas entram em sequência dentro do bloco
    var blocos = '.hero-text, .pg-hero-text, .head, .doar-left, .pix-card, .b-main, .guardiao-text, .acolhe-text, .volunt-body, .contato-card, .duo-head, .transp-head > div, .transp-copy, .closing, .split-card > div, .card-body, .help-card, .glass, .prose, .form-wrap form, .footer-inner';
    document.querySelectorAll(blocos).forEach(function (bloco) {
      var i = 0;
      Array.prototype.forEach.call(bloco.children, function (el) {
        if (el.classList.contains('split') || el.tagName === 'H1' || el.tagName === 'FORM') return;
        el.classList.add('reveal');
        el.style.setProperty('--d', Math.min(i++ * 90, 540) + 'ms');
      });
    });

    // cards entram um depois do outro
    document.querySelectorAll('.valores, .help, .destinos, .duo-cards, .bento, .steps, .faq-list, .two-col, .contact-list, .contato-grid, .footer-grid, .badges').forEach(function (grade) {
      Array.prototype.forEach.call(grade.children, function (el, i) {
        el.classList.add('reveal');
        el.style.setProperty('--d', (i % 3) * 110 + 'ms');
      });
    });
    document.querySelectorAll('.ticker, .marquee, .doar-card, .acolhe, .guardiao, .volunt, .split-card, .panel, .transp').forEach(function (el) { el.classList.add('reveal'); });

    // fotos abrem com máscara e assentam o zoom
    document.querySelectorAll('.card-media, .b-photo, .guardiao-photo, .volunt-photo, .contato-photo, .split-card > figure, .hero-photo, .pg-hero-photo').forEach(function (el) {
      el.classList.add('mask');
      observados.push(el);
    });
  }
  var toReveal = observados.concat(Array.prototype.slice.call(document.querySelectorAll('.reveal, #prints')));
  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealIO.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.04 });
    toReveal.forEach(function (el) { revealIO.observe(el); });
  } else {
    toReveal.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ---------- empilhamento de cards no celular ----------
  (function () {
    var telaPequena = window.matchMedia('(max-width:760px)');
    var semAnim = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (semAnim) return;
    var pilhas = [];
    var pedido = false;

    function limitar(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function atualizar() {
      pedido = false;
      var vh = window.innerHeight;
      pilhas.forEach(function (itens) {
        var n = itens.length;
        // posição de cada card sem o deslocamento que nós mesmos aplicamos
        var topos = itens.map(function (c) { return c.getBoundingClientRect().top - (c._ty || 0); });
        var alturas = itens.map(function (c) { return c.offsetHeight; });
        // quanto cada card já chegou no lugar dele na pilha (0 a 1)
        var chegada = itens.map(function (c, j) {
          if (j === 0) return 0;
          var curso = Math.min(alturas[j - 1], vh * 0.8);
          return limitar(1 - (topos[j] - (c._topo || 84)) / curso);
        });
        // o último card não prende: quando ele passa do lugar dele, a pilha inteira sobe junto
        var ultimo = itens[n - 1];
        var subida = Math.min(0, topos[n - 1] - (ultimo._topo || 84));
        var saida = limitar(-subida / (vh * 0.55));
        var escalas = [], alvos = [];
        itens.forEach(function (card, i) {
          var fundo = saida;
          for (var j = i + 1; j < n; j++) fundo += chegada[j];
          escalas[i] = fundo < 0.002 ? 1 : Math.max(0.74, 1 - fundo * 0.045);
          // card que já chegou ao lugar dele fica travado ali, mesmo que seja mais alto que os da frente
          // (o navegador soltaria antes da hora); só sobe quando o último chega, todos juntos
          var lugar = card._topo || 84;
          alvos[i] = (i < n - 1 && topos[i] <= lugar + 0.5) ? lugar + subida : topos[i];
        });
        itens.forEach(function (card, i) {
          var ty = alvos[i] - topos[i];
          if (Math.abs(ty) < 0.5) ty = 0;
          card._ty = ty;
          var escala = escalas[i];
          if (escala === 1 && ty === 0) {
            card.style.transform = '';
            card.style.filter = '';
            card.style.clipPath = '';
            return;
          }
          var fundo = (1 - escala) / 0.045;
          var luz = Math.max(0.6, 1 - fundo * 0.08);
          card.style.transform = (ty ? 'translateY(' + ty.toFixed(1) + 'px) ' : '') + 'scale(' + escala.toFixed(4) + ')';
          card.style.filter = escala < 1 ? 'brightness(' + luz.toFixed(3) + ')' : '';
          // card de trás mais alto que o da frente: corta o pé para não aparecer por baixo
          var corte = 0;
          if (i + 1 < n) {
            var base = Infinity;
            for (var k = i + 1; k < n; k++) if (chegada[k] > 0) base = Math.min(base, alvos[k] + alturas[k] * escalas[k]);
            var sobra = alvos[i] + alturas[i] * escala - base;
            if (sobra > 0) corte = sobra / escala;
          }
          card.style.clipPath = corte > 0 ? 'inset(0 0 ' + corte.toFixed(1) + 'px 0 round ' + (card._raio || '0px') + ')' : '';
        });
      });
    }
    function pedir() {
      if (!pedido) { pedido = true; requestAnimationFrame(atualizar); }
    }
    function medir() {
      pilhas.forEach(function (itens) {
        itens.forEach(function (card, i) {
          // card mais alto que a tela rola até o fim antes de prender
          var livre = window.innerHeight - card.offsetHeight - 16;
          card._topo = Math.min(84 + i * 10, livre);
          card._raio = getComputedStyle(card).borderBottomLeftRadius;
          card.style.setProperty('--stack-top', card._topo + 'px');
        });
      });
      atualizar();
    }
    function montar() {
      pilhas = [];
      document.querySelectorAll('.help, .valores, .destinos, .steps, .stack-list').forEach(function (grade) {
        var itens = Array.prototype.slice.call(grade.children);
        if (telaPequena.matches && itens.length > 2) {
          grade.classList.add('stack-on');
          itens.forEach(function (c) {
            c.classList.remove('reveal');
            c.classList.add('is-in');
            c.style.removeProperty('--d');
          });
          pilhas.push(itens);
        } else {
          grade.classList.remove('stack-on');
          itens.forEach(function (c) { c._ty = 0; c.style.transform = ''; c.style.filter = ''; c.style.clipPath = ''; c.style.removeProperty('--stack-top'); });
        }
      });
      medir();
    }
    montar();
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', medir);
    window.addEventListener('load', medir);
    if (telaPequena.addEventListener) telaPequena.addEventListener('change', montar);
  })();

  // ---------- link atual no menu ----------
  var page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-full a').forEach(function (a) {
    if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page');
  });
})();
