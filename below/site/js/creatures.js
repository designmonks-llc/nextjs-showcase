/* Sea creatures: each is one cut-out picture on a soft grid.
   The grid bends in the way that animal really moves: the turtle rows, the manta flaps,
   and the coral sways a little. */
window.makeCreatures = canvas => {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return null;
  const KIND = { turtle: 0, manta: 1, reef: 2, shark: 3 }, RATIO = { shark: .3426, manta: .4297, turtle: .5085, reef: 1.4729 };
  const vs = `#version 300 es
  precision highp float;in vec2 a;uniform vec2 S,P,Z;uniform float T,K,R;out vec2 t;out vec2 q;
  void main(){ t=a; vec2 p=a-.5; float s=a.x,v=a.y;
    if(K<.5){ float f=smoothstep(.42,1.,v)*smoothstep(.75,.35,s); p.x+=f*.16*sin(T*1.3); p.y-=f*.1*cos(T*1.3)+.02*sin(T*1.3+.8); }
    else if(K<1.5){ float w=abs(s-.5)*2.; p.y-=.4*pow(w,1.8)*sin(T*1.25-w*1.5); p.x*=1.-.1*pow(w,2.)*(.5+.5*cos(T*1.25-w*1.5)); }
    else if(K>2.5){ float g=smoothstep(.40,1.,s); p.x-=g*g*.045*(.5+.5*sin(T*1.5)); p.y+=g*.02*sin(T*1.5+s*3.)-.006*sin(T*1.5); }
    else { p.x+=.0035*sin(T*.9+v*22.+s*9.)*(1.-s); }
    vec2 w=p*Z; float c=cos(R),n=sin(R); w=vec2(w.x*c-w.y*n,w.x*n+w.y*c)+P; q=w; gl_Position=vec4(w.x/S.x*2.-1.,1.-w.y/S.y*2.,0.,1.); }`;
  const fs = `#version 300 es
  precision highp float;in vec2 t,q;uniform sampler2D E;uniform vec3 C;uniform float T,K,M,G,O,B;out vec4 o;
  void main(){ vec4 c=texture(E,t); vec3 k=c.rgb*B;
    float web=pow(.5+.5*sin(q.x*.028+sin(q.y*.02+T*.9)*2.2+T*.6),5.); k+=c.a*vec3(.4,.8,.85)*web*G*(1.-smoothstep(.2,.7,t.y));
    float m=M,al=1.; if(K>1.5&&K<2.5){ m=mix(M,1.,smoothstep(.45,.95,t.y)*.75); al=1.-smoothstep(.84,.99,t.y); } k=mix(k,C*c.a,m); o=vec4(k,c.a)*O*al; }`;
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  const u = Object.fromEntries(['S', 'P', 'Z', 'T', 'K', 'R', 'C', 'M', 'G', 'O', 'B'].map(n => [n, gl.getUniformLocation(pr, n)]));
  const NX = 44, NY = 24, pts = [], idx = []; for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) pts.push(x / NX, y / NY);
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * (NX + 1) + x; idx.push(i, i + 1, i + NX + 1, i + 1, i + NX + 2, i + NX + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tex = {}; let W = 1, H = 1, clean = true;
  // pictures are heavy, so they come in after the first screen is up
  const load = () => { const s = document.createElement('script'), go = () => Object.entries(window.BELOW_SEA).forEach(([k, src]) => { const i = new Image(); i.src = src; i.decode().then(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); tex[k] = t; }); }); if (window.BELOW_SEA) { go(); return; } s.src = 'js/creatures-art.js?v=62'; s.onload = go; document.head.append(s); };
  return {
    load, RATIO,
    size(w, h) { W = w; H = h; const d = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); gl.viewport(0, 0, canvas.width, canvas.height); },
    /* list of { who, x, y, w, turn, tint, murk, glow, light, alpha } */
    draw(list, time) {
      if (!list.length && clean) return; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); clean = !list.length; gl.uniform2f(u.S, W, H);
      for (const c of list) { if (!tex[c.who] || c.alpha <= .003) continue; const h = c.w * RATIO[c.who], fw = c.flip ? -c.w : c.w;
        const put = (x, y, w, hh, k, tint, murk, alpha) => { gl.uniform2f(u.P, x, y); gl.uniform2f(u.Z, w, hh); gl.uniform1f(u.K, k); gl.uniform3fv(u.C, tint); gl.uniform1f(u.M, murk); gl.uniform1f(u.O, alpha); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); };
        gl.uniform1f(u.T, time); gl.uniform1f(u.R, c.turn || 0); gl.uniform1f(u.G, c.glow || 0); gl.uniform1f(u.B, c.light || 1); gl.bindTexture(gl.TEXTURE_2D, tex[c.who]);
        put(c.x, c.y, fw, h, KIND[c.who], c.tint, c.murk, c.alpha); gl.uniform1f(u.R, 0);
      }
    }
  };
};
