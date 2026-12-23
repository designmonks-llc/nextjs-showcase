/* The world under the surface and the way she swims through it.
   Everything here is [share of the width, screens down]. The words, the reef and the animals stay put in the water,
   the page scrolls past them, and she follows one winding line around each block of words.
   There are four blocks, one for each level in data.js. A point marked 1 carries the number of that step. */
window.makeRoute = (W, H, ropeX) => {
  const phone = W < 760, LEVELS = 4, T = [1.7, 3.15, 4.75, 6.55], MID = .5, LEN = phone ? H * .28 : Math.min(H * .44, W * .30), END = phone ? H * .478 : Math.min(H * .664, W * .62), HOLD = END * .84;
  const SIDE = ['right', 'left', 'right', 'left'], CAM3 = T[3] - MID, CAM_END = CAM3 + 1.2, xe = (ropeX + .1 * END) / W, r = phone ? Math.min(H * .085 / W, (1.02 - xe) / 2) : Math.min(H * .115 / W, (.94 - xe) / 2), up = r * W / H * 1.1, x0 = phone ? .87 : .79, xr = phone ? .82 : ropeX / W + .036;
  const list = phone
    ? [[x0, -2.4], [x0, -1.2], [x0, -.4], [x0, .2], [x0, .6], [.80, .92], [.56, 1.12], [.28, 1.24], [.14, 1.48], [.13, 1.74, 1], [.17, 2.02], [.34, 2.26], [.62, 2.38], [.84, 2.60], [.86, 2.90], [.85, 3.18, 1], [.84, 3.42], [.70, 3.66], [.44, 3.74], [.18, 3.86], [.10, 4.14], [.11, 4.52], [.13, 4.80, 1], [.16, 5.08], [.32, 5.32], [.58, 5.42], [.78, 5.60], [xr, 5.90], [xr, 6.25], [xr, 6.58, 1], [xr, 6.90], null]
    : [[x0, -2.4], [x0, -1.2], [x0, -.4], [x0, .2], [x0, .62], [.765, .94], [.66, 1.13], [.53, 1.22], [.435, 1.40], [.41, 1.68, 1], [.44, 1.96], [.56, 2.17], [.70, 2.26], [.81, 2.46], [.80, 2.74], [.67, 2.92], [.555, 3.04], [.505, 3.24, 1], [.47, 3.52], [.35, 3.72], [.17, 3.82], [.055, 4.08], [.04, 4.42], [.07, 4.76, 1], [.16, 5.02], [.29, 5.17], [.43, 5.28], [.56, 5.43], [.65, 5.64], [xr, 5.92], [xr, 6.20], [xr, 6.50, 1], [xr, 6.88], null];
  list.push([xr + .012, CAM_END - .18], [(xr + xe + 2 * r) / 2, CAM_END - .02], [xe + 2 * r, CAM_END + .16], [xe + 2 * r, CAM_END + .40], [xe + r, CAM_END + .40 + up], [xe, CAM_END + .40], [xe - .004, CAM_END + .32]);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const P = [], nodeAt = []; let last = 0; list.forEach(q => { if (!q) { last = P.length - 1; return; } if (q[2]) nodeAt.push(P.length); P.push([q[0] * W, q[1] * H]); });
  const headY = H * (phone ? .2 : .30); P.push([ropeX, headY - .16 * END + CAM_END * H]);               // the last point is her hand on the rope
  // a smooth curve through the points
  const C = [], at = [], len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], d2 = Math.sqrt(len(p1, p2)), d1 = i ? Math.sqrt(len(p0, p1)) : d2, d3 = i < P.length - 2 ? Math.sqrt(len(p2, p3)) : d2; at[i] = C.length;
    const m1 = [0, 1].map(k => (p2[k] - p1[k]) + (i ? d2 * ((p1[k] - p0[k]) / d1 - (p2[k] - p0[k]) / (d1 + d2)) : 0)), m2 = [0, 1].map(k => (p2[k] - p1[k]) + (i < P.length - 2 ? d2 * ((p3[k] - p2[k]) / d3 - (p3[k] - p1[k]) / (d2 + d3)) : 0));
    for (let j = 0; j < 40; j++) { const t = j / 40, a = 2 * t ** 3 - 3 * t * t + 1, b = t ** 3 - 2 * t * t + t, c = 3 * t * t - 2 * t ** 3, d = t ** 3 - t * t; C.push([0, 1].map(k => a * p1[k] + b * m1[k] + c * p2[k] + d * m2[k])); } }
  C.push(P[P.length - 1]); const S = [0]; for (let i = 1; i < C.length; i++) S[i] = S[i - 1] + len(C[i - 1], C[i]); const total = S[S.length - 1], calm = S[at[last]];
  // the same curve again in even steps, with heading and which way she faces
  const DS = 4, n = Math.ceil(total / DS) + 1, X = new Float32Array(n), Y = new Float32Array(n), A = new Float32Array(n), F = new Float32Array(n), raw = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++) { const s = Math.min(total, i * DS); while (j < S.length - 2 && S[j + 1] < s) j++; const t = clamp((s - S[j]) / (S[j + 1] - S[j] || 1)); X[i] = C[j][0] + (C[j + 1][0] - C[j][0]) * t; Y[i] = C[j][1] + (C[j + 1][1] - C[j][1]) * t; }
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 3), b = Math.min(n - 1, i + 3); let h = Math.atan2(Y[b] - Y[a], X[b] - X[a]); if (i) { while (h - A[i - 1] > Math.PI) h -= 2 * Math.PI; while (h - A[i - 1] < -Math.PI) h += 2 * Math.PI; } A[i] = h; }
  let side = 0; for (let i = 0; i < n; i++) { const c = Math.cos(A[i]); if (c > .35) side = 1; else if (c < -.35) side = 0; raw[i] = side; }                                 // she always turns so her back is up
  const half = Math.round(LEN * .16 / DS); let sum = 0; for (let i = -half; i < n; i++) { const a = i + half, b = i - half - 1; sum += raw[Math.min(n - 1, a)]; if (b >= -half) sum -= raw[clamp(b, 0, n - 1)]; if (i >= 0) F[i] = ease(sum / (2 * half + 1)); }
  const pick = (K, s) => { const q = clamp(s / DS, 0, n - 1.001), i = Math.floor(q); return K[i] + (K[i + 1] - K[i]) * (q - i); };
  // how far along the line she is for a given place of the page: a smoothed depth, so bends and climbs take their own time
  const M = 420, g = total / (M - 1), sg = H * .62, soft = new Float32Array(M); for (let i = 0; i < M; i++) { let a = 0, b = 0; for (let j = 0; j < M; j++) { const k = Math.exp(-.5 * ((i - j) * g / sg) ** 2), s = j * g; a += k * Math.min(pick(Y, s), T[3] * H + Math.max(0, s - calm)); b += k; } soft[i] = Math.max(i ? soft[i - 1] + g * .04 : -1e9, a / b); }
  const find = y => { let a = 0, b = M - 1; while (b - a > 1) { const m = (a + b) >> 1; if (soft[m] < y) a = m; else b = m; } return (a + clamp((y - soft[a]) / (soft[b] - soft[a] || 1))) * g; };
  const along = cam => Math.min(calm, find(cam + H * MID) + LEN * .42), finish = f => { const s = along(CAM3 * H), k = clamp(f / .86), m = clamp(H * 2.1 / (total - s), .5, 1.6); return s + (total - s) * (m * k + (3 - 2 * m) * k * k + (m - 2) * k ** 3); };       // keeps her speed, then settles to a stop
  return { LEN, END, HOLD, T, SIDE, MID, CAM3, CAM_END, headY, ropeX, x0: x0 * W, total, calm, DS, n, X, Y, nodes: nodeAt.map(i => ({ s: S[at[i]], x: P[i][0], y: P[i][1] })), along, finish, x: s => pick(X, s), y: s => pick(Y, s), a: s => pick(A, s), f: s => pick(F, s), up: -Math.PI / 2 + 2 * Math.PI * Math.round((A[n - 1] + Math.PI / 2) / (2 * Math.PI)) };
};
