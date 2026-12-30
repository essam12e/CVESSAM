/*
 * IdeaField — the one WebGL canvas behind the whole journey.
 * A single particle system ("the idea") morphs between shapes as the visitor scrolls:
 * dot → burst → logo → grid → curves → timeline → wireframe → network → orbits → path → logo → dot.
 * Morphing happens on the GPU: two position attributes (from/to) and one mix uniform.
 * The e-commerce scene adds a real 3D monitor (rounded-box geometry, PBR materials, three lights,
 * environment lighting, contact shadow) whose screen splits into depth layers.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Quality } from "@/animations/tokens";

export type Shape =
  | "dot" | "burst" | "logo" | "grid" | "curves" | "timeline" | "wire" | "network" | "orbits" | "path" | "none";

const COUNTS: Record<Quality, number> = { high: 9000, medium: 5200, low: 2400, static: 0 };

const vert = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aSeed;
  uniform float uMix;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uScatter;
  varying float vAlpha;
  void main() {
    float t = smoothstep(0.0, 1.0, clamp(uMix * 1.15 - aSeed * 0.15, 0.0, 1.0));
    vec3 p = mix(aFrom, aTo, t);
    // in-between turbulence so morphs feel physical, not linear
    float mid = sin(t * 3.14159);
    p += vec3(sin(aSeed * 91.0 + uTime * 0.6), cos(aSeed * 47.0 + uTime * 0.5), sin(aSeed * 13.0)) * (0.06 + mid * 0.35 + uScatter);
    // idle breathing
    p += normalize(p + 0.0001) * sin(uTime * 0.8 + aSeed * 6.28) * 0.012;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    // pointer repulsion in view space
    vec2 d = mv.xy - uPointer;
    float pr = exp(-dot(d, d) * 2.2) * 0.22;
    mv.xy += normalize(d + 0.0001) * pr;
    gl_Position = projectionMatrix * mv;
    float s = uSize * (0.55 + fract(aSeed * 7.31) * 0.9);
    gl_PointSize = s * uPixelRatio * (6.0 / -mv.z);
    vAlpha = 0.35 + fract(aSeed * 3.7) * 0.65;
  }
`;
const frag = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uColor2;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    float a = smoothstep(0.5, 0.0, r);
    a = pow(a, 1.6);
    vec3 col = mix(uColor2, uColor, vAlpha);
    gl_FragColor = vec4(col, a * uOpacity * vAlpha);
  }
`;

function rand(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

export class IdeaField {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private points?: THREE.Points;
  private mat?: THREE.ShaderMaterial;
  private geo?: THREE.BufferGeometry;
  private lines?: THREE.LineSegments;
  private shapes = new Map<Shape, Float32Array>();
  private count: number;
  private from: Shape = "dot";
  private to: Shape = "dot";
  private mixTarget = 0;
  private mixValue = 0;
  private pointer = new THREE.Vector2(99, 99);
  private pointerTarget = new THREE.Vector2(99, 99);
  private raf = 0;
  private running = false;
  private clock = new THREE.Clock();
  private camZ = 6;
  private camZTarget = 6;
  private rotY = 0;
  private rotTarget = 0;
  private networkOpacity = 0;
  private networkOpacityTarget = 0;
  private fieldOpacity = 1;
  private fieldOpacityTarget = 1;
  private device?: DeviceRig;
  private disposed = false;
  private onResize = () => this.resize();
  private onPointer = (e: PointerEvent) => {
    const x = (e.clientX / innerWidth) * 2 - 1;
    const y = -(e.clientY / innerHeight) * 2 + 1;
    // approx. view-space units at z=0 for the current fov/distance
    const h = Math.tan((this.camera.fov * Math.PI) / 360) * this.camZ;
    this.pointerTarget.set(x * h * this.camera.aspect, y * h);
  };

  constructor(private canvas: HTMLCanvasElement, private quality: Quality) {
    this.count = COUNTS[quality];
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: quality === "high", alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.set(0, 0, this.camZ);
    this.resize();
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.stop(); canvas.dataset.lost = "1"; });
    window.addEventListener("resize", this.onResize);
    window.addEventListener("pointermove", this.onPointer, { passive: true });
  }

  async init(logoUrl: string) {
    this.buildShapes(await sampleImage(logoUrl, this.count));
    this.buildPoints();
    this.buildNetworkLines();
    return this;
  }

  private dpr() {
    const max = this.quality === "high" ? 2 : this.quality === "medium" ? 1.5 : 1;
    return Math.min(window.devicePixelRatio || 1, max);
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setPixelRatio(this.dpr());
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // keep shapes inside narrow portrait screens
    this.camera.fov = w / h < 0.8 ? 62 : 45;
    this.camera.updateProjectionMatrix();
    if (this.mat) this.mat.uniforms.uPixelRatio.value = this.dpr();
  }

  /* ---------- shapes ---------- */
  private buildShapes(logo: Float32Array) {
    const n = this.count;
    const r = rand(7);
    const make = (fn: (i: number, out: number[]) => void) => {
      const a = new Float32Array(n * 3);
      const o = [0, 0, 0];
      for (let i = 0; i < n; i++) { fn(i, o); a[i * 3] = o[0]; a[i * 3 + 1] = o[1]; a[i * 3 + 2] = o[2]; }
      return a;
    };
    const gauss = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

    this.shapes.set("dot", make((_, o) => { o[0] = gauss() * 0.03; o[1] = gauss() * 0.03; o[2] = gauss() * 0.03; }));
    this.shapes.set("burst", make((_, o) => {
      const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), rad = 2.6 + r() * 3.5;
      o[0] = rad * Math.sin(ph) * Math.cos(th); o[1] = rad * Math.sin(ph) * Math.sin(th); o[2] = rad * Math.cos(ph) - 1.5;
    }));
    this.shapes.set("logo", logo);
    const side = Math.ceil(Math.sqrt(n));
    this.shapes.set("grid", make((i, o) => {
      const gx = i % side, gy = Math.floor(i / side);
      o[0] = (gx / side - 0.5) * 7; o[1] = (gy / side - 0.5) * 7; o[2] = (r() - 0.5) * 0.05 - 0.5;
    }));
    // cubic Bézier strokes with denser anchors
    const curves = [
      [[-3, -1.2], [-1.5, 2.4], [1.2, -2.2], [3, 1.1]],
      [[-2.6, 1.6], [-0.8, 0.2], [0.6, 2.6], [2.8, -1.4]],
      [[-3.2, 0.2], [-1, -2.6], [1.5, 1.8], [3.3, -0.4]]
    ];
    this.shapes.set("curves", make((i, o) => {
      const c = curves[i % curves.length];
      const anchor = r() < 0.12;
      const tt = anchor ? Math.round(r()) : r();
      const mt = 1 - tt;
      const x = mt ** 3 * c[0][0] + 3 * mt * mt * tt * c[1][0] + 3 * mt * tt * tt * c[2][0] + tt ** 3 * c[3][0];
      const y = mt ** 3 * c[0][1] + 3 * mt * mt * tt * c[1][1] + 3 * mt * tt * tt * c[2][1] + tt ** 3 * c[3][1];
      const j = anchor ? 0.09 : 0.02;
      o[0] = x + gauss() * j; o[1] = y + gauss() * j; o[2] = gauss() * 0.05;
    }));
    this.shapes.set("timeline", make((i, o) => {
      const track = i % 6;
      const key = r() < 0.25;
      const kx = [-2.4, -1.1, 0.3, 1.6, 2.7][Math.floor(r() * 5)] + (track % 2) * 0.35;
      o[0] = key ? kx + gauss() * 0.05 : (r() - 0.5) * 7;
      o[1] = 1.5 - track * 0.6 + gauss() * (key ? 0.05 : 0.008);
      o[2] = -0.4;
    }));
    // wireframe: points on the edges of a 3x3x3 lattice
    this.shapes.set("wire", make((_, o) => {
      const s = 1.5;
      const axis = Math.floor(r() * 3);
      const a = (Math.floor(r() * 3) - 1) * s, b = (Math.floor(r() * 3) - 1) * s, tt = (r() * 2 - 1) * s;
      const v = axis === 0 ? [tt, a, b] : axis === 1 ? [a, tt, b] : [a, b, tt];
      o[0] = v[0]; o[1] = v[1]; o[2] = v[2];
    }));
    // network: clusters around node centres on a sphere
    const nodes: THREE.Vector3[] = [];
    for (let k = 0; k < 64; k++) {
      const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), rad = 2.4 + r() * 0.6;
      nodes.push(new THREE.Vector3(rad * Math.sin(ph) * Math.cos(th), rad * Math.sin(ph) * Math.sin(th) * 0.8, rad * Math.cos(ph)));
    }
    this.networkNodes = nodes;
    this.shapes.set("network", make((i, o) => {
      if (i % 3 === 0) {
        // particles travelling along edges between neighbours (data flow)
        const a = nodes[i % nodes.length], b = nodes[(i * 7 + 3) % nodes.length];
        const tt = r();
        o[0] = a.x + (b.x - a.x) * tt; o[1] = a.y + (b.y - a.y) * tt; o[2] = a.z + (b.z - a.z) * tt;
      } else {
        const c = nodes[i % nodes.length];
        o[0] = c.x + gauss() * 0.07; o[1] = c.y + gauss() * 0.07; o[2] = c.z + gauss() * 0.07;
      }
    }));
    this.shapes.set("orbits", make((i, o) => {
      const ring = i % 4;
      const rad = 1.4 + ring * 0.62;
      const th = r() * Math.PI * 2;
      const tilt = [0.25, -0.45, 0.65, -0.15][ring];
      const x = Math.cos(th) * rad, y = Math.sin(th) * rad * 0.34;
      o[0] = x; o[1] = y * Math.cos(tilt) + gauss() * 0.02; o[2] = y * Math.sin(tilt) * 3;
    }));
    this.shapes.set("path", make((_, o) => {
      const tt = r();
      o[0] = (tt - 0.5) * 9; o[1] = Math.sin(tt * Math.PI * 2.2) * 1.1 + gauss() * 0.03; o[2] = -Math.cos(tt * Math.PI * 1.3) * 1.5;
    }));
    this.shapes.set("none", make((_, o) => { o[0] = gauss() * 8; o[1] = gauss() * 8; o[2] = 3 + r() * 4; }));
  }

  private networkNodes: THREE.Vector3[] = [];

  private buildPoints() {
    const n = this.count;
    const geo = new THREE.BufferGeometry();
    const seeds = new Float32Array(n);
    const r = rand(11);
    for (let i = 0; i < n; i++) seeds[i] = r();
    geo.setAttribute("position", new THREE.BufferAttribute(this.shapes.get("dot")!.slice(), 3));
    geo.setAttribute("aFrom", new THREE.BufferAttribute(this.shapes.get("dot")!.slice(), 3));
    geo.setAttribute("aTo", new THREE.BufferAttribute(this.shapes.get("dot")!.slice(), 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMix: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: this.quality === "low" ? 5.5 : 4.2 },
        uPixelRatio: { value: this.dpr() },
        uPointer: { value: this.pointer },
        uScatter: { value: 0 },
        uColor: { value: new THREE.Color("#f5f4ef") },
        uColor2: { value: new THREE.Color("#8257ff") },
        uOpacity: { value: 1 }
      }
    });
    this.geo = geo; this.mat = mat;
    this.points = new THREE.Points(geo, mat);
    this.scene.add(this.points);
  }

  private buildNetworkLines() {
    const nodes = this.networkNodes;
    const pos: number[] = [];
    nodes.forEach((a, i) => {
      const near = nodes.map((b, j) => ({ j, d: a.distanceToSquared(b) })).filter((x) => x.j !== i).sort((x, y) => x.d - y.d).slice(0, 3);
      near.forEach(({ j }) => { if (j > i) pos.push(a.x, a.y, a.z, nodes[j].x, nodes[j].y, nodes[j].z); });
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    const m = new THREE.LineBasicMaterial({ color: 0x4dc9ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    this.lines = new THREE.LineSegments(g, m);
    this.scene.add(this.lines);
  }

  /* ---------- control API (called from scroll) ---------- */
  setMorph(from: Shape, to: Shape, t: number) {
    if (!this.geo) return;
    if (from !== this.from || to !== this.to) {
      (this.geo.getAttribute("aFrom") as THREE.BufferAttribute).copyArray(this.shapes.get(from)!).needsUpdate = true;
      (this.geo.getAttribute("aTo") as THREE.BufferAttribute).copyArray(this.shapes.get(to)!).needsUpdate = true;
      // keep visual continuity when the pair changes mid-way
      this.mixValue = t;
      this.from = from; this.to = to;
    }
    this.mixTarget = t;
    this.networkOpacityTarget = to === "network" ? t * 0.35 : from === "network" ? (1 - t) * 0.35 : 0;
    this.wake();
  }

  setCamera(z: number, rotY = 0) { this.camZTarget = z; this.rotTarget = rotY; this.wake(); }
  setColors(a: string, b: string) { this.mat?.uniforms.uColor.value.set(a); this.mat?.uniforms.uColor2.value.set(b); this.wake(); }
  setBlending(light: boolean) {
    if (!this.mat) return;
    this.mat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    this.mat.needsUpdate = true;
  }
  setFieldOpacity(o: number) { this.fieldOpacityTarget = o; this.wake(); }
  scatter(v: number) { if (this.mat) this.mat.uniforms.uScatter.value = v; this.wake(); }

  /* ---------- device (e-commerce scene) ---------- */
  async ensureDevice(screenUrl: string) {
    if (this.device || this.quality === "static") return this.device;
    this.device = new DeviceRig(this.renderer, screenUrl, this.quality);
    await this.device.load();
    this.scene.add(this.device.root);
    return this.device;
  }
  deviceState(p: { visible: number; explode: number; phone: number; turn: number }) {
    if (this.device) {
      // place the device in the free half of the screen: beside the copy on wide screens, under it on portrait
      const h = Math.tan((this.camera.fov * Math.PI) / 360) * this.camZ;
      const w = h * this.camera.aspect;
      const rtl = document.documentElement.dir === "rtl";
      const portrait = this.camera.aspect < 0.9;
      this.device.layout = portrait ? { x: 0, y: -h * 0.38, s: Math.min(1, w / 2.6) } : { x: (rtl ? -1 : 1) * w * 0.3, y: 0.1, s: Math.min(1.1, w / 4.4) };
    }
    this.device?.set(p);
    this.wake();
  }

  /* ---------- loop ---------- */
  private wake() { if (!this.running && !this.disposed && !document.hidden) this.start(); }
  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.clock.getDelta();
    const loop = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      this.frame();
    };
    loop();
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  private idleFrames = 0;
  private frame() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const k = 1 - Math.pow(0.0015, dt);
    this.mixValue += (this.mixTarget - this.mixValue) * k;
    this.camZ += (this.camZTarget - this.camZ) * k;
    this.rotY += (this.rotTarget - this.rotY) * k;
    this.pointer.lerp(this.pointerTarget, 1 - Math.pow(0.002, dt));
    this.networkOpacity += (this.networkOpacityTarget - this.networkOpacity) * k;
    this.fieldOpacity += (this.fieldOpacityTarget - this.fieldOpacity) * k;
    if (this.mat) {
      this.mat.uniforms.uMix.value = this.mixValue;
      this.mat.uniforms.uTime.value += dt;
      this.mat.uniforms.uOpacity.value = this.fieldOpacity;
    }
    if (this.points) { this.points.rotation.y = this.rotY + Math.sin(this.mat!.uniforms.uTime.value * 0.05) * 0.08; this.points.visible = this.fieldOpacity > 0.01; }
    if (this.lines) { (this.lines.material as THREE.LineBasicMaterial).opacity = this.networkOpacity; this.lines.rotation.y = this.points?.rotation.y ?? 0; this.lines.visible = this.networkOpacity > 0.01; }
    this.device?.tick(dt);
    this.camera.position.z = this.camZ;
    this.renderer.render(this.scene, this.camera);
    // Particles always breathe, but stop entirely when nothing is visible.
    const idle = this.fieldOpacity < 0.01 && !(this.device && this.device.isVisible());
    this.idleFrames = idle ? this.idleFrames + 1 : 0;
    if (this.idleFrames > 30) this.stop();
  }

  pauseForHidden(hidden: boolean) { if (hidden) this.stop(); else this.wake(); }

  dispose() {
    this.disposed = true;
    this.stop();
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("pointermove", this.onPointer);
    this.geo?.dispose(); this.mat?.dispose();
    this.lines?.geometry.dispose(); (this.lines?.material as THREE.Material | undefined)?.dispose();
    this.device?.dispose();
    this.renderer.dispose();
  }
}

/* ---------- sample the logo's alpha into points ---------- */
async function sampleImage(url: string, n: number): Promise<Float32Array> {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  const W = 220, H = Math.round((img.height / img.width) * W);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  const pts: number[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 140) pts.push(x, y);
  const out = new Float32Array(n * 3);
  const r = rand(3);
  const scale = 4.2 / W;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(r() * (pts.length / 2)) * 2;
    out[i * 3] = (pts[k] - W / 2) * scale + (r() - 0.5) * scale;
    out[i * 3 + 1] = -(pts[k + 1] - H / 2) * scale + (r() - 0.5) * scale;
    out[i * 3 + 2] = (r() - 0.5) * 0.12;
  }
  return out;
}

