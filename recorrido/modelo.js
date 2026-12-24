import * as T from "./vendor/three.module.min.js";

// Esquema orientativo a partir de las vistas de GB-112. No es un levantamiento.
const width = 10.8, depth = 9.3, height = 2.68;
export function roomAt(x, z) {
  if (x < 2.65 && z < 5.5) return 1;
  if (x > 7.55 && z < 4.1) return 4;
  if (x > 6.9 && z >= 4.1 && z < 7.35) return 5;
  if (z < 2.2 && x < 4.45) return 3;
  if (z >= 2.2 && z < 4.4 && x < 5.35) return 6;
  if (z < 2.95) return 2;
  if (z < 5.5 && x > 5.35) return null; // distribuidor
  return 0;
}

function texture(w, h, draw) {
  const surface = document.createElement("canvas");
  surface.width = w;
  surface.height = h;
  draw(surface.getContext("2d"), w, h);
  const map = new T.CanvasTexture(surface);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Baldosas y sombras de contacto en una sola textura, incluso en móviles.
function floorMap(obstacles) {
  return texture(1728, 1488, ctx => {
    ctx.scale(160, 160);
    function tiles(x, z, w, d, size, color) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, z, w, d);
      ctx.clip();
      ctx.fillStyle = "#999793";
      ctx.fillRect(x, z, w, d);
      for (let a = x; a < x + w; a += size) {
        for (let b = z; b < z + d; b += size) {
          ctx.fillStyle = color;
          ctx.fillRect(a, b, size - .006, size - .006);
          ctx.fillStyle = "rgba(73,63,58," + (.033 + Math.sin(a * 47 + b * 15) * .032) + ")";
          ctx.fillRect(a, b, size, size);
          ctx.fillStyle = "#ffffff55";
          ctx.fillRect(a, b, size, .006);
        }
      }
      ctx.restore();
    }
    tiles(0, 0, width, depth, .4, "#dadce0");
    tiles(0, 0, 2.65, 5.5, .33, "#f0dabd");
    tiles(2.65, 0, 1.8, 2.2, .29, "#f4ede5");
    tiles(2.65, 2.2, 2.7, 2.2, .29, "#f4ede5");
    for (const [x, z] of [[10.6,8.35],[10.6,5.5],[10.6,1.6],[5.4,0],[1.45,0]]) {
      const light = ctx.createRadialGradient(x,z,0,x,z,2.65);
      light.addColorStop(0,"#fffbedb0");
      light.addColorStop(1,"#fffbed00");
      ctx.fillStyle = light;
      ctx.fillRect(x-3,z-3,6,6);
    }
    // Luz tamizada por las rejas.
    for (const [z,len] of [[7.55,1.55],[.96,.91],[4.78,.89]]) {
      ctx.save();
      ctx.transform(1,.1,0,1,0,-1.06);
      for (let i=0; i<11; i++) {
        ctx.fillStyle = "rgba(255,248,217," + (.15+i*.022) + ")";
        ctx.fillRect(8.6+i*.19,z,.171,len);
      }
      ctx.restore();
    }
    ctx.fillStyle = "#463420";
    for (const [x1,z1,x2,z2] of obstacles) {
      for (const [blur, alpha] of [[60,.36],[15,.48]]) {
        ctx.shadowBlur = blur;
        ctx.shadowColor = "rgba(58,41,29," + alpha + ")";
        ctx.shadowOffsetX = 2000;
        ctx.fillRect(x1+.14-12.5,z1+.14,x2-x1-.28,z2-z1-.28);
      }
    }
  });
}

