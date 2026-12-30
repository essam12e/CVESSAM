// العالم ثلاثي الأبعاد: برج من كلمة «بابلو» بمعدن قزحي، وألواح زجاجية تدور حوله.
import {
  WebGLRenderer, WebGLRenderTarget, Scene, PerspectiveCamera, Color, Vector2, Vector3, Raycaster, Group, Mesh, PlaneGeometry, ExtrudeGeometry, Shape,
  BufferGeometry, BufferAttribute, InstancedBufferGeometry, InstancedBufferAttribute, Points, ShaderMaterial, TextureLoader, CanvasTexture, VideoTexture,
  SRGBColorSpace, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, AdditiveBlending, DoubleSide,
  EffectComposer, RenderPass, ShaderPass, UnrealBloomPass
} from "../assets/vendor/three.bundle.min.js";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const TAU = Math.PI * 2;
const FOV = 35;

const NOISE = `
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return noise(p)*.55+noise(p*2.1)*.28+noise(p*4.3)*.17; }
vec3 film(float t){ return .5+.5*cos(6.28318*(vec3(1.,1.,1.)*t+vec3(.02,.36,.62))); }`;

/* ---------- المعدن السائل ---------- */
const ARC = 4.2, PITCH = 4.7, RADIUS = 1.75, RING = ARC * RADIUS, GAP = 0.26;
const chromeVert = `
uniform float uBend, uFlat, uRot, uShift; attribute float aK;
varying vec3 vN, vP, vO;
void main(){
  float b = max(uBend, .002);
  float s = mix(uFlat, ${RING.toFixed(4)}, uBend);
  float A = ${ARC.toFixed(2)}*b, rad = s/A;
  vec3 o = position*.55;
  float a = o.x*A;
  float off = aK*${(ARC + GAP).toFixed(3)};
  float r = rad + o.z*s;
  vec3 p = vec3(sin(a)*r, o.y*s, cos(a)*r - rad + ${RADIUS.toFixed(3)});
  vec3 n = vec3(cos(a)*normal.x + sin(a)*normal.z, normal.y, cos(a)*normal.z - sin(a)*normal.x);
  p.y += (a*uBend + off)*${(PITCH / TAU).toFixed(4)} + uShift;
  float g = (off + uRot)*1.; float c=cos(g), q=sin(g);
  p = vec3(p.x*c+p.z*q, p.y, p.z*c-p.x*q);
  n = vec3(n.x*c+n.z*q, n.y, n.z*c-n.x*q);
  vO = position*9. + aK*3.7;
  vN = normalize(normalMatrix*n);
  vec4 mv = modelViewMatrix*vec4(p,1.); vP = mv.xyz;
  gl_Position = projectionMatrix*mv;
}`;
const chromeFrag = `
varying vec3 vN, vP, vO; uniform float uTime, uHue, uDim, uFogN, uFogF; uniform vec3 uFog, uKey;
${NOISE}
float card(vec3 r, vec3 d, float a, float b){ return smoothstep(a, b, dot(r, normalize(d))); }
void main(){
  vec3 n = normalize(vN), v = normalize(-vP);
  float m = fbm(vO*.55 + vec3(0., uTime*.05, 0.));
  vec3 w = vec3(noise(vO*1.3+3.), noise(vO*1.3+9.), noise(vO*1.3+17.))-.5;
  n = normalize(n + w*.34);
  vec3 r = reflect(-v, n);
  float fr = pow(1.-max(dot(n,v),0.), 2.2);
  // استوديو إضاءة افتراضي ينعكس على السطح
  float key  = card(r, vec3(.35,.85,.5), .80, .97);
  float side = card(r, vec3(-1.,.15,.35), .72, .98);
  float side2= card(r, vec3(1.,-.1,.2), .76, .99);
  float low  = card(r, vec3(.1,-1.,.4), .5, 1.);
  float band = smoothstep(.12,.0,abs(r.y-.18+(m-.5)*.7))*.55;
  vec3 ir = film(dot(n,v)*.75 + r.y*.28 + m*.65 + uHue);
  vec3 ir2 = film(dot(n,v)*1.4 - r.x*.3 + m*.9 + uHue + .35);
  vec3 c = ir*.10 + ir2*(low*.35 + band*.9);
  c += mix(vec3(1.), ir, .35)*key*1.35;
  c += ir*side*1.25 + mix(uKey, ir2, .45)*side2*1.2;
  c += ir2*fr*.75;
  c *= .55 + .75*smoothstep(-.4,.6,n.y*.4+n.z*.6);
  float f = smoothstep(uFogN, uFogF, -vP.z);
  gl_FragColor = vec4(mix(c*uDim, uFog, f), 1.);
}`;

