// تشكيلات السرب: كل دالة تعيد مواضع N معيّن (x, y, z, scale).
import { MARK_W, MARK_H, markBody, markDots } from "./mark.js";

const TAU = Math.PI * 2;

// أرقام عشوائية ثابتة: نفس المشهد في كل زيارة.
export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fill(n, fn) {
  const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const p = fn(i, i / n);
    out[i * 4] = p[0];
    out[i * 4 + 1] = p[1];
    out[i * 4 + 2] = p[2];
    out[i * 4 + 3] = p[3] ?? 1;
  }
  return out;
}

// يحوّل أي رسم على canvas إلى نقاط موزّعة بالتساوي داخله.
function fromCanvas(n, w, h, width, draw, depth, seed) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  draw(ctx);
  const px = ctx.getImageData(0, 0, w, h).data;
  const hits = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 128) hits.push(x, y);
  const r = rng(seed);
  const total = hits.length / 2;
  if (!total) return fill(n, () => [0, 0, 0, 0]);
  const k = width / w;
  return fill(n, () => {
    const j = Math.floor(r() * total) * 2;
    return [(hits[j] + r() - w / 2) * k, (h / 2 - hits[j + 1] - r()) * k, (r() - 0.5) * depth];
  });
}

export function logo(n, width) {
  const s = 0.4;
  return fromCanvas(n, MARK_W * s, MARK_H * s, width, (ctx) => {
    ctx.scale(s, s);
    ctx.fill(new Path2D(markBody), "evenodd");
    markDots.forEach((d) => ctx.fill(new Path2D(d)));
  }, width * 0.07, 1);
}

export function text(n, width, value, font) {
  return fromCanvas(n, 900, 420, width, (ctx) => {
    let size = 380;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    size = 330;
    ctx.font = `800 ${size}px ${font}`;
    size = Math.min(size, (size * 860) / ctx.measureText(value).width);
    ctx.font = `800 ${size}px ${font}`;
    ctx.fillText(value, 450, 200);
  }, 0.7, 7);
}

// غيمة تحيط بالكاميرا وهي تخترق الكلمة
export function burst(n) {
  const r = rng(2);
  return fill(n, () => {
    const a = r() * TAU;
    const d = 2.2 + Math.pow(r(), 0.6) * 15;
    return [Math.cos(a) * d, Math.sin(a) * d * 0.8, r() * 46 - 24, 0.8 + r() * 2.4];
  });
}

// معيّن عملاق مجوّف حول «النقطة» البطلة
export function orbit(n, size) {
  const r = rng(3);
  return fill(n, (i) => {
    const ring = i % 3;
    const h = size * (1.25 + ring * 0.42);
    const t = r() * 4;
    const e = Math.floor(t);
    const f = t - e;
    const c = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const a = c[e % 4], b = c[(e + 1) % 4];
    const j = (r() - 0.5) * 0.1 * (ring + 1);
    return [(a[0] + (b[0] - a[0]) * f) * h + j, (a[1] + (b[1] - a[1]) * f) * h + j, -ring * 1.4 + (r() - 0.5) * 0.25, 1.1 - ring * 0.13];
  });
}

// منحنى الحركة (Ease) كما يظهر في محرر الرسوم البيانية
export const easeCurve = (t) => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2);
export function curve(n, w, h) {
  const r = rng(4);
  return fill(n, (i, u) => {
    if (u < 0.6) {
      const t = r();
      const a = r() * TAU, q = 0.13 * Math.sqrt(r());
      return [(t - 0.5) * w + Math.cos(a) * q, (easeCurve(t) - 0.5) * h + Math.sin(a) * q, Math.sin(a) * q * 2, 0.85];
    }
    // شبكة المحرر خلفه
    const horiz = i % 2;
    const line = Math.floor(r() * 9) / 8 - 0.5;
    const along = r() - 0.5;
    return horiz ? [along * w * 1.5, line * h * 1.3, -1.6, 0.24] : [line * w * 1.5, along * h * 1.3, -1.6, 0.24];
  });
}

// التصميم الجرافيكي: طبقات
export function layers(n, s) {
  const r = rng(5);
  return fill(n, (i) => {
    const l = i % 4;
    const a = r() - 0.5, b = r() - 0.5;
    const edge = r() < 0.3;
    const x = edge ? (r() < 0.5 ? -0.5 : 0.5) : a;
    const [u, v] = edge && i % 3 ? [b, x] : [x, b];
    return [(u - v) * s, (u + v) * s * 0.42 + (l - 1.5) * s * 0.27, (u + v) * -s * 0.6, edge ? 1.15 : 0.6 + 0.1 * l];
  });
}

// الموشن: سطح يتموّج (الحركة نفسها في الشيدر)
export function wave(n, w) {
  const side = Math.ceil(Math.sqrt(n));
  return fill(n, (i) => {
    const x = (i % side) / side - 0.5, z = Math.floor(i / side) / side - 0.5;
    return [x * w, -0.6, z * w * 0.85, 0.95];
  });
}

