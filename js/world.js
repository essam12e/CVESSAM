// العالم ثلاثي الأبعاد: مشهد واحد مستمر تقوده حركة التمرير.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector2, Vector3, Raycaster, Plane, Group, Mesh, PlaneGeometry,
  BoxGeometry, CylinderGeometry, ExtrudeGeometry, ShapeGeometry, Shape, InstancedBufferGeometry, InstancedBufferAttribute,
  DataTexture, RGBAFormat, FloatType, NearestFilter, ShaderMaterial, MeshPhysicalMaterial, MeshBasicMaterial,
  TextureLoader, VideoTexture, SRGBColorSpace, PMREMGenerator, DirectionalLight, DoubleSide, SVGLoader
} from "../assets/vendor/three.bundle.min.js";
import * as F from "./formations.js";
import { MARK_W, MARK_H, markBody, markDots } from "./mark.js";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
// يتوقف عند كل عنصر قبل الانتقال للذي يليه
const step01 = (v) => { const b = Math.floor(v); return b + ss(0.18, 0.82, v - b); };
const FOV = 35;

/* ---------------- shaders ---------------- */
const NOISE = `
vec3 flow(vec3 p, float t){
  return vec3(
    sin(p.y*1.3+t)+cos(p.z*1.7-t*.7),
    sin(p.z*1.1+t*.8)+cos(p.x*1.5+t*.6),
    sin(p.x*1.2-t*.9)+cos(p.y*1.6+t*.5))*.5;
}`;

const swarmVert = `
attribute vec2 aRef; attribute vec4 aRnd; attribute vec2 aPUv;
uniform sampler2D uA, uB, uPhoto;
uniform float uMix, uTime, uSize, uAppear, uWave, uFlatA, uFlatB, uPhotoAmt, uShock, uPush, uCell;
uniform vec3 uPtr, uShockAt;
varying vec3 vN, vP, vCol; varying float vFog, vRnd;
${NOISE}
mat3 rot(vec3 a, float g){ float s=sin(g),c=cos(g),o=1.-c;
  return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s, o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s, o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c); }
void main(){
  vec4 a = texture2D(uA, aRef), b = texture2D(uB, aRef);
  float d = aRnd.x*.45;
  float m = smoothstep(d, d+.55, uMix);
  float arc = sin(m*3.14159);
  vec3 p = mix(a.xyz, b.xyz, m);
  p += flow(p*.35 + aRnd.xyz*1.5, uTime*.6) * arc * 2.6;
  float flatness = mix(uFlatA, uFlatB, m);
  p += flow(aRnd.xyz*20., uTime*.7) * .05 * (1.-flatness);
  float w = sin(p.x*.75+uTime*1.6)*.9 + sin(p.z*.9-uTime*1.2+p.x*.3)*.6;
  p.y += w * uWave;
  // المؤشر يزيح النقاط
  vec3 toP = p - uPtr; float dist = length(toP.xy);
  float push = exp(-dist*dist*.55) * uPush;
  p.xy += normalize(toP.xy+1e-4) * push * 1.1; p.z += push * (aRnd.y*2.2);
  // موجة الضغط عند النقر
  float sd = length(p.xy-uShockAt.xy);
  float ring = exp(-pow((sd-uShock*13.)*.9,2.)) * (1.-uShock) * step(.001,uShock);
  p.z += ring*2.4; p.xy += normalize(p.xy-uShockAt.xy+1e-4)*ring*.7;
  float sc = mix(a.w,b.w,m) * uSize * smoothstep(aRnd.z*.6, aRnd.z*.6+.4, uAppear);
  sc = mix(sc, mix(a.w,b.w,m)*uCell*.985, uPhotoAmt*m);
  float spin = (1.-flatness)*(aRnd.w*6.283 + uTime*(aRnd.x-.5)*1.4) + arc*5. + ring*3. + push*3.;
  mat3 R = rot(normalize(aRnd.yzw-.5+1e-3), spin);
  // المكعّب مدار ٤٥° فيصبح معيّنًا
  float h=.70710678; mat3 Z = mat3(h,h,0., -h,h,0., 0.,0.,1.);
  vec3 q = R*Z*(position*vec3(1.,1.,.42));
  vN = normalize(normalMatrix * (R*Z*normal));
  vec4 mv = modelViewMatrix * vec4(p + q*sc, 1.);
  vP = mv.xyz; vFog = -mv.z; vRnd = aRnd.x + ring*1.5;
  vec3 ph = texture2D(uPhoto, aPUv).rgb;
  vCol = ph;
  gl_Position = projectionMatrix * mv;
}`;

const swarmFrag = `
uniform vec3 uTint, uTint2, uBg; uniform float uPhotoAmt, uFogN, uFogF, uUnlit;
varying vec3 vN, vP, vCol; varying float vFog, vRnd;
void main(){
  vec3 n = normalize(vN), v = normalize(-vP);
  float k = max(dot(n, normalize(vec3(.45,.8,.55))),0.);
  float rim = pow(1.-max(dot(n,v),0.),2.5);
  float sp = pow(max(dot(reflect(-normalize(vec3(.45,.8,.55)),n),v),0.),28.);
  vec3 base = mix(uTint, uTint2, step(.86, vRnd));
  vec3 lit = base*(.42+.75*k) + base*rim*.35 + sp*.35*(base+.25);
  vec3 col = mix(mix(lit, base, uUnlit), vCol, uPhotoAmt);
  float f = smoothstep(uFogN, uFogF, vFog)*(1.-uPhotoAmt);
  f = max(f, 1.-smoothstep(.4, 2.2, vFog));
  gl_FragColor = vec4(mix(col, uBg, f), 1.);
  #include <colorspace_fragment>
}`;

