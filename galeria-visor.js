// Visor de las galerías (24-11-2026, Nelson): pasar fotos deslizando con el dedo o arrastrando con el mouse,
// y compartir links (una foto, mis ♡, las fotos de una cara).
(function () {
  // marco: el área de la foto; cuadro: lo que se mueve; ir(+1 | -1): pasa a la siguiente / anterior
  function gestos(marco, cuadro, ir) {
    var x0 = null, y0 = 0, dx = 0, id = null;
    var foto = cuadro.querySelector('img.foto'); if (foto) zoom(marco, foto);   // 06-12: zoom en el mismo visor
    function quieto() { return marco.classList.contains('zoom') || marco.classList.contains('pellizco'); }
    marco.addEventListener('pointerdown', function (ev) {
      if (ev.button > 0 || ev.target.closest('button,a,input')) return;
      if (quieto()) { x0 = null; return; }   // con zoom el dedo mueve la foto, no la pasa
      x0 = ev.clientX; y0 = ev.clientY; dx = 0; id = ev.pointerId;
    });
    marco.addEventListener('pointermove', function (ev) {
      if (x0 === null || ev.pointerId !== id) return;
      if (quieto()) { x0 = null; marco.classList.remove('arrastrando'); cuadro.style.transform = ''; cuadro.style.opacity = ''; return; }
      dx = ev.clientX - x0;
      if (Math.abs(dx) < 8 && !marco.classList.contains('arrastrando')) return;
      if (!marco.classList.contains('arrastrando')) {
        if (Math.abs(ev.clientY - y0) > Math.abs(dx)) { x0 = null; return; }   // se mueve hacia arriba/abajo: no es pasar foto
        marco.classList.add('arrastrando'); try { marco.setPointerCapture(id); } catch (e) {}
      }
      cuadro.style.transform = 'translateX(' + dx + 'px)'; cuadro.style.opacity = String(1 - Math.min(.5, Math.abs(dx) / 600));
    });
    function soltar() {
      if (x0 === null) return;
      x0 = null; var arr = marco.classList.contains('arrastrando'); marco.classList.remove('arrastrando');
      if (!arr) return;
      var lado = dx < 0 ? 1 : -1;
      if (Math.abs(dx) > Math.min(90, marco.clientWidth * .18)) {
        cuadro.style.transform = 'translateX(' + (-lado * 60) + 'px)'; cuadro.style.opacity = '0';
        setTimeout(function () {
          ir(lado);
          cuadro.style.transition = 'none'; cuadro.style.transform = 'translateX(' + (lado * 60) + 'px)';
          void cuadro.offsetWidth; cuadro.style.transition = ''; cuadro.style.transform = ''; cuadro.style.opacity = '';
        }, 160);
      } else { cuadro.style.transform = ''; cuadro.style.opacity = ''; }
    }
    marco.addEventListener('pointerup', soltar);
    marco.addEventListener('pointercancel', soltar);
  }

  // compartir: el menú del celular; en la compu copia el link y lo avisa
  function compartir(url, titulo, texto) {
    url = new URL(url, location.href).href;
    if (navigator.share) return navigator.share({ title: titulo, text: texto, url: url }).catch(function () {});
    var listo = function () { aviso('✓ Link copiado: pégalo donde quieras'); };
    if (navigator.clipboard) return navigator.clipboard.writeText(url).then(listo, function () { prompt('Copia este link:', url); });
    prompt('Copia este link:', url);
  }
  function aviso(t) {
    var d = document.createElement('div'); d.className = 'aviso-copiado'; d.setAttribute('role', 'status'); d.textContent = t;
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200);
  }
  // cuadrícula tipo Pixieset: cada foto ocupa el ancho que le toca según su forma
  function forma(mini, img) {
    function pon() { if (img.naturalWidth) mini.style.setProperty('--r', (img.naturalWidth / img.naturalHeight).toFixed(3)); }
    if (img.complete) pon(); else img.addEventListener('load', pon, { once: true });
  }

  // ---------- 06-12-2026 (Nelson): que pasar de foto no demore ----------
  // Se bajan por adelantado las fotos de al lado. Si la grande aún no llegó, se ve la miniatura (ya está
  // en el celular por la cuadrícula) y se cambia sola cuando llega la grande.
  var cache = {}, orden = [];
  function precarga(u) {
    if (!u) return null;
    if (cache[u]) return cache[u];
    var i = new Image(); i.referrerPolicy = 'no-referrer'; i.decoding = 'async'; i.src = u;
    cache[u] = i; orden.push(u);
    if (orden.length > 24) delete cache[orden.shift()];
    return i;
  }
  function precargar(urls) { (urls || []).forEach(precarga); }
  function lista(i) { return i && i.complete && i.naturalWidth > 0; }
  // img: la foto del visor; url: la grande; mini: la de la cuadrícula (opcional);
  // alListo: cómo se pone la grande (por defecto img.src = url)
  function poner(img, url, mini, alListo) {
    alListo = alListo || function () { img.src = url; };
    if (img._zoom) img._zoom.reset();
    img.dataset.quiere = url;
    var p = precarga(url);
    if (lista(p)) { img.classList.remove('cargando'); return alListo(); }
    var m = mini && mini !== url ? precarga(mini) : null;
    if (lista(m)) { img.onerror = null; img.classList.remove('cargando'); img.src = mini; }
    else img.classList.add('cargando');
    function ya() { if (img.dataset.quiere !== url) return; img.classList.remove('cargando'); alListo(); }
    p.addEventListener('load', ya, { once: true }); p.addEventListener('error', ya, { once: true });
  }

  // ---------- 06-12-2026 (Nelson): zoom ----------
  // Celular: pellizcar o doble toque. Compu: rueda del mouse o doble clic. Con zoom, arrastrar mueve la foto.
  function zoom(marco, img) {
    if (img._zoom) return img._zoom;
    var s = 1, tx = 0, ty = 0, ps = {}, pin = null, pan = null, dosDedos = false, ultTap = null;
    function lim(v, a) { return Math.max(-a, Math.min(a, v)); }
    function pintar(anim) {
      if (s <= 1.02) { s = 1; tx = 0; ty = 0; }
      tx = lim(tx, img.offsetWidth * (s - 1) / 2); ty = lim(ty, img.offsetHeight * (s - 1) / 2);
      img.classList.toggle('zm-anim', !!anim);
      img.style.transform = s > 1 ? 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')' : '';
      marco.classList.toggle('zoom', s > 1);
    }
    function centro() { var r = img.getBoundingClientRect(); return { x: r.left + r.width / 2 - tx, y: r.top + r.height / 2 - ty }; }
    // lleva el zoom a n dejando quieto el punto (cx, cy) de la pantalla
    function a(n, cx, cy, c0, anim) {
      c0 = c0 || centro(); n = Math.max(1, Math.min(5, n));
      var ux = (cx - c0.x - tx) / s, uy = (cy - c0.y - ty) / s;
      tx = cx - c0.x - ux * n; ty = cy - c0.y - uy * n; s = n; pintar(anim);
    }
    function alternar(x, y) { if (s > 1) { s = 1; pintar(true); } else a(2.5, x, y, null, true); }
    function dos() {
      var v = Object.keys(ps).map(function (k) { return ps[k]; });
      return { d: Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) || 1, cx: (v[0].x + v[1].x) / 2, cy: (v[0].y + v[1].y) / 2 };
    }
    marco.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest('button,a,input')) return;
      ps[ev.pointerId] = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t0: Date.now() };
      var n = Object.keys(ps).length;
      if (n === 2) { dosDedos = true; marco.classList.add('pellizco'); var p = dos(); pin = { d: p.d, cx: p.cx, cy: p.cy, s: s, tx: tx, ty: ty, c0: centro() }; pan = null; }
      else if (n === 1 && s > 1) { pan = { x: ev.clientX, y: ev.clientY, tx: tx, ty: ty }; try { marco.setPointerCapture(ev.pointerId); } catch (e) {} }
    });
    marco.addEventListener('pointermove', function (ev) {
      var q = ps[ev.pointerId]; if (!q) return;
      q.x = ev.clientX; q.y = ev.clientY;
      if (pin && Object.keys(ps).length >= 2) {
        var p = dos(); s = pin.s; tx = pin.tx; ty = pin.ty;
        a(pin.s * p.d / pin.d, pin.cx, pin.cy, pin.c0);
        tx += p.cx - pin.cx; ty += p.cy - pin.cy; pintar();
      } else if (pan) { tx = pan.tx + ev.clientX - pan.x; ty = pan.ty + ev.clientY - pan.y; pintar(); }
    });
    function fin(ev) {
      var q = ps[ev.pointerId]; if (!q) return;
      delete ps[ev.pointerId];
      var quedan = Object.keys(ps);
      if (quedan.length < 2) pin = null;
      if (quedan.length === 1 && s > 1) { var o = ps[quedan[0]]; pan = { x: o.x, y: o.y, tx: tx, ty: ty }; }
      if (quedan.length) return;
      pan = null; marco.classList.remove('pellizco');
      // doble toque con el dedo (el mouse usa dblclick)
      var tap = ev.type === 'pointerup' && ev.pointerType !== 'mouse' && !dosDedos && Date.now() - q.t0 < 300 && Math.hypot(q.x - q.x0, q.y - q.y0) < 12;
      dosDedos = false;
      if (!tap) { ultTap = null; return; }
      if (ultTap && Date.now() - ultTap.t < 320 && Math.hypot(q.x - ultTap.x, q.y - ultTap.y) < 40) { ultTap = null; alternar(q.x, q.y); }
      else ultTap = { t: Date.now(), x: q.x, y: q.y };
    }
    marco.addEventListener('pointerup', fin);
    marco.addEventListener('pointercancel', fin);
    marco.addEventListener('dblclick', function (ev) { if (!ev.target.closest('button,a,input')) alternar(ev.clientX, ev.clientY); });
    marco.addEventListener('wheel', function (ev) {
      if (ev.target.closest('button')) return;
      ev.preventDefault(); a(s * Math.exp(-ev.deltaY * (ev.ctrlKey ? 0.01 : 0.0015)), ev.clientX, ev.clientY);
    }, { passive: false });
    window.addEventListener('resize', function () { s = 1; pintar(); });
    img._zoom = { reset: function () { s = 1; ps = {}; pin = pan = null; marco.classList.remove('pellizco'); pintar(); } };
    return img._zoom;
  }

  window.NCVisor = { gestos: gestos, compartir: compartir, aviso: aviso, forma: forma, precargar: precargar, poner: poner, zoom: zoom };
})();
