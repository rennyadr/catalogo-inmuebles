/* =========================================================================
   Catálogo de inmuebles · lógica de la página
   Todo el contenido sale de inmuebles.js.
   Aquí no se guarda nada en el navegador: la lista vive solo mientras la
   página está abierta, y se vacía al recargar.
   ========================================================================= */

(function () {
  "use strict";

  var datos = window.CATALOGO || {};
  var marca = datos.marca || {};
  var ESTADOS = {
    disponible: { etiqueta: "Disponible", tono: "ok", bloquea: false },
    reservado: { etiqueta: "Reservado", tono: "aviso", bloquea: true },
    vendido: { etiqueta: "Vendido", tono: "cerrado", bloquea: true },
    alquilado: { etiqueta: "Alquilado", tono: "cerrado", bloquea: true },
    cerrado: { etiqueta: "No disponible", tono: "cerrado", bloquea: true }
  };

  /* Las fichas con oculto: true quedan en inmuebles.js pero no se publican:
     no salen en el catálogo, ni en los filtros, ni en el buscador. */
  var inmuebles = (Array.isArray(datos.inmuebles) ? datos.inmuebles : [])
    .filter(function (inm) { return !(inm && inm.oculto); })
    .map(preparar);

  var NOTA_LISTA = "La lista vive solo en esta visita: si recargas la página, se vacía.";
  var TEXTO_AGREGAR = '<span aria-hidden="true">+</span> Agregar a mi lista';
  var ORDEN_OPERACIONES = ["Venta", "Alquiler"];

  var estado = { operacion: "Todas", tipo: "Todos", rango: 0, lista: [] };
  var pila = 0;
  var tituloOriginal = document.title;

  /* ---------- utilidades ---------- */

  var ICONOS = {
    pin: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    cama: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-7h18v7M3 18v2M21 18v2M3 11V7h8v4"/><path d="M7 11V9h3v2"/></svg>',
    bano: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M7 12V6a2 2 0 0 1 4 0"/><path d="M6 19l-1 2M18 19l1 2"/></svg>',
    area: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>',
    cerrar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    flecha: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>',
    basura: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>',
    enlace: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/></svg>',
    ojo: '<svg viewBox="0 0 24 24" width="14" height="14" style="margin-right:4px;vertical-align:-2px" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .9.9-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.7-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.5-1 .1-.2 0-.3 0-.4l-.8-1.8c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9 1-.9 2.3s.9 2.6 1 2.8c.1.2 1.8 2.8 4.4 3.8 1.6.6 2.3.7 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.2-.2-.5-.4z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M16.6 2h-2.7v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.2a5.4 5.4 0 0 0-.8-.1 5.2 5.2 0 1 0 5.2 5.2V8.6a6.6 6.6 0 0 0 3.5 1V7a4.1 4.1 0 0 1-3.4-3.9V2z"/></svg>'
  };

  function esc(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* La descripción puede traer varios párrafos: cada salto de línea abre un
     párrafo nuevo, y las líneas que empiezan con guion se muestran como lista. */
  function descripcionHTML(texto) {
    var lineas = String(texto == null ? "" : texto).replace(/\r/g, "").split("\n");
    var html = "";
    var enLista = false;
    lineas.forEach(function (linea) {
      var t = linea.trim();
      if (!t) {
        if (enLista) { html += "</ul>"; enLista = false; }
        return;
      }
      if (t.charAt(0) === "-" || t.charAt(0) === "\u2022") {
        if (!enLista) { html += '<ul class="detalle__lista">'; enLista = true; }
        html += "<li>" + esc(t.replace(/^[-\u2022]\s*/, "")) + "</li>";
        return;
      }
      if (enLista) { html += "</ul>"; enLista = false; }
      html += "<p>" + esc(t) + "</p>";
    });
    if (enLista) html += "</ul>";
    return html;
  }

  function limpiar(texto) {
    return String(texto == null ? "" : texto)
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function formatear(numero) {
    var valor = Number(numero) || 0;
    return (marca.simboloMoneda || "$") + valor.toLocaleString("es-VE");
  }

  function claveOperacion(valor) {
    var v = limpiar(valor);
    if (v.indexOf("alquil") !== -1 || v.indexOf("renta") !== -1) return "Alquiler";
    return "Venta";
  }

  function claveEstado(valor) {
    var v = limpiar(valor);
    if (!v) return "disponible";
    if (v.indexOf("reserv") !== -1) return "reservado";
    if (v.indexOf("alquilad") !== -1 || v.indexOf("rentad") !== -1) return "alquilado";
    if (v.indexOf("vendid") !== -1) return "vendido";
    if (v.indexOf("no disponible") !== -1 || v.indexOf("retirad") !== -1) return "cerrado";
    return "disponible";
  }

  function preparar(inm) {
    var copia = {};
    Object.keys(inm).forEach(function (k) { copia[k] = inm[k]; });
    copia.id = String(copia.id || copia.codigo || "").trim();
    copia.codigo = String(copia.codigo || copia.id || "").trim();
    copia.titulo = String(copia.titulo || "Inmueble sin título");
    copia.tipo = String(copia.tipo || "Inmueble");
    copia.operacionClave = claveOperacion(copia.operacion);
    copia.estadoClave = claveEstado(copia.estado);
    copia.precio = Number(copia.precio) || 0;
    copia.fotos = Array.isArray(copia.fotos) ? copia.fotos.filter(Boolean) : [];
    copia.disponible = !ESTADOS[copia.estadoClave].bloquea;
    return copia;
  }

  function buscar(clave) {
    var buscado = limpiar(clave);
    if (!buscado) return null;
    var i;
    for (i = 0; i < inmuebles.length; i++) if (limpiar(inmuebles[i].id) === buscado) return inmuebles[i];
    for (i = 0; i < inmuebles.length; i++) if (limpiar(inmuebles[i].codigo) === buscado) return inmuebles[i];
    return null;
  }

  function foto(url, ancho) {
    if (!url) return "";
    try {
      var u = new URL(url, window.location.href);
      if (u.hostname === "images.unsplash.com") {
        u.searchParams.set("w", String(ancho));
        return u.toString();
      }
    } catch (e) { /* ruta relativa: se usa tal cual */ }
    return url;
  }

  /* ---------- fotos: carga diferida ---------- */

  /* Las fotos no se piden al abrir la página: se piden cuando la tarjeta se
     acerca a la pantalla (500 px antes) o cuando se abre la ficha. Mientras
     tanto se ve un fondo con brillo en el mismo espacio, así no salta el
     diseño. El espacio ya está reservado por el CSS (aspect-ratio) y por los
     atributos width/height. */

  var MARGEN_FOTOS = "500px 0px";
  var observadorFotos = null;

  function observadorDeFotos() {
    if (observadorFotos) return observadorFotos;
    if (typeof window.IntersectionObserver !== "function") return null;
    observadorFotos = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        observadorFotos.unobserve(entrada.target);
        cargarFoto(entrada.target);
      });
    }, { rootMargin: MARGEN_FOTOS, threshold: 0 });
    return observadorFotos;
  }

  function cargarFoto(img) {
    var fuente = img.getAttribute("data-src");
    if (!fuente) return;
    img.removeAttribute("data-src");
    img.src = fuente;
  }

  function prepararFotos(raiz) {
    if (!raiz) return;
    Array.prototype.forEach.call(raiz.querySelectorAll("img.foto-diferida"), function (img) {
      if (img.hasAttribute("data-preparada")) return;
      img.setAttribute("data-preparada", "1");
      if (img.complete && img.naturalWidth > 0) img.classList.add("foto--cargada");
      img.addEventListener("load", function () { img.classList.add("foto--cargada"); });
      img.addEventListener("error", function () { img.classList.add("foto--error"); });
      if (!img.getAttribute("data-src")) return;
      var observador = observadorDeFotos();
      if (observador) observador.observe(img);
      else cargarFoto(img);
    });
  }

  function olvidarFotos(raiz) {
    if (!raiz || !observadorFotos) return;
    Array.prototype.forEach.call(raiz.querySelectorAll("img[data-src]"), function (img) {
      observadorFotos.unobserve(img);
    });
  }

  /* Arma una <img> sin dirección todavía: la foto se pide después. */
  function fotoDiferida(url, ancho, opciones) {
    var src = foto(url, ancho);
    if (!src) return "";
    var o = opciones || {};
    var attrs = ' class="foto-diferida' + (o.clase ? " " + o.clase : "") + '"';
    attrs += ' data-src="' + esc(src) + '"';
    attrs += ' alt="' + esc(o.alt || "") + '"';
    if (o.ancho && o.alto) attrs += ' width="' + esc(o.ancho) + '" height="' + esc(o.alto) + '"';
    return "<img" + attrs + ' loading="lazy" decoding="async">';
  }

  function primerNombre() {
    return String(marca.nombre || "").trim().split(/\s+/)[0] || "";
  }

  function textoPrecio(inm) {
    return formatear(inm.precio) + (inm.operacionClave === "Alquiler" ? " al mes" : "");
  }

  function zonaTexto(inm) {
    return [inm.zona, inm.ciudad].filter(Boolean).join(", ");
  }

  function enlaceInmueble(inm) {
    return "#/i/" + encodeURIComponent(inm.codigo || inm.id);
  }

  function urlAbsoluta(ruta) {
    return window.location.origin + window.location.pathname + ruta;
  }

  function inmuebleDelHash() {
    var encontrado = /^#\/i\/(.+)$/.exec(window.location.hash || "");
    if (!encontrado) return null;
    var clave = encontrado[1];
    try { clave = decodeURIComponent(clave); } catch (e) { /* se usa tal cual */ }
    return buscar(clave);
  }

  function enlaceWhatsApp(texto) {
    var numero = String(marca.whatsapp || "").replace(/\D/g, "");
    return "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto);
  }

  /* ---------- mensajes de WhatsApp ---------- */

  function mensajeInmueble(inm) {
    return [
      "Hola " + primerNombre() + ", me interesa este inmueble de tu catálogo:",
      "",
      "Código: " + inm.codigo,
      inm.titulo,
      "Zona: " + zonaTexto(inm),
      "Precio: " + textoPrecio(inm) + " (" + inm.operacionClave.toLowerCase() + ")",
      "Enlace: " + urlAbsoluta(enlaceInmueble(inm)),
      "",
      "¿Sigue disponible para una visita?"
    ].join("\n");
  }

  function mensajeLista() {
    var items = estado.lista.map(buscar).filter(Boolean);
    var lineas = items.map(function (inm, i) {
      return (i + 1) + ". " + inm.codigo + " · " + inm.titulo + " (" + zonaTexto(inm) + "): " + textoPrecio(inm) +
        "\nEnlace: " + urlAbsoluta(enlaceInmueble(inm));
    });
    var totales = {};
    items.forEach(function (inm) {
      totales[inm.operacionClave] = (totales[inm.operacionClave] || 0) + inm.precio;
    });
    var resumenTotales = Object.keys(totales).map(function (op) {
      return "Total en " + op.toLowerCase() + ": " + formatear(totales[op]) + (op === "Alquiler" ? " al mes" : "");
    });

    var cuerpo = ["Hola " + primerNombre() + ", me interesan estos inmuebles de tu catálogo:", "", lineas.join("\n")];
    if (resumenTotales.length) cuerpo.push("", resumenTotales.join("\n"));
    cuerpo.push("", "¿Podemos coordinar una visita?");
    return cuerpo.join("\n");
  }

  /* ---------- cabecera y portada ---------- */

  function pintarMarca() {
    var poner = function (id, valor) {
      var nodo = document.getElementById(id);
      if (nodo && valor) nodo.textContent = valor;
    };
    poner("marca-nombre", marca.nombre);
    poner("marca-rol", marca.rol);
    poner("marca-sello", marca.sello);
    poner("pie-nombre", marca.nombre);
    poner("pie-rol", [marca.rol, marca.telefono].filter(Boolean).join(" · "));
    poner("pie-nota", marca.pie);

    if (marca.portada) {
      var fotoPortada = document.getElementById("portada-foto");
      if (fotoPortada && marca.portada.foto) {
        fotoPortada.src = foto(marca.portada.foto, 1600);
        fotoPortada.alt = marca.portada.titulo || "";
      }
      poner("portada-etiqueta", marca.portada.etiqueta);
      poner("portada-titulo", marca.portada.titulo);
      poner("portada-bajada", marca.portada.bajada);
    }

    var enlacePie = document.getElementById("pie-wa");
    if (enlacePie) {
      enlacePie.href = enlaceWhatsApp("Hola " + primerNombre() + ", vi tu catálogo de inmuebles y quisiera más información.");
    }

    document.title = (marca.nombre || "Catálogo") + " · Inmuebles en venta y alquiler";
    tituloOriginal = document.title;
  }

  /* ---------- bloque de la asesora ---------- */

  /* Solo se acepta un enlace completo (https://...). Si el campo está vacío
     o no es un enlace, ese icono no aparece: no se arman direcciones a mano. */
  function enlaceSocial(valor) {
    var texto = String(valor == null ? "" : valor).trim();
    if (!/^https?:\/\//i.test(texto)) return "";
    return texto;
  }

  function botonesRedes() {
    var p = marca.presentacion || {};
    var redes = p.redes || {};
    var botones = [];
    var numero = String(redes.whatsapp || marca.whatsapp || "").replace(/\D/g, "");
    if (numero) {
      botones.push({
        clase: "whatsapp",
        etiqueta: "WhatsApp",
        url: "https://wa.me/" + numero + "?text=" +
          encodeURIComponent("Hola " + primerNombre() + ", vi tu catálogo de inmuebles y quisiera más información."),
        icono: ICONOS.wa
      });
    }
    var instagram = enlaceSocial(redes.instagram);
    if (instagram) botones.push({ clase: "instagram", etiqueta: "Instagram", url: instagram, icono: ICONOS.instagram });
    var tiktok = enlaceSocial(redes.tiktok);
    if (tiktok) botones.push({ clase: "tiktok", etiqueta: "TikTok", url: tiktok, icono: ICONOS.tiktok });
    return botones;
  }

  function htmlRedes(botones, compacto) {
    return botones.map(function (b) {
      return '<a class="asesora__red asesora__red--' + b.clase + (compacto ? " asesora__red--compacta" : "") + '" href="' + esc(b.url) + '" target="_blank" rel="noopener" aria-label="Abrir ' + esc(b.etiqueta) + '">' +
        b.icono + "<span>" + esc(b.etiqueta) + "</span></a>";
    }).join("");
  }

  function pintarPresentacion() {
    var caja = document.getElementById("asesora-caja");
    if (!caja) return;

    var p = marca.presentacion || {};
    var poner = function (id, valor) {
      var nodo = document.getElementById(id);
      if (nodo && valor) nodo.textContent = valor;
    };
    poner("asesora-sello", p.sello || marca.sello);
    poner("asesora-etiqueta", p.etiqueta);
    poner("asesora-nombre", p.nombre || marca.nombre);
    poner("asesora-cargo", p.cargo || marca.rol);
    var nombreRedes = p.nombre || marca.nombre || "Geraldine";
    Array.prototype.forEach.call(document.querySelectorAll("[data-redes-toggle]"), function (boton) {
      boton.setAttribute("aria-label", "Mostrar redes de " + nombreRedes);
    });

    var nota = document.getElementById("asesora-nota");
    if (nota) {
      nota.textContent = p.nota || "";
      nota.hidden = !p.nota;
    }

    var botones = botonesRedes();
    ["asesora-redes", "portada-redes", "redes-desplegable"].forEach(function (id) {
      var contenedor = document.getElementById(id);
      if (!contenedor) return;
      contenedor.innerHTML = htmlRedes(botones, id !== "asesora-redes");
      contenedor.hidden = id === "redes-desplegable" || botones.length === 0;
    });
  }

  /* ---------- filtros ---------- */

  function rangosDe(operacion) {
    var tabla = datos.rangosPrecio;
    var clave = operacion === "Todas" ? "todas" : limpiar(operacion);
    var lista = null;
    if (Array.isArray(tabla)) lista = tabla;
    else if (tabla) lista = tabla[clave] || tabla[limpiar(operacion)] || tabla.todas;
    if (!Array.isArray(lista) || !lista.length) {
      lista = [{ etiqueta: "Todos los precios", min: 0, max: null }];
    }
    return lista;
  }

  function operacionesDisponibles() {
    var vistas = [];
    inmuebles.forEach(function (inm) {
      if (vistas.indexOf(inm.operacionClave) === -1) vistas.push(inm.operacionClave);
    });
    return ORDEN_OPERACIONES.filter(function (op) { return vistas.indexOf(op) !== -1; });
  }

  function tiposDisponibles() {
    var vistos = [];
    inmuebles.forEach(function (inm) {
      if (estado.operacion !== "Todas" && inm.operacionClave !== estado.operacion) return;
      if (inm.tipo && vistos.indexOf(inm.tipo) === -1) vistos.push(inm.tipo);
    });
    return vistos;
  }

  function pintarFiltros() {
    var operaciones = operacionesDisponibles();
    var contenedorOperacion = document.getElementById("filtro-operacion");
    var opciones = ["Todas"].concat(operaciones);
    contenedorOperacion.innerHTML = opciones.map(function (op) {
      var etiqueta = op === "Todas" ? "Todas" : op;
      return '<button class="segmento__boton" type="button" data-operacion="' + esc(op) + '" aria-pressed="' +
        (estado.operacion === op ? "true" : "false") + '">' + esc(etiqueta) + "</button>";
    }).join("");

    var tipos = tiposDisponibles();
    if (estado.tipo !== "Todos" && tipos.indexOf(estado.tipo) === -1) estado.tipo = "Todos";
    var contenedorTipo = document.getElementById("filtro-tipo");
    contenedorTipo.innerHTML = ["Todos"].concat(tipos).map(function (tipo) {
      return '<button class="chip" type="button" data-tipo="' + esc(tipo) + '" aria-pressed="' +
        (estado.tipo === tipo ? "true" : "false") + '">' + esc(tipo) + "</button>";
    }).join("");

    var rangos = rangosDe(estado.operacion);
    if (estado.rango >= rangos.length) estado.rango = 0;
    var selector = document.getElementById("filtro-precio");
    selector.innerHTML = rangos.map(function (r, i) {
      return '<option value="' + i + '"' + (estado.rango === i ? " selected" : "") + ">" + esc(r.etiqueta) + "</option>";
    }).join("");
  }

  function filtrar() {
    var rangos = rangosDe(estado.operacion);
    var rango = rangos[estado.rango] || rangos[0] || { min: 0, max: null };
    return inmuebles.filter(function (inm) {
      if (estado.operacion !== "Todas" && inm.operacionClave !== estado.operacion) return false;
      if (estado.tipo !== "Todos" && inm.tipo !== estado.tipo) return false;
      if (rango.min != null && inm.precio < rango.min) return false;
      if (rango.max != null && inm.precio > rango.max) return false;
      return true;
    });
  }

  function ordenar(lista) {
    return lista.slice().sort(function (a, b) {
      if (a.disponible !== b.disponible) return a.disponible ? -1 : 1;
      if (!!b.destacado !== !!a.destacado) return b.destacado ? 1 : -1;
      return a.precio - b.precio;
    });
  }

  /* ---------- tarjetas ---------- */

  function botonRecorrido(inm) {
    if (!inm.recorrido) return "";
    return '<button type="button" class="boton boton-recorrido" data-recorrido="' + esc(inm.id) + '" aria-haspopup="dialog">' +
      '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 2 2.8 7v10L12 22l9.2-5V7L12 2Zm0 20V12L2.8 7M12 12l9.2-5"/></svg>Recorrido virtual</button>';
  }

  // El visor se carga bajo demanda. Al cerrarlo se libera también el contexto 3D.
  function abrirRecorrido(id) {
    var inm = inmuebles.find(function (item) { return item.id === id; });
    if (!inm || !inm.recorrido) return;
    var modal = document.createElement("dialog");
    if (typeof modal.showModal !== "function") {
      window.location.href = inm.recorrido;
      return;
    }
    var marco = document.createElement("iframe");
    var nombre = "Recorrido virtual de " + inm.titulo;
    modal.className = "recorrido";
    modal.setAttribute("aria-label", nombre);
    marco.title = nombre;
    marco.src = inm.recorrido;
    modal.appendChild(marco);
    document.body.appendChild(modal);
    function cerrar() { modal.close(); }
    window.addEventListener("popstate", cerrar);
    modal.addEventListener("close", function () {
      window.removeEventListener("popstate", cerrar);
      modal.remove();
    });
    modal.showModal();
  }

  function tarjeta(inm) {
    var e = ESTADOS[inm.estadoClave];
    var fotos = inm.fotos;
    var principal = fotos[0] || "";
    var url = enlaceInmueble(inm);
    var enLista = estado.lista.indexOf(inm.id) !== -1;

    var datos = [];
    if (inm.habitaciones) datos.push("<li>" + ICONOS.cama + " " + esc(inm.habitaciones) + " hab.</li>");
    if (inm.banos) datos.push("<li>" + ICONOS.bano + " " + esc(inm.banos) + " baños</li>");
    if (inm.metros) datos.push("<li>" + ICONOS.area + " " + esc(inm.metros) + " m²</li>");

    var acciones = '<div class="tarjeta__acciones">' +
      '<button class="boton-mini boton-mini--ver" type="button" data-abrir="' + esc(inm.id) + '" aria-label="Ver inmueble: ' + esc(inm.titulo) + '">' + ICONOS.ojo + ' Ver inmueble</button>' +
      (inm.disponible
        ? '<button class="boton-mini" type="button" data-lista="' + esc(inm.id) + '" aria-pressed="' + (enLista ? "true" : "false") + '" aria-label="' + (enLista ? "Quitar " + esc(inm.titulo) + " de mi lista" : "Agregar " + esc(inm.titulo) + " a mi lista") + '">' +
            (enLista ? "✓ En mi lista" : TEXTO_AGREGAR) + "</button>"
        : '<span class="tarjeta__no-disponible">No disponible</span>') +
      "</div>";

    return '<article class="tarjeta' + (inm.disponible ? "" : " tarjeta--" + inm.estadoClave) + '">' +
      '<a class="tarjeta__media" href="' + esc(url) + '" data-abrir="' + esc(inm.id) + '" aria-label="Ver la ficha de ' + esc(inm.titulo) + '">' +
        fotoDiferida(principal, 800, { clase: "tarjeta__foto", alt: inm.titulo, ancho: 800, alto: 600 }) +
        '<span class="sello sello--' + e.tono + '">' + esc(e.etiqueta) + "</span>" +
        (inm.destacado && inm.disponible ? '<span class="tarjeta__destacado">Destacado</span>' : "") +
        (fotos.length > 1 ? '<span class="tarjeta__fotos">' + fotos.length + " fotos</span>" : "") +
      "</a>" +
      '<div class="tarjeta__cuerpo">' +
        '<div class="tarjeta__meta">' +
          '<span class="tarjeta__operacion">' + esc(inm.operacionClave) + "</span>" +
          '<span class="tarjeta__codigo">' + esc(inm.codigo) + "</span>" +
        "</div>" +
        '<h3 class="tarjeta__titulo"><a href="' + esc(url) + '" data-abrir="' + esc(inm.id) + '">' + esc(inm.titulo) + "</a></h3>" +
        '<p class="tarjeta__zona">' + ICONOS.pin + "<span>" + esc(zonaTexto(inm)) + "</span></p>" +
        '<ul class="tarjeta__datos">' + datos.join("") + "</ul>" +
        '<div class="tarjeta__pie">' +
          '<p class="tarjeta__precio">' + esc(textoPrecio(inm)) + "</p>" +
          acciones + botonRecorrido(inm) +
        "</div>" +
      "</div>" +
    "</article>";
  }

  function pintarCatalogo() {
    var lista = ordenar(filtrar());
    var rejilla = document.getElementById("rejilla");
    var vacio = document.getElementById("vacio");
    var resumen = document.getElementById("resumen");

    olvidarFotos(rejilla);
    rejilla.innerHTML = lista.map(tarjeta).join("");
    prepararFotos(rejilla);
    vacio.hidden = lista.length > 0;
    rejilla.hidden = lista.length === 0;
    rejilla.classList.toggle("rejilla--una", lista.length === 1);

    var disponibles = lista.filter(function (inm) { return inm.disponible; }).length;
    var textoDisponibles = disponibles === 1 ? "1 disponible" : disponibles + " disponibles";

    if (!lista.length) {
      resumen.textContent = "No hay inmuebles con esos filtros.";
    } else if (lista.length === inmuebles.length) {
      resumen.textContent = (inmuebles.length === 1 ? "1 inmueble" : inmuebles.length + " inmuebles") + " · " + textoDisponibles;
    } else {
      resumen.textContent = lista.length + " de " + inmuebles.length + " inmuebles · " + textoDisponibles;
    }
  }

  /* ---------- ficha ---------- */

  var dialogoDetalle = document.getElementById("detalle");
  var inmuebleActual = null;
  var panelLista = document.getElementById("panel-lista");

  function filaDato(etiqueta, valor) {
    return "<li><span>" + esc(etiqueta) + "</span><strong>" + esc(valor) + "</strong></li>";
  }

  function textoNoDisponible(inm) {
    if (inm.estadoClave === "reservado") {
      return "Este inmueble está reservado. Escríbeme si quieres que te avise en caso de que se libere.";
    }
    return "Este inmueble ya no está disponible. Te muestro los que sí están en el catálogo.";
  }

  function abrirDetalle(id, empujar) {
    var inm = buscar(id);
    if (!inm) return;
    inmuebleActual = inm;
    if (panelLista.open) cerrarPanelLista();

    var e = ESTADOS[inm.estadoClave];
    var fotos = inm.fotos;
    var principal = fotos[0] || "";
    var enLista = estado.lista.indexOf(inm.id) !== -1;
    var url = urlAbsoluta(enlaceInmueble(inm));

    var datos = [];
    if (inm.habitaciones) datos.push(filaDato("Habitaciones", inm.habitaciones));
    if (inm.banos) datos.push(filaDato("Baños", inm.banos));
    if (inm.metros) datos.push(filaDato("Metros", inm.metros + " m²"));
    datos.push(filaDato("Operación", inm.operacionClave));
    datos.push(filaDato("Estado", e.etiqueta));

    var miniaturas = fotos.length > 1 ? '<div class="galeria__miniaturas">' + fotos.map(function (f, i) {
      return '<button class="galeria__miniatura" type="button" data-foto="' + esc(f) + '" aria-current="' + (i === 0 ? "true" : "false") + '" aria-label="Foto ' + (i + 1) + '">' +
        fotoDiferida(f, 200, { alt: "" }) + "</button>";
    }).join("") + "</div>" : "";

    var accionWa = inm.disponible
      ? '<a class="boton boton--wa boton--ancho" href="' + esc(enlaceWhatsApp(mensajeInmueble(inm))) + '" target="_blank" rel="noopener">' + ICONOS.wa + " Preguntar por WhatsApp</a>"
      : '<button class="boton boton--wa boton--ancho" type="button" disabled aria-disabled="true">No disponible</button>';

    var accionLista = inm.disponible
      ? '<button class="boton boton--linea boton--ancho" type="button" data-lista="' + esc(inm.id) + '" aria-pressed="' + (enLista ? "true" : "false") + '">' +
          (enLista ? "Quitar de mi lista" : TEXTO_AGREGAR) + "</button>"
      : '<button class="boton boton--linea boton--ancho" type="button" data-catalogo>Ver el catálogo completo</button>';

    dialogoDetalle.innerHTML =
      '<div class="detalle__caja">' +
        '<div class="detalle__barra">' +
          '<button class="detalle__regresar" type="button" data-ir-propiedades aria-label="Regresar al catálogo de inmuebles">' +
            ICONOS.flecha + "<span>Regresar</span>" +
          "</button>" +
          '<span class="sello sello--' + e.tono + '">' + esc(e.etiqueta) + "</span>" +
          '<button class="cerrar" type="button" data-cerrar aria-label="Cerrar la ficha">' + ICONOS.cerrar + "</button>" +
        "</div>" +
        '<div class="galeria">' +
          '<div class="galeria__marco">' +
            '<img class="galeria__principal foto-diferida" id="galeria-principal" src="' + esc(foto(principal, 1400)) + '" alt="' + esc(inm.titulo) + '" decoding="async" fetchpriority="high">' +
            botonRecorrido(inm) +
          "</div>" +
          miniaturas +
        "</div>" +
        '<div class="detalle__cuerpo">' +
          '<p class="detalle__meta">' +
            '<span class="detalle__codigo">' + esc(inm.codigo) + "</span>" +
            "<span>" + esc(inm.tipo) + "</span>" +
            "<span>" + esc(inm.operacionClave) + "</span>" +
          "</p>" +
          '<h2 class="detalle__titulo" id="detalle-titulo">' + esc(inm.titulo) + "</h2>" +
          '<p class="detalle__zona">' + ICONOS.pin + "<span>" + esc(zonaTexto(inm)) + "</span></p>" +
          '<p class="detalle__precio">' + esc(textoPrecio(inm)) + "<small>" +
            esc(inm.operacionClave === "Alquiler" ? "Alquiler mensual" : "Precio de venta") + "</small></p>" +
          '<ul class="detalle__datos">' + datos.join("") + "</ul>" +
          '<div class="detalle__desc">' + descripcionHTML(inm.descripcion) + "</div>" +
          '<div class="detalle__acciones">' + accionWa + accionLista + "</div>" +
          (inm.disponible ? "" : '<p class="aviso">' + esc(textoNoDisponible(inm)) + "</p>") +
          '<div class="campo-enlace">' +
            '<label class="campo-enlace__label" for="campo-enlace">Enlace directo de este inmueble</label>' +
            '<div class="campo-enlace__fila">' +
              '<input class="campo-enlace__input" id="campo-enlace" type="text" readonly value="' + esc(url) + '">' +
              '<button class="boton boton--linea boton--chico" type="button" data-copiar="' + esc(url) + '">' + ICONOS.enlace + " Copiar</button>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>";

    prepararFotos(dialogoDetalle);

    if (typeof dialogoDetalle.showModal === "function") {
      if (!dialogoDetalle.open) dialogoDetalle.showModal();
    } else {
      dialogoDetalle.setAttribute("open", "");
    }
    dialogoDetalle.scrollTop = 0;
    document.title = inm.titulo + " · " + (marca.nombre || "Catálogo");

    if (empujar) {
      history.pushState({ inmueble: inm.id }, "", enlaceInmueble(inm));
      pila += 1;
    }
  }

  function cerrarDetalle() {
    if (dialogoDetalle.open) {
      if (typeof dialogoDetalle.close === "function") dialogoDetalle.close();
      else dialogoDetalle.removeAttribute("open");
    }
    document.title = tituloOriginal;
    if (pila > 0) {
      pila -= 1;
      history.back();
    } else if (inmuebleDelHash()) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  function sincronizarConUrl() {
    var inm = inmuebleDelHash();
    if (inm) {
      abrirDetalle(inm.id, false);
    } else if (dialogoDetalle.open) {
      dialogoDetalle.close();
      document.title = tituloOriginal;
    }
  }

  /* ---------- lista de la visita ---------- */

  function actualizarContador() {
    var contador = document.getElementById("contador");
    contador.textContent = String(estado.lista.length);
    contador.setAttribute("aria-label", estado.lista.length === 1 ? "1 inmueble en la lista" : estado.lista.length + " inmuebles en la lista");
  }

  function actualizarBotonesLista() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-lista]"), function (boton) {
      var id = boton.getAttribute("data-lista");
      var dentro = estado.lista.indexOf(id) !== -1;
      if (boton.classList.contains("boton-mini")) {
        boton.innerHTML = dentro ? "✓ En mi lista" : TEXTO_AGREGAR;
      } else {
        boton.innerHTML = dentro ? "Quitar de mi lista" : TEXTO_AGREGAR;
      }
      boton.setAttribute("aria-pressed", dentro ? "true" : "false");
      if (boton.classList.contains("boton-mini") && boton.closest(".tarjeta")) {
        var inmueble = buscar(id);
        if (inmueble) boton.setAttribute("aria-label", (dentro ? "Quitar " : "Agregar ") + inmueble.titulo + " " + (dentro ? "de" : "a") + " mi lista");
      }
    });
  }

  function alternarLista(id) {
    var inm = buscar(id);
    if (!inm || !inm.disponible) return false;
    var i = estado.lista.indexOf(inm.id);
    if (i === -1) estado.lista.push(inm.id);
    else estado.lista.splice(i, 1);
    actualizarContador();
    return estado.lista.indexOf(inm.id) !== -1;
  }

  function pintarPanelLista() {
    var items = estado.lista.map(buscar).filter(Boolean);
    var cuerpo;

    if (!items.length) {
      cuerpo = '<div class="panel__vacio">' +
        "<p><strong>Tu lista está vacía.</strong></p>" +
        "<p>Agrega los inmuebles que te interesen y envíamelos por WhatsApp en un solo mensaje.</p>" +
        "</div>";
    } else {
      cuerpo = items.map(function (inm) {
        return '<div class="item-lista">' +
          fotoDiferida(inm.fotos[0] || "", 200, { clase: "item-lista__foto", alt: "" }) +
          "<div>" +
            '<p class="item-lista__codigo">' + esc(inm.codigo) + "</p>" +
            '<p class="item-lista__titulo">' + esc(inm.titulo) + "</p>" +
            '<p class="item-lista__zona">' + esc(zonaTexto(inm)) + "</p>" +
            '<p class="item-lista__precio">' + esc(textoPrecio(inm)) + "</p>" +
          "</div>" +
          '<button class="item-lista__quitar" type="button" data-quitar="' + esc(inm.id) + '" aria-label="Quitar ' + esc(inm.titulo) + '">' + ICONOS.basura + "</button>" +
        "</div>";
      }).join("");
    }

    var totales = {};
    items.forEach(function (inm) {
      totales[inm.operacionClave] = (totales[inm.operacionClave] || 0) + inm.precio;
    });
    var lineasTotales = Object.keys(totales).map(function (op) {
      return '<div class="panel__total"><span>Total en ' + esc(op.toLowerCase()) + "</span><strong>" +
        esc(formatear(totales[op]) + (op === "Alquiler" ? " al mes" : "")) + "</strong></div>";
    }).join("");

    panelLista.innerHTML =
      '<div class="panel__caja">' +
        '<div class="panel__cabecera">' +
          '<h2 id="lista-titulo">Mi lista <span class="panel__cuenta">(' + items.length + ")</span></h2>" +
          '<button class="dialogo__ver-propiedades" type="button" data-ir-propiedades>Ver propiedades</button>' +
          '<button class="cerrar" type="button" data-cerrar-lista aria-label="Cerrar la lista">' + ICONOS.cerrar + "</button>" +
        "</div>" +
        '<div class="panel__cuerpo">' + cuerpo + "</div>" +
        '<div class="panel__pie">' +
          (lineasTotales || '<div class="panel__total"><span>Total</span><strong>' + esc(formatear(0)) + "</strong></div>") +
          (items.length
            ? '<a class="boton boton--wa boton--ancho" href="' + esc(enlaceWhatsApp(mensajeLista())) + '" target="_blank" rel="noopener">' + ICONOS.wa + " Enviar por WhatsApp</a>"
            : '<button class="boton boton--wa boton--ancho" type="button" disabled aria-disabled="true">Enviar por WhatsApp</button>') +
          '<p class="panel__nota">Aquí no se cobra nada: se abre WhatsApp con tu lista escrita. ' + esc(NOTA_LISTA) + "</p>" +
        "</div>" +
      "</div>";

    prepararFotos(panelLista);
  }

  function abrirPanelLista() {
    pintarPanelLista();
    if (typeof panelLista.showModal === "function") panelLista.showModal();
    else panelLista.setAttribute("open", "");
  }

  function cerrarPanelLista() {
    if (typeof panelLista.close === "function") panelLista.close();
    else panelLista.removeAttribute("open");
  }

  /* ---------- copiar enlace ---------- */

  function copiarTexto(texto, boton) {
    var avisar = function (ok) {
      if (!boton) return;
      var original = boton.getAttribute("data-texto") || boton.textContent.trim();
      boton.setAttribute("data-texto", original);
      boton.textContent = ok ? "Copiado" : "No se pudo copiar";
      window.setTimeout(function () {
        boton.textContent = boton.getAttribute("data-texto");
      }, 2200);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(function () { avisar(true); }, function () { copiarConSeleccion(texto, avisar); });
    } else {
      copiarConSeleccion(texto, avisar);
    }
  }

  function copiarConSeleccion(texto, avisar) {
    try {
      var campo = document.getElementById("campo-enlace");
      if (campo) {
        campo.value = texto;
        campo.focus();
        campo.select();
      }
      avisar(document.execCommand("copy"));
    } catch (e) {
      avisar(false);
    }
  }

  /* ---------- eventos ---------- */

  document.getElementById("filtro-operacion").addEventListener("click", function (e) {
    var boton = e.target.closest("[data-operacion]");
    if (!boton) return;
    estado.operacion = boton.getAttribute("data-operacion");
    estado.tipo = "Todos";
    estado.rango = 0;
    pintarFiltros();
    pintarCatalogo();
  });

  document.getElementById("filtro-tipo").addEventListener("click", function (e) {
    var boton = e.target.closest("[data-tipo]");
    if (!boton) return;
    estado.tipo = boton.getAttribute("data-tipo");
    pintarFiltros();
    pintarCatalogo();
  });

  document.getElementById("filtro-precio").addEventListener("change", function (e) {
    estado.rango = Number(e.target.value) || 0;
    pintarCatalogo();
  });

  document.getElementById("limpiar-filtros").addEventListener("click", function () {
    estado.operacion = "Todas";
    estado.tipo = "Todos";
    estado.rango = 0;
    pintarFiltros();
    pintarCatalogo();
  });

  document.getElementById("abrir-lista").addEventListener("click", abrirPanelLista);

  function cerrarRedes() {
    var menu = document.getElementById("redes-desplegable");
    if (menu) menu.hidden = true;
    Array.prototype.forEach.call(document.querySelectorAll("[data-redes-toggle]"), function (boton) {
      var nombre = boton.textContent.trim() || "Geraldine";
      boton.setAttribute("aria-expanded", "false");
      boton.setAttribute("aria-label", "Mostrar redes de " + nombre);
    });
  }

  function alternarRedes() {
    var menu = document.getElementById("redes-desplegable");
    if (!menu || !menu.children.length) return;
    var abrir = menu.hidden;
    menu.hidden = !abrir;
    Array.prototype.forEach.call(document.querySelectorAll("[data-redes-toggle]"), function (control) {
      var nombre = control.textContent.trim() || "Geraldine";
      control.setAttribute("aria-expanded", abrir ? "true" : "false");
      control.setAttribute("aria-label", (abrir ? "Ocultar redes de " : "Mostrar redes de ") + nombre);
    });
  }

  function verPropiedades() {
    cerrarRedes();
    var cerrarFicha = dialogoDetalle.open;
    if (cerrarFicha) {
      if (typeof dialogoDetalle.close === "function") dialogoDetalle.close();
      else dialogoDetalle.removeAttribute("open");
      document.title = tituloOriginal;
      pila = 0;
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    if (panelLista.open) cerrarPanelLista();

    function desplazarAPropiedades() {
      var rejilla = document.getElementById("rejilla");
      if (rejilla) rejilla.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (cerrarFicha) {
      window.setTimeout(function () {
        window.requestAnimationFrame(desplazarAPropiedades);
      }, 250);
    } else {
      desplazarAPropiedades();
    }
  }

  document.getElementById("ver-propiedades").addEventListener("click", verPropiedades);

  /* ---------- visor de fotos a pantalla completa ---------- */

  var visor = null;
  var visorFotos = [];
  var visorIndice = 0;

  function crearVisor() {
    if (visor) return visor;
    visor = document.createElement("dialog");
    visor.className = "visor";
    visor.setAttribute("aria-label", "Fotos del inmueble");
    visor.innerHTML =
      '<div class="visor__caja">' +
        '<button class="visor__cerrar" type="button" data-visor-cerrar aria-label="Cerrar la foto">' + ICONOS.cerrar + "</button>" +
        '<button class="visor__flecha visor__flecha--izq" type="button" data-visor-paso="-1" aria-label="Foto anterior">' + ICONOS.flecha + "</button>" +
        '<img class="visor__foto" alt="">' +
        '<button class="visor__flecha visor__flecha--der" type="button" data-visor-paso="1" aria-label="Foto siguiente">' + ICONOS.flecha + "</button>" +
        '<p class="visor__cuenta" aria-live="polite"></p>' +
      "</div>";
    document.body.appendChild(visor);

    visor.addEventListener("click", function (e) {
      if (e.target.closest("[data-visor-cerrar]")) { cerrarVisor(); return; }
      var paso = e.target.closest("[data-visor-paso]");
      if (paso) { visorMover(Number(paso.getAttribute("data-visor-paso"))); return; }
      if (e.target === visor || (e.target.classList && e.target.classList.contains("visor__caja"))) cerrarVisor();
    });

    visor.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); visorMover(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); visorMover(1); }
    });

    var toqueX = null;
    visor.addEventListener("touchstart", function (e) {
      toqueX = e.touches.length === 1 ? e.touches[0].clientX : null;
    }, { passive: true });
    visor.addEventListener("touchend", function (e) {
      if (toqueX === null || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - toqueX;
      toqueX = null;
      if (Math.abs(dx) > 40) visorMover(dx < 0 ? 1 : -1);
    }, { passive: true });

    visor.addEventListener("cancel", function (e) { e.preventDefault(); cerrarVisor(); });
    return visor;
  }

  function visorPintar() {
    if (!visor) return;
    var img = visor.querySelector(".visor__foto");
    var src = visorFotos[visorIndice] || "";
    img.src = foto(src, 1800);
    img.alt = "Foto " + (visorIndice + 1) + " de " + visorFotos.length;
    visor.querySelector(".visor__cuenta").textContent = (visorIndice + 1) + " / " + visorFotos.length;
    var sola = visorFotos.length < 2;
    Array.prototype.forEach.call(visor.querySelectorAll("[data-visor-paso]"), function (b) {
      b.hidden = sola;
    });
  }

  function visorMover(paso) {
    if (!visorFotos.length) return;
    visorIndice = (visorIndice + paso + visorFotos.length) % visorFotos.length;
    visorPintar();
  }

  function abrirVisor(fotos, indice) {
    if (!fotos || !fotos.length) return;
    crearVisor();
    visorFotos = fotos.slice();
    var i = Number(indice) || 0;
    visorIndice = i < 0 ? 0 : (i >= fotos.length ? fotos.length - 1 : i);
    visorPintar();
    if (typeof visor.showModal === "function") {
      if (!visor.open) visor.showModal();
    } else {
      visor.setAttribute("open", "");
    }
  }

  function cerrarVisor() {
    if (!visor) return;
    if (typeof visor.close === "function") {
      if (visor.open) visor.close();
    } else {
      visor.removeAttribute("open");
    }
  }

  document.addEventListener("click", function (e) {
    var redesToggle = e.target.closest("[data-redes-toggle]");
    if (redesToggle) { alternarRedes(); return; }
    if (!e.target.closest("#redes-desplegable")) cerrarRedes();

    var recorrido = e.target.closest("[data-recorrido]");
    if (recorrido) { abrirRecorrido(recorrido.getAttribute("data-recorrido")); return; }

    var abrir = e.target.closest("[data-abrir]");
    if (abrir && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      abrirDetalle(abrir.getAttribute("data-abrir"), true);
      return;
    }

    if (e.target.closest("[data-ir-propiedades]")) { verPropiedades(); return; }

    if (e.target.closest("[data-cerrar]")) { cerrarDetalle(); return; }

    if (e.target.closest("[data-cerrar-lista]")) { cerrarPanelLista(); return; }

    if (e.target.closest("[data-catalogo]")) {
      cerrarDetalle();
      var catalogo = document.getElementById("catalogo");
      if (catalogo) catalogo.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    var fotoGrande = e.target.closest("#galeria-principal");
    if (fotoGrande && dialogoDetalle.contains(fotoGrande)) {
      var marcada = dialogoDetalle.querySelector('.galeria__miniatura[aria-current="true"]');
      var indiceGrande = 0;
      if (marcada && inmuebleActual) {
        var hallado = inmuebleActual.fotos.indexOf(marcada.getAttribute("data-foto"));
        if (hallado >= 0) indiceGrande = hallado;
      }
      abrirVisor(inmuebleActual ? inmuebleActual.fotos : [], indiceGrande);
      return;
    }

    var miniatura = e.target.closest("[data-foto]");
    if (miniatura && dialogoDetalle.contains(miniatura)) {
      var principal = document.getElementById("galeria-principal");
      if (principal) {
        principal.classList.remove("foto--cargada");
        principal.src = foto(miniatura.getAttribute("data-foto"), 1400);
      }
      Array.prototype.forEach.call(dialogoDetalle.querySelectorAll(".galeria__miniatura"), function (b) {
        b.setAttribute("aria-current", b === miniatura ? "true" : "false");
      });
      var indiceMini = inmuebleActual ? inmuebleActual.fotos.indexOf(miniatura.getAttribute("data-foto")) : 0;
      abrirVisor(inmuebleActual ? inmuebleActual.fotos : [], indiceMini < 0 ? 0 : indiceMini);
      return;
    }

    var enLista = e.target.closest("[data-lista]");
    if (enLista) {
      alternarLista(enLista.getAttribute("data-lista"));
      actualizarBotonesLista();
      if (panelLista.open) pintarPanelLista();
      return;
    }

    var quitar = e.target.closest("[data-quitar]");
    if (quitar) {
      alternarLista(quitar.getAttribute("data-quitar"));
      actualizarBotonesLista();
      pintarPanelLista();
      return;
    }

    var copiar = e.target.closest("[data-copiar]");
    if (copiar) {
      copiarTexto(copiar.getAttribute("data-copiar"), copiar);
      return;
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") cerrarRedes();
  });

  dialogoDetalle.addEventListener("cancel", function (e) {
    e.preventDefault();
    cerrarDetalle();
  });

  dialogoDetalle.addEventListener("focusin", function (e) {
    if (e.target && e.target.classList && e.target.classList.contains("campo-enlace__input")) e.target.select();
  });

  window.addEventListener("popstate", sincronizarConUrl);
  window.addEventListener("hashchange", sincronizarConUrl);

  /* ---------- arranque ---------- */

  pintarMarca();
  pintarPresentacion();
  pintarFiltros();
  pintarCatalogo();
  actualizarContador();
  sincronizarConUrl();

  function retirarPrecargador() {
    var precargador = document.getElementById("precargador");
    if (!precargador || precargador.hidden) return;
    precargador.classList.add("precargador--salida");
    window.setTimeout(function () { precargador.hidden = true; }, 220);
  }

  window.setTimeout(retirarPrecargador, 5000);
  retirarPrecargador();
})();
