// The listening floor: a dark liquid surface in 3D. Each sound is a glowing orb resting on it, and disturbs it in
// its own way (rain: tiny drops, sea: slow swells, train: a ring on every clack, drone: a standing wave, wind: drifting
// streaks, fire: flickering light and embers). Room units: the centre is 0,0, the edge is radius 1, x to the right
// and z towards you (the 2D room's y).
import * as THREE from "three";

const MAX_RIPPLES = 64;
const KIND = { rain: 0, clack: 1, wave: 2, touch: 3, pop: 4 };

const VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
precision highp float;
#define MAX_RIPPLES ${MAX_RIPPLES}
uniform float uTime, uWake, uGust;
uniform vec4 uRip[MAX_RIPPLES];   // x, z, start time, strength
uniform float uKind[MAX_RIPPLES];
uniform vec3 uOrb[6];             // x, z, level (0 when silent)
uniform vec3 uCol[6];
uniform float uMeter[6];
uniform int uDrone, uWind, uSea, uFire;
varying vec3 vWorld;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return s;
}

// a travelling ring around c: returns height and its slope (h, dh/dx, dh/dz)
vec3 ring(vec2 p, vec2 c, float age, float speed, float w, float k, float decay, float a) {
  vec2 dv = p - c;
  float d = max(length(dv), 1e-4);
  float x = d - age * speed;
  float env = exp(-x * x / (w * w)) * exp(-age * decay) * a / (1.0 + d * 2.0);
  float h = env * sin(x * k);
  float dh = env * (-2.0 * x / (w * w) * sin(x * k) + k * cos(x * k));
  return vec3(h, dh * dv / d);
}
// a steady wave spreading from c, fading with distance
vec3 hum(vec2 p, vec2 c, float k, float speed, float fall, float a) {
  vec2 dv = p - c;
  float d = max(length(dv), 1e-4);
  float env = exp(-d * fall) * a;
  float ph = d * k - uTime * speed;
  float h = env * sin(ph);
  float dh = env * (k * cos(ph) - fall * sin(ph));
  return vec3(h, dh * dv / d);
}

vec3 swell(vec2 p, vec2 dir, float k, float w, float a) {
  float ph = dot(p, dir) * k - uTime * w;
  return vec3(a * sin(ph), a * k * cos(ph) * dir);
}

vec3 surface(vec2 p) {
  // the water is never still: small waves crossing from a few directions
  vec3 s = swell(p, normalize(vec2(1.0, 0.35)), 23.0, 1.3, 0.00085)
         + swell(p, normalize(vec2(-0.45, 1.0)), 37.0, 1.9, 0.00055)
         + swell(p, normalize(vec2(0.8, -0.9)), 61.0, 2.7, 0.00032)
         + swell(p, normalize(vec2(-1.0, -0.2)), 14.0, 0.8, 0.0011);
  for (int i = 0; i < MAX_RIPPLES; i++) {
    vec4 r = uRip[i];
    float age = uTime - r.z;
    if (r.w <= 0.0 || age < 0.0 || age > 9.0) continue;
    float kd = uKind[i];
    if (kd < 0.5)      s += ring(p, r.xy, age, 0.30, 0.020, 190.0, 2.6, 0.0060 * r.w);
    else if (kd < 1.5) s += ring(p, r.xy, age, 0.55, 0.050, 70.0, 1.1, 0.0130 * r.w);
    else if (kd < 2.5) s += ring(p, r.xy, age, 0.13, 0.200, 20.0, 0.32, 0.0280 * r.w);
    else if (kd < 3.5) s += ring(p, r.xy, age, 0.45, 0.070, 55.0, 0.9, 0.0200 * r.w);
    else               s += ring(p, r.xy, age, 0.40, 0.030, 110.0, 2.2, 0.0060 * r.w);
  }
  if (uDrone >= 0 && uOrb[uDrone].z > 0.0) s += hum(p, uOrb[uDrone].xy, 34.0, 2.2, 3.2, 0.0016 * uOrb[uDrone].z * (0.6 + uMeter[uDrone]));
  if (uSea >= 0 && uOrb[uSea].z > 0.0) s += hum(p, uOrb[uSea].xy, 11.0, 0.9, 1.3, 0.0025 * uOrb[uSea].z);
  if (uWind >= 0 && uOrb[uWind].z > 0.0) {
    // streaks drifting left to right, strongest near the wind
    vec2 dv = p - uOrb[uWind].xy;
    float near = exp(-dot(dv, dv) * 3.5) * uOrb[uWind].z;
    float n = noise(vec2(p.x * 2.0 - uTime * 0.6 * uGust, p.y * 9.0));
    float ph = p.y * 60.0 + n * 9.0;
    float a = 0.0012 * near * (0.4 + uGust);
    s += vec3(a * sin(ph), 0.0, a * 60.0 * cos(ph));
  }
  return s;
}

