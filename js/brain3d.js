/* The Brain Explained: the interactive 3D brain on the home page
   ---------------------------------------------------------------
   There is no 3D model file: the brain is built here, in code.
   - Each half of the cerebrum starts as a sphere. It is stretched into a brain shape,
     then grooves (sulci) are carved in. The big grooves (central sulcus, lateral
     fissure) follow fixed lines; the small ones come from "noise", a smooth random pattern.
   - Every point is given to a lobe by where it sits, and each lobe gets its colour.
   - The cerebellum is an oval with fine folds (folia); the brainstem is a tube.
   - Move the mouse over a part to highlight it; click it to open its page.
   If the device can't show 3D, the 2D map in the HTML stays in place instead.
   Names, links and button text come from the HTML. 3D library: three.js (MIT License). */
import * as THREE from "./vendor/three.min.js";

const stage = document.querySelector("[data-brain-stage]");
if (stage && canUse3D()) {
  // Let the page finish drawing first, then build the model
  requestAnimationFrame(() => setTimeout(() => {
    try { start(stage); } catch (e) { fallBack(); }
  }, 30));
}

function canUse3D() {
  try {
    const anyGpu = new URLSearchParams(location.search).has("software3d"); // for testing only
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2", { failIfMajorPerformanceCaveat: !anyGpu });
    if (!gl) return false;
    const lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
    return true;
  } catch (e) {
    return false;
  }
}

function fallBack() {
  stage.classList.remove("is-3d");
  const view = stage.querySelector(".brain-stage__view");
  view.querySelectorAll("canvas, .stage-labels, .stage-tip, .stage-pick").forEach((n) => n.remove());
  stage.querySelector(".stage-tools").hidden = true;
  stage.querySelectorAll(".legend__show").forEach((b) => (b.hidden = true));
  stage.querySelector(".stage-status").textContent = "";
}

/* ---------- Small maths helpers ---------- */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smax = (a, b, k) => 0.5 * (a + b + Math.sqrt((a - b) * (a - b) + k * k));
const gauss = (d, w) => Math.exp(-(d * d) / (w * w));

// Simplex noise (after Stefan Gustavson's public-domain version): a smooth random pattern
function makeNoise(seed) {
  const grad = [1,1,0, -1,1,0, 1,-1,0, -1,-1,0, 1,0,1, -1,0,1, 1,0,-1, -1,0,-1, 0,1,1, 0,-1,1, 0,1,-1, 0,-1,-1];
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let s = seed >>> 0;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 255; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
  const perm = new Uint8Array(512), pm12 = new Uint8Array(512);
  for (let i = 0; i < 512; i++) { perm[i] = p[i & 255]; pm12[i] = perm[i] % 12; }
  const F3 = 1 / 3, G3 = 1 / 6;
  return function noise(x, y, z) {
    const sk = (x + y + z) * F3;
    const i = Math.floor(x + sk), j = Math.floor(y + sk), k = Math.floor(z + sk);
    const t = (i + j + k) * G3;
    const x0 = x - i + t, y0 = y - j + t, z0 = z - k + t;
    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
      else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; }
      else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
    } else if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; }
    else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; }
    else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
    const x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3;
    const x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3;
    const x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3;
    const ii = i & 255, jj = j & 255, kk = k & 255;
    let n = 0, tt, g;
    tt = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
    if (tt > 0) { g = pm12[ii + perm[jj + perm[kk]]] * 3; tt *= tt; n += tt * tt * (grad[g] * x0 + grad[g + 1] * y0 + grad[g + 2] * z0); }
    tt = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
    if (tt > 0) { g = pm12[ii + i1 + perm[jj + j1 + perm[kk + k1]]] * 3; tt *= tt; n += tt * tt * (grad[g] * x1 + grad[g + 1] * y1 + grad[g + 2] * z1); }
    tt = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
    if (tt > 0) { g = pm12[ii + i2 + perm[jj + j2 + perm[kk + k2]]] * 3; tt *= tt; n += tt * tt * (grad[g] * x2 + grad[g + 1] * y2 + grad[g + 2] * z2); }
    tt = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
    if (tt > 0) { g = pm12[ii + 1 + perm[jj + 1 + perm[kk + 1]]] * 3; tt *= tt; n += tt * tt * (grad[g] * x3 + grad[g + 1] * y3 + grad[g + 2] * z3); }
    return 32 * n;
  };
}

// Distance from point (px, py) to the segment a–b, and which side of it the point is on
function seg(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay, len2 = vx * vx + vy * vy;
  const t = clamp(((px - ax) * vx + (py - ay) * vy) / len2, 0, 1);
  const dx = px - (ax + t * vx), dy = py - (ay + t * vy);
  return Math.sqrt(dx * dx + dy * dy);
}