/* ---------- 3D monitor / phone ---------- */
class DeviceRig {
  root = new THREE.Group();
  private body!: THREE.Mesh;
  private stand!: THREE.Group;
  private screen!: THREE.Mesh;
  private layers: THREE.Mesh[] = [];
  private shadow!: THREE.Mesh;
  private texture?: THREE.Texture;
  private env?: THREE.Texture;
  private state = { visible: 0, explode: 0, phone: 0, turn: 0 };
  private cur = { visible: 0, explode: 0, phone: 0, turn: 0 };
  private disposables: { dispose: () => void }[] = [];

  constructor(private renderer: THREE.WebGLRenderer, private url: string, private quality: Quality) {}

  async load() {
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.texture = await new THREE.TextureLoader().loadAsync(this.url);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();

    const metal = new THREE.MeshStandardMaterial({ color: 0x1b1c20, metalness: 0.85, roughness: 0.32, envMap: this.env, envMapIntensity: 1.1 });
    const bodyGeo = new RoundedBoxGeometry(4.2, 2.7, 0.14, 6, 0.09);
    this.body = new THREE.Mesh(bodyGeo, metal);
    this.root.add(this.body);

    const scrGeo = new THREE.PlaneGeometry(3.98, 2.49);
    const scrMat = new THREE.MeshBasicMaterial({ map: this.texture, toneMapped: false });
    this.screen = new THREE.Mesh(scrGeo, scrMat);
    this.screen.position.z = 0.072;
    this.root.add(this.screen);

    // exploded interface: five horizontal bands of the same screenshot
    const bands = [0, 0.12, 0.42, 0.58, 0.86, 1];
    for (let i = 0; i < bands.length - 1; i++) {
      const h0 = bands[i], h1 = bands[i + 1];
      const g = new THREE.PlaneGeometry(3.98, 2.49 * (h1 - h0));
      const uv = g.getAttribute("uv") as THREE.BufferAttribute;
      for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - h0 - (1 - uv.getY(k)) * (h1 - h0));
      const m = new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(g, m);
      mesh.position.y = 2.49 / 2 - 2.49 * (h0 + (h1 - h0) / 2);
      mesh.position.z = 0.08;
      mesh.userData.baseY = mesh.position.y;
      this.layers.push(mesh);
      this.root.add(mesh);
      this.disposables.push(g, m);
    }

