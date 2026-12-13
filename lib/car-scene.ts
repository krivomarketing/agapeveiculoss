/* Cena 3D: Jeep Renegade na frente da loja e no estúdio */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { Car } from "./data";

type JeepData = {
  tex: string;
  mask: string;
  parts: { p: number[]; n: number[]; u?: number[]; i: number[] }[];
};
type Assets = { data: JeepData; map: THREE.Texture; mask: THREE.Texture };
export type ViewKey = "front" | "side" | "rear";

const img = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });

let assets: Promise<Assets> | null = null;
export function loadAssets(): Promise<Assets> {
  assets ??= (async () => {
    const data: JeepData = await (await fetch("/jeep.json")).json();
    const [texImg, maskImg] = await Promise.all([img(data.tex), img(data.mask)]);
    const map = new THREE.Texture(texImg);
    map.flipY = false;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    map.needsUpdate = true;
    const mask = new THREE.Texture(maskImg);
    mask.flipY = false;
    map.wrapS = map.wrapT = mask.wrapS = mask.wrapT = THREE.RepeatWrapping;
    mask.needsUpdate = true;
    return { data, map, mask };
  })();
  assets.catch(() => (assets = null));
  return assets;
}

/* pintura: só as áreas marcadas na máscara mudam de cor */
function buildCar(A: Assets, color: string) {
  const paint = { value: new THREE.Color(color) };
  const body = new THREE.MeshPhysicalMaterial({
    map: A.map, metalness: 0.12, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.08, side: THREE.DoubleSide,
  });
  body.onBeforeCompile = (s) => {
    s.uniforms.paint = paint;
    s.uniforms.maskMap = { value: A.mask };
    s.fragmentShader =
      "uniform vec3 paint;uniform sampler2D maskMap;\n" +
      s.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
     float mk=texture2D(maskMap,vMapUv).r;
     float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
     diffuseColor.rgb=mix(diffuseColor.rgb,paint*lum*1.12,mk);`,
      );
  };
  const plain = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide });
  const inner = new THREE.Group();
  for (const p of A.data.parts) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(p.n, 3));
    if (p.u) g.setAttribute("uv", new THREE.Float32BufferAttribute(p.u, 2));
    g.setIndex(p.i);
    inner.add(new THREE.Mesh(g, p.u ? body : plain));
  }
  inner.rotation.y = Math.PI / 2; // frente para +x
  const car = new THREE.Group();
  car.add(inner);
  return { car, paint: paint.value, body };
}

function world(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(3, 6, 4);
  scene.add(key);
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 30, 128, 128, 126);
  gr.addColorStop(0, "rgba(0,0,0,.85)");
  gr.addColorStop(0.65, "rgba(0,0,0,.45)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 3),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0;
  scene.add(sh);
  return scene;
}
function setup(r: THREE.WebGLRenderer) {
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 0.95;
  r.setClearColor(0, 0);
}

/* miniaturas dos carros que têm modelo 3D */
export function renderThumbs(A: Assets, cars: Car[]) {
  const shots: Record<number, string> = {};
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  setup(r);
  r.setSize(720, 450);
  const scene = world(r);
  const cam = new THREE.PerspectiveCamera(24, 1.6, 0.1, 50);
  cam.position.set(7.4, 2.6, 6.6);
  cam.lookAt(0, 0.85, 0);
  cars.filter((c) => c.m).forEach((c) => {
    const { car, body } = buildCar(A, c.c!);
    scene.add(car);
    r.render(scene, cam);
    shots[c.id] = r.domElement.toDataURL("image/png");
    scene.remove(car);
    body.dispose();
  });
  r.dispose();
  r.forceContextLoss();
  return shots;
}

function glow(rgb: string, size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${rgb},1)`);
  gr.addColorStop(0.18, `rgba(${rgb},.75)`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
  );
  s.scale.set(size, size, 1);
  return s;
}

export type HeroOpts = {
  A: Assets;
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  top: HTMLElement;
  photo: HTMLElement;
  shade: HTMLElement;
  bar: HTMLElement;
  onChapter: (i: number) => void;
};
export type HeroHandle = {
  setColor: (hex: string) => void;
  setView: (v: ViewKey | null) => void;
  setLights: (on: boolean) => void;
  dispose: () => void;
};

