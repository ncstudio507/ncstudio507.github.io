/* NC Studio · «Guardar en mi galería» (25-11-2026, Nelson)
   Las fotos finales (sesiones y carreras) se guardan SIN ZIP y en calidad completa:
   - iPhone/iPad: se abre la hoja de compartir con las fotos → «Guardar N imágenes» → quedan en Fotos.
     (iPhone no guarda en Fotos con una descarga normal: por eso a algunas no les salían en la galería.)
   - Android y computadora: cada foto se descarga suelta (Android la muestra en la galería, carpeta Descargas).
   - Calidad completa: de Drive se pide el archivo original (=d), no la vista achicada.
   - Al terminar sale «✓ Listo» y se llama a listo(n) para avisarle a Nelson.
   29-11-2026 (Nelson): siempre se ve cómo va («3 de 10», al preparar y al guardar). Si una foto se traba o falla,
   NO se para todo: al final dice cuántas faltan y «Seguir con las que faltan» baja solo esas. Con op.clave recuerda
   (en ese celular) cuáles ya guardó: si se cortó, la próxima vez ofrece guardar solo las que faltan.
   Uso: NCGuardar.fotos([{ nombre, url }], { titulo, clave, listo: function (n) {} })
        NCGuardar.con([{ nombre, … }], function (item) { return Promise<File> }, { titulo, clave })   (el panel)   */
