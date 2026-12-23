/* The cave behind the calendar, the pass and the footer: one photo (cave-art.js) that fades into the dark on both sides.
   The light sways and flickers, dust drifts through it, and the diver in the photo breathes and kicks slowly. */
(() => {
  const $ = s => document.querySelector(s), box = $('#cave'), canvas = $('#caveSea'); if (!box) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return;
  let W = 1, H = 1, D = 1, time = 0, last = 0, ready = false, born = 0;
  const fs = `#version 300 es
  precision highp float;uniform vec2 R;uniform vec4 B;uniform float D,T,IN;uniform sampler2D X;out vec4 o;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec2 p=vec2(gl_FragCoord.x/D,R.y-gl_FragCoord.y/D), t=(p-B.xy)/B.zw, e;
    // the diver: the whole body drifts up and down, the legs swing from the hip, one against the other
    float body=smoothstep(.50,.57,t.x)*(1.-smoothstep(.69,.77,t.x))*smoothstep(.43,.49,t.y)*(1.-smoothstep(.80,.88,t.y)), leg=smoothstep(.61,.79,t.y); vec2 mv=vec2(0.,.0042*sin(T*.8))*body;
    float side2=smoothstep(.612,.648,t.x+(.74-t.y)*.10); mv.x+=body*leg*leg*mix(.017*sin(T*1.25),.017*sin(T*1.25+2.5),side2); mv.x+=body*.0035*sin(T*.55);
    // the beam: the rays lean a little to one side and back
    float beam=smoothstep(.16,.36,t.y)*(1.-body)*smoothstep(.16,.26,t.x)*(1.-smoothstep(.80,.95,t.x)); mv.x+=beam*(t.y-.14)*(.030*sin(T*.42)+.012*sin(T*.93+1.));
    e=clamp(t+mv,vec2(.012),vec2(.988));
    // past the edge of the photo its own soft colours carry on and sink into black
    float out1=max(-t.x,t.x-1.), near=smoothstep(.16,.0,min(t.x,1.-t.x)); vec3 c=mix(texture(X,e).rgb,textureLod(X,e,6.5).rgb,near); c=mix(c,vec3(.0,.006,.016),smoothstep(.0,.75,out1));
    float l=dot(c,vec3(.2,.5,.3)), a=(t.x-.24)/(t.y+.16), ray=noise(vec2(a*20.+T*.20,T*.34))*.55+noise(vec2(a*46.-T*.34,T*.45+3.))*.45, lit=smoothstep(.07,.34,l)*smoothstep(.20,.33,t.y); c*=1.+(ray-.5)*1.15*lit; c+=vec3(.05,.22,.26)*pow(ray,3.)*lit*.8;
    for(int i=0;i<2;i++){ float s=24.+float(i)*20.; vec2 q=p/R.y*s+vec2(T*.05,-T*.09*(1.+float(i)*.5)), id=floor(q); float r=hash(id+float(i)*7.); if(r>.87){ vec2 f=fract(q)-.5-(vec2(hash(id+3.),hash(id+5.))-.5)*.7; c+=vec3(.5,.9,1.)*smoothstep(.07,.0,length(f))*(.03+l*.9)*(r-.87)*6.; } }
    o=vec4(c*IN+(hash(p+fract(T)*61.)-.5)*.012,1.); }`;
  const sh = (k, s) => { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(q)); return q; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); const un = Object.fromEntries(['R', 'B', 'D', 'T', 'IN'].map(n => [n, gl.getUniformLocation(pr, n)]));
  function load() {
    if (load.on) return; load.on = true; const s = document.createElement('script'); s.src = 'js/cave-art.js?v=85'; s.onload = async () => { const i = new Image(); i.src = window.BELOW_CAVE; await i.decode(); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); ready = true; }; document.head.append(s);
  }
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!still) time += dt; const b = box.getBoundingClientRect(); if (b.top < H * 2) load(); if (b.top > H || b.bottom < 0 || !ready) return; born = Math.min(1, born + dt * 1.6);
    const phone = W < 760, h = H * (phone ? 1.12 : 1.20), w = h * 2 / 3, x = phone ? (W - w) / 2 : Math.min(W * .54, W - w * .92) - w * .22; gl.uniform2f(un.R, W, H); gl.uniform4f(un.B, x, H * (phone ? -.02 : -.045), w, h); gl.uniform1f(un.D, D); gl.uniform1f(un.T, time); gl.uniform1f(un.IN, born); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function size() { W = document.documentElement.clientWidth; H = canvas.clientHeight || innerHeight; D = Math.min(devicePixelRatio || 1, 1.5); canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); gl.viewport(0, 0, canvas.width, canvas.height); }
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - H) < 120) return; lw = innerWidth; size(); }); size(); requestAnimationFrame(frame);
})();