const bgVert = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,1.,1.); }`;
const bgFrag = `
varying vec2 vUv; uniform vec3 uBg, uGlow; uniform float uTime, uAspect; uniform vec2 uAt;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 p=(vUv-uAt)*vec2(uAspect,1.);
  float g = exp(-dot(p,p)*2.2);
  float g2 = exp(-dot(p-vec2(.5,-.5),p-vec2(.5,-.5))*3.);
  vec3 c = mix(uBg, uGlow, g*.75+g2*.25);
  c += (h(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.012;
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;

const panelVert = `
varying vec2 vUv; varying float vZ; uniform float uBend;
void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vZ=-mv.z; gl_Position=projectionMatrix*mv; }`;
const panelFrag = `
varying vec2 vUv; varying float vZ; uniform sampler2D uMap; uniform float uMapAspect, uAspect, uFocus, uAlpha; uniform vec3 uBg;
void main(){
  vec2 u = vUv; if(!gl_FrontFacing) u.x = 1.-u.x;
  vec2 s = uMapAspect>uAspect ? vec2(uAspect/uMapAspect,1.) : vec2(1.,uMapAspect/uAspect);
  vec3 c = texture2D(uMap,(u-.5)*s+.5).rgb;
  // زوايا مشطوفة على شكل معيّن
  vec2 e = vec2(.5)-abs(vUv-.5); e.y/=uAspect;
  if(e.x+e.y<.075) discard;
  c *= mix(.28,1.,uFocus);
  float a = uAlpha*smoothstep(2.5,5.,vZ);
  gl_FragColor = vec4(c,a);
  #include <colorspace_fragment>
}`;

// الصورة الحقيقية تنكشف خليّة خليّة فوق الفسيفساء
const photoFrag = `
varying vec2 vUv; uniform sampler2D uMap; uniform vec2 uDim; uniform float uCell, uReveal;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 p=(vUv-.5)*uDim; vec2 r=vec2(p.x+p.y,p.y-p.x)*.70710678/uCell+.5;
  vec2 id=floor(r), f=abs(fract(r)-.5)*2.;
  vec2 c=(id*uCell); c=vec2(c.x-c.y,c.x+c.y)*.70710678;
  vec2 q=c/uDim*2.;
  float rnd=h(id);
  float t=uReveal*2.1 - length(c-vec2(0.,uDim.y*.12))/uDim.y*1.5 - rnd*.35;
  float edge=max(abs(q.x), -q.y-.12);
  t=min(t, (1.-edge)*5.2 - rnd*.75);
  if(t<1. && max(f.x,f.y)>max(t,0.)) discard;
  gl_FragColor=vec4(texture2D(uMap,vUv).rgb,1.);
  #include <colorspace_fragment>
}`;

/* ---------------- world ---------------- */
export function createWorld({ canvas, lab, reel, getRtl, onLab, onReel, lite }) {
  const renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 140);
  const N = lite ? 7000 : 15000;
  const loader = new TextureLoader();
  let vw = 1, vh = 1, dpr = Math.min(devicePixelRatio || 1, lite ? 1.5 : 1.75);
  let viewW = 20; // عرض ما تراه الكاميرا على مسافة ١٨
  let tall = false;

  /* backdrop */
  const bgMat = new ShaderMaterial({
    vertexShader: bgVert, fragmentShader: bgFrag, depthTest: false, depthWrite: false,
    uniforms: { uBg: { value: new Color() }, uGlow: { value: new Color() }, uTime: { value: 0 }, uAspect: { value: 1 }, uAt: { value: new Vector2(0.5, 0.55) } }
  });
  const bg = new Mesh(new PlaneGeometry(2, 2), bgMat);
  bg.frustumCulled = false;
  bg.renderOrder = -10;
  scene.add(bg);

  /* studio light for lacquer reflections */
  {
    const env = new Scene();
    const card = (x, y, z, w, h, i, c = 0xffffff) => {
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      env.add(m);
    };
    env.background = new Color(0x0c0504);
    card(0, 9, 2, 14, 3, 9);
    card(-9, 2, 4, 2, 10, 7, 0xffd9c0);
    card(9, -1, 3, 1.4, 12, 6, 0xffb48a);
    card(0, -8, 5, 16, 2, 1.6, 0xff5533);
    card(3, 3, 10, 5, 1, 4);
    const pm = new PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.02).texture;
    pm.dispose();
  }
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(5, 9, 8);
  scene.add(key);

  /* swarm */
  const TW = 128, TH = Math.ceil(N / TW);
  const geo = new InstancedBufferGeometry();
  const box = new BoxGeometry(1, 1, 1);
  geo.index = box.index;
  geo.setAttribute("position", box.attributes.position);
  geo.setAttribute("normal", box.attributes.normal);
  geo.instanceCount = N;
  {
    const ref = new Float32Array(N * 2), rnd = new Float32Array(N * 4), r = F.rng(99);
    for (let i = 0; i < N; i++) {
      ref[i * 2] = ((i % TW) + 0.5) / TW;
      ref[i * 2 + 1] = (Math.floor(i / TW) + 0.5) / TH;
      for (let j = 0; j < 4; j++) rnd[i * 4 + j] = r();
    }
    geo.setAttribute("aRef", new InstancedBufferAttribute(ref, 2));
    geo.setAttribute("aRnd", new InstancedBufferAttribute(rnd, 4));
    geo.setAttribute("aPUv", new InstancedBufferAttribute(new Float32Array(N * 2), 2));
  }
  const su = {
    uA: { value: null }, uB: { value: null }, uPhoto: { value: null }, uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: 0.1 },
    uAppear: { value: 0 }, uWave: { value: 0 }, uFlatA: { value: 0 }, uFlatB: { value: 0 }, uPhotoAmt: { value: 0 }, uCell: { value: 0.1 },
    uShock: { value: 0 }, uShockAt: { value: new Vector3() }, uPush: { value: 0 }, uPtr: { value: new Vector3(99, 99, 0) },
    uTint: { value: new Color() }, uTint2: { value: new Color() }, uBg: { value: new Color() }, uFogN: { value: 16 }, uFogF: { value: 44 }, uUnlit: { value: 0 }
  };
  const swarm = new Mesh(geo, new ShaderMaterial({ vertexShader: swarmVert, fragmentShader: swarmFrag, uniforms: su }));
  swarm.frustumCulled = false;
  scene.add(swarm);

  /* solid lacquer calligraphy */
  const lacquer = (color) => new MeshPhysicalMaterial({ color, roughness: 0.24, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1 });
  const markMat = lacquer(0xff3d18);
  const dissolve = { value: 0 };
  markMat.onBeforeCompile = (s) => {
    s.uniforms.uDis = dissolve;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vO;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvO=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vO; uniform float uDis;")
      .replace("#include <clipping_planes_fragment>", `
        vec2 g=vec2(vO.x+vO.y,vO.y-vO.x)*.022; vec2 id=floor(g), fr=abs(fract(g)-.5)*2.;
        float rr=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);
        if(max(fr.x,fr.y) > 1.02-clamp(uDis*2.-rr,0.,1.)*1.05) discard;`);
  };
  const mark = new Group();
  const solid = new Group();
  mark.add(solid);
  const svg = new SVGLoader();
  const shapesOf = (d) => svg.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`).paths.flatMap((p) => p.toShapes());
  const extrude = (d, depth) => new ExtrudeGeometry(shapesOf(d), { depth, bevelEnabled: true, bevelThickness: 26, bevelSize: 13, bevelOffset: -9, bevelSegments: lite ? 3 : 6, curveSegments: lite ? 8 : 14 });
  {
    const g = extrude(markBody, 90);
    g.translate(-MARK_W / 2, -MARK_H / 2, -45);
    solid.add(new Mesh(g, markMat));
  }
  solid.scale.set(1, -1, 1);
  // قلب المحور يعكس اتجاه الأوجه
  solid.children[0].material.side = DoubleSide;
  scene.add(mark);

  // النقطتان: معيّنان مستقلان. الأولى هي بطلة الفيلم.
  const dotMat = lacquer(0xff3d18);
  const dotGeo = (() => {
    const s = new Shape();
    s.moveTo(0, 0.5); s.lineTo(0.5, 0); s.lineTo(0, -0.5); s.lineTo(-0.5, 0); s.closePath();
    const g = new ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 5 });
    g.translate(0, 0, -0.12);
    return g;
  })();
  const dots = markDots.map((d) => {
    const m = new Mesh(dotGeo, dotMat);
    const [, x, y] = d.match(/^M ([\d.]+) ([\d.]+)/).map(Number);
    m.userData.home = [x + 38 - MARK_W / 2, MARK_H / 2 - y - 40];
    scene.add(m);
    return m;
  });
  const hero = dots[1];

  /* phones */
  const phones = new Group();
  scene.add(phones);
  const roundRect = (w, h, r) => {
    const s = new Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
    s.lineTo(w / 2, h / 2 - r); s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
    s.lineTo(-w / 2 + r, h / 2); s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-w / 2, -h / 2 + r); s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };
  const PH = 5.4, PW = (PH * 860) / 1864;
  const bodyGeo = new ExtrudeGeometry(roundRect(PW + 0.2, PH + 0.2, 0.42), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 10 });
  bodyGeo.translate(0, 0, -0.27);
  const screenGeo = new ShapeGeometry(roundRect(PW, PH, 0.34), 10);
  {
    const p = screenGeo.attributes.position, uv = screenGeo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / PW + 0.5, p.getY(i) / PH + 0.5);
  }
  const bodyMat = new MeshPhysicalMaterial({ color: 0x1a1533, metalness: 0.85, roughness: 0.28, clearcoat: 1 });
  const STEP = TAU / lab.length, RISE = 3.1;
  const phoneList = lab.map((p, i) => {
    const g = new Group();
    const screen = new Mesh(screenGeo, new MeshBasicMaterial({ color: 0x222233 }));
    screen.position.z = 0.012;
    screen.userData.lab = i;
    g.add(new Mesh(bodyGeo, bodyMat), screen);
    g.position.set(Math.sin(i * STEP) * 6, -i * RISE, Math.cos(i * STEP) * 6);
    g.rotation.y = i * STEP;
    phones.add(g);
    return { g, screen, src: p.shot };
  });

  /* zoetrope */
  const R = 9, PANEL_H = 6.1, PANEL_W = 3.44, COUNT = reel.length, RSTEP = TAU / COUNT;
  const drum = new Group();
  scene.add(drum);
  const arc = PANEL_W / R;
  const panelGeo = new CylinderGeometry(R, R, PANEL_H, 16, 1, true, Math.PI - arc / 2, arc);
  const panels = reel.map((w, i) => {
    const mat = new ShaderMaterial({
      vertexShader: panelVert, fragmentShader: panelFrag, side: DoubleSide, transparent: true,
      uniforms: { uMap: { value: null }, uMapAspect: { value: 9 / 16 }, uAspect: { value: PANEL_W / PANEL_H }, uFocus: { value: 0 }, uAlpha: { value: 0 }, uBg: su.uBg }
    });
    const m = new Mesh(panelGeo, mat);
    m.rotation.y = -i * RSTEP;
    m.userData.reel = i;
    drum.add(m);
    return { m, mat, w, video: null, poster: null };
  });

  /* portrait */
  const photoMat = new ShaderMaterial({
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: photoFrag,
    uniforms: { uMap: { value: null }, uDim: { value: new Vector2(1, 1) }, uCell: { value: 0.1 }, uReveal: { value: 0 } }
  });
  const photo = new Mesh(new PlaneGeometry(1, 1), photoMat);
  photo.visible = false;
  scene.add(photo);

  const texture = (src) => new Promise((ok) => loader.load(src, (t) => {
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    ok(t);
  }, undefined, () => ok(null)));

  let mediaStarted = false;
  function startMedia() {
    if (mediaStarted) return;
    mediaStarted = true;
    phoneList.forEach(async (p) => {
      const t = await texture(p.src);
      if (!t) return;
      p.screen.material.map = t;
      p.screen.material.color.set(0xffffff);
      p.screen.material.needsUpdate = true;
    });
    panels.forEach(async (p) => {
      const t = await texture(p.w.thumb) || await texture(p.w.remote);
      if (!t) return;
      p.poster = t;
      p.mat.uniforms.uMap.value ||= t;
      p.mat.uniforms.uMapAspect.value = t.image.width / t.image.height;
    });
  }

  function playPanel(p, on) {
    if (on) {
      if (!p.video) {
        if (!p.w.loop) return;
        const v = document.createElement("video");
        v.muted = v.loop = v.playsInline = true;
        v.preload = "auto";
        v.src = p.w.loop;
        v.addEventListener("playing", () => {
          if (p.live) return;
          p.live = new VideoTexture(v);
          p.live.colorSpace = SRGBColorSpace;
          p.mat.uniforms.uMap.value = p.live;
          p.mat.uniforms.uMapAspect.value = v.videoWidth / v.videoHeight;
        });
        p.video = v;
      }
      if (p.video.paused) p.video.play().catch(() => {});
    } else if (p.video && !p.video.paused) p.video.pause();
  }

  /* formations */
  let forms = {};
  const toTex = (data) => {
    const full = new Float32Array(TW * TH * 4);
    full.set(data);
    const t = new DataTexture(full, TW, TH, RGBAFormat, FloatType);
    t.minFilter = t.magFilter = NearestFilter;
    t.needsUpdate = true;
    return t;
  };
  let logoW = 11, dotSize = 3.4, curveW = 13, curveH = 6.5, lineW = 14, photoBox = {};
  function build() {
    Object.values(forms).forEach((f) => f.tex.dispose());
    const fitW = (w, share = 0.86) => Math.min(w, viewW * share);
    logoW = fitW(10.4);
    dotSize = fitW(2.4, 0.42);
    curveW = fitW(14, 0.8);
    curveH = curveW * 0.46;
    lineW = fitW(15, tall ? 0.7 : 0.84);
    const font = '"Alexandria", sans-serif';
    const f = (data, flat = 0) => ({ tex: toTex(data), flat });
    const ph = tall ? Math.min(6.3, viewW * 1.24) : 11;
    const pw = (ph * 1024) / 1536;
    const dir = getRtl() ? -1 : 1;
    // على الجوال الصورة أعلى الشاشة والنص تحتها، وعلى الكمبيوتر بجانب النص
    photoBox = { w: pw, h: ph, x: tall ? 0 : dir * Math.min(4, viewW * 0.2), y: tall ? 5.67 - ph / 2 - 0.9 : -0.95 };
    const por = F.portrait(N, pw, ph, photoBox.x, photoBox.y);
    geo.attributes.aPUv.array.set(por.uv);
    geo.attributes.aPUv.needsUpdate = true;
    su.uCell.value = por.cell;
    photo.scale.set(pw, ph, 1);
    photo.position.set(photoBox.x, photoBox.y, 0.1);
    photoMat.uniforms.uDim.value.set(pw, ph);
    photoMat.uniforms.uCell.value = por.cell;
    const obj = tall ? fitW(6, 0.78) : fitW(6.6, 0.4);
    forms = {
      logo: f(F.logo(N, logoW)),
      burst: f(F.burst(N)),
      orbit: f(F.orbit(N, dotSize)),
      curve: f(F.curve(N, curveW, curveH)),
      layers: f(F.layers(N, obj * 0.7)),
      wave: f(F.wave(N, tall ? viewW * 1.1 : fitW(10.5, 0.55))),
      neural: f(F.neural(N, obj * 0.62)),
      bag: f(F.bag(N, obj * 1.1)),
      helix: f(F.helix(N)),
      drum: f(F.drum(N, R, PANEL_H)),
      dust: f(F.dust(N)),
      y1: f(F.text(N, fitW(11.5), "2020", font)),
      y2: f(F.text(N, fitW(getRtl() ? 11 : 11.5), getRtl() ? "الآن" : "NOW", font)),
      line: f(F.baseline(N, lineW)),
      portrait: f(por.pos, 1)
    };
    su.uSize.value = 0.088 * Math.sqrt(15000 / N) * (tall ? 0.78 : 1);
  }

  /* ---------------- choreography ----------------
     كل مفتاح: [القسم، التقدّم داخله، القيمة...] */
  const P = (s) => new Color(s);
  const SCRIPT = [
    // القسم، التقدّم، الخلفية، الوهج، لون السرب، لون ثانوي
    ["hero", 0, "#170504", "#5a170b", "#ff4a22", "#ffb08a"],
    ["hero", 0.66, "#2a0905", "#7a200e", "#ff4a22", "#ffd2b4"],
    ["hero", 0.98, "#e63e18", "#ff6a3c", "#fff0df", "#5a2015"],
    ["about", 0.03, "#eaddcb", "#fbf4e8", "#5a2015", "#ff4a22"],
    ["about", 0.9, "#eaddcb", "#fbf4e8", "#5a2015", "#ff4a22"],
    ["services", 0.02, "#f0401a", "#ff6a3c", "#fff0df", "#ffcfa6"],
    ["services", 0.97, "#f0401a", "#ff6a3c", "#fff0df", "#ffcfa6"],
    ["lab", 0.03, "#0d0b2e", "#2c2585", "#8f86ff", "#ff7a52"],
    ["lab", 0.96, "#0d0b2e", "#2c2585", "#8f86ff", "#ff7a52"],
    ["work", 0.05, "#0a0504", "#2b110a", "#ffb066", "#ff4a22"],
    ["work", 1, "#0a0504", "#2b110a", "#ffb066", "#ff4a22"],
    ["archive", 1, "#0a0504", "#1c0b07", "#ffb066", "#ff4a22"],
    ["experience", 0.05, "#f2ae2e", "#ffcf6b", "#5a1a0c", "#8c3216"],
    ["experience", 0.93, "#f2ae2e", "#ffcf6b", "#5a1a0c", "#8c3216"],
    ["contact", 0.12, "#4a140a", "#8c2a14", "#ffb08a", "#ff4a22"],
    ["contact", 0.85, "#4a140a", "#8c2a14", "#ffb08a", "#ff4a22"],
    ["finale", 0.16, "#c9c9ca", "#e2e2e2", "#5a2015", "#ff4a22"]
  ].map(([s, p, ...c]) => [s, p, ...c.map(P)]);

  // x, y, z, هدف x, هدف y, ميلان
  const CAM = [
    ["hero", 0, 0, 0, 19, 0, 0, 0],
    ["hero", 0.4, 1.4, -0.7, 15.5, 0, 0, -0.04],
    ["hero", 1, 0, 0, 3, 0, 0, 0.22],
    ["about", 0.06, 0, 0, 19, 0, 0, 0],
    ["about", 0.36, -2.6, 0.6, 16, 0, 0, 0.03],
    ["about", 0.5, 0, 0, 18, 0, 0, 0],
    ["about", 0.7, 0, 0, 18, 0, 0, 0],
    ["about", 0.98, 3, 1, 15, 0, 0, 0],
    ["services", 0.06, 0, 0.8, 18, 0, 0, 0],
    ["services", 1, 0, 0.8, 18, 0, 0, 0],
    ["lab", 0.03, 0, 0, 18, 0, 0, 0],
    ["lab", 0.97, 0, 0, 18, 0, 0, 0],
    ["work", 0.02, 0, 17, 27, 0, -1, 0.1],
    ["work", 0.18, 0, 7.5, 14, 0, -0.6, 0],
    ["work", 0.3, 0, 0, 5.6, 0, 0, 0],
    ["work", 0.94, 0, 0, 5.6, 0, 0, 0],
    ["archive", 0, 0, -4, 18, 0, 0, 0],
    ["archive", 1, 0, 3, 18, 0, 0, 0],
    ["experience", 0.1, 0, 0, 18, 0, 0, 0],
    ["experience", 0.95, 0, 0, 15, 0, 0, 0],
    ["contact", 0.12, 0, 0, 18, 0, 0, 0],
    ["finale", 0, 0, 0, 18, 0, 0, 0],
    ["finale", 1, 0, 0, 17.2, 0, 0, 0]
  ];

  // متى يتحوّل السرب: من (قسم، تقدّم) إلى (قسم، تقدّم) => التشكيل التالي
  const MORPH = [
    ["hero", 0.5, "hero", 0.98, "burst"],
    ["about", -0.12, "about", 0.12, "orbit"],
    ["about", 0.36, "about", 0.5, "curve"],
    ["about", 0.95, "services", 0.06, "layers"],
    ["services", 0.21, "services", 0.31, "wave"],
    ["services", 0.46, "services", 0.56, "neural"],
    ["services", 0.71, "services", 0.81, "bag"],
    ["services", 0.98, "lab", 0.06, "helix"],
    ["lab", 0.97, "work", 0.06, "drum"],
    ["work", 0.95, "work", 1.12, "dust"],
    ["archive", 0.96, "experience", 0.12, "y1"],
    ["experience", 0.44, "experience", 0.62, "y2"],
    ["experience", 0.96, "contact", 0.14, "line"],
    ["contact", 0.8, "finale", 0.34, "portrait"]
  ];

  let map = {};
  const at = (s, p) => map[s].top + p * map[s].len;
  const prog = (s, y) => (y - map[s].top) / map[s].len;
  function key2(list, y) {
    let i = 0;
    while (i < list.length - 1 && at(list[i + 1][0], list[i + 1][1]) <= y) i++;
    const a = list[i], b = list[Math.min(i + 1, list.length - 1)];
    const ya = at(a[0], a[1]), yb = at(b[0], b[1]);
    return [a, b, a === b ? 0 : ss(ya, yb, y)];
  }
  const track = (list, y) => { const [a, b, t] = key2(list, y); return a.slice(2).map((v, i) => lerp(v, b[i + 2], t)); };

  /* pointer */
  const ptr = new Vector2(0, 0), ptrS = new Vector2(0, 0), ndc = new Vector2(9, 9);
  let pushT = 0, shockT = 1;
  const ray = new Raycaster(), plane = new Plane(new Vector3(0, 0, 1), 0), hit = new Vector3();
  let reelDrag = 0, reelVel = 0;

  const api = {
    renderer,
    get dragging() { return Math.abs(reelVel) > 0.0005; },
    pointer(x, y, touch) {
      ndc.set((x / vw) * 2 - 1, 1 - (y / vh) * 2);
      if (!touch) ptr.copy(ndc);
      pushT = 1;
    },
    drag(dx) { reelVel = dx * 0.0032; reelDrag += reelVel; },
    nudge(n) { reelTarget = Math.round(reelDrag / RSTEP + n) * RSTEP; },
    shock() {
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) su.uShockAt.value.copy(hit);
      shockT = 0;
    },
    pick() {
      ray.setFromCamera(ndc, camera);
      if (phones.visible) {
        const h = ray.intersectObjects(phones.children, true).find((o) => o.object.userData.lab !== undefined);
        if (h) return { lab: h.object.userData.lab };
      }
      if (drum.visible && inside > 0.8) {
        const h = ray.intersectObjects(drum.children, false).find((o) => o.distance > 5);
        if (h) return { reel: h.object.userData.reel };
      }
      return null;
    },
    setMap(m) { map = m; },
    rebuild: build,
    startMedia,
    resize(w, h) {
      vw = w; vh = h;
      camera.aspect = w / h;
      tall = w / h < 0.85;
      viewW = 2 * 18 * Math.tan((FOV * Math.PI) / 360) * camera.aspect;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      bgMat.uniforms.uAspect.value = camera.aspect;
    },
    async load() {
      const t = await texture("assets/profile.jpeg");
      su.uPhoto.value = t;
      photoMat.uniforms.uMap.value = t;
      build();
    },
    frame,
    bgCss: ""
  };
  let reelTarget = null, inside = 0, labI = -1, reelI = -1;
  let slow = 0, frames = 0;
  const cA = new Color(), look = new Vector3();

  function frame(y, time, dt) {
    /* جودة تتكيف مع الجهاز */
    if (++frames > 40 && dt < 0.2) {
      slow = lerp(slow, dt, 0.04);
      if (slow > 1 / 38 && dpr > 0.8) { dpr = Math.max(0.8, dpr - 0.25); slow = 1 / 60; frames = 0; renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false); }
    }

    /* colour script */
    const [a, b, t] = key2(SCRIPT, y);
    const mixC = (i, out) => out.copy(a[i]).lerp(b[i], t);
    mixC(2, su.uBg.value); mixC(3, bgMat.uniforms.uGlow.value); mixC(4, su.uTint.value); mixC(5, su.uTint2.value);
    bgMat.uniforms.uBg.value.copy(su.uBg.value);
    bgMat.uniforms.uTime.value = su.uTime.value = time;
    api.bgCss = "#" + cA.copy(su.uBg.value).getHexString();

    /* camera */
    ptrS.lerp(ptr, 1 - Math.exp(-dt * 3));
    const [cx, cy, cz, lx, ly, roll] = track(CAM, y);
    const wq = prog("work", y);
    const hp = prog("hero", y);
    const calm = 1 - ss(0.2, 0.6, prog("finale", y)) * 0.7;
    camera.position.set(cx + ptrS.x * 1.1 * calm, cy + ptrS.y * 0.7 * calm, cz);
    look.set(lx, ly, lerp(Math.min(0, cz - 6), -R, ss(0.04, 0.16, wq) * (1 - ss(0.94, 1, wq))));
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    /* swarm */
    let from = "logo", to = "logo", m = 0;
    for (const [s0, p0, s1, p1, name] of MORPH) {
      const y0 = at(s0, p0), y1 = at(s1, p1);
      if (y < y0) break;
      from = to; to = name; m = clamp((y - y0) / (y1 - y0));
    }
    if (m >= 1) from = to;
    su.uA.value = forms[from].tex; su.uB.value = forms[to].tex;
    su.uMix.value = m; su.uFlatA.value = forms[from].flat; su.uFlatB.value = forms[to].flat;
    const weight = (n) => (from === to ? +(from === n) : (from === n ? 1 - ss(0, 1, m) : 0) + (to === n ? ss(0, 1, m) : 0));
    su.uWave.value = weight("wave") * (tall ? 0.6 : 0.9);
    su.uAppear.value = ss(0.22, 0.46, hp);
    const fin = weight("portrait");
    su.uPhotoAmt.value = ss(0.35, 0.95, fin);
    su.uFogF.value = lerp(44, 60, weight("drum"));
    const bright = weight("orbit") + weight("curve") + weight("y1") + weight("y2");
    su.uUnlit.value = clamp(bright) * 0.45;

    const dotY = 1.5;
    const objW = weight("layers") + weight("neural") + weight("bag") + weight("wave");
    const side = getRtl() ? -1 : 1;
    const ox = tall ? 0 : side * 4.5 * clamp(objW), oy = tall ? 1.9 * clamp(objW) : 0;
    // المنحنى: تحت العنوان أولًا، ثم ينزاح جانبًا ليفسح للنص
    const ab = prog("about", y), aside = ss(0.66, 0.74, ab), cw = weight("curve");
    const cs = lerp(tall ? 0.95 : 0.88, tall ? 0.8 : 0.62, aside);
    const cxo = tall ? 0 : side * 4.6 * aside, cyo = tall ? lerp(-0.6, 3, aside) : lerp(-1.1, 0, aside);
    const years = weight("y1") + weight("y2");
    const helixSpin = weight("helix") * prog("lab", y) * -4;
    swarm.position.set(ox + cxo * cw, oy + cyo * cw + dotY * weight("orbit") + (tall ? 1.6 : 1.5) * years, 0);
    swarm.scale.setScalar(lerp(1, cs, cw));
    swarm.rotation.set(
      weight("wave") * 0.62 + weight("bag") * 0.12,
      Math.sin(time * 0.45) * (0.55 * (weight("neural") + weight("bag")) + 0.12 * weight("layers")) + weight("bag") * 0.45 + helixSpin * 0.25,
      0
    );
    if (weight("drum")) swarm.rotation.y = drum.rotation.y * weight("drum");

    pushT = Math.max(0, pushT - dt * 0.35);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) {
      hit.sub(swarm.position);
      su.uPtr.value.lerp(hit, 1 - Math.exp(-dt * 9));
    }
    su.uPush.value = pushT * (1 - weight("drum")) * (1 - weight("helix")) * lerp(1, 0.55, fin) * (1 - photoMat.uniforms.uReveal.value);
    shockT = Math.min(1, shockT + dt * 0.75);
    su.uShock.value = shockT >= 1 ? 0 : shockT;

    /* solid mark */
    const lift = (tall ? 1.2 : 1.35) * (1 - ss(0.3, 0.6, hp));
    if (hp < 1) swarm.position.y += lift;
    const k = logoW / MARK_W;
    mark.visible = hp < 0.56;
    if (mark.visible) {
      mark.scale.setScalar(k);
      mark.position.y = lift + Math.sin(time * 0.7) * 0.07;
      mark.rotation.set(-ptrS.y * 0.16, ptrS.x * 0.3 + Math.sin(time * 0.35) * 0.1, 0);
      swarm.rotation.copy(mark.rotation);
      dissolve.value = ss(0.24, 0.5, hp);
    }

    /* the dot */
    const ap = prog("about", y), cp = prog("contact", y), fp = prog("finale", y);
    const homeS = (156 * k) * 0.98;
    dots.forEach((d, i) => {
      const [hx, hy] = d.userData.home;
      d.scale.setScalar(homeS);
      d.position.set(hx * k, hy * k + mark.position.y + Math.sin(time * 1.4 + i * 1.7) * 0.1, 0.12);
      d.position.y -= mark.position.y;
      d.position.applyEuler(mark.rotation);
      d.position.y += mark.position.y;
      d.rotation.set(0, Math.sin(time * 0.8 + i * 1.3) * 0.7, 0);
      d.visible = hp < 0.5;
    });
    dots[0].scale.multiplyScalar(1 - ss(0.25, 0.42, hp));
    // تغادر الكلمة وتكبر في المنتصف
    const go = ss(0.3, 0.75, hp);
    if (go > 0 && ap < 1.06) {
      hero.visible = true;
      const arrive = ss(-0.25, 0.1, ap);
      hero.position.lerp(look.set(0, dotY * arrive, lerp(0, -9, go * (1 - arrive))), go);
      const big = dotSize * 1.6;
      hero.scale.setScalar(lerp(lerp(homeS, big * 0.8, go), big, arrive));
      hero.rotation.y = lerp(hero.rotation.y, time * 0.5 + ap * 9, go);
      // ثم تركب منحنى الحركة
      const ride = ss(0.36, 0.48, ap);
      if (ride > 0) {
        const u = clamp((ap - 0.48) / 0.4);
        look.set((u - 0.5) * curveW, (F.easeCurve(u) - 0.5) * curveH, 0.4);
        look.multiplyScalar(cs); look.x += cxo; look.y += cyo;
        hero.position.lerp(look, ride);
        hero.scale.setScalar(lerp(hero.scale.x, cs * (0.95 * (curveW / 14) + 0.25), ride));
        hero.rotation.y = lerp(hero.rotation.y % TAU, u * TAU * 2, ride);
      }
      const leave = ss(0.94, 1.06, ap);
      hero.position.z += leave * 16;
    } else if (cp > -0.3 && fp < 0.12) {
      // تعود نقطةً في نهاية السطر
      hero.visible = true;
      const f = clamp((cp + 0.1) / 0.32);
      const drop = f < 0.6 ? 1 - (f / 0.6) ** 2 : Math.abs(Math.sin(((f - 0.6) / 0.4) * Math.PI)) * 0.12 * (1 - f) * 2.5;
      const size = tall ? 1.1 : 1.5;
      hero.scale.setScalar(size * (1 - ss(-0.1, 0.1, fp)));
      hero.position.set((getRtl() ? -1 : 1) * lineW * 0.5, size * 0.56 + drop * 11, 0.3);
      hero.rotation.set(0, (1 - f) * 7 + Math.sin(time) * 0.35, 0);
    } else if (hp > 0.5) hero.visible = false;

    /* phones */
    const lp = prog("lab", y);
    const lin = ss(-0.12, 0.07, lp), lout = ss(0.95, 1.1, lp);
    phones.visible = lp > -0.13 && lp < 1.1;
    if (phones.visible) {
      const raw = clamp((lp - 0.1) / 0.84) * lab.length - 0.5;
      const base = Math.floor(raw), fr = raw - base;
      const idx = clamp(base + ss(0.22, 0.78, fr), -0.6, lab.length - 1);
      const s = tall ? Math.min(0.74, viewW / 7.2) : 1;
      phones.scale.setScalar(s);
      phones.position.set(tall ? 0 : side * 3.6, idx * RISE * s + (tall ? 0.95 : 0) - (1 - lin) * 16 + lout * 18, 0);
      phones.rotation.y = -idx * STEP;
      const n = clamp(Math.round(idx), 0, lab.length - 1);
      phoneList.forEach((p, i) => {
        const near = clamp(1 - Math.abs(idx - i));
        p.g.rotation.y = i * STEP + (ptrS.x * 0.28 + side * 0.16) * near;
        p.g.rotation.x = -ptrS.y * 0.16 * near;
        p.screen.material.opacity = 1;
      });
      const show = lp > 0.1 && lp < 0.97 ? n : -1;
      if (show !== labI) onLab((labI = show));
    } else if (labI !== -1) onLab((labI = -1));

    /* zoetrope */
    const wp = prog("work", y);
    drum.visible = wp > -0.2 && wp < 1.25;
    if (drum.visible) {
      inside = ss(0.22, 0.31, wp) * (1 - ss(0.93, 1, wp));
      if (reelTarget !== null) {
        reelDrag = lerp(reelDrag, reelTarget, 1 - Math.exp(-dt * 7));
        if (Math.abs(reelDrag - reelTarget) < 0.002) reelTarget = null;
      } else { reelVel *= Math.exp(-dt * 3.5); if (!api.held) reelDrag += reelVel * dt * 40; }
      const scrollRot = ss(-0.1, 0.32, wp) * TAU + step01(clamp((wp - 0.33) / 0.58) * (COUNT - 1)) * RSTEP;
      const rot = scrollRot + reelDrag;
      drum.rotation.y = rot;
      const front = ((Math.round(rot / RSTEP) % COUNT) + COUNT) % COUNT;
      const vis = ss(-0.18, 0.02, wp) * (1 - ss(0.96, 1.2, wp));
      panels.forEach((p, i) => {
        let d = Math.abs((((i * RSTEP - rot) % TAU) + TAU) % TAU);
        d = Math.min(d, TAU - d);
        const foc = lerp(0.85, clamp(1.15 - d / (RSTEP * 1.15)), inside);
        p.mat.uniforms.uFocus.value = lerp(p.mat.uniforms.uFocus.value, foc, 1 - Math.exp(-dt * 8));
        p.mat.uniforms.uAlpha.value = vis;
        p.m.visible = !!p.mat.uniforms.uMap.value;
        playPanel(p, inside > 0.5 && d < RSTEP * (lite ? 0.8 : 1.6));
      });
      const show = inside > 0.7 ? front : -1;
      if (show !== reelI) onReel((reelI = show));
    } else {
      inside = 0;
      if (reelI !== -1) onReel((reelI = -1));
      panels.forEach((p) => playPanel(p, false));
    }

    /* the photograph */
    const rev = ss(0.36, 0.72, fp);
    photoMat.uniforms.uReveal.value = rev;
    photo.visible = rev > 0;
    bgMat.uniforms.uAt.value.set(lerp(0.5, 0.5 + photoBox.x / viewW, fin), 0.58);

    renderer.render(scene, camera);
  }

  return api;
}
