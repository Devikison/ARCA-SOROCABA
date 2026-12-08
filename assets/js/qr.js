/* ARCA Sorocaba: gerador de QR Code feito no próprio site (sem serviço de fora).
   Modo byte, correção de erro nível M, versões 1 a 20. Baseado no algoritmo
   público do padrão QR (ISO/IEC 18004). Uso: arcaQR.svg(texto) devolve um <svg>. */
(function (raiz) {
  'use strict';
  var ECC_M = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
  var BLOCOS_M = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];

  function modulosBrutos(v) {
    var r = (16 * v + 128) * v + 64;
    if (v >= 2) {
      var n = Math.floor(v / 7) + 2;
      r -= (25 * n - 10) * n - 55;
      if (v >= 7) r -= 36;
    }
    return r;
  }
  function palavrasDados(v) { return Math.floor(modulosBrutos(v) / 8) - ECC_M[v] * BLOCOS_M[v]; }

  function gfMul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  }
  function rsDivisor(grau) {
    var r = [];
    for (var i = 0; i < grau - 1; i++) r.push(0);
    r.push(1);
    var raizG = 1;
    for (i = 0; i < grau; i++) {
      for (var j = 0; j < r.length; j++) {
        r[j] = gfMul(r[j], raizG);
        if (j + 1 < r.length) r[j] ^= r[j + 1];
      }
      raizG = gfMul(raizG, 0x02);
    }
    return r;
  }
  function rsResto(dados, divisor) {
    var r = divisor.map(function () { return 0; });
    dados.forEach(function (b) {
      var fator = b ^ r.shift();
      r.push(0);
      divisor.forEach(function (coef, i) { r[i] ^= gfMul(coef, fator); });
    });
    return r;
  }

  function utf8(texto) {
    var s = unescape(encodeURIComponent(texto)), out = [];
    for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    return out;
  }

  function matriz(texto) {
    var bytes = utf8(texto), ver;
    for (ver = 1; ver <= 20; ver++) {
      var bitsCont = ver < 10 ? 8 : 16;
      if (4 + bitsCont + bytes.length * 8 <= palavrasDados(ver) * 8) break;
    }
    if (ver > 20) throw new Error('Texto longo demais para o QR Code');

    // bits de dados
    var bits = [];
    function por(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    por(4, 4);
    por(bytes.length, ver < 10 ? 8 : 16);
    bytes.forEach(function (b) { por(b, 8); });
    var cap = palavrasDados(ver) * 8;
    por(0, Math.min(4, cap - bits.length));
    por(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) por(pad, 8);
    var dados = [];
    for (var i = 0; i < bits.length; i += 8) {
      var b = 0;
      for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k];
      dados.push(b);
    }

    // blocos com correção de erro, intercalados
    var nBlocos = BLOCOS_M[ver], eccLen = ECC_M[ver];
    var brutos = Math.floor(modulosBrutos(ver) / 8);
    var nCurtos = nBlocos - brutos % nBlocos;
    var lenCurto = Math.floor(brutos / nBlocos);
    var div = rsDivisor(eccLen), blocos = [], p = 0;
    for (i = 0; i < nBlocos; i++) {
      var dat = dados.slice(p, p + lenCurto - eccLen + (i < nCurtos ? 0 : 1));
      p += dat.length;
      var ecc = rsResto(dat, div);
      if (i < nCurtos) dat.push(0);
      blocos.push(dat.concat(ecc));
    }
    var final = [];
    for (i = 0; i < blocos[0].length; i++) {
      for (var j = 0; j < blocos.length; j++) {
        if (i !== lenCurto - eccLen || j >= nCurtos) final.push(blocos[j][i]);
      }
    }

    // padrões fixos
    var size = ver * 4 + 17, mod = [], fixo = [];
    for (i = 0; i < size; i++) {
      mod.push([]); fixo.push([]);
      for (j = 0; j < size; j++) { mod[i].push(false); fixo[i].push(false); }
    }
    function setF(x, y, escuro) { mod[y][x] = escuro; fixo[y][x] = true; }
    for (i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    function localizador(x, y) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) setF(xx, yy, d !== 2 && d !== 4);
      }
    }
    localizador(3, 3); localizador(size - 4, 3); localizador(3, size - 4);
    if (ver > 1) {
      var nA = Math.floor(ver / 7) + 2;
      var passo = Math.ceil((ver * 4 + 4) / (nA * 2 - 2)) * 2;
      var pos = [6];
      for (var q = size - 7; pos.length < nA; q -= passo) pos.splice(1, 0, q);
      for (i = 0; i < nA; i++) for (j = 0; j < nA; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === nA - 1) || (i === nA - 1 && j === 0)) continue;
        for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) {
          setF(pos[i] + ax, pos[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
        }
      }
    }
    function formato(mask) {
      var d = (0 << 3) | mask, r = d; // nível M = 00
      for (var t = 0; t < 10; t++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var fb = ((d << 10) | r) ^ 0x5412;
      function bit(n) { return ((fb >>> n) & 1) !== 0; }
      for (t = 0; t <= 5; t++) setF(8, t, bit(t));
      setF(8, 7, bit(6)); setF(8, 8, bit(7)); setF(7, 8, bit(8));
      for (t = 9; t < 15; t++) setF(14 - t, 8, bit(t));
      for (t = 0; t < 8; t++) setF(size - 1 - t, 8, bit(t));
      for (t = 8; t < 15; t++) setF(8, size - 15 + t, bit(t));
      setF(8, size - 8, true);
    }
    formato(0);
    if (ver >= 7) {
      var rv = ver;
      for (i = 0; i < 12; i++) rv = (rv << 1) ^ ((rv >>> 11) * 0x1F25);
      var vb = (ver << 12) | rv;
      for (i = 0; i < 18; i++) {
        var bt = ((vb >>> i) & 1) !== 0, a = size - 11 + i % 3, c = Math.floor(i / 3);
        setF(a, c, bt); setF(c, a, bt);
      }
    }

    // dados em zigue-zague
    var ib = 0;
    for (var dir = size - 1; dir >= 1; dir -= 2) {
      if (dir === 6) dir = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        var x = dir - j, subindo = ((dir + 1) & 2) === 0, y = subindo ? size - 1 - vert : vert;
        if (!fixo[y][x] && ib < final.length * 8) {
          mod[y][x] = ((final[ib >>> 3] >>> (7 - (ib & 7))) & 1) !== 0;
          ib++;
        }
      }
    }

    function mascara(m) {
      for (var yy = 0; yy < size; yy++) for (var xx = 0; xx < size; xx++) {
        if (fixo[yy][xx]) continue;
        var inv;
        switch (m) {
          case 0: inv = (xx + yy) % 2 === 0; break;
          case 1: inv = yy % 2 === 0; break;
          case 2: inv = xx % 3 === 0; break;
          case 3: inv = (xx + yy) % 3 === 0; break;
          case 4: inv = (Math.floor(xx / 3) + Math.floor(yy / 2)) % 2 === 0; break;
          case 5: inv = xx * yy % 2 + xx * yy % 3 === 0; break;
          case 6: inv = (xx * yy % 2 + xx * yy % 3) % 2 === 0; break;
          default: inv = ((xx + yy) % 2 + xx * yy % 3) % 2 === 0;
        }
        if (inv) mod[yy][xx] = !mod[yy][xx];
      }
    }
    function penalidade() {
      var pen = 0, escuros = 0, yy, xx, run;
      for (yy = 0; yy < size; yy++) {
        run = 1;
        for (xx = 1; xx < size; xx++) {
          if (mod[yy][xx] === mod[yy][xx - 1]) { run++; if (run === 5) pen += 3; else if (run > 5) pen++; } else run = 1;
        }
      }
      for (xx = 0; xx < size; xx++) {
        run = 1;
        for (yy = 1; yy < size; yy++) {
          if (mod[yy][xx] === mod[yy - 1][xx]) { run++; if (run === 5) pen += 3; else if (run > 5) pen++; } else run = 1;
        }
      }
      for (yy = 0; yy < size - 1; yy++) for (xx = 0; xx < size - 1; xx++) {
        var cor = mod[yy][xx];
        if (cor === mod[yy][xx + 1] && cor === mod[yy + 1][xx] && cor === mod[yy + 1][xx + 1]) pen += 3;
      }
      for (yy = 0; yy < size; yy++) for (xx = 0; xx < size; xx++) if (mod[yy][xx]) escuros++;
      var total = size * size;
      pen += (Math.ceil(Math.abs(escuros * 20 - total * 10) / total) - 1) * 10;
      return pen;
    }
    var melhor = 0, menor = Infinity;
    for (var m = 0; m < 8; m++) {
      mascara(m); formato(m);
      var pn = penalidade();
      if (pn < menor) { menor = pn; melhor = m; }
      mascara(m);
    }
    mascara(melhor); formato(melhor);
    return mod;
  }

  function svg(texto, rotulo) {
    var mod = matriz(texto), size = mod.length, borda = 4, total = size + borda * 2, d = '';
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      if (mod[y][x]) d += 'M' + (x + borda) + ',' + (y + borda) + 'h1v1h-1z';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total +
      '" shape-rendering="crispEdges" role="img" aria-label="' + (rotulo || 'QR Code') + '">' +
      '<rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#0B1D3F"/></svg>';
  }

  var api = { matriz: matriz, svg: svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.arcaQR = api;
})(this);
