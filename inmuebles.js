/* =========================================================================
   DATOS DEL CATÁLOGO  ·  Este es el único archivo que hay que editar
   para cambiar inmuebles, precios, estados, textos o el número de WhatsApp.
   =========================================================================
   Cada inmueble es un bloque entre llaves { ... }. Para agregar uno, copia
   un bloque completo, pégalo debajo del último y cambia los datos.
   Ojo con las comas: entre bloques va coma, y el último no lleva.

   Campos de cada inmueble:
     id          identificador interno, no se muestra (ej. "gb-101")
     codigo      código corto que sí se ve y va en el mensaje de WhatsApp
     titulo      nombre del inmueble
     tipo        Apartamento · Casa · Casa adosada · Anexo · Estudio · Oficina
     operacion   "Venta" o "Alquiler"
     estado      "Disponible", "Reservado", "Vendido", "Alquilado"
                 o "No disponible". Los que no están disponibles salen con
                 el botón de WhatsApp apagado.
     precio      solo el número, sin puntos ni símbolo (ej. 78000 o 850)
     habitaciones, banos, metros, zona, ciudad, descripcion
     fotos       lista de enlaces o rutas locales como "img/foto.jpg".
                 La primera foto es la principal.
     recorrido   ruta local opcional de la visita virtual de este inmueble
     destacado   true para que salga primero mientras esté disponible
     oculto      true para que la ficha NO se publique en el catálogo.
                 Los datos quedan guardados en este archivo: solo deja
                 de mostrarse. Quita la línea para volver a publicarla.
   ========================================================================= */