void main() {
  vec2 p = vWorld.xz;
  float r = length(p);
  vec3 s = surface(p);
  vec3 N = normalize(vec3(-s.y, 1.0, -s.z));
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 R = reflect(-V, N);

  // dark lacquer, a faint sky in the reflection
  float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 col = vec3(0.020, 0.019, 0.022) * (0.7 + 0.3 * N.y);
  col += mix(vec3(0.012, 0.011, 0.016), vec3(0.09, 0.085, 0.11), smoothstep(-0.1, 0.7, R.y)) * fres;
  // a long soft light far behind the room, like a window at night: the ripples catch it as they move
  vec3 Lw = normalize(vec3(0.0, 0.32, -1.0));
  float band = pow(max(dot(R, Lw), 0.0), 18.0);
  col += vec3(0.55, 0.52, 0.62) * band * (0.10 + 0.9 * fres) * smoothstep(2.4, 0.2, r);

  // each orb lights the floor: a soft pool, a highlight on the ripples
  for (int i = 0; i < 6; i++) {
    float lvl = uOrb[i].z;
    if (lvl <= 0.0) continue;
    float flick = i == uFire ? 0.75 + 0.5 * uMeter[i] + 0.15 * sin(uTime * 23.0 + sin(uTime * 7.0) * 3.0) : 0.85 + 0.4 * uMeter[i];
    vec3 lp = vec3(uOrb[i].x, 0.09, uOrb[i].y);
    vec3 L = lp - vWorld;
    float d2 = dot(L, L);
    L = normalize(L);
    float pool = lvl * flick / (1.0 + d2 * 55.0);
    float spec = pow(max(dot(R, L), 0.0), 90.0) * lvl * flick * 3.0 / (1.0 + d2 * 4.0);
    // the reflection path: narrow across, long along the line to the camera, like lights on a harbour
    vec2 rh = normalize(R.xz), lh = normalize(L.xz);
    float across = 1.0 - dot(rh, lh);
    float path = exp(-across * 900.0) * exp(-abs(R.y - L.y) * 2.2);
    vec2 off = vWorld.xz - uOrb[i].xy;
    spec += path * lvl * flick * 1.1 * exp(-dot(off, off) * 2.2); // fades out within the room
    col += uCol[i] * (pool * (0.35 + 0.65 * max(dot(N, L), 0.0)) + spec);
  }
  // you: a small warm light at the centre
  {
    vec3 L = vec3(0.0, 0.05, 0.0) - vWorld;
    float d2 = dot(L, L);
    L = normalize(L);
    col += vec3(1.0, 0.93, 0.85) * (0.06 / (1.0 + d2 * 400.0) + pow(max(dot(R, L), 0.0), 120.0) * 0.5 / (1.0 + d2 * 10.0));
  }

  // the room's edge and two quiet rings, drawn on the water so they wobble with it
  vec2 q = p + N.xz * 0.06;
  float rq = length(q);
  float ang = atan(q.y, q.x);
  float edge = smoothstep(0.0035, 0.0, abs(rq - 1.0)) * step(0.45, fract(ang * 90.0 / 6.2831853));
  float rings = smoothstep(0.0025, 0.0, abs(rq - 0.66)) + smoothstep(0.0025, 0.0, abs(rq - 0.33));
  col += vec3(0.95, 0.92, 0.88) * (edge * 0.22 + rings * 0.05);

  // fade into the dark, and wake from the centre when you enter
  vec3 bg = vec3(0.0196);
  col = mix(bg, col + bg * 0.4, smoothstep(2.6, 1.0, r));

  // mist drifting over the water, tinted by what is playing and pooling around each sound,
  // brighter as each one gets louder. Slow, folded noise: calm, never still.
  vec3 tint = vec3(0.16, 0.10, 0.26) * 0.6;
  float energy = 0.0;
  for (int i = 0; i < 6; i++) {
    float lvl = uOrb[i].z;
    if (lvl <= 0.0) continue;
    vec2 dv = p - uOrb[i].xy;
    float w = lvl * (0.45 + 0.9 * uMeter[i]);
    tint += uCol[i] * w * exp(-dot(dv, dv) * 0.7);
    energy += w;
  }
  float t = uTime;
  vec2 wq = vec2(fbm(p * 0.55 + vec2(0.0, t * 0.018)), fbm(p * 0.55 + vec2(5.2, -t * 0.022)));
  float mist = fbm(p * 0.7 + wq * 2.0 + vec2(t * 0.012, 0.0));
  mist = smoothstep(0.32, 0.86, mist) * (0.55 + 0.45 * sin(t * 0.11 + p.x * 0.6));
  col += tint * mist * (0.30 + 0.08 * min(energy, 2.0)) * smoothstep(6.0, 0.4, r);
  col = mix(bg, col, smoothstep(uWake * 3.2, uWake * 3.2 - 0.6, r) * smoothstep(0.0, 0.15, uWake));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0; // dither: no banding in the dark
  gl_FragColor = vec4(col, 1.0);
}`;

const ORB_VERT = /* glsl */ `
varying vec3 vN; varying vec3 vV;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const ORB_FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uLevel, uMeter;
varying vec3 vN; varying vec3 vV;
void main() {
  float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.0);
  float on = 0.35 + 0.65 * uLevel;
  vec3 core = mix(uColor, vec3(1.0), 0.45 + 0.4 * uMeter) * (1.1 + 0.3 * uLevel);
  gl_FragColor = vec4(mix(core, uColor * 0.9, f * 0.7) * on, 1.0);
}`;

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.18, "rgba(255,255,255,.55)");
  grad.addColorStop(0.5, "rgba(255,255,255,.12)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createFloor(canvas, sounds) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch {
    return null; // no WebGL: the page falls back to the flat room
  }
  renderer.setClearColor(0x050505);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 50);
  const target = new THREE.Vector3(0, 0, 0.1);

  // the floor
  const rip = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0));
  const kinds = new Array(MAX_RIPPLES).fill(0);
  const idx = (id) => sounds.findIndex((s) => s.id === id);
  const uniforms = {
    uTime: { value: 0 }, uWake: { value: 0 }, uGust: { value: 0.6 },
    uRip: { value: rip }, uKind: { value: kinds },
    uOrb: { value: sounds.map(() => new THREE.Vector3()) },
    uCol: { value: sounds.map((s) => new THREE.Color(s.color)) },
    uMeter: { value: sounds.map(() => 0) },
    uDrone: { value: idx("drone") }, uWind: { value: idx("wind") }, uSea: { value: idx("sea") }, uFire: { value: idx("fire") },
  };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  let next = 0;

  // the orbs, each with a glow
  const glowTex = glowTexture();
  const orbs = sounds.map((s) => {
    const mat = new THREE.ShaderMaterial({ vertexShader: ORB_VERT, fragmentShader: ORB_FRAG, uniforms: { uColor: { value: new THREE.Color(s.color) }, uLevel: { value: 0 }, uMeter: { value: 0 } } });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.032, 32, 16), mat);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(s.color), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
    glow.renderOrder = 2; // over the water: a sprite standing in it would have its lower half cut off
    scene.add(mesh, glow);
    return { mesh, glow, mat, lift: 0 };
  });

  // embers above the fire, and rain falling around the rain
  const EMBERS = 140, DROPS = 120;
  const emberPos = new Float32Array(EMBERS * 3), emberLife = new Float32Array(EMBERS);
  const embers = Array.from({ length: EMBERS }, () => ({ x: 0, y: -1, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 1 }));
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
  emberGeo.setAttribute("life", new THREE.BufferAttribute(emberLife, 1));
  const emberMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uScale: { value: 1 } },
    vertexShader: `attribute float life; varying float vL; uniform float uScale;
      void main(){ vL = life; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = uScale * (2.0 + 3.0*life) / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vL; void main(){ float d = length(gl_PointCoord-0.5); if (d>0.5 || vL<=0.0) discard;
      vec3 c = mix(vec3(1.0,0.36,0.12), vec3(1.0,0.86,0.6), vL); gl_FragColor = vec4(c*(1.0-d*2.0)*vL, 1.0); }`,
  });
  scene.add(new THREE.Points(emberGeo, emberMat));
  let emberNext = 0;

  const dropPos = new Float32Array(DROPS * 6);
  const drops = Array.from({ length: DROPS }, () => ({ x: 0, y: -1, z: 0, v: 1 }));
  const dropGeo = new THREE.BufferGeometry();
  dropGeo.setAttribute("position", new THREE.BufferAttribute(dropPos, 3));
  const rainIdx = idx("rain");
  const dropMat = new THREE.LineBasicMaterial({ color: new THREE.Color(sounds[rainIdx].color), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
  scene.add(new THREE.LineSegments(dropGeo, dropMat));

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), v3 = new THREE.Vector3();
  let W = 1, H = 1, dist = 3;
  const view = { az: 0, el: 0.92, base: 0.92, tx: 0, ty: 0, wantAz: 0 };

  function resize(w, h) {
    W = w; H = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the room and the sounds parked beside it in view, on wide screens and tall ones
    // tall screens look down more steeply, so the room fills the width
    const tall = h > w * 1.15;
    view.base = tall ? 0.62 : 0.92;
    const halfW = tall ? 1.16 : w < 720 ? 1.28 : 1.62, halfH = tall ? 1.5 : 1.25;
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    dist = Math.max(halfH / tanV, halfW / (tanV * camera.aspect)) * 1.02;
    camera.updateProjectionMatrix();
    emberMat.uniforms.uScale.value = h * 0.004; // a few px per ember
  }

  return {
    renderer,
    resize,
    // a ripple on the floor at wall-clock time t (seconds), from the sound with this id
    ripple(kind, x, z, t, strength) {
      rip[next].set(x, z, t, strength);
      kinds[next] = KIND[kind];
      next = (next + 1) % MAX_RIPPLES;
    },
    ember(x, z, t, strength) {
      for (let n = 0; n < 1 + Math.round(strength * 2); n++) {
        const e = embers[emberNext];
        emberNext = (emberNext + 1) % EMBERS;
        Object.assign(e, { x: x + (Math.random() - 0.5) * 0.03, y: 0.05, z: z + (Math.random() - 0.5) * 0.03, vx: (Math.random() - 0.5) * 0.05, vy: 0.12 + Math.random() * 0.22, vz: (Math.random() - 0.5) * 0.05, t, life: 0.8 + Math.random() * 1.4 });
      }
    },
    // the floor point under a screen position (client px), or null
    pick(cx, cy) {
      ray.setFromCamera(new THREE.Vector2((cx / W) * 2 - 1, -(cy / H) * 2 + 1), camera);
      return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null;
    },
    // a room point (and height) on screen, in client px
    project(x, z, y = 0.04) {
      v3.set(x, y, z).project(camera);
      return { x: ((v3.x + 1) / 2) * W, y: ((1 - v3.y) / 2) * H };
    },
    // the camera leans a little with the pointer and turns a little between scenes
    look(px, py, turn) {
      view.tx = px; view.ty = py;
      if (turn !== undefined) view.wantAz = turn;
    },
    render(t, dt, state) {
      const { bodies, wake, gust, meter, hover, still } = state;
      uniforms.uTime.value = t;
      uniforms.uWake.value = wake;
      uniforms.uGust.value = gust;
      const k = still ? 1 : 1 - Math.pow(1 - 0.05, dt * 60);
      view.az += (view.wantAz + view.tx * 0.12 - view.az) * k;
      view.el += (view.base - view.ty * 0.08 - view.el) * k;
      const drift = still ? 0 : Math.sin(t * 0.07) * 0.05;
      camera.position.set(Math.sin(view.az + drift) * Math.sin(view.el) * dist, Math.cos(view.el) * dist, Math.cos(view.az + drift) * Math.sin(view.el) * dist);
      camera.lookAt(target);

      bodies.forEach((b, i) => {
        const o = orbs[i], m = meter[b.id] || 0;
        uniforms.uOrb.value[i].set(b.x, b.y, b.vol > 0 ? Math.max(0.05, b.vol) : 0);
        uniforms.uMeter.value[i] = m;
        o.lift += ((hover === b.id || b.dragging ? 1 : 0) - o.lift) * (still ? 1 : 1 - Math.pow(0.85, dt * 60));
        const bob = still ? 0 : Math.sin(t * 1.3 + i * 1.7) * 0.004;
        const y = 0.034 + o.lift * 0.05 + bob;
        o.mesh.position.set(b.x, y, b.y);
        o.mesh.scale.setScalar(1 + o.lift * 0.25 + m * 0.25);
        o.mat.uniforms.uLevel.value = b.vol;
        o.mat.uniforms.uMeter.value = m;
        o.glow.position.set(b.x, y, b.y);
        const size = (0.12 + b.vol * 0.38) * (0.85 + m * 0.6);
        o.glow.scale.set(size, size, 1);
        o.glow.material.opacity = b.vol > 0 ? 0.25 + b.vol * 0.55 : 0.08;
      });

      // embers rise and wander, rain falls around the rain orb
      for (let i = 0; i < EMBERS; i++) {
        const e = embers[i], age = t - e.t;
        let life = 0;
        if (e.y >= 0 && age >= 0 && age < e.life) {
          e.x += (e.vx + Math.sin(age * 5 + i) * 0.04) * dt; e.y += e.vy * dt; e.z += e.vz * dt;
          life = 1 - age / e.life;
        }
        emberPos[i * 3] = e.x; emberPos[i * 3 + 1] = e.y; emberPos[i * 3 + 2] = e.z;
        emberLife[i] = life;
      }
      emberGeo.attributes.position.needsUpdate = true;
      emberGeo.attributes.life.needsUpdate = true;

      const rain = bodies[rainIdx];
      const want = still ? 0 : Math.round(rain.vol * DROPS);
      for (let i = 0; i < DROPS; i++) {
        const d = drops[i];
        if (i < want) {
          if (d.y < 0) Object.assign(d, { x: rain.x + (Math.random() - 0.5) * 0.36, y: 0.35 + Math.random() * 0.25, z: rain.y + (Math.random() - 0.5) * 0.36, v: 0.9 + Math.random() * 0.5 });
          d.y -= d.v * dt;
        } else d.y = -1;
        const len = d.y < 0 ? 0 : 0.03;
        dropPos.set([d.x, Math.max(0, d.y), d.z, d.x - 0.003, Math.max(0, d.y) + len, d.z], i * 6);
      }
      dropGeo.attributes.position.needsUpdate = true;
      dropMat.opacity = 0.2 + rain.vol * 0.4;

      renderer.render(scene, camera);
    },
  };
}