// الذكاء الاصطناعي: نواة ومدارات
export function neural(n, s) {
  const r = rng(6);
  return fill(n, (i, u) => {
    if (u < 0.5) {
      const k = i / (n * 0.5);
      const y = 1 - 2 * k, q = Math.sqrt(1 - y * y), a = i * 2.399963;
      return [Math.cos(a) * q * s * 0.56, y * s * 0.56, Math.sin(a) * q * s * 0.56, 0.95];
    }
    const o = i % 6;
    const a = r() * TAU, j = () => (r() - 0.5) * 0.09;
    const R = s * (0.78 + o * 0.075);
    const t1 = o * 0.55, t2 = o * 1.1;
    let x = Math.cos(a) * R, y = Math.sin(a) * R, z = 0;
    [y, z] = [y * Math.cos(t1 + 0.9), y * Math.sin(t1 + 0.9)];
    [x, z] = [x * Math.cos(t2) + z * Math.sin(t2), z * Math.cos(t2) - x * Math.sin(t2)];
    return [x + j(), y + j(), z + j(), 0.62];
  });
}

// المتاجر: حقيبة تسوّق
export function bag(n, s) {
  const r = rng(8);
  const w = s * 0.62, h = s * 0.7, d = s * 0.3;
  return fill(n, (i, u) => {
    if (u < 0.16) {
      const a = r() * Math.PI, q = r() * TAU, side = i % 2 ? 1 : -1;
      const R = w * 0.27;
      return [Math.cos(a) * R + Math.cos(q) * 0.07, h * 0.5 + Math.sin(a) * R * 1.25 - 0.1, side * d * 0.5 + Math.sin(q) * 0.07, 0.8];
    }
    const f = r() * (2 * w * h + 2 * d * h + w * d);
    const a = r() - 0.5, b = r() - 0.5;
    const taper = 1 - (b + 0.5) * 0.12;
    if (f < 2 * w * h) return [a * w * taper, b * h, (i % 2 ? 0.5 : -0.5) * d, 1];
    if (f < 2 * w * h + 2 * d * h) return [(i % 2 ? 0.5 : -0.5) * w * taper, b * h, a * d, 1];
    return [a * w, -h / 2, b * d, 1];
  });
}

// غبار ضوئي على شكل لولب حول الهواتف
export function helix(n) {
  const r = rng(9);
  return fill(n, (i, u) => {
    if (u < 0.45) {
      const t = r() * 2 - 1;
      const a = t * 9 + (i % 2) * Math.PI;
      return [Math.cos(a) * 9.2 + (r() - 0.5) * 0.35, t * 15, Math.sin(a) * 9.2 - 5 + (r() - 0.5) * 0.35, 0.75];
    }
    return [(r() - 0.5) * 46, (r() - 0.5) * 30, -6 - r() * 26, 0.3 + r() * 0.9];
  });
}

// حافّتا بكرة الزويتروب
export function drum(n, R, h) {
  const r = rng(10);
  return fill(n, (i, u) => {
    const a = r() * TAU;
    if (u < 0.78) {
      const top = i % 2 ? 1 : -1;
      const band = r();
      return [Math.cos(a) * (R + 0.1 + band * 0.5), top * (h / 2 + 0.35 + (i % 3) * 0.28), Math.sin(a) * (R + 0.1 + band * 0.5), 0.9];
    }
    const d = R * (1.3 + r() * 2);
    return [Math.cos(a) * d, (r() - 0.5) * 22, Math.sin(a) * d, 0.5 + r()];
  });
}

export function dust(n) {
  const r = rng(11);
  return fill(n, () => [(r() - 0.5) * 40, (r() - 0.5) * 24, -r() * 26 + 3, 0.2 + r() * 0.7]);
}

// «نقطة، ومن أول السطر»
export function baseline(n, w) {
  const r = rng(12);
  return fill(n, (i, u) => {
    if (u < 0.55) return [(r() - 0.5) * w, (r() - 0.5) * 0.12, (r() - 0.5) * 0.5, 0.9];
    return [(r() - 0.5) * w * 1.6, (r() - 0.5) * 16, -4 - r() * 14, 0.25 + r() * 0.5];
  });
}

// فسيفساء الصورة: شبكة معيّنات، وأطرافها تتفكك
export function portrait(n, w, h, cx, cy) {
  const s = Math.sqrt((w * h) / n);
  const pts = [];
  const R = Math.ceil((w + h) / s);
  for (let u = -R; u <= R; u++) {
    for (let v = -R; v <= R; v++) {
      const x = ((u - v) * s) / Math.SQRT2, y = ((u + v) * s) / Math.SQRT2;
      if (Math.abs(x) < w / 2 && Math.abs(y) < h / 2) pts.push([x, y]);
    }
  }
  const r = rng(13);
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  const uv = new Float32Array(n * 2);
  const pos = fill(n, (i) => {
    const p = pts[i % pts.length];
    const dup = i >= pts.length;
    uv[i * 2] = p[0] / w + 0.5;
    uv[i * 2 + 1] = p[1] / h + 0.5;
    const e = Math.max(Math.abs(p[0]) / (w / 2), -p[1] / (h / 2) - 0.12);
    const loose = Math.max(0, (e - 0.72) / 0.28);
    const fly = r() < loose * 0.8 ? loose * loose : 0;
    const sx = Math.sign(p[0]);
    return [cx + p[0] + sx * fly * r() * 2.4, cy + p[1] + fly * (r() - 0.35) * 2, fly * r() * 3, dup ? 0 : 1 - fly * 0.55];
  });
  return { pos, uv, cell: s };
}
