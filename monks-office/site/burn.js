/* Theme change as a burn: the old look is a sheet of paper on top, a ragged hole eats it from the switch outward,
   and the new look is already live underneath. The hole (clip-path) and the fire (WebGL2) share one outline. */
(function(){
"use strict";
const N=128;let gl=null,cv=null,pr=null,pp=null,busy=false,U={},V={},buf=null;
const VS="#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FS=`#version 300 es
precision highp float;out vec4 o;uniform vec2 c,s;uniform float t,k,fade,r[${N}];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
float rad(float a){float f=(a/6.2831853+.5)*float(${N});int i=int(floor(f))%${N};return mix(r[i],r[(i+1)%${N}],fract(f));}
float sd(vec2 p){vec2 d=p-c;return length(d)-rad(atan(d.y,d.x));}
vec3 ramp(float x){vec3 a=vec3(.30,.12,.86),b=vec3(.88,.13,.24),e=vec3(1.,.47,.08),g=vec3(1.,.83,.36),w=vec3(1.,.98,.9);
 return x<.22?mix(a,b,x/.22):x<.5?mix(b,e,(x-.22)/.28):x<.78?mix(e,g,(x-.5)/.28):mix(g,w,min(1.,(x-.78)/.22));}
void main(){vec2 p=vec2(gl_FragCoord.x,s.y*k-gl_FragCoord.y)/k;float d=sd(p);
 if(d>260.||d<-300.){o=vec4(0.);return;}
 float H=150.,f=0.;
 float w=fbm(vec2(p.x*.012,p.y*.012+t*1.9)),w2=fbm(vec2(p.x*.030+9.,p.y*.019+t*3.2)),j=h(p+fract(t))*.9;
 for(int i=0;i<20;i++){float q=(float(i)+j)/20.*H*(.45+w*1.1),v=q/H;
  vec2 z=p+vec2((w-.5)*q*1.5+(w2-.5)*q*.7,q);float e=exp(-pow(sd(z)/(9.+q*.10),2.));f=max(f,e*pow(1.-clamp(v,0.,1.),1.25)*smoothstep(.16+.42*v,.5+.42*v,w2*.75+w*.4));}
 float g=n(p*.35)*.5+n(p*.12+t)*.5,line=exp(-abs(d)/(1.4+g*2.4)),halo=exp(-abs(d-2.)/26.)*(.35+.4*g);
 f=clamp(max(max(f*1.22,line*1.05),halo*.62),0.,1.);
 float ch=d>0.?smoothstep(54.+g*30.,0.,d)*(.72+.28*g):0.;
 vec3 col=vec3(.085,.035,.03)*ch;float a=ch;float fa=smoothstep(.03,.5,f);vec3 fc=ramp(f);
 col=col*(1.-fa)+fc*fa;a=a+fa-a*fa;o=vec4(col,a)*fade;}`;
const PV="#version 300 es\nin vec4 b;uniform vec2 s;uniform float k;out float l;void main(){l=b.w;gl_Position=vec4(b.x/s.x*2.-1.,1.-b.y/s.y*2.,0.,1.);gl_PointSize=b.z*k*(.5+.5*b.w);}";
const PF="#version 300 es\nprecision mediump float;in float l;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d)*min(1.,l*1.8);vec3 c=mix(vec3(.75,.1,.3),mix(vec3(1.,.45,.08),vec3(1.,.93,.68),smoothstep(.5,1.,l)),smoothstep(0.,.5,l));o=vec4(c*a,a);}";
function prog(v,f){const p=gl.createProgram();for(const [t,x] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const q=gl.createShader(t);gl.shaderSource(q,x);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q));gl.attachShader(p,q)}gl.linkProgram(p);return p}
function init(){if(cv)return;cv=document.createElement("canvas");cv.className="burn";cv.setAttribute("aria-hidden","true");try{gl=cv.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return;pr=prog(VS,FS);pp=prog(PV,PF);["c","s","t","k","fade","r"].forEach(u=>U[u]=gl.getUniformLocation(pr,u));["s","k"].forEach(u=>V[u]=gl.getUniformLocation(pp,u));buf=[gl.createBuffer(),gl.createBuffer()];gl.bindBuffer(gl.ARRAY_BUFFER,buf[0]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)}catch(e){console.warn("burn",e);gl=null}}
const hash=i=>{const s=Math.sin(i*127.1)*43758.5453;return s-Math.floor(s)},n1=(x,p)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f),m=j=>hash(((j%p)+p)%p+p*31);return (m(i)*(1-u)+m(i+1)*u)*2-1};
/* root: element that carries the theme; swap(): applies the new theme to it; x, y: where the fire starts */
window.burn=function(root,x,y,swap){
  if(busy)return Promise.resolve(false);const W=innerWidth,Hh=innerHeight;if(matchMedia("(prefers-reduced-motion:reduce)").matches){swap();return Promise.resolve(true)}
  busy=true;init();const old=root.cloneNode(true),src=root.querySelectorAll("canvas"),dst=old.querySelectorAll("canvas");src.forEach((c,i)=>{dst[i].width=c.width;dst[i].height=c.height;try{if(c.width&&c.height)dst[i].getContext("2d").drawImage(c,0,0)}catch(e){}});
  const a=root.querySelectorAll("[data-scroll]"),b=old.querySelectorAll("[data-scroll]"),va=root.querySelectorAll("input,select"),vb=old.querySelectorAll("input,select");old.querySelectorAll("[id]").forEach(e=>e.removeAttribute("id"));old.removeAttribute("id");old.classList.add("sheet-old");old.setAttribute("aria-hidden","true");old.inert=true;document.body.append(old);a.forEach((e,i)=>b[i].scrollTop=e.scrollTop);va.forEach((e,i)=>vb[i].value=e.value);
  swap();if(gl){document.body.append(cv)}
  const far=Math.max(Math.hypot(x,y),Math.hypot(W-x,y),Math.hypot(x,Hh-y),Math.hypot(W-x,Hh-y))*1.22+40,D=2500,k=Math.min(1,900/Math.max(W,Hh))*Math.min(1.35,devicePixelRatio||1),seed=Math.random()*50,r=new Float32Array(N),em=[];
  if(gl){cv.width=Math.round(W*k);cv.height=Math.round(Hh*k)}
  return new Promise(done=>{let t0=null,last=0,gone=false;
    const step=ms=>{if(t0===null){t0=ms;last=ms}const T=ms-t0,dt=Math.min(.05,(ms-last)/1000),u=Math.min(1,T/D),e=u<.16?.10*Math.pow(u/.16,1.4):.10+.90*Math.pow((u-.16)/.84,1.75),R=e*far,t=T/1000;last=ms;
      let P="";for(let i=0;i<N;i++){const q=i/N,g=Math.min(1,R/120);r[i]=Math.max(0,R*(1+.13*n1(q*5+seed,5)+.07*n1(q*13+t*.5,13))+g*(10*n1(q*41+seed,41)+5*n1(q*97+t*1.3,97)));const A=(q-.5)*Math.PI*2;P+=(i?"L":"M")+(x+Math.cos(A)*r[i]).toFixed(1)+" "+(y+Math.sin(A)*r[i]).toFixed(1)}
      if(!gone){const c='path(evenodd,"M0 0H'+W+"V"+Hh+"H0Z"+P+'Z")';old.style.clipPath=c;if(u>=1){gone=true;old.remove();done(true)}}
      if(gl){if(u<1)for(let i=0;i<Math.min(9,2+R/70);i++){const j=Math.floor(Math.random()*N),A=(j/N-.5)*Math.PI*2,X=x+Math.cos(A)*r[j],Y=y+Math.sin(A)*r[j];if(X>-20&&X<W+20&&Y>-20&&Y<Hh+20&&em.length<420)em.push({x:X,y:Y,vx:(Math.random()-.5)*70,vy:-40-Math.random()*150,z:1.6+Math.random()*4.2,l:1,d:.55+Math.random()*.9,p:Math.random()*9})}
        const B=new Float32Array(em.length*4);let m=0;for(const q of em){q.l-=dt*q.d;q.vx+=Math.sin(t*5+q.p+q.y*.02)*120*dt;q.vy-=40*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;B[m++]=q.x;B[m++]=q.y;B[m++]=q.z;B[m++]=Math.max(0,q.l)}for(let i=em.length-1;i>=0;i--)if(em[i].l<=0)em.splice(i,1);
        gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        if(u<1){gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,buf[0]);const l=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.uniform2f(U.c,x,y);gl.uniform2f(U.s,W,Hh);gl.uniform1f(U.t,t);gl.uniform1f(U.k,k);gl.uniform1f(U.fade,Math.min(1,T/140));gl.uniform1fv(U.r,r);gl.drawArrays(gl.TRIANGLES,0,3)}
        if(em.length){gl.useProgram(pp);gl.bindBuffer(gl.ARRAY_BUFFER,buf[1]);gl.bufferData(gl.ARRAY_BUFFER,B,gl.DYNAMIC_DRAW);const l=gl.getAttribLocation(pp,"b");gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0);gl.uniform2f(V.s,W,Hh);gl.uniform1f(V.k,k);gl.drawArrays(gl.POINTS,0,em.length)}}
      if(u<1||gl&&em.length)requestAnimationFrame(step);else{cv.remove();busy=false}};requestAnimationFrame(step)})};
})();
