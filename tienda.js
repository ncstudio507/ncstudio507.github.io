// "Servidor" SIMULADO del prototipo: guarda todo en este navegador (localStorage).
// En la versión real estas mismas funciones llaman al Apps Script (hojas "Pedidos galería", "Clientes", etc.).
// Decisiones de Nelson (22-11-2026): galeria-carreras\PREGUNTAS-UNA-POR-UNA.md
// La MISMA lógica corre en la página y dentro del Apps Script (copiada como tienda.gs): así el servidor
// calcula los precios él mismo y las reglas no se separan. Dónde se guarda lo decide NC_ALMACEN:
//   - prototipo: localStorage de este navegador
//   - Apps Script: hojas de cálculo (ver galeria.gs)
//   - página real: copia en memoria que manda el servidor (ver nc-api.js)
(function () {
  var raiz = typeof window !== 'undefined' ? window : globalThis;
  var DIA = 864e5;
  function leerK(k, def) {
    if (raiz.NC_ALMACEN) { var x = raiz.NC_ALMACEN.leer(k); return x === undefined || x === null ? def : x; }
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; }
  }
  function guardarK(k, v) { if (raiz.NC_ALMACEN) { raiz.NC_ALMACEN.guardar(k, v); return; } try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function leer() { return leerK('nc-galeria-pedidos', []); }
  function escribir(l) { guardarK('nc-galeria-pedidos', l); }
  function ahora() { return new Date(raiz.NC_RELOJ || Date.now()); }   // NC_RELOJ: para probar vencimientos
  function iso() { return ahora().toISOString(); }
  function normal(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2; }); }
  function mismoNombre(a, b) {
    var x = normal(a), y = normal(b); if (!x.length || !y.length) return false;
    var comunes = x.filter(function (w) { return y.indexOf(w) >= 0; }).length;
    return comunes >= Math.min(2, x.length, y.length);
  }
  function soloDigitos(t) { return String(t || '').replace(/\D/g, '').replace(/^507(?=\d{8}$)/, ''); }
  function sinExt(n) { return String(n || '').trim().replace(/\.[a-z0-9]{2,4}$/i, '').toUpperCase(); }
  function base(n) { return String(n).trim().replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[-_ ](editar|edit|edited|editada|final|\d)$/i, '').toUpperCase(); }
  function dinero(x) { return '$' + Number(x || 0).toFixed(2); }
  function primero(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
  var ACTIVOS = { pagado: 1, edicion: 1 };
  // 20-12-2026 (Nelson): fotos quitadas desde el panel (🗑️ en «Ver fotos»). No salen en la galería, el directorio de rostros
  // ni los álbumes de grupo. Lo que sube la PC no se toca: la lista va aparte y aguanta que la PC vuelva a subir la galería.
  // Clave: el id del álbum (eventos) o «id|pruebas» / «id|finales» (sesiones).
  function quitadasK() { return leerK('nc-galeria-quitadas', {}) || {}; }
  function sinQuitadas(lista, q) { if (!lista || !q || !q.length) return lista; return lista.filter(function (f) { return q.indexOf(typeof f === 'string' ? f : f && f.nombre) < 0; }); }
  function copia(o) { var x = {}; Object.keys(o).forEach(function (k) { x[k] = o[k]; }); return x; }
  function sesionesVivas() {
    var m = quitadasK();
    return (raiz.NC_SESIONES || []).map(function (S) {
      if (!S || !(m[S.id + '|pruebas'] || m[S.id + '|finales'])) return S;
      var X = copia(S); ['pruebas', 'finales'].forEach(function (c) { if (X[c]) X[c] = sinQuitadas(X[c], m[S.id + '|' + c]); });
      return X;
    });
  }
  function eventoSinQuitadas(E, m) {
    var q = E && m[E.id]; if (!q || !q.length || !E.fotos) return E;
    var X = copia(E); X.fotos = sinQuitadas(E.fotos, q);
    var tiene = function (L, id) { return L.some(function (f) { return (f.corredores || []).indexOf(id) >= 0; }); };
    if (E.corredores) X.corredores = E.corredores.filter(function (c) { return !tiene(E.fotos, c.id) || tiene(X.fotos, c.id); })   // sin fotos = sale del directorio
      .map(function (c) { if (!c.fotos) return c; var d = copia(c); d.fotos = sinQuitadas(c.fotos, q); return d; });
    return X;
  }

  // dirección de la página (en el servidor la pone galeria.gs con CFG.SITE)
  function sitio() { return raiz.NC_SITIO || 'https://ncstudio507.github.io/'; }
  // Zona VIP (solo en el servidor): código para crear el usuario y regalo de bienvenida. En el prototipo no existe.
  function vip() { return raiz.NC_VIP || null; }

  var T = raiz.NC_TIENDA = {
    DIA: DIA, dinero: dinero,
    REGALO: { fotos: 3, descuento: 15 },   // regalo por crear su usuario: 3 fotos gratis en una carrera O 15 % en una sesión
    // ================================================================ precios por carrera (editables en el panel)
    PRECIOS_BASE: { tabla: [3.5, 5, 8, 10], captura: [2.5, 5], patrocinio: { gratis: 3, extra: 5 } },
    precios: function (eventoId) {
      // 20-12-2026 (Nelson): álbumes juntos = un solo paquete. La regla (incluidas, impresas, extras, vista) es la del PRIMER
      // álbum de las pestañas; el directorio de uniformes sigue siendo de cada álbum.
      var todos = leerK('nc-galeria-precios', {}), p = todos[eventoId] || {}, b = this.PRECIOS_BASE, c = this._cabeza(eventoId);
      var R = c !== eventoId && todos[c] ? todos[c] : p;
      var pt = R.patrocinio || b.patrocinio;
      var cob = this.reglaCobertura(eventoId), sin = cob && this.SIN_PAQUETE.indexOf(R === p ? eventoId : c) >= 0;
      if (cob && (sin || pt.modo !== 'paquete')) pt = { gratis: sin ? 0 : pt.gratis, extra: sin ? 5 : pt.extra, modo: 'paquete', texto: '' };
      if (R !== p) { pt = Object.assign({}, pt); delete pt.uniforme; if (p.patrocinio && p.patrocinio.uniforme) pt.uniforme = p.patrocinio.uniforme; }
      return { vista: this.vista(R.vista, this.liberado(eventoId) && !sin ? 'limpio' : 'bn'), tabla: R.tabla || b.tabla, captura: R.captura || b.captura, patrocinio: pt, propio: !!(R.tabla || R.captura || R.patrocinio || R.vista),
        juntar: Array.isArray(p.juntar) && p.juntar.length > 1 ? p.juntar : null, impresas: this.impresasIncluidas(R.impresas) };
    },
    // el primer álbum de sus pestañas (o él mismo) y todos los del grupo
    _cabeza: function (id) { var j = (leerK('nc-galeria-precios', {})[id] || {}).juntar; return Array.isArray(j) && j.length > 1 && j[0] && j[0].id ? String(j[0].id) : id; },
    // 21-12-2026 (Nelson): logos de patrocinadores de cada galería (máx. 6), entre las indicaciones y el directorio de rostros.
    // Los sube él en el panel; la imagen vive en Drive y aquí solo su id. Los álbumes juntos en pestañas comparten los mismos.
    MAX_PATRO: 6,
    patrocinadores: function (eventoId) {
      var m = leerK('nc-galeria-patrocinadores', {}), r = [];
      this._grupoIds(eventoId).forEach(function (k) { (m[k] || []).forEach(function (x) { if (r.indexOf(x) < 0) r.push(x); }); });
      return r.slice(0, this.MAX_PATRO).map(function (x) { return { id: x, src: 'https://lh3.googleusercontent.com/d/' + x + '=w480' }; });
    },
    guardarPatrocinadores: function (eventoId, ids) {
      var m = leerK('nc-galeria-patrocinadores', {}), c = this._cabeza(eventoId);
      this._grupoIds(eventoId).forEach(function (k) { delete m[k]; });
      if (ids.length) m[c] = ids.slice(0, this.MAX_PATRO);
      guardarK('nc-galeria-patrocinadores', m); return m;
    },
    // 30-12-2026 (Nelson): «que sea un solo pedido… solo esta galería que es en conjunto». En estos grupos (por su primer álbum) las
    // fotos de todas las pestañas van en UN pedido, a nombre del primer álbum: un turno, un cobro y las impresas una sola vez.
    // p.porAlbum = { idAlbum: [fotos] }. Las editadas llegan por carpeta (una por álbum): se guardan en p.parciales hasta que estén todas.
    UN_PEDIDO: ['pregraduacion-centro-integral-de-azuero'],
    unPedido: function (id) { return this._grupoIds(id).length > 1 && this.UN_PEDIDO.indexOf(this._cabeza(id)) >= 0; },
    // las fotos de ese pedido que son de ese álbum (null = el pedido no toca ese álbum)
    fotosEn: function (p, id) { if (p.porAlbum) return p.porAlbum[id] || null; return p.evento === id ? p.fotos || [] : null; },
    // 30-12-2026 (Nelson): «¿no puedo subir los pedidos en una sola carpeta?». En esas galerías, las editadas de todas las pestañas
    // sirven desde cualquiera de sus carpetas «Editadas» (los nombres de las fotos no se repiten): una sola carpeta o las dos.
    fotosCarpeta: function (p, id) { return this.unPedido(id) ? (this._grupoIds(id).indexOf(p.evento) >= 0 ? p.fotos || [] : null) : this.fotosEn(p, id); },
    _grupoIds: function (id) { var j = (leerK('nc-galeria-precios', {})[id] || {}).juntar; return Array.isArray(j) && j.length > 1 ? j.map(function (x) { return String(x.id); }) : [id]; },
    // 20-12-2026 (Nelson): álbumes juntos en pestañas (ej. Pregraduación y Graduación del CADI). Cada uno guarda la misma
    // lista [{ id, nombre }] y la galería pública pinta una pestaña por álbum, cada una con su directorio y su regla.
    // Viaja en precios.juntar; guardar precios sin «juntar» no la borra. lista vacía = separarlos.
    juntarAlbumes: function (lista) {
      var m = leerK('nc-galeria-precios', {}), ids = (lista || []).map(function (x) { return x.id; });
      Object.keys(m).forEach(function (k) {   // los que estaban en un grupo con alguno de estos salen de él
        var j = m[k].juntar; if (!Array.isArray(j) || !j.some(function (x) { return ids.indexOf(x.id) >= 0; })) return;
        var resto = j.filter(function (x) { return ids.indexOf(x.id) < 0; });
        if (resto.length > 1 && ids.indexOf(k) < 0) m[k].juntar = resto; else delete m[k].juntar;
      });
      if (lista && lista.length > 1) ids.forEach(function (k) { m[k] = m[k] || {}; m[k].juntar = lista.map(function (x) { return { id: String(x.id), nombre: String(x.nombre || '').slice(0, 40) }; }); });
      Object.keys(m).forEach(function (k) { if (!Object.keys(m[k]).length) delete m[k]; });
      guardarK('nc-galeria-precios', m); return { ok: true };
    },
    // 15-12-2026 (Nelson): cómo se ven las fotos en cada galería (coberturas, carreras y pruebas). Se elige en el panel:
    //   bn = a color unos segundos y luego blanco y negro con el logo · logo = siempre a color con el logo · limpio = siempre a color sin logo
    // segundos null = los de siempre
    vista: function (v, def) {
      v = v || {}; var m = ['bn', 'logo', 'limpio'].indexOf(v.modo) >= 0 ? v.modo : def, s = Number(v.segundos);
      return { modo: m, segundos: m === 'bn' && s > 0 ? Math.min(60, s) : null };
    },
    textoVista: function (v) { return v.modo === 'limpio' ? 'A color y sin logo' : v.modo === 'logo' ? 'A color con logo' : 'A color ' + (v.segundos || 2) + ' s y luego blanco y negro con logo'; },
    // 15-12-2026 (Nelson): toda cobertura (evento que no es carrera) nace como la pregraduación de Centro Integral: «Fotos incluidas»,
    // a color y sin marca. Vale mientras él no elija otra regla en el panel (liberar guarda su decisión, también la de venta normal).
    // 15-12-2026 (Nelson): CADI no pagó paquete: 0 incluidas, cada foto a $5, y como no está pagada sigue en blanco y negro con logo.
    // Es solo su punto de partida: lo que él guarde en «Regla y precios» manda.
    SIN_PAQUETE: ['pregraduacion-cadi'],
    reglaCobertura: function (eventoId) { var E = this.eventoCrudo(eventoId); return !!E && E.tipo === 'cobertura' && !(this._libId(eventoId) in leerK('nc-galeria-liberados', {})); },
    _libId: function (id) { var c = this._cabeza(id); return c !== id && c in leerK('nc-galeria-liberados', {}) ? c : id; },
    // el texto de arriba si Nelson no escribió uno propio: el de Centro Integral, con la cantidad y el precio de esa galería
    // 21-12-2026 (Nelson): aviso de la regla «Descarga gratis · ya editadas» (va después de «Estas fotos ya están editadas.»)
    textoEditadas: function () { return 'Descárgalas gratis con la flecha ⬇, en tamaño completo. ¿Quieres alguna impresa? Márcala con ❤ y pídela: al pedir eliges el tamaño.'; },
    textoPaquete: function (nombre, P) {
      var g = /gradua/i.test(nombre || ''), n = P.patrocinio.gratis;
      if (!n) return 'Cada foto editada te sale a ' + dinero(P.patrocinio.extra) + '. Márcalas con ❤ y te las editamos. ¡Gracias por compartir este día tan especial con nosotros! 🧡 #NCStudio';
      return 'Tu paquete' + (/pre.?gradua/i.test(nombre || '') ? ' de PRE - GRADUACIÓN' : g ? ' de GRADUACIÓN' : '') + ' incluye ' + n + (n === 1 ? ' foto editada. ' : ' fotos editadas. ') +
        (g ? 'Te recomendamos una grupal, una con toga y otra en la escalera. Si no sales en la escalera, elige otra individual o grupal. ' : '') +
        'Márcalas con ❤ y te las editamos. Si quieres más, cada foto extra te sale a ' + dinero(P.patrocinio.extra) + ' en promoción. ¡Gracias por compartir este día tan especial con nosotros! 🧡 #NCStudio';
    },
    // si Nelson cambia la cantidad o el precio, el texto que escribió a mano cambia con ellos
    ponerAlDia: function (texto, n0, n1, p0, p1) {
      var t = String(texto || '');
      if (n0 && n1 && n0 !== n1) t = t.replace(new RegExp('(incluyen?\\s+)' + n0 + '(?!\\d)', 'gi'), '$1' + n1);
      if (p0 && p1 && p0 !== p1) t = t.replace(/\$\s*(\d+(?:\.\d+)?)/g, function (m, x) { return Number(x) === Number(p0) ? dinero(p1) : m; });
      return t;
    },
    guardarPrecios: function (eventoId, p) {
      // 20-12-2026 (Nelson): en álbumes juntos la regla es una sola: se guarda en todos; cada uno conserva su directorio de uniformes
      var m = leerK('nc-galeria-precios', {}), base = this.PRECIOS_BASE.patrocinio;
      this._grupoIds(eventoId).forEach(function (k) {
        var viejo = m[k] || {}, j = viejo.juntar, uni = k === eventoId ? (p && p.patrocinio && p.patrocinio.uniforme) : (viejo.patrocinio && viejo.patrocinio.uniforme), n = null;
        if (p) {
          n = JSON.parse(JSON.stringify(p)); if (j && !('juntar' in p)) n.juntar = j;   // las pestañas se quedan
          if (n.patrocinio) { if (uni) n.patrocinio.uniforme = uni; else delete n.patrocinio.uniforme; } else if (uni) n.patrocinio = Object.assign({}, base, { uniforme: uni });
        } else {
          if (j) n = { juntar: j };
          if (uni && k !== eventoId) { n = n || {}; n.patrocinio = Object.assign({}, base, { uniforme: uni }); }
        }
        if (n) m[k] = n; else delete m[k];
      });
      guardarK('nc-galeria-precios', m);
    },
    // precio de n fotos pagables en esa carrera (sigue = subió la captura; lib = liberada por patrocinio; yaGratis = gratis de patrocinio ya usadas)
    calcular: function (eventoId, n, sigue, lib, yaGratis) {
      if (!n) return 0;
      var P = this.precios(eventoId);
      if (lib) return Math.max(0, n - Math.max(0, P.patrocinio.gratis - (yaGratis || 0))) * P.patrocinio.extra;
      if (sigue) return n === 1 ? P.captura[0] : P.captura[1];
      return P.tabla[Math.min(n, 4) - 1];
    },

    // ================================================================ pedidos
    pedidos: leer,
    pedido: function (ticket) { return leer().filter(function (p) { return p.ticket === ticket; })[0] || null; },
    crear: function (p) {
      var l = leer();
      p.ticket = 'C-' + String(l.length + 1).padStart(4, '0');
      p.creado = iso();
      p.tel = soloDigitos(p.tel);
      p.estado = Number(p.monto) ? 'esperando' : 'pagado';    // sin Yappy no avanza nada
      if (p.captura) p.capturaEstado = 'revisar';               // la PC la lee; si no dice "ncstudio507" + "Siguiendo", la ve Nelson
      l.push(p); escribir(l);
      if (p.estado === 'pagado') { if (p.soloImpresas) this._avisarSoloImpresas(this.pedido(p.ticket)); else this._entrarAFila(p.ticket, null); }
      return this.pedido(p.ticket);
    },
    pagado: function (p) { return p.estado !== 'esperando' && p.estado !== 'vencido' && p.estado !== 'pausado'; },
    actualizar: function (ticket, cambios) {
      var l = leer();
      l.forEach(function (p) { if (p.ticket === ticket) Object.keys(cambios).forEach(function (k) { p[k] = cambios[k]; }); });
      escribir(l);
    },
    porTelefono: function (tel) { var t = soloDigitos(tel); return leer().filter(function (p) { return p.tel === t && !p.borrado; }); },

    // ================================================================ fila por carrera (las sesiones nunca tienen fila)
    // turno fijo, como en la panadería: se da al confirmarse el pago y no cambia
    _entrarAFila: function (ticket, y) {
      var p = this.pedido(ticket); if (!p) return;
      var max = 0; leer().forEach(function (q) { if (q.evento === p.evento && q.turno > max) max = q.turno; });
      this.actualizar(ticket, { estado: p.estado === 'pausado' ? 'pagado' : (p.estado === 'esperando' ? 'pagado' : p.estado), pagado: p.pagado || iso(), turno: p.turno || max + 1, yappy: y ? y.ref : (p.yappy || (Number(p.monto) ? 'a mano' : '')) });
      this._avisarPedido(this.pedido(ticket));
    },
    cola: function (eventoId) {
      return leer().filter(function (p) { return ACTIVOS[p.estado] && p.turno && !p.borrado && (!eventoId || p.evento === eventoId); })
        .sort(function (a, b) { return a.evento === b.evento ? a.turno - b.turno : (a.pagado < b.pagado ? -1 : 1); });
    },
    // "NC va por el X": el turno más bajo que todavía no se entrega en esa carrera
    vaPor: function (eventoId) {
      var c = this.cola(eventoId); if (c.length) return c[0].turno;
      var m = 0; leer().forEach(function (p) { if (p.evento === eventoId && p.estado === 'entregado' && p.turno > m) m = p.turno; });
      return m;
    },
    posicion: function (ticket) { var p = this.pedido(ticket); return p && p.turno ? p.turno : 0; },

    // ================================================================ Yappy
    yappys: function () { return leerK('nc-galeria-yappys', []); },
    registrarYappy: function (y) {
      var ys = this.yappys(); y.ref = y.ref || 'Y' + Date.now() + '-' + Math.random().toString(36).slice(2, 7); y.tel = soloDigitos(y.tel); y.monto = Number(y.monto); y.fecha = y.fecha || iso();
      if (ys.some(function (x) { return x.ref === y.ref; })) return { repetido: true };
      var esperan = leer().filter(function (p) { return p.estado === 'esperando' && Math.abs(Number(p.monto) - y.monto) < 0.01; });
      var c = esperan.filter(function (p) { return y.tel && p.tel.slice(-8) === y.tel.slice(-8); });
      if (!c.length) c = esperan.filter(function (p) { return mismoNombre(p.nombre, y.nombre); });
      y.ticket = c.length === 1 ? c[0].ticket : null;
      y.dudas = c.length > 1 ? c.map(function (p) { return p.ticket; }) : !c.length ? esperan.map(function (p) { return p.ticket; }) : [];
      ys.push(y); guardarK('nc-galeria-yappys', ys);
      if (y.ticket) this.confirmarPago(y.ticket, y);
      return y;
    },
    confirmarPago: function (ticket, y) {
      var p = this.pedido(ticket); if (!p || p.estado !== 'esperando') return null;
      if (y) { var ys = this.yappys(); ys.forEach(function (x) { if (x.ref === y.ref) { x.ticket = ticket; x.dudas = []; } }); guardarK('nc-galeria-yappys', ys); }
      if (p.tipo === 'diferencia') {           // pagó lo que faltaba por una captura falsa: el pedido original sigue en la fila
        this.actualizar(ticket, { estado: 'entregado', pagado: iso() });
        this.actualizar(p.de, { estado: 'pagado', capturaEstado: 'pagada-diferencia' });
        this._aviso({ tipo: 'pago', tel: p.tel, texto: '💰 ' + p.nombre + ' pagó la diferencia de ' + dinero(p.monto) + ' (captura) · el ' + p.de + ' sigue en la fila' });
        return p;
      }
      if (p.tipo === 'impresion') { this.actualizar(ticket, { estado: 'pagado', pagado: iso() }); this._avisarImpresion(this.pedido(ticket)); return p; }
      if (p.tipo === 'preventa') { this.actualizar(ticket, { estado: 'pagado', pagado: iso() }); this._avisarPreventa(this.pedido(ticket)); return p; }
      if (p.tipo === 'extras-sesion') {
        this.actualizar(ticket, { estado: 'pagado', pagado: iso() });
        var pp = this.partesCobro(p);
        if (pp.paquete) {   // 15-12-2026: pagó lo que debía de su paquete: la casilla «Ya pagó» se marca sola
          var mf = leerK('nc-sesion-fotos', {}), af = mf[p.sesion] = mf[p.sesion] || {}; af.debe = Math.max(0, Math.round(((Number(af.debe) || 0) - pp.paquete) * 100) / 100);
          if (!af.debe) { delete af.debe; af.pagado = true; } guardarK('nc-sesion-fotos', mf);
        }
        this._aviso({ tipo: 'pago', tel: p.tel, texto: '💰 ' + p.nombre + ' pagó ' + dinero(p.monto) + ' (' + p.eventoNombre + '): ' + this.textoPartes(pp) + '.' + (pp.impresas ? '\n🖼️ Para imprimir: ' + this.textoImpresas(p.impresas) : '') + (pp.extras ? '\nYa puedes editar las extra.' : '') });
        return p;
      }
      // 21-12-2026 (Nelson): regla «Descarga gratis · ya editadas»: el pedido es solo de impresas, no entra a la fila de edición
      if (p.soloImpresas) { this.actualizar(ticket, { estado: 'pagado', pagado: iso(), yappy: y ? y.ref : 'a mano' }); this._avisarSoloImpresas(this.pedido(ticket)); return this.pedido(ticket); }
      this._entrarAFila(ticket, y);
      return this.pedido(ticket);
    },

    // ================================================================ captura de "sigo a NC"
    // la PC la lee (RapidOCR): con "ncstudio507" y "Siguiendo" se aprueba sola; si no, la revisa Nelson
    revisarCaptura: function (ticket, ok) {
      var p = this.pedido(ticket); if (!p) return;
      if (ok) { this.actualizar(ticket, { capturaEstado: 'ok' }); return; }
      // falsa: se cobra la diferencia y el pedido se pausa (no avanza en la fila) hasta que pague
      var lleno = this.calcular(p.evento, p.fotos.length - (p.gratis || []).length - (p.regaloFotos || []).length, false, false), dif = Math.max(0, lleno - this.partesCobro(p).extras);
      this.actualizar(ticket, { capturaEstado: 'falsa', estado: dif ? 'pausado' : p.estado });
      if (dif) {
        var d = this.crear({ tipo: 'diferencia', de: ticket, evento: p.evento, eventoNombre: p.eventoNombre, nombre: p.nombre, tel: p.tel, correo: p.correo, fotos: [], gratis: [], monto: dif });
        this._mensajeCliente(p, 'Hola ' + primero(p.nombre) + ', revisamos tu captura y no se ve que sigas a @ncstudio507. Para seguir con tu pedido ' + ticket + ' te falta pagar ' + dinero(dif) + ' por Yappy. ¡Gracias por confiar en nosotros!');
        return d;
      }
    },

    // ================================================================ vencimientos (los corre la tarea de Necty; aquí se simulan)
    // pedido sin pagar: recordatorio al día 6, se cancela al día 7 (el contacto queda)
    // fotos editadas: disponibles 90 días; recordatorio 7 días antes (al cliente y a Nelson)
    revisarVencimientos: function () {
      var yo = this, t = ahora().getTime(), cambios = 0;
      leer().forEach(function (p) {
        var c = new Date(p.creado).getTime();
        if (p.estado === 'esperando' && p.partes && p.partes.paquete) return;   // debe su paquete: ese cobro no se vence
        if (p.estado === 'esperando') {
          if (t - c >= 7 * DIA) {
            yo.actualizar(p.ticket, { estado: 'vencido', vencido: iso() }); cambios++;
            if ((p.regaloFotos || []).length && vip()) try { vip().devolverRegalo(p.tel, p.ticket); } catch (e) {}   // su regalo vuelve a estar disponible
            yo._aviso({ tipo: 'vencido', tel: p.tel, texto: '⌛ Se venció el pedido ' + p.ticket + ' de ' + p.nombre + ' (no pagó en 7 días). El contacto queda guardado.' });
          }
          else if (t - c >= 6 * DIA && !p.recordado) { yo.actualizar(p.ticket, { recordado: iso() }); cambios++; yo._mensajeCliente(p, 'Hola ' + primero(p.nombre) + ' 👋 tu pedido ' + p.ticket + ' de ' + p.eventoNombre + ' vence mañana. Si lo quieres, paga ' + dinero(p.monto) + ' por Yappy y entra a la fila de edición. ¡Gracias por confiar en nosotros!'); }
        }
        if (p.estado === 'entregado' && p.entregado && p.tipo !== 'diferencia') {
          var e = new Date(p.entregado).getTime();
          if (t - e >= 90 * DIA && !p.expirado) { yo.actualizar(p.ticket, { expirado: iso() }); cambios++; yo._aviso({ tipo: 'vencido', tel: p.tel, texto: '🗂 Se vencieron las fotos de ' + p.nombre + ' (' + p.ticket + ', ' + p.eventoNombre + '): ya no se ven en Mis fotos. Siguen en tu Drive.' }); }
          else if (t - e >= 83 * DIA && !p.avisado90) {
            yo.actualizar(p.ticket, { avisado90: iso() }); cambios++;
            yo._mensajeCliente(p, 'Hola ' + primero(p.nombre) + ' 📸 tus fotos de ' + p.eventoNombre + ' se vencen en 7 días. Descárgalas en tu Zona VIP: ' + sitio() + 'vip.html');
            yo._aviso({ tipo: 'vence', tel: p.tel, texto: '⏳ A ' + p.nombre + ' se le vencen las fotos en 7 días (' + p.ticket + ', ' + p.eventoNombre + ').', wa: 'https://wa.me/507' + p.tel });
          }
        }
      });
      return cambios;
    },
    disponibleHasta: function (p) { return p.entregado ? new Date(new Date(p.entregado).getTime() + 90 * DIA) : null; },

    // ================================================================ avisos de Necty a Nelson (uno por persona)
    // cada aviso lleva un link que pasa por ir.html: anota que Nelson abrió el chat y abre WhatsApp con el saludo escrito
    avisos: function () { return leerK('nc-galeria-avisos', []); },
    _aviso: function (a) {
      var l = this.avisos(); a.id = 'A' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); a.fecha = iso();
      l.push(a); guardarK('nc-galeria-avisos', l);
      if (raiz.NC_NOVEDAD) try { raiz.NC_NOVEDAD(a); } catch (e) {}   // en el Apps Script: va a la hoja «Novedades» que lee Necty
      return a;
    },
    marcarAbierto: function (id) { var l = this.avisos(); l.forEach(function (a) { if (a.id === id) a.abierto = iso(); }); guardarK('nc-galeria-avisos', l); },
    sinAbrir: function () {
      var yo = this;
      return this.avisos().filter(function (a) { return a.saludo && !a.abierto && !a.borrado; })
        .map(function (a) { return { a: a, p: yo.pedido(a.ticket) }; })
        .sort(function (x, y) { return ((x.p && x.p.turno) || 999) - ((y.p && y.p.turno) || 999); });
    },
    // saludo que el corredor recibe: SIEMPRE con el nombre que puso en la página (nunca el del contacto)
    // inv: la invitación a la Zona VIP (con el código para crear su usuario) que se agrega al final
    saludo: function (p, inv) {
      var n = p.fotos.length, g = this.grupoDe(p.tel), frase = g ? this.fraseGrupo(g) : '';
      return '¡Hola ' + primero(p.nombre) + '! 👋 Soy Nelson de NC Studio 📸 Ya me llegó tu pedido de ' + n + (n === 1 ? ' foto' : ' fotos') + (p.evTipo === 'cobertura' ? ' de ' : ' de la ') + p.eventoNombre +
        ' (ticket ' + p.ticket + '). ' + (this.vaPor(p.evento) >= p.turno ? '¡Ya voy con tu pedido!' : 'Tu turno es el ' + p.turno + ' y voy por el ' + this.vaPor(p.evento) + '; te aviso apenas estén listas.') + ' ' + (frase ? frase + ' ' : '') + '¡Gracias por confiar en nosotros! 🧡' +
        (inv && inv.codigo ? '\n\n🔐 Crea tu usuario en la Zona VIP de NC Studio: ahí ves tu turno y descargas tus fotos editadas.\n👉 ' + inv.link + (p.cortesia ? '&r=0' : '') + '\nTu código: ' + inv.codigo + ' (vale ' + inv.dias + ' días)' +
          (p.cortesia ? '' : '\n🎁 Al crearlo te ganas un regalo de bienvenida para la próxima vez.')   // con código de cortesía no hay regalo (Nelson 23-11)
          : inv && inv.cuenta ? '\n\nTus fotos te llegan a tu Zona VIP 👑 ' + inv.link + ' (entras con tu número y tu contraseña).' : '');
    },
    // si no tiene usuario en la Zona VIP, el servidor crea un código y va en el WhatsApp del pedido
    invitarVip: function (p, forzar) {
      if (!vip() || !p.tel) return null;
      try { return vip().invitar(p.tel, p.nombre, p.correo, !!forzar); } catch (e) { return null; }
    },
    _avisarPedido: function (p) {
      var k = this.contactoDe(p.tel), n = p.fotos.length;
      var quien = k ? k.nombre + (k.nombre.toLowerCase() !== p.nombre.toLowerCase() ? ' (en la página puso «' + p.nombre + '»)' : '') : p.nombre + ' (' + p.tel + ')';
      var g = this.grupoDe(p.tel), inv = this.invitarVip(p);
      return this._aviso({ tipo: 'pedido', ticket: p.ticket, tel: p.tel, contacto: !!k, saludo: this.saludo(p, inv),
        texto: (Number(p.monto) ? '💰 ' : p.cortesia ? '🎟 ' : '🎁 ') + quien + (g ? ' · ' + g : '') + ' escogió ' + n + (n === 1 ? ' foto' : ' fotos') + ' de ' + p.eventoNombre +
          (Number(p.monto) ? ' y pagó ' + dinero(p.monto) + ' por Yappy' : p.cortesia ? ' · 🎟 GRATIS con tu código ' + p.cortesia : p.patrocinio ? ' (gratis por patrocinio' + (p.patrocinio !== 'sí' ? ' de ' + p.patrocinio : '') + ')' : ' (gratis)') +
          ((p.regaloFotos || []).length ? ' · 🎁 usó su regalo (' + p.regaloFotos.length + ' gratis)' : '') +
          (p.captura ? ' · 📸 con captura' : '') + ((p.impresas || []).length ? '\n🖼️ Impresas: ' + this.textoImpresas(p.impresas) + (p.impresasIncluidas ? ' (incluidas: ' + this.textoIncluidas(p.impresasIncluidas) + ')' : '') : '') + this._textoPrepagada(p) + '\n🎟 Turno ' + p.turno + ' · vas por el ' + this.vaPor(p.evento) + (k ? '' : '\n🆕 No lo tienes en tus contactos') +
          (inv && inv.codigo ? '\n🔐 El mensaje lleva su código para crear su usuario' : '') });
    },
    // panel de Nelson: código nuevo para alguien que lo perdió o se le venció (te devuelve el mensaje listo para WhatsApp)
    codigoVip: function (tel, nombre) {
      var t = soloDigitos(tel); if (t.length < 7) return { ok: false, title: 'Ese número no está completo' };
      var inv = this.invitarVip({ tel: t, nombre: nombre || '' }, true);
      if (!inv || !inv.codigo) return { ok: false, title: 'La Zona VIP solo funciona en la página real' };
      var texto = '¡Hola ' + primero(nombre) + '! 👋 Este es tu código para ' + (inv.cuenta ? 'crear una contraseña nueva' : 'crear tu usuario') + ' en la Zona VIP de NC Studio:\n👉 ' + inv.link + '\nTu código: ' + inv.codigo + ' (vale ' + inv.dias + ' días)' + (inv.cuenta ? '' : '\n🎁 Al crearlo te ganas un regalo de bienvenida.');
      return { ok: true, codigo: inv.codigo, texto: texto, wa: 'https://wa.me/507' + t + '?text=' + encodeURIComponent(texto) };
    },
    // link para WhatsApp con el saludo ya escrito (lo usa ir.html)
    linkWa: function (a) { return 'https://wa.me/507' + a.tel + (a.saludo ? '?text=' + encodeURIComponent(a.saludo) : ''); },
    // mensajes que Necty le manda al CLIENTE (recordatorios). En el prototipo se guardan para verlos en el panel.
    mensajesCliente: function () { return leerK('nc-galeria-msj-clientes', []); },
    // Necty le escribe a NELSON (no a los clientes): cada mensaje para un cliente le llega a Nelson como aviso
    // con el texto ya escrito; Nelson toca «Escríbele» y lo manda desde su WhatsApp.
    _mensajeCliente: function (p, texto) {
      var l = this.mensajesCliente(); l.push({ fecha: iso(), tel: p.tel, nombre: p.nombre, ticket: p.ticket, texto: texto }); guardarK('nc-galeria-msj-clientes', l);
      if (p.tel) this._aviso({ tipo: 'cliente', ticket: p.ticket, tel: p.tel, saludo: texto, texto: '📨 Para ' + p.nombre + ' (' + p.tel + '): ' + texto.slice(0, 90) + (texto.length > 90 ? '…' : '') });
    },

    // ================================================================ grupos de clientes (Leones, Runners Chitré…)
    // Claude escribe la frase base con el contexto que da Nelson; Necty la varía (en el prototipo se usa la base)
    grupos: function () { return leerK('nc-galeria-grupos', {}); },
    guardarGrupo: function (nombre, datos) { var m = this.grupos(); if (datos === null) delete m[nombre]; else m[nombre] = datos; guardarK('nc-galeria-grupos', m); },
    grupoDe: function (tel) { return leerK('nc-galeria-grupo-de', {})[soloDigitos(tel)] || ''; },
    ponerGrupo: function (tel, grupo) { var m = leerK('nc-galeria-grupo-de', {}); if (grupo) m[soloDigitos(tel)] = grupo; else delete m[soloDigitos(tel)]; guardarK('nc-galeria-grupo-de', m); },
    fraseGrupo: function (g) { var d = this.grupos()[g]; return d && d.frase ? d.frase : '¡Qué buena carrera hicieron! 🔥'; },

    // ================================================================ entrega
    base: base,
    // 25-11-2026 (Nelson): las COPIAS VIRTUALES también se entregan. Nelson le pega algo al final del nombre
    // («IMG_2833111», «IMG_2851ss», «…-2», «… (2)», «-Edit»): cada archivo editado va a la foto del álbum cuyo nombre
    // calza al principio (gana la más larga; igual exacto primero). Devuelve { NOMBRE-SIN-EXTENSIÓN: [archivos] }.
    repartirEditadas: function (eventoId, nombres) {
      var yo = this, cand = {};
      (this.unPedido(eventoId) ? this._grupoIds(eventoId) : [eventoId]).forEach(function (k) { var E = yo.evento(k); ((E && E.fotos) || []).forEach(function (f) { cand[sinExt(f.nombre)] = 1; }); });
      leer().forEach(function (p) { (yo.fotosCarpeta(p, eventoId) || []).forEach(function (f) { cand[sinExt(f)] = 1; }); });
      var lista = Object.keys(cand).filter(Boolean).sort(function (a, b) { return b.length - a.length; }), M = {};
      nombres.forEach(function (n) {
        n = String(n || '').trim(); if (!n) return;
        var k = sinExt(n), c = cand[k] ? k : lista.filter(function (x) { return k.indexOf(x) === 0 && k.length - x.length <= 8; })[0];
        if (!c) { var b = base(n); c = cand[b] ? b : ''; }   // lo de antes («-editada», «-final»…)
        if (c) (M[c] = M[c] || []).push(n);
      });
      Object.keys(M).forEach(function (c) { M[c].sort(function (a, b) { return (sinExt(a) === c ? 0 : 1) - (sinExt(b) === c ? 0 : 1) || (a < b ? -1 : a > b ? 1 : 0); }); });
      return M;
    },
    cruzar: function (eventoId, nombres, link) {
      var yo = this, M = this.repartirEditadas(eventoId, nombres);
      return leer().filter(function (p) { return yo.fotosCarpeta(p, eventoId) && ACTIVOS[p.estado] && p.turno && !p.borrado; }).map(function (p) {
        // un solo pedido de varios álbumes: lo que ya llegó de la otra carpeta cuenta
        var aqui = yo.fotosCarpeta(p, eventoId), previos = p.porAlbum ? (p.parciales || []).filter(function (e) { return !M[sinExt(e.original)]; }) : [], hay = {};
        previos.forEach(function (e) { hay[e.original] = 1; });
        var faltan = p.fotos.filter(function (f) { return !M[sinExt(f)] && !hay[f]; }), archivos = [];
        aqui.forEach(function (f) { (M[sinExt(f)] || []).forEach(function (e) { archivos.push({ original: f, editada: e }); }); });
        return { pedido: p, faltan: faltan, completo: faltan.length === 0 && p.fotos.length > 0, link: link, archivos: archivos, previos: previos };
      });
    },
    // copias que llegaron DESPUÉS de entregar (Lightroom las exporta a ratos): se suman a su Zona VIP sin volver a mandar el mensaje
    copiasNuevas: function (eventoId, nombres) {
      var yo = this, M = this.repartirEditadas(eventoId, nombres);
      return leer().filter(function (p) { return yo.fotosCarpeta(p, eventoId) && p.estado === 'entregado' && !p.expirado && !p.borrado; }).map(function (p) {
        var ya = {}, nuevos = []; (p.editadas || []).forEach(function (e) { ya[e.editada] = 1; });
        yo.fotosCarpeta(p, eventoId).forEach(function (f) { (M[sinExt(f)] || []).forEach(function (e) { if (!ya[e]) nuevos.push({ original: f, editada: e }); }); });
        return { pedido: p, nuevos: nuevos };
      }).filter(function (x) { return x.nuevos.length; });
    },
    entregar: function (ticket, link, archivos) {
      this.actualizar(ticket, { estado: 'entregado', entrega: link, editadas: archivos, entregado: iso() });
      var p = this.pedido(ticket);
      this._mensajeCliente(p, '¡Hola ' + primero(p.nombre) + '! 📸 Tus fotos editadas de ' + p.eventoNombre + ' ya están listas (ticket ' + p.ticket + '). Velas y descárgalas en buena calidad en tu Zona VIP: ' + sitio() + 'vip.html (Mis fotos de eventos). Quedan disponibles 90 días. ' +
        (p.evTipo === 'cobertura' ? '¡Gracias por dejarnos ser parte de este día tan especial! 🧡' : '¡Gracias por confiar en nosotros! 🧡'));
    },

    // ================================================================ unir personas del directorio (12-12-2026, Nelson)
    // El programa a veces parte a una persona en dos (una mueca, contraluz). Nelson elige en el panel «la que sobra» y
    // «la buena»: las fotos de la que sobra pasan a la buena y la que sobra sale del directorio. Se guarda aparte del
    // álbum y se aplica al leerlo; si el álbum se rearma y «la que sobra» ya no tiene las mismas fotos (los números
    // cambiaron), esa unión se ignora sola para no juntar a quien no es.
    uniones: function (eventoId) { return (leerK('nc-galeria-uniones', {})[eventoId]) || []; },
    _fotosDe: function (E, id) { return E.fotos.filter(function (f) { return (f.corredores || []).indexOf(id) >= 0; }).map(function (f) { return f.nombre; }).sort(); },
    unirPersonas: function (eventoId, quitar, queda) {
      var E = this.eventoCrudo(eventoId); if (!E) return { ok: false, title: 'No encontramos ese álbum' };
      var ids = E.corredores.map(function (c) { return c.id; });
      if (quitar === queda || ids.indexOf(quitar) < 0 || ids.indexOf(queda) < 0) return { ok: false, title: 'Elige dos personas distintas del directorio' };
      var m = leerK('nc-galeria-uniones', {}), l = (m[eventoId] || []).filter(function (u) { return u.quitar !== quitar && u.queda !== quitar; });
      // si «la buena» ya estaba unida a otra, se va directo a esa
      var fin = l.filter(function (u) { return u.quitar === queda; })[0]; if (fin) queda = fin.queda;
      l.push({ quitar: quitar, queda: queda, fotos: this._fotosDe(E, quitar), desde: iso() });
      m[eventoId] = l; guardarK('nc-galeria-uniones', m);
      return { ok: true };
    },
    separarPersonas: function (eventoId, quitar) {
      var m = leerK('nc-galeria-uniones', {}); m[eventoId] = (m[eventoId] || []).filter(function (u) { return u.quitar !== quitar; });
      if (!m[eventoId].length) delete m[eventoId];
      guardarK('nc-galeria-uniones', m); return { ok: true };
    },
    // el álbum con las uniones aplicadas (copia: el original no se toca). alias = de quién pasó a quién.
    conUniones: function (E) {
      if (!E || !E.fotos || !E.corredores) return E;
      var yo = this, ids = {}, mapa = {}, n = 0;
      E.corredores.forEach(function (c) { ids[c.id] = 1; });
      var qu = quitadasK()[E.id];
      this.uniones(E.id).forEach(function (u) { if (ids[u.quitar] && ids[u.queda] && yo._fotosDe(E, u.quitar).join('|') === (sinQuitadas(u.fotos || [], qu) || []).join('|')) { mapa[u.quitar] = u.queda; n++; } });
      if (!n) return E;
      var fin = function (id) { var k = 0; while (mapa[id] && k++ < 20) id = mapa[id]; return id; };
      var X = {}; Object.keys(E).forEach(function (k) { X[k] = E[k]; });
      X.fotos = E.fotos.map(function (f) {
        var g = {}; Object.keys(f).forEach(function (k) { g[k] = f[k]; });
        g.corredores = []; (f.corredores || []).forEach(function (id) { id = fin(id); if (g.corredores.indexOf(id) < 0) g.corredores.push(id); });
        return g;
      });
      X.corredores = E.corredores.filter(function (c) { return !mapa[c.id]; }).map(function (c) {
        if (!c.fotos) return c;
        var d = {}; Object.keys(c).forEach(function (k) { d[k] = c[k]; }); d.fotos = yo._fotosDe(X, c.id); return d;
      });
      X.alias = {}; Object.keys(mapa).forEach(function (k) { X.alias[k] = fin(k); });
      return X;
    },

    // ================================================================ 20-12-2026 (Nelson): ver y quitar fotos desde el panel (🗑️)
    // clase = '' en coberturas y carreras; 'pruebas' o 'finales' en sesiones.
    _claveQuitadas: function (id, clase) { return clase ? id + '|' + clase : id; },
    quitadas: function (id, clase) { return quitadasK()[this._claveQuitadas(id, clase)] || []; },
    // todas las fotos tal como las subió la PC, con las quitadas marcadas (para el panel)
    fotosGaleria: function (id, clase) {
      var lista = [];
      if (clase) { var S = (raiz.NC_SESIONES || []).filter(function (x) { return x && x.id === id; })[0]; lista = S ? S[clase] || [] : []; }
      else { var E = (raiz.NC_EVENTOS || leerK('nc-eventos', [])).filter(function (x) { return x && x.id === id; })[0]; lista = E ? E.fotos || [] : []; }
      var q = this.quitadas(id, clase), uso = this.usosFotos(id, clase);
      return lista.map(function (f) { return { nombre: f.nombre, src: f.src, mini: f.mini || '', quitada: q.indexOf(f.nombre) >= 0, usos: uso[f.nombre] || 0 }; });
    },
    // eventos: cuántos pedidos PAGADOS la tienen · sesiones: cuántas personas la marcaron con ❤
    usosFotos: function (id, clase) {
      var r = {}, suma = function (n) { r[n] = (r[n] || 0) + 1; };
      if (clase) { var L = this.listasSesion(id); Object.keys(L).forEach(function (k) { (L[k].fotos || []).forEach(suma); }); }
      else { var yo = this; leer().forEach(function (p) { if (!p.borrado && p.pagado) (yo.fotosEn(p, id) || []).forEach(suma); }); }
      return r;
    },
    quitarFoto: function (id, nombre, clase, devolver) {
      var m = quitadasK(), k = this._claveQuitadas(id, clase), l = (m[k] || []).filter(function (n) { return n !== nombre; });
      if (!devolver) l.push(nombre);
      if (l.length) m[k] = l; else delete m[k];
      guardarK('nc-galeria-quitadas', m);
      // sesiones: también sale de los ❤ de quien todavía no envió su selección (las enviadas no se tocan)
      if (clase && !devolver) {
        var ls = leerK('nc-sesion-listas', {}), x = ls[id];
        if (x) { Object.keys(x).forEach(function (t) { if (!x[t].enviada) x[t].fotos = (x[t].fotos || []).filter(function (n) { return n !== nombre; }); }); guardarK('nc-sesion-listas', ls); }
      }
      return { ok: true };
    },

    // ================================================================ grupales y álbumes de grupo
    esGrupal: function (eventoId, nombre, defecto) {
      if (this.albumDe(eventoId, nombre)) return true;
      var m = this.marcasGrupales()[eventoId] || {};
      return nombre in m ? m[nombre] : defecto;
    },
    marcasGrupales: function () { return leerK('nc-galeria-grupales', {}); },
    marcarGrupal: function (eventoId, nombre, valor) { var m = this.marcasGrupales(); m[eventoId] = m[eventoId] || {}; m[eventoId][nombre] = valor; guardarK('nc-galeria-grupales', m); },
    albumes: function (eventoId) { var q = quitadasK()[eventoId]; return ((leerK('nc-galeria-albumes', {})[eventoId]) || []).map(function (a) { if (!q) return a; var x = copia(a); x.fotos = sinQuitadas(a.fotos || [], q); return x; }); },
    _guardarAlbumes: function (eventoId, l) { var m = leerK('nc-galeria-albumes', {}); m[eventoId] = l; guardarK('nc-galeria-albumes', m); },
    crearAlbum: function (eventoId, nombre) {
      var l = this.albumes(eventoId), id = String(nombre).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'grupo';
      var b = id, i = 2; while (l.some(function (a) { return a.id === id; })) id = b + '-' + i++;
      l.push({ id: id, nombre: String(nombre).trim(), fotos: [], privado: false }); this._guardarAlbumes(eventoId, l);
      return id;
    },
    cambiarAlbum: function (eventoId, id, cambios) { var l = this.albumes(eventoId); l.forEach(function (a) { if (a.id === id) Object.keys(cambios).forEach(function (k) { a[k] = cambios[k]; }); }); this._guardarAlbumes(eventoId, l); },
    borrarAlbum: function (eventoId, id) { var a = this.albumes(eventoId).filter(function (x) { return x.id === id; })[0]; if (a) this._papelera('album', a.nombre, { eventoId: eventoId, album: a }); this._guardarAlbumes(eventoId, this.albumes(eventoId).filter(function (x) { return x.id !== id; })); },
    albumDe: function (eventoId, foto) { return this.albumes(eventoId).filter(function (a) { return a.fotos.indexOf(foto) >= 0; })[0] || null; },
    ponerEnAlbum: function (eventoId, foto, albumId) {
      var l = this.albumes(eventoId);
      l.forEach(function (a) { a.fotos = a.fotos.filter(function (n) { return n !== foto; }); if (a.id === albumId) a.fotos.push(foto); });
      this._guardarAlbumes(eventoId, l);
    },

    // ================================================================ clientes (base de datos) y posibles clientes
    clientes: function () {
      var por = {}, yo = this;
      leer().forEach(function (p) {
        if (p.borrado || !p.tel || p.tipo === 'diferencia') return;
        var c = por[p.tel] = por[p.tel] || { tel: p.tel, nombre: p.nombre, correo: p.correo, caras: [], dorsales: [], eventos: [], pedidos: 0, gastado: 0, fotos: 0, ultimo: p.creado };
        c.nombre = p.nombre; c.correo = p.correo || c.correo; c.pedidos++; if (yo.pagado(p)) c.gastado += Number(p.monto); c.fotos += (p.fotos || []).length;
        if (p.creado > c.ultimo) c.ultimo = p.creado;
        if (p.cara && c.caras.indexOf(p.cara) < 0) c.caras.push(p.cara);
        if (p.dorsal && c.dorsales.indexOf(p.dorsal) < 0) c.dorsales.push(p.dorsal);
        if (p.eventoNombre && c.eventos.indexOf(p.eventoNombre) < 0) c.eventos.push(p.eventoNombre);
      });
      return Object.keys(por).map(function (k) { var c = por[k]; c.grupo = yo.grupoDe(c.tel); return c; }).sort(function (a, b) { return a.ultimo < b.ultimo ? 1 : -1; });
    },
    posibles: function () { return leerK('nc-galeria-posibles', []).filter(function (x) { return !x.borrado; }); },
    // 21-12-2026 (Nelson): también quien descarga fotos gratis (pide nombre, celular y correo opcional). Es pública: se recorta todo.
    registrarPosible: function (nombre, tel, origen, correo) {
      var l = leerK('nc-galeria-posibles', []), t = soloDigitos(tel).slice(-8), x = l.filter(function (y) { return y.tel === t; })[0];
      nombre = String(nombre || '').trim().slice(0, 80); origen = String(origen || '').slice(0, 120);
      correo = String(correo || '').trim().slice(0, 120); if (!/^\S+@\S+\.\S+$/.test(correo)) correo = '';
      if (t.length < 7 || !nombre) return { ok: false, title: 'Faltan tu nombre o tu celular' };
      if (x) { if (x.origenes.indexOf(origen) < 0) x.origenes.push(origen); x.nombre = nombre || x.nombre; if (correo) x.correo = correo; x.ultimo = iso(); }
      else l.push({ tel: t, nombre: nombre, correo: correo, origenes: [origen], primero: iso(), ultimo: iso() });
      guardarK('nc-galeria-posibles', l);
      return { ok: true };
    },
    contactos: function () { return leerK('nc-galeria-contactos', []); },
    guardarContactos: function (l) { guardarK('nc-galeria-contactos', l); },
    contactoDe: function (tel) {
      var t = soloDigitos(tel).slice(-8); if (t.length < 7) return null;
      return this.contactos().filter(function (c) { return c.tels.some(function (x) { return x.slice(-8) === t; }); })[0] || null;
    },
    soloDigitos: soloDigitos,

    // ================================================================ patrocinio (Nelson lo prende a mano)
    liberado: function (eventoId) { return this.reglaCobertura(eventoId) ? { patrocinador: '', desde: '' } : leerK('nc-galeria-liberados', {})[this._libId(eventoId)] || null; },
    liberar: function (eventoId, patrocinador) {
      var m = leerK('nc-galeria-liberados', {});
      this._grupoIds(eventoId).forEach(function (k) { if (k !== eventoId) m[k] = patrocinador === false ? false : { patrocinador: patrocinador || '', desde: iso() }; });   // 20-12-2026: álbumes juntos = una sola regla
      if (patrocinador === false) m[eventoId] = false; else m[eventoId] = { patrocinador: patrocinador || '', desde: iso() };
      guardarK('nc-galeria-liberados', m);
    },
    // gratis de patrocinio ya usadas por ese celular en esa carrera
    gratisUsadas: function (eventoId, tel) { var t = soloDigitos(tel), G = this._grupoIds(eventoId), n = 0; leer().forEach(function (q) { if (G.indexOf(q.evento) >= 0 && q.tel === t && q.patrocinio && q.estado !== 'vencido') n += q.gratisPatrocinio || 0; }); return n; },   // 20-12-2026: entre los álbumes juntos

    // ================================================================ preventas con paquetes por carrera
    preventas: function () { return leerK('nc-galeria-preventas', []).filter(function (x) { return !x.borrado; }); },
    preventa: function (id) { return this.preventas().filter(function (x) { return x.id === id; })[0] || null; },
    guardarPreventa: function (pv) {
      var l = leerK('nc-galeria-preventas', []);
      if (!pv.id) { pv.id = 'pv-' + String(pv.nombre).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.random().toString(36).slice(2, 6); pv.creada = iso(); pv.abierta = true; l.push(pv); }
      else l = l.map(function (x) { return x.id === pv.id ? pv : x; });
      guardarK('nc-galeria-preventas', l); return pv;
    },
    preventaAbierta: function (pv) { return pv && pv.abierta && (!pv.hasta || ahora() <= new Date(pv.hasta + 'T23:59:59')); },
    comprarPreventa: function (pvId, paqueteIdx, datos) {
      var pv = this.preventa(pvId), q = pv.paquetes[paqueteIdx];
      return this.crear({ tipo: 'preventa', preventa: pvId, paquete: q, evento: pv.evento || '', eventoNombre: pv.nombre, nombre: datos.nombre, tel: datos.tel, correo: datos.correo || '', dorsal: datos.dorsal, fotos: [], gratis: [], monto: q.precio });
    },
    _avisarPreventa: function (p) {
      this._aviso({ tipo: 'preventa', ticket: p.ticket, tel: p.tel, saludo: '¡Hola ' + primero(p.nombre) + '! 👋 Soy Nelson de NC Studio 📸 Ya quedó tu preventa de ' + p.eventoNombre + ' (' + p.paquete.nombre + ', dorsal ' + p.dorsal + '). Cuando salgan las fotos te las asigno y te aviso. ¡Gracias por confiar en nosotros! 🧡',
        texto: '🎟 Preventa: ' + p.nombre + ' (' + p.tel + ') pagó ' + dinero(p.monto) + ' · ' + p.paquete.nombre + ' · dorsal ' + p.dorsal + ' · ' + p.eventoNombre });
    },
    // al procesar el álbum: cada preventa pagada recibe sus fotos por dorsal (o rostro) y entra a la fila
    // paquete "todas" = todas las de UNA persona; paquete de N = queda "por elegir" N fotos
    asignarPreventas: function (E) {
      var yo = this, hechas = [];
      leer().filter(function (p) { return p.tipo === 'preventa' && p.estado === 'pagado' && !p.asignada && p.evento === E.id; }).forEach(function (p) {
        var c = E.corredores.filter(function (x) { return x.dorsal && +x.dorsal === +p.dorsal; })[0];
        var suyas = c ? E.fotos.filter(function (f) { return (f.corredores || []).indexOf(c.id) >= 0; }).map(function (f) { return f.nombre; }) : [];
        var todas = !p.paquete.fotos;
        yo.actualizar(p.ticket, { asignada: iso(), corredor: c ? c.id : null, cara: c ? c.cara : null, fotos: todas ? suyas : [], porElegir: todas ? 0 : p.paquete.fotos, estado: todas ? 'pagado' : 'elegir' });
        if (todas && suyas.length) yo._entrarAFila(p.ticket, null);
        hechas.push({ ticket: p.ticket, nombre: p.nombre, dorsal: p.dorsal, fotos: suyas.length, encontrado: !!c, todas: todas });
      });
      return hechas;
    },
    // el de paquete de N fotos elige las suyas (cualquiera del álbum)
    elegirPreventa: function (ticket, fotos) { this.actualizar(ticket, { fotos: fotos, porElegir: 0, estado: 'pagado' }); this._entrarAFila(ticket, null); },
    // "Esta también es mía": queda pendiente y le llega a Nelson por WhatsApp para revisar
    reclamos: function () { return leerK('nc-galeria-reclamos', []); },
    reclamar: function (ticket, foto) {
      var p = this.pedido(ticket), l = this.reclamos();
      if (l.some(function (r) { return r.ticket === ticket && r.foto === foto; })) return;
      l.push({ id: 'R' + Date.now().toString(36), ticket: ticket, foto: foto, estado: 'pendiente', fecha: iso() }); guardarK('nc-galeria-reclamos', l);
      this._aviso({ tipo: 'reclamo', ticket: ticket, tel: p.tel, texto: '🙋 ' + p.nombre + ' (turno ' + (p.turno || '—') + ', paquete «todas») reclama la foto ' + foto + ' como suya. Revísala en el panel → Reclamos.' });
    },
    resolverReclamo: function (id, aprobado) {
      var l = this.reclamos(), r = l.filter(function (x) { return x.id === id; })[0]; if (!r) return;
      r.estado = aprobado ? 'aprobado' : 'rechazado'; guardarK('nc-galeria-reclamos', l);
      var p = this.pedido(r.ticket);
      if (aprobado) this.actualizar(r.ticket, { fotos: p.fotos.concat([r.foto]) });
      this._mensajeCliente(p, aprobado ? '¡Listo ' + primero(p.nombre) + '! La foto ' + r.foto + ' ya está en tu pedido 📸' : 'Hola ' + primero(p.nombre) + ', revisamos la foto ' + r.foto + ' y no eres tú 🙈 Si la quieres, la puedes agregar como foto extra.');
    },

    // ================================================================ impresiones (catálogo de la página; en carreras, solo después de entregar)
    CATALOGO: [{ id: '4x6', nombre: 'Foto impresa 4×6', precio: 3.5 }, { id: '5x7', nombre: 'Foto impresa 5×7', precio: 5 }, { id: '8x10', nombre: 'Foto impresa 8×10', precio: 8 },
      { id: '11x17', nombre: 'Foto impresa 11×17', precio: 12 }, { id: 'cartera', nombre: 'Juego de 6 fotos tamaño cartera', precio: 5 }, { id: 'marco', nombre: 'Fotografía enmarcada 16×20', precio: 70 },
      { id: 'album', nombre: 'Álbum fotográfico (20 páginas)', precio: 90, porPedido: true }, { id: 'usb', nombre: 'USB con fotografías', precio: 25, porPedido: true }],
    pedirImpresion: function (datos) {
      var total = 0, yo = this; datos.items.forEach(function (it) { var c = yo.CATALOGO.filter(function (x) { return x.id === it.producto; })[0]; it.nombre = c.nombre; it.precio = c.precio; total += c.precio * it.cant; });
      return this.crear({ tipo: 'impresion', de: datos.de || '', sesion: datos.sesion || '', evento: datos.evento || '', eventoNombre: datos.eventoNombre, nombre: datos.nombre, tel: datos.tel, correo: datos.correo || '', fotos: [], items: datos.items, gratis: [], monto: total });
    },
    _avisarImpresion: function (p) {
      this._aviso({ tipo: 'impresion', ticket: p.ticket, tel: p.tel, saludo: '¡Hola ' + primero(p.nombre) + '! 👋 Soy Nelson de NC Studio 🖼️ Ya me llegó tu pedido de impresiones (' + p.ticket + '). Te escribo para coordinar la entrega. ¡Gracias por confiar en nosotros! 🧡',
        texto: '🖼️ ' + p.nombre + ' (' + p.tel + ') pidió impresiones de ' + p.eventoNombre + ' y pagó ' + dinero(p.monto) + ':\n' + p.items.map(function (it) { return '• ' + it.cant + ' × ' + it.nombre + ' — ' + it.foto; }).join('\n') });
    },
    // 21-12-2026 (Nelson): impresas que algunas personas YA compraron aparte (ej. el kínder de Graduación Kaipi: 1 8×10 cada una).
    // Lista por álbum en el servidor (la página pública no la ve): [{ nombre, tel, impresas: { '8x10': 1 } }]. Se reconoce por
    // celular; si la persona no tiene número en la lista, por nombre (y a Nelson le llega «reconocida por nombre: revísala»).
    // Cuando deja sus datos le sale el aviso para elegir la foto, y en su pedido esas impresas cuentan como incluidas.
    prepagadas: function () { return leerK('nc-impresas-prepagadas', {}) || {}; },
    guardarPrepagadas: function (eventoId, lista) {
      var m = this.prepagadas(), yo = this;
      var l = (Array.isArray(lista) ? lista : []).map(function (x) {
        // tel puede traer varios números de la misma persona («6589-1961, 6686-7705»): cuenta como UNA sola
        var tels = String(x && x.tel || '').split(/[,;\/]| y /).map(function (t) { return soloDigitos(t).slice(-8); }).filter(function (t) { return t.length >= 7; });
        var o = { nombre: String(x && x.nombre || '').trim().slice(0, 80), tel: tels[0] || '', impresas: yo.impresasIncluidas(x && x.impresas) };
        if (tels.length > 1) o.otros = tels.slice(1, 4);
        return o;
      }).filter(function (x) { return (x.tel.length >= 7 || normal(x.nombre).length) && Object.keys(x.impresas).length; });
      if (l.length) m[eventoId] = l; else delete m[eventoId];
      guardarK('nc-impresas-prepagadas', m);
      return { ok: true, total: l.length };
    },
    prepagadaDe: function (eventoId, tel, nombre) {
      var m = this.prepagadas(), l = m[eventoId] || m[this._cabeza(eventoId)] || [], t = soloDigitos(tel).slice(-8);
      var x = t.length >= 7 ? l.filter(function (z) { return z.tel === t || (z.otros || []).indexOf(t) >= 0; })[0] : null, por = 'tel';
      if (!x && nombre) { x = l.filter(function (z) { return !z.tel && mismoNombre(z.nombre, nombre); })[0]; por = 'nombre'; }
      return x ? { impresas: x.impresas, por: por, nombre: x.nombre } : null;
    },
    // lo que le queda por elegir (lo ya pedido en este álbum descuenta primero lo incluido del álbum y luego lo prepagado)
    impresasPagadasPublico: function (eventoId, tel, nombre) {
      var x = this.prepagadaDe(eventoId, tel, nombre); if (!x) return { ok: true, impresas: null };
      var usadas = soloDigitos(tel).length >= 7 ? this.impresasUsadas(eventoId, tel) : {}, inc = this.precios(eventoId).impresas || {}, r = {};
      Object.keys(x.impresas).forEach(function (k) { var q = x.impresas[k] - Math.max(0, (usadas[k] || 0) - (inc[k] || 0)); if (q > 0) r[k] = q; });
      return { ok: true, impresas: Object.keys(r).length ? r : null, texto: Object.keys(r).length ? this.textoIncluidas(r) : '' };
    },
    _textoPrepagada: function (p) { return p.prepagada ? '\n🖨 Ya había pagado su impresa aparte (lista de impresas compradas)' + (p.prepagada === 'nombre' ? ': reconocida por NOMBRE, revisa que sea ella' : '') : ''; },
    // 21-12-2026 (Nelson): pedido de la regla «Descarga gratis · ya editadas» (las fotos ya se bajaron editadas): solo impresas
    _avisarSoloImpresas: function (p) {
      var inc = p.impresasIncluidas ? this.textoIncluidas(p.impresasIncluidas) : '';
      this._aviso({ tipo: 'impresion', ticket: p.ticket, tel: p.tel, saludo: '¡Hola ' + primero(p.nombre) + '! 👋 Soy Nelson de NC Studio 🖼️ Ya me llegó tu pedido de fotos impresas de ' + p.eventoNombre + ' (' + p.ticket + '). Te escribo para coordinar la entrega. ¡Gracias por confiar en nosotros! 🧡',
        texto: '🖨 ' + p.nombre + ' (' + p.tel + ') pidió fotos impresas de ' + p.eventoNombre + (Number(p.monto) ? ' y pagó ' + dinero(p.monto) : '') + ' (las fotos ya están editadas, no van a la fila):\n' +
          this.textoImpresas(p.impresas) + (inc ? '\nIncluidas en su paquete: ' + inc : '') + this._textoPrepagada(p) });
    },

    // ================================================================ papelera (solo Nelson, con PIN; 30 días para deshacer)
    papelera: function () { var t = ahora().getTime(); return leerK('nc-galeria-papelera', []).filter(function (x) { return t - new Date(x.fecha).getTime() < 30 * DIA; }); },
    _papelera: function (tipo, titulo, datos) { var l = leerK('nc-galeria-papelera', []); l.push({ id: 'P' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), tipo: tipo, titulo: titulo, datos: datos, fecha: iso() }); guardarK('nc-galeria-papelera', l); },
    borrar: function (tipo, id) {
      if (tipo === 'pedido') { var p = this.pedido(id); if (!p) return; this._papelera('pedido', p.ticket + ' · ' + p.nombre, p); this.actualizar(id, { borrado: iso() }); }
      if (tipo === 'cliente') {   // borra sus datos personales en todos sus pedidos (Ley 81); las ventas quedan sin nombre
        var t = soloDigitos(id), suyos = leer().filter(function (q) { return q.tel === t; }); if (!suyos.length) return;
        this._papelera('cliente', suyos[0].nombre + ' · ' + t, suyos.map(function (q) { return { ticket: q.ticket, nombre: q.nombre, tel: q.tel, correo: q.correo, cara: q.cara, dorsal: q.dorsal }; }));
        var yo = this; suyos.forEach(function (q) { yo.actualizar(q.ticket, { nombre: 'Cliente borrado', tel: '', correo: '', cara: null, dorsal: '', borradoCliente: iso() }); });
        this.ponerGrupo(t, '');
      }
      if (tipo === 'yappy') { var ys = this.yappys(), y = ys.filter(function (x) { return x.ref === id; })[0]; if (y) { this._papelera('yappy', dinero(y.monto) + ' · ' + (y.nombre || ''), y); guardarK('nc-galeria-yappys', ys.filter(function (x) { return x.ref !== id; })); } }
      if (tipo === 'aviso') { var av = this.avisos(); av.forEach(function (a) { if (a.id === id) a.borrado = iso(); }); guardarK('nc-galeria-avisos', av); }
      if (tipo === 'posible') { var ps = leerK('nc-galeria-posibles', []), x = ps.filter(function (z) { return z.tel === id; })[0]; if (x) { this._papelera('posible', x.nombre + ' · ' + x.tel, x); guardarK('nc-galeria-posibles', ps.filter(function (z) { return z.tel !== id; })); } }
      if (tipo === 'preventa') { var pvs = leerK('nc-galeria-preventas', []); pvs.forEach(function (z) { if (z.id === id) z.borrado = iso(); }); guardarK('nc-galeria-preventas', pvs); this._papelera('preventa', id, { id: id }); }
      if (tipo === 'evento') { var oc = leerK('nc-galeria-eventos-ocultos', []); if (oc.indexOf(id) < 0) oc.push(id); guardarK('nc-galeria-eventos-ocultos', oc); this._papelera('evento', id, { id: id }); }
    },
    eventoOculto: function (id) { return leerK('nc-galeria-eventos-ocultos', []).indexOf(id) >= 0; },
    restaurar: function (pid) {
      var l = leerK('nc-galeria-papelera', []), x = l.filter(function (z) { return z.id === pid; })[0]; if (!x) return;
      var yo = this;
      if (x.tipo === 'pedido') this.actualizar(x.datos.ticket, { borrado: null });
      if (x.tipo === 'cliente') x.datos.forEach(function (d) { yo.actualizar(d.ticket, { nombre: d.nombre, tel: d.tel, correo: d.correo, cara: d.cara, dorsal: d.dorsal, borradoCliente: null }); });
      if (x.tipo === 'yappy') { var ys = this.yappys(); ys.push(x.datos); guardarK('nc-galeria-yappys', ys); }
      if (x.tipo === 'posible') { var ps = leerK('nc-galeria-posibles', []); ps.push(x.datos); guardarK('nc-galeria-posibles', ps); }
      if (x.tipo === 'album') { var al = this.albumes(x.datos.eventoId); al.push(x.datos.album); this._guardarAlbumes(x.datos.eventoId, al); }
      if (x.tipo === 'preventa') { var pvs = leerK('nc-galeria-preventas', []); pvs.forEach(function (z) { if (z.id === x.datos.id) z.borrado = null; }); guardarK('nc-galeria-preventas', pvs); }
      if (x.tipo === 'evento') guardarK('nc-galeria-eventos-ocultos', leerK('nc-galeria-eventos-ocultos', []).filter(function (z) { return z !== x.datos.id; }));
      guardarK('nc-galeria-papelera', l.filter(function (z) { return z.id !== pid; }));
    },

    // ================================================================ sesiones (Zona VIP, privadas, sin fila)
    // una lista de ♡ por celular; la de la dueña (su celular está en la reserva) es la oficial
    listasSesion: function (id) { return leerK('nc-sesion-listas', {})[id] || {}; },
    listaSesion: function (id, tel) { return this.listasSesion(id)[soloDigitos(tel)] || { nombre: '', fotos: [], notas: {}, enviada: null }; },
    guardarListaSesion: function (id, tel, lista) { var m = leerK('nc-sesion-listas', {}); m[id] = m[id] || {}; m[id][soloDigitos(tel)] = lista; guardarK('nc-sesion-listas', m); },
    // compatibilidad: la selección oficial (la de la dueña)
    selSesion: function (id) {
      var S = sesionesVivas().filter(function (x) { return x.id === id; })[0];
      return S && S.tel ? this.listaSesion(id, S.tel) : { fotos: [], notas: {}, enviada: null };
    },
    plazoSesion: function (S) {
      var ext = leerK('nc-sesion-extension', {})[S.id] || 0, desde = new Date((S.pruebasDesde || S.fecha) + 'T12:00:00');
      return new Date(desde.getTime() + (3 + ext) * DIA);
    },
    extenderSesion: function (id, dias) { var m = leerK('nc-sesion-extension', {}); m[id] = (m[id] || 0) + dias; guardarK('nc-sesion-extension', m); },
    // 06-12-2026 (Nelson): fotos incluidas, «ilimitada» y precio propio de las extras, sesión por sesión.
    // Lo que pone Nelson (panel o Necty) manda sobre lo que trae la reserva.
    fotosSesion: function (S) {
      var a = leerK('nc-sesion-fotos', {})[S.id] || {};
      return { vista: this.vista(a.vista, 'bn'), incluidas: Number(a.incluidas != null ? a.incluidas : S.incluidas) || 0, ilimitada: !!(a.ilimitada || S.ilimitada), precio: Number(a.precio) || 0,
        texto: a.texto || '',   // texto de arriba que escribe Nelson
        pagado: !!a.pagado, debe: a.pagado ? 0 : Number(a.debe) || 0,   // 15-12-2026: ¿ya pagó su paquete? Si no, cuánto debe
        impresas: this.impresasIncluidas(a.impresas) };   // 20-12-2026: impresas que trae su paquete
    },
    ponerFotosSesion: function (id, c) {
      c = c || {}; var m = leerK('nc-sesion-fotos', {}), a = m[id] || {};
      if ('ilimitada' in c) a.ilimitada = !!c.ilimitada;
      if ('incluidas' in c) { var n = Math.floor(Number(c.incluidas)); if (n > 0) { a.incluidas = n; a.ilimitada = false; } else delete a.incluidas; }
      if ('precio' in c) { var p = Number(c.precio); if (p > 0) a.precio = Math.round(p * 100) / 100; else delete a.precio; }
      if ('vista' in c) a.vista = this.vista(c.vista, 'bn');
      if ('texto' in c) { var tx = String(c.texto || '').trim().slice(0, 1000); if (tx) a.texto = tx; else delete a.texto; }
      if ('pagado' in c) { a.pagado = !!c.pagado; if (a.pagado) delete a.debe; }
      if ('debe' in c) { var db = Math.round(Number(c.debe) * 100) / 100; if (db > 0) { a.debe = db; a.pagado = false; } else delete a.debe; }
      if ('impresas' in c) { var ii = this.impresasIncluidas(c.impresas); if (Object.keys(ii).length) a.impresas = ii; else delete a.impresas; }
      m[id] = a; guardarK('nc-sesion-fotos', m);
      // si ya envió su selección y espera pagar, el cobro se ajusta al cambio (o se anula si ya no hay extras)
      var S = sesionesVivas().filter(function (x) { return x.id === id; })[0], L = S ? this.selSesion(id) : null;
      if (S && (this.cobroExtras(id).espera || (L.enviada && Number(a.debe) > 0))) this._ajustarCobro(S, this._listaCobro(S));
      return { ok: true, fotos: a };
    },
    // 06-12-2026 (Nelson): cada foto suma $15 (desde la 33, $9.50), pero el total nunca pasa de la oferta del tramo:
    // hasta 6 = $75, hasta 12 = $130, hasta 19 = $220 (18 + 1 de regalo), hasta 25 = $250, hasta 32 = $300.
    // Al llegar al tope, las que faltan para completar la oferta salen gratis.
    OFERTAS_FOTOS: [[6, 75], [12, 130], [19, 220], [25, 250], [32, 300]],
    totalFotos: function (k) {
      var t = 0, o = this.OFERTAS_FOTOS;
      for (var i = 1; i <= k; i++) {
        t += i > 32 ? 9.5 : 15;
        for (var j = 0; j < o.length; j++) if (i <= o[j][0]) { t = Math.min(t, o[j][1]); break; }
      }
      return Math.round(t * 100) / 100;
    },
    // precio de la foto número k (contando las incluidas): el propio de la sesión o el de la escala
    precioFoto: function (f, k) { return f.precio || Math.round((this.totalFotos(k) - this.totalFotos(k - 1)) * 100) / 100; },
    // precio de n fotos extra (con la escala de ofertas; con precio propio, n × precio)
    precioExtras: function (f, n) {
      n = Math.max(0, Math.floor(Number(n) || 0)); if (!n || f.ilimitada) return 0;
      if (f.precio) return Math.round(n * f.precio * 100) / 100;
      return Math.round((this.totalFotos(f.incluidas + n) - this.totalFotos(f.incluidas)) * 100) / 100;
    },
    extrasSesion: function (S, n) {
      var f = this.fotosSesion(S), x = f.incluidas && !f.ilimitada ? Math.max(0, n - f.incluidas) : 0;
      return { n: x, monto: this.precioExtras(f, x), fotos: f };
    },
    // cobros de extras de una sesión: lo pagado y el que espera Yappy
    cobroExtras: function (id) {
      var yo = this, r = { pagado: 0, espera: null, impresas: {} };   // pagado = de fotos extra; impresas = cuántas de cada tamaño ya pagó
      leer().forEach(function (q) {
        if (q.tipo !== 'extras-sesion' || q.sesion !== id || q.borrado || q.estado === 'vencido') return;
        if (q.estado === 'esperando') { r.espera = q; return; }
        r.pagado += yo.partesCobro(q).extras;
        (q.impresas || []).forEach(function (i) { r.impresas[i.producto] = (r.impresas[i.producto] || 0) + i.cant; });
      });
      return r;
    },
    // 15-12-2026 (Nelson): UN solo cobro por sesión = fotos extra + lo que debe de su paquete + fotos impresas.
    // «partes» dice cuánto es de cada cosa (los cobros de antes eran solo de extras).
    IMPRESAS: ['4x6', '5x7', '8x10', '11x17', 'cartera'],   // los mismos tamaños de «crear paquete»
    partesCobro: function (q) { var p = q.partes || { extras: q.monto }; return { extras: Number(p.extras) || 0, paquete: Number(p.paquete) || 0, impresas: Number(p.impresas) || 0 }; },
    textoPartes: function (p) { return [['extras', 'fotos extra'], ['paquete', 'saldo del paquete'], ['impresas', 'fotos impresas']].filter(function (x) { return p[x[0]] > 0; }).map(function (x) { return x[1] + ' ' + dinero(p[x[0]]); }).join(' + '); },
    // 20-12-2026 (Nelson): cada impresa dice QUÉ foto es (i.fotos = [{ foto, cant }]); las de antes solo traían la cantidad
    textoImpresas: function (l) {
      return (l || []).map(function (i) {
        var f = (i.fotos || []).map(function (x) { return x.foto + (x.cant > 1 ? ' ×' + x.cant : ''); }).join(', ');
        return i.cant + ' × ' + String(i.nombre).replace('Foto impresa ', '') + (f ? ' (' + f + ')' : '');
      }).join(' · ');
    },
    // 20-12-2026 (Nelson): impresas que trae el paquete de cada persona = { '8x10': 1, ... }. Se ponen en cada galería:
    // sesión → donde van las fotos incluidas; cobertura o carrera → ⚙️ Regla y precios. Precios: los del catálogo de siempre.
    impresasIncluidas: function (x) {
      var r = {}; this.IMPRESAS.forEach(function (id) { var n = Math.floor(Number(x && x[id])) || 0; if (n > 0) r[id] = Math.min(20, n); }); return r;
    },
    nombreImpresa: function (id) { var c = this.CATALOGO.filter(function (x) { return x.id === id; })[0]; return c ? c.nombre.replace('Foto impresa ', '') : id; },
    textoIncluidas: function (inc) {
      var yo = this; return this.IMPRESAS.filter(function (id) { return inc && inc[id]; }).map(function (id) { return inc[id] + (inc[id] === 1 ? ' impresa ' : ' impresas ') + yo.nombreImpresa(id); }).join(' y ');
    },
    // las que hay que cobrar: lo pedido menos lo incluido menos lo ya pagado (por tamaño)
    impresasACobrar: function (l, inc, pagadas) {
      inc = inc || {}; pagadas = pagadas || {};
      return (l || []).map(function (i) { return { producto: i.producto, nombre: i.nombre, precio: i.precio, cant: Math.max(0, i.cant - (inc[i.producto] || 0) - (pagadas[i.producto] || 0)) }; }).filter(function (i) { return i.cant > 0; });
    },
    montoImpresas: function (l) { return Math.round((l || []).reduce(function (t, i) { return t + i.cant * i.precio; }, 0) * 100) / 100; },
    // el nombre y el precio salen del catálogo, nunca de lo que mande el teléfono; lo que ya pagó no se puede quitar.
    // fotosOk: solo se imprimen fotos de esa lista (sus ❤). inc: las incluidas (si ya pagó alguna, esas tampoco se quitan).
    limpiarImpresas: function (l, pagadas, inc, fotosOk) {
      var yo = this; pagadas = pagadas || {}; inc = inc || {}; l = Array.isArray(l) ? l : [];
      return this.IMPRESAS.map(function (id) {
        var n = 0, conFoto = false, porFoto = {};
        l.forEach(function (i) {
          if (!i || i.producto !== id) return;
          if (Array.isArray(i.fotos)) {
            conFoto = true;
            i.fotos.forEach(function (x) {
              var nom = String((x && x.foto) || '').slice(0, 120), k = Math.min(20, Math.max(0, Math.floor(Number(x && x.cant)) || 0));
              if (nom && k && (!fotosOk || fotosOk.indexOf(nom) >= 0)) porFoto[nom] = Math.min(20, (porFoto[nom] || 0) + k);
            });
          } else n = Math.floor(Number(i.cant)) || 0;
        });
        var fotos = Object.keys(porFoto).slice(0, 50).map(function (k) { return { foto: k, cant: porFoto[k] }; });
        if (conFoto) n = fotos.reduce(function (t, x) { return t + x.cant; }, 0);
        var c = yo.CATALOGO.filter(function (x) { return x.id === id; })[0], min = pagadas[id] ? pagadas[id] + (inc[id] || 0) : 0;
        var o = { producto: id, nombre: c.nombre, precio: c.precio, cant: Math.max(min, Math.min(50, Math.max(0, n))) };
        if (fotos.length) o.fotos = fotos;
        return o;
      }).filter(function (i) { return i.cant > 0; });
    },
    cuentaSesion: function (S, L) {
      var x = this.extrasSesion(S, (L.fotos || []).length), c = this.cobroExtras(S.id);
      var nuevas = this.impresasACobrar(L.impresas, x.fotos.impresas, c.impresas);   // 20-12-2026: las incluidas en su paquete no se cobran
      var p = { extras: Math.max(0, x.monto - c.pagado), paquete: x.fotos.debe, impresas: this.montoImpresas(nuevas) };
      return { x: x, cobro: c, partes: p, nuevas: nuevas, falta: Math.round((p.extras + p.paquete + p.impresas) * 100) / 100 };
    },
    // las fotos extra y las impresas se cobran solo cuando ya envió su selección; antes, nada más el saldo del paquete
    _listaCobro: function (S) { var L = this.selSesion(S.id); return L.enviada ? L : { fotos: [], impresas: [] }; },
    // 15-12-2026 (Nelson): «por si se me fue sin pagar»: link para que pague lo que debe sin entrar a su Zona VIP.
    // La clave del link no se adivina; el link sirve siempre y muestra lo que deba en ese momento.
    linkCobro: function (id) {
      var S = sesionesVivas().filter(function (x) { return x.id === id; })[0]; if (!S) return { ok: false, title: 'No encontré esa sesión' };
      if (!S.tel) return { ok: false, title: 'Esta sesión no tiene el celular de la clienta' };
      var k = this._ajustarCobro(S, this._listaCobro(S)); if (!k.falta) return { ok: false, title: 'No debe nada. Pon cuánto debe y toca Guardar.' };
      var m = leerK('nc-sesion-clave', {});
      if (!m[id]) { m[id] = typeof Utilities !== 'undefined' && Utilities.getUuid ? Utilities.getUuid().replace(/-/g, '') : Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); guardarK('nc-sesion-clave', m); }
      var link = sitio() + 'pagar.html?s=' + encodeURIComponent(id) + '&k=' + m[id];
      var texto = '¡Hola ' + primero(S.cliente) + '! 👋 Te comparto tu link para completar el pago de ' + S.sesion + ': ' + this.textoPartes(k.partes) + '.\n\n💛 Total: ' + dinero(k.falta) + '\n👉 ' + link + '\n\nAhí mismo lo pagas con Yappy. ¡Gracias por confiar en nosotros! 🧡';
      return { ok: true, link: link, monto: k.falta, texto: texto, wa: this.linkWa({ tel: S.tel, saludo: texto }) };
    },
    cobroPublico: function (id, clave) {
      var S = sesionesVivas().filter(function (x) { return x.id === id; })[0], m = leerK('nc-sesion-clave', {});
      if (!S || !m[id] || String(clave || '') !== m[id]) return { ok: false, title: 'Link no válido' };
      var k = this._ajustarCobro(S, this._listaCobro(S)), e = k.falta ? this.cobroExtras(id).espera : null;
      return { ok: true, nombre: primero(S.cliente), sesion: S.sesion, yappy: (typeof CFG !== 'undefined' && CFG.YAPPY) || '',
        cobro: e ? { ticket: e.ticket, monto: e.monto, tel: S.tel, partes: k.partes, impresas: this.textoImpresas(k.nuevas) } : null };
    },
    // si ya hay un cobro esperando se ajusta ESE (o se anula si no debe nada); si no hay, se crea
    _ajustarCobro: function (S, L) {
      var k = this.cuentaSesion(S, L), e = k.cobro.espera, d = { monto: k.falta, extras: k.x.n, partes: k.partes, impresas: k.nuevas };
      if (e) this.actualizar(e.ticket, k.falta ? d : { estado: 'vencido', borrado: iso() });
      else if (k.falta) this.crear({ tipo: 'extras-sesion', sesion: S.id, eventoNombre: S.sesion, nombre: S.cliente, tel: S.tel, fotos: [], gratis: [], monto: d.monto, extras: d.extras, partes: d.partes, impresas: d.impresas });
      return k;
    },
    enviarSelSesion: function (S, tel, impresas) {
      var L = this.listaSesion(S.id, tel); L.enviada = iso();
      if (impresas) L.impresas = this.limpiarImpresas(impresas, this.cobroExtras(S.id).impresas, this.fotosSesion(S).impresas, L.fotos);   // sin el dato (página vieja abierta) quedan las de antes
      this.guardarListaSesion(S.id, tel, L);
      var n = L.fotos.length, x = this.extrasSesion(S, n), inc = x.fotos.incluidas, notas = Object.keys(L.notas || {}).filter(function (k) { return L.notas[k]; }).length;
      // 06-12-2026: si vuelve a enviar, se ajusta el MISMO cobro (antes se creaba otro); si ya pagó una parte, solo se cobra la diferencia
      var k = this._ajustarCobro(S, L), falta = k.falta, det = this.textoPartes(k.partes), imp = this.textoImpresas(L.impresas);
      var yappy = (typeof CFG !== 'undefined' && CFG.YAPPY) || '';
      var cobro = falta ? '\n\n📸 Tu cuenta: ' + det + '. Total: ' + dinero(falta) + '. Puedes pagarlo por Yappy' + (yappy ? ' al ' + yappy : '') + ' o con el botón de Yappy de tu galería. 💛' : '';
      this._aviso({ tipo: 'sesion', sesion: S.id, tel: S.tel || '', saludo: '¡Hola ' + primero(S.cliente) + '! 👋 Ya me llegó tu selección (' + n + ' fotos).' + (falta ? '' : ' Empiezo a editarlas.') + cobro + (falta ? '\n\n' : ' ') + '¡Gracias por confiar en nosotros! 🧡',
        texto: '❤ ' + S.cliente + ' eligió ' + n + (n === 1 ? ' foto' : ' fotos') + ' de prueba de ' + S.sesion +
          (x.fotos.ilimitada ? ' (sesión ilimitada)' : inc ? ' (' + inc + ' incluidas' + (x.n ? ' + ' + x.n + ' extra = ' + dinero(x.monto) + (k.partes.extras ? '' : ' · ya pagadas') : '') + ')' : ' (sin cantidad de fotos: no se cobraron extras)') +
          (notas ? ' · ' + notas + ' con nota' : '') +
          (imp ? '\n🖼️ Impresas: ' + imp + (Object.keys(x.fotos.impresas).length ? ' (su paquete incluye ' + this.textoIncluidas(x.fotos.impresas) + ')' : '') : '') + (falta ? '\n⏳ Le toca pagar ' + dinero(falta) + ' por Yappy' + (det.indexOf(' + ') > 0 ? ' (' + det + ')' : ': ' + det) : '') +
          (raiz.NC_SITIO ? '\n✏️ Ya está en tu cola: ' + raiz.NC_SITIO + 'galeria-admin.html#ediciones' : '') });
      return L;
    },
    // 02-12-2026 (Nelson): «Ediciones pendientes» = sesiones donde la dueña YA envió su selección y todavía no tienen
    // fotos finales. Al subir las editadas (finales) se quitan solas. La primera que eligió va primero.
    edicionesPendientes: function () {
      var yo = this;
      return sesionesVivas().filter(function (S) { return S && !S.borrado && !(S.finales && S.finales.length); })
        .map(function (S) {
          var L = yo.selSesion(S.id); if (!L.enviada || leerK('nc-sesion-edicion', {})[S.id] === 'entregado') return null;
          var n = (L.fotos || []).length, x = yo.extrasSesion(S, n), c = yo.cobroExtras(S.id);
          return { id: S.id, cliente: S.cliente, sesion: S.sesion, fecha: S.fecha, tel: S.tel || '', enviada: L.enviada, fotos: L.fotos || [],
            notas: L.notas || {}, incluidas: x.fotos.incluidas, ilimitada: x.fotos.ilimitada, extra: x.n, extraMonto: x.monto, extraPago: c.espera && yo.partesCobro(c.espera).extras ? 'esperando' : x.n ? 'pagado' : '' };
        }).filter(Boolean).sort(function (a, b) { return String(a.enviada).localeCompare(String(b.enviada)); });
    },
    // 03-12-2026 (Nelson): «Pedidos», «Cola de edición» y «Ediciones pendientes» en una sola pestaña, con DOS colas:
    //   · «sesiones»: sesiones normales, ordenadas por FECHA DE ENTREGA (unas son más flexibles que otras). La fecha sale sola
    //     de su reserva (la de Agendar: día antes del cumpleaños o «entregar para»; galeria.gs → galFechasEntrega_) y Nelson
    //     la puede cambiar en la tarjeta. Sin fecha = flexible: va después, en el orden en que eligieron.
    //   · «eventos»: coberturas (🎓) y carreras (🏃). Mismas reglas de pedidos y de la cola de siempre (turno por evento,
    //     «NC va por el N», confirmar el Yappy al sacarlo de «Esperando», pasa a «En edición» al copiar para Lightroom).
    // Estados como las carreras: ⏳ En la fila → ✏️ En edición → ✅ Entregado. Nelson (panel) o Necty (WhatsApp) pueden
    // agregar pendientes a mano («nc-edicion-manual»); caen en la cola de su tipo.
    TIPOS_EDICION: { sesion: '📸 Sesión', cobertura: '🎓 Cobertura', carrera: '🏃 Carrera' },
    ESTADOS_EDICION: { pagado: '⏳ En la fila', edicion: '✏️ En edición', entregado: '✅ Entregado' },
    tipoPedido: function (p) {
      if (p.tipo === 'extras-sesion' || p.sesion) return 'sesion';
      if (p.evTipo) return p.evTipo === 'cobertura' ? 'cobertura' : 'carrera';
      var E = (this.eventos() || []).filter(function (e) { return e.id === p.evento; })[0];
      return E && E.tipo === 'cobertura' ? 'cobertura' : 'carrera';
    },
    pendientesManuales: function () { return leerK('nc-edicion-manual', []); },
    agregarPendiente: function (x) {
      x = x || {};
      var nombre = String(x.nombre || '').trim().slice(0, 120); if (!nombre) return { ok: false, title: 'Falta el nombre' };
      var l = this.pendientesManuales(), n = l.reduce(function (m, p) { return Math.max(m, Number(String(p.id).replace(/\D/g, '')) || 0); }, 0) + 1;
      var ent = /^\d{4}-\d{2}-\d{2}$/.test(String(x.entrega || '')) ? x.entrega : '';
      var p = { id: 'E-' + ('000' + n).slice(-4), nombre: nombre, tipo: this.TIPOS_EDICION[x.tipo] ? x.tipo : 'sesion', nota: String(x.nota || '').trim().slice(0, 500),
        estado: x.estado === 'edicion' ? 'edicion' : 'pagado', entrega: ent, creado: iso(), por: x.por === 'necty' ? 'necty' : 'panel' };
      l.push(p); guardarK('nc-edicion-manual', l);
      return { ok: true, pendiente: p };
    },
    _pendiente: function (clave) {
      var l = this.pendientesManuales(), c = String(clave || '').trim().toUpperCase();
      return { l: l, p: l.filter(function (z) { return z.id.toUpperCase() === c; })[0] };
    },
    // clave: «E-0001» (a mano) o «S:<id de la sesión>». Los pedidos de carreras/coberturas siguen con actualizar(ticket, {estado}).
    estadoPendiente: function (clave, estado) {
      if (!this.ESTADOS_EDICION[estado]) return { ok: false, title: 'Estado no válido (en la fila, en edición o entregado)' };
      clave = String(clave || '').trim();
      if (/^S:/.test(clave)) { var m = leerK('nc-sesion-edicion', {}); m[clave.slice(2)] = estado; guardarK('nc-sesion-edicion', m); return { ok: true }; }
      var x = this._pendiente(clave); if (!x.p) return { ok: false, title: 'No encontré el pendiente ' + clave };
      x.p.estado = estado; if (estado === 'entregado') x.p.entregado = iso(); else delete x.p.entregado;
      guardarK('nc-edicion-manual', x.l);
      return { ok: true, pendiente: x.p };
    },
    // fecha de entrega (AAAA-MM-DD; '' = flexible, sin fecha). En una sesión, lo que ponga Nelson manda sobre lo de la reserva.
    ponerEntrega: function (clave, fecha) {
      fecha = String(fecha || '').trim(); if (fecha && !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return { ok: false, title: 'Fecha no válida' };
      clave = String(clave || '').trim();
      if (/^S:/.test(clave)) { var m = leerK('nc-sesion-entrega-mano', {}); m[clave.slice(2)] = fecha || 'flexible'; guardarK('nc-sesion-entrega-mano', m); return { ok: true }; }
      var x = this._pendiente(clave); if (!x.p) return { ok: false, title: 'No encontré el pendiente ' + clave };
      x.p.entrega = fecha; guardarK('nc-edicion-manual', x.l);
      return { ok: true, pendiente: x.p };
    },
    quitarPendiente: function (id) { guardarK('nc-edicion-manual', this.pendientesManuales().filter(function (z) { return z.id !== id; })); return { ok: true }; },
    // fecha de entrega de una sesión: la que puso Nelson; si no, la de su reserva; si no, '' (flexible)
    entregaSesion: function (id) {
      var m = leerK('nc-sesion-entrega-mano', {})[id]; if (m) return { fecha: m === 'flexible' ? '' : m, de: 'tú' };
      var a = leerK('nc-sesion-entrega', {})[id]; return a && a.fecha ? { fecha: a.fecha, de: a.motivo || 'reserva' } : { fecha: '', de: '' };
    },
    // sesiones que ya eligieron, con su estado de edición (entregado = ya tiene finales, o Nelson lo marcó)
    trabajosSesion: function () {
      var yo = this, est = leerK('nc-sesion-edicion', {});
      return sesionesVivas().filter(function (S) { return S && !S.borrado; }).map(function (S) {
        var L = yo.selSesion(S.id); if (!L.enviada) return null;
        var n = (L.fotos || []).length, fin = !!(S.finales && S.finales.length), e = yo.entregaSesion(S.id), x = yo.extrasSesion(S, n), c = yo.cobroExtras(S.id);
        return { id: S.id, cliente: S.cliente, sesion: S.sesion, fecha: S.fecha, tel: S.tel || '', enviada: L.enviada, fotos: L.fotos || [],
          notas: L.notas || {}, incluidas: x.fotos.incluidas, ilimitada: x.fotos.ilimitada, extra: x.n, extraMonto: x.monto, extraPago: c.espera && yo.partesCobro(c.espera).extras ? 'esperando' : x.n ? 'pagado' : '',
          impresas: L.impresas || [], espera: c.espera ? { monto: c.espera.monto, partes: yo.partesCobro(c.espera) } : null, debe: x.fotos.debe, paquetePagado: x.fotos.pagado,
          estado: fin ? 'entregado' : (est[S.id] || 'pagado'), entrega: e.fecha, entregaDe: e.de };
      }).filter(Boolean);
    },
    // orden de la cola de sesiones: primero la fecha de entrega más cercana; las flexibles (sin fecha) al final, por orden de llegada
    _ordenSesiones: function (a, b) {
      if ((a.entrega || '') !== (b.entrega || '')) { if (!a.entrega) return 1; if (!b.entrega) return -1; return a.entrega < b.entrega ? -1 : 1; }
      return String(a.desde).localeCompare(String(b.desde));
    },
    // lo que falta editar, en sus DOS colas (para Necty y la mañana; el panel pinta cada cola con más detalle)
    porEditar: function () {
      var yo = this, ses = [], evs = [], ev = {};
      this.trabajosSesion().forEach(function (x) { if (x.estado !== 'entregado') ses.push({ clave: 'S:' + x.id, cola: 'sesiones', tipo: 'sesion', estado: x.estado, nombre: x.cliente, que: x.sesion, desde: x.enviada, entrega: x.entrega, fotos: x.fotos.length, extra: x.extra, extraMonto: x.extraMonto, extraPago: x.extraPago }); });
      this.cola().forEach(function (p) {
        var g = ev[p.evento] = ev[p.evento] || { clave: 'V:' + p.evento, cola: 'eventos', tipo: yo.tipoPedido(p), estado: 'pagado', nombre: p.eventoNombre, que: '', desde: p.pagado || p.creado, pedidos: 0, enEdicion: 0, fotos: 0, vaPor: yo.vaPor(p.evento) };
        g.pedidos++; g.fotos += (p.fotos || []).length; if (p.estado === 'edicion') { g.enEdicion++; g.estado = 'edicion'; }
        if (String(p.pagado || p.creado) < String(g.desde)) g.desde = p.pagado || p.creado;
      });
      Object.keys(ev).forEach(function (k) { var g = ev[k]; g.que = g.pedidos + (g.pedidos === 1 ? ' pedido' : ' pedidos') + ' en la fila · NC va por el ' + g.vaPor; evs.push(g); });
      this.pendientesManuales().forEach(function (p) {
        if (p.estado === 'entregado') return;
        var x = { clave: p.id, cola: p.tipo === 'sesion' ? 'sesiones' : 'eventos', tipo: p.tipo, estado: p.estado, nombre: p.nombre, que: p.nota, desde: p.creado, entrega: p.entrega || '', aMano: true };
        (x.cola === 'sesiones' ? ses : evs).push(x);
      });
      return ses.sort(this._ordenSesiones).concat(evs.sort(function (a, b) { return String(a.desde).localeCompare(String(b.desde)); }));
    },
    revisarPlazosSesiones: function () {
      var yo = this, t = ahora().getTime(), m = leerK('nc-sesion-recordatorios', {});
      sesionesVivas().forEach(function (S) {
        if (!S.pruebas || !S.tel || yo.selSesion(S.id).enviada) return;
        var fin = yo.plazoSesion(S).getTime(), r = m[S.id] = m[S.id] || {};
        if (t >= fin && !r.vencio) { r.vencio = iso(); yo._aviso({ tipo: 'sesion', sesion: S.id, tel: S.tel, texto: '⌛ ' + S.cliente + ' no eligió sus fotos de prueba (' + S.sesion + '). Dale más tiempo desde el panel → Sesiones.' }); }
        else if (t >= fin - DIA && !r.ultimo) { r.ultimo = iso(); yo._mensajeCliente({ tel: S.tel, nombre: S.cliente, ticket: S.id }, 'Hola ' + primero(S.cliente) + ' 💛 hoy es el último día para elegir tus fotos de prueba. Entra a tu Zona VIP y toca «Enviar a Nelson».'); }
        else if (t >= fin - 2 * DIA && !r.dia2) { r.dia2 = iso(); yo._mensajeCliente({ tel: S.tel, nombre: S.cliente, ticket: S.id }, 'Hola ' + primero(S.cliente) + ' 📸 ¿ya viste tus fotos de prueba? Te queda hasta mañana para elegirlas en tu Zona VIP.'); }
      });
      guardarK('nc-sesion-recordatorios', m);
    },

    // ================================================================ funciones PÚBLICAS (las únicas que la página pública puede pedirle al servidor)
    // El servidor recalcula todo (precio, gratis, corredor): lo que mande el teléfono no se cree a ciegas.
    eventos: function () { var m = quitadasK(); return (raiz.NC_EVENTOS || leerK('nc-eventos', [])).map(function (E) { return eventoSinQuitadas(E, m); }); },
    eventoCrudo: function (id) { return this.eventos().filter(function (e) { return e.id === id; })[0] || null; },
    evento: function (id) { return this.conUniones(this.eventoCrudo(id)); },   // 12-12-2026: con las uniones del directorio
    // 21-12-2026 (Nelson): regla «Fotos incluidas» (N por persona): además de pedir sus N editadas con ❤, bajan hasta N fotos
    // SIN editar al momento. Se cuentan por celular en el servidor (en álbumes juntos, una sola cuenta). Volver a bajar una que
    // ya bajó no cuenta otra vez. nombres vacío = solo pregunta cuántas lleva.
    bajarIncluidasPublico: function (eventoId, tel, nombres) {
      var P = this.precios(eventoId), pt = P.patrocinio || {}, N = Number(pt.gratis) || 0, t = soloDigitos(tel).slice(-8);
      if (!this.liberado(eventoId) || pt.modo !== 'paquete' || pt.descarga || N < 1) return { ok: false, title: 'Esta galería no tiene descargas incluidas' };
      if (t.length < 7) return { ok: false, title: 'Revisa tu número de celular' };
      var E = this.evento(eventoId); if (!E) return { ok: false, title: 'No encontré el álbum' };
      var hay = {}; (E.fotos || []).forEach(function (f) { hay[f.nombre] = 1; });
      var m = leerK('nc-galeria-descargas', {}) || {}, k = this._cabeza(eventoId), porTel = m[k] || {}, ya = porTel[t] || [];
      var pide = (Array.isArray(nombres) ? nombres : []).map(String).filter(function (n, i, a) { return hay[n] && a.indexOf(n) === i; });
      var nuevas = pide.filter(function (n) { return ya.indexOf(n) < 0; }), cupo = Math.max(0, N - ya.length), entran = nuevas.slice(0, cupo);
      if (entran.length) { porTel[t] = ya.concat(entran); m[k] = porTel; guardarK('nc-galeria-descargas', m); ya = porTel[t]; }
      return { ok: true, permitidas: pide.filter(function (n) { return ya.indexOf(n) >= 0; }), usadas: ya.length, limite: N, faltaron: nuevas.length - entran.length };
    },
    impresasUsadas: function (eventoId, tel) {
      var r = {}, t = soloDigitos(tel), G = this._grupoIds(eventoId);   // 20-12-2026: entre los álbumes juntos
      leer().forEach(function (q) { if (G.indexOf(q.evento) < 0 || q.tel !== t || q.borrado || q.estado === 'vencido' || q.tipo) return; (q.impresas || []).forEach(function (i) { r[i.producto] = (r[i.producto] || 0) + i.cant; }); });
      return r;
    },
    pedidoCarrera: function (eventoId, d) {
      var yo = this, UNO = this.unPedido(eventoId), E = this.evento(UNO ? this._cabeza(eventoId) : eventoId); if (!E) return { ok: false, title: 'No encontramos ese álbum' };
      var porNombre = {}, deAlbum = {}; E.fotos.forEach(function (f) { porNombre[f.nombre] = f; deAlbum[f.nombre] = E.id; });
      // 30-12-2026: un solo pedido con las fotos de todas las pestañas (solo las galerías de UN_PEDIDO)
      if (UNO) this._grupoIds(eventoId).forEach(function (k) {
        if (k === E.id || leerK('nc-galeria-eventos-ocultos', []).indexOf(k) >= 0 || yo.esPorPublicar('evento', k)) return;
        var X = yo.evento(k); if (X) X.fotos.forEach(function (f) { if (!porNombre[f.nombre]) { porNombre[f.nombre] = f; deAlbum[f.nombre] = k; } });
      });
      var fotos = (d.fotos || []).filter(function (n, i, a) { return porNombre[n] && a.indexOf(n) === i; });
      if (!fotos.length) return { ok: false, title: 'Elige al menos una foto' };
      var tel = soloDigitos(d.tel); if (tel.length < 7 || !String(d.nombre || '').trim()) return { ok: false, title: 'Faltan tu nombre o tu celular' };
      var gratis = fotos.filter(function (n) { return yo.esGrupal(deAlbum[n], n, !!porNombre[n].grupal); }), pag = fotos.filter(function (n) { return gratis.indexOf(n) < 0; });
      var lib = this.liberado(E.id), P = this.precios(E.id), yaUso = lib ? this.gratisUsadas(E.id, tel) : 0;
      var cap = lib ? null : (d.captura || null);
      // 21-12-2026 (Nelson): regla «Descarga gratis · ya editadas»: las fotos se bajan gratis y ya editadas; el pedido es SOLO
      // de impresas (las incluidas en su paquete + las que pague). Sin código, sin regalo y sin fila de edición.
      var EDI = !!(lib && P.patrocinio.descarga && P.patrocinio.editadas);
      if (EDI) { d.codigo = ''; d.regalo = false; if (!this.limpiarImpresas(d.impresas, null, null, fotos).length) return { ok: false, title: 'Elige al menos una foto para imprimir' }; }
      // regalo de bienvenida de la Zona VIP: las primeras 3 fotos pagables salen gratis (no aplica con patrocinio).
      // Solo en carreras DESPUÉS del día en que creó su usuario: no en la carrera de la que pidió fotos al crearlo.
      // código de cortesía (Nelson, 23-11-2026): con un código «Fotos gratis» activo, TODAS las fotos salen gratis.
      // Igual entran a la fila de edición y se descargan editadas (nada sin editar se descarga). No gasta el regalo VIP.
      var cort = null;
      if (String(d.codigo || '').trim()) { cort = this.codigoFotos(d.codigo); if (!cort.ok) return { ok: false, title: cort.title }; cap = null; }
      var regalo = [];
      if (d.regalo && !cort && !lib && pag.length && vip()) { var est = ''; try { est = vip().regalo(tel, E.fecha); } catch (e) {} if (est === 'disponible') regalo = pag.slice(0, this.REGALO.fotos); }
      var monto = cort ? 0 : this.calcular(E.id, pag.length - regalo.length, !!cap, !!lib, yaUso);
      // a qué corredor pertenece: el dorsal que escribió, o la cara que más sale en sus fotos
      var c = null, dor = String(d.dorsal || '').replace(/\D/g, '');
      if (dor) c = E.corredores.filter(function (x) { return x.dorsal && +x.dorsal === +dor; })[0] || null;
      if (!c) { var cu = {}; pag.forEach(function (n) { if (deAlbum[n] === E.id) (porNombre[n].corredores || []).forEach(function (x) { cu[x] = (cu[x] || 0) + 1; }); }); var m = Object.keys(cu).sort(function (a, b) { return cu[b] - cu[a]; })[0]; c = E.corredores.filter(function (x) { return x.id === m; })[0] || null; }
      // el regalo se marca usado ANTES de crear el pedido (si el pedido entra gratis, el aviso ya sale con él)
      var ticketNuevo = 'C-' + String(leer().length + 1).padStart(4, '0');
      if (regalo.length) { var okR = false; try { okR = vip().usarRegalo(tel, ticketNuevo); } catch (e) {} if (!okR) { regalo = []; monto = this.calcular(E.id, pag.length, !!cap, !!lib, yaUso); } }
      // el uso del código se cuenta al pedir (el aviso a Nelson sale al crearlo, porque entra gratis a la fila)
      if (cort) this.usarCodigoFotos(cort.codigo);
      // 20-12-2026 (Nelson): impresas al pedir. Las incluidas son por persona en ese álbum (las ya usadas en otro pedido no se repiten).
      var imp = this.limpiarImpresas(d.impresas, null, null, fotos), incE = P.impresas || {}, usadas = this.impresasUsadas(E.id, tel), incQ = {};
      // 21-12-2026: las que ya compró aparte (lista de Nelson) se suman a las incluidas de esta persona
      var pre = this.prepagadaDe(E.id, tel, d.nombre);
      if (pre) { incE = Object.assign({}, incE); Object.keys(pre.impresas).forEach(function (k) { incE[k] = (incE[k] || 0) + pre.impresas[k]; }); }
      Object.keys(incE).forEach(function (k) { incQ[k] = Math.max(0, incE[k] - (usadas[k] || 0)); });
      var impCobrar = this.impresasACobrar(imp, incQ, {}), montoImp = this.montoImpresas(impCobrar), impInc = {};
      imp.forEach(function (i) { var k = Math.min(i.cant, incQ[i.producto] || 0); if (k) impInc[i.producto] = k; });
      if (EDI) monto = 0;
      var montoFotos = monto; monto = Math.round((monto + montoImp) * 100) / 100;
      var porAlbum = null; if (UNO) { porAlbum = {}; fotos.forEach(function (n) { (porAlbum[deAlbum[n]] = porAlbum[deAlbum[n]] || []).push(n); }); }
      var p = this.crear({ evento: E.id, eventoNombre: UNO ? E.nombre.replace(/^pre.?graduaci[oó]n/i, 'Graduación') : E.nombre, porAlbum: porAlbum || undefined, evTipo: E.tipo || 'carrera', nombre: String(d.nombre).trim().slice(0, 80), tel: tel, correo: String(d.correo || '').trim().slice(0, 120),
        dorsal: dor || (c && c.dorsal) || '', fotos: fotos, gratis: gratis, regaloFotos: regalo, monto: monto, captura: cap, capturaArchivo: d.capturaArchivo || null,
        finisher: fotos.indexOf(d.finisher) >= 0 ? d.finisher : null, patrocinio: lib && !cort ? (lib.patrocinador || 'sí') : null, cortesia: cort ? cort.codigo : null,
        gratisPatrocinio: lib && !cort ? Math.min(pag.length, Math.max(0, P.patrocinio.gratis - yaUso)) : 0, yaUsoGratis: cort ? 0 : yaUso, corredor: c ? c.id : null, cara: c ? c.cara : null,
        impresas: imp.length ? imp : undefined, impresasIncluidas: Object.keys(impInc).length ? impInc : undefined, partes: montoImp ? { extras: montoFotos, impresas: montoImp } : undefined,
        soloImpresas: EDI || undefined, prepagada: pre && imp.length ? pre.por : undefined, prepagadaNombre: pre && imp.length ? pre.nombre : undefined });
      return { ok: true, pedido: p, vaPor: this.vaPor(E.id) };
    },
    // el álbum para la página pública: las copias LIMPIAS (sin logo) solo salen si Nelson lo liberó por patrocinio
    // 24-11-2026 (Nelson): lo que llega de las carpetas «NC Publicar» queda POR PUBLICAR hasta que él lo revisa
    // y toca «Publicar» en su panel. Un álbum por publicar no sale en News ni se abre por su link.
    porPublicar: function () { return leerK('nc-por-publicar', []); },
    esPorPublicar: function (tipo, id) { return this.porPublicar().some(function (x) { return x.tipo === tipo && x.id === id; }); },
    eventoPublico: function (id) {
      var E = this.evento(id); if (!E || leerK('nc-galeria-eventos-ocultos', []).indexOf(id) >= 0 || this.esPorPublicar('evento', id)) return null;
      var P = this.precios(id), pt = P.patrocinio || {}, x = {};
      // las copias sin logo, solo si la galería va «sin logo»… o si la regla es «Descarga gratis» (24-12-2026, Nelson: que bajen el ORIGINAL)
      var lib = P.vista.modo === 'limpio' || !!(this.liberado(id) && pt.modo === 'paquete' && pt.descarga);
      Object.keys(E).forEach(function (k) { if (k !== 'limpiasClave' && k !== 'revision') x[k] = E[k]; });
      if (lib) x.limpiasClave = E.limpiasClave;
      x.fotos = E.fotos.map(function (f) { var g = {}; Object.keys(f).forEach(function (k) { if (k !== 'limpia' || lib) g[k] = f[k]; }); return g; });
      return x;
    },
    // 12-12-2026 (Nelson): álbum PRIVADO = no sale en Eventos (News); solo entra quien tenga su link.
    privado: function (eventoId) { return leerK('nc-galeria-privados', []).indexOf(eventoId) >= 0; },
    marcarPrivado: function (eventoId, valor) {
      var l = leerK('nc-galeria-privados', []).filter(function (x) { return x !== eventoId; });
      if (valor) l.push(eventoId);
      guardarK('nc-galeria-privados', l); return { ok: true, privado: !!valor };
    },
    // tarjetas de News: sin la lista de fotos (pesa) y sin los álbumes borrados
    listaEventos: function () {
      var yo = this, oc = leerK('nc-galeria-eventos-ocultos', []);
      return this.eventos().filter(function (e) { return oc.indexOf(e.id) < 0 && !yo.esPorPublicar('evento', e.id) && !yo.privado(e.id); }).map(function (e) {
        return { id: e.id, tipo: e.tipo, nombre: e.nombre, fecha: e.fecha, lugar: e.lugar, portada: e.portada, nfotos: (e.fotos || []).length, liberado: yo.liberado(e.id) };
      });
    },
    // lo que la página pública de un álbum necesita (sin datos de nadie)
    publico: function (eventoId) {
      var yo = this, pv = this.preventas().filter(function (x) { return !eventoId || x.evento === eventoId || !x.evento; }).map(function (x) { return { id: x.id, nombre: x.nombre, fecha: x.fecha, lugar: x.lugar, hasta: x.hasta, paquetes: x.paquetes, abierta: yo.preventaAbierta(x), evento: x.evento }; });
      var m = {}; if (eventoId) { m[eventoId] = this.marcasGrupales()[eventoId] || {}; }
      var vp = {}; this.eventos().forEach(function (e) { vp[e.id] = yo.vaPor(e.id); });
      return { ok: true, precios: eventoId ? this.precios(eventoId) : null, liberado: eventoId ? this.liberado(eventoId) : null, albumes: eventoId ? this.albumes(eventoId) : [],
        grupales: m, vaPor: vp, preventas: pv, ocultos: leerK('nc-galeria-eventos-ocultos', []), patrocinadores: eventoId ? this.patrocinadores(eventoId) : [] };
    },
    // ================================================================ código de cortesía «Fotos gratis»
    // En la página real los códigos viven en la hoja «Códigos» del panel (tipo F; se crean, activan y desactivan en
    // agendar.html → Códigos de descuento). En el prototipo se guardan en este navegador: nc-codigos-fotos.
    codigoFotos: function (code) {
      if (raiz.NC_CODIGOS_FOTOS) { try { return raiz.NC_CODIGOS_FOTOS.ver(code); } catch (e) { return { ok: false, title: 'No pudimos revisar el código. Inténtalo otra vez.' }; } }
      var k = String(code || '').toUpperCase().replace(/\s+/g, '');
      if (!k) return { ok: false, title: 'Escribe tu código.' };
      var o = leerK('nc-codigos-fotos', []).filter(function (x) { return x.codigo === k; })[0];
      return o && o.activo ? { ok: true, codigo: o.codigo } : { ok: false, title: 'Ese código no es válido o ya no está activo.' };
    },
    usarCodigoFotos: function (code) {
      if (raiz.NC_CODIGOS_FOTOS) { try { raiz.NC_CODIGOS_FOTOS.usar(code); } catch (e) {} return; }
      var l = leerK('nc-codigos-fotos', []); l.forEach(function (x) { if (x.codigo === code) x.usos = (x.usos || 0) + 1; }); guardarK('nc-codigos-fotos', l);
    },
    // prototipo: lo que en la página real hace el panel (crear / activar / desactivar)
    guardarCodigoFotos: function (code, activo) {
      var k = String(code || '').toUpperCase().replace(/\s+/g, ''), l = leerK('nc-codigos-fotos', []), o = l.filter(function (x) { return x.codigo === k; })[0];
      if (!/^[A-Z0-9ÁÉÍÓÚÑ_-]{3,20}$/.test(k)) return { ok: false, title: 'El código debe tener de 3 a 20 letras o números, sin espacios.' };
      if (o) o.activo = !!activo; else l.push({ codigo: k, activo: activo !== false, usos: 0, creado: iso() });
      guardarK('nc-codigos-fotos', l); return { ok: true, list: l };
    },
    // la página pública solo pregunta si el código sirve (no cuenta el uso: eso pasa al pedir)
    codigoFotosPublico: function (code) { var v = this.codigoFotos(code); return v.ok ? { ok: true, codigo: v.codigo } : { ok: false, title: v.title }; },

    // ¿ese celular puede usar su regalo de bienvenida en ESTA carrera? (solo dice sí o no; nada más de la persona)
    regaloPublico: function (tel, eventoId) {
      var t = soloDigitos(tel), est = '', E = eventoId ? this.evento(eventoId) : null;
      if (t.length >= 7 && vip()) try { est = vip().regalo(t, E ? E.fecha : ''); } catch (e) {}
      return { regalo: est === 'disponible', fotos: this.REGALO.fotos };
    },
    // «Ya pagué: revisar» en el álbum: solo ESE pedido, y solo si el celular coincide
    estadoPedido: function (ticket, tel) {
      var p = this.pedido(ticket); if (!p || p.tel !== soloDigitos(tel)) return null;
      return { pedido: p, vaPor: this.vaPor(p.evento) };
    },
    // Mis fotos de carreras: solo los pedidos de ESE celular. En la página real se ve dentro de la Zona VIP (con contraseña).
    misPedidos: function (tel) {
      var t = soloDigitos(tel); if (t.length < 7) return { ok: false, title: 'Escribe tu número completo' };
      this.revisarVencimientos();
      var l = this.porTelefono(t), yo = this, vp = {}; l.forEach(function (p) { if (p.evento) vp[p.evento] = yo.vaPor(p.evento); });
      var R = this.reclamos().filter(function (r) { return l.some(function (p) { return p.ticket === r.ticket; }); });
      return { ok: true, pedidos: l, vaPor: vp, reclamos: R };
    },
    elegirPreventaPublico: function (ticket, tel, fotos, finisher) {
      var p = this.pedido(ticket); if (!p || p.tel !== soloDigitos(tel) || p.estado !== 'elegir') return { ok: false, title: 'No encontramos ese pedido' };
      var E = this.evento(p.evento), nombres = E ? E.fotos.map(function (f) { return f.nombre; }) : [];
      fotos = (fotos || []).filter(function (n, i, a) { return nombres.indexOf(n) >= 0 && a.indexOf(n) === i; });
      if (fotos.length !== p.porElegir) return { ok: false, title: 'Elige exactamente ' + p.porElegir + ' fotos' };
      this.elegirPreventa(ticket, fotos); if (finisher && fotos.indexOf(finisher) >= 0) this.actualizar(ticket, { finisher: finisher });
      return { ok: true, pedido: this.pedido(ticket), vaPor: this.vaPor(p.evento) };
    },
    reclamarPublico: function (ticket, tel, foto) {
      var p = this.pedido(ticket); if (!p || p.tel !== soloDigitos(tel) || p.tipo !== 'preventa') return { ok: false, title: 'No encontramos ese pedido' };
      this.reclamar(ticket, foto); return { ok: true };
    },
    pedirImpresionPublico: function (d) {
      var de = d.de ? this.pedido(d.de) : null, tel = soloDigitos(d.tel);
      if (d.de && (!de || de.tel !== tel || de.estado !== 'entregado')) return { ok: false, title: 'Las impresiones se piden cuando ya tienes tus fotos editadas' };
      var items = (d.items || []).filter(function (it) { return it && it.producto && it.cant > 0; }).map(function (it) { return { foto: String(it.foto), producto: String(it.producto), cant: Math.min(50, Math.round(+it.cant)) }; });
      var yo = this; if (!items.length || items.some(function (it) { return !yo.CATALOGO.some(function (c) { return c.id === it.producto; }); })) return { ok: false, title: 'Elige al menos un producto' };
      return { ok: true, pedido: this.pedirImpresion({ de: d.de || '', sesion: d.sesion || '', evento: de ? de.evento : '', eventoNombre: de ? de.eventoNombre : String(d.eventoNombre || ''), nombre: de ? de.nombre : String(d.nombre || ''), tel: tel, correo: de ? de.correo : '', items: items }) };
    },
    comprarPreventaPublico: function (pvId, idx, d) {
      var pv = this.preventa(pvId); if (!pv || !this.preventaAbierta(pv) || !pv.paquetes[idx]) return { ok: false, title: 'Esta preventa ya cerró' };
      if (soloDigitos(d.tel).length < 7 || !String(d.nombre || '').trim()) return { ok: false, title: 'Faltan tu nombre o tu celular' };
      return { ok: true, pedido: this.comprarPreventa(pvId, idx, { nombre: String(d.nombre).trim().slice(0, 80), tel: soloDigitos(d.tel), correo: String(d.correo || '').slice(0, 120), dorsal: String(d.dorsal || '').replace(/\D/g, '') }) };
    },
    // sesión: los ♡ de los demás se ven por NOMBRE, nunca su celular; solo la dueña puede enviar
    sesionPublica: function (id, tel) {   // lo que debe y sus cobros solo los ve la dueña
      var S = sesionesVivas().filter(function (x) { return x.id === id; })[0]; if (!S) return { ok: false, title: 'Galería no encontrada' };
      var t = soloDigitos(tel), duena = !!S.tel && t.slice(-8) === String(S.tel).slice(-8), L = this.listasSesion(id);
      var otros = duena ? Object.keys(L).filter(function (k) { return k.slice(-8) !== t.slice(-8) && L[k].fotos.length; }).map(function (k) { return { nombre: L[k].nombre || 'Alguien', fotos: L[k].fotos }; }) : [];
      var pub = {}; Object.keys(S).forEach(function (k) { if (k !== 'tel') pub[k] = S[k]; });
      this.porPublicar().forEach(function (x) { if (x.tipo === 'sesion' && x.id === id && x.clase) delete pub[x.clase]; });   // aún sin publicar
      // 06-12-2026: lo que cuesta cada cantidad de extras (precios[k] = total de k extras) y el cobro que espera Yappy
      var f = this.fotosSesion(S), precios = [0], porFoto = [0], c = duena ? this.cobroExtras(id) : null;
      if (f.incluidas && !f.ilimitada) for (var k = 1; k <= Math.max(0, (S.pruebas || []).length - f.incluidas); k++) { precios.push(this.precioExtras(f, k)); porFoto.push(this.precioFoto(f, f.incluidas + k)); }
      pub.incluidas = f.incluidas;
      return { ok: true, sesion: pub, duena: duena, mia: this.listaSesion(id, t), otros: otros, plazo: this.plazoSesion(S).toISOString(),
        // precio: el propio que puso Nelson (menor a $15 = descuento VIP; la galería le avisa a la dueña)
        cuenta: { incluidas: f.incluidas, ilimitada: f.ilimitada, texto: f.texto, vista: f.vista, precio: f.precio, precios: precios, porFoto: porFoto, pagado: c ? c.pagado : 0, debe: duena ? f.debe : 0, impresasPagadas: c ? c.impresas : {}, impresasIncluidas: f.impresas,
          cobro: c && c.espera ? { ticket: c.espera.ticket, monto: c.espera.monto, tel: S.tel, partes: this.partesCobro(c.espera) } : null, yappy: (typeof CFG !== 'undefined' && CFG.YAPPY) || '' } };
    },
    guardarMiLista: function (id, tel, nombre, fotos, notas) {
      var S = sesionesVivas().filter(function (x) { return x.id === id; })[0]; if (!S || soloDigitos(tel).length < 7) return { ok: false };
      var L = this.listaSesion(id, tel), validas = (S.pruebas || []).map(function (f) { return f.nombre; });
      L.nombre = String(nombre || L.nombre || '').slice(0, 60); L.fotos = (fotos || []).filter(function (n) { return validas.indexOf(n) >= 0; });
      L.notas = {}; Object.keys(notas || {}).forEach(function (k) { if (validas.indexOf(k) >= 0 && notas[k]) L.notas[k] = String(notas[k]).slice(0, 300); });
      this.guardarListaSesion(id, tel, L); return { ok: true };
    },
    enviarMiSeleccion: function (id, tel, impresas) {
      var S = sesionesVivas().filter(function (x) { return x.id === id; })[0];
      if (!S || !S.tel || soloDigitos(tel).slice(-8) !== String(S.tel).slice(-8)) return { ok: false, title: 'Solo la dueña de la sesión puede enviar la selección' };
      var L = this.enviarSelSesion(S, S.tel, impresas), c = this.cobroExtras(id);
      return { ok: true, lista: L, cobro: c.espera ? { ticket: c.espera.ticket, monto: c.espera.monto, tel: S.tel, partes: this.partesCobro(c.espera) } : null };
    },
    // 25-11-2026 (Nelson): la persona guardó TODAS sus fotos finales (sesión o carrera) → aviso a Nelson por Necty.
    // Es pública: solo vale con una sesión con finales o un pedido ya entregado, y avisa como mucho una vez cada 6 h por galería.
    avisarDescarga: function (tipo, ref, n) {
      var nombre, que, tel = '', total;
      if (tipo === 'sesion') {
        var S = sesionesVivas().filter(function (x) { return x.id === ref; })[0];
        if (!S || !(S.finales || []).length) return { ok: false };
        nombre = S.cliente || 'Una clienta'; total = S.finales.length; tel = S.tel || ''; que = 'fotos finales de ' + (S.sesion || 'su sesión');
      } else if (tipo === 'carrera') {
        var p = this.pedido(ref);
        if (!p || p.estado !== 'entregado') return { ok: false };
        nombre = p.nombre; total = (p.editadas || p.fotos || []).length; tel = p.tel; que = 'fotos de ' + p.eventoNombre + ' (' + p.ticket + ')';
      } else return { ok: false };
      var m = leerK('nc-descargas', {}), k = tipo + ':' + ref, antes = m[k], t = ahora().getTime();
      m[k] = { veces: ((antes && antes.veces) || 0) + 1, ultima: iso(), primera: (antes && antes.primera) || iso() }; guardarK('nc-descargas', m);
      if (antes && t - new Date(antes.ultima).getTime() < 6 * 3600 * 1000) return { ok: true, avisado: false };
      n = Math.max(1, Math.min(total || 1, Math.round(+n) || total || 1));
      this._aviso({ tipo: 'descarga', tel: tel, texto: '📥 ' + nombre + ' ya guardó ' + (n === 1 ? 'su foto' : 'sus ' + n + ' ' + que) + (antes ? ' (otra vez)' : '') + '.' });
      return { ok: true, avisado: true };
    },

    borrarTodo: function () { escribir([]); }
  };
})();
