(() => {
  "use strict";
  // Coordenadas de la maqueta en el suelo y ángulo inicial en grados.
  const rooms = [
    { name: "Sala comedor", photos: [2, 3, 4], pin: [4.5, 7.7], start: [1.1, 7.6, 87] },
    { name: "Cocina", photos: [6, 5, 7], pin: [1.35, 2.65], start: [1.55, 5.1, -4] },
    { name: "Hab. principal", photos: [8, 9], pin: [5.53, 1.35], start: [6.06, 2.68, -11] },
    { name: "Baño principal", photos: [15], pin: [3.55, 1.1], start: [4.23, 1.85, -24, -.46] },
    { name: "Habitación 2", photos: [10, 11], pin: [9.1, 2], start: [7.94, 3.52, 38] },
    { name: "Habitación 3", photos: [13, 12], pin: [8.88, 5.8], start: [7.21, 5.06, 104] },
    { name: "Baño común", photos: [14], pin: [3.93, 3.52], start: [5.09, 3.86, -59, -.48] },
    { name: "Fachada", photos: [1] },
    { name: "Estacionamiento", photos: [16] },
    { name: "Parque cercano", photos: [17, 18] }
  ];
  const $ = selector => document.querySelector(selector);
  const imagePath = n => '../img/apto-lomas-avila-' + String(n).padStart(2, '0') + '.jpg';
  const pins = [], tiles = [];
  let viewer, mode = "plan", current = 0, photo = 0, unavailable = false;

  function closeTour(e) {
    const modal = window.frameElement?.closest("dialog");
    if (modal) {
      e.preventDefault();
      modal.close();
    } else if (e.key === "Escape") location.href = $("#exit").href;
  }
  $("#exit").onclick = closeTour;
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeTour(e);
    if (mode !== "photo") return;
    if (e.key === "ArrowLeft") nextPhoto(-1);
    if (e.key === "ArrowRight") nextPhoto(1);
  });

  rooms.forEach(({name, photos, pin}, i) => {
    const tile = document.createElement("button");
    tile.innerHTML = '<img alt=""><span></span>';
    tile.firstChild.src = imagePath(photos[0]);
    tile.lastChild.textContent = (pin ? (i + 1) + ". " : "") + name;
    tile.onclick = () => select(i);
    $("#rooms").append(tile);
    tiles.push(tile);
    if (!pin) return;
    const marker = document.createElement("button");
    marker.className = "pin";
    marker.setAttribute("aria-label", "Entrar en " + name);
    marker.innerHTML = '<b>' + (i + 1) + '</b><span>' + name + '</span>';
    marker.onclick = () => { select(i); $("canvas").focus(); };
    $("#pins").append(marker);
    pins.push({element: marker, position: pin});
  });

  function highlight(index) {
    current = index;
    $("h2").textContent = mode === "plan" ? "Ambientes" : rooms[current].name;
    tiles.forEach((tile, i) => tile.setAttribute("aria-pressed", mode !== "plan" && current === i));
    if (mode !== "plan") tiles[current].scrollIntoView({block:"nearest", inline:"nearest"});
  }

  let pausedRoom;
  function show(view, index = current, offset = 0) {
    if (unavailable) view = "photo";
    if (view === "walk" && !rooms[index].start) index = 0;
    if (mode === "walk" && view === "photo" && viewer) pausedRoom = current;
    const resume = view === "walk" && mode === "photo" && pausedRoom === index;
    if (view !== "photo") pausedRoom = undefined;
    mode = document.body.dataset.mode = view;
    document.querySelectorAll("[data-view]").forEach(b => b.setAttribute("aria-pressed", b.dataset.view === mode));
    highlight(index);
    const room = rooms[current];
    $("#tip").textContent = mode === "plan" ? "Arrastra para girar · Toca un número para entrar" :
      mode === "walk" ? "Arrastra para mirar · Usa las flechas para caminar" :
      unavailable ? "Vista 3D no disponible en este navegador" : "Fotos reales del inmueble y su entorno";
    if (mode === "photo") {
      photo = offset;
      $("#picture").src = imagePath(room.photos[photo]);
      $("#picture").alt = room.name + ", vista " + (photo + 1);
      $("#counter").textContent = room.name + " · " + (photo + 1) + " / " + room.photos.length;
    }
    viewer?.show(mode, room.start, resume);
  }

  function select(i) { show(mode === "photo" || !rooms[i].start ? "photo" : "walk", i); }
  function nextRoom(delta) {
    const index = mode === "plan" ? (delta > 0 ? 0 : rooms.length - 1) :
      (current + delta + rooms.length) % rooms.length;
    select(index);
  }
  function nextPhoto(delta) {
    const offset = photo + delta;
    if (offset >= 0 && offset < rooms[current].photos.length) show("photo", current, offset);
    else {
      const index = (current + delta + rooms.length) % rooms.length;
      show("photo", index, delta > 0 ? 0 : rooms[index].photos.length - 1);
    }
  }

  $("#previous").onclick = () => nextPhoto(-1);
  $("#next").onclick = () => nextPhoto(1);
  $("#back").onclick = () => nextRoom(-1);
  $("#forward").onclick = () => nextRoom(1);
  $("#reset").onclick = () => show(mode);
  $("#plus").onclick = () => viewer?.zoom(1.17);
  $("#minus").onclick = () => viewer?.zoom(1 / 1.17);
  document.querySelectorAll("[data-view]").forEach(b => b.onclick = () => show(b.dataset.view));
  let swipe;
  $("#picture").addEventListener("touchstart", e => { swipe = e.touches[0].clientX; }, {passive:true});
  $("#picture").addEventListener("touchend", e => {
    const dx = swipe - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 50) nextPhoto(Math.sign(dx));
  });

  function fallback() {
    unavailable = true;
    $('[data-view="plan"]').hidden = $('[data-view="walk"]').hidden = true;
    show("photo", current, mode === "photo" ? photo : 0);
  }
  show("plan");
  $("canvas").addEventListener("webglcontextlost", fallback);
  import("./escena.js").then(({createViewer}) => {
    viewer = createViewer($("canvas"), pins, $("#pad"), i => {
      if (mode === "walk" && current !== i) highlight(i);
    });
    $("#notice").hidden = true;
    show(mode, current, photo);
  }).catch(fallback);
})();
