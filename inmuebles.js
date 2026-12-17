/* =========================================================================
   DATOS DEL CATÁLOGO  ·  Este es el único archivo que hay que editar
   para cambiar inmuebles, precios, textos o el número de WhatsApp.
   =========================================================================
   Cada inmueble es un bloque entre llaves { ... }. Para agregar uno,
   copia un bloque completo, pégalo debajo del último y cambia los datos.
   Ojo con las comas: entre bloques va coma, y el último no lleva.
   ========================================================================= */

window.CATALOGO = {

  marca: {
    nombre: "Geraldine Barrios",
    rol: "Asesora inmobiliaria",
    sello: "GB",                        // las iniciales del cuadro de arriba
    // Número que recibe la lista: solo dígitos, con código de país (ej. 584121234567).
    // Vacío = el visitante elige a quién enviarlo. Para el catálogo real, ponlo aquí.
    whatsapp: "584127059771",
    telefono: "",                       // como se muestra en pantalla (ej. "+58 412-123-4567")
    simboloMoneda: "$",

    portada: {
      foto: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=75",
      etiqueta: "Venta · Caracas y Miranda",
      titulo: "El espacio donde empieza tu próxima etapa",
      bajada: "Apartamentos, casas y townhouses revisados uno por uno. Arma tu lista y envíamela por WhatsApp."
    },

    pie: "Catálogo de demostración: los inmuebles, precios y fotos son de ejemplo. Los precios están en dólares y pueden cambiar sin previo aviso."
  },

  /* Rangos del filtro de precio. "max": null significa "sin tope". */
  rangosPrecio: [
    { etiqueta: "Todos los precios", min: 0, max: null },
    { etiqueta: "Hasta $50.000", min: 0, max: 50000 },
    { etiqueta: "$50.000 a $100.000", min: 50000, max: 100000 },
    { etiqueta: "$100.000 a $150.000", min: 100000, max: 150000 },
    { etiqueta: "Más de $150.000", min: 150000, max: null }
  ],

  /* ---------------------------------------------------------------------
     INMUEBLES
     tipo: Apartamento · Casa · Townhouse · Anexo (puedes inventar otros)
     fotos: la primera es la principal. Acepta enlaces o rutas locales
            como "img/mi-foto.jpg" (las fotos locales van en la carpeta img).
     --------------------------------------------------------------------- */
  inmuebles: [
    {
      id: "gb-101",
      codigo: "GB-101",
      titulo: "Apartamento luminoso en El Cafetal",
      tipo: "Apartamento",
      operacion: "Venta",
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
      destacado: true
    },
    {
      id: "gb-102",
      codigo: "GB-102",
      titulo: "Casa familiar con jardín en Charallave",
      tipo: "Casa",
      operacion: "Venta",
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
      destacado: false
    },
    {
      id: "gb-103",
      codigo: "GB-103",
      titulo: "Apartamento con vista en Los Chorros",
      tipo: "Apartamento",
      operacion: "Venta",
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
      destacado: false
    },
    {
      id: "gb-104",
      codigo: "GB-104",
      titulo: "Townhouse en Los Teques",
      tipo: "Townhouse",
      operacion: "Venta",
      precio: 96000,
      habitaciones: 3,
      banos: 3,
      metros: 140,
      zona: "El Paso",
      ciudad: "Los Teques",
      descripcion: "Townhouse de tres niveles en conjunto con áreas verdes y control de acceso. Tercer nivel con terraza techada y parrillera. Dos puestos de estacionamiento techados y cuarto de servicio independiente.",
      fotos: [
        "https://images.unsplash.com/photo-1523217582562-09d0def993a6?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1613685302957-3a6fc45346ef?auto=format&fit=crop&q=75"
      ],
      destacado: false
    },
    {
      id: "gb-105",
      codigo: "GB-105",
      titulo: "Quinta con piscina en San Antonio de los Altos",
      tipo: "Casa",
      operacion: "Venta",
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
      destacado: true
    },
    {
      id: "gb-106",
      codigo: "GB-106",
      titulo: "Estudio remodelado en La Candelaria",
      tipo: "Apartamento",
      operacion: "Venta",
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
      destacado: false
    },
    {
      id: "gb-107",
      codigo: "GB-107",
      titulo: "Anexo independiente en Charallave",
      tipo: "Anexo",
      operacion: "Venta",
      precio: 38000,
      habitaciones: 1,
      banos: 1,
      metros: 55,
      zona: "La Estrella",
      ciudad: "Charallave",
      descripcion: "Anexo independiente con entrada propia, sala comedor, cocina equipada y habitación con closet. Patio pequeño y puesto de estacionamiento descubierto. Sin condominio. Buena opción para pareja o para alquilar.",
      fotos: [
        "https://images.unsplash.com/photo-1605774337664-7a846e9cdf17?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1622372738946-62e02505feb3?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1616047006789-b7af5afb8c20?auto=format&fit=crop&q=75"
      ],
      destacado: false
    },
    {
      id: "gb-108",
      codigo: "GB-108",
      titulo: "Penthouse con terraza en Colinas de Bello Monte",
      tipo: "Apartamento",
      operacion: "Venta",
      precio: 165000,
      habitaciones: 3,
      banos: 3,
      metros: 145,
      zona: "Colinas de Bello Monte",
      ciudad: "Caracas",
      descripcion: "Penthouse dúplex con terraza de 40 m² y vista a la ciudad. Área social amplia, cocina con isla, habitación principal con baño y walking closet. Incluye tres puestos de estacionamiento y cuarto de servicio.",
      fotos: [
        "https://images.unsplash.com/photo-1590788519418-13477cec9650?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1564078516393-cf04bd966897?auto=format&fit=crop&q=75",
        "https://images.unsplash.com/photo-1631889993959-41b4e9c6e3c5?auto=format&fit=crop&q=75"
      ],
      destacado: false
    }
  ]
};