    this.stand = new THREE.Group();
    const neck = new THREE.Mesh(new RoundedBoxGeometry(0.34, 1.0, 0.12, 4, 0.05), metal);
    neck.position.set(0, -1.75, -0.12);
    const base = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.06, 0.8, 4, 0.03), metal);
    base.position.set(0, -2.25, 0.05);
    this.stand.add(neck, base);
    this.root.add(this.stand);

    const sc = document.createElement("canvas"); sc.width = sc.height = 128;
    const sg = sc.getContext("2d")!;
    const grad = sg.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, "rgba(0,0,0,0.65)"); grad.addColorStop(1, "rgba(0,0,0,0)");
    sg.fillStyle = grad; sg.fillRect(0, 0, 128, 128);
    const st = new THREE.CanvasTexture(sc);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.4), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = -2.29;
    this.root.add(this.shadow);

    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5);
    const fill = new THREE.DirectionalLight(0x8257ff, 0.8); fill.position.set(-4, 1, 3);
    const rim = new THREE.DirectionalLight(0x4dc9ff, 1.6); rim.position.set(0, 3, -4);
    this.root.add(key, fill, rim, new THREE.AmbientLight(0xffffff, 0.15));

    this.root.position.set(0, 0.25, 0);
    this.root.visible = false;
    this.disposables.push(bodyGeo, scrGeo, scrMat, metal, st, this.texture, this.env);
  }

  layout = { x: 0, y: 0.25, s: 1 };
  set(p: typeof this.state) { this.state = p; }
  isVisible() { return this.cur.visible > 0.01; }

  tick(dt: number) {
    const k = 1 - Math.pow(0.002, dt);
    (Object.keys(this.cur) as (keyof typeof this.cur)[]).forEach((key) => { this.cur[key] += (this.state[key] - this.cur[key]) * k; });
    const { visible, explode, phone, turn } = this.cur;
    this.root.visible = visible > 0.01;
    if (!this.root.visible) return;
    const s = (0.75 + visible * 0.25) * this.layout.s;
    this.root.scale.setScalar(s);
    this.root.position.x = this.layout.x;
    this.root.position.y = this.layout.y;
    this.root.position.z = -3 + visible * 3;
    this.root.rotation.y = turn * 0.5 + Math.sin(performance.now() * 0.0003) * 0.04;
    this.root.rotation.x = -0.04 + explode * 0.12;
    // desktop → phone: narrow and tall
    this.body.scale.set(1 - phone * 0.64, 1 + phone * 0.22, 1);
    this.screen.scale.set(1 - phone * 0.64, 1 + phone * 0.22, 1);
    (this.screen.material as THREE.MeshBasicMaterial).opacity = 1;
    this.stand.visible = phone < 0.5;
    this.stand.scale.setScalar(1 - phone);
    this.layers.forEach((m, i) => {
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.min(1, explode * 1.6);
      m.position.z = 0.08 + explode * (0.35 + i * 0.42);
      m.position.y = (m.userData.baseY as number) * (1 + explode * 0.18) * (1 + phone * 0.22);
      m.scale.x = 1 - phone * 0.64;
      m.scale.y = 1 + phone * 0.22;
    });
    this.screen.visible = explode < 0.98;
  }

  dispose() { this.disposables.forEach((d) => d.dispose()); }
}