/* ---------- The shape ----------
   Axes: x = front (+) to back (−), y = up, z = right (+) to left (−). The cerebrum is about 2 units long.
   (dx, dy, dz) is a point on the starting sphere. */
const LOBES = ["frontal", "temporal", "parietal", "occipital"];

// Lobe boundaries, drawn on the side view of the sphere
const sylvianY = (dx) => (dx > 0.56 ? -0.34 : dx > -0.34 ? -0.06 - 0.5 * dx : 0.11 - 0.18 * (-0.34 - dx));
const centralX = (dy) => -0.02 + 0.2 * (1 - dy);
const occipitalX = (dy) => -0.62 + 0.04 * dy;
function lobeOf(dx, dy) {
  if (dx < occipitalX(dy)) return 3;
  if (dy < sylvianY(dx)) return dx > 0.5 ? 0 : 1;
  return dx > centralX(dy) ? 0 : 2;
}

// Stretch a sphere point into the right half of the cerebrum (without the grooves)
function hemiShape(dx, dy, dz, out) {
  const x = dx;
  const W = 1 - 0.2 * ss(0.2, 1.0, x) - 0.34 * ss(-0.35, -1.0, x);          // narrower at the front and back
  const zLat = 0.22 + 0.6 * dz;
  const temporal = ss(-0.1, -0.5, dy) * ss(0.55, 0.3, x) * ss(-0.75, -0.45, x);
  let z = zLat * W * (1 + 0.07 * temporal);                                // the temporal lobe bulges out a little
  let y;
  if (dy >= 0) {
    y = dy * 0.72 * (1 - 0.12 * (x + 0.05) * (x + 0.05));                 // the top
  } else {
    const dLat = 0.6 - 0.3 * ss(0.3, 0.56, x) - 0.28 * ss(-0.42, -0.95, x);  // temporal lobe hangs lowest
    const dMed = 0.24 + 0.05 * ss(0.3, 0.6, x) + 0.06 * ss(-0.4, -0.8, x);   // the middle of the underside is higher
    y = dy * (dMed + (dLat - dMed) * ss(0.2, 0.5, zLat));
  }
  z = smax(z, 0.012, 0.09);                                               // flat inner face, next to the other half
  out[0] = x; out[1] = y; out[2] = z;
  return out;
}

// How deep a point sits in a groove (0 = on top of a fold, 1 = deep in a groove)
function makeGrooves(noise, fine) {
  const width = fine ? 0.2 : 0.3;
  // central sulcus line, and its two neighbours (precentral and postcentral sulci)
  const cA = [-0.02, 1.02], cB = [0.19, -0.1];
  const cn = [0.982, 0.1875]; // points towards the front
  return function grooves(dx, dy, dz, x, y, z, lobe) {
    const w = 0.02 * Math.sin(dy * 17 + dz * 3);
    const dC = seg(dx + w, dy, cA[0], cA[1], cB[0], cB[1]);
    const dPre = seg(dx + w * 0.7, dy, cA[0] + cn[0] * 0.11, cA[1] + cn[1] * 0.11 - 0.05, cB[0] + cn[0] * 0.11, cB[1] + cn[1] * 0.11 + 0.06);
    const dPost = seg(dx + w * 0.7, dy, cA[0] - cn[0] * 0.11, cA[1] - cn[1] * 0.11 - 0.05, cB[0] - cn[0] * 0.11, cB[1] - cn[1] * 0.11 + 0.1);
    const dSyl = seg(dx, dy + 0.012 * Math.sin(dx * 13), 0.58, -0.35, -0.36, 0.12);
    const dSts = seg(dx, dy + 0.015 * Math.sin(dx * 11 + 1), 0.5, -0.47, -0.52, 0.0);
    const dSfs = seg(dx, dy + 0.02 * Math.sin(dx * 12), 0.2, 0.6, 0.86, 0.42);
    const dIfs = seg(dx, dy + 0.02 * Math.sin(dx * 14 + 2), 0.26, 0.2, 0.8, 0.08);
    const dIps = seg(dx, dy + 0.02 * Math.sin(dx * 10), -0.1, 0.48, -0.58, 0.34);
    const dOcc = seg(dx, dy, -0.6, 0.85, -0.66, -0.55);
    const major = Math.max(
      gauss(dC, 0.024),
      0.75 * gauss(dPre, 0.02), 0.75 * gauss(dPost, 0.02),
      0.8 * gauss(dSts, 0.022), 0.6 * gauss(dSfs, 0.02), 0.6 * gauss(dIfs, 0.02),
      0.65 * gauss(dIps, 0.02), 0.35 * gauss(dOcc, 0.02)
    );
    const fissure = gauss(dSyl, 0.03);
    // the strip around the central sulcus has two long, clean folds
    const band = 1 - ss(0.12, 0.2, dC);
    // small random grooves, stretched front-to-back in the frontal and temporal lobes
    const stretch = lobe === 0 || lobe === 1 ? 0.55 : 0.9;
    const f = 3.7;
    const wx = x * f * stretch + 0.55 * noise(x * 1.3, y * 1.3, z * 1.3 + 7.1);
    const wy = y * f + 0.55 * noise(x * 1.3 + 3.3, y * 1.3, z * 1.3);
    const wz = z * f + 0.55 * noise(x * 1.3, y * 1.3 + 5.7, z * 1.3);
    const n1 = noise(wx, wy, wz);
    let random = 1 - ss(0, width, Math.abs(n1));
    const n2 = noise(x * 8.3 + 13, y * 8.3, z * 8.3);
    random = Math.max(random, 0.45 * (1 - ss(0, width * 0.8, Math.abs(n2))));
    random *= (1 - band) * 0.9;
    return { random, major, fissure };
  };
}

