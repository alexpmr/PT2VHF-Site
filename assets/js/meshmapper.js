/* PT2VHF Meshtastic Mapper — retorno do cadastro de testadores e mapa de calor da cobertura (/meshmapper).
 * Os dados vêm de /meshmapper_data.php: só totais por célula de ~110 m. O Leaflet (local) só é carregado quando o
 * mapa se aproxima da tela. A cor de cada mancha é o SNR médio da célula: onde duas se cruzam, vence o sinal melhor;
 * a quantidade de recepções não muda a cor, só aparece no balão. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  // ---- cadastro (testers.php volta com ?testers=ok|dup|gmail|erro#testadores)
  (function () {
    var st = new URLSearchParams(location.search).get('testers'), el = $('testers-status');
    var msg = {
      ok: 'Cadastro recebido! Quando o teste abrir no Google Play, eu incluo você na lista e envio as instruções por e-mail.',
      dup: 'Este e-mail já está cadastrado.',
      gmail: 'Use um e-mail @gmail.com: o teste no Google Play só funciona com a conta Google do celular.',
      erro: 'Não deu para cadastrar. Confira o e-mail e tente de novo; se continuar, fale comigo pelo contato.'
    };
    if (Object.prototype.hasOwnProperty.call(msg, st)) {
      el.textContent = msg[st]; el.hidden = false;
      if (st === 'gmail' || st === 'erro') el.classList.add('err');
    }
    var em = document.querySelector('.testers-form input[name=email]');
    em.addEventListener('input', function () {
      var v = em.value.trim().toLowerCase();
      em.setCustomValidity(v.indexOf('@') > 0 && !/@(gmail|googlemail)\.com$/.test(v) ? msg.gmail : '');
    });
  })();

  // ---- mapa
  var VENDOR = '/assets/vendor/leaflet-1.9.4/', SNR_MIN = -20, SNR_MAX = 10;
  var RAMP = [[255, 190, 40], [240, 96, 20], [150, 10, 60]]; // fraco → forte, sempre escurecendo (igual à legenda no CSS)
  var box = $('mm-map'), nota = $('mm-note'), map, layer, cells = [], pedido = 0, timer;

  function quality(snr) { return Math.max(0, Math.min(1, (snr - SNR_MIN) / (SNR_MAX - SNR_MIN))); }
  function color(q) {
    var i = q < .5 ? 0 : 1, f = q * 2 - i, a = RAMP[i], b = RAMP[i + 1];
    return a.map(function (v, k) { return Math.round(v + (b[k] - v) * f); }).join(',');
  }
  function num(v, casas) { return v.toLocaleString('pt-BR', { maximumFractionDigits: casas || 0 }); }
  function dia(s) { return s.split('-').reverse().join('/'); }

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
        cells.forEach(function (d) { // já em ordem crescente de sinal: o melhor fica por cima
          var p = map.latLngToContainerPoint([d[0], d[1]]);
          if (p.x < -r || p.y < -r || p.x > size.x + r || p.y > size.y + r) return;
          var rgb = color(quality(d[3])), gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          gr.addColorStop(0, 'rgba(' + rgb + ',.75)');
          gr.addColorStop(.5, 'rgba(' + rgb + ',.5)');
          gr.addColorStop(1, 'rgba(' + rgb + ',0)');
          g.fillStyle = gr;
          g.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
        });
      }
    });
    return new Heat();
  }

  function load() {
    var b = map.getBounds(), este = ++pedido;
    var q = [Math.max(-180, b.getWest()), Math.max(-90, b.getSouth()), Math.min(179.999, b.getEast()), Math.min(89.999, b.getNorth())];
    fetch('/meshmapper_data.php?z=' + map.getZoom() + '&bbox=' + q.map(function (v) { return v.toFixed(3); }).join(','))
      .then(function (r) { if (!r.ok) throw Error(r.status); return r.json(); })
      .then(function (d) {
        if (este !== pedido) return; // o mapa já andou: vale só a resposta mais nova
        cells = d.cells.sort(function (x, y) { return x[3] - y[3]; });
        layer.draw();
        nota.hidden = !d.truncated;
        if (d.truncated) nota.textContent = 'Há áreas demais nesta tela. Aproxime o mapa para ver todas.';
      })
      .catch(function () {
        if (este !== pedido) return;
        nota.hidden = false; nota.textContent = 'Não deu para carregar a cobertura agora. Tente de novo em instantes.';
      });
  }

  function showCell(e) {
    var best = null, dist = 18;
    cells.forEach(function (d) {
      var k = map.latLngToContainerPoint([d[0], d[1]]).distanceTo(e.containerPoint);
      if (k < dist) { dist = k; best = d; }
    });
    if (!best) return;
    L.popup().setLatLng([best[0], best[1]]).setContent('<strong>SNR médio ' + num(best[3], 1) + ' dB</strong><br>RSSI médio ' + num(best[2]) +
      ' dBm<br>Recepções: ' + num(best[4]) + '<br>Última: ' + dia(best[5])).openOn(map);
  }

  function start(totals) {
    map = L.map(box, { center: [-14.5, -51], zoom: 4, minZoom: 3, maxZoom: 17, scrollWheelZoom: false, worldCopyJump: true });
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
    if (totals && totals.bounds) {
      var b = totals.bounds;
      map.fitBounds([[b[1], b[0]], [b[3], b[2]]], { maxZoom: 14, padding: [30, 30], animate: false });
    }
    layer = makeLayer().addTo(map);
    // a roda do mouse só dá zoom depois de um clique no mapa, para não prender a rolagem da página
    map.on('focus', function () { map.scrollWheelZoom.enable(); }).on('blur', function () { map.scrollWheelZoom.disable(); });
    map.on('click', showCell);
    map.on('moveend', function () { clearTimeout(timer); timer = setTimeout(load, 200); });
    if (totals && totals.cells) load();
  }

  function init() {
    var css = document.createElement('link'), js = document.createElement('script');
    css.rel = 'stylesheet'; css.href = VENDOR + 'leaflet.css';
    js.src = VENDOR + 'leaflet.js';
    var lib = new Promise(function (ok, no) { js.onload = ok; js.onerror = no; });
    var styled = new Promise(function (ok) { css.onload = css.onerror = ok; });
    document.head.appendChild(css); document.head.appendChild(js);
    var totals = fetch('/meshmapper_data.php').then(function (r) { if (!r.ok) throw Error(r.status); return r.json(); }).then(function (t) {
      $('mm-cells').textContent = num(t.cells);
      $('mm-samples').textContent = num(t.samples);
      $('mm-last').textContent = t.last ? dia(t.last) : '—';
      nota.hidden = t.cells > 0;
      if (!t.cells) nota.textContent = 'Ainda não há medições. O mapa começa a ser preenchido quando os testadores usarem o app.';
      return t;
    }).catch(function () {
      nota.hidden = false; nota.textContent = 'Não deu para carregar a cobertura agora. Tente de novo em instantes.';
    });
    Promise.all([totals, lib, styled]).then(function (r) { start(r[0]); }, function () {
      nota.hidden = false; nota.textContent = 'Não deu para carregar o mapa.';
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); init(); }
    }, { rootMargin: '600px' });
    io.observe(box);
  } else init();
})();
