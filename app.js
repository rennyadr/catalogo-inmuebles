/* =========================================================================
   Catálogo de inmuebles · lógica de la página
   No hace falta tocar este archivo para cambiar los inmuebles:
   todo el contenido sale de data/inmuebles.js
   ========================================================================= */

(function () {
  "use strict";

  var datos = window.CATALOGO || {};
  var marca = datos.marca || {};
  var inmuebles = Array.isArray(datos.inmuebles) ? datos.inmuebles : [];
  var rangos = Array.isArray(datos.rangosPrecio) && datos.rangosPrecio.length
    ? datos.rangosPrecio
    : [{ etiqueta: "Todos los precios", min: 0, max: null }];

  var CLAVE_LISTA = "catalogo-inmuebles-lista-v1";
  var estado = { tipo: "todos", rango: 0, lista: cargarLista() };

  /* ---------- utilidades ---------- */

  var ICONOS = {
    pin: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    cama: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-7h18v7M3 18v2M21 18v2M3 11V7h8v4"/><path d="M7 11V9h3v2"/></svg>',
    bano: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M7 12V6a2 2 0 0 1 4 0"/><path d="M6 19l-1 2M18 19l1 2"/></svg>',
    area: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>',
    cerrar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    basura: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .9.9-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.7-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.5-1 .1-.2 0-.3 0-.4l-.8-1.8c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9 1-.9 2.3s.9 2.6 1 2.8c.1.2 1.8 2.8 4.4 3.8 1.6.6 2.3.7 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.2-.2-.5-.4z"/></svg>'
  };

  function esc(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function precio(valor) {
    var numero = Number(valor) || 0;
    return (marca.simboloMoneda || "$") + numero.toLocaleString("es-VE");
  }

  /* Ajusta el ancho de las fotos de ejemplo (Unsplash) sin tocar rutas locales. */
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

  function porId(id) {
    for (var i = 0; i < inmuebles.length; i++) {
      if (inmuebles[i].id === id) return inmuebles[i];
    }
    return null;
  }

  function cargarLista() {
    try {
      var guardado = JSON.parse(localStorage.getItem(CLAVE_LISTA) || "[]");
      return Array.isArray(guardado) ? guardado.filter(function (id) { return porId(id); }) : [];
    } catch (e) {
      return [];
    }
  }

  function guardarLista() {
    try { localStorage.setItem(CLAVE_LISTA, JSON.stringify(estado.lista)); } catch (e) { /* modo privado */ }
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

    document.title = (marca.nombre || "Catálogo") + " · Inmuebles en venta";
  }

  function primerNombre() {
    return (marca.nombre || "").trim().split(/\s+/)[0] || "";
  }

  /* ---------- filtros ---------- */

  function tiposDisponibles() {
    var vistos = [];
    inmuebles.forEach(function (inm) {
      if (inm.tipo && vistos.indexOf(inm.tipo) === -1) vistos.push(inm.tipo);
    });
    return vistos;
  }

  function pintarFiltros() {
    var contenedor = document.getElementById("filtro-tipo");
    var tipos = ["todos"].concat(tiposDisponibles());
    contenedor.innerHTML = tipos.map(function (tipo) {
      var etiqueta = tipo === "todos" ? "Todos" : tipo;
      return '<button class="chip" type="button" data-tipo="' + esc(tipo) + '" aria-pressed="' +
        (estado.tipo === tipo ? "true" : "false") + '">' + esc(etiqueta) + "</button>";
    }).join("");

    var selector = document.getElementById("filtro-precio");
    selector.innerHTML = rangos.map(function (r, i) {
      return '<option value="' + i + '"' + (estado.rango === i ? " selected" : "") + ">" + esc(r.etiqueta) + "</option>";
    }).join("");
  }

  function filtrar() {
    var rango = rangos[estado.rango] || rangos[0];
    return inmuebles.filter(function (inm) {
      var tipoOk = estado.tipo === "todos" || inm.tipo === estado.tipo;
      var p = Number(inm.precio) || 0;
      var minOk = rango.min == null || p >= rango.min;
      var maxOk = rango.max == null || p <= rango.max;
      return tipoOk && minOk && maxOk;
    });
  }

  /* ---------- tarjetas ---------- */

  function tarjeta(inm) {
    var fotos = Array.isArray(inm.fotos) ? inm.fotos.filter(Boolean) : [];
    var principal = fotos[0] || "";
    var datos = [];
    if (inm.habitaciones) datos.push("<li>" + ICONOS.cama + " " + esc(inm.habitaciones) + " hab.</li>");
    if (inm.banos) datos.push("<li>" + ICONOS.bano + " " + esc(inm.banos) + " baños</li>");
    if (inm.metros) datos.push("<li>" + ICONOS.area + " " + esc(inm.metros) + " m²</li>");

    return '<article class="tarjeta">' +
      '<button class="tarjeta__foto-boton" type="button" data-abrir="' + esc(inm.id) + '" aria-label="Ver ' + esc(inm.titulo) + '">' +
        '<img class="tarjeta__foto" src="' + esc(foto(principal, 800)) + '" alt="' + esc(inm.titulo) + '" loading="lazy" width="800" height="600">' +
        '<span class="tarjeta__precio">' + esc(precio(inm.precio)) + "</span>" +
        (inm.destacado ? '<span class="tarjeta__destacado">Destacado</span>' : "") +
        (fotos.length > 1 ? '<span class="tarjeta__fotos">' + fotos.length + " fotos</span>" : "") +
      "</button>" +
      '<div class="tarjeta__cuerpo">' +
        '<p class="tarjeta__tipo">' + esc([inm.tipo, inm.operacion].filter(Boolean).join(" · ")) + "</p>" +
        '<h3 class="tarjeta__titulo"><button type="button" data-abrir="' + esc(inm.id) + '">' + esc(inm.titulo) + "</button></h3>" +
        '<p class="tarjeta__zona">' + ICONOS.pin + "<span>" + esc(inm.zona) + ", " + esc(inm.ciudad) + "</span></p>" +
        '<ul class="tarjeta__datos">' + datos.join("") + "</ul>" +
      "</div>" +
    "</article>";
  }

  function pintarCatalogo() {
    var lista = filtrar();
    var rejilla = document.getElementById("rejilla");
    var vacio = document.getElementById("vacio");
    var resumen = document.getElementById("resumen");

    rejilla.innerHTML = lista.map(tarjeta).join("");
    vacio.hidden = lista.length > 0;
    rejilla.hidden = lista.length === 0;

    if (lista.length === inmuebles.length) {
      resumen.textContent = inmuebles.length + (inmuebles.length === 1 ? " inmueble disponible" : " inmuebles disponibles");
    } else {
      resumen.textContent = lista.length + " de " + inmuebles.length + " inmuebles";
    }
  }

  /* ---------- ficha ---------- */

  var dialogoDetalle = document.getElementById("detalle");

  function abrirDetalle(id) {
    var inm = porId(id);
    if (!inm) return;
    var fotos = (Array.isArray(inm.fotos) ? inm.fotos : []).filter(Boolean);
    var principal = fotos[0] || "";
    var enLista = estado.lista.indexOf(inm.id) !== -1;

    var datos = [];
    if (inm.habitaciones) datos.push("<li><span>Habitaciones</span><strong>" + esc(inm.habitaciones) + "</strong></li>");
    if (inm.banos) datos.push("<li><span>Baños</span><strong>" + esc(inm.banos) + "</strong></li>");
    if (inm.metros) datos.push("<li><span>Metros</span><strong>" + esc(inm.metros) + " m²</strong></li>");
    datos.push("<li><span>Operación</span><strong>" + esc(inm.operacion || "Venta") + "</strong></li>");

    var miniaturas = fotos.length > 1 ? '<div class="galeria__miniaturas">' + fotos.map(function (f, i) {
      return '<button class="galeria__miniatura" type="button" data-foto="' + esc(f) + '" aria-current="' + (i === 0 ? "true" : "false") + '" aria-label="Foto ' + (i + 1) + '">' +
        '<img src="' + esc(foto(f, 200)) + '" alt="" loading="lazy"></button>';
    }).join("") + "</div>" : "";

    var mensaje = "Hola " + primerNombre() + ", me interesa el inmueble " + inm.titulo + " (" + (inm.codigo || inm.id) + ") de " + precio(inm.precio) + ". ¿Está disponible?";

    dialogoDetalle.innerHTML =
      '<div class="detalle__cerrar"><button class="cerrar" type="button" data-cerrar aria-label="Cerrar">' + ICONOS.cerrar + "</button></div>" +
      '<div class="galeria">' +
        '<img class="galeria__principal" id="galeria-principal" src="' + esc(foto(principal, 1400)) + '" alt="' + esc(inm.titulo) + '">' +
        miniaturas +
      "</div>" +
      '<div class="detalle__cuerpo">' +
        '<p class="detalle__tipo">' + esc([inm.tipo, inm.operacion].filter(Boolean).join(" · ")) + "</p>" +
        '<h2 id="detalle-titulo">' + esc(inm.titulo) + "</h2>" +
        '<p class="detalle__zona">' + ICONOS.pin + "<span>" + esc(inm.zona) + ", " + esc(inm.ciudad) + "</span></p>" +
        '<p class="detalle__precio">' + esc(precio(inm.precio)) + "<small>Precio de " + esc((inm.operacion || "venta").toLowerCase()) + "</small></p>" +
        '<ul class="detalle__datos">' + datos.join("") + "</ul>" +
        '<p class="detalle__desc">' + esc(inm.descripcion) + "</p>" +
        '<p class="detalle__codigo">Código ' + esc(inm.codigo || inm.id) + "</p>" +
        '<div class="detalle__acciones">' +
          '<button class="boton boton--solido" type="button" data-lista="' + esc(inm.id) + '">' +
            (enLista ? "Quitar de mi lista" : "Agregar a mi lista") + "</button>" +
          '<a class="boton boton--wa" href="' + esc(enlaceWhatsApp(mensaje)) + '" target="_blank" rel="noopener">' +
            ICONOS.wa + " Preguntar por WhatsApp</a>" +
        "</div>" +
      "</div>";

    if (typeof dialogoDetalle.showModal === "function") dialogoDetalle.showModal();
    else dialogoDetalle.setAttribute("open", "");
    dialogoDetalle.scrollTop = 0;
  }

  function cerrarDetalle() {
    if (typeof dialogoDetalle.close === "function") dialogoDetalle.close();
    else dialogoDetalle.removeAttribute("open");
  }

  /* ---------- lista / carrito ---------- */

  var panelLista = document.getElementById("panel-lista");

  function totalLista() {
    return estado.lista.reduce(function (suma, id) {
      var inm = porId(id);
      return suma + (inm ? Number(inm.precio) || 0 : 0);
    }, 0);
  }

  function mensajeLista() {
    var lineas = estado.lista.map(function (id, i) {
      var inm = porId(id);
      return (i + 1) + ". " + inm.titulo + " (" + inm.zona + ") — " + precio(inm.precio);
    });
    return [
      "Hola " + primerNombre() + ", me interesan estos inmuebles de tu catálogo:",
      "",
      lineas.join("\n"),
      "",
      "Total referencial: " + precio(totalLista()),
      "",
      "¿Podemos coordinar una visita?"
    ].join("\n");
  }

  function enlaceWhatsApp(texto) {
    var numero = String(marca.whatsapp || "").replace(/\D/g, "");
    /* Sin número configurado, WhatsApp abre la lista de contactos con el mensaje escrito. */
    return "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto);
  }

  function actualizarContador() {
    var contador = document.getElementById("contador");
    contador.textContent = String(estado.lista.length);
    contador.setAttribute("aria-label", estado.lista.length + " inmuebles en la lista");
  }

  function pintarPanelLista() {
    var cuerpo;
    if (!estado.lista.length) {
      cuerpo = '<div class="panel__vacio">' +
        "<p><strong>Tu lista está vacía.</strong></p>" +
        "<p>Agrega los inmuebles que te interesen y envíamelos por WhatsApp en un solo mensaje.</p>" +
        "</div>";
    } else {
      cuerpo = estado.lista.map(function (id) {
        var inm = porId(id);
        var fotoInm = (inm.fotos || [])[0] || "";
        return '<div class="item-lista">' +
          '<img class="item-lista__foto" src="' + esc(foto(fotoInm, 200)) + '" alt="" loading="lazy">' +
          "<div>" +
            '<p class="item-lista__titulo">' + esc(inm.titulo) + "</p>" +
            '<p class="item-lista__zona">' + esc(inm.zona) + ", " + esc(inm.ciudad) + "</p>" +
            '<p class="item-lista__precio">' + esc(precio(inm.precio)) + "</p>" +
          "</div>" +
          '<button class="item-lista__quitar" type="button" data-quitar="' + esc(inm.id) + '" aria-label="Quitar ' + esc(inm.titulo) + '">' + ICONOS.basura + "</button>" +
        "</div>";
      }).join("");
    }

    panelLista.innerHTML =
      '<div class="panel__caja">' +
        '<div class="panel__cabecera">' +
          '<h2 id="lista-titulo">Mi lista <span class="panel__cuenta">(' + estado.lista.length + ")</span></h2>" +
          '<button class="cerrar" type="button" data-cerrar-lista aria-label="Cerrar lista">' + ICONOS.cerrar + "</button>" +
        "</div>" +
        '<div class="panel__cuerpo">' + cuerpo + "</div>" +
        '<div class="panel__pie">' +
          '<div class="panel__total"><span>Total referencial</span><strong>' + esc(precio(totalLista())) + "</strong></div>" +
          '<a class="boton boton--wa" style="width:100%" href="' + (estado.lista.length ? esc(enlaceWhatsApp(mensajeLista())) : "#") + '"' +
            (estado.lista.length ? ' target="_blank" rel="noopener"' : ' aria-disabled="true" tabindex="-1"') + ">" +
            ICONOS.wa + " Enviar por WhatsApp</a>" +
          '<p class="panel__nota">Aquí no se cobra nada: se abre WhatsApp con tu lista escrita.</p>' +
        "</div>" +
      "</div>";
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

  function alternarLista(id) {
    var i = estado.lista.indexOf(id);
    if (i === -1) estado.lista.push(id);
    else estado.lista.splice(i, 1);
    guardarLista();
    actualizarContador();
    return estado.lista.indexOf(id) !== -1;
  }

  /* ---------- eventos ---------- */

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
    estado.tipo = "todos";
    estado.rango = 0;
    pintarFiltros();
    pintarCatalogo();
  });

  document.getElementById("rejilla").addEventListener("click", function (e) {
    var abrir = e.target.closest("[data-abrir]");
    if (abrir) abrirDetalle(abrir.getAttribute("data-abrir"));
  });

  document.getElementById("abrir-lista").addEventListener("click", abrirPanelLista);

  dialogoDetalle.addEventListener("click", function (e) {
    if (e.target.closest("[data-cerrar]")) { cerrarDetalle(); return; }
    var miniatura = e.target.closest("[data-foto]");
    if (miniatura) {
      var principal = document.getElementById("galeria-principal");
      if (principal) principal.src = foto(miniatura.getAttribute("data-foto"), 1400);
      dialogoDetalle.querySelectorAll(".galeria__miniatura").forEach(function (b) {
        b.setAttribute("aria-current", b === miniatura ? "true" : "false");
      });
      return;
    }
    var botonLista = e.target.closest("[data-lista]");
    if (botonLista) {
      var dentro = alternarLista(botonLista.getAttribute("data-lista"));
      botonLista.textContent = dentro ? "Quitar de mi lista" : "Agregar a mi lista";
    }
  });

  panelLista.addEventListener("click", function (e) {
    if (e.target.closest("[data-cerrar-lista]")) { cerrarPanelLista(); return; }
    var quitar = e.target.closest("[data-quitar]");
    if (quitar) {
      alternarLista(quitar.getAttribute("data-quitar"));
      pintarPanelLista();
    }
  });

  /* ---------- arranque ---------- */

  pintarMarca();
  pintarFiltros();
  pintarCatalogo();
  actualizarContador();
})();
