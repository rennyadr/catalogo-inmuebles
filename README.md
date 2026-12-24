# Catálogo de inmuebles · Geraldine Barrios

Catálogo web de inmuebles en venta y alquiler. Cada inmueble tiene su ficha, su
código corto y su botón de WhatsApp con el mensaje ya escrito. El visitante
también puede armar una lista durante la visita y enviarla completa en un solo
mensaje. En la página no se cobra nada: el pago se coordina después por WhatsApp.

Hecho en HTML, CSS y JavaScript puro. No necesita instalación, ni base de datos,
ni compilación.

**Sitio publicado:** <https://rennyadr.github.io/catalogo-inmuebles/>

---

## 1. Ver la página

- **Rápido:** abre `index.html` con doble clic.
- **Igual que en internet:** dentro de la carpeta, ejecuta `python3 -m http.server 8000`
  y abre <http://localhost:8000>.

Todo el contenido se carga desde `inmuebles.js`, así que la página funciona
incluso abriendo el archivo directamente. Para ver la maqueta 3D usa el servidor
local o GitHub Pages. Al abrir el HTML como archivo, el navegador puede bloquear
los módulos de Three.js y mostrar solo las fotos.

---

## 2. Qué hay en cada archivo

```
catalogo-inmuebles/
├── index.html        Estructura de la página (no hace falta tocarlo)
├── inmuebles.js      ← ACÁ SE EDITAN LOS INMUEBLES Y LOS TEXTOS
├── estilos.css       Colores, tipografía y diseño
├── app.js            Filtros, ficha, enlace directo y lista de WhatsApp
├── recorrido/        Maqueta de GB-112, controles y Three.js
├── img/              Fotos propias de los inmuebles
└── README.md         Este archivo
```

Para el día a día **solo se toca `inmuebles.js`**.

---

## 3. Agregar un inmueble

Copia un bloque completo del listado, pégalo debajo del último y cambia los
datos. Recuerda la coma entre bloques y que el último no lleva.

```js
{
  id: "gb-112",                 // interno, no se muestra
  codigo: "GB-112",             // el código corto que sí se ve y va en WhatsApp
  titulo: "Apartamento en Los Palos Grandes",
  tipo: "Apartamento",
  operacion: "Venta",           // "Venta" o "Alquiler"
  estado: "Disponible",         // ver la tabla de abajo
  precio: 95000,                // solo el número, sin puntos ni símbolo
  habitaciones: 2,
  banos: 2,
  metros: 85,
  zona: "Los Palos Grandes",
  ciudad: "Caracas",
  descripcion: "Dos habitaciones, balcón y un puesto de estacionamiento.",
  fotos: [
    "img/los-palos-grandes-1.jpg",
    "img/los-palos-grandes-2.jpg"
  ],
  destacado: false
}
```

Las fotos propias van en la carpeta `img/` y se escriben como
`"img/nombre-de-la-foto.jpg"`. También acepta enlaces de internet.
La primera foto de la lista es la que sale en la tarjeta.

---

## 4. Estados del inmueble

| `estado`        | Lo que ve el visitante | Botón de WhatsApp |
| --------------- | ---------------------- | ----------------- |
| `Disponible`    | Sello verde            | Activo            |
| `Reservado`     | Sello naranja          | Apagado           |
| `Vendido`       | Sello gris             | Apagado           |
| `Alquilado`     | Sello gris             | Apagado           |
| `No disponible` | Sello gris             | Apagado           |

Cuando un inmueble deja de estar disponible, cambia solo esa línea. No hay que
borrar el bloque ni tocar nada más: la tarjeta queda marcada, el botón de
WhatsApp se apaga y el inmueble se va al final del catálogo.

Los inmuebles disponibles salen primero, después los destacados y luego los
demás por precio.

---

## 5. Venta o alquiler

El campo `operacion` separa el catálogo: el visitante puede ver todo, solo venta
o solo alquiler. Los precios de alquiler se muestran con "al mes" y los rangos
del filtro de precio cambian según la operación elegida (se editan en
`rangosPrecio`, que tiene una lista para `venta`, una para `alquiler` y una para
`todas`).

---

## 6. Enlace directo de un inmueble

Cada inmueble tiene su propia dirección. Si el código es `GB-101`, el enlace es:

```
https://rennyadr.github.io/catalogo-inmuebles/#/i/GB-101
```

Ese enlace abre el catálogo con la ficha de ese inmueble ya abierta, así que
sirve para mandarlo por WhatsApp, Instagram o donde sea. Dentro de la ficha hay
un botón **Copiar** que copia el enlace exacto.

Arriba a la izquierda de la ficha está el botón **Regresar** (con una flecha).
Cierra la ficha, borra el código de la dirección y deja al visitante en la
grilla del catálogo, sin que tenga que usar el botón atrás del navegador. El
botón se ve igual en teléfono y en computadora, y la barra queda fija arriba
mientras se recorre la ficha.

Si cambias el `codigo` de un inmueble, cambia también su enlace. Los enlaces
viejos dejan de funcionar.

---

## 7. El mensaje de WhatsApp

El número que recibe los mensajes está en `marca.whatsapp` dentro de
`inmuebles.js`. Ahora mismo es **584127059771**.

Cada inmueble arma su propio mensaje con el código, el título, la zona y el
precio:

```
Hola Geraldine, me interesa este inmueble de tu catálogo:

Código: GB-101
Apartamento luminoso en El Cafetal
Zona: El Cafetal, Caracas
Precio: $78.000 (venta)

¿Sigue disponible para una visita?
```