export function createHero(o: HeroOpts): HeroHandle {
  const { canvas, stage, top, photo, shade, bar } = o;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  setup(r);
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = world(r);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const { car, paint } = buildCar(o.A, "#ffffff");
  scene.add(car);

  /* faróis e lanternas: brilho colado na carroceria */
  const lamps: THREE.Sprite[] = [];
  car.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const spots: [number, number, number, string, number][] = [
    [-1, 0.93, 0.62, "225,235,255", 0.75],
    [-1, 0.93, -0.62, "225,235,255", 0.75],
    [1, 1.02, 0.7, "255,40,40", 0.55],
    [1, 1.02, -0.7, "255,40,40", 0.55],
  ];
  for (const [dir, y, z, rgb, size] of spots) {
    ray.set(new THREE.Vector3(-dir * 6, y, z), new THREE.Vector3(dir, 0, 0));
    const hit = ray.intersectObject(car.children[0], true)[0];
    if (!hit) continue;
    const g = glow(rgb, size);
    g.position.copy(hit.point);
    g.position.x -= dir * 0.07;
    g.visible = false;
    car.add(g);
    lamps.push(g);
  }

  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* momentos do scroll: azimute, elevação, distância */
  const K = [[0.72, 0.11, 12], [1.05, 0.12, 8.4], [-1.0, 0.22, 9.2], [1.57, 0.08, 10]];
  const target = new THREE.Color("#ffffff");
  const VIEWS = { front: 1.57, side: 0, rear: -1.57 };
  const scrolly = matchMedia("(min-width: 761px) and (min-height: 501px)");
  let view: number | null = null, drag = 0, dragging = false, px = 0, last = -1;

  const down = (e: PointerEvent) => { dragging = true; px = e.clientX; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (dragging) { drag -= (e.clientX - px) * (scrolly.matches ? 0.008 : 0.012); px = e.clientX; } };
  const up = () => { dragging = false; };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);

  const cur = { a: K[0][0], e: K[0][1], d: K[0][2] };
  let W = 0, H = 0, visible = true;
  const io = new IntersectionObserver((e) => (visible = e[0].isIntersecting));
  io.observe(stage);
  const clock = new THREE.Clock();
  r.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible) return;
    if (canvas.clientWidth != W || canvas.clientHeight != H) {
      W = canvas.clientWidth; H = canvas.clientHeight;
      r.setSize(W, H, false);
      cam.aspect = W / H;
    }
    const p = scrolly.matches ? Math.min(1, Math.max(0, -top.getBoundingClientRect().top / (top.offsetHeight - stage.clientHeight))) : 0;
    bar.style.width = p * 100 + "%";
    const f = p * (K.length - 1), i = Math.min(K.length - 2, Math.floor(f));
    let t = f - i;
    t = Math.min(1, Math.max(0, (t - 0.2) / 0.6));
    t = t * t * (3 - 2 * t);
    const at = (j: number) => K[i][j] + (K[i + 1][j] - K[i][j]) * t, chap = Math.round(f);
    if (chap != last) { last = chap; view = null; drag = 0; o.onChapter(chap); }
    const s = still ? 1 : 1 - Math.exp(-6 * dt);
    const az = (view ?? at(0)) + drag;
    cur.a += (az - cur.a) * s;
    cur.e += (at(1) - cur.e) * s;
    cur.d += (at(2) - cur.d) * s;
    const out = Math.min(1, Math.max(0, f / 0.6)), home = 1 - out; // 0 = na frente da loja
    photo.style.opacity = String(home);
    shade.style.opacity = String(out);
    // no celular o canvas é só a área do carro: enquadra o carro inteiro em qualquer ângulo
    const wide = scrolly.matches, narrow = cam.aspect < 1;
    const dist = !wide
      ? Math.max(6.2, 8.6 / cam.aspect)
      : cur.d * (narrow ? Math.max(1, 0.9 / cam.aspect) : 1.07 * Math.max(1, 1.75 / cam.aspect));
    cam.position.set(Math.sin(cur.a) * Math.cos(cur.e) * dist, 0.85 + Math.sin(cur.e) * dist, Math.cos(cur.a) * Math.cos(cur.e) * dist);
    cam.lookAt(0, 0.85, 0);
    if (!wide) cam.setViewOffset(W, H, 0, -H * (cam.aspect < 1.1 ? 0.19 : 0.11), W, H);
    else cam.setViewOffset(W, H, narrow ? 0 : -W * (0.15 - 0.05 * home), narrow ? H * (0.17 - 0.13 * home) : -H * (0.02 + 0.23 * home), W, H);
    cam.updateProjectionMatrix();
    paint.lerp(target, s);
    r.render(scene, cam);
  });

  return {
    setColor: (hex) => { target.set(hex); },
    setView: (v) => { view = v ? VIEWS[v] : null; if (v) drag = 0; },
    setLights: (on) => { lamps.forEach((l) => (l.visible = on)); },
    dispose: () => {
      r.setAnimationLoop(null);
      io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      r.dispose();
    },
  };
}
