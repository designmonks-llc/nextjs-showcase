// The seat engine. A venue is plain data (see VENUES in app.js); this file turns it into a room,
// places every seat, and moves the camera between overview, section and seat.
const Stage=(()=>{
 if(!window.THREE)return{ok:false};
 const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),cv=document.getElementById('gl');let R;
 try{R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){return{ok:false}}
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
 let ratio=Math.min(devicePixelRatio||1,1.75);R.setPixelRatio(ratio);
 const scene=new T.Scene();scene.background=new T.Color('#0b0c0e');scene.fog=new T.FogExp2('#121316',.008);
 const cam=new T.PerspectiveCamera(50,1,.12,400),pipCam=new T.PerspectiveCamera(66,1.6,.12,300),probe=new T.PerspectiveCamera();cam.rotation.order='YXZ';
 const hemi=new T.HemisphereLight('#eef0f4','#3a3c42',1),glow=new T.PointLight('#fff',0,0,1.1),key=new T.DirectionalLight('#fff4e6',1);scene.add(hemi,glow,key,key.target);
 {const e=new T.Scene(),p=(c,k,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};e.background=new T.Color('#050506');p('#fff2e0',5,14,6,0,3,-10);p('#dfe6f5',2.2,3,12,-10,4,2);p('#ffd2a0',3,2,12,10,3,3);p('#ffe9d0',2,10,2,.1,10,0);const g=new T.PMREMGenerator(R);scene.environment=g.fromScene(e,.03).texture}
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=5;
 const COL=['#737b87','#adb4be','#eef0f3','#767d88'].map(k=>new T.Color(k)),TAKEN=new T.Color('#0b0c0e'),PICK=new T.Color('#e0a95a'),HOV=new T.Color('#f0d5ab');
 const tex=document.createElement('canvas');tex.width=1024;tex.height=436;const tc=tex.getContext('2d');const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearFilter;map.generateMipmaps=false;const tex2=document.createElement('canvas');tex2.width=400;tex2.height=560;const tc2=tex2.getContext('2d'),map2=new T.CanvasTexture(tex2);map2.colorSpace=T.SRGBColorSpace;map2.minFilter=T.LinearFilter;map2.generateMipmaps=false;
 let W=1,H=1,room=null,art='ferry',title='',mode='home',sec=null,hover=null,hoverSec=null,sel=new Set(),pip=null,on=true,dirty=true,t0=performance.now();
 const cur={p:V(0,8,20),t:V(0,3,0),f:50,o:0,ox:0,h:.3};let from=null,to=null,k=1,dur=1.7;const usr={yaw:0,pit:0,zoom:1,px:0,pz:0},mouse={x:0,y:0};
 const api={ok:true,onpick(){},onhover(){},onframe(){},insets:()=>({t:70,b:180,l:0,r:0})};

 /* geometry helpers */
 function merge(parts){let n=0;const gs=parts.map(([g,c])=>{g=g.index?g.toNonIndexed():g;n+=g.attributes.position.count;return[g,new T.Color(c)]});const p=new Float32Array(n*3),q=new Float32Array(n*3),c=new Float32Array(n*3);let o=0;for(const[g,k]of gs){p.set(g.attributes.position.array,o*3);q.set(g.attributes.normal.array,o*3);for(let i=0;i<g.attributes.position.count;i++)c.set([k.r,k.g,k.b],(o+i)*3);o+=g.attributes.position.count;g.dispose()}
  const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(p,3));b.setAttribute('normal',new T.BufferAttribute(q,3));b.setAttribute('color',new T.BufferAttribute(c,3));return b}
 const slab=(w,h,d,r,seg)=>{const s=new T.Shape(),x=w/2-r,y=h/2-r;s.absarc(x,y,r,0,TAU/4);s.absarc(-x,y,r,TAU/4,TAU/2);s.absarc(-x,-y,r,TAU/2,TAU*.75);s.absarc(x,-y,r,TAU*.75,TAU);const b=Math.min(d*.3,.03);const g=new T.ExtrudeGeometry(s,{depth:d-b*2,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:seg>2?2:1,curveSegments:seg});g.translate(0,0,-d/2+b);return g};
 const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
 const dec=(b,T)=>new T(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);
 function model(name){const m=SEATS[name],p=dec(m.p,Int16Array),q=dec(m.q,Int8Array),k=dec(m.c,Uint8Array),n=m.n,P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3);
  for(let i=0;i<n;i++){const j=i%3==1?i+1:i%3==2?i-1:i;for(let a=0;a<3;a++){P[i*3+a]=p[j*3+a]/2000;N[i*3+a]=q[j*3+a]/127;K[i*3+a]=(k[j*3+a]/255)**1.6}}
  const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(P,3));b.setAttribute('normal',new T.BufferAttribute(N,3));b.setAttribute('color',new T.BufferAttribute(K,3));return b}
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o}),mesh=(g,m,x=0,y=0,z=0)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);return a};
 const D=new T.Object3D(),place=(im,i,x,y,z,ry=0,s=1)=>{D.position.set(x,y,z);D.rotation.set(0,ry,0);D.scale.setScalar(s);D.updateMatrix();im.setMatrixAt(i,D.matrix)};
 const beamMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{c:{value:new T.Color('#e8eaee')},a:{value:1}},vertexShader:'varying float v;varying vec3 n,e;void main(){v=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;uniform float a;varying float v;varying vec3 n,e;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),2.2);gl_FragColor=vec4(c,a*f*pow(v,1.6)*.27);}'});
 const softTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(.45,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
 const halo=(w,h,x,y,z,o=.5)=>{const m=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:softTex,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}),x,y,z);m.userData.tint=1;return m};
 const screen=(w,h,x,y,z)=>mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:h>w?map2:map,toneMapped:false,fog:false}),x,y,z);
 const letter=i=>i<26?String.fromCharCode(65+i):'A'+String.fromCharCode(39+i);

 function cinema(s,g){const seats=[],n=s.cols,sw=.62,ais=1.15;const chunk=(n)=>{const q=Math.round(n*.23);return[q,n-2*q,q]};let z=6.2,y=0;const full=n*sw+2*ais,rw=full+3.2,steps=[];
  for(let r=0;r<s.rows;r++){const vip=r>=s.rows-s.vip,w=vip?1.02:sw,m=vip?Math.max(4,Math.floor(n*sw/w)-1):n,ch=chunk(m),tier=vip?2:r>=s.rows*.42?1:0,pitch=vip?1.75:1.12;let x=-(m*w+2*ais)/2,c=0;
   ch.forEach((q,ci)=>{for(let i=0;i<q;i++){c++;const cx=x+w/2;seats.push({id:letter(r)+c,row:letter(r),num:c,r,sec:'hall',x:cx,y,z:z-cx*cx*.013,ry:cx*.022,tier,price:s.price[tier],w});x+=w}if(ci<2)x+=ais});
   steps.push([z,y,pitch]);z+=pitch;y+=s.rake*(vip?1.3:1)}
  const depth=z+2.2,sW=Math.min(rw-1.4,full*.98),sH=sW/2.35,roof=Math.max(sH+2.6,y+3.6),cy=1.1+sH/2;
  const floor=M('#17181b'),riser=M('#1c1e22'),wall=M('#2a2c32',{side:T.BackSide});
  const rb=mesh(new T.BoxGeometry(rw,roof+.6,depth+1.2),wall,0,roof/2-.3,depth/2-.6);g.add(rb);
  g.add(mesh(new T.PlaneGeometry(rw,depth).rotateX(-TAU/4),floor,0,0,depth/2));
  steps.forEach(([sz,sy,p])=>{if(sy>0)g.add(mesh(new T.BoxGeometry(rw,sy,p+.02),floor,0,sy/2,sz+.12))});
  const led=new T.InstancedMesh(new T.BoxGeometry(ais*.8,.03,.04),new T.MeshBasicMaterial({color:'#d9ba8c',toneMapped:false}),steps.length*2);const ax=(chunk(n)[1]*sw+ais)/2;steps.forEach(([sz,sy,p],i)=>{place(led,i*2,-ax,sy+.02,sz-p/2+.13);place(led,i*2+1,ax,sy+.02,sz-p/2+.13)});g.add(led);
  // walls like the render: fine slats, a sconce every sixth, a line of light at the ceiling
  const nf=Math.floor(depth/.42),fin=new T.InstancedMesh(new T.BoxGeometry(.16,1,.13),M('#2e2e31',{roughness:.45}),nf*2),lamp=new T.InstancedMesh(new T.BoxGeometry(.09,1,.06),new T.MeshBasicMaterial({color:'#ffdcae',toneMapped:false}),nf*2),trim=new T.InstancedMesh(new T.BoxGeometry(.12,1,.03),M('#b98d58',{metalness:1,roughness:.3}),nf*4);let a=0,b2=0,c2=0;
  const put=(im,k,x,y,z,h)=>{D.rotation.set(0,0,0);D.scale.set(1,h,1);D.position.set(x,y,z);D.updateMatrix();im.setMatrixAt(k,D.matrix)};
  for(let i=0;i<nf;i++)[-1,1].forEach(d=>{const zz=.5+i*.42,yy=Math.max(0,(zz-6)/1.12*s.rake);if(i%6==3){put(lamp,b2++,d*(rw/2-.13),yy+2.9,zz,2.3);put(trim,c2++,d*(rw/2-.09),yy+2.9,zz-.07,2.7);put(trim,c2++,d*(rw/2-.09),yy+2.9,zz+.07,2.7)}else{const hh=Math.max(1,roof-yy-.7);put(fin,a++,d*(rw/2-.09),yy+hh/2+.1,zz,hh)}});fin.count=a;lamp.count=b2;trim.count=c2;fin.castShadow=true;g.add(fin,lamp,trim);[-1,1].forEach(d=>[.3,.72].forEach(q=>{const l=new T.PointLight('#ffb877',15,0,1.7);l.position.set(d*(rw/2-1),q*y+3,depth*q);g.add(l)}));
  [-1,1].forEach(d=>g.add(mesh(new T.PlaneGeometry(.05,depth-1).rotateX(TAU/4),new T.MeshBasicMaterial({color:'#ffdcae',toneMapped:false}),d*(rw/2-1),roof-.5,depth/2)));
  for(let i=0;i<Math.floor(depth/3.1);i++)g.add(mesh(new T.PlaneGeometry(rw-2.6,2.5).rotateX(TAU/4),M('#34363b'),0,roof-.42+(i%2)*.1,2.2+i*3.1));
  g.userData.lamp=lamp.material;
  g.add(mesh(new T.PlaneGeometry(rw,depth).rotateX(TAU/4),M('#1b1d21'),0,roof,depth/2));
  g.add(mesh(new T.BoxGeometry(sW+.5,sH+.5,.2),M('#08090a'),0,cy,.28),screen(sW,sH,0,cy,.42),halo(sW*1.9,sH*2.2,0,cy,.36,.38));
  const bl=depth-1.5,b=mesh(new T.CylinderGeometry(.12,sH*.52,bl,28,1,true),beamMat.clone(),0,(roof-.7+cy)/2,depth/2+.2);b.scale.x=2.0;b.lookAt(0,cy,.4);b.rotateX(-TAU/4);b.userData.proj=1;g.add(b);
  key.position.set(-6,roof+14,depth+8);key.target.position.set(0,0,depth*.4);
  return{seats,secs:[],focus:V(0,cy,.4),light:V(0,cy,3.2),lp:26,roof,home:{p:V(rw*.13,y*.72+2.7,z*.82),t:V(0,cy+.2,0),f:54},dir:V(0,.86,1),kind:'cinema',eye:1.18}}

 function concert(s,g){const seats=[],secs=[],w=s.w,d=s.d,sw=s.stage;
  s.blocks.forEach(b=>{const cs=Math.cos(b.ry||0),sn=Math.sin(b.ry||0),list=[];for(let r=0;r<b.rows;r++)for(let c=0;c<b.cols;c++){const lx=(c-(b.cols-1)/2)*.62,lz=r*(b.rake?.95:1),o={id:`${b.id}-${letter(r)}${c+1}`,row:letter(r),num:c+1,r,sec:b.id,x:b.x+lx*cs+lz*sn,y:(b.y||0)+r*(b.rake||0),z:b.z-lx*sn+lz*cs,ry:b.ry||0,tier:b.tier,price:b.price,w:.62};seats.push(o);list.push(o)}
   secs.push({...b,list});
   if(b.rake){const gr=new T.Group();gr.position.set(b.x,0,b.z);gr.rotation.y=b.ry||0;for(let r=0;r<b.rows;r++){const h=(b.y||0)+r*b.rake;gr.add(mesh(new T.BoxGeometry(b.cols*.62+.5,h,.97),M('#26282d'),0,h/2,r*.95+.05))}
    gr.add(mesh(new T.BoxGeometry(b.cols*.62+.5,.5,.08),M('#33363c'),0,(b.y||0)+.2,-.62),mesh(new T.BoxGeometry(b.cols*.62+.5,.05,.1),new T.MeshBasicMaterial({color:'#d9ba8c'}),0,(b.y||0)+.47,-.62));g.add(gr)}});
  const p=s.pit;
  const spots=[];for(let i=0;i<24;i++)spots.push({id:`${p.id}-${i+1}`,ga:1,row:'Standing',num:i+1,r:0,sec:p.id,x:((i%6)-2.5)*p.w/7,y:0,z:p.z+p.d*(.35+.16*(i/6|0)),ry:0,tier:3,price:p.price,w:.6});
  secs.unshift({...p,ga:1,list:spots,x:0});seats.push(...spots);
  // the standing area is a lit piece of floor with a fine edge
  const pit=mesh(new T.PlaneGeometry(p.w,p.d).rotateX(-TAU/4),new T.MeshBasicMaterial({color:'#767d88',transparent:true,opacity:.28}),0,.02,p.z+p.d/2);g.add(pit);g.userData.pit=pit.material;
  [[p.w,.07,0,p.z],[p.w,.07,0,p.z+p.d],[.07,p.d,-p.w/2,p.z+p.d/2],[.07,p.d,p.w/2,p.z+p.d/2]].forEach(([a,b,x,z])=>g.add(mesh(new T.PlaneGeometry(a,b).rotateX(-TAU/4),new T.MeshBasicMaterial({color:'#d9ba8c'}),x,.03,z)));
  g.add(mesh(new T.BoxGeometry(p.w+1.2,1.05,.08),M('#6b7079'),0,.52,p.z-1));
  g.add(mesh(new T.PlaneGeometry(w,d+6).rotateX(-TAU/4),M('#191a1d',{roughness:.42}),0,0,d/2-3));
  g.add(mesh(new T.BoxGeometry(w,s.h,d+6),M('#25272c',{side:T.BackSide}),0,s.h/2-.02,d/2-3));
  g.add(mesh(new T.BoxGeometry(sw,1.5,6.5),M('#111215'),0,.75,-.6),mesh(new T.BoxGeometry(sw,.07,.07),new T.MeshBasicMaterial({color:'#d9ba8c',toneMapped:false}),0,1.45,2.68));
  const mw=sw*.66,mh=mw/2.35,my=2.5+mh/2;g.add(mesh(new T.BoxGeometry(mw+.4,mh+.4,.3),M('#08090a'),0,my,-3.2),screen(mw,mh,0,my,-3.02),halo(mw*2,mh*2.4,0,my,-3.1,.42));
  [-1,1].forEach(q=>{const x=q*(sw/2+s.side*.62),y=2.6+s.side*.8;g.add(mesh(new T.BoxGeometry(s.side+.3,s.side*1.4+.3,.25),M('#08090a'),x,y,-1.2),(m=>(m.position.z+=.16,m))(screen(s.side,s.side*1.4,x,y,-1.2)));
   for(let i=0;i<6;i++)g.add(mesh(new T.BoxGeometry(1.1,.5,.8),M('#0e0f11'),q*(sw/2-.9),s.h-2.6-i*.54,1.2+i*i*.02))});
  // stage set: risers, monitors and one microphone in the light
  [[0,-1.9,sw*.34,.5],[-sw*.3,-1.5,sw*.16,.3],[sw*.3,-1.5,sw*.16,.3]].forEach(([x,z,a,b])=>g.add(mesh(new T.BoxGeometry(a,b,1.7),M('#1a1b1f'),x,1.5+b/2,z),mesh(new T.BoxGeometry(a,.03,.04),new T.MeshBasicMaterial({color:'#d9ba8c'}),x,1.5+b,z+.86)));
  [-.3,-.1,.1,.3].forEach(q=>g.add(mesh(new T.BoxGeometry(.9,.34,.5).rotateX(-.4),M('#141518'),q*sw,1.68,2.1)));
  g.add(mesh(new T.CylinderGeometry(.018,.018,1.5,8),M('#c9ccd2',{metalness:.6,roughness:.3}),0,2.25,1.3),mesh(new T.CylinderGeometry(.17,.19,.03,20),M('#26282d'),0,1.52,1.3),mesh(new T.SphereGeometry(.06,12,8).scale(1,1.4,1),M('#d9ba8c',{metalness:.5,roughness:.35}),0,3.05,1.3));
  const steel=M('#4a4e56'),up=new T.Group();g.add(up);g.userData.up=up;for(const z of[2.5,0,-2])up.add(mesh(new T.BoxGeometry(sw+3,.32,.32),steel,0,s.h-1.8,z));
  if(s.roof=='arch')for(let i=0;i<9;i++){const a=mesh(new T.TorusGeometry(w/2-.3,.12,5,28,Math.PI),steel,0,s.h-w*.17,i*(d/8)-2);a.scale.y=.42;up.add(a)}else for(let i=0;i<9;i++)up.add(mesh(new T.BoxGeometry(w,.25,.25),steel,0,s.h-.7,i*(d/8)));
  const nb=60,bulb=new T.InstancedMesh(new T.SphereGeometry(.09,6,5),new T.MeshBasicMaterial({color:'#ecd9b8',toneMapped:false}),nb);for(let i=0;i<nb;i++)place(bulb,i,((i%10)/9-.5)*w*.9,s.h-1.1-.5*Math.sin((i%10)/9*Math.PI*3)**2,4+(i/10|0)*(d-6)/5);up.add(bulb);
  const foh=s.foh;g.add(mesh(new T.BoxGeometry(5,1.1,2),M('#1e2024'),0,.55,foh),mesh(new T.BoxGeometry(4.4,.04,1),new T.MeshBasicMaterial({color:'#5a5e66'}),0,1.13,foh+.2));
  const beams=[];for(let i=0;i<12;i++){const q=i/11-.5,L=s.h*1.7,geo=new T.CylinderGeometry(.06,1.1,L,16,1,true).translate(0,-L/2,0),m=beamMat.clone();m.uniforms.c.value=new T.Color(['#e8eaee','#c9ccd2','#e3c79b'][i%3]);const b=mesh(geo,m,q*sw*1.05,s.h-1.9,i%2?2.5:0);b.userData.beam=i;beams.push(b);g.add(b)}
  key.position.set(-10,s.h+20,d+6);key.target.position.set(0,0,d*.4);
  return{seats,secs,focus:V(0,my*.8,-1),light:V(0,my+.5,2.5),lp:46,roof:s.h,home:{p:V(w*.1,4.6,d*.56),t:V(0,my*.92,0),f:52},dir:V(0,.95,1),kind:'concert',eye:1.18,beams}}

 function load(spec,o={}){if(room){scene.remove(room.g);room.g.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material&&!m.material.map)m.material.dispose()})}
  const g=new T.Group();room=(spec.kind=='cinema'?cinema:concert)(spec,g);room.g=g;room.spec=spec;scene.add(g);sec=hover=hoverSec=null;sel=new Set();pip=null;
  room.seats.forEach(s=>{s.taken=o.taken?o.taken(s):false;s.eye=V(s.x,s.y+(s.ga?1.62:room.eye),s.z-.06)});
  const real=room.seats.filter(s=>!s.ga);room.sets=[];const geos=spec.kind=='cinema'?[[real.filter(s=>s.tier<2),model('plush')],[real.filter(s=>s.tier==2),model('vip')]]:[[real,model('chair')]];
  geos.forEach(([l,geo])=>{if(!l.length)return;const im=new T.InstancedMesh(geo,spec.kind=='cinema'?new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,sheen:.25,sheenRoughness:.4,sheenColor:new T.Color('#aeb4c0'),envMapIntensity:.7}):M('#fff',{vertexColors:true,roughness:.5,envMapIntensity:.7}),l.length);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;l.forEach((s,i)=>place(im,i,s.x,s.y,s.z,s.ry));g.add(im);room.sets.push([l,im])});
  room.pins=new T.InstancedMesh(new T.CylinderGeometry(.05,.16,2.6,10,1,true).translate(0,2.3,0),new T.MeshBasicMaterial({color:'#e8b566',transparent:true,opacity:.75,toneMapped:false,fog:false}),10);room.pins.count=0;room.pins.frustumCulled=false;g.add(room.pins);
  const q=room.kind=='cinema'?15:38,sc=key.shadow.camera;sc.left=-q;sc.right=q;sc.top=q;sc.bottom=-q;sc.far=140;sc.updateProjectionMatrix();g.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial)m.receiveShadow=true});R.shadowMap.needsUpdate=true;paint();if(o.art)setArt(o.art,o.title);dirty=true}
 function setArt(a,t){art=a;title=t||'';frameArt(1.5)}
 const px=document.createElement('canvas');px.width=px.height=1;const pc=px.getContext('2d',{willReadFrequently:true}),tint=new T.Color('#fff'),want=new T.Color('#fff');
 function frameArt(t){paintArt(tc,1024,436,art,t);if(title)drawTitle(tc,1024,436,title);map.needsUpdate=true;if(room&&room.kind=='concert'){paintArt(tc2,400,560,art,t);if(title)drawTitle(tc2,400,560,title);map2.needsUpdate=true}}
 function sample(){pc.drawImage(tex,0,0,1,1);const d=pc.getImageData(0,0,1,1).data;want.setRGB(d[0]/255,d[1]/255,d[2]/255,T.SRGBColorSpace);const m=Math.max(want.r,want.g,want.b,.05);want.multiplyScalar(1/m)}
 const C=new T.Color();
 function paint(){if(!room)return;for(const[l,im]of room.sets){l.forEach((s,i)=>{if(sel.has(s.id))C.copy(PICK);else if(s===hover)C.copy(HOV);else if(s.taken)C.copy(TAKEN);else{C.copy(COL[s.tier]);if(mode=='over'&&room.secs.length)C.multiplyScalar(hoverSec?(hoverSec==s.sec?1.7:.5):1);else if(sec&&s.sec!=sec)C.multiplyScalar(.3);if(api.tier!=null&&s.tier!=api.tier)C.multiplyScalar(.22)}im.setColorAt(i,C)});im.instanceColor.needsUpdate=true}
  let n=0;room.seats.forEach(s=>{if(sel.has(s.id)&&n<10)place(room.pins,n++,s.x,s.y+(s.ga?.5:0),s.z)});room.pins.count=n;const pm=room.g.userData.pit;if(pm){const id=room.spec.pit.id,has=room.seats.some(q=>q.ga&&sel.has(q.id));pm.color.set(has||hoverSec==id?'#d9ba8c':'#767d88');pm.opacity=hoverSec==id?.6:has?.42:.28}room.pins.instanceMatrix.needsUpdate=true}
 /* camera */
 function fit(pts,dir,pad=.9){const ins=api.insets(),h=Math.max(160,H-ins.t-ins.b),w=Math.max(200,W-ins.l-ins.r),f=38,c=new T.Box3().setFromPoints(pts).getCenter(V()),n=dir.clone().normalize(),v=V();probe.fov=f;probe.aspect=w/h;probe.updateProjectionMatrix();let a=2,b=220;
  for(let i=0;i<22;i++){const d=(a+b)/2;probe.position.copy(c).addScaledVector(n,d);probe.lookAt(c);probe.updateMatrixWorld();probe.matrixWorldInverse.copy(probe.matrixWorld).invert();const ok=pts.every(p=>{v.copy(p).project(probe);return v.z<1&&Math.abs(v.x)<pad&&Math.abs(v.y)<pad});ok?b=d:a=d}
  return{p:c.clone().addScaledVector(n,b),t:c,f:2*Math.atan(Math.tan(f*Math.PI/360)*H/h)*180/Math.PI,o:(ins.b-ins.t)/2,ox:(ins.r-ins.l)/2,h:1}}
 function pose(){const tall=W/H<.8;if(mode=='home'){const h=room.home,n=W<760;return{p:h.p.clone(),t:h.t.clone(),f:n?74:h.f+7,o:n?H*.17:H*.13,ox:n?0:-W*.17,h:.56}}
  if(mode=='build')return{...fit(room.seats.map(s=>V(s.x,s.y+.8,s.z)).concat([V(0,room.focus.y*1.3,0)]),V(.55,.75,1))};
  if(mode=='seat'){const s=room.seats.find(q=>q.id==sec)||room.seats[0];return{p:s.eye.clone(),t:room.focus.clone(),f:W<H?82:64,o:H*.04,ox:0,h:.2}}
  if(mode=='section'){const q=room.secs.find(q=>q.id==sec),a=q.ry||0;return fit(q.list.map(s=>V(s.x,s.y+.6,s.z)),V(Math.sin(a),tall?1.7:1.05,Math.cos(a)),.86)}
  const p=room.seats.map(s=>V(s.x,s.y+.6,s.z));if(!tall)p.push(V(0,room.kind=='cinema'?room.focus.y*1.5:room.focus.y,0));return fit(p,tall?V(0,2.6,1):room.dir)}
 function go(m,id=null,cut){mode=m;sec=id;Object.assign(usr,{yaw:0,pit:0,zoom:1,px:0,pz:0});hover=hoverSec=null;paint();to=pose();from={p:cur.p.clone(),t:cur.t.clone(),f:cur.f,o:cur.o,ox:cur.ox,h:cur.h};k=cut||calm?1:0;dur=m=='seat'?1.9:1.5;if(k==1)apply(1)}
 const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
 function apply(e){const L=from.p.distanceTo(to.p),up=Math.sin(e*Math.PI)*Math.min(4,L*.1);cur.p.lerpVectors(from.p,to.p,e);cur.p.y+=up;cur.t.lerpVectors(from.t,to.t,e);['f','o','ox','h'].forEach(q=>cur[q]=from[q]+(to[q]-from[q])*e)}
 function project(p,v=V()){v.copy(p).project(cam);return{x:(v.x+1)/2*W,y:(1-v.y)/2*H,on:v.z<1&&v.z>-1}}
 function near(x,y,touch){let b=null,bd=touch?34:28,v=V();const list=mode=='section'?room.secs.find(q=>q.id==sec).list:room.seats,any=mode=='over'&&room.secs.length;if(any)bd=46;for(const s of list){const q=project(v.set(s.x,s.y+.62,s.z).clone());if(!q.on)continue;const d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;b=s}}return b&&b.taken&&!any?null:b}
 function size(){W=innerWidth;H=innerHeight;R.setSize(W,H,false);cam.aspect=W/H;if(room){to=pose();from=from||to;if(k>=1){apply(1)}}}
 let last=performance.now(),slow=0,fc=0;
 function tick(now){requestAnimationFrame(tick);if(on&&!document.hidden&&room&&!api.hold)draw(now)}
 function draw(now){const dt=Math.min(.05,(now-last)/1000);const real=now-last;last=now;const t=(now-t0)/1000;fc++;
  if(real>45&&real<400)slow++;else slow=Math.max(0,slow-.5);if(slow>40&&ratio>1){ratio=Math.max(1,ratio-.35);R.setPixelRatio(ratio);R.setSize(W,H,false);slow=0}
  if(k<1){k=Math.min(1,k+dt/dur);apply(ease(k))}
  if(!calm&&fc%4==0||fc%60==1)frameArt(t);if(fc%12==1)sample();tint.lerp(want,.06);
  const dr=calm?0:1,p=cur.p.clone(),g=cur.t.clone();
  if(mode=='home'){p.x+=Math.sin(t*.12)*1.1*dr+mouse.x*.7;p.y+=Math.sin(t*.17)*.25*dr-mouse.y*.35}
  else if(mode=='build'){const a=Math.sin(t*.15)*.25*dr,q=p.clone().sub(g).applyAxisAngle(V(0,1,0),a);p.copy(g).add(q)}
  else if(mode!='seat'){const q=p.clone().sub(g).applyAxisAngle(V(0,1,0),usr.yaw);q.multiplyScalar(1/usr.zoom);g.x+=usr.px;g.z+=usr.pz;p.copy(g).add(q)}
  cam.position.copy(p);cam.lookAt(g);if(mode=='seat'){cam.rotation.y+=usr.yaw*Math.min(1,k*k);cam.rotation.x=Math.max(-1.2,Math.min(1.2,cam.rotation.x+usr.pit))}
  cam.fov=mode=='seat'?cur.f/usr.zoom:cur.f;cam.setViewOffset(W,H,cur.ox,cur.o,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const h=cur.h;hemi.intensity=.22+h*1.25;key.intensity=.25+h*2.6;glow.color.copy(tint);glow.position.copy(room.light);glow.intensity=room.lp*(1.15-h*.55);scene.fog.density=.016-h*.0145;
  room.g.traverse(m=>{if(m.userData.tint)m.material.color.copy(tint);if(m.userData.proj){m.material.uniforms.a.value=(1-h)*.32;m.material.uniforms.c.value.copy(tint)}});
  R.toneMappingExposure=1.25+Math.max(0,h-.3)*.75;if(room.g.userData.up)room.g.userData.up.visible=h<.75;
  if(room.beams)room.beams.forEach((b,i)=>{b.rotation.x=-.62+Math.sin(t*.7*dr+i*.9)*.3;b.rotation.z=(i/11-.5)*1.5+Math.sin(t*.5*dr+i)*.22;b.material.uniforms.a.value=.25+(1-h)*.75;b.visible=mode!='over'&&mode!='section'||h<.7});
  R.setScissorTest(false);R.setViewport(0,0,W,H);R.render(scene,cam);
  if(pip){const r=pip.el.getBoundingClientRect();if(r.width>20&&r.bottom>0){const e=pip.seat.eye;pipCam.aspect=r.width/r.height;pipCam.updateProjectionMatrix();pipCam.position.copy(e);pipCam.lookAt(room.focus);room.pins.visible=false;const a=[hemi.intensity,key.intensity,glow.intensity];hemi.intensity=1;key.intensity=.2;glow.intensity=room.lp*1.1;if(room.beams)room.beams.forEach(b=>b.visible=true);
    R.setScissorTest(true);R.setScissor(r.left,H-r.bottom,r.width,r.height);R.setViewport(r.left,H-r.bottom,r.width,r.height);R.render(scene,pipCam);R.setScissorTest(false);room.pins.visible=true;[hemi.intensity,key.intensity,glow.intensity]=a}}
  api.onframe()}
 /* input */
 const pts=new Map();let moved=0,pinch=0;
 cv.addEventListener('pointerdown',e=>{if(mode=='home')return;cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==1)moved=0});
 addEventListener('pointermove',e=>{mouse.x=e.clientX/W*2-1;mouse.y=e.clientY/H*2-1});
 cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(o){const dx=e.clientX-o[0],dy=e.clientY-o[1];pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
    if(pts.size==2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)usr.zoom=Math.max(1,Math.min(mode=='seat'?2.4:5,usr.zoom*d/pinch));pinch=d;moved=99;return}
    if(moved<7)return;if(mode=='seat'){usr.yaw+=dx*.0032/usr.zoom;usr.pit+=dy*.0028/usr.zoom;usr.pit=Math.max(-.9,Math.min(.9,usr.pit))}
    else if(usr.zoom>1.15){const s=cur.p.distanceTo(cur.t)/usr.zoom/H*1.1,b=room.spec.kind=='cinema'?12:30;usr.px=Math.max(-b,Math.min(b,usr.px-dx*s));usr.pz=Math.max(-b,Math.min(b,usr.pz-dy*s*1.3))}
    else usr.yaw=Math.max(-.8,Math.min(.8,usr.yaw-dx*.003));api.onhover(null);return}
   if(e.pointerType=='mouse'&&k>=1&&(mode=='over'||mode=='section')){const s=near(e.clientX,e.clientY);const a=mode=='over'&&room.secs.length;if(a){const q=s&&s.sec;if(q!=hoverSec){hoverSec=q;paint();api.onhover(q?{sec:q}:null,e)}}else{if(s!=hover){hover=s;paint()}api.onhover(s?{seat:s}:null,e)}cv.style.cursor=s?'pointer':'grab'}});
 const end=e=>{const h=pts.delete(e.pointerId);if(pts.size<2)pinch=0;if(e.type=='pointerup'&&h&&moved<7&&k>=1&&(mode=='over'||mode=='section')){const s=near(e.clientX,e.clientY,e.pointerType!='mouse');if(s)api.onpick(mode=='over'&&room.secs.length?{sec:s.sec}:{seat:s})}};
 cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 cv.addEventListener('wheel',e=>{if(mode=='home'||mode=='build')return;e.preventDefault();usr.zoom=Math.max(1,Math.min(mode=='seat'?2.4:5,usr.zoom*Math.exp(-e.deltaY*.0012)));if(usr.zoom==1)usr.px=usr.pz=0},{passive:false});
 addEventListener('resize',size);size();requestAnimationFrame(tick);
 return Object.defineProperties(api,Object.getOwnPropertyDescriptors({load,setArt,go,project,size,draw,V,get room(){return room},get mode(){return mode},get flying(){return k<1},select(ids){sel=new Set(ids);paint()},setPip(el,seat){pip=el&&seat?{el,seat}:null},setTier(t){api.tier=t;paint()},hoverSection(i){hoverSec=i;paint()},look(dx,dy){usr.yaw+=dx;usr.pit=Math.max(-.9,Math.min(.9,usr.pit+dy))},zoom(f){usr.zoom=Math.max(1,Math.min(5,usr.zoom*f));if(usr.zoom==1)usr.px=usr.pz=0},run(v){on=v},finish(){if(k<1){k=1;apply(1)}}}))
})();