function hemisphere(base, side, noise, fine) {
  const src = base.attributes.position.array;
  const index = base.index.array;
  const n = src.length / 3;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const lobes = new Uint8Array(n);
  const grooves = makeGrooves(noise, fine);
  const m = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const dx = src[3 * i], dy = src[3 * i + 1], dz = src[3 * i + 2];
    hemiShape(dx, dy, dz, m);
    const lobe = lobeOf(dx, dy);
    lobes[i] = lobe;
    const g = grooves(dx, dy, dz, m[0], m[1], m[2], lobe);
    const depth = 0.03 * g.random + 0.05 * g.major + 0.09 * g.fissure;
    // push inwards, away from the middle of this half
    let nx = m[0], ny = m[1] + 0.05, nz = m[2] - 0.25;
    const len = Math.hypot(nx, ny, nz) || 1;
    const inner = ss(0.03, 0.14, m[2]); // keep the flat inner face flat
    const d = depth * inner;
    pos[3 * i] = m[0] - (nx / len) * d;
    pos[3 * i + 1] = m[1] - (ny / len) * d;
    pos[3 * i + 2] = (m[2] - (nz / len) * d) * side;
    // darker in the grooves, like shadow
    const ao = 1 - 0.62 * Math.pow(Math.min(1, Math.max(g.random, g.major, g.fissure * 1.2)) * inner, 0.8);
    col[3 * i] = ao; col[3 * i + 1] = ao * 0.98; col[3 * i + 2] = ao * 0.97;
  }
  return groupByPart(pos, col, index, lobes, src, side < 0, 4, (a, b, c) => {
    // a triangle belongs to the lobe at its centre
    const cx = (src[3 * a] + src[3 * b] + src[3 * c]) / 3, cy = (src[3 * a + 1] + src[3 * b + 1] + src[3 * c + 1]) / 3;
    return lobeOf(cx, cy);
  });
}

// Sort triangles by part so each lobe can have its own material (one draw call per lobe)
function groupByPart(pos, col, index, lobes, src, flip, parts, partOfTri) {
  const buckets = Array.from({ length: parts }, () => []);
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t], b = index[t + 1], c = index[t + 2];
    const p = partOfTri(a, b, c);
    if (flip) buckets[p].push(a, c, b); else buckets[p].push(a, b, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  if (col) geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const all = new Uint32Array(index.length);
  let o = 0;
  buckets.forEach((b, p) => { all.set(b, o); geo.addGroup(o, b.length, p); o += b.length; });
  geo.setIndex(new THREE.BufferAttribute(all, 1));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function sphereBase(detail) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = THREE.BufferGeometryUtils.mergeVertices(g, 1e-6);
  return g;
}

// A simpler copy of a half, used only to work out what the pointer is over (fast)
function hemisphereProxy(base, side) {
  const src = base.attributes.position.array;
  const n = src.length / 3;
  const pos = new Float32Array(n * 3);
  const m = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    hemiShape(src[3 * i], src[3 * i + 1], src[3 * i + 2], m);
    pos[3 * i] = m[0]; pos[3 * i + 1] = m[1]; pos[3 * i + 2] = m[2] * side;
  }
  return groupByPart(pos, null, base.index.array, null, src, side < 0, 4, (a, b, c) =>
    lobeOf((src[3 * a] + src[3 * b] + src[3 * c]) / 3, (src[3 * a + 1] + src[3 * b + 1] + src[3 * c + 1]) / 3));
}

