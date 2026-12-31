(function(){
"use strict";
const T=THREE,W=window.World={},D=window.DM;
const H=3.15,INK="#1B1E46",INK2="#2A2F66",WHITE="#F1F2FA",FONT='"Plus Jakarta Sans",system-ui,sans-serif';
const C=c=>new T.Color(c).convertSRGBToLinear();
const mats={};
function M(name,color,rough,metal,o){return mats[name]||(mats[name]=new T.MeshStandardMaterial(Object.assign({color:C(color),roughness:rough,metalness:metal||0},o||{})))}
/* ---------- geometry helpers ---------- */
function rbox(w,h,d,r){
  r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);
  const g=new T.BoxGeometry(2,2,2,3,3,3),p=g.attributes.position,n=g.attributes.normal,s=[w/2,h/2,d/2];
  for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],q=[],k=[];
    for(let a=0;a<3;a++){const sg=Math.sign(v[a])||1,e=Math.abs(Math.abs(v[a])-1)<.01;k[a]=sg*(s[a]-r);q[a]=e?sg*r:0}
    const l=Math.hypot(q[0],q[1],q[2])||1;p.setXYZ(i,k[0]+q[0]/l*r,k[1]+q[1]/l*r,k[2]+q[2]/l*r);n.setXYZ(i,q[0]/l,q[1]/l,q[2]/l)}
  return g;
}
const at=(g,x,y,z,rx,ry,rz)=>{const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx||0,ry||0,rz||0));m.setPosition(x,y,z);g.applyMatrix4(m);return g};
const cyl=(a,b,h,s)=>new T.CylinderGeometry(a,b,h,s||20);
function merge(list){
  list=list.map(g=>g.index?g.toNonIndexed():g);let n=0;list.forEach(g=>n+=g.attributes.position.count);
  const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
  list.forEach(g=>{P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count});
  const r=new T.BufferGeometry();r.setAttribute("position",new T.BufferAttribute(P,3));r.setAttribute("normal",new T.BufferAttribute(N,3));r.setAttribute("uv",new T.BufferAttribute(U,2));return r;
}
/* ---------- canvas helpers ---------- */
function cv(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");draw(x,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.redraw=f=>{f(x,w,h);t.needsUpdate=true};return t}
function rr(x,a,b,w,h,r,f){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();if(f){x.fillStyle=f;x.fill()}}
const txt=(x,s,a,b,size,w,col,al)=>{x.font=w+" "+size+"px "+FONT;x.fillStyle=col;x.textAlign=al||"left";x.textBaseline="alphabetic";x.fillText(s,a,b)};
function wrap(x,s,a,b,mw,lh,size,w,col,max){x.font=w+" "+size+"px "+FONT;x.fillStyle=col;x.textAlign="left";let l="",n=0;for(const q of s.split(" ")){const t=l?l+" "+q:q;if(x.measureText(t).width>mw&&l){x.fillText(l,a,b+n*lh);n++;l=q;if(max&&n>=max)return n}else l=t}x.fillText(l,a,b+n*lh);return n+1}
const mix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return"rgb("+A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join()+")"};
/* a small drawn screen for each project: what the work looks like */
function art(x,X,Y,w,h,id){
  const c=(D.projects[id]||{c:"#7A66FF"}).c,u=w/100,v=h/60;x.save();rr(x,X,Y,w,h,0);x.clip();x.translate(X,Y);
  const R=(a,b,ww,hh,r,f)=>rr(x,a*u,b*v,ww*u,hh*v,r*u,f),O=(a,b,r,f)=>{x.beginPath();x.arc(a*u,b*v,r*u,0,7);x.fillStyle=f;x.fill()};
  const g=x.createLinearGradient(0,0,w,h);
  if(id==="atlas"){g.addColorStop(0,"#17123F");g.addColorStop(1,mix(c,"#17123F",.35));x.fillStyle=g;x.fillRect(0,0,w,h);[[16,8],[41,3],[66,10]].forEach(([a,b],i)=>{R(a,b,19,56,3,"#0E0B28");R(a+1.2,b+1.6,16.6,53,2,"#F6F5FF");R(a+2.6,b+6,13.8,14,1.6,i===1?"#17123F":c);R(a+4,b+15,6,1.6,.5,"#fff");for(let k=0;k<4;k++){O(a+4.4,b+26+k*6.4,1.5,mix(c,"#ffffff",.55));R(a+7,b+24.6+k*6.4,6,1.2,.4,"#2b2752");R(a+7,b+27+k*6.4,4,1,.4,"#c5c0e4")}})}
  else if(id==="nimbus"){x.fillStyle="#EAF6F5";x.fillRect(0,0,w,h);R(0,0,15,60,0,"#0D4F4B");for(let k=0;k<6;k++)R(3,8+k*6,9,1.6,.6,k===1?"#fff":"#4c9490");[0,1,2].forEach(k=>{R(19+k*26,5,24,13,1.6,"#fff");R(21+k*26,8,8,1.4,.5,"#9cc");R(21+k*26,11.5,12,3,.6,k===1?c:"#0D4F4B")});R(19,21,50,34,1.6,"#fff");x.beginPath();for(let k=0;k<=24;k++)x[k?"lineTo":"moveTo"]((22+k*1.85)*u,(42-9*Math.sin(k*.5)-k*.25)*v);x.strokeStyle=c;x.lineWidth=1.1*u;x.stroke();R(71,21,24,34,1.6,"#fff");x.beginPath();x.arc(83*u,35*v,7*u,-1.57,3);x.lineWidth=2.6*u;x.stroke();x.beginPath();x.arc(83*u,35*v,7*u,3,4.71);x.strokeStyle="#cfe6e4";x.stroke()}
  else if(id==="kite"){x.fillStyle="#FFF4F7";x.fillRect(0,0,w,h);R(5,4,14,2.4,.8,"#2B1220");[60,70,80].forEach(k=>R(k,4.4,7,1.6,.5,"#c9a9b6"));R(5,14,34,4.6,1,"#2B1220");R(5,20.6,26,4.6,1,"#2B1220");R(5,29,24,1.6,.5,"#c9a9b6");R(5,32,20,1.6,.5,"#c9a9b6");R(5,38,14,5.6,2,c);R(46,11,49,44,2.4,"#2B1220");x.strokeStyle="rgba(255,255,255,.12)";x.lineWidth=.4*u;for(let k=0;k<9;k++){x.beginPath();x.moveTo((46+k*6)*u,11*v);x.lineTo((50+k*6)*u,55*v);x.stroke();x.beginPath();x.moveTo(46*u,(13+k*5)*v);x.lineTo(95*u,(12+k*5)*v);x.stroke()}x.beginPath();x.moveTo(52*u,47*v);x.bezierCurveTo(60*u,20*v,74*u,52*v,88*u,19*v);x.strokeStyle=c;x.lineWidth=1.2*u;x.stroke();O(52,47,1.8,"#fff");O(88,19,2.2,c)}
  else if(id==="orbit"){x.fillStyle="#FFF6E6";x.fillRect(0,0,w,h);const S=["#1F1B16",c,"#F7D9A0","#E2603B"];S.forEach((s,k)=>R(76,k*15,24,15,0,s));x.save();x.translate(36*u,30*v);x.rotate(-.5);x.beginPath();x.ellipse(0,0,24*u,9*u,0,0,7);x.strokeStyle="#1F1B16";x.lineWidth=1.8*u;x.stroke();x.restore();O(36,30,9.5,c);O(56,17,2.8,"#1F1B16")}
  else if(id==="lumen"){x.fillStyle="#F3F7FF";x.fillRect(0,0,w,h);for(let k=0;k<8;k++)R(5+k*8,5,7,9,1.4,mix("#E8F0FF",k<4?c:"#0B1D44",k<4?.2+k*.26:.3+(k-4)*.22));txt(x,"Aa",5*u,34*v,17*u,800,"#0B1D44");R(5,40,18,6,3,c);R(26,40,18,6,3,"#0B1D44");x.strokeStyle=c;x.lineWidth=.6*u;rr(x,47*u,40*v,18*u,6*v,3*u);x.stroke();R(72,5,23,50,2,"#fff");for(let k=0;k<5;k++){R(75,9+k*9,17,6,1.2,k===2?mix(c,"#ffffff",.8):"#EDF2FD");O(78,12+k*9,1.3,k===2?c:"#b8c6e6")}R(32,21,33,13,2,"#fff");R(35,24,14,2,.6,"#0B1D44");R(35,28,22,1.6,.5,"#b8c6e6")}
  else if(id==="pebble"){x.fillStyle="#F6F1FF";x.fillRect(0,0,w,h);R(4,4,12,2.4,.8,"#24163F");["#D9C8FF","#FFD9B8","#C6EAD8","#FFC9D8","#CFE0FF","#EADFC9"].forEach((s,k)=>{const a=4+(k%3)*31,b=11+(k>2?24:0);R(a,b,29,17,1.6,s);x.save();x.translate((a+14.5)*u,(b+9)*v);x.beginPath();x.ellipse(0,0,(5+k%3)*u,(3.6+k%2)*u,k*.6,0,7);x.fillStyle=mix("#24163F",c,.2+k*.13);x.fill();x.restore();R(a,b+18.6,12,1.5,.5,"#24163F");R(a+22,b+18.6,7,1.5,.5,c)})}
  else if(id==="dmweb"){x.fillStyle="#100D26";x.fillRect(0,0,w,h);const q=x.createRadialGradient(80*u,8*v,0,80*u,8*v,60*u);q.addColorStop(0,"rgba(124,92,255,.75)");q.addColorStop(1,"rgba(124,92,255,0)");x.fillStyle=q;x.fillRect(0,0,w,h);R(5,4,16,2.2,.8,"#fff");R(83,3,12,4.4,2.2,"#7C5CFF");R(5,17,46,5.4,1,"#fff");R(5,25,34,5.4,1,"#CBBFFF");R(5,35,30,1.6,.5,"#7a739f");[0,1,2,3].forEach(k=>R(5+k*23,43,21,22,2,mix("#7C5CFF",["#F2649B","#22B3A6","#F2A43A","#3D9BF5"][k],.75)))}
  else if(id==="lab"){x.fillStyle="#0D1F1A";x.fillRect(0,0,w,h);R(4,5,22,50,1.8,"#143229");for(let k=0;k<6;k++)R(7,10+k*7,15-k%3*3,1.7,.6,k===0?c:"#3f7a67");R(29,5,67,50,1.8,"#11291F");R(56,10,36,8,2,c);R(33,22,44,12,2,"#1b4133");R(36,25,34,1.6,.5,"#a9dcc8");R(36,29,26,1.6,.5,"#6fae97");R(33,44,59,7,3,"#1b4133");O(88,47.5,2.4,c)}
  else if(id==="social"){x.fillStyle="#FFF0F7";x.fillRect(0,0,w,h);["#EC4899","#24163F","#FFB547","#7C5CFF","#FFD9E8","#22B3A6"].forEach((s,k)=>{const a=8+(k%3)*29,b=4+(k>2?28:0);R(a,b,26,25,1.6,s);const f=k===4?"#EC4899":"#fff";if(k%2){O(a+13,b+10,5,f)}else{R(a+3,b+5,18,3,.8,f);R(a+3,b+10,12,3,.8,f)}R(a+3,b+20,9,1.4,.5,f)})}
  else{x.fillStyle="#23264F";x.fillRect(0,0,w,h);mark(x,w/2,h/2,h*.22,"#3A3F7C","#23264F")}
  x.restore();
}
function mark(x,X,Y,r,bg,fg){x.beginPath();x.arc(X,Y,r,0,7);x.fillStyle=bg;x.fill();const k=r/17;x.save();x.translate(X-17*k,Y-17*k);x.scale(k,k);x.strokeStyle=fg;x.lineWidth=2.6;x.lineCap="round";const p=new Path2D("M9 24V12.5a3.5 3.5 0 0 1 7 0V24M18 24V12.5a3.5 3.5 0 0 1 7 0V24");x.stroke(p);x.restore()}
W.art=art;W.mark=mark;W.cv=cv;W.txt=txt;W.rr=rr;W.wrap=wrap;
/* ---------- the builder ---------- */
W.build=function(scene,opt){
  W.walls={};const cols=W.cols=[],lists={},props={},doors=W.doors=[],dyn=W.dyn=[],inst=[];
  const stat=new T.Group(),mir=new T.Group();scene.add(stat);mir.scale.y=-1;mir.position.y=-.004;if(opt.mirror)scene.add(mir);W.mirror=mir;
  const wall=M("wall",WHITE,.82),ink=M("ink",INK,.55),ink2=M("ink2",INK2,.6),rail=M("rail","#8E97DA",.35,.5),wood=M("wood","#C99F6E",.55),oak=M("oak","#A9713F",.6),steel=M("steel","#B9BED6",.3,.85),black=M("black","#14162B",.5),white=M("white","#FAFBFF",.45),fab=M("fab","#343A7A",.95),vio=M("vio","#6A48F5",.6),leaf=M("leaf","#3E8F5B",.75,0,{side:T.DoubleSide}),leaf2=M("leaf2","#67B27A",.75,0,{side:T.DoubleSide}),pot=M("pot","#E9E6F6",.6),soil=M("soil","#4A3728",.95),cream=M("cream","#EFE6D6",.95),screenOff=M("screenOff","#0B0D22",.18,.2);
  const glass=new T.MeshStandardMaterial({color:C("#DDE4FF"),roughness:.04,metalness:.1,transparent:true,opacity:.15,depthWrite:false,envMapIntensity:1.6});
  const put=(m,g)=>{(lists[m.uuid]||(lists[m.uuid]={m,g:[]})).g.push(g);return g};
  const B=(m,x,y,z,w,h,d,r)=>put(m,at(r?rbox(w,h,d,r):new T.BoxGeometry(w,h,d),x,y,z));
  const col=(x0,x1,z0,z1,y1,y0,tag)=>{const c={x0,x1,z0,z1,y0:y0||0,y1,tag};cols.push(c);return c};
  /* soft occlusion strips where walls meet floor and ceiling */
  const aoT=cv(4,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(24,26,80,0)");g.addColorStop(.6,"rgba(24,26,80,.12)");g.addColorStop(1,"rgba(24,26,80,.42)");x.fillStyle=g;x.fillRect(0,0,w,h)});
  const aoM=new T.MeshBasicMaterial({map:aoT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),aoL=[];
  function ao(x1,z1,x2,z2){ // both sides of an axis-aligned wall
    const len=Math.hypot(x2-x1,z2-z1),h=x1===x2,cx=(x1+x2)/2,cz=(z1+z2)/2;
    [-1,1].forEach(s=>{const ry=h?(s>0?Math.PI/2:-Math.PI/2):(s>0?0:Math.PI),nx=h?s:0,nz=h?0:s;
      const f=new T.PlaneGeometry(len,.7);at(f,0,0,0,-Math.PI/2);const m=new T.Matrix4().makeRotationY(ry+Math.PI);m.setPosition(cx+nx*.42,.006,cz+nz*.42);
      f.rotateY(Math.PI);f.applyMatrix4(new T.Matrix4().makeRotationY(ry));f.translate(cx+nx*.42,.006,cz+nz*.42);const u=f.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i));for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i));aoL.push(f);
      const g=new T.PlaneGeometry(len,.5);g.applyMatrix4(new T.Matrix4().makeRotationY(ry));g.translate(cx+nx*.078,H-.42,cz+nz*.078);const u2=g.attributes.uv;for(let i=0;i<u2.count;i++)u2.setY(i,1-u2.getY(i));aoL.push(g)});
  }
  /* ---------- walls ---------- */
  const TH=.14;
  function seg(hz,a,b,c,y0,y1,m,t){const l=b-a;if(l<=.001)return;hz?B(m,(a+b)/2,(y0+y1)/2,c,l,y1-y0,t||TH):B(m,c,(y0+y1)/2,(a+b)/2,t||TH,y1-y0,l)}
  function solid(x1,z1,x2,z2,o){o=o||{};const hz=z1===z2,a=hz?x1:z1,b=hz?x2:z2,c=hz?z1:x1;const gaps=(o.gaps||[]).slice().sort((p,q)=>p[0]-q[0]);let s=a;
    const run=(p,q)=>{seg(hz,p,q,c,0,H,wall);seg(hz,p,q,c,0,.13,ink,TH+.03);seg(hz,p,q,c,H-.2,H,ink,TH+.05);seg(hz,p,q,c,H-.225,H-.205,rail,TH+.07);
      for(let t=p+1.6;t<q-.4;t+=1.6)seg(hz,t-.006,t+.006,c,.13,H-.2,M("seam","#C4C8E2",.8),TH+.006);
      hz?(col(p,q,c-TH/2,c+TH/2,H),ao(p,c,q,c)):(col(c-TH/2,c+TH/2,p,q,H),ao(c,p,c,q))};
    for(const g of gaps){run(s,g[0]);if(g[2]!=null){seg(hz,g[0],g[1],c,g[2],H,wall);seg(hz,g[0],g[1],c,H-.2,H,ink,TH+.05)}if(g[3]){seg(hz,g[0],g[1],c,0,g[3],wall);seg(hz,g[0],g[1],c,0,.13,ink,TH+.03);hz?col(g[0],g[1],c-TH/2,c+TH/2,H):col(c-TH/2,c+TH/2,g[0],g[1],H);seg(hz,g[0],g[1],c,g[3],g[2],glass,.02);seg(hz,g[0],g[1],c,g[3]-.03,g[3]+.03,ink,TH+.08);for(let t=g[0];t<=g[1]+.01;t+=(g[1]-g[0])/Math.round((g[1]-g[0])/2.2))seg(hz,t-.03,t+.03,c,g[3],g[2],ink,TH+.02)}s=g[1]}
    run(s,b)}
  /* glazed room front along the corridor with a sliding door and a sign */
  function front(x1,x2,z,door,name,c,dir){
    const a=door-1.05,b=door+1.05,side=(p,q)=>{seg(true,p,q,z,0,.92,wall);seg(true,p,q,z,0,.13,ink,TH+.03);seg(true,p,q,z,.9,.96,ink,TH+.05);seg(true,p,q,z,1.02,1.035,M("line"+c,c,.5),.03);
      seg(true,p,q,z,.96,2.42,glass,.02);const n=Math.max(1,Math.round((q-p)/1.75));for(let i=0;i<=n;i++){const t=p+(q-p)*i/n;seg(true,t-.032,t+.032,z,.92,2.44,ink,TH)}
      col(p,q,z-TH/2,z+TH/2,H);ao(p,z,q,z)};
    side(x1,a);side(b,x2);seg(true,x1,x2,z,2.42,H,ink,TH+.06);seg(true,x1,x2,z,2.4,2.425,rail,TH+.1);seg(true,x1,x2,z,H-.06,H-.03,M("line"+c,c,.5),TH+.075);
    const w=Math.min(5.4,x2-x1-.6),t=cv(1024,128,(x,W0,h)=>{x.clearRect(0,0,W0,h);rr(x,8,30,12,68,6,c);txt(x,name,46,90,76,700,"#F4F5FF")});
    [dir,-dir].forEach(s=>{const m=new T.Mesh(new T.PlaneGeometry(w,w/8),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));const wx=Math.max(x1+w/2+.25,Math.min(x2-w/2-.25,door));m.position.set(wx+(s>0?.6:-.6)*0,2.79,z+s*(TH/2+.036));if(s<0)m.rotation.y=Math.PI;scene.add(m)});
    /* door leaves */
    const g=new T.Group(),mk=s=>{const l=new T.Group(),f=new T.Mesh(merge([at(new T.BoxGeometry(.05,2.38,.05),-.5,1.2,0),at(new T.BoxGeometry(.05,2.38,.05),.5,1.2,0),at(new T.BoxGeometry(1.05,.09,.05),0,.06,0),at(new T.BoxGeometry(1.05,.05,.05),0,2.37,0),at(new T.BoxGeometry(.03,.5,.09),-s*.42,1.15,0)]),ink),q=new T.Mesh(new T.BoxGeometry(1,2.3,.018),glass);q.position.y=1.2;l.add(f,q);l.position.set(s*.525,0,0);g.add(l);return l};
    const L=mk(-1),R=mk(1);g.position.set(door,0,z+dir*.0);scene.add(g);const cc=col(a,b,z-.05,z+.05,2.4,0,"door");doors.push({x:door,z,L,R,o:0,c:cc})}
  /* outer shell */
  const N=-12,S=11,cz=2.2;
  solid(-30,-7,-30,7);solid(-30,-7,-20,-7);solid(-30,7,-20,7);
  solid(-20,-12,-20,-cz);solid(-20,cz,-20,S);
  solid(-20,N,20,N);solid(-20,S,10.5,S);solid(10.5,S,20,S,{gaps:[[11.4,19.2,2.5,.55]]});
  solid(20,-12,20,-cz);solid(20,cz,20,S);
  solid(20,-8,34,-8);solid(20,8,34,8);solid(34,-8,34,8);
  solid(-9,N,-9,-cz);solid(9,N,9,-cz);solid(-13.5,cz,-13.5,S);solid(-7,cz,-7,S);solid(-.5,cz,-.5,S);solid(10.5,cz,10.5,S);
  front(-20,-9,-cz,-14.5,"Graphics",D.teams.graphics.c,1);front(-9,9,-cz,0,"Product Design",D.teams.product.c,1);front(9,20,-cz,14.5,"R&D",D.teams.rnd.c,1);
  front(-20,-13.5,cz,-16.75,"UI Design",D.teams.ui.c,-1);front(-13.5,-7,cz,-10.25,"Development",D.teams.dev.c,-1);front(-7,-.5,cz,-3.75,"Themes",D.teams.theme.c,-1);front(-.5,10.5,cz,5,"Sync room","#6A48F5",-1);front(10.5,20,cz,15.25,"Café","#C98A4B",-1);
  /* open portals at both corridor ends */
  [[-20,"Lobby",1],[20,"AI Playground",-1]].forEach(([x,n,s])=>{B(ink,x,2.78,0,.3,.74,4.4);B(rail,x,2.4,0,.34,.03,4.4);[-1,1].forEach(k=>{B(ink,x,1.4,k*2.12,.34,2.8,.2);col(x-.17,x+.17,k*2.12-.1,k*2.12+.1,2.8)});
    const t=q=>cv(1024,160,(c,w,h)=>{c.clearRect(0,0,w,h);txt(c,q,w/2,112,92,700,"#F4F5FF","center")});
    [[n,s],[s>0?"Design Monks":"Studio",-s]].forEach(([q,d])=>{const m=new T.Mesh(new T.PlaneGeometry(4.1,.64),new T.MeshBasicMaterial({map:t(q),transparent:true,toneMapped:false}));m.position.set(x+d*.156,2.78,0);m.rotation.y=d*Math.PI/2;scene.add(m)})});
  /* ---------- floors and ceilings ---------- */
  const noise=cv(256,256,(x)=>{const d=x.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=236+Math.random()*19;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0)});noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(1,1);
  const plank=cv(512,512,(x)=>{for(let r=0;r<8;r++)for(let c=0;c<3;c++){const o=(r%2)*90;x.fillStyle=mix("#B98A5B","#DDB383",Math.random());x.fillRect(c*200-o,r*64,199,63);x.fillStyle="rgba(80,45,15,.08)";for(let k=0;k<7;k++)x.fillRect(c*200-o,r*64+Math.random()*62,199,1)}});plank.wrapS=plank.wrapT=T.RepeatWrapping;
  const flr=(x0,x1,z0,z1,m,y)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y||0,(z0+z1)/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/2,p.getZ(i)/2);const o=new T.Mesh(g,m);o.receiveShadow=true;o.renderOrder=-1;scene.add(o);return o};
  const floorM=new T.MeshStandardMaterial({color:C("#7D8AE2"),map:noise,roughness:.5,metalness:0,envMapIntensity:.32,transparent:!!opt.mirror,opacity:opt.mirror?.9:1});W.floorM=floorM;
  flr(-30,-20,-7,7,floorM);flr(-20,20,-cz,cz,floorM);flr(-20,20,N,-cz,floorM);flr(-20,-.5,cz,S,floorM);
  flr(-.5,10.5,cz,S,new T.MeshStandardMaterial({color:C("#3A4187"),map:noise,roughness:.95}));flr(10.5,20,cz,S,new T.MeshStandardMaterial({map:plank,roughness:.5,envMapIntensity:.5}));
  flr(20,34,-8,8,new T.MeshStandardMaterial({color:C("#4B4FA6"),map:noise,roughness:.6,envMapIntensity:.6}));
  /* team colour line down the corridor */
  B(M("lineV","#6A48F5",.6),0,.003,1.75,40,.004,.07);B(M("lineV","#6A48F5",.6),0,.003,-1.75,40,.004,.07);
  const tile=cv(256,256,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);x.fillStyle="rgba(70,78,160,.05)";for(let i=0;i<500;i++)x.fillRect(Math.random()*w,Math.random()*h,2,2);x.strokeStyle="#B4BBE8";x.lineWidth=7;x.strokeRect(0,0,w,h)});tile.wrapS=tile.wrapT=T.RepeatWrapping;
  const ceilM=new T.MeshStandardMaterial({color:C("#C6CCF6"),map:tile,roughness:.9,emissive:C("#8F98E0"),emissiveIntensity:.2});
  const ceil=(x0,x1,z0,z1)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(Math.PI/2);g.translate((x0+x1)/2,H,(z0+z1)/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/1.2,p.getZ(i)/1.2);put(ceilM,g)};
  const lamp=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),lampF=M("lampF","#8C95D8",.5);
  const L=(x,z,w,d)=>{put(lamp,at(new T.PlaneGeometry(w,d),x,H-.022,z,Math.PI/2));B(lampF,x,H-.006,z,w+.08,.02,d+.08)};
  ceil(-30,-20,-7,7);ceil(-20,20,N,S);ceil(20,34,-8,8);
  D.rooms.forEach(r=>{const w=r.x1-r.x0,d=r.z1-r.z0,nx=Math.max(1,Math.round(w/3.4)),nz=Math.max(1,Math.round(d/3.4));if(r.id==="sync")return;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)L(r.x0+w*(i+.5)/nx,r.z0+d*(j+.5)/nz,1.2,r.id==="play"?.3:1.2)});
  for(let x=-18;x<=18;x+=3.6)L(x,0,1.8,.6);
  /* ---------- reusable props ---------- */
  const def=(n,f)=>{const p=props[n]={parts:{},m:[]};f((m,g)=>{(p.parts[m.uuid]||(p.parts[m.uuid]={m,g:[]})).g.push(g)})};
  const place=(n,x,z,ry,y,s)=>{const m=new T.Matrix4().compose(new T.Vector3(x,y||0,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry||0,0)),new T.Vector3(s||1,s||1,s||1));props[n].m.push(m);return m};
  def("chair",a=>{a(fab,at(rbox(.5,.09,.48,.04),0,.47,0));a(fab,at(rbox(.46,.62,.075,.035),0,.86,.25,-.13));a(black,at(rbox(.1,.34,.035,.015),0,.62,.285,-.1));a(steel,at(cyl(.028,.028,.3),0,.29,0));for(let i=0;i<5;i++){const t=i*1.2566+.3;a(black,at(rbox(.3,.035,.05,.015),Math.cos(t)*.16,.09,Math.sin(t)*.16,0,-t,.08));a(black,at(cyl(.032,.032,.045,12),Math.cos(t)*.3,.034,Math.sin(t)*.3,Math.PI/2,0,t))}[-1,1].forEach(s=>{a(black,at(rbox(.05,.03,.26,.014),s*.29,.68,.04));a(black,at(rbox(.03,.22,.04,.012),s*.29,.57,.06))})});
  def("desk",a=>{a(wood,at(rbox(1.7,.035,.78,.012),0,.715,0));a(ink,at(rbox(1.76,1.16,.05,.018),0,.58,-.42));[-1,1].forEach(s=>{a(ink,at(rbox(.045,1.0,.62,.018),s*.865,.5,-.13));a(steel,at(rbox(.04,.7,.5,.012),s*.8,.35,.08))});a(rail,at(new T.BoxGeometry(1.76,.012,.056),0,1.165,-.42));
    a(white,at(rbox(.38,.54,.48,.02),.56,.29,.02));for(let i=0;i<3;i++)a(steel,at(new T.BoxGeometry(.14,.012,.02),.56,.45-i*.16,.268));
    /* monitor, keyboard, mat, tower, speakers */
    a(black,at(rbox(1.1,.645,.028,.012),0,1.235,-.2));a(black,at(rbox(.05,.3,.04,.01),0,.87,-.225));a(black,at(rbox(.26,.014,.18,.006),0,.74,-.2));
    a(ink2,at(rbox(.82,.006,.33,.003),.02,.737,.16));a(black,at(rbox(.43,.018,.14,.006),-.04,.748,.15));for(let r=0;r<4;r++)for(let k=0;k<12;k++)a(white,at(new T.BoxGeometry(.027,.008,.024),-.04-.187+k*.034,.76,.105+r*.03));a(white,at(rbox(.06,.03,.1,.014),.3,.752,.15));
    a(black,at(rbox(.2,.43,.4,.012),.7,.95,-.1));a(rail,at(new T.TorusGeometry(.055,.006,8,24),.7,1.03,.102));a(rail,at(new T.TorusGeometry(.055,.006,8,24),.7,.88,.102));
    a(black,at(rbox(.09,.16,.09,.01),-.5,.815,-.22));a(white,at(cyl(.036,.03,.09,18),-.62,.78,.12))});
  def("plant",a=>{a(pot,at(cyl(.2,.15,.38,24),0,.19,0));a(soil,at(cyl(.185,.185,.02,24),0,.375,0));for(let i=0;i<15;i++){const t=i*2.4,r=.1+.02*(i%5),h=.75+(i%6)*.14;const s=new T.PlaneGeometry(.17,h,2,6),p=s.attributes.position;for(let k=0;k<p.count;k++){const v=(p.getY(k)+h/2)/h,wd=Math.sin(Math.min(1,v*1.02)*Math.PI*.96+.08);p.setX(k,p.getX(k)*Math.max(.04,wd));p.setY(k,v*h*(1-.12*v));p.setZ(k,v*v*h*(.32+.07*(i%4))+Math.abs(p.getX(k))*.25)}s.computeVertexNormals();a(i%3?leaf:leaf2,at(s,Math.sin(t)*r,.37,Math.cos(t)*r,0,t))}});
  def("small",a=>{a(pot,at(cyl(.05,.04,.085,16),0,.042,0));for(let i=0;i<9;i++){const t=i*2.4,h=.1+(i%4)*.025,s=new T.PlaneGeometry(.035,h,2,3),p=s.attributes.position;for(let k=0;k<p.count;k++){const v=(p.getY(k)+h/2)/h;p.setX(k,p.getX(k)*(1.1-v));p.setY(k,v*h);p.setZ(k,v*v*h*.6)}s.computeVertexNormals();a(leaf2,at(s,0,.08,0,0,t))}});
  def("sofa",a=>{a(fab,at(rbox(2.1,.24,.86,.06),0,.26,0));[-1,0,1].forEach(k=>a(fab,at(rbox(.62,.15,.66,.06),k*.63,.43,.06)));a(fab,at(rbox(2.1,.46,.2,.08),0,.6,-.34,-.08));[-1,1].forEach(k=>a(fab,at(rbox(.17,.42,.86,.07),k*1.04,.4,0)));[[-.9,-.32],[.9,-.32],[-.9,.32],[.9,.32]].forEach(p=>a(oak,at(cyl(.022,.016,.15,10),p[0],.075,p[1])));a(vio,at(rbox(.4,.36,.13,.06),-.68,.66,-.1,-.3,.15))});
  def("low",a=>{a(wood,at(cyl(.48,.48,.035,40),0,.4,0));a(ink,at(cyl(.03,.03,.38),0,.2,0));a(ink,at(cyl(.26,.26,.02,32),0,.01,0))});
  def("high",a=>{a(white,at(cyl(.36,.36,.03,40),0,.74,0));a(ink,at(cyl(.03,.03,.72),0,.37,0));a(ink,at(cyl(.24,.24,.02,32),0,.01,0))});
  def("stool",a=>{a(vio,at(rbox(.4,.05,.4,.022),0,.45,0));a(vio,at(rbox(.38,.36,.035,.016),0,.74,.19,-.12));[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(p=>a(oak,at(cyl(.017,.012,.45,10),p[0]*.16,.22,p[1]*.16,p[1]*.09,0,-p[0]*.09)))});
  def("bean",a=>{const g=new T.SphereGeometry(.46,28,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),b=p.getZ(i),k=Math.max(0,Math.min(1,.5-b/.7)),e=k*k*(3-2*k);p.setY(i,Math.max(-.24,y*(.6+.62*e)));p.setZ(i,b*1.08)}g.computeVertexNormals();a(vio,at(g,0,.24,0))});
  def("meet",a=>{a(fab,at(rbox(.48,.08,.46,.036),0,.47,0));a(fab,at(rbox(.45,.5,.06,.028),0,.78,.23,-.12));a(steel,at(cyl(.026,.026,.4),0,.24,0));a(black,at(cyl(.25,.26,.025,28),0,.014,0))});
  const box90=(x,z,ry,w,d,h)=>{const q=Math.abs(Math.sin(ry||0))>.7,a=(q?d:w)/2,b=(q?w:d)/2;return col(x-a,x+a,z-b,z+b,h)};
  const plant=(x,z,s)=>{place("plant",x,z,x*3+z,0,s||1);col(x-.2,x+.2,z-.2,z+.2,.4)};
  /* screens on walls */
  const scr=(x,y,z,ry,w,h,t,thin)=>{const d=thin?.035:.07,g=new T.Group(),f=new T.Mesh(rbox(w+.09,h+.09,d,.015),ink),s=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false}));s.position.z=d/2+.003;g.add(f,s);g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);g.updateMatrixWorld();g.screen=s;return g};
  const projScreen=id=>cv(1024,576,(x,w,h)=>{art(x,0,0,w,h-84,id);x.fillStyle="#15183A";x.fillRect(0,h-84,w,84);rr(x,24,h-58,12,34,5,D.projects[id].c);txt(x,D.projects[id].n,52,h-28,40,700,"#fff")});
  /* ---------- desks for the team ---------- */
  const spots={ayan:[-6.6,-10.5],omar:[-2.2,-10.5],nadim:[2.2,-10.5],sami:[6.6,-10.5],rohan:[-5.2,-6.4],tariq:[0,-6.4],naveed:[5.2,-6.4],imran:[-17.7,-10.5],mahin:[-14.5,-10.5],pavel:[-11.3,-10.5],rafi:[12.4,-10.5],nabil:[16.6,-10.5],hamza:[-16.75,9.5,1],zayan:[-10.25,9.5,1],rayan:[-3.75,9.5,1]};
  W.desks={};W.screens={};
  D.people.forEach((p,i)=>{const s=spots[p.id],ry=s[2]?Math.PI:0,k=s[2]?-1:1,x=s[0],z=s[1];place("desk",x,z,ry);if(i%2)place("small",x-.68*k,z-.2*k,i,.735);
    col(x-.88,x+.88,Math.min(z-k*.45,z+k*.39),Math.max(z-k*.45,z+k*.39),.735);col(x-.88,x+.88,Math.min(z-k*.45,z-k*.39),Math.max(z-k*.45,z-k*.39),1.17);
    const t=cv(1024,576,(c,w,h)=>{c.fillStyle="#15183A";c.fillRect(0,0,w,h);mark(c,w/2,h/2,90,"#6A48F5","#fff")}),m=new T.Mesh(new T.PlaneGeometry(1.066,.6),new T.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(x,1.235,z-k*.184);m.rotation.y=ry;scene.add(m);W.screens[p.id]=t;
    const tc=D.teams[p.team].c,st=cv(640,216,(c,w,h)=>{rr(c,0,0,w,h,10,"#14173A");rr(c,18,24,9,h-48,4,tc);txt(c,p.n,w/2+8,102,p.n.length>10?66:78,700,"#fff","center");txt(c,"AI "+p.t,w/2+8,160,38,500,"#B9BFEA","center");c.beginPath();c.arc(w-36,38,11,0,7);c.fillStyle="#38D39A";c.fill()});
    const sg=new T.Group(),bd=new T.Mesh(rbox(1.3,.44,.035,.012),ink),fc=new T.Mesh(new T.PlaneGeometry(1.28,.432),new T.MeshBasicMaterial({map:st,toneMapped:false}));fc.position.z=.0195;const bk=fc.clone();bk.position.z=-.0195;bk.rotation.y=Math.PI;[-1,1].forEach(q=>{const a=new T.Mesh(new T.BoxGeometry(.035,.5,.03),black);a.position.set(q*.6,-.38,0);sg.add(a)});sg.add(bd,fc,bk);sg.position.set(x,1.83,z-k*.42);sg.rotation.y=ry;scene.add(sg);
    W.desks[p.id]={x,z,k,ry,sx:x,sz:z+k*.7}});
  /* ---------- lobby ---------- */
  const logo=cv(1400,420,(x,w,h)=>{x.clearRect(0,0,w,h);mark(x,210,210,150,"#6A48F5","#fff");txt(x,"Design Monks",410,262,142,800,INK)});
  const lm=new T.Mesh(new T.PlaneGeometry(5.6,1.68),new T.MeshBasicMaterial({map:logo,transparent:true}));lm.position.set(-29.9,2.0,0);lm.rotation.y=Math.PI/2;scene.add(lm);
  for(let i=0;i<34;i++){const z=-6.7+i*.13;if(z<-3.1)B(oak,-29.87,1.55,z,.08,2.7,.06,.01);const q=6.7-i*.13;if(q>3.1)B(oak,-29.87,1.55,q,.08,2.7,.06,.01)}
  B(white,-27.2,.53,0,.7,1.06,4.2,.05);B(wood,-27.2,1.07,0,.86,.05,4.36,.02);B(vio,-26.83,.12,0,.02,.06,4.1);for(let i=0;i<21;i++)B(ink2,-26.838,.6,-2+i*.2,.012,.8,.02);col(-27.63,-26.77,-2.18,2.18,1.095);
  B(black,-27.35,1.3,1.1,.03,.36,.6,.01);B(black,-27.35,1.13,1.1,.18,.06,.22,.01);
  /* reception printer */
  B(white,-27.2,1.21,-1.3,.46,.24,.5,.03);B(ink2,-27.2,1.34,-1.3,.4,.03,.42,.01);B(white,-26.96,1.17,-1.3,.12,.012,.3);
  place("sofa",-24.6,-6.1,0);box90(-24.6,-6.1,0,2.2,.9,.5);place("low",-24.6,-4.7);col(-25,-24.2,-5.1,-4.3,.42);place("sofa",-24.6,6.1,Math.PI);box90(-24.6,6.1,0,2.2,.9,.5);
  plant(-29.3,-6.3,1.2);plant(-29.3,6.3,1.2);plant(-20.7,-6.3,1.1);plant(-20.7,6.3,1.1);plant(-26.6,-6.4);
  const board=cv(1024,576,(x,w,h)=>{x.fillStyle="#15183A";x.fillRect(0,0,w,h);txt(x,"On the books",44,82,50,800,"#fff");Object.values(D.projects).forEach((p,i)=>{const a=44+(i%3)*320,b=124+Math.floor(i/3)*144;rr(x,a,b,298,124,14,"#22264F");rr(x,a,b,10,124,5,p.c);wrap(x,p.n,a+30,b+52,250,34,27,700,"#fff",2)})});
  W.board=board;scr(-24.6,1.95,-6.9,0,2.6,1.46,board);
  scr(-24.6,1.95,6.9,Math.PI,2.6,1.46,cv(1024,576,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,"#6A48F5");g.addColorStop(1,"#8EA2FF");x.fillStyle=g;x.fillRect(0,0,w,h);txt(x,"Six teams,",60,220,104,800,"#fff");txt(x,"one floor.",60,336,104,800,"#fff");txt(x,"Follow the violet line down the corridor.",62,430,38,500,"#ECE8FF")}));
  /* start pad for the lap */
  const pad=new T.Mesh(new T.RingGeometry(.7,.82,48),new T.MeshBasicMaterial({color:C("#6A48F5"),transparent:true,opacity:.9}));pad.rotation.x=-Math.PI/2;pad.position.set(-23.6,.012,-.8);scene.add(pad);
  /* board rack */
  B(oak,-21.2,.5,6.7,1.5,1,.12,.02);
  /* ---------- graphics ---------- */
  W.walls.graphics=scr(-9.09,1.75,-6.9,-Math.PI/2,2.9,1.63,projScreen("orbit")).screen.material.map;
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){const h=[250,330,20,45,150,200][j],m=M("sw"+i+j,"#"+new T.Color().setHSL(h/360,.72-.03*i,.3+i*.075).getHexString(),.7);B(m,-19.9,.95+j*.24,-8.4+i*.3,.02,.2,.26)}
  B(oak,-17.6,.75,-4.6,.05,1.6,.05);B(white,-17.6,1.2,-4.56,.9,1.15,.03);plant(-9.6,-3,1.1);plant(-19.4,-3);
  scr(-17.6,1.2,-4.53,0,.8,1.02,cv(400,512,(x,w,h)=>{x.fillStyle="#FFF6E6";x.fillRect(0,0,w,h);[["#F2A33A",200,170,110],["#E2603B",270,250,80],["#1F1B16",150,280,54]].forEach(a=>{x.beginPath();x.arc(a[1],a[2],a[3],0,7);x.fillStyle=a[0];x.fill()});txt(x,"Orbit",40,450,84,800,"#1F1B16")}),1);col(-18.05,-17.15,-4.7,-4.45,1.8);
  /* ---------- product ---------- */
  W.walls.product=scr(-8.91,1.75,-5.6,Math.PI/2,3.2,1.8,projScreen("atlas")).screen.material.map;W.walls.product2=scr(8.91,1.75,-5.6,-Math.PI/2,3.2,1.8,projScreen("nimbus")).screen.material.map;

  B(white,-4.4,1.98,-11.9,1.5,.9,.03);B(white,4.4,1.98,-11.9,1.5,.9,.03);const notes=["#FFD666","#FF9FC2","#9FE3C5","#A9C4FF","#CDB9FF"];[-4.4,4.4].forEach((c,q)=>{for(let i=0;i<8;i++)for(let j=0;j<4;j++)if((i*7+j*3+q)%4)B(M("note"+(i+j*2)%5,notes[(i+j*2)%5],.9),c-.6+i*.17,1.68+j*.19,-11.878,.125,.125,.008)});
  plant(-8.4,-2.9,1.1);plant(8.4,-2.9,1.1);plant(-8.4,-11.4);plant(8.4,-11.4);
  /* ---------- R&D ---------- */
  W.walls.rnd=scr(19.91,1.75,-6.6,-Math.PI/2,2.9,1.63,projScreen("social")).screen.material.map;plant(9.6,-3);plant(19.4,-3,1.1);
  B(wood,9.55,.82,-7.2,.7,.04,2.2,.01);B(ink,9.3,.4,-8.2,.04,.8,.5);B(ink,9.3,.4,-6.2,.04,.8,.5);col(9.07,9.9,-8.3,-6.1,.84);
  B(ink,9.55,1.12,-7.6,.5,.56,.5,.02);B(M("glow","#BFF7E6",.4,0,{emissive:C("#6FE8C5"),emissiveIntensity:.9}),9.82,1.12,-7.6,.02,.4,.38);B(white,9.5,.92,-6.6,.3,.12,.4,.02);
  /* ---------- UI, dev, themes ---------- */
  W.walls.ui=scr(-19.91,1.7,6.2,Math.PI/2,2.5,1.4,projScreen("lumen")).screen.material.map;plant(-14.1,10.4,1.1);plant(-19.4,2.9);
  W.walls.dev=scr(-7.09,1.7,7.2,-Math.PI/2,2.5,1.4,projScreen("dmweb")).screen.material.map;plant(-7.6,2.9);
  /* server rack */
  B(black,-13.05,1.05,6.6,.72,2.1,1.0,.02);col(-13.43,-12.68,6.1,7.1,2.1);for(let i=0;i<11;i++)B(ink2,-12.685,.28+i*.16,6.6,.012,.12,.86);
  W.leds=[];for(let i=0;i<11;i++)for(let j=0;j<4;j++){const m=new T.Mesh(new T.BoxGeometry(.012,.02,.03),new T.MeshBasicMaterial({color:0xff5566,toneMapped:false}));m.position.set(-12.676,.28+i*.16,6.28+j*.07);scene.add(m);W.leds.push(m)}
  W.walls.theme=scr(-.59,1.7,7.2,-Math.PI/2,2.5,1.4,projScreen("pebble")).screen.material.map;plant(-1.1,2.9);
  B(oak,-6.75,1.1,6.6,.34,2.2,2,.02);col(-6.93,-6.55,5.6,7.6,2.2);for(let i=0;i<4;i++){B(cream,-6.69,.5+i*.5,6.6,.27,.42,1.86);for(let k=0;k<9;k++)B(M("bk"+(k*3+i)%6,["#6A48F5","#F2649B","#22B3A6","#F2A43A","#3D9BF5","#1B1E46"][(k*3+i)%6],.7),-6.62,.48+i*.5,5.78+k*.2,.2,.3+(k*i%3)*.03,.05+(k%3)*.03)}
  /* ribbed acoustic panels, whiteboard, wall details */
  const ribs=(x,z,w,hz,s)=>{const n=Math.round(w/.09);for(let i=0;i<n;i++){const t=(i-(n-1)/2)*.09;hz?B(ink2,x+t,1.6,z+s*.09,.05,2.5,.05,.012):B(ink2,x+s*.09,1.6,z+t,.05,2.5,.05,.012)}};
  ribs(-19.1,-12,1.5,1,1);ribs(-9.9,-12,1.4,1,1);ribs(0,-12,1.7,1,1);ribs(-7.9,-12,1.2,1,1);ribs(7.9,-12,1.2,1,1);ribs(10,-12,1.5,1,1);ribs(19,-12,1.5,1,1);ribs(-19,11,1.4,1,-1);ribs(-14.4,11,1.4,1,-1);ribs(-12.6,11,1.4,1,-1);ribs(-7.9,11,1.4,1,-1);ribs(-6.1,11,1.4,1,-1);ribs(-1.4,11,1.4,1,-1);
  for(let i=0;i<3;i++){const z=5+i*.9;scr(-13.59,1.55,z,-Math.PI/2,.5,1,cv(256,512,(x,w,h)=>{x.fillStyle="#F3F7FF";x.fillRect(0,0,w,h);const c=["#3B82F6","#8B5CF6","#13A89E"][i];rr(x,20,30,216,150,18,c);rr(x,40,120,90,34,12,"#fff");for(let k=0;k<4;k++){rr(x,20,204+k*68,216,54,14,"#fff");rr(x,34,217+k*68,28,28,14,mix(c,"#ffffff",.5));rr(x,76,222+k*68,110-k*14,8,4,"#0B1D44");rr(x,76,238+k*68,70,6,3,"#b8c6e6")}rr(x,20,474,216,26,13,"#0B1D44")}),1)}
  /* ---------- sync room ---------- */
  const TX=5,TZ=6.8;{const sh=new T.Shape(),a=3.5,b=.85,r=.8;sh.moveTo(-a+r,-b);sh.lineTo(a-r,-b);sh.quadraticCurveTo(a,-b,a,0);sh.quadraticCurveTo(a,b,a-r,b);sh.lineTo(-a+r,b);sh.quadraticCurveTo(-a,b,-a,0);sh.quadraticCurveTo(-a,-b,-a+r,-b);const g=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.012,bevelSegments:2,curveSegments:16});put(wood,at(g,TX,.73,TZ,Math.PI/2));B(ink,TX-1.8,.35,TZ,.5,.7,.7,.03);B(ink,TX+1.8,.35,TZ,.5,.7,.7,.03);B(ink2,TX,.735,TZ,4.4,.008,.22)}
  col(TX-3.5,TX+3.5,TZ-.86,TZ+.86,.735);W.seats=[];
  for(let i=0;i<7;i++){const x=TX-2.85+i*.95;[[TZ-1.28,0],[TZ+1.28,Math.PI]].forEach(([z,f])=>{place("meet",x,z,f+Math.PI);W.seats.push([x,z,f])})}[[TX-4,Math.PI/2],[TX+4,-Math.PI/2]].forEach(([x,f])=>{place("meet",x,TZ,f+Math.PI);W.seats.push([x,TZ,f])});
  for(let i=0;i<84;i++)B(oak,-.3+i*.13,1.56,10.9,.06,2.76,.07,.01);
  scr(TX,1.85,10.82,Math.PI,3.6,2.02,W.syncT=cv(1024,576,(x,w,h)=>{x.fillStyle="#15183A";x.fillRect(0,0,w,h);mark(x,w/2,210,84,"#6A48F5","#fff");txt(x,"Daily sync",w/2,392,76,800,"#fff","center");txt(x,"Use the console by the door to call everyone in",w/2,456,32,500,"#B9BFEA","center")}));
  for(let i=0;i<3;i++)L(TX-3.2+i*3.2,TZ,2.4,.35);
  B(ink,1.2,.5,3.6,.44,1,.32,.03);{const g=rbox(.56,.05,.4,.015);put(ink2,at(g,1.2,1.06,3.6,.32))}col(.95,1.45,3.4,3.8,1.1);
  const cs=new T.Mesh(new T.PlaneGeometry(.5,.33),new T.MeshBasicMaterial({toneMapped:false,map:cv(384,256,(x,w,h)=>{x.fillStyle="#6A48F5";x.fillRect(0,0,w,h);txt(x,"Call the",w/2,112,58,800,"#fff","center");txt(x,"daily sync",w/2,176,58,800,"#fff","center")})}));cs.position.set(1.2,1.089,3.591);cs.rotation.set(-Math.PI/2+.32,0,0);scene.add(cs);W.console=cs;
  plant(.1,10.3,1.15);plant(9.9,10.3,1.15);plant(9.9,2.9);
  /* ---------- café ---------- */
  B(white,19.55,.46,5.6,.7,.92,4.4,.03);B(M("stone","#E7E3F2",.25),19.53,.94,5.6,.78,.05,4.5,.015);col(19.1,20,3.35,7.85,.965);for(let i=0;i<5;i++)B(ink2,19.194,.5,3.85+i*.88,.012,.74,.84);
  B(oak,19.75,1.95,5.6,.34,.05,3.8);B(oak,19.75,2.35,5.6,.34,.05,3.8);for(let i=0;i<14;i++)put([white,vio,cream][i%3],at(cyl(.05,.04,.1,16),19.72,2.03+(i%2)*.4,3.95+i*.25));
  /* espresso machine */
  B(steel,19.5,1.19,5.2,.46,.42,.66,.04);B(black,19.27,1.1,5.2,.06,.16,.5,.01);B(black,19.4,.98,5.2,.5,.03,.6,.01);[-.14,.14].forEach(q=>{put(black,at(cyl(.035,.03,.06,14),19.2,1.12,5.2+q));put(steel,at(cyl(.008,.008,.16,8),19.14,1.11,5.2+q,0,0,1.3))});put(white,at(cyl(.04,.03,.08,18),19.22,1.035,5.06));B(black,19.5,1.55,4.1,.3,.42,.3,.03);
  [[13.1,5.4],[13.1,8.4],[16.2,8.4]].forEach(([x,z],i)=>{place("high",x,z);col(x-.3,x+.3,z-.3,z+.3,.755);[[.72,0,Math.PI/2],[-.72,0,-Math.PI/2]].forEach(q=>{place("stool",x+q[0],z+q[1],q[2]);col(x+q[0]-.18,x+q[0]+.18,z+q[1]-.18,z+q[1]+.18,.47)})});
  place("sofa",18.3,10.1,Math.PI);box90(18.3,10.1,0,2.2,.9,.5);plant(11.1,10.3,1.2);plant(11.1,2.9);plant(19.4,2.8);
  /* city outside the café windows */
  const city=cv(1024,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#8FB4F5");g.addColorStop(.7,"#DCE6FF");g.addColorStop(1,"#FFEFE0");x.fillStyle=g;x.fillRect(0,0,w,h);[["#B5C3EE",.52,60],["#8E9EDB",.64,46],["#6273BD",.78,38]].forEach(([c,t,n],q)=>{for(let i=0,a=-10;a<w;i++){const bw=24+((i*37+q*91)%n),bh=h*(1-t)+((i*53+q*29)%90);x.fillStyle=c;x.fillRect(a,h-bh,bw,bh);if(q>0){x.fillStyle="rgba(255,255,255,.28)";for(let r=0;r<bh/16;r++)for(let k=0;k<bw/10-1;k++)if((r*5+k*3+i)%4)x.fillRect(a+4+k*10,h-bh+8+r*16,4,7)}a+=bw+((i*7)%9)}})});
  const cm=new T.Mesh(new T.PlaneGeometry(30,15),new T.MeshBasicMaterial({map:city,toneMapped:false}));cm.position.set(15.2,2.6,23);cm.rotation.y=Math.PI;scene.add(cm);
  /* ---------- AI Playground ---------- */
  B(ink,31.6,.14,0,4.6,.28,9,.03);B(oak,31.6,.285,0,4.5,.02,8.9);col(29.3,33.9,-4.5,4.5,.295);B(vio,29.29,.2,0,.02,.05,8.9);
  W.stageT=cv(1280,640,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,"#2A1B7A");g.addColorStop(.6,"#6A48F5");g.addColorStop(1,"#8EA2FF");x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<9;i++){x.beginPath();x.arc(1010,330,50+i*52,0,7);x.strokeStyle="rgba(255,255,255,"+(.3-i*.03)+")";x.lineWidth=5;x.stroke()}txt(x,"AI Playground",70,300,104,800,"#fff");txt(x,"Every Wednesday, someone shows what they built.",74,378,34,500,"#E6E0FF")});
  scr(33.9,1.78,0,-Math.PI/2,5,2.5,W.stageT);B(ink,31,.72,2.8,.5,.9,.4,.03);B(oak,31,1.19,2.8,.62,.04,.5,.01);col(30.7,31.3,2.55,3.05,1.2);
  W.exhibits=[];D.tools.forEach((t,i)=>{const n=i<6,x=21.7+(i%6)*2.05,by=D.people.find(p=>p.id===t.by),c=["#6A48F5","#E8932A","#E5487F","#17A394","#2F8BEB","#E8508C","#EC4899","#10B981","#7A66FF","#3B82F6","#B0419F","#6FAE2E"][i];
    const tx=cv(640,440,(q,w,h)=>{const g=q.createLinearGradient(0,0,w,h);g.addColorStop(0,c);g.addColorStop(1,mix(c,"#14173A",.55));q.fillStyle=g;q.fillRect(0,0,w,h);glyph(q,i,w,h);q.fillStyle="#14173A";q.fillRect(0,h-150,w,150);wrap(q,t.n,28,h-96,584,42,36,700,"#fff",2);txt(q,by.n,28,h-18,25,500,"#B9BFEA")});
    const s=scr(x,1.68,n?-7.9:7.9,n?0:Math.PI,1.6,1.1,tx,1);W.exhibits.push({x,z:n?-7.9:7.9,s:s.screen,t,i})});
  [[24.6,2.6],[26.4,3.7],[24.6,-2.6],[26.4,-3.7],[27.6,2],[27.6,-2]].forEach(([x,z],i)=>{place("bean",x,z,-Math.PI/2+(i%3-1)*.3);col(x-.32,x+.32,z-.32,z+.32,.4)});
  plant(20.7,-7.4,1.2);plant(20.7,7.4,1.2);plant(33.4,-6.6,1.2);plant(33.4,6.6,1.2);
  /* ---------- finish: merge, instance, mirror ---------- */
  const sh=m=>m!==ceilM&&m!==lamp&&m!==lampF&&m!==glass;
  for(const k in lists){const l=lists[k],o=new T.Mesh(merge(l.g),l.m);o.castShadow=sh(l.m);o.receiveShadow=l.m!==lamp&&l.m!==glass;if(l.m===glass)o.renderOrder=3;stat.add(o);if(l.m!==glass){const c=new T.Mesh(o.geometry,l.m);mir.add(c)}}
  W.makeChair=()=>{const g=new T.Group(),p=props.chair;for(const k in p.parts){const o=new T.Mesh(p.parts[k].geo||(p.parts[k].geo=merge(p.parts[k].g)),p.parts[k].m);o.castShadow=o.receiveShadow=true;g.add(o)}scene.add(g);return g};
  for(const n in props){const p=props[n];if(!p.m.length)continue;for(const k in p.parts){const q=p.parts[k],g=merge(q.g),o=new T.InstancedMesh(g,q.m,p.m.length);p.m.forEach((m,i)=>o.setMatrixAt(i,m));o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;stat.add(o);const c=new T.InstancedMesh(g,q.m,p.m.length);c.instanceMatrix=o.instanceMatrix;c.frustumCulled=false;mir.add(c)}}
  const am=new T.Mesh(merge(aoL),aoM);am.renderOrder=1;scene.add(am);
  /* environment light */
  const es=new T.Scene();es.background=C("#B9C1F2");const eb=new T.Mesh(new T.BoxGeometry(12,4,12),new T.MeshBasicMaterial({color:C("#C9CFF7"),side:T.BackSide}));es.add(eb);for(let i=0;i<9;i++){const m=new T.Mesh(new T.PlaneGeometry(1.6,1.6),new T.MeshBasicMaterial({color:new T.Color(5,5,5.2)}));m.position.set((i%3-1)*3.4,1.95,(Math.floor(i/3)-1)*3.4);m.rotation.x=Math.PI/2;es.add(m)}const ef=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshBasicMaterial({color:C("#8B95DE")}));ef.rotation.x=-Math.PI/2;ef.position.y=-1.98;es.add(ef);W.env=es;
  return W;
};
/* one simple drawing per tool on its frame */
function glyph(q,i,w,h){q.save();q.translate(w/2,(h-150)/2);q.strokeStyle="#fff";q.fillStyle="#fff";q.lineWidth=9;q.lineCap=q.lineJoin="round";const L=(...a)=>{q.beginPath();q.moveTo(a[0],a[1]);for(let k=2;k<a.length;k+=2)q.lineTo(a[k],a[k+1]);q.stroke()},O=(x,y,r,f)=>{q.beginPath();q.arc(x,y,r,0,7);f?q.fill():q.stroke()},R=(x,y,a,b,f)=>{rr(q,x,y,a,b,10);f?q.fill():q.stroke()};
  [()=>{R(-120,-80,240,160);L(-120,-40,120,-40);R(-95,-15,90,70,1);L(25,0,95,0);L(25,35,75,35)},()=>{[40,90,60,120,80].forEach((v,k)=>R(-130+k*56,80-v*1.2,36,v*1.2,1))},()=>{q.beginPath();q.arc(0,0,82,1.57,4.71);q.fill();O(0,0,82)},()=>{[[-70,-30],[-40,25],[-95,20],[50,-45],[90,-10],[40,45],[85,50]].forEach(a=>O(a[0],a[1],17,1));O(-68,5,68);O(66,0,72)},()=>{[-55,0,55].forEach((y,k)=>{L(-110,y,-94,y+16,-66,y-18);L(-30,y,110-k*30,y)})},()=>{R(-80,-85,160,170);L(-48,-45,48,-45);L(-48,-8,48,-8);L(-48,28,10,28)},()=>{R(-110,-70,220,120);L(-50,50,-70,86,-10,50);L(-65,-28,65,-28);L(-65,8,25,8)},()=>{for(let k=0;k<6;k++){const x=-85+(k%3)*85,y=-40+Math.floor(k/3)*80;k%2?O(x,y,24,1):R(x-24,y-24,48,48,k%4===0)}},()=>{O(0,0,82);L(0,-50,0,0,36,24)},()=>{L(-100,-40,100,-40);L(-100,0,30,0);q.beginPath();for(let k=0;k<=16;k++)q.lineTo(-100+k*10,45+(k%2?-9:9));q.stroke()},()=>{[[-60,-45,90,70],[40,-45,70,110],[-60,35,90,40]].forEach((a,k)=>R(a[0]-50,a[1]-25,a[2],a[3],k!==1))},()=>{R(-32,-90,64,110);q.beginPath();q.arc(0,-15,62,.2,2.94);q.stroke();L(0,48,0,85)}][i]();q.restore()}
})();
