/* PT2VHF Mesh Mapper — mapa de calor da cobertura (/meshmapper).
 * Os dados vêm de /meshmapper_data.php: só totais por célula de ~110 m. O Leaflet (local) só é carregado quando o
 * mapa se aproxima da tela. A cor vai do verde ao vermelho como em um radar de chuva, pela faixa que o site dá a cada
 * célula: quantas vezes a cobertura foi confirmada ali e com que sinal. Onde duas se cruzam, vence a mais alta;
 * nem a página nem os dados dizem quantos aparelhos passaram na célula, quando ou quem. Com a página à vista, o mapa consulta os totais a cada
 * 15 s e, se chegou medição nova, busca as células de novo, sem mexer na posição do mapa. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var T = window.MESHMAPPER_T, said = []; // textos já mostrados, para acompanhar a troca de idioma
  function say(el, key) {
    said = said.filter(function (s) { return s.el !== el; });
    if (key) { said.push({ el: el, key: key }); el.textContent = T(key); }
    el.hidden = !key;
  }

  // ---- mapa
  var VENDOR = '/assets/vendor/leaflet-1.9.4/', AO_VIVO = 15000;
  // intensidade de cada faixa e as cores, as mesmas do app (igual à legenda no CSS)
  var FAIXA = [.15, .4, .7, 1], RAMP = [[0, 74, 222, 128], [.2, 34, 197, 94], [.4, 250, 204, 21], [.7, 249, 115, 22], [1, 220, 38, 38]];
  var ESCALA = 2; // o calor é pintado com metade da resolução e ampliado: é mais rápido e já sai suave
  var box = $('mm-map'), nota = $('mm-note'), map, layer, cells = [], back = {}, pedido = 0, timer, total, enquadrando = false, mexeu = false, filtro = '', botao;
  var periodo = $('mm-period');
  // ruído: mesmos limites do app; quanto mais ruído, mais escuro
  var RUIDO = [[-100, 'nLow', '205,90,235'], [-90, 'nMid', '125,45,200'], [Infinity, 'nHigh', '45,10,95']];

  function verRuido() { return !!(periodo.view && periodo.view.value); }
  function nivel(dbm) { return RUIDO.filter(function (n) { return dbm <= n[0]; })[0]; }

  /** Cor e opacidade de cada intensidade de 0 a 255, uma vez só. */
  var cores = (function () {
    var out = new Uint8ClampedArray(1024);
    for (var v = 0; v < 256; v++) {
      var q = v / 255, i = 1;
      while (RAMP[i][0] < q) i++;
      var a = RAMP[i - 1], b = RAMP[i], f = (q - a[0]) / (b[0] - a[0]);
      for (var k = 0; k < 3; k++) out[v * 4 + k] = a[k + 1] + (b[k + 1] - a[k + 1]) * f;
      out[v * 4 + 3] = 190 * Math.min(1, q / FAIXA[0]);
    }
    return out;
  })();
  /** Pinta a intensidade em tons de cinza, em que o mais claro vence, e só depois troca o cinza pela cor. */
  function pintaCalor(g, size, r) {
    var c = document.createElement('canvas'), h = c.getContext('2d', { willReadFrequently: true });
    c.width = Math.ceil(size.x / ESCALA); c.height = Math.ceil(size.y / ESCALA);
    h.fillStyle = '#000';
    h.fillRect(0, 0, c.width, c.height);
    h.scale(1 / ESCALA, 1 / ESCALA);
    h.globalCompositeOperation = 'lighten';
    cells.forEach(function (d) {
      var p = map.latLngToContainerPoint([d[0], d[1]]);
      if (p.x < -r || p.y < -r || p.x > size.x + r || p.y > size.y + r) return;
      var v = Math.round(FAIXA[d.faixa - 1] * 255), gr = h.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      gr.addColorStop(0, 'rgb(' + v + ',' + v + ',' + v + ')');
      gr.addColorStop(.45, 'rgb(' + v + ',' + v + ',' + v + ')');
      gr.addColorStop(1, '#000');
      h.fillStyle = gr;
      h.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
    });
    var img = h.getImageData(0, 0, c.width, c.height), px = img.data;
    for (var i = 0; i < px.length; i += 4) {
      var v = px[i] * 4;
      px[i] = cores[v]; px[i + 1] = cores[v + 1]; px[i + 2] = cores[v + 2]; px[i + 3] = cores[v + 3];
    }
    h.putImageData(img, 0, 0);
    g.drawImage(c, 0, 0, c.width * ESCALA, c.height * ESCALA);
  }
  function ouvido(d) { return !!back[d[0] + ',' + d[1]]; } // a rede também ouviu o rádio de quem passou ali
  function num(v, casas) { return v.toLocaleString(document.documentElement.lang, { maximumFractionDigits: casas || 0 }); }
  function dia(s) { return new Date(s + 'T00:00:00Z').toLocaleDateString(document.documentElement.lang, { timeZone: 'UTC' }); }

  function makeLayer() {
    var Heat = L.Layer.extend({
      onAdd: function (m) {
        this._c = L.DomUtil.create('canvas', 'mm-heat leaflet-zoom-hide');
        m.getPanes().overlayPane.appendChild(this._c);
        m.on('moveend resize', this.draw, this);
        this.draw();
      },
      draw: function () {
        var size = map.getSize(), ratio = window.devicePixelRatio || 1, c = this._c, g = c.getContext('2d');
        L.DomUtil.setPosition(c, map.containerPointToLayerPoint([0, 0]));
        c.width = size.x * ratio; c.height = size.y * ratio;
        c.style.width = size.x + 'px'; c.style.height = size.y + 'px';
        g.scale(ratio, ratio);
        // raio um pouco maior que a célula, para células vizinhas formarem uma área contínua
        var cell = 256 * Math.pow(2, map.getZoom()) / 360 / 1000 * Math.max(1, Math.pow(2, 14 - map.getZoom()));
        var r = Math.max(16, cell * 1.3);
        var ruido = verRuido();
        if (!ruido) pintaCalor(g, size, Math.max(24, cell * 1.8));
        // o ruído mais alto fica por cima
        else cells.filter(function (d) { return d[4] != null; }).sort(function (x, y) { return x[4] - y[4]; }).forEach(function (d) {
          var p = map.latLngToContainerPoint([d[0], d[1]]);
          if (p.x < -r || p.y < -r || p.x > size.x + r || p.y > size.y + r) return;
          var rgb = nivel(d[4])[2], gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          gr.addColorStop(0, 'rgba(' + rgb + ',.75)');
          gr.addColorStop(.5, 'rgba(' + rgb + ',.5)');
          gr.addColorStop(1, 'rgba(' + rgb + ',0)');
          g.fillStyle = gr;
          g.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
        });
        if (!ruido) cells.filter(ouvido).forEach(function (d) { // ponto branco, como no app
          var p = map.latLngToContainerPoint([d[0], d[1]]);
          g.beginPath();
          g.arc(p.x, p.y, 3.5, 0, 2 * Math.PI);
          g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1.5;
          g.fill(); g.stroke();
        });
      }
    });
    return new Heat();
  }

  function load() {
    var b = map.getBounds(), este = ++pedido;
    var q = [Math.max(-180, b.getWest()), Math.max(-90, b.getSouth()), Math.min(179.999, b.getEast()), Math.min(89.999, b.getNorth())];
    fetch('/meshmapper_data.php?' + filtro + 'noise=1&z=' + map.getZoom() + '&bbox=' + q.map(function (v) { return v.toFixed(3); }).join(','))
      .then(function (r) { if (!r.ok) throw Error(r.status); return r.json(); })
      .then(function (d) {
        if (este !== pedido) return; // o mapa já andou: vale só a resposta mais nova
        cells = d.cells;
        cells.forEach(function (c, i) { c.faixa = d.heat[i]; });
        back = {};
        (d.back || []).forEach(function (c) { back[c[0] + ',' + c[1]] = true; });
        layer.draw();
        if (d.truncated) say(nota, 'tooMany');
        else if (total && total.cells) say(nota, '');
      })
      .catch(function () {
        if (este !== pedido) return;
        say(nota, 'dataError');
      });
  }

  function showCell(e) {
    var best = null, dist = 18;
    (verRuido() ? cells.filter(function (d) { return d[4] != null; }) : cells).forEach(function (d) {
      var k = map.latLngToContainerPoint([d[0], d[1]]).distanceTo(e.containerPoint);
      if (k < dist) { dist = k; best = d; }
    });
    if (!best) return;
    L.popup().setLatLng([best[0], best[1]]).setContent('<strong>' + T('heat' + best.faixa) + '</strong><br>' + T('popSnr') + ' ' + num(best[3], 1) + ' dB<br>' + T('popRssi') + ' ' + num(best[2]) + ' dBm' +
      (best[4] == null ? '' : '<br>' + T('popNoise') + ' ' + num(best[4]) + ' dBm (' + T(nivel(best[4])[1]) + ')') + (ouvido(best) ? '<br>' + T('back') : '')).openOn(map);
  }

  function start() {
    map = L.map(box, { center: [-14.5, -51], zoom: 4, minZoom: 0, maxZoom: 17, scrollWheelZoom: false, worldCopyJump: true });
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
    addFit();
    frame();
    map.on('movestart zoomstart', function () { if (!enquadrando) mexeu = true; }).on('resize', frame);
    layer = makeLayer().addTo(map);
    // a roda do mouse só dá zoom depois de um clique no mapa, para não prender a rolagem da página
    map.on('focus', function () { map.scrollWheelZoom.enable(); }).on('blur', function () { map.scrollWheelZoom.disable(); });
    map.on('click', showCell);
    map.on('moveend', function () { clearTimeout(timer); timer = setTimeout(load, 200); });
    if (total && total.cells) load();
    setInterval(refresh, AO_VIVO);
    document.addEventListener('visibilitychange', refresh);
  }

  /** Botão sobre o mapa: volta a mostrar 100% da cobertura e a acompanhar as medições novas. */
  function addFit() {
    var c = L.control({ position: 'topright' });
    c.onAdd = function () {
      botao = L.DomUtil.create('button', 'mm-fit');
      botao.type = 'button';
      L.DomEvent.disableClickPropagation(botao);
      L.DomEvent.on(botao, 'click', function () { map.closePopup(); mexeu = false; frame(); });
      showFit();
      return botao;
    };
    c.addTo(map);
  }
  function showFit() {
    if (!botao) return;
    botao.textContent = T('fit');
    botao.hidden = !(total && total.bounds);
  }

  /** Todas as medições na mesma tela, até a pessoa mover o mapa: daí em diante, ele fica onde ela deixou. */
  function frame() {
    var b = total && total.bounds;
    if (!b || mexeu) return;
    enquadrando = true;
    map.fitBounds([[b[1], b[0]], [b[3], b[2]]], { maxZoom: 14, paddingTopLeft: [30, 64], paddingBottomRight: [30, 30], animate: false });
    enquadrando = false;
  }

  function getTotals() {
    return fetch('/meshmapper_data.php?' + filtro).then(function (r) { if (!r.ok) throw Error(r.status); return r.json(); });
  }

  function setTotals(t) {
    total = t;
    showTotals();
    showFilters();
    showFit();
    $('mm-back').hidden = !t.back;
    say(nota, t.cells ? '' : filtro ? 'emptyPeriod' : 'empty');
  }

  function refresh() {
    if (document.hidden) return;
    var pedido = filtro;
    getTotals().then(function (t) {
      if (pedido !== filtro || (total && total.samples === t.samples && total.back === t.back && total.contributors === t.contributors)) return;
      setTotals(t);
      if (!map) return;
      frame();
      load();
    }).catch(function () { // falha passageira: o que já está no mapa continua valendo
      if (!total) say(nota, 'dataError');
    });
  }

  // ---- configuração do rádio e sinal: só aparecem quando há medições com esse dado
  function presetName(p) {
    if (p === 'CUSTOM') return T('fpCustom');
    if (p === 'OTHER') return T('fpOther');
    return p.toLowerCase().replace(/(^|_)([a-z])/g, function (m, a, c) { return c.toUpperCase(); }); // LONG_FAST → LongFast, como no Meshtastic
  }
  function showFilters() {
    if (!total) return;
    var sel = periodo.preset, atual = sel.value;
    sel.textContent = '';
    [''].concat(total.presets).forEach(function (p) { sel.add(new Option(p ? presetName(p) : T('fpAll'), p)); });
    sel.value = atual;
    sel.parentNode.hidden = !total.presets.length;
    periodo.signal.parentNode.hidden = !total.hops;
    if (periodo.view) periodo.view.parentNode.hidden = !total.noise;
  }

  // ---- período: dias inteiros, contados na data do aparelho de quem vê
  function isoDay(ago) {
    var d = new Date();
    d.setDate(d.getDate() - ago);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  /** Troca a cor do mapa entre cobertura e ruído, sem pedir nada de novo ao site. */
  function showView() {
    if (!periodo.view) return;
    $('mm-legend').hidden = verRuido();
    $('mm-legend-noise').hidden = $('mm-noise-note').hidden = !verRuido();
    if (map) { map.closePopup(); layer.draw(); }
  }
  function setPeriod(e) {
    if (e.target.name === 'view') return showView();
    var p = periodo.p.value, datas = p === 'dates', de = '', ate = '';
    [periodo.from, periodo.to].forEach(function (i) { i.parentNode.hidden = !datas; });
    if (datas) {
      de = periodo.from.value; ate = periodo.to.value;
      periodo.from.max = ate; periodo.to.min = de;
      if (de && ate && de > ate) return; // o navegador já mostra o limite; espera uma data válida
    } else if (p !== 'all') de = isoDay(p - 1);
    var extra = ['preset', 'signal'].map(function (k) { return periodo[k].value ? k + '=' + periodo[k].value + '&' : ''; }).join('');
    var novo = extra + (de ? 'from=' + de + '&' : '') + (ate ? 'to=' + ate + '&' : '');
    if (novo === filtro) return;
    filtro = novo;
    total = null;
    if (map) map.closePopup();
    refresh();
  }
  periodo.addEventListener('change', setPeriod);
  periodo.addEventListener('submit', function (e) { e.preventDefault(); });

  function showTotals() {
    if (!total) return;
    $('mm-cells').textContent = num(total.cells);
    $('mm-people').textContent = num(total.contributors);
    $('mm-samples').textContent = num(total.samples);
    $('mm-last').textContent = total.last ? dia(total.last) : '—';
  }
  document.addEventListener('meshmapper-lang', function () {
    said.forEach(function (s) { s.el.textContent = T(s.key); });
    showTotals();
    showFilters();
    showFit();
    if (map) map.closePopup();
  });

  function init() {
    var css = document.createElement('link'), js = document.createElement('script');
    css.rel = 'stylesheet'; css.href = VENDOR + 'leaflet.css';
    js.src = VENDOR + 'leaflet.js';
    var lib = new Promise(function (ok, no) { js.onload = ok; js.onerror = no; });
    var styled = new Promise(function (ok) { css.onload = css.onerror = ok; });
    document.head.appendChild(css); document.head.appendChild(js);
    var totals = getTotals().then(function (t) {
      if (!filtro) setTotals(t); // quem já escolheu um período tem o próprio pedido em andamento
      return t;
    }).catch(function () {
      say(nota, 'dataError');
    });
    Promise.all([totals, lib, styled]).then(start, function () {
      say(nota, 'mapError');
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); init(); }
    }, { rootMargin: '600px' });
    io.observe(box);
  } else init();
})();