const bgFrag = `
varying vec2 vUv; uniform vec3 uBg, uA, uB; uniform float uTime, uAspect;
${NOISE}
void main(){
  vec2 p=(vUv-.5)*vec2(uAspect,1.);
  float n=fbm(vec3(p*1.4,uTime*.04));
  float a=exp(-dot(p-vec2(-.75,.35),p-vec2(-.75,.35))*1.9), b=exp(-dot(p-vec2(.7,-.45),p-vec2(.7,-.45))*1.7);
  float c=exp(-p.x*p.x*9.)*.3;
  gl_FragColor=vec4(uBg + (uA*a + uB*b)*(.12+n*.5) + (uA+uB)*.22*c*n,1.);
}`;

const dustVert = `
attribute vec4 aS; uniform float uTime, uT, uPx, uX; varying vec3 vC; varying float vA;
${NOISE}
void main(){
  vec3 p=position; float H=34.;
  p.y = mod(p.y + uT + H*.5, H) - H*.5;
  float g = uTime*.03 + uT*.16; p.xz = mat2(cos(g),-sin(g),sin(g),cos(g))*p.xz;
  p += vec3(sin(uTime*.4+aS.x*40.),cos(uTime*.33+aS.y*40.),sin(uTime*.29+aS.z*40.))*.13;
  p.x += uX;
  vec4 mv=viewMatrix*vec4(p,1.); float z=-mv.z;
  float blur=clamp(abs(z-14.)/12.,0.,1.);
  gl_PointSize = clamp(uPx*(.028+aS.x*.05)*(1.+blur*2.2)/z*30., 1., 40.);
  vA = (.5+.5*sin(uTime*(.5+aS.y)+aS.z*30.)*.6)*(1.-blur*.82)*aS.w*smoothstep(1.,4.,z);
  vC = film(aS.z*.45+.12+p.y*.02);
  gl_Position=projectionMatrix*mv;
}`;
const dustFrag = `varying vec3 vC; varying float vA; uniform float uOn;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.05,d); gl_FragColor=vec4((vC*.8+.2)*a*vA*uOn,1.); }`;

/* ---------- اللوح الزجاجي ---------- */
const plainVert = `varying vec2 vUv; varying vec3 vN, vP; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vP=mv.xyz; gl_Position=projectionMatrix*mv; }`;
const glassFrag = `
varying vec2 vUv; varying vec3 vN, vP;
uniform sampler2D uBack, uMap, uText; uniform vec2 uRes, uSize, uInset; uniform vec3 uTint;
uniform float uHas, uMapA, uFocus, uAlpha, uTime, uSide, uTall, uHover;
${NOISE}
float box(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
vec2 cover(vec2 uv, float want){ vec2 s = uMapA>want ? vec2(want/uMapA,1.) : vec2(1.,uMapA/want); return (uv-.5)*s+.5; }
void main(){
  vec2 p=(vUv-.5)*uSize;
  float d=box(p,uSize*.5,.3); float aa=fwidth(d);
  float mask=1.-smoothstep(-aa,aa,d); if(mask<.01) discard;
  // انكسار: الحواف تعمل كعدسة، والسطح محبّب قليلًا
  float lens=smoothstep(-.42,0.,d);
  vec2 nrm=normalize(p+1e-4)*lens*lens;
  float g=noise(vec3(p*7.,uTime*.05))-.5, g2=noise(vec3(p*7.+30.,uTime*.05))-.5;
  vec2 s=gl_FragCoord.xy/uRes + vec2(g,g2)*.012 - nrm*.05;
  vec3 back=vec3(textureLod(uBack,s+vec2(.0025,0.),1.8).r, textureLod(uBack,s,1.8).g, textureLod(uBack,s-vec2(.0025,0.),1.8).b);
  back=min(back,vec3(1.1));
  vec3 soft=vec3(0.);
  vec2 cu=cover(vUv, uSize.x/uSize.y);
  for(int i=0;i<10;i++){ float a=float(i)*2.4, r=.045*sqrt(float(i)+.5); soft+=texture2D(uMap,clamp(cu+vec2(cos(a),sin(a))*r,.002,.998)).rgb; }
  soft*=.1*uHas;
  vec3 c = back*.42 + soft*mix(.12,.26,uFocus) + uTint*.05;
  c *= mix(.8,1.,uFocus);
  // العمل نفسه، واضحًا داخل الزجاج
  vec2 ic = uTall>.5 ? vec2(0.) : vec2(uSide*(uSize.x*.5-uInset.x*.5-.3),0.);
  vec2 q=p-ic; float di=box(q,uInset*.5,.18);
  float mi=(1.-smoothstep(-aa,aa,di))*uHas;
  vec3 art=texture2D(uMap,cover(q/uInset+.5,uInset.x/uInset.y)).rgb;
  if(uTall>.5) art*=1.-.92*(1.-smoothstep(-.28,.12,vUv.y-.5));
  c=mix(c,art*mix(.3,.86,uFocus),mi);
  c+=exp(-max(di,0.)*5.)*soft*(1.-mi)*.5*uFocus;
  // العنوان المتوهّج
  float t=texture2D(uText,vUv).a;
  c*=1.-.55*uFocus*smoothstep(0.,.5,textureLod(uText,vUv,5.5).a)*(1.-mi*(1.-uTall));
  c=mix(c,vec3(1.)*mix(.45,1.02,uFocus),t);
  // لمعان متحرك وحافة قزحية
  vec3 v=normalize(-vP); float fr=pow(1.-abs(dot(normalize(vN),v)),2.);
  vec3 ir=film(vUv.x*.35+vUv.y*.25+fr+uTime*.02);
  float sheen=smoothstep(.16,0.,abs(vUv.x+vUv.y*.35-.25-vP.x*.06))*.05;
  c+=ir*(sheen+fr*.28);
  float rim=smoothstep(.045,0.,abs(d+.03));
  c+=mix(vec3(.8,.9,1.),ir,.6)*rim*mix(.18,.55,uFocus)*(1.+uHover);
  gl_FragColor=vec4(c, mask*uAlpha);
}`;
const edgeFrag = `varying vec3 vN, vP; uniform float uAlpha, uFocus; ${NOISE}
void main(){ vec3 v=normalize(-vP); vec3 n=normalize(vN); vec3 r=reflect(-v,n);
  vec3 c=film(r.y*.4+r.x*.3+.2)*(.12+.8*smoothstep(.2,1.,r.y))*mix(.5,1.,uFocus); gl_FragColor=vec4(c,.7*uAlpha); }`;