(function () {
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var LOTE = 10;          // solo si el iPhone no aguanta todas juntas: entonces de 10 en 10
  var ESPERA = 90000;     // una foto que tarda más de 90 s se da por trabada (se reintenta al final)

  // de cualquier link de Drive al archivo ORIGINAL
  function original(u) {
    u = String(u || '');
    var m = u.match(/lh3\.googleusercontent\.com\/d\/([\w-]+)/) || u.match(/drive\.google\.com\/.*[?&]id=([\w-]+)/) || u.match(/drive\.usercontent\.google\.com\/.*[?&]id=([\w-]+)/);
    return m ? 'https://lh3.googleusercontent.com/d/' + m[1] + '=d' : u;
  }
  function tipoDe(nombre, tipo) {
    var e = (String(nombre).match(/\.(\w+)$/) || [])[1]; e = e ? e.toLowerCase() : '';
    if (e === 'png') return 'image/png'; if (e === 'heic') return 'image/heic'; if (e === 'webp') return 'image/webp';
    return tipo && /^image\//.test(tipo) ? tipo : 'image/jpeg';
  }
  function conExt(nombre, tipo) { return /\.\w{3,4}$/.test(nombre) ? nombre : nombre + (tipo === 'image/png' ? '.png' : '.jpg'); }
  function bajarUna(x) {
    return fetch(original(x.url)).then(function (r) { if (!r.ok) throw new Error('foto'); return r.blob(); }).then(function (b) {
      var t = tipoDe(x.nombre, b.type), n = conExt(String(x.nombre || 'foto').replace(/[\\/:*?"<>|]+/g, '-'), t);
      return new File([b], n, { type: t });
    }).catch(function (e) {   // 18-12-2026: si el original no abre, se baja la copia (x.respaldo)
      if (!x.respaldo) throw e;
      return bajarUna({ nombre: x.nombre, url: x.respaldo });
    });
  }
  function conTiempo(p) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error('trabada')); }, ESPERA); })]); }

  // ---------- ventanita propia (igual en sesiones, carreras y el panel) ----------
  var css = document.createElement('style');
  css.textContent = '.ncg-fondo{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.ncg-caja{background:#1b1b1b;color:#fff;border-radius:18px;max-width:380px;width:100%;padding:22px 20px;text-align:center;font:15px/1.45 system-ui,-apple-system,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.5)}' +
    '.ncg-caja h3{margin:0 0 6px;font-size:19px}.ncg-caja p{margin:6px 0;color:#d9d9d9}.ncg-ico{font-size:40px;line-height:1;margin-bottom:8px}' +
    '.ncg-barra{height:8px;border-radius:8px;background:#333;overflow:hidden;margin:14px 0 6px}.ncg-barra i{display:block;height:100%;width:0;background:#F99824;transition:width .2s}' +
    '.ncg-num{font-size:22px;font-weight:700;color:#F99824;margin:4px 0}' +
    '.ncg-btn{display:block;width:100%;margin-top:12px;padding:14px;border:0;border-radius:12px;background:#F99824;color:#111;font-weight:700;font-size:16px;cursor:pointer}' +
    '.ncg-btn.sec{background:transparent;color:#ccc;border:1px solid #444;font-weight:500}.ncg-btn:disabled{opacity:.55}';
  document.head.appendChild(css);
  var fondo = null;
  function caja(html) {
    if (window.NC_CARGA && window.NC_CARGA.terminar) window.NC_CARGA.terminar();   // si estaba la camarita contando, se quita
    if (!fondo) { fondo = document.createElement('div'); fondo.className = 'ncg-fondo'; document.body.appendChild(fondo); }
    fondo.innerHTML = '<div class="ncg-caja">' + html + '</div>';
    return fondo.firstChild;
  }
  function cerrar() { if (fondo) { fondo.remove(); fondo = null; } }
  function finCuenta() { if (window.NC_CARGA && window.NC_CARGA.terminar) window.NC_CARGA.terminar(); }
  // «3 de 10» con la barrita. 29-11-2026 (Nelson): si la página tiene la camarita (nc-carga.js), la cuenta sale EN la camarita
  function progreso(titulo, sub) {
    if (window.NC_CARGA && window.NC_CARGA.progreso) {
      cerrar();
      var t = /^Guardando/.test(titulo) ? 'Guardando…' : 'Descargando…';
      return function (n, total) { window.NC_CARGA.progreso(t, n, total); };
    }
    var c = caja('<div class="ncg-ico">⬇</div><h3>' + titulo + '</h3><div class="ncg-num" id="ncgN"></div><div class="ncg-barra"><i></i></div><p style="font-size:13px">' + sub + '</p>');
    var barra = c.querySelector('i'), num = c.querySelector('#ncgN');
    return function (n, total) { barra.style.width = Math.round(100 * n / total) + '%'; num.textContent = n + ' de ' + total; };
  }

  // lo que ya guardó en este celular (por clave de galería)
  function leerHechas(clave) { try { return JSON.parse(localStorage.getItem('ncGuardadas:' + clave) || '{}'); } catch (e) { return {}; } }
  function marcar(clave, nombres, total) {
    var s = leerHechas(clave);
    nombres.forEach(function (n) { s[n] = 1; });
    try { localStorage.setItem('ncGuardadas:' + clave, JSON.stringify(s)); } catch (e) {}
    return Object.keys(s).length >= total;
  }

  function listo(n, total, op) {
    var c = caja('<div class="ncg-ico">✅</div><h3>¡Listo!</h3><p>' + (n === 1 ? 'Tu foto ya está' : 'Tus <b>' + n + ' fotos</b> ya están') + (ios ? ' en tu app <b>Fotos</b>.' : ' en tu celular (galería, carpeta <b>Descargas</b>).') + '</p>' +
      '<p style="font-size:13px">Guárdalas también en otro lugar (Drive, iCloud o la compu) para no perderlas.</p><button class="ncg-btn">Listo</button>');
    c.querySelector('button').onclick = cerrar;
    if (op.listo) try { op.listo(n, total); } catch (e) {}
  }

  // iPhone: hoja de compartir con TODAS de una vez (Nelson, 25-11-2026). Si el iPhone no aguanta tantas, de 10 en 10.
  function compartir(files, op) {
    var hechas = 0, tam = files.length;
    function pintar(msg) {
      var lote = files.slice(hechas, hechas + tam), parte = lote.length < files.length;
      var de = parte ? ' (' + (hechas + 1) + ' a ' + (hechas + lote.length) + ' de ' + files.length + ')' : '';
      var c = caja('<div class="ncg-ico">📲</div><h3>' + (hechas ? '¡Van ' + hechas + ' de ' + files.length + '! Sigue' : 'Tus fotos están listas') + '</h3>' +
        '<p>Toca el botón y luego <b>«Guardar ' + (lote.length === 1 ? 'imagen' : lote.length + ' imágenes') + '»</b>.</p>' + (msg ? '<p style="color:#ffb4a8">' + msg + '</p>' : '') +
        '<button class="ncg-btn" id="ncgOk">' + (parte ? 'Guardar en mi galería' + de : lote.length === 1 ? 'Guardar en mi galería' : 'Guardar las ' + lote.length + ' en mi galería') + '</button><button class="ncg-btn sec" id="ncgX">Cancelar</button>');
      c.querySelector('#ncgX').onclick = cerrar;
      c.querySelector('#ncgOk').onclick = function () {
        var b = this; b.disabled = true;
        navigator.share({ files: lote, title: op.titulo || 'Fotos NC Studio' }).then(function () {
          if (op.clave) marcar(op.clave, lote.map(function (f) { return f.ncNombre || f.name; }), 1e9);
          hechas += lote.length; if (hechas >= files.length) listo(files.length, files.length, op); else pintar();
        }, function (e) {
          b.disabled = false; if (e && e.name === 'AbortError') return;
          if (tam > LOTE) { tam = LOTE; pintar('Eran muchas para tu celular de una vez: van en grupos de ' + LOTE + '.'); }
          else pintar('No se pudo abrir. Inténtalo otra vez.');
        });
      };
    }
    pintar();
  }
  // Android y computadora: una descarga suelta por foto, con «3 de 10»
  function descargar(files, op) {
    var i = 0, paso = progreso('Guardando ' + (files.length === 1 ? 'tu foto' : 'tus ' + files.length + ' fotos'), 'No cierres esta página.');
    paso(0, files.length);
    (function sig() {
      if (i >= files.length) { setTimeout(function () { listo(files.length, files.length, op); }, 400); return; }
      var f = files[i++], u = URL.createObjectURL(f), a = document.createElement('a');
      a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
      if (op.clave) marcar(op.clave, [f.ncNombre || f.name], 1e9);
      paso(i, files.length);
      setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      setTimeout(sig, 450);
    })();
  }
  function guardar(files, op) {
    var puede = ios && navigator.canShare && navigator.canShare({ files: files.slice(0, 1) });
    if (puede) compartir(files, op); else descargar(files, op);
  }

  // prepara (baja) todas con «3 de 10»; las que fallan o se traban NO paran el resto: al final se ofrece seguir solo con esas
  function con(lista, bajador, op) {
    op = op || {}; lista = (lista || []).filter(Boolean);
    if (!lista.length) return;
    var nom = function (x) { return String(x.nombre || x.name || x.id || ''); };
    // ¿ya guardó parte en este celular? → ofrecer solo las que faltan
    if (op.clave && !op._yaPregunto) {
      var s = leerHechas(op.clave), faltan = lista.filter(function (x) { return !s[nom(x)]; });
      if (faltan.length && faltan.length < lista.length) {
        var c0 = caja('<div class="ncg-ico">⬇</div><h3>Ya guardaste ' + (lista.length - faltan.length) + ' de ' + lista.length + '</h3><p>¿Guardo solo las <b>' + faltan.length + '</b> que faltan?</p>' +
          '<button class="ncg-btn" id="ncgF">Solo las ' + faltan.length + ' que faltan</button><button class="ncg-btn sec" id="ncgT">Todas otra vez</button>');
        c0.querySelector('#ncgF').onclick = function () { con(faltan, bajador, Object.assign({}, op, { _yaPregunto: true })); };
        c0.querySelector('#ncgT').onclick = function () { con(lista, bajador, Object.assign({}, op, { _yaPregunto: true })); };
        return;
      }
    }
    var files = new Array(lista.length), malas = [], hechas = 0;
    var paso = progreso('Preparando ' + (lista.length === 1 ? 'tu foto' : 'tus ' + lista.length + ' fotos'), 'En calidad completa. No cierres esta página.');
    paso(0, lista.length);
    function una(k, intento) {
      return conTiempo(bajador(lista[k])).then(function (f) { try { f.ncNombre = nom(lista[k]); } catch (e) {} files[k] = f; paso(++hechas, lista.length); },
        function () { return intento < 1 ? una(k, intento + 1) : malas.push(k); });
    }
    var cola = lista.map(function (_, k) { return k; });
    function obrero() { if (!cola.length) return Promise.resolve(); return una(cola.shift(), 0).then(obrero); }
    function terminar() {
      var buenas = files.filter(Boolean);
      if (!malas.length) { guardar(buenas, op); return; }
      var c = caja('<div class="ncg-ico">⚠️</div><h3>Se pararon: ' + buenas.length + ' de ' + lista.length + ' listas</h3><p>Faltan <b>' + malas.length + '</b>. Revisa tu internet y sigue: bajo solo las que faltan.</p>' +
        '<button class="ncg-btn" id="ncgS">Seguir con las ' + malas.length + ' que faltan</button>' + (buenas.length ? '<button class="ncg-btn sec" id="ncgG">Guardar ya las ' + buenas.length + ' listas</button>' : '') + '<button class="ncg-btn sec" id="ncgX">Cancelar</button>');
      c.querySelector('#ncgS').onclick = function () {
        var otra = malas.slice(); malas = []; paso = progreso('Bajando las que faltan', 'No cierres esta página.'); paso(hechas, lista.length);
        cola = otra; Promise.all([obrero(), obrero(), obrero()]).then(terminar);
      };
      if (c.querySelector('#ncgG')) c.querySelector('#ncgG').onclick = function () { guardar(buenas, op); };
      c.querySelector('#ncgX').onclick = cerrar;
    }
    Promise.all([obrero(), obrero(), obrero()]).then(terminar);   // de 3 en 3 para no ahogar el celular
  }

  function fotos(lista, op) {
    lista = (lista || []).filter(function (x) { return x && x.url; });
    con(lista, bajarUna, op);
  }
  // con los archivos ya bajados: iPhone → hoja de compartir; si no, descarga (con «3 de 10»)
  function archivos(files, op) { files = (files || []).filter(Boolean); if (files.length) guardar(files, op || {}); }

  window.NCGuardar = { fotos: fotos, con: con, archivos: archivos, original: original, marcar: marcar, ios: ios };
})();