export function buildApartment(scene) {
  const obstacles = [];
  const shell = new T.Group(), inside = new T.Group(), base = new T.Group(), glass = new T.Group();
  scene.add(shell, inside, base, glass);
  const white = 0xfffdf8, plaster = 0xf4f1ed, trim = 0xf3d59a, grey = 0xa4a5a9;
  const brass = 0xbc9050, metal = 0x84817b, porcelain = 0xfffdfc;
  const cube = new T.BoxGeometry(), oval = new T.SphereGeometry(.5, 28, 16);
  const tube = new T.CylinderGeometry(.5,.5,1,24);
  const lit = new T.MeshStandardMaterial({roughness:.82});
  const glow = new T.MeshBasicMaterial();
  const batches = new Map();
  const transform = new T.Object3D();
  // Agrupar las piezas repetidas por geometría y visibilidad.
  function piece(group, color, x, y, z, w, h, d, geometry=cube, material=lit) {
    const key = [group.id,geometry.id,material.id].join("-");
    if (!batches.has(key)) batches.set(key, {group, geometry, material, items:[]});
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    batches.get(key).items.push([transform.matrix.clone(), new T.Color(color)]);
  }
  function barrier(x,z,w,d) {
    obstacles.push([x-w/2-.14,z-d/2-.14,x+w/2+.14,z+d/2+.14]);
  }
  function solid(group, color, x,y,z,w,h,d) {
    piece(group,color,x,y,z,w,h,d);
    barrier(x,z,w,d);
  }

  // Degradados suaves en los bordes para dar profundidad a cada paño.
  function finish(tiled) {
    const map = texture(512,512,(ctx,w,h) => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0,0,w,h);
      if (tiled) {
        ctx.fillStyle="#d8d4cc";
        for (let i=0;i<512;i+=51.2) {
          ctx.fillRect(i,0,1.3,h);
          ctx.fillRect(0,i,w,1.3);
        }
      }
      for (const gradient of [ctx.createLinearGradient(0,0,0,h),ctx.createLinearGradient(0,0,w,0)]) {
        gradient.addColorStop(0,"#5941253b");
        gradient.addColorStop(.14,"#59412504");
        gradient.addColorStop(.35,"#59412501");
        gradient.addColorStop(.84,"#503a2906");
        gradient.addColorStop(1,"#503a2938");
        ctx.fillStyle = gradient;
        ctx.fillRect(0,0,w,h);
      }
    });
    return new T.MeshStandardMaterial({map});
  }
  const painted = finish(false), tiled = finish(true);
  // Paredes paralelas a X o Z, con huecos transitables y marcos.
  function wall(axis, line, a, b, color=plaster, opening) {
    const alongX = axis === "x";
    const coords = (p,y,len,h,t) => alongX ? [p,y,line,len,h,t] : [line,y,p,t,h,len];
    function segment(lo,hi) {
      if (hi <= lo) return;
      const mid = (lo + hi)/2, len = hi - lo;
      const [x,y,z,w,h,d] = coords(mid,height/2,len,height,.12);
      const tileWall = (x <= 2.65 && z < 5.5 || x < 5.35 && z < 4.4 && z >= 2.2 ||
        x <= 4.45 && z < 2.2);
      piece(shell,color,x,y,z,w,h,d,cube,tileWall ? tiled : painted);
      barrier(x,z,w,d);
      piece(base,grey,...coords(mid,.052,len,.105,.145));
      piece(shell,0xfffaf0,...coords(mid,height+.008,len,.016,.123));
    }
    if (!opening) return segment(a,b);
    const [lo, hi, frame=trim] = opening;
    segment(a,lo);
    segment(hi,b);
    for (const p of [lo, hi]) piece(shell,frame,...coords(p,1.06,.06,2.12,.157));
    piece(inside,color,...coords((lo+hi)/2,2.4,hi-lo,.56,.12));
    piece(inside,frame,...coords((lo+hi)/2,2.12,hi-lo,.065,.157));
  }
  wall("x",0,0,2.65);
  wall("x",0,2.65,4.45);
  wall("x",0,4.45,7.55);
  wall("x",0,7.55,width);
  wall("z",0,0,5.5);
  wall("z",0,5.5,depth);
  wall("x",depth,0,width,0xeac88a);
  wall("z",width,0,depth);
  wall("z",2.65,0,2.2);
  wall("z",2.65,2.2,4.4);
  wall("z",2.65,4.4,5.5);
  wall("x",5.5,0,2.65,plaster,[1.44,2.37]);
  wall("z",4.45,0,2.2,plaster,[1,1.97]);
  wall("x",2.2,2.65,5.35);
  wall("z",5.35,2.2,4.4,plaster,[3.06,4.08]);
  wall("x",2.95,5.35,7.55,plaster,[5.55,6.54]);
  wall("x",4.4,2.65,5.35);
  wall("z",5.35,4.4,5.5);
  wall("x",5.5,5.35,6.9,grey,[5.52,6.73,grey]);
  wall("z",7.55,0,4.1,plaster,[3.06,3.99]);
  wall("z",6.9,4.1,7.35,plaster,[4.39,5.33]);
  wall("x",4.1,6.9,width);
  wall("x",7.35,6.9,width,0xb6b6b8);

  // Ventanas con luz difusa y rejas horizontales como las de las fotos.
  function windowAt(east, mid, length, low, high) {
    function pane(color, u, y, size, h, t, offset, material=lit) {
      const pos = east ? [width-offset,y,mid+u,t,h,size] : [mid+u,y,offset,size,h,t];
      piece(inside,color,...pos,cube,material);
    }
    pane(0xfffbee,0,(low+high)/2,length,high-low,.02,.08,glow);
    for (const i of [-1,1]) pane(0x55483d,i*length/2,(low+high)/2,.045,high-low,.05,.105);
    for (let y=low; y<=high; y+=.146) pane(0x514c49,0,y,length,.013,.02,.12);
    pane(0x564940,0,high,length,.044,.08,.115);
    pane(0xd4c3a8,0,low,length+.08,.055,.22,.14);
    piece(glass,0x92c1c7,...(east ? [width-.079,.54,mid,.05,.9,length] : [mid,.54,.079,length,.9,.05]));
  }
  windowAt(true,8.33,1.72,.78,2.37);
  windowAt(true,1.39,.95,.25,2.4);
  windowAt(true,5.25,.98,.25,2.4);
  windowAt(false,5.18,1.05,.28,2.39);
  windowAt(false,1.32,2.37,1,2.39);

  // Entrada, apliques y equipos de aire.
  piece(shell,0xe4d2ac,.82,1.08,9.218,1,2.16,.06);
  piece(inside,0x5d5144,1.19,1,9.16,.085,.085,.09,oval);
  for (const x of [2.32,6.65]) {
    piece(inside,metal,x,2.04,9.21,.19,.19,.055,oval);
    piece(inside,white,x,2.04,9.17,.16,.16,.055,oval,glow);
  }
  for (const [x,z] of [[8.64,9.1],[8.4,7.15]]) {
    piece(inside,white,x,2.16,z,1.05,.32,.23);
    piece(inside,0x525355,x,2.06,z-.12,.94,.025,.012);
    piece(inside,0x293b58,x+.34,2.24,z-.12,.14,.042,.012);
  }

  // Clósets de puertas dobles y cortina del dormitorio principal.
  function closet(x,z,n,front) {
    const len = n*.42;
    solid(shell,0xcbbda9,x,1.14,z,len,2.28,.58);
    for (let i=0;i<n;i++) {
      const u = x-len/2+.21+i*.42;
      piece(shell,0xffefd7,u,1.15,z+front*.3,.411,2.22,.048);
      piece(shell,metal,u+(i%2 ? -.16 : .16),1.1,z+front*.344,.018,.15,.036);
    }
  }
  closet(8.83,.36,4,1);
  closet(8.31,4.46,4,1);
  solid(shell,0xcbbda9,7.19,1.14,1.4,.58,2.28,2.46);
  for (let i=0;i<6;i++) {
    const z = .377+i*.41;
    piece(shell,0xffefd7,6.88,1.15,z,.04,2.22,.4);
    piece(shell,metal,6.84,1.1,z+(i%2 ? -.16 : .16),.034,.15,.018);
  }
  piece(inside,0x362a28,5.7,2.5,.2,2.45,.28,.25);
  for (let i=0;i<11;i++) piece(inside,i%2 ? 0x624639 : 0x493127,5.37+i*.06,1.22,.21,.11,2.35,.11,tube);

  // Cocina lineal, tope oscuro, fregadero doble y tanque de agua.
  solid(base,white,.38,.47,3.11,.63,.85,3.3);
  piece(base,0x29282b,.39,.922,3.11,.7,.07,3.37);
  for (let i=0;i<6;i++) {
    const z = 1.735 + i*.55;
    piece(base,0xe7e8eb,.708,.48,z,.023,.81,.536);
    piece(base,metal,.74,.79,z,.045,.02,.19);
    if (i===3) continue;
    piece(inside,0xe5e6eb,.25,2.04,z,.37,.79,.54);
    piece(inside,metal,.46,1.72,z,.04,.021,.19);
  }
  for (const z of [1.85,2.27]) {
    piece(base,0xc6c5c1,.42,.966,z,.46,.024,.4);
    piece(base,0x71767a,.42,.978,z,.41,.01,.35);
  }
  piece(base,metal,.21,1.08,2.06,.032,.26,.032,tube);
  piece(base,metal,.30,1.21,2.06,.21,.03,.032);
  piece(base,0x141419,.4,.968,3.5,.55,.016,.72);
  for (const z of [3.34,3.66]) for (const x of [.26,.54]) {
    piece(base,0x373638,x,.98,z,.21,.015,.21,tube);
  }
  barrier(2.11,.56,.72,.72);
  piece(shell,0xc6d7bf,2.11,.99,.56,.72,1.97,.72,tube);
  for (let j=0;j<5;j++) piece(shell,0xb4c8ac,2.11,.2+j*.39,.56,.74,.045,.74,tube);

  // Dos baños con mampara, inodoro y lavamanos.
  function bathroom(first) {
    const x = first ? 4.1 : 4.76;
    const z = first ? .32 : 2.52;
    const shower = first ? 3.27 : 3.49;
    const end = first ? 2.2 : 4.4;
    const wc = first ? 3.57 : 3.99;
    const wcZ = z;
    const facing = 1;
    solid(shell,0xc9c3b5,shower,.94,end-1.1,.038,1.88,2.05);
    for (const t of [end-2.1,end-1.1,end-.1]) piece(shell,brass,shower,.95,t,.05,1.9,.04);
    for (const h of [.06,1.88]) piece(shell,brass,shower,h,end-1.1,.05,.055,2.05);
    barrier(3,end-1.1,.65,2.05);
    barrier(x,z,.52,.43);
    piece(base,porcelain,x,.39,z,.2,.78,.21,tube);
    piece(base,porcelain,x,.8,z,.59,.22,.48,oval);
    piece(base,0xd1d0cb,x,.887,z,.4,.065,.31,oval);
    piece(base,metal,x,.94,z-.16,.045,.19,.05,tube);
    piece(inside,0x3a4456,x,1.6,z-.226,.59,.83,.05);
    piece(inside,0xb7cbd1,x,1.6,z-.19,.54,.77,.037);
    barrier(wc,wcZ+facing*.18,.46,.65);
    piece(base,porcelain,wc,.55,wcZ,.44,.43,.2);
    piece(base,porcelain,wc,.22,wcZ+facing*.25,.32,.44,.43,tube);
    piece(base,porcelain,wc,.404,wcZ+facing*.29,.44,.16,.59,oval);
  }
  bathroom(true);
  bathroom(false);

  // Losa, techo e iluminación empotrada.
  piece(base,0x978a79,width/2,-.155,depth/2,width+.15,.29,depth+.15);
  piece(inside,white,width/2,height+.07,depth/2,width,.14,depth);
  for (const [x,z] of [[1.5,1.2],[1.5,4.1],[5.27,1.6],[3.6,1],[4,3.55],[6,4.4],[8.9,2],[8.9,5.7],[2.5,7],[6.3,7.85]]) {
    piece(inside,white,x,height-.02,z,.32,.053,.32,tube,glow);
  }
  for (const {group,geometry,material,items} of batches.values()) {
    const mesh = new T.InstancedMesh(geometry, material, items.length);
    items.forEach(([matrix,color],i) => {
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,color);
    });
    group.add(mesh);
  }

  function horizontal(w,d,y,material) {
    const plane = new T.Mesh(new T.PlaneGeometry(w,d), material);
    plane.rotation.x = -Math.PI/2;
    plane.position.set(width/2,y,depth/2);
    scene.add(plane);
    return plane;
  }
  horizontal(width,depth,0,new T.MeshBasicMaterial({map:floorMap(obstacles)}));
  const shadow = horizontal(width+5,depth+5,-.31,new T.MeshBasicMaterial({
    transparent:true,
    map:texture(768,720,(ctx,w,h) => {
      ctx.fillStyle = "#372918";
      ctx.shadowColor = "#362d25aa";
      ctx.shadowBlur = 42;
      ctx.shadowOffsetY = 14;
      ctx.fillRect(122,126,w-244,h-252);
    })
  }));
  function cutaway(active) {
    inside.visible = !active;
    shadow.visible = active;
    shell.scale.y = active ? .39 : 1;
    // Las bandas de vidrio en la maqueta solo indican la posición de las ventanas.
    glass.visible = active;
  }
  return {cutaway, obstacles};
}