/* Cerebellum: tucked under the back of the cerebrum, with fine parallel folds */
const CB = { x: -0.55, y: -0.56 };
function cerebellumShape(dx, dy, dz, out) {
  let x = CB.x + 0.33 * dx * (1 - 0.15 * dz * dz);
  let y = CB.y + dy * (dy > 0 ? 0.2 : 0.24);
  const z = 0.49 * dz;
  x += 0.05 * Math.max(0, -dx) * gauss(dz, 0.2);                   // notch at the back, between its two halves
  x -= 0.08 * Math.max(0, dx) * gauss(dz, 0.25) * ss(0.6, -0.4, dy); // space for the brainstem in front
  y -= 0.05 * Math.max(0, -dx);                                     // top slopes down towards the back
  out[0] = x; out[1] = y; out[2] = z;
  return out;
}
function cerebellum(detail, noise) {
  const base = sphereBase(detail);
  const src = base.attributes.position.array;
  const n = src.length / 3;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const m = [0, 0, 0];
  const fx = CB.x + 0.22, fy = CB.y + 0.02;
  for (let i = 0; i < n; i++) {
    const dx = src[3 * i], dy = src[3 * i + 1], dz = src[3 * i + 2];
    cerebellumShape(dx, dy, dz, m);
    const theta = Math.atan2(m[1] - fy, m[0] - fx);
    const folia = 1 - ss(0, 0.5, Math.abs(Math.sin(theta * 22 + 0.8 * noise(m[0] * 4, m[1] * 4, m[2] * 4))));
    const fiss = Math.max(gauss(theta - 2.0, 0.05), gauss(theta + 2.75, 0.05));
    const vermis = gauss(m[2], 0.05) * ss(0.1, -0.5, dx);
    const depth = 0.012 * folia + 0.03 * fiss + 0.025 * vermis;
    const nx = m[0] - CB.x, ny = m[1] - CB.y, nz = m[2];
    const len = Math.hypot(nx, ny, nz) || 1;
    pos[3 * i] = m[0] - (nx / len) * depth;
    pos[3 * i + 1] = m[1] - (ny / len) * depth;
    pos[3 * i + 2] = m[2] - (nz / len) * depth;
    const ao = 1 - 0.5 * Math.max(folia * 0.9, fiss, vermis);
    col[3 * i] = ao; col[3 * i + 1] = ao * 0.98; col[3 * i + 2] = ao * 0.97;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setIndex(base.index);
  geo.computeVertexNormals();
  return geo;
}
function cerebellumProxy() {
  const base = sphereBase(12);
  const src = base.attributes.position.array;
  const pos = new Float32Array(src.length);
  const m = [0, 0, 0];
  for (let i = 0; i < src.length; i += 3) {
    cerebellumShape(src[i], src[i + 1], src[i + 2], m);
    pos[i] = m[0]; pos[i + 1] = m[1]; pos[i + 2] = m[2];
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setIndex(base.index);
  return geo;
}

/* Brainstem: a tube that bulges forward at the pons, then narrows into the spinal cord */
const stemCentre = (t) => [0.06 - 0.08 * t - 0.08 * t * t, -0.12 - 0.94 * t];
function brainstem(rings, segs) {
  const pos = [], col = [], idx = [];
  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    const [cx, cy] = stemCentre(t);
    const rz = 0.15 + 0.035 * gauss(t - 0.4, 0.13) - 0.05 * ss(0.5, 0.85, t);
    const rx = 0.115 + 0.02 * gauss(t - 0.4, 0.13) - 0.03 * ss(0.5, 0.85, t);
    const bulge = 0.085 * gauss(t - 0.4, 0.12);
    for (let s = 0; s < segs; s++) {
      const phi = (s / segs) * Math.PI * 2;
      const c = Math.cos(phi), sn = Math.sin(phi);
      let groove = 0.012 * gauss(Math.atan2(sn, c), 0.12) * ss(0.2, 0.3, t) * ss(1, 0.7, t); // groove down the front
      groove += 0.004 * (1 - ss(0, 0.5, Math.abs(Math.sin(cy * 70)))) * Math.max(0, c) * gauss(t - 0.4, 0.11); // fibres across the pons
      const rad = rx + bulge * Math.max(0, c) * Math.max(0, c) - groove;
      pos.push(cx + rad * c, cy, (rz - groove) * sn);
      const ao = 1 - 30 * groove;
      col.push(ao, ao * 0.98, ao * 0.97);
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * segs + s, b = r * segs + ((s + 1) % segs), c = (r + 1) * segs + s, d = (r + 1) * segs + ((s + 1) % segs);
      idx.push(a, c, b, b, c, d);
    }
  }
  // close the bottom
  const [bx, by] = stemCentre(1);
  const tip = pos.length / 3;
  pos.push(bx, by - 0.01, 0); col.push(0.72, 0.7, 0.7);
  for (let s = 0; s < segs; s++) idx.push(rings * segs + s, tip, rings * segs + ((s + 1) % segs));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/* Where each label points to (right side; the left side is the mirror image) */
function anchors() {
  const v = new THREE.Vector3();
  const onCerebrum = (dx, dy, dz) => {
    v.set(dx, dy, dz).normalize();
    const m = hemiShape(v.x, v.y, v.z, [0, 0, 0]);
    return new THREE.Vector3(m[0], m[1], m[2]);
  };
  const [sx, sy] = stemCentre(0.78);
  return {
    frontal: onCerebrum(0.66, 0.42, 0.62),
    parietal: onCerebrum(-0.3, 0.72, 0.6),
    temporal: onCerebrum(0.14, -0.56, 0.82),
    occipital: onCerebrum(-0.88, 0.18, 0.44),
    cerebellum: new THREE.Vector3(CB.x - 0.08, CB.y - 0.1, 0.46),
    brainstem: new THREE.Vector3(sx + 0.1, sy, 0.0),
  };
}

/* ---------- The 3D scene ---------- */
function start(stage) {
  const view = stage.querySelector(".brain-stage__view");
  const status = stage.querySelector(".stage-status");
  const tools = stage.querySelector(".stage-tools");
  const hint = stage.querySelector("[data-hint]");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.hasAttribute("data-motion");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  status.textContent = stage.getAttribute("data-loading");

  // Parts: names, links and colours from the legend in the HTML
  const css = getComputedStyle(document.documentElement);
  const parts = {};
  stage.querySelectorAll(".legend__item").forEach((li) => {
    const id = li.getAttribute("data-part");
    const link = li.querySelector(".legend__link");
    const name = [...link.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    parts[id] = { id, name, href: link.getAttribute("href"), li, color: new THREE.Color(css.getPropertyValue("--" + id).trim()) };
  });

  // Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  const small = Math.min(innerWidth, innerHeight) < 700 || !finePointer;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  const canvas = renderer.domElement;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", stage.querySelector("#stage-title").textContent);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const TARGET = new THREE.Vector3(-0.04, -0.2, 0);
  const HOME_DIR = new THREE.Vector3(0.2, 0.26, -0.95).normalize();
  const HOME_DIST = 5.0;
  camera.position.copy(HOME_DIR).multiplyScalar(HOME_DIST).add(TARGET);

  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(2.5, 4, -3);
  const rim = new THREE.DirectionalLight(0xc4dcff, 1.0);
  rim.position.set(-3, 1.5, 3);
  const fill = new THREE.HemisphereLight(0xdfe9ff, 0x1a2333, 0.35);
  scene.add(key, rim, fill);

  // Build the brain
  const detail = small ? 64 : 92;
  const base = sphereBase(detail);
  const brain = new THREE.Group();
  const lobeMats = LOBES.map((id) => makeMaterial(parts[id].color));
  const hemiR = new THREE.Mesh(hemisphere(base, 1, makeNoise(7), !small), lobeMats);
  const hemiL = new THREE.Mesh(hemisphere(base, -1, makeNoise(19), !small), lobeMats);
  const cbMat = makeMaterial(parts.cerebellum.color);
  const cb = new THREE.Mesh(cerebellum(small ? 40 : 56, makeNoise(3)), cbMat);
  const bsMat = makeMaterial(parts.brainstem.color);
  const bs = new THREE.Mesh(brainstem(small ? 80 : 120, small ? 40 : 64), bsMat);
  brain.add(hemiR, hemiL, cb, bs);
  scene.add(brain);
  const mats = { frontal: lobeMats[0], temporal: lobeMats[1], parietal: lobeMats[2], occipital: lobeMats[3], cerebellum: cbMat, brainstem: bsMat };

  // Invisible simple copies for picking
  const pBase = sphereBase(20);
  const hidden = new THREE.MeshBasicMaterial();
  const proxyMats = [hidden, hidden, hidden, hidden];
  const proxies = [
    Object.assign(new THREE.Mesh(hemisphereProxy(pBase, 1), proxyMats), { visible: false }),
    Object.assign(new THREE.Mesh(hemisphereProxy(pBase, -1), proxyMats), { visible: false }),
    Object.assign(new THREE.Mesh(cerebellumProxy(), hidden), { visible: false, userData: { part: "cerebellum" } }),
    Object.assign(new THREE.Mesh(brainstem(24, 16), hidden), { visible: false, userData: { part: "brainstem" } }),
  ];
  proxies.forEach((p) => brain.add(p));

  // Soft glow under the brain
  const glowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(125,180,255,0.30)");
    grd.addColorStop(1, "rgba(125,180,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.0), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.6, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = -1.12;
  scene.add(glow);

  // Controls: drag to turn
  const controls = new THREE.OrbitControls(camera, canvas);
  controls.target.copy(TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 3.2;
  controls.maxDistance = 8;
  controls.rotateSpeed = 0.8;
  controls.autoRotateSpeed = 0.9;
  controls.autoRotate = !reduceMotion();
  controls.update();
  canvas.style.touchAction = "pan-y"; // a vertical swipe still scrolls the page on phones
  // Zoom with the mouse wheel only when Ctrl is held, so the page can still scroll
  canvas.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) e.stopImmediatePropagation(); }, { capture: true });

  // Labels
  const labelLayer = document.createElement("div");
  labelLayer.className = "stage-labels";
  labelLayer.setAttribute("aria-hidden", "true");
  const anchorR = anchors();
  const labels = {};
  Object.values(parts).forEach((p) => {
    const el = document.createElement("span");
    el.className = "stage-label" + (p.id === "brainstem" || p.id === "cerebellum" ? " is-below" : "");
    el.style.setProperty("--c", "var(--" + p.id + ")");
    el.textContent = p.name;
    el.addEventListener("click", () => go(p.id));
    el.addEventListener("pointerenter", () => { hoverFrom = "label"; setHover(p.id); });
    el.addEventListener("pointerleave", () => { if (hoverFrom === "label") setHover(null); });
    labelLayer.append(el);
    const a = anchorR[p.id];
    labels[p.id] = { el, sides: [a.clone(), new THREE.Vector3(a.x, a.y, -a.z)] };
  });
  const tip = document.createElement("div");
  tip.className = "stage-tip";
  tip.hidden = true;
  tip.setAttribute("aria-hidden", "true");
  view.append(canvas, labelLayer, tip);

  // Highlighting
  const state = {};
  Object.keys(parts).forEach((id) => (state[id] = { glow: 0, dim: 0 }));
  let hover = null, hoverFrom = null, selected = null;
  const grey = new THREE.Color(0x5f6b7c);
  function setHover(id) {
    if (hover === id) return;
    hover = id;
    Object.values(parts).forEach((p) => p.li.classList.toggle("is-active", p.id === id));
    Object.values(labels).forEach((l, i) => l.el.classList.toggle("is-active", Object.keys(labels)[i] === id));
    stage.classList.toggle("is-hovering", !!id && hoverFrom === "canvas");
    needs = true;
  }
  function animateHighlight(dt) {
    const focus = hover || selected;
    let moving = false;
    for (const id in parts) {
      const s = state[id];
      const g = focus === id ? 1 : 0;
      const dm = focus && focus !== id ? 1 : 0;
      const k = 1 - Math.exp(-dt * 12);
      s.glow += (g - s.glow) * k;
      s.dim += (dm - s.dim) * k;
      if (Math.abs(g - s.glow) > 0.002 || Math.abs(dm - s.dim) > 0.002) moving = true;
      const mat = mats[id];
      mat.color.copy(parts[id].color).lerp(grey, s.dim * 0.75);
      mat.emissive.copy(parts[id].color).multiplyScalar(0.28 * s.glow);
    }
    return moving;
  }

  // Picking: what is under the pointer?
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(proxies, false)[0];
    if (!hit) return null;
    if (hit.object.userData.part) return hit.object.userData.part;
    return LOBES[hit.face.materialIndex];
  }

  // Pointer: hover highlights, click opens the page; on touch, the first tap selects
  let down = null;
  canvas.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; pauseSpin(); });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || (down && e.buttons)) { tip.hidden = true; return; }
    const id = pick(e.clientX, e.clientY);
    hoverFrom = "canvas";
    setHover(id);
    if (id) {
      const r = view.getBoundingClientRect();
      tip.hidden = false;
      tip.innerHTML = "";
      tip.append(parts[id].name);
      const s = document.createElement("span");
      s.textContent = stage.getAttribute("data-tip");
      tip.append(s);
      tip.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
      pauseSpin();
    } else tip.hidden = true;
  });
  canvas.addEventListener("pointerleave", () => { tip.hidden = true; if (hoverFrom === "canvas") setHover(null); });
  canvas.addEventListener("pointerup", (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const quick = performance.now() - down.t < 700;
    down = null;
    if (moved > 6 || !quick) return;
    const id = pick(e.clientX, e.clientY);
    if (e.pointerType === "mouse") { if (id) go(id); return; }
    if (!id) { select(null); return; }
    if (selected === id) go(id); else select(id);
  });

  // Touch: a small card with the selected part and an "Open page" button
  let pickCard = null;
  function select(id) {
    selected = id;
    needs = true;
    if (pickCard) { pickCard.remove(); pickCard = null; }
    Object.values(parts).forEach((p) => p.li.classList.toggle("is-active", p.id === id));
    if (!id) return;
    pickCard = document.createElement("div");
    pickCard.className = "stage-pick";
    pickCard.style.setProperty("--c", "var(--" + id + ")");
    const name = document.createElement("p");
    name.textContent = parts[id].name;
    const open = document.createElement("a");
    open.className = "button button--small";
    open.href = parts[id].href;
    open.textContent = stage.getAttribute("data-open");
    pickCard.append(name, open);
    view.append(pickCard);
  }
  function go(id) { location.href = parts[id].href; }

  // Legend: hovering a name highlights the part; the eye button turns the model to show it
  Object.values(parts).forEach((p) => {
    p.li.addEventListener("pointerenter", () => { hoverFrom = "legend"; setHover(p.id); });
    p.li.addEventListener("pointerleave", () => { if (hoverFrom === "legend") setHover(null); });
    p.li.addEventListener("focusin", () => { hoverFrom = "legend"; setHover(p.id); });
    p.li.addEventListener("focusout", () => { if (hoverFrom === "legend") setHover(null); });
    const show = p.li.querySelector(".legend__show");
    show.hidden = false;
    show.addEventListener("click", () => { fly(VIEWS[p.id]); if (!finePointer) select(p.id); });
  });

  // Camera views for each part
  const VIEWS = {
    frontal: [0.8, 0.3, -0.52], temporal: [0.12, -0.08, -1], parietal: [-0.25, 0.85, -0.5], occipital: [-0.88, 0.22, -0.45],
    cerebellum: [-0.78, -0.35, -0.52], brainstem: [0.75, -0.42, -0.5], home: HOME_DIR.toArray(),
  };
  let flight = null;
  function fly(dir, dist = HOME_DIST - 0.4) {
    pauseSpin();
    const from = camera.position.clone().sub(TARGET);
    const to = new THREE.Vector3().fromArray(dir).normalize().multiplyScalar(dist);
    if (reduceMotion()) { camera.position.copy(to.add(TARGET)); controls.update(); needs = true; return; }
    flight = { from, to, t: 0, d0: from.length(), d1: dist };
  }
  function stepFlight(dt) {
    if (!flight) return false;
    flight.t = Math.min(1, flight.t + dt / 0.9);
    const e = flight.t < 0.5 ? 4 * flight.t ** 3 : 1 - Math.pow(-2 * flight.t + 2, 3) / 2;
    const a = flight.from.clone().normalize(), b = flight.to.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(a, b);
    const qi = new THREE.Quaternion().slerp(q, e);
    const d = flight.d0 + (flight.d1 - flight.d0) * e;
    camera.position.copy(a.applyQuaternion(qi).multiplyScalar(d)).add(TARGET);
    if (flight.t >= 1) flight = null;
    return true;
  }

  // Toolbar
  const labelsBtn = tools.querySelector('[data-action="labels"]');
  const rotateBtn = tools.querySelector('[data-action="rotate"]');
  let spinWanted = !reduceMotion();
  rotateBtn.setAttribute("aria-pressed", String(spinWanted));
  tools.addEventListener("click", (e) => {
    const b = e.target.closest("[data-action]");
    if (!b) return;
    const a = b.getAttribute("data-action");
    if (a === "reset") { select(null); fly(VIEWS.home, HOME_DIST); }
    if (a === "labels") {
      const on = labelsBtn.getAttribute("aria-pressed") !== "true";
      labelsBtn.setAttribute("aria-pressed", String(on));
      labelLayer.classList.toggle("is-off", !on);
    }
    if (a === "rotate") {
      spinWanted = rotateBtn.getAttribute("aria-pressed") !== "true";
      rotateBtn.setAttribute("aria-pressed", String(spinWanted));
      controls.autoRotate = spinWanted;
    }
    if (a === "zoom-in" || a === "zoom-out") {
      const off = camera.position.clone().sub(TARGET);
      const d = clamp(off.length() * (a === "zoom-in" ? 0.85 : 1.18), controls.minDistance, controls.maxDistance);
      flight = null;
      camera.position.copy(off.setLength(d).add(TARGET));
      controls.update();
    }
    needs = true;
  });
  document.addEventListener("tbe:settings", () => {
    if (reduceMotion()) { spinWanted = false; controls.autoRotate = false; rotateBtn.setAttribute("aria-pressed", "false"); }
  });

  // Turning pauses while someone is looking at a part, then starts again
  let spinTimer = 0;
  function pauseSpin() {
    controls.autoRotate = false;
    clearTimeout(spinTimer);
    spinTimer = setTimeout(() => { if (spinWanted && !hover && !selected) controls.autoRotate = true; }, 3500);
  }
  controls.addEventListener("start", () => { flight = null; pauseSpin(); });
  controls.addEventListener("change", () => (needs = true));

  // Size
  function resize() {
    const w = view.clientWidth, h = view.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole brain in view on narrow screens
    camera.fov = w / h < 0.85 ? 38 : 30;
    camera.updateProjectionMatrix();
    needs = true;
  }
  new ResizeObserver(resize).observe(view);

  // Labels follow the model; hidden when their side faces away or is covered
  const tmp = new THREE.Vector3(), toCam = new THREE.Vector3(), normal = new THREE.Vector3();
  const centres = { cerebellum: new THREE.Vector3(CB.x, CB.y, 0) };
  function placeLabels() {
    if (labelLayer.classList.contains("is-off")) return;
    const w = view.clientWidth, h = view.clientHeight;
    const spots = [];
    for (const id in labels) {
      const l = labels[id];
      let best = null, bestDot = -2;
      for (const a of l.sides) {
        toCam.copy(camera.position).sub(a).normalize();
        if (id === "brainstem") normal.set(1, 0, 0);
        else if (id === "cerebellum") normal.copy(a).sub(centres.cerebellum).normalize();
        else normal.set(a.x, a.y + 0.05, a.z - Math.sign(a.z) * 0.25).normalize();
        const d = normal.dot(toCam);
        if (d > bestDot) { bestDot = d; best = a; }
      }
      let visible = bestDot > 0.12;
      if (visible) {
        ray.set(camera.position, tmp.copy(best).sub(camera.position).normalize());
        const hit = ray.intersectObjects(proxies, false)[0];
        const dist = camera.position.distanceTo(best);
        if (hit && hit.distance < dist - 0.06) {
          const hp = hit.object.userData.part || LOBES[hit.face.materialIndex];
          if (hp !== id) visible = false;
        }
      }
      tmp.copy(best).project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w, y = (-tmp.y * 0.5 + 0.5) * h;
      spots.push({
        el: l.el, x, y, below: l.el.classList.contains("is-below"), bw: l.el.offsetWidth, bh: l.el.offsetHeight,
        show: visible && x >= 60 && x <= w - 70 && y >= 64 && y <= h - 10,
      });
    }
    // Labels on the same level are nudged sideways so they never overlap (e.g. on narrow phones)
    const shown = spots.filter((s) => s.show);
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < shown.length; i++) {
        for (let j = i + 1; j < shown.length; j++) {
          const a = shown[i], b = shown[j];
          const ay = a.below ? a.y + 12 : a.y - 12 - a.bh, by = b.below ? b.y + 12 : b.y - 12 - b.bh;
          if (ay > by + b.bh + 2 || by > ay + a.bh + 2) continue;
          const push = (a.bw + b.bw) / 2 + 6 - Math.abs(a.x - b.x);
          if (push > 0) { const dir = a.x <= b.x ? 1 : -1; a.x -= dir * push / 2; b.x += dir * push / 2; }
        }
      }
    }
    for (const s of spots) {
      s.el.style.transform = `translate(${s.x}px, ${s.y}px)`;
      s.el.classList.toggle("is-hidden", !s.show);
    }
  }

  // Draw only when something changes, and only while the model is on screen
  let needs = true, onScreen = true, last = performance.now();
  new IntersectionObserver((en) => { onScreen = en[0].isIntersecting; }).observe(view);
  let lastLabel = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!onScreen || document.hidden) return;
    const flying = stepFlight(dt);
    const changed = controls.update(dt);
    const glowing = animateHighlight(dt);
    if (needs || flying || changed || glowing || controls.autoRotate) {
      renderer.render(scene, camera);
      if (now - lastLabel > 30) { placeLabels(); lastLabel = now; }
      needs = false;
    }
  }

  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); fallBack(); });

  resize();
  renderer.render(scene, camera);
  placeLabels();
  stage.classList.add("is-3d");
  tools.hidden = false;
  hint.textContent = stage.getAttribute(finePointer ? "data-hint-mouse" : "data-hint-touch");
  status.textContent = "";
  requestAnimationFrame(frame);
}

function makeMaterial(color) {
  return new THREE.MeshPhysicalMaterial({
    color: color.clone(),
    vertexColors: true,
    roughness: 0.5,
    metalness: 0,
    clearcoat: 0.3,
    clearcoatRoughness: 0.4,
    sheen: 0.25,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x000000),
  });
}
