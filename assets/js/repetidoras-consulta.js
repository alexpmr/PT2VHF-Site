// Aba Consulta de /repetidoras (pedido do Alex, 23/12/2026): consulta pública da base, só leitura, com os filtros e a
// cara do app Android. Quem filtra e ordena é o servidor (repetidoras-api/consulta.php), que manda 50 por vez; a base
// inteira nunca vem para o navegador. A posição é a do navegador e vai só na consulta.
(function () {
  'use strict';
  var painel = document.getElementById('painel-consulta'), app = document.getElementById('rc');
  if (!painel || !app || !window.fetch) return;
  var CHAVE = 'pt2vhf-repetidoras-consulta', VENDOR = '/assets/vendor/leaflet-1.9.4/';
  var $ = function (id) { return document.getElementById(id); };
  var elFiltros = $('rc-filtros'), elLista = $('rc-lista'), elStatus = $('rc-status'), elMais = $('rc-mais'),
    elTotal = $('rc-total'), elAviso = $('rc-aviso'), elNota = $('rc-mapa-nota'), elTexto = $('rc-texto'), dlg = $('rc-dialogo');

  var BANDAS = ['10 m', '6 m', '2 m', '1,25 m', '70 cm', '33 cm', '23 cm'], MODOS = ['FM', 'D-STAR', 'DMR', 'C4FM', 'APRS'];
  var SITUACOES = [['no_ar', 'Confirmada no ar'], ['desligada', 'Confirmada desligada'], ['nao_verificada', 'Não verificada']];
  var UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
  var pares = function (l) { return l.map(function (x) { return [x, x]; }); };
  var MENUS = [
    { id: 'situacoes', nome: 'Situação', todas: 'Todas', varias: true, opcoes: SITUACOES },
    { id: 'bandas', nome: 'Banda', todas: 'Todas', varias: true, opcoes: pares(BANDAS) },
    { id: 'modos', nome: 'Modo', todas: 'Todos', varias: true, opcoes: pares(MODOS) },
    { id: 'tipo', nome: 'Tipo', opcoes: [['', 'Todos'], ['repetidoras', 'Repetidoras'], ['hotspots', 'Hotspot']] },
    { id: 'uf', nome: 'UF', opcoes: [['', 'Todos os estados']].concat(pares(UFS)) },
    { id: 'raio', nome: 'Distância', opcoes: [['', 'Qualquer distância']].concat([10, 25, 50, 100, 200, 500].map(function (k) { return [String(k), 'Até ' + k + ' km']; })) }
  ];
  // null = todas marcadas (nos menus de várias); '' = sem filtro (nos de uma só)
  function padrao() { return { situacoes: null, bandas: null, modos: null, tipo: '', uf: '', raio: '', novas: false, so_favoritas: false }; }

  function ler(nome) { try { return JSON.parse(localStorage.getItem(CHAVE + nome)); } catch (e) { return null; } }
  function gravar(nome, v) { try { localStorage.setItem(CHAVE + nome, JSON.stringify(v)); } catch (e) {} }
  var filtro = padrao(), guardado = ler('-filtro');
  if (guardado) MENUS.forEach(function (m) {
    var v = guardado[m.id], validas = m.opcoes.map(function (o) { return o[0]; });
    if (m.varias ? Array.isArray(v) && v.every(function (x) { return validas.indexOf(x) >= 0; }) : validas.indexOf(v) >= 0) filtro[m.id] = v;
  });
  if (guardado) filtro.so_favoritas = guardado.so_favoritas === true;
  var favoritas = (ler('-favoritas') || []).filter(function (n) { return typeof n === 'number'; });

  var posicao = null, posEstado = 'pedir', itens = [], resposta = null, pagina = 1, vez = 0, temNovas = false;
  var mapa = null, camada = null, eu = null, marcadores = {}, foco = null, centrado = false, aberta = null;

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function mhz(v) { return v.toFixed(4).replace(/0$/, ''); }
  function shift(r) {
    var d = r.transmite - r.escuta, v = Math.abs(d);
    if (v < 0.0005) return 'simplex';
    return (d > 0 ? '+' : '−') + (v < 1 ? Math.round(v * 1000) + ' kHz' : String(+v.toFixed(3)) + ' MHz');
  }
  function virgula(v, casas) { return v.toFixed(casas).replace('.', ','); }
  function tom(v) { return virgula(v, 1) + ' Hz'; }
  function distancia(km) { return km < 10 ? virgula(km, 1) + ' km' : Math.round(km) + ' km'; }
  function cardeal(g) { return ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(g / 45) % 8]; }
  function data(iso) { return iso ? iso.slice(0, 10).split('-').reverse().join('/') : ''; }
  function numero(n) { return n.toLocaleString('pt-BR'); }
  function favorita(r) { return favoritas.indexOf(r.num) >= 0; }
  function locator(lat, lon) {
    var lo = lon + 180, la = lat + 90, L = function (n, b) { return String.fromCharCode(b + Math.floor(n)); };
    return L(lo / 20, 65) + L(la / 10, 65) + Math.floor(lo % 20 / 2) + Math.floor(la % 10) + L(lo % 2 * 12, 97) + L(la % 1 * 24, 97);
  }

  var SINAL = { confirmada: ['✔', 'Confirmada'], sem_recente: ['?', 'Sem confirmação recente'], fora: ['✖', 'Provavelmente fora'], nunca: ['–', 'Nunca aferida'] };
  function sinal(selo, comTexto) {
    if (!comTexto && selo === 'nunca') return '';
    var s = SINAL[selo];
    return '<span class="rc-sinal ' + selo + '"' + (comTexto ? '' : ' title="' + s[1] + '"') + '>' + s[0] + (comTexto ? ' ' + s[1] : '') + '</span>';
  }
  function estrelas(n) { return '<span class="rc-estrelas" role="img" aria-label="Confiança: ' + n + ' de 5">' + '★'.repeat(n) + '</span>'; }
  function selos(r) {
    var l = [r.banda];
    r.modos.forEach(function (m) { if (m !== 'FM') l.push(m === 'D-STAR' ? 'D-STAR ' + (r.rpt1 && r.rpt1.length === 8 ? r.rpt1[7] : 'B') : m); });
    if (r.hotspot) l.push('Hotspot');
    if (r.nova) l.push('Nova');
    if (r.satelite) l.push('Satélite');
    return l.map(function (x) { return '<span class="rc-selo">' + esc(x) + '</span>'; }).join('');
  }
  function descrever(r) {
    var c = r.confianca, d = c.ultima_dias, ha = d == null ? '' : d === 0 ? 'hoje' : d === 1 ? 'há 1 dia' : 'há ' + d + ' dias';
    var ultima = ha ? ', a última ' + ha : '', diverge = c.no_ar && c.fora ? ' (' + c.no_ar + ' no ar, ' + c.fora + ' fora)' : '';
    var colegas = function (n) { return n === 1 ? '1 colega' : n + ' colegas'; };
    if (c.licenca_vencida) return 'Provavelmente fora: licença vencida em ' + data(r.licenca_validade);
    if (c.selo === 'confirmada') return 'No ar, confirmada por ' + colegas(c.no_ar) + ultima + diverge;
    if (c.selo === 'fora') return 'Provavelmente fora: ' + colegas(c.fora) + (c.fora === 1 ? ' indicou' : ' indicaram') + ' fora do ar' + ultima + diverge;
    if (c.selo === 'sem_recente') return 'Sem confirmação recente: última aferição ' + (c.ultima_no_ar ? 'no ar' : 'fora do ar') + (ha ? ', ' + ha : '');
    return 'Nunca aferida';
  }

  // ---- filtros
  function filtrando(m) { return m.varias ? filtro[m.id] !== null : filtro[m.id] !== ''; }
  function desenharFiltros(menuAberto) {
    var algum = filtro.novas || filtro.so_favoritas || MENUS.some(filtrando);
    elFiltros.innerHTML = MENUS.map(function (m) {
      if (m.id === 'raio' && !posicao && !filtro.raio) return '';
      var marcadas = filtro[m.id], ab = m.id === menuAberto;
      var ops = m.opcoes.map(function (o) {
        var on = m.varias ? marcadas === null || marcadas.indexOf(o[0]) >= 0 : marcadas === o[0];
        return '<label><input type="' + (m.varias ? 'checkbox' : 'radio') + '" name="rc-' + m.id + '" value="' + esc(o[0]) + '"' + (on ? ' checked' : '') + '>' + esc(o[1]) + '</label>';
      }).join('');
      if (m.varias) ops = '<label><input type="checkbox" value="*"' + (marcadas === null ? ' checked' : '') + '>' + m.todas + '</label>' + ops;
      return '<div class="rc-menu" data-menu="' + m.id + '"><button type="button" class="rc-chip' + (filtrando(m) ? ' filtrando' : '') + '" aria-expanded="' + ab + '" aria-controls="rc-op-' + m.id + '">' + m.nome +
        ' <span aria-hidden="true">▾</span></button><div class="rc-opcoes" id="rc-op-' + m.id + '" role="group" aria-label="' + m.nome + '"' + (ab ? '' : ' hidden') + '>' + ops + '</div></div>';
    }).join('') +
      '<button type="button" class="rc-chip' + (filtro.so_favoritas ? ' filtrando' : '') + '" data-liga="so_favoritas" aria-pressed="' + filtro.so_favoritas + '">♥ Favoritas</button>' +
      (temNovas || filtro.novas ? '<button type="button" class="rc-chip' + (filtro.novas ? ' filtrando' : '') + '" data-liga="novas" aria-pressed="' + filtro.novas + '">Novas</button>' : '') +
      (algum ? '<button type="button" class="rc-chip limpar" data-limpar>Limpar filtros</button>' : '');
    if (menuAberto) ajustarMenu(menuAberto);
  }
  // o menu não passa da borda direita da tela
  function ajustarMenu(id) {
    var op = $('rc-op-' + id);
    if (!op) return;
    op.style.left = '0';
    var sobra = op.getBoundingClientRect().right - (app.getBoundingClientRect().right - 8);
    if (sobra > 0) op.style.left = -sobra + 'px';
  }
  function abrirMenu(id) {
    elFiltros.querySelectorAll('.rc-menu').forEach(function (d) {
      var on = d.dataset.menu === id;
      d.querySelector('.rc-opcoes').hidden = !on;
      d.querySelector('button').setAttribute('aria-expanded', on);
    });
    if (id) ajustarMenu(id);
  }
  function mudou(menuAberto) { gravar('-filtro', filtro); desenharFiltros(menuAberto); buscar(); }
  elFiltros.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.liga) {
      var liga = b.dataset.liga;
      filtro[liga] = !filtro[liga]; mudou();
      var novo = elFiltros.querySelector('[data-liga=' + liga + ']'); if (novo) novo.focus();
    }
    else if ('limpar' in b.dataset) { filtro = padrao(); mudou(); elTexto.focus({ preventScroll: true }); }
    else abrirMenu(b.getAttribute('aria-expanded') === 'true' ? null : b.closest('.rc-menu').dataset.menu);
  });
  elFiltros.addEventListener('change', function (e) {
    var id = e.target.closest('.rc-menu').dataset.menu, m = MENUS.filter(function (x) { return x.id === id; })[0], v = e.target.value;
    if (!m.varias) { filtro[id] = v; mudou(); elFiltros.querySelector('[data-menu=' + id + '] button').focus(); return; }
    var todas = m.opcoes.map(function (o) { return o[0]; }), l = filtro[id] === null ? todas : filtro[id];
    if (v === '*') l = e.target.checked ? todas : [];
    else l = todas.filter(function (x) { return x === v ? e.target.checked : l.indexOf(x) >= 0; });
    filtro[id] = l.length === todas.length ? null : l;
    mudou(id);
    elFiltros.querySelector('#rc-op-' + id + ' input[value="' + v + '"]').focus();
  });
  document.addEventListener('click', function (e) { if (e.target.isConnected && !e.target.closest('.rc-menu')) abrirMenu(null); });
  elFiltros.addEventListener('keydown', function (e) {
    var m = e.key === 'Escape' && e.target.closest('.rc-menu');
    if (m) { abrirMenu(null); m.querySelector('button').focus(); }
  });
  var espera = null;
  elTexto.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(buscar, 400); });
  $('rc-form').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(espera); buscar(); });

  // ---- busca
  function buscar(proxima) {
    var minha = ++vez, corpo = { texto: elTexto.value.trim(), pagina: proxima === true ? pagina + 1 : 1, favoritas: favoritas.slice(0, 200) };
    ['situacoes', 'bandas', 'modos'].forEach(function (k) { if (filtro[k] !== null) corpo[k] = filtro[k]; });
    if (filtro.tipo) corpo.tipo = filtro.tipo;
    if (filtro.uf) corpo.uf = filtro.uf;
    if (filtro.novas) corpo.novas = true;
    if (filtro.so_favoritas) corpo.so_favoritas = true;
    if (posicao) {
      // 3 casas (cerca de 100 m) bastam para a distância
      corpo.lat = +posicao.lat.toFixed(3); corpo.lon = +posicao.lon.toFixed(3);
      if (filtro.raio) corpo.raio = +filtro.raio;
    }
    elLista.setAttribute('aria-busy', 'true'); elMais.disabled = true;
    if (!itens.length) dizer('Carregando…');
    fetch('/repetidoras-api/consulta.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.mensagem || ''); return d; }); })
      .then(function (d) {
        if (minha !== vez) return;
        resposta = d; pagina = d.pagina;
        itens = proxima === true ? itens.concat(d.itens) : d.itens;
        if (d.tem_novas !== temNovas) { temNovas = d.tem_novas; var ab = elFiltros.querySelector('[aria-expanded=true]'); desenharFiltros(ab ? ab.closest('.rc-menu').dataset.menu : null); }
        mostrar(proxima === true);
      })
      .catch(function (e) {
        if (minha !== vez) return;
        // os resultados antigos não valem para o filtro novo; ao carregar mais, ficam
        if (proxima !== true) { itens = []; resposta = null; mostrar(false); }
        dizer(e.message && !(e instanceof TypeError || e instanceof SyntaxError) ? e.message : 'Não deu para consultar agora. Confira a internet e tente de novo.', true);
      })
      .then(function () { if (minha === vez) { elLista.removeAttribute('aria-busy'); elMais.disabled = false; } });
  }
  function dizer(t, tentar) {
    elStatus.innerHTML = esc(t) + (tentar ? ' <button type="button" class="rc-botao" id="rc-tentar">Tentar de novo</button>' : '');
    elStatus.hidden = !t;
  }
  elStatus.addEventListener('click', function (e) { if (e.target.id === 'rc-tentar') buscar(); });
  elMais.addEventListener('click', function () { buscar(true); });

  function seta(rumo) {
    return '<svg class="rc-seta" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(' + Math.round(rumo) + 'deg)"><path d="M12 2l7 19-7-4-7 4z"/></svg>';
  }
  function itemHtml(r) {
    return '<li><button type="button" class="rc-item' + (r.confianca.selo === 'fora' ? ' fora' : '') + '" data-num="' + r.num + '"><span><span class="rc-linha1">' +
      (favorita(r) ? '<span class="rc-coracao" title="Favorita">♥</span>' : '') + sinal(r.confianca.selo) + '<b>' + esc(r.indicativo) + '</b>' + selos(r) + '</span>' +
      '<span class="rc-freq">' + mhz(r.escuta) + ' MHz&nbsp; ' + shift(r) + (r.tom ? '&nbsp; Tom ' + tom(r.tom) : '') + '</span>' +
      '<span class="rc-lugar">' + estrelas(r.confianca.estrelas) + ' ' + esc(r.cidade) + ' – ' + esc(r.uf) + '</span></span>' +
      (r.km == null ? '' : '<span class="rc-dist"><b>' + distancia(r.km) + '</b><small>' + seta(r.rumo) + cardeal(r.rumo) + '</small></span>') + '</button></li>';
  }
  function mostrar(acrescentou) {
    var antes = acrescentou ? elLista.children.length : 0;
    elLista.innerHTML = itens.map(itemHtml).join('');
    if (acrescentou && elLista.children[antes]) elLista.children[antes].firstChild.focus({ preventScroll: true });
    else if (!acrescentou) $('rc-rolagem').scrollTop = 0;
    dizer(resposta && !itens.length ? 'Nenhuma repetidora com esses filtros.' : '');
    var d = resposta, falta = d ? d.total - itens.length : 0;
    elMais.hidden = !(d && d.pagina < d.paginas);
    elMais.textContent = 'Carregar mais (' + numero(falta) + ' restantes)';
    elTotal.textContent = d ? numero(d.total_base) + ' repetidoras cadastradas' + (d.total !== d.total_base ? ' · ' + numero(d.total) + ' no filtro' : '') : '';
    elNota.textContent = !d ? '' : falta > 0 ? 'No mapa: ' + numero(itens.length) + ' de ' + numero(d.total) + (posicao ? ', as mais próximas.' : '. Use os filtros ou "Carregar mais" na lista.') : 'No mapa: ' + numero(itens.length) + '.';
    desenharMapa();
  }

  // ---- localização do navegador
  function avisoLocal() {
    var t = { pedir: 'Permita a localização para ver as repetidoras mais próximas.', buscando: 'Procurando sua posição… Enquanto isso, a lista está por estado e cidade.',
      negada: 'A localização está bloqueada para este site. Libere no cadeado ao lado do endereço e toque em Permitir.',
      erro: 'Não deu para achar sua posição. A lista está por estado e cidade.' }[posEstado];
    elAviso.hidden = !!posicao;
    elAviso.querySelector('span').textContent = t || '';
    elAviso.querySelector('button').hidden = posEstado === 'buscando';
    elAviso.querySelector('button').textContent = posEstado === 'erro' ? 'Tentar de novo' : 'Permitir';
  }
  function localizar() {
    if (!navigator.geolocation) { posEstado = 'erro'; avisoLocal(); return; }
    posEstado = 'buscando'; avisoLocal();
    navigator.geolocation.getCurrentPosition(function (p) {
      posicao = { lat: p.coords.latitude, lon: p.coords.longitude };
      posEstado = 'ok'; avisoLocal(); desenharFiltros(); buscar();
    }, function (e) { posEstado = e.code === 1 ? 'negada' : 'erro'; avisoLocal(); }, { timeout: 20000, maximumAge: 300000 });
  }
  elAviso.querySelector('button').addEventListener('click', localizar);

  // ---- mapa
  function carregarMapa() {
    var css = document.createElement('link'), js = document.createElement('script');
    css.rel = 'stylesheet'; css.href = VENDOR + 'leaflet.css';
    js.src = VENDOR + 'leaflet.js';
    js.onload = function () {
      mapa = L.map('rc-mapa', { center: [-14.5, -51], zoom: 4 });
      mapa.attributionControl.setPrefix(false);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(mapa);
      camada = L.layerGroup().addTo(mapa);
      if (window.ResizeObserver) new ResizeObserver(function () { mapa.invalidateSize(); }).observe($('rc-mapa'));
      desenharMapa();
    };
    js.onerror = function () { elNota.textContent = 'Não deu para carregar o mapa.'; };
    document.head.appendChild(css); document.head.appendChild(js);
  }
  function cor(r) {
    var s = r.confianca.selo;
    return s === 'fora' ? '#e5484d' : s === 'confirmada' ? '#3fb950' : favorita(r) ? '#f5c400' : '#2f86d6';
  }
  function desenharMapa() {
    if (!mapa) return;
    camada.clearLayers(); marcadores = {};
    if (posicao) {
      if (!eu) eu = L.circleMarker([posicao.lat, posicao.lon], { radius: 8, color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 }).bindTooltip('Você está aqui').addTo(mapa);
      eu.setLatLng([posicao.lat, posicao.lon]);
    }
    // a repetidora em foco aparece mesmo que o filtro a esconda
    var l = foco && !itens.some(function (r) { return r.num === foco.num; }) ? itens.concat([foco]) : itens;
    l.forEach(function (r) {
      var s = SINAL[r.confianca.selo][0], m = L.marker([r.lat, r.lon], {
        alt: r.indicativo + ', ' + r.cidade + ' – ' + r.uf,
        icon: L.divIcon({ className: 'rc-pino' + (r.confianca.selo === 'fora' ? ' fora' : ''), iconSize: [26, 36], iconAnchor: [13, 36], tooltipAnchor: [0, -32],
          html: '<svg width="26" height="36" viewBox="0 0 26 36"><path d="M13 1C6.4 1 1 6.3 1 12.9 1 21.5 13 35 13 35s12-13.500 12-22.100C25 6.300 19.600 1 13 1z" fill="' + cor(r) + '" stroke="#fff" stroke-width="1.500"/><circle cx="13" cy="13" r="4.500" fill="#fff"/></svg>' })
      });
      m.bindTooltip('<b>' + (r.confianca.selo === 'nunca' ? '' : s + ' ') + esc(r.indicativo) + '</b><br>' + mhz(r.escuta) + ' MHz ' + shift(r) + '<br>' + esc(r.cidade) + ' – ' + esc(r.uf), { direction: 'top' });
      m.on('click', function () { abrirDetalhe(r); });
      camada.addLayer(m); marcadores[r.num] = m;
    });
    if (posicao && !centrado && !foco) { centrado = true; mapa.setView([posicao.lat, posicao.lon], 10); }
  }
  function vista(v) {
    app.dataset.vista = v;
    app.querySelectorAll('.rc-vistas button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.vista === v); });
    if (mapa) mapa.invalidateSize();
  }
  app.querySelector('.rc-vistas').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) vista(b.dataset.vista); });

  // ---- detalhe
  function abrirDetalhe(r) {
    aberta = r;
    var rpt = r.modos.indexOf('D-STAR') >= 0 || r.rpt1, base = r.indicativo.split('-')[0];
    var linhas = [
      r.km == null ? null : ['Distância', distancia(r.km) + ' · ' + Math.round(r.rumo) + '° ' + cardeal(r.rumo)],
      r.obs ? ['Observação', r.obs] : null, ['Indicativo da estação', r.indicativo], ['Ligação via satélite', r.satelite ? 'Sim' : 'Não'],
      r.potencia == null ? null : ['Potência', Math.round(r.potencia) + ' W'], r.altura == null ? null : ['Altura da antena', Math.round(r.altura) + ' m'],
      r.altitude == null ? null : ['Altitude do local', Math.round(r.altitude) + ' m'],
      r.licenca_validade ? ['Validade da licença', data(r.licenca_validade)] : null,
      ['Coordenadas', r.hotspot ? r.lat.toFixed(2) + ', ' + r.lon.toFixed(2) + ' (aproximadas)' : r.lat.toFixed(5) + ', ' + r.lon.toFixed(5)],
      ['Locator', r.hotspot ? locator(r.lat, r.lon).slice(0, 4) : locator(r.lat, r.lon)]
    ].filter(Boolean);
    $('rc-det-titulo').textContent = r.indicativo;
    botaoFavorita();
    $('rc-det').innerHTML = '<p class="cab"><span>' + esc(r.cidade) + ' – ' + esc(r.uf) + '</span>' + sinal(r.confianca.selo, true) + '</p><p>' + estrelas(r.confianca.estrelas) + '</p><p class="fraco">' + esc(descrever(r)) + '</p>' +
      (r.nova ? '<p class="fraco">Nova: licenciada em ' + data(r.licenciada_em) + '</p>' : '') +
      '<div class="rc-cartao"><p class="rot">Escuta (saída da repetidora)</p><p class="grande">' + mhz(r.escuta) + ' MHz <small>' + shift(r) + '</small></p><p class="rot">Transmite (entrada)</p><p class="media">' + mhz(r.transmite) + ' MHz</p>' +
      '<p>Tom: ' + (r.tom ? tom(r.tom) : 'Não') + '  ·  Modo ' + esc(r.modos.join(' + ') || 'FM') + '  ·  Banda ' + esc(r.banda) + '</p>' +
      (rpt && base.length <= 7 ? '<p class="mono">RPT1 "' + esc(r.rpt1 || base.padEnd(7) + 'B') + '"  ·  RPT2 "' + esc(r.rpt2 || base.padEnd(7) + 'G') + '"' + (r.rpt1 ? '' : ' (padrão)') + '</p>' : '') +
      (r.hotspot ? '<p style="color:var(--rc-amarelo)">Hotspot de pequeno alcance</p>' : '') + '</div>' +
      '<div class="rc-cartao rc-rumo">' + (r.km == null ? '' : '<svg viewBox="0 0 120 120" role="img" aria-label="Rumo ' + Math.round(r.rumo) + ' graus, ' + cardeal(r.rumo) + '"><circle cx="60" cy="60" r="56" fill="#0b131c" stroke="#55677a" stroke-width="2"/>' +
        [['N', 60, 20], ['L', 104, 65], ['S', 60, 111], ['O', 16, 65]].map(function (p) { return '<text x="' + p[1] + '" y="' + p[2] + '" text-anchor="middle" font-size="13" fill="' + (p[0] === 'N' ? '#ff6b6f' : '#9aa8b8') + '">' + p[0] + '</text>'; }).join('') +
        '<path transform="rotate(' + Math.round(r.rumo) + ' 60 60)" d="M60 26l12 48-12-8-12 8z" fill="#f5c400"/></svg><b>' + distancia(r.km) + '</b>') +
      (r.endereco ? '<p>' + esc(r.endereco) + '</p><p class="fraco">© OpenStreetMap</p>' : '') + '<p class="fraco">' + esc(r.cidade) + ' – ' + esc(r.uf) + '</p>' +
      (r.km == null ? '<p class="fraco">Ative a localização para ver a direção e a distância.</p>' : '') + '</div>' +
      '<div class="rc-cartao"><dl class="rc-dados">' + linhas.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join('') + '</dl></div>' +
      '<div class="rc-acoes"><button type="button" class="rc-botao cheio" data-acao="copiar">Copiar frequência</button><button type="button" class="rc-botao" data-acao="mapa">Ver no mapa</button><button type="button" class="rc-botao" data-acao="enviar">Compartilhar</button></div>' +
      '<p class="fraco">Para confirmar se está no ar ou sugerir uma correção, use o app PT2VHF Repetidoras.</p><p class="fraco" id="rc-det-aviso" role="status"></p>';
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  function botaoFavorita() {
    var on = favorita(aberta), b = $('rc-det-fav');
    b.textContent = on ? '♥' : '♡'; b.style.color = on ? 'var(--rc-vermelho)' : '';
    b.setAttribute('aria-label', on ? 'Tirar das favoritas' : 'Marcar como favorita');
  }
  function copiar(t, ok) {
    var dizerDet = function (x) { $('rc-det-aviso').textContent = x; };
    if (!navigator.clipboard) { dizerDet(t); return; }
    navigator.clipboard.writeText(t).then(function () { dizerDet(ok); }, function () { dizerDet(t); });
  }
  elLista.addEventListener('click', function (e) {
    var b = e.target.closest('[data-num]');
    if (b) abrirDetalhe(itens.filter(function (r) { return r.num === +b.dataset.num; })[0]);
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('#rc-det-fechar')) { dlg.close(); return; }
    if (e.target.closest('#rc-det-fav')) {
      if (favorita(aberta)) favoritas = favoritas.filter(function (n) { return n !== aberta.num; });
      else favoritas.push(aberta.num);
      gravar('-favoritas', favoritas); botaoFavorita(); buscar();
      return;
    }
    var a = e.target.closest('[data-acao]'), r = aberta;
    if (!a) return;
    if (a.dataset.acao === 'copiar') copiar(mhz(r.escuta), 'Frequência copiada.');
    else if (a.dataset.acao === 'mapa') {
      dlg.close(); foco = r; vista('mapa'); desenharMapa();
      if (mapa) { mapa.setView([r.lat, r.lon], 13); marcadores[r.num].openTooltip(); }
    } else {
      var t = r.indicativo + ' ' + r.cidade + '-' + r.uf + ': escuta ' + mhz(r.escuta) + ' MHz, transmite ' + mhz(r.transmite) + ' MHz (' + shift(r) + ')' + (r.tom ? ', tom ' + tom(r.tom) : '') + '. PT2VHF Repetidoras – www.pt2vhf.com/repetidoras';
      if (navigator.share) navigator.share({ text: t }).catch(function () {}); else copiar(t, 'Texto copiado para compartilhar.');
    }
  });

  // ---- começa quando a aba abre pela primeira vez
  var comecou = false;
  function comecar() {
    if (comecou || painel.hidden) return;
    comecou = true;
    desenharFiltros(); carregarMapa(); localizar(); buscar();
  }
  new MutationObserver(comecar).observe(painel, { attributes: true, attributeFilter: ['hidden'] });
  comecar();
})();
