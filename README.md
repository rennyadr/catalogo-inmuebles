# Catálogo de inmuebles · Geraldine Barrios

Catálogo web de inmuebles en venta con lista tipo carrito: el visitante agrega los
inmuebles que le interesan y al final se abre **WhatsApp con la lista y los precios
ya escritos**. No se cobra nada en la página: el pago se coordina después por WhatsApp
(pago móvil, transferencia, etc.).

Hecho en HTML, CSS y JavaScript puro: no necesita instalación, ni base de datos,
ni compilación. Se sube a cualquier hosting y funciona.

---

## 1. Ver la página

- **Rápido:** abre `index.html` con doble clic.
- **Igual que en internet:** dentro de la carpeta, ejecuta `python3 -m http.server 8000`
  y abre <http://localhost:8000>. Cualquier servidor sirve.

Todo el contenido se carga desde `inmuebles.js`, así que la página funciona
incluso abriendo el archivo directamente.

---

## 2. Qué hay en cada archivo

```
catalogo-inmuebles/
├── index.html        Estructura de la página (no hace falta tocarlo)
├── inmuebles.js      ← ACÁ SE EDITAN LOS INMUEBLES Y LOS TEXTOS
├── estilos.css       Colores, tipografía y diseño
├── app.js            Filtros, ficha y lista de WhatsApp
├── img/              Fotos propias de los inmuebles
└── README.md         Este archivo
```

Para el día a día **solo se toca `inmuebles.js`**.

---

## 3. Agregar o cambiar un inmueble

Abre `inmuebles.js` con cualquier editor de texto (Bloc de notas, VS Code,
incluso el editor de GitHub) y busca la lista `inmuebles`. Cada inmueble es un bloque
entre llaves. Para agregar uno, copia un bloque completo y pégalo debajo del último,
separado por una coma:

```js
{
  id: "gb-109",                       // identificador único, sin espacios
  codigo: "GB-109",                   // código que ve el cliente
  titulo: "Apartamento en Montalbán",
  tipo: "Apartamento",                // Apartamento · Casa · Townhouse · Anexo
  operacion: "Venta",                 // Venta o Alquiler
  precio: 65000,                      // solo números, sin puntos ni símbolos
  habitaciones: 2,
  banos: 1,
  metros: 74,
  zona: "Montalbán",
  ciudad: "Caracas",
  descripcion: "Dos habitaciones, balcón, un puesto de estacionamiento. Edificio con vigilancia.",
  fotos: [
    "img/montalban-1.jpg",
    "img/montalban-2.jpg"
  ],
  destacado: false                    // true muestra la etiqueta "Destacado"
}
```

Reglas para que no se rompa:

- Cada bloque termina en `}` y los bloques se separan con **coma**. El último puede
  llevar coma o no.
- Los textos van entre comillas dobles `"así"`. Si un texto lleva comillas dentro,
  usa comillas simples: `"Apartamento 'listo para mudarse'"`.
- `precio` es un número: `65000`, no `"65.000"` ni `$65.000`.
- El `id` no se repite entre inmuebles (sirve para la lista del visitante).

Los filtros de tipo se arman solos con los tipos que existan en la lista.

---

## 4. Fotos

Dos formas:

1. **Archivo local (recomendado):** guarda la foto en la carpeta `img/` y escribe la
   ruta en `fotos`: `"img/mi-foto.jpg"`. La primera foto de la lista es la principal.
2. **Enlace:** pega la dirección completa de una imagen publicada, por ejemplo
   `"https://..."`.

Recomendaciones: horizontal, 1200 × 900 px aproximadamente, menos de 400 KB por foto
(se puede comprimir en <https://squoosh.app>). Si una foto falta, la tarjeta se ve
igual pero con el espacio vacío.

Las fotos que trae este catálogo son de demostración, tomadas de
[Unsplash](https://unsplash.com) (licencia libre de uso comercial). Se reemplazan por
las fotos reales de cada inmueble.

---

## 5. WhatsApp, nombre y textos

Al comienzo de `inmuebles.js`, en el bloque `marca`:

```js
marca: {
  nombre: "Geraldine Barrios",
  rol: "Asesora inmobiliaria",
  sello: "GB",                       // iniciales del cuadro de la cabecera
  whatsapp: "",                      // número que recibe la lista (ver abajo)
  telefono: "",                      // como se muestra en pantalla
  simboloMoneda: "$",
  portada: { ... },                  // foto, etiqueta, título y bajada de la portada
  pie: "..."                         // nota legal del pie
}
```

**El número de WhatsApp es lo primero que hay que cambiar.** Va con código de país y
**solo números**, sin `+` ni espacios: `584121234567`. Mientras esté vacío (`""`), el
botón abre WhatsApp con la lista escrita y el visitante elige a quién enviarla (así
viene la demostración). Con el número puesto, la lista le llega directo a esa persona.
Ese número lo usan el botón del pie, la ficha de cada inmueble y la lista completa.
`telefono` es solo el texto que se muestra al pie; puede quedar vacío.

**Rangos del filtro de precio:** en `rangosPrecio`, cada línea es una opción del
selector. `max: null` significa "sin tope".

```js
{ etiqueta: "Hasta $50.000", min: 0, max: 50000 },
```

---

## 6. Cómo funciona la lista

- El visitante toca un inmueble, ve la ficha con galería y lo agrega a **Mi lista**.
- La lista queda guardada en su teléfono (si cierra el navegador, sigue ahí).
- **Enviar por WhatsApp** abre WhatsApp con un mensaje ya escrito:

  ```
  Hola Geraldine, me interesan estos inmuebles de tu catálogo:

  1. Apartamento luminoso en El Cafetal (El Cafetal) — $78.000
  2. Apartamento con vista en Los Chorros (Los Chorros) — $148.000

  Total referencial: $226.000

  ¿Podemos coordinar una visita?
  ```

- El mensaje sale desde el WhatsApp del visitante hacia el número configurado. No hay
  pagos, ni cuentas, ni datos guardados en ningún servidor.

---

## 7. Publicarlo

**GitHub Pages (gratis, lo más rápido):**

1. Sube esta carpeta a un repositorio.
2. *Settings → Pages → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save*.
3. En un par de minutos queda en `https://<usuario>.github.io/<repositorio>/`.

**Cualquier hosting o VPS:** sube el contenido de la carpeta a la raíz del sitio
(la que sirve `index.html`). No hace falta PHP, Node ni base de datos.

**Dominio propio:** en el hosting, apunta el dominio a la carpeta del catálogo; si es
GitHub Pages, agrega el dominio en *Settings → Pages → Custom domain* y crea el
registro CNAME en el DNS.

---

## 8. Notas

- Los ocho inmuebles que vienen cargados son **de ejemplo**, con datos inventados y
  fotos de Unsplash. Antes de publicar, reemplázalos por los reales y pon el número de
  WhatsApp del asesor.
- Los precios se muestran tal como se cargan; la nota del pie aclara que están en
  dólares y pueden cambiar.
- Probado en Chrome, Safari y Firefox, en teléfono y escritorio.