La lista completa se envía aparte, numerada y con el total (un total para venta
y otro para alquiler si la lista mezcla los dos).

---

## 8. La lista del visitante

La lista vive **solo en memoria, durante la visita**. Si el visitante recarga la
página o la cierra, la lista se vacía. No se guarda nada en el navegador del
visitante: no hay `localStorage`, ni cookies, ni claves dentro del código.

---

## 9. Fotos con carga diferida

Las fotos no se descargan todas al abrir la página. Cada foto se pide cuando
la tarjeta se acerca a la pantalla (unos 500 px antes de que se vea) y, dentro
de la ficha, cuando la miniatura entra en pantalla. Al abrir la ficha solo se
pide la foto grande y las miniaturas que se ven.

Mientras una foto llega, en su lugar se ve un fondo claro con un brillo suave.
El espacio ya está reservado, así que la página no salta cuando las fotos
aparecen. En teléfono con datos móviles esto ahorra la mayor parte de la
descarga: la primera pantalla pide solo la portada y las primeras tarjetas.

Si algún día una foto no carga, el espacio queda con el fondo claro y el texto
alternativo, sin romper la tarjeta.

Los enlaces de las fotos siguen siendo los mismos de `fotos`. Las de Unsplash
se piden al tamaño que se muestra: 800 px en la tarjeta, 200 px en las
miniaturas y 1400 px en la foto grande de la ficha.

---

## 10. Bloque de la asesora y redes sociales

Debajo del catálogo hay un bloque de presentación con el nombre, el cargo y los
iconos de contacto. Se edita en `marca.presentacion` dentro de `inmuebles.js`:

```js
presentacion: {
  etiqueta: "Tu asesora",
  nombre: "Geraldine Barrios",
  cargo: "Asesora inmobiliaria de Re/Max VIP Chacao",
  sello: "GB",
  nota: "Acompaño la compra, la venta y el alquiler de inmuebles en Caracas y Miranda. …",
  redes: {
    whatsapp: "584127059771",
    instagram: "https://www.instagram.com/geraldine.remaxvip/",
    tiktok: "https://www.tiktok.com/@geraldine.remaxvip"
  }
}
```

- **Los iconos aparecen solo si el enlace está puesto.** Si `instagram` o
  `tiktok` están en `""`, esos botones no salen en la página; no queda hueco ni
  icono apagado.
- **Se pega el enlace completo**, por ejemplo
  `"https://www.instagram.com/usuario"`. No hace falta el usuario solo, y el
  catálogo no arma direcciones por su cuenta: si el texto no empieza por
  `http://` o `https://`, ese icono no se muestra.
- **WhatsApp** sale del número en `redes.whatsapp` (solo dígitos, con código de
  país). Si se deja vacío, se usa `marca.whatsapp`.
- **`nota`** es el texto corto de presentación. Si se deja vacía, no se muestra.
- **`etiqueta`, `nombre`, `cargo` y `sello`** son textos; si se quitan, se usan
  los de la marca.

Ahora mismo están puestos Instagram y TikTok de Geraldine. Si algún día cambia
un usuario, se cambia ese enlace y el icono sigue igual; si se borra, el icono
desaparece.

---

## 11. Publicar los cambios

1. Edita `inmuebles.js` en GitHub (botón del lápiz) o en tu computadora.
2. Guarda el cambio con el botón verde **Commit changes**.
3. GitHub Pages publica solo, en un minuto o dos. Recarga el enlace con
   `Ctrl + F5` para ver la versión nueva.

Si trabajas en tu computadora con git:

```bash
git add inmuebles.js
git commit -m "Agrego apartamento en Los Palos Grandes"
git push
```

---

## 12. Qué no tiene esta página, a propósito

- **No hay panel de administración** ni contraseña dentro del código. Los datos
  se editan en `inmuebles.js`, a la vista, sin claves que se puedan filtrar.
- **No guarda nada en el navegador.** Ni inmuebles, ni lista, ni preferencias.
- **No hay pagos.** Todo se coordina por WhatsApp.

El sitio es público: cualquiera con el enlace puede verlo, igual que una vitrina.


## Recorrido virtual de GB-112

En la tarjeta y en la ficha, **Recorrido virtual** abre una maqueta orientativa
construida a partir de las fotos. Las dimensiones, las conexiones entre ambientes
y las posiciones de los elementos son aproximadas. Para corregirlas con un plano,
edita la geometría en `recorrido/modelo.js` y los puntos de vista en
`recorrido/visita.js`.

- **Maqueta 3D** permite girar el apartamento y entrar en cada ambiente numerado.
- En **Recorrer**, arrastra para mirar, usa las flechas de la pantalla o del teclado
  para moverte. También funcionan WASD para caminar y Q/E para girar.
- **Fotos** muestra las imágenes originales del ambiente. Cambia de foto con
  las flechas o deslizando el dedo. Los exteriores solo tienen fotos.
- Cierra con la X o con Esc para volver al catálogo o a la ficha.

La propiedad opcional `recorrido` de `inmuebles.js` indica el HTML local del
recorrido. Omite esa propiedad en fichas que carezcan de maqueta propia.
La versión local de Three.js (0.169.0, licencia MIT en `recorrido/vendor`)
solo se solicita al abrir la visita. Si WebGL 2 no está disponible se abre
la galería fotográfica.