/* ---------- الصورة ---------- */
const photoFrag = `
varying vec2 vUv; uniform sampler2D uMap; uniform float uReveal, uTime; uniform vec2 uPtr;
${NOISE}
void main(){
  vec4 t=texture2D(uMap,vUv);
  float n=fbm(vec3(vUv*vec2(3.,4.5),uTime*.05));
  float front=uReveal*1.5-.25;
  float h=vUv.y*.75+n*.5-.12;
  float m=smoothstep(front,front-.14,h);
  float line=exp(-pow((h-front+.07)*30.,2.))*(1.-smoothstep(.93,1.,uReveal));
  // ضوء حافة على الكتفين والشعر
  float l=t.a-texture2D(uMap,vUv+vec2(.012,-.006)).a, r=t.a-texture2D(uMap,vUv+vec2(-.012,-.006)).a;
  vec3 c=t.rgb*.9 + vec3(.16,.62,.95)*max(l,0.)*.55 + vec3(.95,.3,.42)*max(r,0.)*.55;
  float foot=smoothstep(0.,.2,vUv.y);
  c*=mix(.25,1.,foot);
  c+=mix(vec3(.45,.8,1.),film(vUv.y+n),.35)*line*.8;
  gl_FragColor=vec4(c, t.a*max(m,line*.8)*foot*smoothstep(0.,.16,vUv.x)*smoothstep(1.,.84,vUv.x));
}`;

const finalShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uCA: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uTime, uCA;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){
    vec2 d=vUv-.5; float k=dot(d,d); vec2 o=d*k*(.012+uCA);
    vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
    c*=1.-k*.75;
    vec3 x=max(c-.75,0.); c=min(c,.75)+x/(1.+x*2.2);
    c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
    c+=(h(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.035;
    gl_FragColor=vec4(c,1.);
  }`
};

async function loadModel(src) {
  const buf = await (await fetch(src)).arrayBuffer();
  const [nv, ni] = new Uint32Array(buf, 0, 2);
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Int16Array(buf, 8, nv * 4), 4, true));
  g.setAttribute("normal", new BufferAttribute(new Int16Array(buf, 8 + nv * 8, nv * 4), 4, true));
  g.setIndex(new BufferAttribute(nv > 65535 ? new Uint32Array(buf, 8 + nv * 16, ni) : new Uint16Array(buf, 8 + nv * 16, ni), 1));
  return g;
}

export function createWorld({ canvas, decks, getRtl, label, onCard, lite }) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  const scene = new Scene();
  const front = new Scene(); // الألواح والصورة: تُرسم بعد التقاط ما خلف الزجاج
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 120);
  const loader = new TextureLoader();
  let vw = 1, vh = 1, tall = false, viewW = 20;
  let dpr = Math.min(devicePixelRatio || 1, lite ? 1.4 : 1.6);

  const back = new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true });
  const composer = new EffectComposer(renderer, new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: lite ? 2 : 4 }));
  const p1 = new RenderPass(scene, camera), p2 = new RenderPass(front, camera);
  p2.clear = false;
  p2.clearDepth = false;
  const bloom = new UnrealBloomPass(new Vector2(4, 4), 0.42, 0.7, 0.95);
  const final = new ShaderPass(finalShader);
  [p1, p2, bloom, final].forEach((p) => composer.addPass(p));

  /* الخلفية */
  const time = { value: 0 }, hue = { value: 0 };
  const bgU = { uBg: { value: new Color() }, uA: { value: new Color() }, uB: { value: new Color() }, uTime: time, uAspect: { value: 1 } };
  const bg = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,1.,1.); }", fragmentShader: bgFrag, uniforms: bgU, depthTest: false, depthWrite: false }));
  bg.frustumCulled = false;
  bg.renderOrder = -10;
  scene.add(bg);

  /* البرج */
  const dim = { value: 1 };
  const chrome = (extra) => new ShaderMaterial({
    vertexShader: chromeVert, fragmentShader: chromeFrag, side: DoubleSide,
    uniforms: { uTime: time, uHue: hue, uDim: dim, uFog: bgU.uBg, uKey: { value: new Color(1, 0.32, 0.12) }, uFogN: { value: 15 }, uFogF: { value: 34 }, uBend: { value: 1 }, uFlat: { value: 10 }, uRot: { value: 0 }, uShift: { value: 0 }, ...extra }
  });
  const WORDS = 13;
  let logo, tower, ks;
  const pivot = new Group();
  scene.add(pivot);

  /* الغبار الضوئي */
  {
    const N = lite ? 5000 : 13000;
    const pos = new Float32Array(N * 3), s = new Float32Array(N * 4);
    const g = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    const clumps = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = 2.6 + (i % 3) * 0.7; return [Math.cos(a) * r, -17 + i * 3.1, Math.sin(a) * r, 1 + (i % 4) * 0.35]; });
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      if (i < N * 0.62) {
        const c = clumps[i % clumps.length];
        pos[j] = c[0] + g() * c[3] * 1.5; pos[j + 1] = c[1] + g() * c[3] * 1.7; pos[j + 2] = c[2] + g() * c[3] * 1.5;
        s[i * 4 + 2] = ((i % clumps.length) * 0.37) % 1 + Math.random() * 0.25;
        s[i * 4 + 3] = 0.6;
      } else {
        const a = Math.random() * TAU, r = 3 + Math.pow(Math.random(), 0.7) * 17;
        pos[j] = Math.cos(a) * r; pos[j + 1] = (Math.random() - 0.5) * 34; pos[j + 2] = Math.sin(a) * r;
        s[i * 4 + 2] = Math.random();
        s[i * 4 + 3] = 0.4;
      }
      s[i * 4] = Math.pow(Math.random(), 3); s[i * 4 + 1] = Math.random();
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    geo.setAttribute("aS", new BufferAttribute(s, 4));
    var dustU = { uTime: time, uT: { value: 0 }, uPx: { value: 1 }, uX: { value: 0 }, uOn: { value: 1 } };
    const pts = new Points(geo, new ShaderMaterial({ vertexShader: dustVert, fragmentShader: dustFrag, uniforms: dustU, transparent: true, depthWrite: false, blending: AdditiveBlending }));
    pts.frustumCulled = false;
    scene.add(pts);
  }

  /* الألواح */
  const res = { value: new Vector2() };
  const blank = new CanvasTexture(Object.assign(document.createElement("canvas"), { width: 2, height: 2 }));
  const unit = new PlaneGeometry(1, 1);
  const edgeMat = (u) => new ShaderMaterial({ vertexShader: plainVert, fragmentShader: edgeFrag, uniforms: u, transparent: true, side: DoubleSide });
  const deckList = decks.map((d) => {
    const group = new Group();
    front.add(group);
    const cards = d.items.map((it, i) => {
      const u = {
        uBack: { value: back.texture }, uMap: { value: blank }, uText: { value: blank }, uRes: res, uSize: { value: new Vector2(1, 1) }, uInset: { value: new Vector2(1, 1) },
        uTint: { value: new Color().setHSL((0.52 + i * 0.137) % 1, 0.8, 0.5) }, uHas: { value: 0 }, uMapA: { value: 9 / 16 }, uFocus: { value: 0 }, uAlpha: { value: 0 }, uTime: time, uSide: { value: 1 }, uTall: { value: 0 }, uHover: { value: 0 }
      };
      const face = new Mesh(unit, new ShaderMaterial({ vertexShader: plainVert, fragmentShader: glassFrag, uniforms: u, transparent: true, side: DoubleSide }));
      const edge = new Mesh(unit, edgeMat({ uAlpha: u.uAlpha, uFocus: u.uFocus }));
      face.userData = { deck: d.id, i };
      const g = new Group();
      g.add(edge, face);
      face.renderOrder = 1;
      group.add(g);
      return { g, face, edge, u, it, poster: null, live: null, video: null };
    });
    return { ...d, group, cards, cur: -1, idx: -9 };
  });

  /* الصورة */
  const phU = { uMap: { value: blank }, uReveal: { value: 0 }, uTime: time, uPtr: { value: new Vector2() } };
  const photo = new Mesh(unit, new ShaderMaterial({ vertexShader: plainVert, fragmentShader: photoFrag, uniforms: phU, transparent: true, depthWrite: false }));
  front.add(photo);

  const texture = (src) => new Promise((ok) => loader.load(src, (t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; ok(t); }, undefined, () => ok(null)));

  function drawTitle(card) {
    const [w, h] = [card.u.uSize.value.x, card.u.uSize.value.y];
    const c = document.createElement("canvas");
    c.width = 1024; c.height = Math.round((1024 * h) / w);
    const x = c.getContext("2d"), k = 1024 / w, side = card.u.uSide.value;
    const { title, tag } = label(card.it);
    x.direction = getRtl() ? "rtl" : "ltr";
    x.fillStyle = "#fff";
    x.textAlign = "center";
    const pad = 0.34 * k;
    const inset = card.u.uInset.value.x * k;
    const area = tall ? 1024 - pad * 2 : 1024 - inset - pad * 2 - 0.3 * k;
    const cx = tall ? 512 : 512 - side * (inset / 2 + 0.15 * k);
    const parts = title.split("|").map((s) => s.trim());
    const lines = [];
    let size = (tall ? 0.42 : 0.62) * k;
    const font = (s, wt = 700) => (x.font = `${wt} ${s}px "Alexandria", sans-serif`);
    for (; size > 20; size *= 0.92) {
      font(size);
      lines.length = 0;
      parts.forEach((p) => {
        let line = "";
        p.split(" ").forEach((word) => {
          const next = line ? line + " " + word : word;
          if (x.measureText(next).width > area && line) { lines.push(line); line = word; } else line = next;
        });
        lines.push(line);
      });
      if (lines.length <= 3 && lines.every((l) => x.measureText(l).width <= area)) break;
    }
    const lh = size * 1.42, total = lines.length * lh;
    let y = tall ? c.height - pad * 1.2 - total + lh * 0.72 : c.height / 2 - total / 2 + lh * 0.78;
    font((tall ? 0.19 : 0.2) * k, 400);
    x.globalAlpha = 0.72;
    x.fillText(tag, cx, y - lh * 0.95);
    x.globalAlpha = 1;
    font(size);
    x.shadowColor = "rgba(190,205,255,.35)";
    x.shadowBlur = size * 0.3;
    lines.forEach((l) => { x.fillText(l, cx, y); y += lh; });
    if (card.u.uText.value !== blank) card.u.uText.value.dispose();
    const t = new CanvasTexture(c);
    t.anisotropy = 8;
    card.u.uText.value = t;
  }

  const roundRect = (w, h, r) => {
    const s = new Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
    s.lineTo(w / 2, h / 2 - r); s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
    s.lineTo(-w / 2 + r, h / 2); s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-w / 2, -h / 2 + r); s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };

  const CARD_R = 5.4;
  let photoBox = { x: 0, y: 0 };
  function build() {
    const side = getRtl() ? -1 : 1;
    // عرض ما تراه الكاميرا عند اللوح الأمامي
    const w0 = 2 * (17 - CARD_R) * Math.tan((FOV * Math.PI) / 360) * camera.aspect;
    const w = tall ? Math.min(3.7, w0 * 0.8) : Math.min(6.9, w0 * 0.56), h = tall ? w * 1.55 : w * 0.62;
    const side0 = roundRect(w, h, 0.3);
    const eg = new ExtrudeGeometry(side0, { depth: 0.16, bevelEnabled: false, curveSegments: 8 });
    // نحتفظ بالجوانب فقط: الوجه يرسمه الزجاج
    const wall = new BufferGeometry();
    const g1 = eg.groups[1];
    ["position", "normal", "uv"].forEach((n) => { const a = eg.attributes[n]; wall.setAttribute(n, new BufferAttribute(a.array.slice(g1.start * a.itemSize, (g1.start + g1.count) * a.itemSize), a.itemSize)); });
    wall.translate(0, 0, -0.17);
    deckList.forEach((d) => d.cards.forEach((c) => {
      c.face.scale.set(w, h, 1);
      c.edge.geometry = wall;
      c.u.uSize.value.set(w, h);
      c.u.uSide.value = side;
      c.u.uTall.value = tall ? 1 : 0;
      const ih = h - 0.44, a = d.aspect;
      c.u.uInset.value.set(tall ? w - 0.3 : ih * a, tall ? h - 0.3 : ih);
      drawTitle(c);
    }));
    const ph = tall ? Math.min(7.6, viewW * 1.42) : 9.9;
    photo.scale.set((ph * 1024) / 1536, ph, 1);
    photoBox = { x: tall ? 0 : side * Math.min(4.3, viewW * 0.21), y: tall ? 5.67 - ph / 2 - 0.7 : -5.67 + ph / 2 };
  }

  let started = false;
  function startMedia() {
    if (started) return;
    started = true;
    deckList.forEach((d) => d.cards.forEach(async (c) => {
      const t = (await texture(c.it.thumb || c.it.shot)) || (c.it.remote && (await texture(c.it.remote)));
      if (!t || c.live) return;
      c.u.uMap.value = t;
      c.u.uMapA.value = t.image.width / t.image.height;
      c.u.uHas.value = 1;
    }));
  }
  function play(c, on) {
    if (!c.it.loop) return;
    if (on) {
      if (!c.video) {
        const v = document.createElement("video");
        v.muted = v.loop = v.playsInline = true;
        v.src = c.it.loop;
        v.addEventListener("playing", () => {
          if (c.live) return;
          c.live = new VideoTexture(v);
          c.live.colorSpace = SRGBColorSpace;
          c.u.uMap.value = c.live;
          c.u.uMapA.value = v.videoWidth / v.videoHeight;
          c.u.uHas.value = 1;
        });
        c.video = v;
      }
      if (c.video.paused) c.video.play().catch(() => {});
    } else if (c.video && !c.video.paused) c.video.pause();
  }

  /* ---------- الإخراج: [القسم، التقدّم، ...] ---------- */
  const C = (s) => new Color(s);
  // الأساس، وهجان، إزاحة ألوان المعدن
  const LIGHT = [
    ["hero", 0, "#04050b", "#10204f", "#4a1408", 0.0],
    ["about", 0.1, "#04060c", "#0b3a45", "#2a1258", 0.12],
    ["services", 0.1, "#05050d", "#2b1466", "#4a1230", 0.3],
    ["services", 0.9, "#04070c", "#0a3f3d", "#231a62", 0.55],
    ["work", 0.1, "#04060d", "#0c3b47", "#371560", 0.72],
    ["work", 0.55, "#05050c", "#4a1330", "#14306a", 1.0],
    ["work", 1, "#04070b", "#0b4238", "#2a1a66", 1.25],
    ["archive", 1, "#04060b", "#0d2347", "#1c1040", 1.4],
    ["lab", 0.5, "#04050d", "#151f74", "#0b4a4a", 1.6],
    ["experience", 0.3, "#06050b", "#451a10", "#2c1560", 1.8],
    ["contact", 0.4, "#08050a", "#6a1d0c", "#2a1258", 2.0],
    ["finale", 0.3, "#04060c", "#0d3b52", "#5a1a16", 2.12]
  ].map(([s, p, a, b, c, h]) => [s, p, C(a), C(b), C(c), h]);
  // موضع البرج أفقيًا (بالنسبة لجهة النص)، عمقه، سطوعه، ميلانه
  const TOWER = [
    ["hero", 0, 0, 0, 1, 0], ["hero", 1, 0, 1.5, 1, 0.1],
    ["about", 0.12, 4.4, 1.5, 1, 0.12], ["about", 0.95, 4.4, 1.5, 1, 0.08],
    ["services", 0.1, 4.5, 3, 1, -0.12], ["services", 0.92, 4.5, 3, 1, 0.14],
    ["work", 0.05, 0, -0.5, 1, 0.05], ["work", 1, 0, -0.5, 1, -0.05],
    ["archive", 0.1, 0, -9, 0.3, 0], ["archive", 0.95, 0, -9, 0.3, 0],
    ["lab", 0.06, 0, -0.5, 1, 0.05], ["lab", 1, 0, -0.5, 1, -0.05],
    ["experience", 0.15, 4.4, 2, 1, 0.12], ["experience", 0.9, 4.4, 2, 1, 0],
    ["contact", 0.3, 5.4, 1, 0.8, -0.1], ["finale", 0.25, 4.3, -7, 0.22, 0]
  ];

  let map = {};
  const at = (s, p) => map[s].top + p * map[s].len;
  const prog = (s, y) => (y - map[s].top) / map[s].len;
  const pair = (list, y) => {
    let i = 0;
    while (i < list.length - 1 && at(list[i + 1][0], list[i + 1][1]) <= y) i++;
    const a = list[i], b = list[Math.min(i + 1, list.length - 1)];
    return [a, b, a === b ? 0 : ss(at(a[0], a[1]), at(b[0], b[1]), y)];
  };

  const ptr = new Vector2(), ptrS = new Vector2(), ndc = new Vector2(9, 9), ray = new Raycaster();
  let hover = null, vel = 0, lastY = 0, slow = 0, frames = 0;

  function setSize() {
    renderer.setPixelRatio(dpr);
    renderer.setSize(vw, vh, false);
    composer.setPixelRatio(dpr);
    composer.setSize(vw, vh);
    back.setSize(Math.round(vw * dpr * 0.5), Math.round(vh * dpr * 0.5));
    res.value.set(vw * dpr, vh * dpr);
    dustU.uPx.value = vh * dpr * 0.055;
  }

  const api = {
    setMap(m) { map = m; },
    rebuild: build,
    startMedia,
    hold: (n, p) => clamp((p - 0.06) / 0.88) * n - 0.5,
    cardY: (id, i) => { const d = deckList.find((q) => q.id === id); return at(id, 0.06 + ((i + 0.5) / d.cards.length) * 0.88); },
    pointer(x, y, touch) { ndc.set((x / vw) * 2 - 1, 1 - (y / vh) * 2); if (!touch) ptr.copy(ndc); },
    pick() {
      ray.setFromCamera(ndc, camera);
      const meshes = deckList.filter((d) => d.group.visible).flatMap((d) => d.cards.filter((c) => c.g.visible && c.u.uFocus.value > 0.5).map((c) => c.face));
      const h = ray.intersectObjects(meshes, false)[0];
      hover = h ? h.object : null;
      return h ? h.object.userData : null;
    },
    resize(w, h) {
      vw = w; vh = h;
      camera.aspect = w / h;
      tall = w / h < 0.85;
      viewW = 2 * 18 * Math.tan((FOV * Math.PI) / 360) * camera.aspect;
      camera.updateProjectionMatrix();
      bgU.uAspect.value = camera.aspect;
      setSize();
    },
    async load() {
      const [hi, lo, ph] = await Promise.all([loadModel("assets/models/pablo-hi.bin"), loadModel("assets/models/pablo-lo.bin"), texture("assets/profile-cutout.webp")]);
      hi.setAttribute("aK", new BufferAttribute(new Float32Array(hi.attributes.position.count), 1));
      logo = new Mesh(hi, chrome());
      const ig = new InstancedBufferGeometry();
      ig.index = lo.index;
      ig.setAttribute("position", lo.attributes.position);
      ig.setAttribute("normal", lo.attributes.normal);
      ks = new InstancedBufferAttribute(new Float32Array(WORDS), 1);
      ig.setAttribute("aK", ks);
      ig.instanceCount = WORDS;
      tower = new Mesh(ig, chrome());
      logo.frustumCulled = tower.frustumCulled = false;
      pivot.add(logo, tower);
      if (ph) phU.uMap.value = ph;
      build();
    },
    frame
  };

  const RISE = 3.3, STEP = 1.12;
  function frame(y, now, dt) {
    if (++frames > 50 && dt < 0.2) {
      slow = lerp(slow, dt, 0.04);
      if (slow > 1 / 40 && dpr > 0.7) { dpr = Math.max(0.7, dpr - 0.2); slow = 1 / 60; frames = 0; setSize(); }
    }
    time.value = now;
    final.uniforms.uTime.value = now;
    vel = lerp(vel, (y - lastY) / vh / Math.max(dt, 0.008), damp(6, dt));
    lastY = y;
    final.uniforms.uCA.value = Math.min(0.03, Math.abs(vel) * 0.012);

    const [a, b, t] = pair(LIGHT, y);
    bgU.uBg.value.copy(a[2]).lerp(b[2], t); bgU.uA.value.copy(a[3]).lerp(b[3], t); bgU.uB.value.copy(a[4]).lerp(b[4], t);
    hue.value = lerp(a[5], b[5], t);

    const side = getRtl() ? -1 : 1;
    const hp = prog("hero", y), fp = prog("finale", y);
    ptrS.lerp(ptr, damp(2.6, dt));
    const calm = 1 - ss(0.1, 0.5, fp) * 0.75;
    camera.position.set(ptrS.x * 1.3 * calm, ptrS.y * 0.8 * calm, 18);
    camera.lookAt(0, 0, 0);

    /* البرج: الشعار يلتف على نفسه ليصبح أول حلقة فيه */
    const [ta, tb, tt] = pair(TOWER, y);
    const T4 = [2, 3, 4, 5].map((i) => lerp(ta[i], tb[i], tt));
    pivot.position.set(tall ? side * T4[0] * 0.18 : side * Math.min(T4[0], viewW * 0.24), 0, T4[1] - (tall && T4[0] ? 3 : 0));
    pivot.rotation.z = T4[3];
    dim.value = T4[2] * (tall ? lerp(1, Math.abs(T4[0]) > 1 ? 0.45 : 0.55, ss(0.5, 1, hp)) : 1);
    const bend = ss(0.08, 0.78, hp);
    const travel = Math.max(0, y - at("hero", 0.35)) / vh;
    const climb = travel * 1.75;
    const rot = now * 0.1 * bend + travel * 0.75;
    logo.material.uniforms.uBend.value = bend;
    logo.material.uniforms.uFlat.value = tall ? viewW * 0.88 : 10.2;
    logo.material.uniforms.uShift.value = climb + (tall ? 1.5 : 1.5) * (1 - bend) + Math.sin(now * 0.6) * 0.06;
    logo.material.uniforms.uRot.value = rot + (1 - bend) * ptrS.x * 0.16;
    logo.rotation.x = -ptrS.y * 0.12 * (1 - bend);
    logo.visible = climb < 13;
    tower.material.uniforms.uRot.value = rot;
    // يصعد البرج من الأسفل بعد أن تلتف الكلمة
    tower.material.uniforms.uShift.value = climb - (1 - ss(0.3, 0.95, hp)) * 9;
    const dy = ((ARC + GAP) * PITCH) / TAU;
    const first = Math.min(-1, Math.floor((13 - climb) / dy));
    for (let i = 0; i < WORDS; i++) ks.array[i] = first - i;
    ks.needsUpdate = true;
    tower.visible = hp > 0.25;
    dustU.uT.value = travel * 1.75;
    dustU.uX.value = pivot.position.x;
    dustU.uOn.value = lerp(0.35, 0.9, ss(0.2, 0.9, hp)) * lerp(1, 0.5, ss(0, 0.4, fp));

    /* الألواح */
    let any = false;
    deckList.forEach((d) => {
      const p = prog(d.id, y), n = d.cards.length;
      const vis = p > -0.12 && p < 1.12;
      d.group.visible = vis;
      if (!vis) {
        if (d.cur !== -1) { d.cur = -1; onCard(d.id, -1); d.cards.forEach((c) => play(c, false)); }
        return;
      }
      any = true;
      const raw = api.hold(n, p), base = Math.floor(raw);
      let idx = clamp(base + ss(0.2, 0.8, raw - base), 0, n - 1);
      idx += -(1 - ss(-0.1, 0.05, p)) * 2.4 + ss(0.95, 1.1, p) * 2.4;
      d.group.position.set(tall ? 0 : side * 0.55, tall ? 0.6 : 0.25, 0);
      d.cards.forEach((c, i) => {
        const o = i - idx, ang = o * STEP;
        c.g.visible = Math.abs(o) < 3.2;
        if (!c.g.visible) return play(c, false);
        const near = clamp(1 - Math.abs(o));
        c.g.position.set(Math.sin(ang) * CARD_R * (tall ? 0.7 : 1), -o * RISE * (tall ? 1.35 : 1) + Math.sin(now * 0.5 + i) * 0.05, Math.cos(ang) * CARD_R);
        c.g.rotation.set(-ptrS.y * 0.1 * near + 0.03, ang * 0.92 + ptrS.x * 0.14 * near - side * 0.1 * near, side * 0.025 * near + clamp(vel * 0.03, -0.08, 0.08));
        c.u.uFocus.value = lerp(c.u.uFocus.value, near > 0.55 ? 1 : 0.12, damp(5, dt));
        c.u.uAlpha.value = ss(3.2, 2.2, Math.abs(o));
        c.u.uHover.value = lerp(c.u.uHover.value, hover === c.face ? 1 : 0, damp(8, dt));
        play(c, near > 0.35 || (!lite && Math.abs(o) < 1.3));
      });
      const cur = p > 0.04 && p < 0.97 ? clamp(Math.round(idx), 0, n - 1) : -1;
      if (cur !== d.cur) onCard(d.id, (d.cur = cur));
    });

    /* الصورة */
    const rev = ss(0.2, 0.72, fp);
    phU.uReveal.value = rev;
    photo.visible = rev > 0;
    photo.position.set(photoBox.x + ptrS.x * 0.12, photoBox.y - (1 - rev) * 0.5, 0.5);

    if (any) { renderer.setRenderTarget(back); renderer.render(scene, camera); renderer.setRenderTarget(null); }
    composer.render(dt);
  }
  return api;
}
