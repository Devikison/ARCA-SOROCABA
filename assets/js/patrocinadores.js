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
  }

  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-parceiros]'), montar);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