window.CATALOGO = {

  marca: {
    nombre: "Geraldine Barrios",
    rol: "Asesora inmobiliaria",
    sello: "GB",                        // las iniciales del cuadro de arriba
    // Número que recibe los mensajes: solo dígitos, con código de país.
    whatsapp: "584127059771",
    telefono: "",                       // como se muestra en pantalla (ej. "+58 412-123-4567")
    simboloMoneda: "$",

    portada: {
      foto: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=75",
      etiqueta: "Venta y alquiler · Caracas y Miranda",
      titulo: "El espacio donde empieza tu próxima etapa",
      bajada: "Apartamentos, casas y casas adosadas revisados uno por uno. Abre la ficha que te guste y escríbeme por WhatsApp."
    },

    pie: "Información publicada por la asesora: los datos, precios y fotos son reales. Los precios están en dólares y pueden cambiar, al igual que la disponibilidad; confirma antes de visitar.",

    /* Bloque de presentación, el que va debajo del catálogo.
       Los campos vacíos no se muestran: si "instagram" o "tiktok" están en "",
       esos iconos no salen en la página. Cuando tengas los enlaces, pega la
       dirección completa (ej. "https://www.instagram.com/usuario"), no solo
       el nombre de usuario. */
    presentacion: {
      etiqueta: "Tu asesora",
      nombre: "Geraldine Barrios",
      cargo: "Asesora inmobiliaria de Re/Max VIP Chacao",
      sello: "GB",
      nota: "Acompaño la compra, la venta y el alquiler de inmuebles en Caracas y Miranda. Escríbeme por WhatsApp y vemos juntos las opciones que mejor se ajusten a lo que buscas.",
      redes: {
        whatsapp: "584127059771",   // solo dígitos, con código de país
        instagram: "https://www.instagram.com/geraldine.remaxvip/",
        tiktok: "https://www.tiktok.com/@geraldine.remaxvip"
      }
    }
  },

  /* Rangos del filtro de precio. Hay una lista para cada operación:
     "todas" se usa cuando no se eligió venta ni alquiler.
     "max": null significa "sin tope". */
  rangosPrecio: {
    todas: [
      { etiqueta: "Todos los precios", min: 0, max: null },
      { etiqueta: "Hasta $1.000", min: 0, max: 1000 },
      { etiqueta: "$1.000 a $50.000", min: 1000, max: 50000 },
      { etiqueta: "$50.000 a $100.000", min: 50000, max: 100000 },
      { etiqueta: "$100.000 a $150.000", min: 100000, max: 150000 },
      { etiqueta: "Más de $150.000", min: 150000, max: null }
    ],
    venta: [
      { etiqueta: "Todos los precios de venta", min: 0, max: null },
      { etiqueta: "Hasta $50.000", min: 0, max: 50000 },
      { etiqueta: "$50.000 a $100.000", min: 50000, max: 100000 },
      { etiqueta: "$100.000 a $150.000", min: 100000, max: 150000 },
      { etiqueta: "Más de $150.000", min: 150000, max: null }
    ],
    alquiler: [
      { etiqueta: "Todos los precios de alquiler", min: 0, max: null },
      { etiqueta: "Hasta $400 al mes", min: 0, max: 400 },
      { etiqueta: "$400 a $700 al mes", min: 400, max: 700 },
      { etiqueta: "$700 a $1.200 al mes", min: 700, max: 1200 },
      { etiqueta: "Más de $1.200 al mes", min: 1200, max: null }
    ]
  },

  /* ---------------------------------------------------------------------
     INMUEBLES
     --------------------------------------------------------------------- */
  inmuebles: [
    {
      id: "gb-101",
      codigo: "GB-101",
      titulo: "Apartamento luminoso en El Cafetal",
      tipo: "Apartamento",
      operacion: "Venta",
      estado: "Disponible",
      precio: 78000,
      habitaciones: 2,
      banos: 2,
      metros: 92,
      zona: "El Cafetal",
      ciudad: "Caracas",
      descripcion: "Sala comedor con ventanales hacia el Ávila, cocina remodelada con isla y dos puestos de estacionamiento cubiertos. Edificio con vigilancia 24 horas, planta eléctrica y área social en la azotea.",
      fotos: [
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1602028915047-37269d1a73f7?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: true
    },
    {
      id: "gb-102",
      codigo: "GB-102",
      titulo: "Casa familiar con jardín en Charallave",
      tipo: "Casa",
      operacion: "Venta",
      estado: "Disponible",
      precio: 125000,
      habitaciones: 3,
      banos: 3,
      metros: 165,
      zona: "Centro",
      ciudad: "Charallave",
      descripcion: "Casa de dos plantas en conjunto cerrado, con jardín propio y estacionamiento para dos carros. Cocina amplia con desayunador, cuarto de servicio y family room en la planta alta. A diez minutos de la carretera nacional.",
      fotos: [
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: false
    },
    {
      id: "gb-103",
      codigo: "GB-103",
      titulo: "Apartamento con vista en Los Chorros",
      tipo: "Apartamento",
      operacion: "Venta",
      estado: "Reservado",
      precio: 148000,
      habitaciones: 3,
      banos: 2,
      metros: 118,
      zona: "Los Chorros",
      ciudad: "Caracas",
      descripcion: "Piso alto con vista despejada y balcón corrido. Tres habitaciones, la principal con baño y vestier. Incluye dos puestos de estacionamiento y depósito. Zona residencial con acceso rápido a la Francisco de Miranda.",
      fotos: [
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1576698483491-8c43f0862543?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: false
    },
    {
      id: "gb-104",
      codigo: "GB-104",
      titulo: "Casa adosada en Los Teques",
      tipo: "Casa adosada",
      operacion: "Venta",
      estado: "Disponible",
      precio: 96000,
      habitaciones: 3,
      banos: 3,
      metros: 140,
      zona: "El Paso",
      ciudad: "Los Teques",
      descripcion: "Casa adosada de tres niveles en conjunto con áreas verdes y control de acceso. Tercer nivel con terraza techada y parrillera. Dos puestos de estacionamiento techados y cuarto de servicio independiente.",
      fotos: [
        "https://images.unsplash.com/photo-1523217582562-09d0def993a6?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1613685302957-3a6fc45346ef?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: false
    },
    {
      id: "gb-105",
      codigo: "GB-105",
      titulo: "Quinta con piscina en San Antonio de los Altos",
      tipo: "Casa",
      operacion: "Venta",
      estado: "Vendido",
      precio: 185000,
      habitaciones: 4,
      banos: 4,
      metros: 320,
      zona: "San Antonio de los Altos",
      ciudad: "Miranda",
      descripcion: "Quinta de una planta sobre parcela de 800 m², con piscina, gazebo y jardín con árboles frutales. Sala con chimenea, comedor formal, cocina con isla central y dependencia de servicio completa. Ideal para familia grande.",
      fotos: [
        "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: true
    },
    {
      id: "gb-106",
      codigo: "GB-106",
      titulo: "Estudio remodelado en La Candelaria",
      tipo: "Apartamento",
      operacion: "Venta",
      estado: "Disponible",
      precio: 42000,
      habitaciones: 1,
      banos: 1,
      metros: 48,
      zona: "La Candelaria",
      ciudad: "Caracas",
      descripcion: "Estudio completamente remodelado, con cocina abierta equipada y baño con ducha de lluvia. Excelente para primera vivienda o inversión en alquiler. Edificio con ascensor y vigilancia, cerca del metro.",
      fotos: [
        "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: false
    },
    {
      id: "gb-107",
      codigo: "GB-107",
      titulo: "Anexo independiente en Charallave",
      tipo: "Anexo",
      operacion: "Venta",
      estado: "Disponible",
      precio: 38000,
      habitaciones: 1,
      banos: 1,
      metros: 55,
      zona: "La Estrella",
      ciudad: "Charallave",
      descripcion: "Anexo independiente con entrada propia, sala comedor, cocina equipada y habitación con clóset. Patio pequeño y puesto de estacionamiento descubierto. Sin condominio. Buena opción para pareja o para alquilar.",
      fotos: [
        "https://images.unsplash.com/photo-1605774337664-7a846e9cdf17?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1622372738946-62e02505feb3?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1616047006789-b7af5afb8c20?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: false
    },
    {
      id: "gb-108",
      codigo: "GB-108",
      titulo: "Penthouse con terraza en Colinas de Bello Monte",
      tipo: "Apartamento",
      operacion: "Venta",
      estado: "Disponible",
      precio: 165000,
      habitaciones: 3,
      banos: 3,
      metros: 145,
      zona: "Colinas de Bello Monte",
      ciudad: "Caracas",
      descripcion: "Penthouse dúplex con terraza de 40 m² y vista a la ciudad. Área social amplia, cocina con isla, habitación principal con baño y vestier. Incluye tres puestos de estacionamiento y cuarto de servicio.",
      fotos: [
        "https://images.unsplash.com/photo-1590788519418-13477cec9650?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1564078516393-cf04bd966897?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1631889993959-41b4e9c6e3c5?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: false
    },
    {
      id: "gb-109",
      codigo: "GB-109",
      titulo: "Apartamento amoblado en La Trinidad",
      tipo: "Apartamento",
      operacion: "Alquiler",
      estado: "Disponible",
      precio: 850,
      habitaciones: 2,
      banos: 2,
      metros: 88,
      zona: "La Trinidad",
      ciudad: "Caracas",
      descripcion: "Amoblado y listo para entrar: sala, comedor, cocina equipada, dos habitaciones y dos baños. Incluye un puesto de estacionamiento y condominio. Cerca de colegios y del acceso a la Prados del Este.",
      fotos: [
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: true
    },
    {
      id: "gb-110",
      codigo: "GB-110",
      titulo: "Apartamento en Los Palos Grandes",
      tipo: "Apartamento",
      operacion: "Alquiler",
      estado: "Alquilado",
      precio: 1200,
      habitaciones: 3,
      banos: 2,
      metros: 120,
      zona: "Los Palos Grandes",
      ciudad: "Caracas",
      descripcion: "Tres habitaciones con balcón hacia la calle, cocina con desayunador y cuarto de servicio. Edificio con vigilancia y dos puestos de estacionamiento. A pocos minutos del Parque del Este.",
      fotos: [
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: false
    },
    {
      id: "gb-111",
      codigo: "GB-111",
      titulo: "Estudio en Sabana Grande",
      tipo: "Apartamento",
      operacion: "Alquiler",
      estado: "Disponible",
      precio: 380,
      habitaciones: 1,
      banos: 1,
      metros: 42,
      zona: "Sabana Grande",
      ciudad: "Caracas",
      descripcion: "Estudio con cocina abierta, baño completo y clóset amplio. Edificio con ascensor, vigilancia y servicio de agua. A dos cuadras del metro, ideal para una persona sola.",
      fotos: [
        "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&q=75"
      ],
      oculto: true,
      destacado: false
    },
    {
      id: "gb-112",
      codigo: "GB-112",
      recorrido: "recorrido/gb-112.html",
      titulo: "Amplio apartamento en alquiler en calle cerrada, Lomas del Ávila",
      tipo: "Apartamento",
      operacion: "Alquiler",
      estado: "Disponible",
      precio: 650,
      habitaciones: 3,
      banos: 2,
      metros: 99,
      zona: "Calle 12, Lomas del Ávila",
      ciudad: "Caracas",
      descripcion: [
        "Amplio Apartamento en Alquiler en Calle Cerrada – Lomas del Ávila",
        "",
        "Excelente oportunidad de arrendamiento en la calle 12 de Lomas del Ávila, ubicado en un edificio de piso bajo dentro de una calle cerrada con vigilancia privada, brindando tranquilidad, privacidad y seguridad para toda la familia.",
        "",
        "El inmueble cuenta con 99 m² muy bien distribuidos, se encuentra sin amoblar, ofreciendo un lienzo ideal para decorar y adaptar cada espacio a su propio estilo.",
        "",
        "Características del inmueble:",
        "-Área: 99 m² (Piso bajo).",
        "-Estado: Deshabitado / Ideal para amoblar a gusto.",
        "-Habitaciones: 3 cómodas habitaciones.",
        "-Baños: 2 baños completos.",
        "-Estacionamiento: 1 puesto.",
        "-Almacenamiento: 1 maletero muy amplio.",
        "",
        "Condiciones destacadas:",
        "-Se aceptan niños y mascotas.",
        "-Ubicado en calle cerrada con control de acceso y vigilancia.",
        "",
        "Una opción funcional, espaciosa y segura lista para ocupación inmediata. ¡Contáctanos para mayor información y agendar una visita!",
        "",
        "Precio fijado por el propietario. Sujeto a Cambio sin previo aviso.",
      ].join("\n"),
      fotos: [
        "img/apto-lomas-avila-01.jpg",
        "img/apto-lomas-avila-02.jpg",
        "img/apto-lomas-avila-03.jpg",
        "img/apto-lomas-avila-04.jpg",
        "img/apto-lomas-avila-05.jpg",
        "img/apto-lomas-avila-06.jpg",
        "img/apto-lomas-avila-07.jpg",
        "img/apto-lomas-avila-08.jpg",
        "img/apto-lomas-avila-09.jpg",
        "img/apto-lomas-avila-10.jpg",
        "img/apto-lomas-avila-11.jpg",
        "img/apto-lomas-avila-12.jpg",
        "img/apto-lomas-avila-13.jpg",
        "img/apto-lomas-avila-14.jpg",
        "img/apto-lomas-avila-15.jpg",
        "img/apto-lomas-avila-16.jpg",
        "img/apto-lomas-avila-17.jpg",
        "img/apto-lomas-avila-18.jpg"
      ],
      destacado: true
    }
  ]
};
