import * as T from "./vendor/three.module.min.js";
import { buildApartment, roomAt } from "./modelo.js";

export function createViewer(canvas, pins, pad, onRoom) {
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight(0xfffbf3, 0xf2eae1, 2.2));
  const sun = new T.DirectionalLight(0xfff8e7, 1.66);
  sun.position.set(6, 10, 4);
  scene.add(sun);
  const { cutaway, obstacles } = buildApartment(scene);
  const plan = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  const eye = new T.PerspectiveCamera(76, 1, .035, 50);
  eye.rotation.order = "YXZ";
  const center = new T.Vector3(5.4, .42, 4.65);
  const point = new T.Vector3();
  const held = new Set();
  const clamp = T.MathUtils.clamp;
  let mode, yaw, pitch, width, height, frame, previous;

  // Renderizar solo al cambiar la vista o mientras se camina.
  function render() {
    if (!width || !height || mode === "photo") return;
    if (mode === "plan") {
      plan.position.setFromSphericalCoords(26, Math.PI / 2 - pitch, yaw).add(center);
      plan.lookAt(center);
      plan.updateMatrixWorld();
      for (const {position:[x,z], element} of pins) {
        point.set(x, .56, z).project(plan);
        element.style.left = (point.x + 1) * 50 + "%";
        element.style.top = (1 - point.y) * 50 + "%";
      }
      renderer.render(scene, plan);
    } else {
      eye.rotation.set(pitch, -yaw, 0);
      renderer.render(scene, eye);
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    eye.aspect = width / height;
    eye.updateProjectionMatrix();
    const half = Math.max(7.35 / eye.aspect, height < 330 && width < 510 ? 9.5 : 7.32);
    plan.top = half;
    plan.bottom = -half;
    plan.right = half * eye.aspect;
    plan.left = -plan.right;
    plan.updateProjectionMatrix();
    render();
  }
  new ResizeObserver(resize).observe(canvas);

  function stop() {
    held.clear();
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function show(view, start, resume = false) {
    stop();
    mode = view;
    if (mode === "photo") return;
    const overview = mode === "plan";
    cutaway(overview);
    if (overview) {
      yaw = -.35;
      pitch = 1.04;
      plan.zoom = 1;
    } else if (!resume) {
      const [x, z, direction] = start;
      eye.position.set(x, 1.52, z);
      eye.fov = canvas.clientHeight > canvas.clientWidth ? 93 : 76;
      yaw = T.MathUtils.degToRad(direction);
      pitch = start[3] ?? -.18;
    }
    resize();
  }

  function zoom(factor) {
    if (mode === "plan") {
      plan.zoom = clamp(plan.zoom * factor, .75, 1.8);
      plan.updateProjectionMatrix();
    } else {
      eye.fov = clamp(eye.fov / factor, 44, 104);
      eye.updateProjectionMatrix();
    }
    render();
  }
  let drag;
  canvas.addEventListener("pointerdown", e => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  });
  canvas.addEventListener("lostpointercapture", () => drag = null);
  canvas.addEventListener("pointermove", e => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
    drag = [e.clientX, e.clientY];
    yaw -= dx * (mode === "plan" ? .008 : .005);
    pitch = mode === "plan" ? clamp(pitch + dy * .005, .56, 1.53) : clamp(pitch + dy * .005, -1.42, 1.42);
    render();
  });
  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * .001));
  }, {passive:false});

  // Resolver los dos ejes por separado para deslizarse junto a las paredes.
  function blocked(x, z) {
    return x < .19 || z < .19 || x > 10.61 || z > 9.11 ||
      obstacles.some(([x1,z1,x2,z2]) => x > x1 && x < x2 && z > z1 && z < z2);
  }
  function move(time) {
    frame = 0;
    if (!held.size || mode !== "walk") return;
    const dt = clamp((time - previous) / 1000, 0, .05);
    previous = time;
    const forward = held.has("up") - held.has("down");
    const side = held.has("right") - held.has("left");
    const step = 1.85 * dt / (Math.hypot(forward, side) || 1);
    const pos = eye.position;
    const x = pos.x + (forward * Math.sin(yaw) + side * Math.cos(yaw)) * step;
    const z = pos.z + (side * Math.sin(yaw) - forward * Math.cos(yaw)) * step;
    if (!blocked(x, pos.z)) pos.x = x;
    if (!blocked(pos.x, z)) pos.z = z;
    const index = roomAt(pos.x, pos.z);
    if (index != null) onRoom(index);
    render();
    frame = requestAnimationFrame(move);
  }
  function press(key) {
    held.add(key);
    if (frame) return;
    previous = performance.now() - 50;
    move(performance.now());
  }
  const keys = {ArrowUp:"up",ArrowLeft:"left",ArrowDown:"down",ArrowRight:"right",w:"up",a:"left",s:"down",d:"right"};
  window.addEventListener("keydown", e => {
    if (mode === "photo" || e.altKey || e.ctrlKey || e.metaKey) return;
    if (mode === "plan" && e.key.startsWith("Arrow")) {
      e.preventDefault();
      yaw += (Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft")) * .1;
      pitch = clamp(pitch + (Number(e.key === "ArrowUp") - Number(e.key === "ArrowDown")) * .08, .56, 1.53);
      render();
      return;
    }
    if (mode !== "walk") return;
    if (e.key === "q" || e.key === "e") {
      yaw += e.key === "q" ? -.12 : .12;
      render();
      return;
    }
    if (!keys[e.key]) return;
    e.preventDefault();
    press(keys[e.key]);
  });
  window.addEventListener("keyup", e => held.delete(keys[e.key]));
  window.addEventListener("blur", stop);
  for (const button of pad.children) {
    const key = button.dataset.move;
    button.onpointerdown = e => {
      button.setPointerCapture(e.pointerId);
      press(key);
    };
    button.onlostpointercapture = () => held.delete(key);
    button.oncontextmenu = e => e.preventDefault();
    button.onclick = e => {
      if (e.detail === 0) {
        press(key);
        setTimeout(() => held.delete(key), 175);
      }
    };
  }
  return {show, zoom};
}
