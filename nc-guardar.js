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
        NCGuardar.con([{ nombre, … }], function (item) { return Promise<File> }, { titulo, clave })   (el panel)
   24-12-2026 (Nelson): 1) Al abrir una galería dentro de Instagram, Facebook o TikTok sale «Abrir en el navegador». Si se quedan ahí, al descargar: la foto se abre en el navegador del
   celular y baja ahí (o se guarda dejando el dedo encima). 2) La foto lleva la fecha de HOY, para que salga de primera en la
   galería (antes se iba al día en que se tomó). 3) Una foto pesada ya no se corta a los 90 s si sigue bajando.
   4) Las galerías muy pesadas van por partes, para que el celular no se quede sin memoria.   */
(function () {
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var LOTE = 10;          // solo si el iPhone no aguanta todas juntas: entonces de 10 en 10
  var ESPERA = 90000;     // (panel) una foto que tarda más de 90 s se da por trabada (se reintenta al final)
  var QUIETA = 45000;     // (galerías) trabada = 45 s sin que llegue nada; si sigue bajando, se espera
  var PAUSAS = [2000, 5000, 10000];   // (galerías) 24-12-2026 (Nelson): reintenta 3 veces cada foto antes de avisar que falló
  var PARTE = 250e6;      // 250 MB: hasta ahí se junta en la memoria del celular; el resto va en otra parte
  var UA = navigator.userAgent, enApp = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Bytedance|Snapchat|; wv\)/i.test(UA), aMano = false;
  // 24-12-2026: Instagram en Android no guarda lo que arma la página (salía «Listo» y no había nada): ahí siempre se abre el navegador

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
  // baja mirando que siga llegando algo (no por reloj): una final de 28 MB con datos lentos tarda más de 90 s
  function traer(url) {
    var corta = window.AbortController ? new AbortController() : null, reloj;
    function vivo() { clearTimeout(reloj); reloj = setTimeout(function () { if (corta) corta.abort(); }, QUIETA); }
    vivo();
    return fetch(url, corta ? { signal: corta.signal } : {}).then(function (r) {
      if (!r.ok) throw new Error('foto');
      if (!r.body || !r.body.getReader) return r.blob();
      var lector = r.body.getReader(), partes = [], tipo = r.headers.get('content-type') || '';
      return (function leer() { return lector.read().then(function (x) { if (x.done) return new Blob(partes, { type: tipo }); vivo(); partes.push(x.value); return leer(); }); })();
    }).then(function (b) { clearTimeout(reloj); return b; }, function (e) { clearTimeout(reloj); throw e; });
  }
  // cambia las fechas que trae el JPEG por la de ahora, sin tocar la imagen (mismos bytes, misma calidad)
  function ponerHoy(buf, ahora) {
    var b = new Uint8Array(buf), v = new DataView(buf); if (b[0] !== 0xFF || b[1] !== 0xD8) return buf;
    function dd(n) { return (n < 10 ? '0' : '') + n; }
    var a = ahora || new Date(), hms = dd(a.getHours()) + ':' + dd(a.getMinutes()) + ':' + dd(a.getSeconds()), z = -a.getTimezoneOffset();
    var zona = (z < 0 ? '-' : '+') + dd(Math.floor(Math.abs(z) / 60)) + ':' + dd(Math.abs(z) % 60);
    var exif = a.getFullYear() + ':' + dd(a.getMonth() + 1) + ':' + dd(a.getDate()) + ' ' + hms, xmp = a.getFullYear() + '-' + dd(a.getMonth() + 1) + '-' + dd(a.getDate()) + 'T' + hms;
    function pon(p, s) { for (var k = 0; k < s.length; k++) b[p + k] = s.charCodeAt(k); }
    function txt(p, n) { var s = ''; for (var k = 0; k < n; k++) s += String.fromCharCode(b[p + k]); return s; }
    function ifd(t, off, le, fin) {
      var p = t + off; if (p + 2 > fin) return; var n = v.getUint16(p, le);
      for (var k = 0; k < n; k++) {
        var e = p + 2 + k * 12; if (e + 12 > fin) return;
        var tag = v.getUint16(e, le), cuantos = v.getUint32(e + 4, le), val = v.getUint32(e + 8, le), d = t + val;
        if (tag === 0x8769) ifd(t, val, le, fin);                                                                    // el bloque con la fecha de la toma
        else if ((tag === 0x0132 || tag === 0x9003 || tag === 0x9004) && cuantos >= 20 && d + 19 <= fin) pon(d, exif);
        else if (tag >= 0x9010 && tag <= 0x9012 && cuantos >= 7 && d + 6 <= fin) pon(d, zona);
      }
    }
    for (var p = 2; p + 4 < b.length && b[p] === 0xFF && b[p + 1] !== 0xDA;) {
      var fin = p + 2 + v.getUint16(p + 2); if (fin > b.length) break;
      if (b[p + 1] === 0xE1) {
        if (txt(p + 4, 4) === 'Exif') { var t = p + 10, le = b[t] === 0x49; ifd(t, v.getUint32(t + 4, le), le, fin); }
        else if (txt(p + 4, 28) === 'http://ns.adobe.com/xap/1.0/') {
          var s = txt(p + 4, fin - p - 4), re = /\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(?:\.\d+)?)?([+-]\d\d:\d\d)?/g, m;
          while ((m = re.exec(s))) { pon(p + 4 + m.index, m[1] ? xmp : xmp.slice(0, 16)); if (m[2]) pon(p + 4 + m.index + m[0].length - 6, zona); }
        }
      }
      p = fin;
    }
    return buf;
  }
  function bajarUna(x, ultimo) {
    return traer(original(x.url)).then(function (b) {
      var t = tipoDe(x.nombre, b.type), n = conExt(String(x.nombre || 'foto').replace(/[\\/:*?"<>|]+/g, '-'), t);
      if (t !== 'image/jpeg') return new File([b], n, { type: t });
      return b.arrayBuffer().then(function (buf) { try { ponerHoy(buf); } catch (e) {} return new File([buf], n, { type: t }); });
    }).catch(function (e) {   // 18-12-2026: si el original no abre, se baja la copia (x.respaldo); solo en el último intento
      if (!x.respaldo || !ultimo) throw e;
      return bajarUna({ nombre: x.nombre, url: x.respaldo });
    });
  }  function conTiempo(p) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error('trabada')); }, ESPERA); })]); }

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
      return function (n, total) { window.NC_CARGA.progreso(t, n, total); var s = document.querySelector('#ncCarga small'); if (s && total > 1 && /Android/i.test(UA) && !enApp) s.insertAdjacentHTML('beforeend', '<br><br>Si tu navegador pregunta por «varios archivos»,<br>toca <strong style="color:#F99824">«Permitir»</strong>.'); };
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
    if (op._sigue) { op._sigue(n); return; }   // galería pesada: falta otra parte
    n = op._total || n;
    if (n > 1 && op._lista && !op._seguro && !aMano && /Android/i.test(UA)) { confirmar(n, total, op); return; }
    var c = caja('<div class="ncg-ico">✅</div><h3>' + (n === 1 ? '¡Ya se descargó tu foto!' : '¡Ya se descargaron tus ' + n + ' fotos!') + '</h3><p>' + (n === 1 ? 'Búscala' : 'Búscalas') + (ios ? ' en tu app <b>Fotos</b>' : ' en tu <b>galería</b> (carpeta <b>Descargas</b>)') + (op.hoy ? ', con la <b>fecha de hoy</b>.' : '.') + '</p>' +
      '<p style="font-size:13px">Guárdalas también en otro lugar (Drive, iCloud o la compu) para no perderlas.</p>' + (op.hoy && !aMano ? '<p style="font-size:13px"><a href="#" id="ncgNo" style="color:#F99824">¿No te aparece' + (n === 1 ? '' : 'n') + '? Guárdala' + (n === 1 ? '' : 's') + ' a mano</a></p>' : '') + '<button class="ncg-btn">Listo</button>');
    c.querySelector('button').onclick = cerrar;
    if (c.querySelector('#ncgNo')) c.querySelector('#ncgNo').onclick = function (e) { e.preventDefault(); op._otra(); };
    if (op.listo) try { op.listo(n, total); } catch (e) {}
  }

  // 24-12-2026: el navegador de Android pide permiso para bajar varias seguidas y, si no queda permitido, bloquea de la 2.ª en
  // adelante sin avisarle a la página. Por eso se pregunta, y si faltan se guardan con un toque por foto (eso no pide permiso).
  function confirmar(n, total, op) {
    var c = caja('<div class="ncg-ico">📥</div><h3>¿Te salieron las ' + n + ' fotos?</h3><p>Mira tu <b>galería</b> (carpeta <b>Descargas</b>), con la fecha de hoy.</p><p style="font-size:13px">Si tu navegador preguntó por «descargar varios archivos» y no te dejó, toca «No, me faltan».</p>' +
      '<button class="ncg-btn" id="ncgSi">Sí, ya las tengo</button><button class="ncg-btn sec" id="ncgFaltan">No, me faltan</button>');
    c.querySelector('#ncgSi').onclick = function () { listo(n, total, Object.assign({}, op, { _seguro: true })); };
    c.querySelector('#ncgFaltan').onclick = function () {
      if (op.clave) { var s = leerHechas(op.clave); op._lista.forEach(function (x) { delete s[x.nombre]; }); try { localStorage.setItem('ncGuardadas:' + op.clave, JSON.stringify(s)); } catch (e) {} }
      unaPorUna(op._lista, op);
    };
  }
  function unaPorUna(lista, op) {
    var k = 0, n = lista.length, listas = {};
    function pide(i) { if (i < n && !listas[i]) { listas[i] = bajarUna(lista[i], true); listas[i].catch(function () { delete listas[i]; }); } return listas[i]; }
    (function ver() {
      if (k >= n) { listo(n, n, Object.assign({}, op, { _seguro: true })); return; }
      var c = caja('<h3>Foto ' + (k + 1) + ' de ' + n + '</h3><p>Un toque por foto. Así tu navegador no pide permiso.</p><img alt="" style="display:block;margin:10px auto 0;max-width:100%;max-height:42vh;border-radius:12px">' +
        '<button class="ncg-btn" id="ncgUna" disabled>Preparando…</button><button class="ncg-btn sec" id="ncgSalta">Esta ya la tengo</button><button class="ncg-btn sec" id="ncgX">Cerrar</button>');
      var b = c.querySelector('#ncgUna'), i = k, vista = '';
      function sigue() { if (vista) URL.revokeObjectURL(vista); if (op.clave) marcar(op.clave, [lista[i].nombre], 1e9); delete listas[i]; k++; ver(); }
      c.querySelector('#ncgX').onclick = cerrar;
      c.querySelector('#ncgSalta').onclick = sigue;
      pide(i).then(function (file) {
        if (k !== i || !b.isConnected) return;
        vista = URL.createObjectURL(file); c.querySelector('img').src = vista;
        b.disabled = false; b.textContent = '⬇ Guardar foto ' + (i + 1) + ' de ' + n;
        b.onclick = function () { b.disabled = true; soltar(file); b.textContent = '✓ Guardando…'; setTimeout(sigue, 700); };
        pide(i + 1);
      }, function () { if (k !== i || !b.isConnected) return; b.disabled = false; b.textContent = 'Reintentar'; b.onclick = ver; });
    })();
  }

  // plan B que sirve en cualquier navegador: se ve la foto y se guarda dejando el dedo encima
  function manual(files, op) {
    var k = 0, u = '';
    (function ver() {
      if (u) URL.revokeObjectURL(u); u = URL.createObjectURL(files[k]);
      var ult = k === files.length - 1;
      var c = caja('<h3>' + (files.length > 1 ? 'Foto ' + (k + 1) + ' de ' + files.length : 'Tu foto') + '</h3><p><b>Deja el dedo sobre la foto</b> y toca «Guardar» o «Descargar imagen».</p>' +
        '<img alt="Tu foto" style="display:block;margin:10px auto 0;max-width:100%;max-height:52vh;border-radius:12px;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto"><button class="ncg-btn" id="ncgSig">' + (ult ? 'Terminé' : 'Siguiente foto') + '</button><button class="ncg-btn sec" id="ncgX">Cerrar</button>');
      c.querySelector('img').src = u;
      c.querySelector('#ncgX').onclick = cerrar;
      c.querySelector('#ncgSig').onclick = function () { if (!ult) { k++; ver(); return; } if (op._sigue) op._sigue(files.length); else { cerrar(); if (op.listo) try { op.listo(op._total || files.length); } catch (e) {} } };
    })();
  }

  // Instagram, Facebook, TikTok y la app NC: su navegador no guarda archivos. Se abre esta misma página en el navegador del
  // celular con las fotos ya escogidas (?bajar=…). Devuelve true si se encargó; «aqui» sigue sin salir (guardar a mano).
  function comparteFotos() { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] })); } catch (e) { return false; } }
  function alNavegador(href) {   // este mismo link, en el navegador del celular
    return ios ? 'x-safari-' + href : 'intent://' + href.replace(/^https?:\/\//, '') + '#Intent;scheme=' + location.protocol.replace(':', '') + ';action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end';
  }
  function fuera(nombres, aqui) {
    if (!enApp || aMano || (ios && comparteFotos())) return false;
    var l = new URL(location.href); l.hash = ''; l.searchParams.set('bajar', nombres.join(','));
    var link = alNavegador(l.href);
    var c = caja('<div class="ncg-ico">📲</div><h3>' + (nombres.length === 1 ? 'Tu foto se descarga' : 'Tus ' + nombres.length + ' fotos se descargan') + ' en tu navegador</h3><p>Si te pregunta, toca <b>«Continuar»</b>. Si no se abrió, toca el botón.</p>' +
      '<a class="ncg-btn" id="ncgNav" style="box-sizing:border-box;text-decoration:none">Abrir y descargar</a><button class="ncg-btn sec" id="ncgAqui">Guardar aquí, sin salir</button><button class="ncg-btn sec" id="ncgX">Cancelar</button>');
    c.querySelector('#ncgNav').href = link;
    c.querySelector('#ncgX').onclick = cerrar;
    c.querySelector('#ncgAqui').onclick = function () { aMano = true; cerrar(); aqui(); };
    try { location.href = link; } catch (e) {}
    return true;
  }
  // la página abre con ?bajar=…: bajan solas (en iPhone queda el toque de «Guardar en mi galería», que lo pide el celular)
  function llegada(bajar) {
    var l = new URL(location.href), q = l.searchParams.get('bajar'); if (!q || enApp) return;
    l.searchParams.delete('bajar'); try { history.replaceState(history.state, '', l.href); } catch (e) {}   // si comparte el link, va limpio
    var n = q.split(',').filter(Boolean); if (!n.length) return;
    bajar(n);   // Nelson: sin otro botón, empieza sola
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
  function soltar(f) {   // manda UNA foto a la galería (Android) o a Descargas (computadora)
    var u = URL.createObjectURL(f), a = document.createElement('a');
    a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }
  // Android y computadora: una descarga suelta por foto, con «3 de 10»
  function descargar(files, op) {
    var i = 0, paso = progreso('Guardando ' + (files.length === 1 ? 'tu foto' : 'tus ' + files.length + ' fotos'), 'No cierres esta página.');
    paso(0, files.length);
    (function sig() {
      if (i >= files.length) { setTimeout(function () { listo(files.length, files.length, op); }, 400); return; }
      var f = files[i++]; soltar(f);
      if (op.clave) marcar(op.clave, [f.ncNombre || f.name], 1e9);
      paso(i, files.length);
      setTimeout(sig, 450);
    })();
  }
  function guardar(files, op) {
    if (aMano) { manual(files, op); return; }
    var puede = ios && navigator.canShare && navigator.canShare({ files: files.slice(0, 1) });
    if (puede) compartir(files, op); else descargar(files, op);
  }

  // prepara (baja) todas con «3 de 10»; las que fallan o se traban NO paran el resto: al final se ofrece seguir solo con esas
  function con(lista, bajador, op) {
    op = op || {}; lista = (lista || []).filter(Boolean);
    if (!lista.length) return;
    var nom = function (x) { return String(x.nombre || x.name || x.id || ''); };
    // ¿ya guardó parte en este celular? → ofrecer solo las que faltan
    if (op.clave && !op._yaPregunto && !aMano) {
      var s = leerHechas(op.clave), faltan = lista.filter(function (x) { return !s[nom(x)]; });
      if (faltan.length && faltan.length < lista.length) {
        var c0 = caja('<div class="ncg-ico">⬇</div><h3>Ya guardaste ' + (lista.length - faltan.length) + ' de ' + lista.length + '</h3><p>¿Guardo solo las <b>' + faltan.length + '</b> que faltan?</p>' +
          '<button class="ncg-btn" id="ncgF">Solo las ' + faltan.length + ' que faltan</button><button class="ncg-btn sec" id="ncgT">Todas otra vez</button>');
        c0.querySelector('#ncgF').onclick = function () { con(faltan, bajador, Object.assign({}, op, { _yaPregunto: true, _lista: op._lista && faltan })); };
        c0.querySelector('#ncgT').onclick = function () { con(lista, bajador, Object.assign({}, op, { _yaPregunto: true })); };
        return;
      }
    }
    var files = new Array(lista.length), malas = [], hechas = 0, peso = 0, seguidas = 0;
    // 24-12-2026 (Nelson): en Android y computadora cada foto se guarda apenas baja; si se corta, esas ya quedaron
    var directo = op.sinTope && !ios && !aMano, turno = Promise.resolve(), pausas = op.sinTope ? PAUSAS : [0];
    function espera(ms) { return new Promise(function (si) { setTimeout(si, ms); }); }
    function guardaYa(f, k) {
      turno = turno.then(function () { soltar(f); if (op.clave) marcar(op.clave, [nom(lista[k])], 1e9); files[k] = true; paso(++hechas, lista.length); return espera(450); });
      return turno;
    }
    var paso = progreso('Preparando ' + (lista.length === 1 ? 'tu foto' : 'tus ' + lista.length + ' fotos'), 'En calidad completa. No cierres esta página.');
    paso(0, lista.length);
    function una(k, intento) {
      var ultimo = intento >= pausas.length;
      return (op.sinTope ? bajador(lista[k], ultimo) : conTiempo(bajador(lista[k]))).then(function (f) {
        seguidas = 0; if (directo) return guardaYa(f, k);
        peso += f.size || 0; try { f.ncNombre = nom(lista[k]); } catch (e) {} files[k] = f; paso(++hechas, lista.length);
      }, function () {
        if (!ultimo) return espera(pausas[intento]).then(function () { return una(k, intento + 1); });
        malas.push(k); seguidas++;
        if (op.sinTope && seguidas >= 3) malas = malas.concat(cola.splice(0));   // no hay internet: avisa ya, sin probar una por una las demás
      });
    }    var cola = lista.map(function (_, k) { return k; });
    function obrero() { if (!cola.length || (op.sinTope && peso > PARTE)) return Promise.resolve(); return una(cola.shift(), 0).then(obrero); }
    function terminar() {
      var buenas = files.filter(Boolean);
      if (directo && !malas.length) { listo(lista.length, lista.length, op); return; }
      if (cola.length && buenas.length) {   // galería pesada: se guarda esta parte, se suelta la memoria y sigue con las demás
        var resto = malas.concat(cola).map(function (k) { return lista[k]; }), van = (op._van || 0) + buenas.length, tot = op._total || lista.length;
        guardar(buenas, Object.assign({}, op, { _sigue: function () {
          files = null; buenas = null;
          var sigue = function () { con(resto, bajador, Object.assign({}, op, { _yaPregunto: true, _van: van, _total: tot, _sigue: null })); };
          if (!ios && !aMano) { sigue(); return; }
          var c1 = caja('<div class="ncg-ico">📲</div><h3>¡Van ' + van + ' de ' + tot + '!</h3><p>Son fotos pesadas: van por partes.</p><button class="ncg-btn">Seguir con las demás</button>');
          c1.querySelector('button').onclick = sigue;
        } })); return;
      }
      if (!malas.length) { guardar(buenas, op); return; }
      var c = caja('<div class="ncg-ico">⚠️</div><h3>' + (directo ? 'Ya guardé ' + buenas.length + ' de ' + lista.length : 'Se pararon: ' + buenas.length + ' de ' + lista.length + ' listas') + '</h3><p>' + (malas.length === 1 ? 'Falta' : 'Faltan') + ' <b>' + malas.length + '</b>. Revisa tu internet y sigue: bajo solo ' + (malas.length === 1 ? 'la que falta' : 'las que faltan') + '.</p>' +
        '<button class="ncg-btn" id="ncgS">' + (malas.length === 1 ? 'Bajar la que falta' : 'Bajar las ' + malas.length + ' que faltan') + '</button>' + (buenas.length && !directo ? '<button class="ncg-btn sec" id="ncgG">Guardar ya las ' + buenas.length + ' listas</button>' : '') + '<button class="ncg-btn sec" id="ncgX">Cancelar</button>');
      c.querySelector('#ncgS').onclick = function () {
        var otra = malas.slice(); malas = []; seguidas = 0; paso = progreso('Bajando las que faltan', 'No cierres esta página.'); paso(hechas, lista.length);
        cola = otra; Promise.all([obrero(), obrero(), obrero()]).then(terminar);
      };
      if (c.querySelector('#ncgG')) c.querySelector('#ncgG').onclick = function () { guardar(buenas, op); };
      c.querySelector('#ncgX').onclick = cerrar;
    }
    Promise.all([obrero(), obrero(), obrero()]).then(terminar);   // de 3 en 3 para no ahogar el celular
  }

  function fotos(lista, op) {
    lista = (lista || []).filter(function (x) { return x && x.url; });
    op = Object.assign({ hoy: true, sinTope: true }, op); if (!lista.length) return;
    op._lista = lista;
    op._otra = function () { aMano = true; con(lista, bajarUna, Object.assign({}, op, { _yaPregunto: true, listo: null })); };
    if (fuera(lista.map(function (x) { return x.nombre; }), function () { fotos(lista, op); })) return;
    con(lista, bajarUna, op);
  }
  // con los archivos ya bajados: iPhone → hoja de compartir; si no, descarga (con «3 de 10»)
  function archivos(files, op) { files = (files || []).filter(Boolean); if (files.length) guardar(files, op || {}); }

  // 24-12-2026 (Nelson): si abren la galería dentro de Instagram (o Facebook, TikTok…), una ventana la pasa al navegador antes de
  // elegir nada; ahí la descarga funciona normal. La app NC no la muestra. «Seguir aquí» no la repite en esa visita.
  function invitar() {
    var app = /Instagram/i.test(UA) ? 'Instagram' : /FBAN|FBAV|FB_IAB/.test(UA) ? 'Facebook' : /TikTok|musical_ly|Bytedance/i.test(UA) ? 'TikTok' : /Snapchat/i.test(UA) ? 'Snapchat' : '';
    if (!app || !/\/(evento|sesion|mis-fotos)(\.html)?$/.test(location.pathname)) return;
    try { if (sessionStorage.getItem('ncSeguirAqui')) return; } catch (e) {}
    var d = document.createElement('div'); d.className = 'ncg-fondo'; d.id = 'ncgInvita'; d.style.zIndex = 2147483000;
    d.innerHTML = '<div class="ncg-caja" role="dialog" aria-modal="true"><div class="ncg-ico">📲</div><h3>Abre tus fotos en el navegador</h3><p>' + app + ' no deja guardar fotos. En tu navegador las ves y las descargas sin problema.</p>' +
      '<a class="ncg-btn" id="ncgAbrir" style="box-sizing:border-box;text-decoration:none">Abrir en el navegador</a><p id="ncgAyuda" style="font-size:13px">Si ' + app + ' te pregunta, toca <b>«Continuar»</b>.</p><button class="ncg-btn sec" id="ncgSeguir">Seguir aquí</button></div>';
    document.body.appendChild(d);
    d.querySelector('#ncgAbrir').href = alNavegador(location.href);
    d.querySelector('#ncgAbrir').onclick = function () { setTimeout(function () { d.querySelector('#ncgAyuda').innerHTML = '¿No se abrió? Toca los <b>tres puntitos</b> de arriba y escoge <b>«Abrir en el navegador»</b>.'; }, 1500); };
    d.querySelector('#ncgSeguir').onclick = function () { try { sessionStorage.setItem('ncSeguirAqui', '1'); } catch (e) {} d.remove(); };
  }
  if (document.body) invitar(); else document.addEventListener('DOMContentLoaded', invitar);

  window.NCGuardar = { fotos: fotos, con: con, archivos: archivos, original: original, marcar: marcar, ios: ios, fuera: fuera, llegada: llegada, ponerHoy: ponerHoy };
})();
