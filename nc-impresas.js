// 20-12-2026 (Nelson): «que les dé para escoger las que quieran impresas: si están en su paquete, que les diga que tienen
// impresa de tal tamaño y que elijan cuál; si no, que las puedan pedir». Lo usan todas las galerías (sesion.html, evento.html).
// Se escogen entre sus ❤ y al mandar la selección; todo se cobra junto en el mismo Yappy. Precios: el catálogo de siempre
// (T.IMPRESAS / T.CATALOGO). El servidor vuelve a calcularlo todo: lo de aquí es solo para mostrar.
//
// NCImpresas.paso(caja, { fotos: [{ nombre, src }], inc: { '8x10': 1 }, pagadas: { '4x6': 2 }, actual: [...], listo(items), volver() })
// obligatoria: true → no deja seguir sin impresas (21-12-2026, regla «Descarga gratis · ya editadas»)
//   items = [{ producto, fotos: [{ foto, cant }] }]  (lo mismo que espera el servidor)
// NCImpresas.monto(items, inc, pagadas) = lo que se cobra (sin las incluidas ni las ya pagadas)
(function () {
  var T = window.NC_TIENDA;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tam() { return T.IMPRESAS.map(function (id) { return T.CATALOGO.filter(function (c) { return c.id === id; })[0]; }); }
  function porTam(items) { var r = {}; (items || []).forEach(function (i) { var n = 0; (i.fotos || []).forEach(function (x) { n += x.cant; }); if (!i.fotos) n = i.cant || 0; r[i.producto] = (r[i.producto] || 0) + n; }); return r; }
  function monto(items, inc, pagadas) {
    var n = porTam(items), t = 0; inc = inc || {}; pagadas = pagadas || {};
    tam().forEach(function (c) { t += Math.max(0, (n[c.id] || 0) - (inc[c.id] || 0) - (pagadas[c.id] || 0)) * c.precio; });
    return Math.round(t * 100) / 100;
  }
  var css = false;
  function estilos() {
    if (css) return; css = true;
    var s = document.createElement('style');
    s.textContent = '.imp-lista{display:flex;flex-direction:column;gap:10px;max-height:52vh;overflow:auto;margin:10px 0;padding-right:4px}' +
      '.imp-f{display:flex;gap:10px;align-items:flex-start;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:8px}' +
      '.imp-f img{width:64px;height:64px;object-fit:cover;border-radius:8px;flex:none;background:#1d1c1c}' +
      '.imp-f .imp-r{flex:1;display:flex;flex-direction:column;gap:6px;min-width:0}' +
      '.imp-fila{display:flex;gap:6px;align-items:center;flex-wrap:wrap}' +
      '.imp-fila select{flex:1;min-width:150px;min-height:40px;border-radius:8px;padding:0 8px;background:#2b2929;color:#FEFEFE;border:1px solid rgba(255,255,255,.25);font:inherit}' +
      '.imp-pm{display:inline-flex;align-items:center;gap:6px}.imp-pm button{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:none;color:#FEFEFE;font-size:18px;cursor:pointer}' +
      '.imp-pm b{min-width:18px;text-align:center}.imp-inc{color:#8fe0a8;font-size:12px;font-weight:700}' +
      '.imp-mas{background:none;border:0;color:#F99824;font:inherit;font-size:13px;cursor:pointer;padding:0;text-align:left}' +
      '.imp-tot{font-weight:700;margin:6px 0}';
    document.head.appendChild(s);
  }
  function paso(caja, o) {
    estilos();
    var inc = T.impresasIncluidas ? T.impresasIncluidas(o.inc) : (o.inc || {}), pag = o.pagadas || {}, dinero = T.dinero, C = tam();
    var nombres = (o.fotos || []).map(function (f) { return f.nombre; });
    // filas = [{ foto, producto, cant }]; empieza con lo que ya había escogido (solo de sus ❤)
    var filas = [];
    (o.actual || []).forEach(function (i) { (i.fotos || []).forEach(function (x) { if (nombres.indexOf(x.foto) >= 0) filas.push({ foto: x.foto, producto: i.producto, cant: x.cant }); }); });
    var hayInc = Object.keys(inc).length;
    function items() {
      var m = {}; filas.forEach(function (r) { if (!r.producto || !r.cant) return; var x = m[r.producto] = m[r.producto] || {}; x[r.foto] = (x[r.foto] || 0) + r.cant; });
      return C.filter(function (c) { return m[c.id]; }).map(function (c) { return { producto: c.id, fotos: Object.keys(m[c.id]).map(function (k) { return { foto: k, cant: m[c.id][k] }; }) }; });
    }
    // cuáles filas caen dentro de lo incluido (las primeras de cada tamaño)
    function incluidaEn() {
      var usado = {}, r = [];
      filas.forEach(function (f, i) { if (!f.producto) return; var queda = Math.max(0, (inc[f.producto] || 0) - (usado[f.producto] || 0)); r[i] = Math.min(queda, f.cant); usado[f.producto] = (usado[f.producto] || 0) + f.cant; });
      return r;
    }
    function opciones(sel) {
      return '<option value="">— No imprimir —</option>' + C.map(function (c) {
        return '<option value="' + c.id + '"' + (sel === c.id ? ' selected' : '') + '>' + esc(c.nombre.replace('Foto impresa ', '')) + ' · ' + (inc[c.id] ? 'incluida en tu paquete' : dinero(c.precio)) + '</option>';
      }).join('');
    }
    function pintar() {
      var ri = incluidaEn();
      var h = '<h3>🖼️ ¿Quieres fotos impresas?</h3>' +
        (hayInc ? '<div class="promo" style="margin:0 0 8px">🎁 <div><b>Tu paquete incluye ' + esc(T.textoIncluidas(inc)) + '.</b> Elige cuál foto quieres imprimir.' + (Object.keys(pag).length ? '' : ' Si quieres más, cada una se paga aparte.') + '</div></div>'
          : '<p class="nota" style="margin-top:0">Lleva tus fotos favoritas en papel fotográfico profesional. Elige el tamaño junto a cada foto.</p>') +
        '<div class="imp-lista">' + (o.fotos || []).map(function (f) {
          var mias = filas.map(function (r, i) { return { r: r, i: i }; }).filter(function (x) { return x.r.foto === f.nombre; });
          if (!mias.length) { filas.push({ foto: f.nombre, producto: '', cant: 1 }); mias = [{ r: filas[filas.length - 1], i: filas.length - 1 }]; }
          return '<div class="imp-f"><img src="' + esc(f.src) + '" alt="" loading="lazy" referrerpolicy="no-referrer"><div class="imp-r">' +
            mias.map(function (x) {
              return '<div class="imp-fila"><select data-t="' + x.i + '" aria-label="Tamaño para imprimir">' + opciones(x.r.producto) + '</select>' +
                (x.r.producto ? '<span class="imp-pm"><button type="button" data-m="' + x.i + '" aria-label="Una menos">−</button><b>' + x.r.cant + '</b><button type="button" data-p="' + x.i + '" aria-label="Una más">+</button></span>' : '') +
                (ri[x.i] ? '<span class="imp-inc">✓ ' + (ri[x.i] === x.r.cant ? 'Incluida' : ri[x.i] + ' incluida' + (ri[x.i] > 1 ? 's' : '')) + '</span>' : '') + '</div>';
            }).join('') +
            (mias[0].r.producto ? '<button type="button" class="imp-mas" data-otro="' + esc(f.nombre) + '">+ Otro tamaño de esta foto</button>' : '') + '</div></div>';
        }).join('') + '</div>';
      var it = items(), m = monto(it, inc, pag), n = it.length;
      h += '<p class="imp-tot">' + (!n ? 'Sin impresas' : m ? 'Impresas: ' + dinero(m) : '✓ Incluidas en tu paquete') + '</p>' +
        '<div class="fila"><button class="btn sec" id="impVolver">Atrás</button><button class="btn" id="impListo"' + (!n && o.obligatoria ? ' disabled' : '') + '>' + (n ? 'Continuar' : o.obligatoria ? 'Elige el tamaño' : 'Continuar sin impresas') + '</button></div>';
      caja.innerHTML = h;
      caja.querySelectorAll('[data-t]').forEach(function (s) { s.onchange = function () { var r = filas[+s.dataset.t]; r.producto = s.value; if (!r.cant) r.cant = 1; pintar(); }; });
      caja.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { var r = filas[+b.dataset.p]; r.cant = Math.min(20, r.cant + 1); pintar(); }; });
      caja.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () {
        var i = +b.dataset.m, r = filas[i]; r.cant--;
        if (r.cant < 1) { var otras = filas.filter(function (x) { return x.foto === r.foto; }).length; if (otras > 1) filas.splice(i, 1); else { r.producto = ''; r.cant = 1; } }
        pintar();
      }; });
      caja.querySelectorAll('[data-otro]').forEach(function (b) { b.onclick = function () {
        var k = 0; filas.forEach(function (x, i) { if (x.foto === b.dataset.otro) k = i; });
        filas.splice(k + 1, 0, { foto: b.dataset.otro, producto: '', cant: 1 }); pintar();
      }; });
      document.getElementById('impVolver').onclick = function () { o.volver && o.volver(items()); };
      document.getElementById('impListo').onclick = function () { o.listo && o.listo(items()); };
    }
    pintar();
  }
  window.NCImpresas = { paso: paso, monto: monto, porTam: porTam };
})();
