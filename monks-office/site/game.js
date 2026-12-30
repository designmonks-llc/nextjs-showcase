(function(){
"use strict";
const T=THREE,D=window.DM,$=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const touch=matchMedia("(hover:none) and (pointer:coarse)").matches,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
if(touch)document.body.classList.add("touch");
const P=Object.fromEntries(D.people.map(p=>[p.id,p]));
/* ---------- save ---------- */
const KEY="dm-office-1",fresh=()=>({xp:0,done:{},met:{},has:{},st:{},beads:{},seen:{},best:null,looks:{},me:D.looks[0],cur:"checkin",snd:true});
let S=fresh();try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.done)S=Object.assign(S,v)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* ---------- renderer ---------- */
let R;const canvas=$("#c");
try{R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"})}catch(e){$("#go").textContent="3D is not available";$("#how").textContent="This browser can't open 3D graphics. Try a recent version of Chrome, Edge, Safari or Firefox.";return}
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.autoClear=false;
const scene=new T.Scene();scene.background=new T.Color("#C3CAF5").convertSRGBToLinear();
const cam=new T.PerspectiveCamera(72,1,.06,70);cam.rotation.order="YXZ";
const hud=new T.Scene(),hcam=new T.PerspectiveCamera(58,1,.01,5);
scene.add(new T.HemisphereLight(0xffffff,0x9aa4ee,.5));hud.add(new T.HemisphereLight(0xffffff,0xaab2ee,.85));{const l=new T.DirectionalLight(0xffffff,.7);l.position.set(1,3,1);hud.add(l)}
const sun=new T.DirectionalLight(0xffffff,.8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);{const q=sun.shadow.camera;q.left=q.bottom=-11;q.right=q.top=11;q.near=1;q.far=30}sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=5;scene.add(sun,sun.target);
let W,qual=touch?1:0,dprCap=2;
function setQual(q){qual=q;dprCap=[2,1.35,1,.8][q];if(W&&q>=1){W.mirror.visible=false;W.floorM.transparent=false;W.floorM.opacity=1;W.floorM.envMapIntensity=.55;W.floorM.roughness=.36;W.floorM.needsUpdate=true}if(q>=3){sun.castShadow=false}size()}
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,dprCap));R.setSize(w,h,false);cam.aspect=hcam.aspect=w/h;cam.fov=w<h?80:70;cam.updateProjectionMatrix();hcam.updateProjectionMatrix()}
addEventListener("resize",size);
/* ---------- sound ---------- */
let AC=null,roll=null;
function audio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.nz=n;
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=n;s.loop=true;f.type="bandpass";f.frequency.value=420;f.Q.value=.6;g.gain.value=0;s.connect(f).connect(g).connect(AC.destination);s.start();roll=g;
  const s2=AC.createBufferSource(),f2=AC.createBiquadFilter(),g2=AC.createGain();s2.buffer=n;s2.loop=true;s2.playbackRate.value=.4;f2.type="lowpass";f2.frequency.value=170;g2.gain.value=.035;s2.connect(f2).connect(g2).connect(AC.destination);s2.start();AC.air=g2;g2.gain.value=S.snd?.035:0}catch(e){AC=null}}
function tone(f,t,d,v,ty){if(!AC||!S.snd)return;const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=ty||"sine";o.frequency.value=f;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.012);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+d+.05)}
function nz(fr,d,v,ty){if(!AC||!S.snd)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),a=AC.currentTime;s.buffer=AC.nz;f.type=ty||"lowpass";f.frequency.value=fr;g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.0001,a+d);s.connect(f).connect(g).connect(AC.destination);s.start(a,Math.random()*.5);s.stop(a+d)}
const snd={step:()=>nz(300+Math.random()*160,.09,.13),door:()=>nz(900,.42,.035,"bandpass"),tap:()=>tone(620,0,.09,.07),get:()=>{tone(660,0,.16,.09);tone(990,.07,.24,.09)},win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.5,.08,"triangle")),bad:()=>tone(190,0,.22,.09,"triangle"),fire:()=>{audio();nz(620,2.3,.16,"bandpass");nz(190,1.8,.2);for(let i=0;i<16;i++)setTimeout(()=>nz(1500+Math.random()*2500,.04,.07,"highpass"),120+Math.random()*2000)},jump:()=>nz(700,.12,.05),land:()=>nz(210,.14,.2)};
/* ---------- quests ---------- */
const left=()=>D.people.filter(p=>!p.out&&!S.met[p.id]);
const nQ=(id,n,xp,why,step,pos,prog)=>({id,n,xp,why,step,pos,prog});
const near=l=>{let b=null,d=1e9;for(const a of l){const q=Math.hypot(a[0]-me.x,a[1]-me.z);if(q<d){d=q;b=a}}return b};
const npcAt=id=>{const n=npcs.find(a=>a.p.id===id);return n?[n.x,n.z,1.55]:null};
const LECT=[31,2.8,1.35],PRN=[-27.2,-1.3,1.5],RACK=[-12.7,6.6,1.5],COF=[19.2,5.2,1.5],CON=[1.2,3.6,1.4],PAD=[-23.6,-.8,1.1];
const BEADS=[[-26.95,1.42,.2],[-24.6,.95,5.9],[-19.1,1,-5.4],[8.1,1,-8.4],[9.6,1.2,-6.9],[-14.3,.75,9.1],[-13,.75,8.2],[-1.3,.75,9.5],[5,1.12,6.8],[19.4,1.35,7.2],[33.2,.95,-3.4],[0,2.3,0]];
const GATES=[[-14,.9,1],[-4,-.9,1],[6,.9,1],[15,-.9,1],[22.9,5.3,1],[28.6,0,0],[22.9,-5.3,1],[13,.9,1],[0,-.9,1],[-13,.9,1],[-23.4,-.8,1]];
const Q=[
 nQ("checkin","Morning check-ins",140,"Meet everyone who is in today.",()=>{const l=left();return l.length?"Check in with the team, "+(15-l.length)+" of 15":"Everyone is checked in"},()=>near(left().map(p=>npcAt(p.id)).filter(Boolean)),()=>1-left().length/15),
 nQ("orbit","Unblock Imran",100,"Need final brand colours from Orbit.",()=>S.has.orbit?"Take the Orbit colours to Imran in Graphics":"Pick up the Orbit colour book from the Playground stage",()=>S.has.orbit?npcAt("imran"):LECT,()=>S.has.orbit?.5:0),
 nQ("api","Unblock Zayan",120,"API endpoints not ready.",()=>S.st.api?"Tell Zayan the endpoints are up":"Bring the endpoints up at the server rack in Development",()=>S.st.api?npcAt("zayan"):RACK,()=>S.st.api?.5:0),
 nQ("licence","Unblock Nabil",100,"Stock images need licence approval.",()=>S.has.licence?"Take the approved licence to Nabil in R&D":"Collect the image licence from the reception printer",()=>S.has.licence?npcAt("nabil"):PRN,()=>S.has.licence?.5:0),
 nQ("coffee","Coffee for two",100,"Sami and Rafi both have more than eight hours planned.",()=>{const n=S.st.cCup?"Rafi":"Sami";return S.has.coffee?"Take the coffee to "+n:"Make a coffee for "+n+" in the café"},()=>S.has.coffee?npcAt(S.st.cCup?"rafi":"sami"):COF,()=>(S.st.cCup?.5:0)+(S.has.coffee?.25:0)),
 nQ("contrast","Contrast check",80,"Put Ayan's WCAG Palette Checker to work.",()=>"Play the palette check at Ayan's exhibit in the Playground",()=>[W.exhibits[2].x,-7.3,1.7],()=>0),
 nQ("tools","Playground round",75,"See what the team has built with AI.",()=>"Look at tools in the AI Playground, "+Math.min(5,Object.keys(S.seen).length)+" of 5",()=>near(W.exhibits.filter(e=>!S.seen[e.i]).map(e=>[e.x,e.z>0?7.3:-7.3,1.7])),()=>Object.keys(S.seen).length/5),
 nQ("sync","Run the daily sync",120,"Call everyone into the Sync room and go round the table.",()=>meeting?"Go round the table":"Call a meeting from the console in the Sync room",()=>meeting?null:CON,()=>meeting?meeting.i/meeting.l.length:0),
 nQ("lap","Skateboard lap",100,"Lobby to Playground and back, through eleven gates.",()=>lap?"Gate "+(lap.i+1)+" of "+GATES.length:"Start the lap from the violet ring in the lobby",()=>lap?[GATES[lap.i][0],GATES[lap.i][1],1.2]:PAD,()=>lap?lap.i/GATES.length:0),
 nQ("beads","Twelve beads",120,"Hidden around the floor. Some need a jump.",()=>"Find the violet beads, "+Object.keys(S.beads).length+" of 12",()=>null,()=>Object.keys(S.beads).length/12)
];
const cur=()=>Q.find(q=>q.id===S.cur&&!S.done[q.id])||Q.find(q=>!S.done[q.id]);
const lvl=()=>Math.min(6,Math.floor(S.xp/150));
function toast(t,q){const d=el("div",q?"q":"",t);$("#toast").append(d);while($("#toast").children.length>3)$("#toast").firstChild.remove();setTimeout(()=>d.remove(),3600)}
function done(id){if(S.done[id])return;const q=Q.find(a=>a.id===id),l=lvl();S.done[id]=1;S.xp+=q.xp;snd.win();toast(q.n+" done. +"+q.xp+" XP");if(lvl()>l)setTimeout(()=>toast("New rank: "+D.ranks[lvl()],1),900);
  const n=Q.find(a=>!S.done[a.id]);if(S.cur===id&&n)S.cur=n.id;if(!n)setTimeout(finale,1600);save();ui()}
function ui(){const q=cur();$("#quest").hidden=$("#rank").hidden=!S.track;$("#qName").textContent=q?q.n:"All quests done";$("#qStep").textContent=q?q.step():"The floor is yours. Take the board for a spin.";$("#qBar i").style.width=(q?clamp(q.prog(),0,1)*100:100)+"%";
  $("#rk").textContent=D.ranks[lvl()];$("#xp").textContent=S.xp+" XP";$("#xpI").style.width=(lvl()>=6?100:(S.xp%150)/1.5)+"%";
  const h=[];if(S.has.orbit)h.push("Orbit colour book");if(S.has.licence)h.push("Image licence");if(S.has.coffee)h.push("Fresh coffee");$("#held").hidden=!h.length||!!meeting;$("#held").textContent="Carrying: "+h.join(", ");
  $("#bar [data-a=sound]").textContent=S.snd?"Sound on":"Sound off";$("#bar [data-a=sound]").setAttribute("aria-pressed",S.snd)}
/* ---------- player ---------- */
const me={x:-21.4,z:3.2,y:0,vx:0,vz:0,vy:0,yaw:1.2,pit:0,gnd:true,board:false,tp:false,eye:1.64,bob:0,st:0,face:0,lean:0};
const keys={},joy={x:0,y:0};let mode="start",locked=false,noLock=false,aim=null,lastT=0;
const G=9.8,RAD=.31;
function floorAt(x,z,y){let g=0;for(const c of W.cols)if(!c.off&&c.y1<=y+.37&&c.y1>g&&x>c.x0-.14&&x<c.x1+.14&&z>c.z0-.14&&z<c.z1+.14)g=c.y1;return g}
function push(o){for(let k=0;k<2;k++)for(const c of W.cols){if(c.off||c.y1<=o.y+.37||c.y0>o.y+1.7)continue;const nx=clamp(o.x,c.x0,c.x1),nz=clamp(o.z,c.z0,c.z1);let dx=o.x-nx,dz=o.z-nz,d=Math.hypot(dx,dz);if(d>=RAD)continue;
  if(d>1e-5){const q=(RAD-d)/d;o.x+=dx*q;o.z+=dz*q;const n=Math.hypot(dx,dz),ux=dx/n,uz=dz/n,v=o.vx*ux+o.vz*uz;if(v<0){o.vx-=v*ux;o.vz-=v*uz}}
  else{const l=[o.x-c.x0,c.x1-o.x,o.z-c.z0,c.z1-o.z],m=l.indexOf(Math.min(...l));if(m===0)o.x=c.x0-RAD;if(m===1)o.x=c.x1+RAD;if(m===2)o.z=c.z0-RAD;if(m===3)o.z=c.z1+RAD}}
  for(const n of npcs){if(!n.a||n.seat)continue;const dx=o.x-n.x,dz=o.z-n.z,d=Math.hypot(dx,dz);if(d<.55&&d>.001){o.x+=dx/d*(.55-d);o.z+=dz/d*(.55-d)}}}
function jump(){if(mode==="play"&&me.gnd){me.vy=me.board?4.5:4.85;me.gnd=false;snd.jump()}}
function board(v){me.board=v==null?!me.board:v;brd.visible=me.board;snd.tap();const b=$('#tbtn [data-a=board]');b.classList.toggle("on",me.board);if(!lap)toast(me.board?"Skateboard on":"Skateboard off",1)}
function step(dt){
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
  if(pad){f-=dz(pad.axes[1]);s+=dz(pad.axes[0]);me.yaw-=dz(pad.axes[2])*2.6*dt;me.pit=clamp(me.pit-dz(pad.axes[3])*1.9*dt,-1.3,1.3)}
  const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}
  const run=keys.ShiftLeft||keys.ShiftRight||(pad&&pad.buttons[10]&&pad.buttons[10].pressed)||Math.hypot(joy.x,joy.y)>.93,sy=Math.sin(me.yaw),cy=Math.cos(me.yaw);
  const wx=-sy*f+cy*s,wz=-cy*f-sy*s;
  if(me.board){const max=run?8.6:6.6,a=me.gnd?9:2;me.vx+=wx*a*dt;me.vz+=wz*a*dt;const v=Math.hypot(me.vx,me.vz);if(l>.05&&v>.1){const k=1-Math.exp(-3.2*dt);me.vx=lerp(me.vx,wx/Math.max(l>1?1:l,.05)*v,k);me.vz=lerp(me.vz,wz/Math.max(l>1?1:l,.05)*v,k)}const dr=me.gnd?Math.exp(-(l>.05?.12:.75)*dt):1;me.vx*=dr;me.vz*=dr;const n=Math.hypot(me.vx,me.vz);if(n>max){me.vx*=max/n;me.vz*=max/n}me.lean=lerp(me.lean,clamp(-s*.09*n/6,-.1,.1),1-Math.exp(-6*dt))}
  else{const sp=run?5.4:3.1,k=1-Math.exp(-(me.gnd?13:3)*dt);me.vx=lerp(me.vx,wx*sp,k);me.vz=lerp(me.vz,wz*sp,k);me.lean=lerp(me.lean,0,1-Math.exp(-8*dt))}
  const n=Math.max(1,Math.ceil(Math.hypot(me.vx,me.vz)*dt/.12));for(let i=0;i<n;i++){me.x+=me.vx*dt/n;me.z+=me.vz*dt/n;push(me)}
  const g=floorAt(me.x,me.z,me.y);if(!me.gnd){me.vy-=G*dt;me.y+=me.vy*dt;if(me.vy<0&&me.y<=g){me.y=g;me.gnd=true;if(me.vy<-2.5)snd.land();me.vy=0}if(me.y>1.42){me.y=1.42;me.vy=Math.min(0,me.vy)}}else if(g<me.y-.38){me.gnd=false;me.vy=0}else me.y=g;
  const v=Math.hypot(me.vx,me.vz);if(me.gnd&&!me.board&&v>.4){me.st+=v*dt;me.bob+=v*dt*(run?3.7:4.4);if(me.st>(run?1.5:.82)){me.st=0;snd.step()}}
  if(v>.3)me.face=angTo(me.face,Math.atan2(me.vx,me.vz),1-Math.exp(-10*dt));
  if(roll)roll.gain.value=lerp(roll.gain.value,S.snd&&me.board&&me.gnd?Math.min(.1,v*.016):0,.2);
}
const dz=v=>Math.abs(v||0)<.16?0:v,angTo=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*k};
let pad=null,pb={};
function gamepad(){pad=null;const l=navigator.getGamepads?navigator.getGamepads():[];for(const g of l)if(g&&g.connected&&g.mapping==="standard"){pad=g;break}if(!pad)return;const hit=i=>{const p=pad.buttons[i]&&pad.buttons[i].pressed,r=p&&!pb[i];pb[i]=p;return r};if(hit(0))jump();if(hit(2))use();if(hit(3))act("board");if(hit(9))act("map");if(hit(8))act("tasks");if(hit(1))closeAll();if(hit(5))act("view")}
/* ---------- people ---------- */
const npcs=[];const v1=new T.Vector3(),v2=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),UP=new T.Vector3(0,1,0);
function tagFor(p){const c=D.teams[p.team].c,t=W.cv(512,150,(x,w,h)=>{x.clearRect(0,0,w,h);W.rr(x,6,6,w-12,h-12,30,"rgba(20,23,58,.92)");x.fillStyle=c;x.beginPath();x.arc(50,h/2,13,0,7);x.fill();W.txt(x,p.n,84,72,50,700,"#fff");W.txt(x,p.t,84,116,33,500,"#B9BFEA")}),s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));s.scale.set(.86,.252,1);s.visible=false;scene.add(s);return s}
function addNpc(p){const d=W.desks[p.id],n={p,a:null,look:0,hx:d.x,hz:d.z};
  n.x=d.sx;n.z=d.sz;n.ry=n.r0=d.k>0?Math.PI:0;n.ch=W.makeChair();n.ch.position.set(n.x,0,n.z+.05*d.k);n.ch.rotation.y=n.ry+Math.PI;const desk=[n.x,n.z,n.ry,true];n.desk=desk;
  if(p.where==="walk"){n.x=-10;n.z=.9;n.ry=Math.PI/2;n.way=1;n.wait=0}else n.seat=true;
  n.home=[n.x,n.z,n.ry,!!n.seat];n.tag=tagFor(p);npcs.push(n);return n}
function pose(n,f){if(!n.a)return;n.a.root.position.set(n.x,0,n.z);n.a.root.rotation.y=n.ry;n.a.play(n.meet?"sit":n.seat?(n.work?"type":"desk"):n.way&&!n.wait?"walk":"idle",f||0,false,Math.random())}
function loadNpc(n){const look=S.looks[n.p.id]||n.p.look;return People.make(look).then(a=>{if(n.a){scene.remove(n.a.root);n.a.dispose()}n.a=a;n.lk=look;scene.add(a.root);pose(n)}).catch(()=>{})}
const WAY=[[16.5,.9],[16.5,-.9],[-17.5,-.9],[-17.5,.9]];let wi=0;
function people(dt,t){let fr=0;for(const n of npcs){if(!n.a)continue;const dx=me.x-n.x,dz_=me.z-n.z,d=Math.hypot(dx,dz_),far=Math.hypot(cam.position.x-n.x,cam.position.z-n.z);n.a.root.visible=far<27;n.d=d;
  if(n.way&&!n.meet){if(d<1.7||n.talk){if(!n.wait){n.wait=1;n.a.play("idle",.3)}n.wait=1;n.ry=angTo(n.ry,Math.atan2(dx,dz_),1-Math.exp(-5*dt))}else{if(n.wait){n.wait-=dt;if(n.wait<=0){n.wait=0;n.a.play("walk",.3)}}else{const w=WAY[wi],ax=w[0]-n.x,az=w[1]-n.z,l=Math.hypot(ax,az);if(l<.2)wi=(wi+1)%WAY.length;else{n.ry=angTo(n.ry,Math.atan2(ax,az),1-Math.exp(-5*dt));n.x+=Math.sin(n.ry)*1.38*dt;n.z+=Math.cos(n.ry)*1.38*dt}}}n.a.root.position.set(n.x,0,n.z);n.a.root.rotation.y=n.ry}
  else if(n.seat&&!n.meet){const g=n.talk?Math.atan2(dx,dz_):n.r0;n.ry=angTo(n.ry,g,1-Math.exp(-5*dt));n.a.root.rotation.y=n.ry;n.ch.rotation.y=n.ry+Math.PI;if(n.turned&&!n.talk&&!n.until){n.turned=false;n.a.play(n.work?"type":"desk",.6)}}
  else if(!n.seat&&!n.meet&&d<2.6){n.ry=angTo(n.ry,Math.atan2(dx,dz_),1-Math.exp(-3*dt));n.a.root.rotation.y=n.ry}
  if(!n.a.root.visible){n.tag.visible=false;continue}
  n.acc=(n.acc||0)+dt;if(far>9&&(fr++ +tick)%3)continue;const h=n.acc;n.acc=0;n.a.mixer.update(h);
  const b=n.a.bones;if(n.a.cur==="type"&&far<9){for(const s of ["L","R"])for(let k=1;k<5;k++){const o=b["Bip01_"+s+"_Finger"+k];if(o)o.rotateZ(Math.max(0,Math.sin(t*(7+k*1.7)+k*2+n.hx+(s==="L"?1:0)))*.28)}}
  if(n.until&&t>n.until){n.until=0;n.a.play(n.meet||n.turned?"sit":n.seat?(n.work?"type":"desk"):"idle",.4)}
  /* look at the player */
  let w=0,tx=me.x,tz=me.z;if(meeting&&meeting.who&&meeting.who!==n){tx=meeting.who.x;tz=meeting.who.z}const ex=tx-n.x,ez=tz-n.z;if(n.meet||n.talk||Math.hypot(ex,ez)<2.1){let r=Math.atan2(ex,ez)-n.ry;while(r>Math.PI)r-=2*Math.PI;while(r<-Math.PI)r+=2*Math.PI;if(Math.abs(r)<2.2)w=clamp(r,-1.15,1.15)}
  n.look=lerp(n.look,w,1-Math.exp(-5*h));if(n.hit){const a=t-n.hit;if(a>1.6)n.hit=0;else{const k=Math.exp(-3.2*a)*Math.cos(a*9),y=new T.Quaternion();[["Bip01_Spine1",.22],["Bip01_Neck",.4],["Bip01_Head",.55]].forEach(([q,u])=>{const o=b[q];if(!o)return;o.parent.getWorldQuaternion(q1);q2.copy(q1).multiply(o.quaternion);y.setFromEuler(new T.Euler(0,k*u*1.5,0));q2.premultiply(y);y.setFromAxisAngle(new T.Vector3(Math.sin(n.ry),0,Math.cos(n.ry)),-k*u*.8);q2.premultiply(y);o.quaternion.copy(q1.invert().multiply(q2));o.updateMatrixWorld(true)})}}if(Math.abs(n.look)>.01&&b.Bip01_Head){[["Bip01_Neck",.4],["Bip01_Head",.6]].forEach(([k,u])=>{const o=b[k];if(!o)return;o.parent.getWorldQuaternion(q1);q2.copy(q1).multiply(o.quaternion);const y=new T.Quaternion().setFromAxisAngle(UP,n.look*u);q2.premultiply(y);o.quaternion.copy(q1.invert().multiply(q2));o.updateMatrixWorld(true)})}
  n.tag.visible=mode!=="start"&&far<8&&!(n.seat&&!n.meet)&&!n.talk&&(!meeting||meeting.who===n);if(n.tag.visible){n.tag.position.set(n.x,(n.meet||n.seat)?1.62:2.02,n.z);n.tag.material.opacity=clamp((8-far)/1.5,0,1)}
}}
/* ---------- your body: hands in first person, full body in third ---------- */
let body=null,hands=null,brd;
function makeBoard(){brd=new T.Group();const w=new T.Color("#6A48F5").convertSRGBToLinear(),m=new T.MeshStandardMaterial({color:w,roughness:.5}),k=new T.MeshStandardMaterial({color:new T.Color("#F4F2FF").convertSRGBToLinear(),roughness:.5}),s=new T.MeshStandardMaterial({color:0x8890aa,metalness:.8,roughness:.3});
  const sh=new T.Shape();sh.absarc(0,.3,.105,0,Math.PI);sh.absarc(0,-.3,.105,Math.PI,2*Math.PI);const g=new T.ExtrudeGeometry(sh,{depth:.014,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,curveSegments:14});g.rotateX(Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=Math.abs(p.getZ(i));if(z>.26)p.setY(i,p.getY(i)+(z-.26)*(z-.26)*2.6)}g.computeVertexNormals();const d=new T.Mesh(g,m);d.position.y=.095;d.castShadow=true;brd.add(d);
  [-.21,.21].forEach(z=>{const a=new T.Mesh(new T.CylinderGeometry(.008,.008,.19,8),s);a.rotation.z=Math.PI/2;a.position.set(0,.036,z);brd.add(a);[-.085,.085].forEach(x=>{const q=new T.Mesh(new T.CylinderGeometry(.03,.03,.034,18),k);q.rotation.z=Math.PI/2;q.position.set(x,.034,z);brd.add(q)})});brd.visible=false;scene.add(brd)}
const items={};let HY=.15,HZ=-.05;
function makeMe(){return Promise.all([People.make(S.me),People.make(S.me)]).then(([a,h])=>{
  if(body){scene.remove(body.root);body.dispose()}if(hands){hud.remove(hands.g);hands.dispose()}
  body=a;scene.add(a.root);a.play("idle");a.root.visible=false;
  hands=h;const g=new T.Group();g.add(h.root);h.g=g;h.root.rotation.y=Math.PI;h.play("type");h.mixer.update(.01);h.root.updateMatrixWorld(true);
  R.localClippingEnabled=true;const pl=new T.Plane(new T.Vector3(0,0,-1),-.23);
  h.root.traverse(o=>{if(o.isMesh){o.visible=o.userData.part==="body";o.material.clippingPlanes=[pl];o.material.side=T.DoubleSide}});
  h.mixer.stopAllAction&&(h.mixer.timeScale=0);[["R",1],["L",-1]].forEach(([k,s])=>{const o=h.bones["Bip01_"+k+"_UpperArm"],w=new T.Quaternion(),y=new T.Quaternion().setFromAxisAngle(UP,-s*.36);o.parent.getWorldQuaternion(w);const q=w.clone().multiply(o.quaternion).premultiply(y);o.quaternion.copy(w.invert().multiply(q))});
  h.hq=['R','L'].map(k=>h.bones['Bip01_'+k+'_Hand'].quaternion.clone());h.root.updateMatrixWorld(true);const p=new T.Vector3();h.bones.Bip01_Head.getWorldPosition(p);h.root.position.set(-p.x,-p.y,-p.z);hud.add(g);
  hudItem()})}
function hudItem(){ if(!hands)return;if(!items.g){items.g=new T.Group();const m=(c,r)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r||.6});
    const cup=new T.Group(),c1=new T.Mesh(new T.CylinderGeometry(.04,.032,.1,24),m("#FFFFFF",.4)),c2=new T.Mesh(new T.CylinderGeometry(.036,.036,.004,24),m("#4A2C18",.3)),c3=new T.Mesh(new T.CylinderGeometry(.0415,.037,.045,24),m("#6A48F5",.7));c2.position.y=.046;cup.add(c1,c2,c3);
    const bk=new T.Group();["#1F1B16","#F2A33A","#F7D9A0","#E2603B"].forEach((c,i)=>{const s=new T.Mesh(new T.BoxGeometry(.05,.15,.004),m(c));s.position.set((i-1.5)*.03,0,i*.005);s.rotation.z=-(i-1.5)*.24;bk.add(s)});
    const li=new T.Group(),pg=new T.Mesh(new T.PlaneGeometry(.15,.2),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.8,map:W.cv(300,400,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);W.txt(x,"Image licence",26,62,34,700,"#1B1E46");for(let i=0;i<7;i++){x.fillStyle="#CDD2EC";x.fillRect(26,96+i*27,i%3===2?150:240,9)}W.rr(x,150,316,124,52,10,"#0C9D73");W.txt(x,"Approved",212,350,24,700,"#fff","center")})}));li.add(pg);
    items.coffee=cup;items.orbit=bk;items.licence=li;[cup,bk,li].forEach(o=>items.g.add(o));hud.add(items.g)}
  for(const k of ["coffee","orbit","licence"])items[k].visible=false;const k=S.has.coffee?"coffee":S.has.orbit?"orbit":S.has.licence?"licence":null;if(k)items[k].visible=true;['R','L'].forEach((s,i)=>{const o=hands.bones['Bip01_'+s+'_Hand'];o.quaternion.copy(hands.hq[i]);if(i||!k)o.rotateX(i?1.15:-1.15)})}
function meUpdate(dt,t){const v=Math.hypot(me.vx,me.vz);brd.position.set(me.x,me.y,me.z);brd.rotation.y=me.face;
  if(body){body.root.visible=me.tp&&mode!=="start";if(body.root.visible){const mv=!me.board&&v>.4;body.play(mv?"walk":"idle",.2);body.speed(mv?clamp(v/1.4,.7,2.3):1);body.mixer.update(dt);body.root.position.set(me.x,me.y+(me.board?.1:0),me.z);body.root.rotation.y=me.face+(me.board?1.15:0);body.root.rotation.z=me.lean}}
  if(hands){const on=!me.tp&&mode==="play"&&!meeting&&!(swing>0);hands.g.visible=on;items.g.visible=on;const nw=hcam.aspect<.85;hands.bodyOff=nw;hands.root.visible=!nw;const b=me.gnd&&!me.board?Math.min(1,v/3):0,s=Math.sin(me.bob),c=Math.cos(me.bob*2);hands.g.position.set(s*.012*b,HY-c*.012*b-(me.gnd?0:.03)-(v>4&&!me.board?.02:0),HZ);hands.g.rotation.z=s*.012*b+me.lean;items.g.position.set((nw?.07:.2)+s*.012*b,-.2-c*.012*b,-.52);items.g.rotation.set(.1,-.35,0)}}
/* ---------- camera ---------- */
let look=null;
function camera(dt,t,raw){
  if(mode==="start"){const a=calm?0:t*.05;cam.position.set(-1.9+Math.sin(a)*1.6,1.72,-2.9+Math.cos(a*.8)*.4);cam.rotation.set(-.07,-.02+Math.sin(a*1.1)*.16,0);return}
  if(look){look.t-=clamp(raw,0,1);const dx=look.x-me.x,dz_=look.z-me.z,ty=Math.atan2(-dx,-dz_),d=Math.hypot(dx,dz_);me.yaw=angTo(me.yaw,ty,1-Math.exp(-6*dt));me.pit=lerp(me.pit,Math.atan2((look.y||1.2)-(me.y+1.6),d),1-Math.exp(-6*dt));if(look.t<=0)look=null}
  const eye=me.y+(me.board?1.7:1.62);me.eye=lerp(me.eye,eye,1-Math.exp(-(me.gnd?14:40)*dt));const v=Math.hypot(me.vx,me.vz),b=me.gnd&&!me.board&&!calm?Math.min(1,v/3.2):0;
  cam.rotation.set(me.pit,me.yaw,calm?0:me.lean*.5);
  if(!me.tp)cam.position.set(me.x+Math.cos(me.yaw)*Math.sin(me.bob)*.014*b,me.eye+Math.abs(Math.cos(me.bob))*.03*b-.015*b,me.z-Math.sin(me.yaw)*Math.sin(me.bob)*.014*b);
  else{const cp=Math.cos(me.pit),fx=-Math.sin(me.yaw)*cp,fz=-Math.cos(me.yaw)*cp,fy=Math.sin(me.pit),rx=Math.cos(me.yaw),rz=-Math.sin(me.yaw),ox=me.x+rx*.38,oz=me.z+rz*.38,oy=me.eye+.02;let L=2.5;
    for(let q=.2;q<=2.5;q+=.1){const x=ox-fx*q,y=oy-fy*q,z=oz-fz*q;if(y>3||y<.2||W.cols.some(c=>!c.off&&y>c.y0&&y<c.y1&&x>c.x0-.16&&x<c.x1+.16&&z>c.z0-.16&&z<c.z1+.16)){L=q-.15;break}}
    me.cl=lerp(me.cl==null?L:me.cl,L,L<(me.cl||9)?1:1-Math.exp(-5*dt));const q=Math.max(.12,me.cl);cam.position.set(ox-fx*q,oy-fy*q,oz-fz*q);if(body)body.root.visible=body.root.visible&&q>.55}
  const fv=(innerWidth<innerHeight?80:70)+(calm?0:clamp((v-3.4)*1.7,0,8));if(Math.abs(fv-cam.fov)>.05){cam.fov=lerp(cam.fov,fv,1-Math.exp(-5*dt));cam.updateProjectionMatrix()}
}
/* ---------- things you can use ---------- */
function things(){const l=[];const add=(p,label,fn,r)=>l.push({x:p[0],z:p[1],label,fn,r:r||2.2});
  if(meeting)return l;
  for(const n of npcs)if(n.a){const g=gift(n.p.id);{add([n.x,n.z],g?g[0]:"Talk to "+n.p.n.split(" ")[0],()=>{if(g)g[1]();talk(n)},2.3);l[l.length-1].n=n}}
  if(!S.has.orbit&&!S.done.orbit)add(LECT,"Pick up the Orbit colour book",()=>take("orbit","Orbit colour book"));
  if(!S.has.licence&&!S.done.licence)add(PRN,"Collect the image licence",()=>take("licence","Image licence"),2.4);
  add(RACK,S.st.api?"Endpoints are up":"Bring the endpoints up",()=>S.st.api?toast("All four endpoints are answering.",1):simon());
  add(COF,S.has.coffee?"Coffee already made":"Make a coffee",()=>S.has.coffee?toast("You already have a fresh one.",1):pour());
  add(CON,"Call a meeting",startMeet);
  for(const e of W.exhibits)add([e.x,e.z],"See "+e.t.n,()=>tool(e),2.5);
  if(!lap)add(PAD,"Start the skateboard lap",startLap,1.5);
  return l}
function gift(id){if(id==="imran"&&S.has.orbit)return["Give Imran the Orbit colours",()=>{delete S.has.orbit;done("orbit");hudItem()}];if(id==="nabil"&&S.has.licence)return["Give Nabil the licence",()=>{delete S.has.licence;done("licence");hudItem()}];if(id==="zayan"&&S.st.api&&!S.done.api)return["Tell Zayan the endpoints are up",()=>done("api")];
  if(S.has.coffee&&!S.done.coffee&&(id==="sami"&&!S.st.cCup||id==="rafi"&&S.st.cCup))return["Give "+P[id].n+" the coffee",()=>{delete S.has.coffee;if(id==="sami"){S.st.cCup=1;snd.get();toast("Sami has a coffee. One more for Rafi.")}else done("coffee");hudItem();save();ui()}];return null}
function take(k,n){S.has[k]=1;S.cur=k;snd.get();toast("Picked up: "+n);hudItem();save();ui()}
function aimAt(){aim=null;if(mode!=="play")return;let b=.52;const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);for(const a of things()){const dx=a.x-me.x,dz_=a.z-me.z,d=Math.hypot(dx,dz_);if(d>a.r||me.y>1.2)continue;const q=d<.35||a.r<2?.8:(dx*fx+dz_*fz)/d,s=q-d*.07;if(q>.52&&s>b-.16){b=s+.16;aim=a}}
  const p=$("#prompt");p.hidden=!aim;$("#also").hidden=!(aim&&aim.n);$("#cross").classList.toggle("on",!!aim);if(aim&&p.lastElementChild.textContent!==aim.label)p.lastElementChild.textContent=aim.label}
function use(){if(!$("#over").hidden)return;if(!$("#sheet").hidden){closeSheet(true);return}if(meeting)return;if(aim){const a=aim;snd.tap();a.fn()}}
/* ---------- panels ---------- */
function unlock(){for(const k in keys)keys[k]=0;if(document.pointerLockElement)document.exitPointerLock()}
function relock(){if(touch||noLock||mode!=="play")return;try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
let talking=null;
function closeSheet(r){const s=$("#sheet");if(s.hidden)return;document.body.classList.remove("so");s.hidden=true;s.textContent="";if(talking){talking.talk=false;talking=null}canvas.focus({preventScroll:true});if(r)relock()}
function closeOver(r){const o=$("#over");if(o.hidden)return;o.hidden=true;o.textContent="";if(o._off){o._off();o._off=null}if(mode==="modal")mode=Dash.isOpen()?"dash":meeting?"meet":"play";canvas.focus({preventScroll:true});if(r!==false)relock()}
function closeAll(){closeOver();closeSheet(true)}
function xBtn(fn){const b=el("button","x","×");b.type="button";b.setAttribute("aria-label","Close");b.onclick=fn;return b}
function over(title,sub,small){unlock();closeSheet();const o=$("#over");if(o._off){o._off();o._off=null}o.textContent="";const b=el("div","box"+(small?" s":"")),h=el("header"),w=el("div"),t=el("h2","",title);t.id="ovT";o.setAttribute("aria-labelledby","ovT");w.append(t);if(sub)w.append(el("p","",sub));h.append(w,xBtn(()=>closeOver()));b.append(h);o.append(b);o.hidden=false;mode="modal";h.lastChild.focus();return b}
$("#over").addEventListener("pointerdown",e=>{if(e.target.id==="over")closeOver()});
const faceOf=id=>"faces/"+(S.looks[id]||P[id].look||"")+".webp";
function status(p){if(p.out)return "Out today.";const k=p.k.find(a=>!a[3])||p.k[0];if(!k)return "No plan logged yet today.";return "Working on "+k[0]+" for "+D.projects[k[1]].n+"."}
function talk(n){const p=n.p;if(talking)talking.talk=false;talking=n;n.talk=true;n.turned=!!n.seat;look={x:n.x,z:n.z,y:n.seat?1.12:1.5,t:.6};const w=n.a.play(n.seat?"hi":"wave",.25,true);n.until=lastT+w-.35;if(!S.met[p.id]){S.met[p.id]=1;snd.get();toast(p.n+" checked in, "+(15-left().length)+" of 15");if(!left().length)done("checkin");save();ui()}card(p,n)}
function card(p,n){unlock();UI.card(p,n)}
function tool(e){if(!S.seen[e.i]){S.seen[e.i]=1;snd.get();if(Object.keys(S.seen).length>=5&&!S.done.tools)done("tools");save();ui()}look={x:e.x,z:e.z,y:1.65,t:.6};unlock();const s=$("#sheet"),p=P[e.t.by];s.textContent="";const h=el("div","sh"),w=el("div"),t=el("h2","",e.t.n);t.id="shT";w.append(t,el("p","","Built by "+p.n));h.append(w,xBtn(()=>closeSheet(true)));const b=el("div","sb"),c=el("canvas","art");c.width=640;c.height=440;c.style.aspectRatio="640/440";c.getContext("2d").drawImage(e.s.material.map.image,0,0);b.append(c,el("p","note",e.t.d));if(e.i===2){const g=el("button","btn p",S.done.contrast?"Play the palette check again":"Play the palette check");g.type="button";g.onclick=contrast;b.append(g)}s.append(h,b);s.hidden=false;document.body.classList.add("so");h.lastChild.focus({preventScroll:true})}
/* contrast mini-game: real WCAG ratios */
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]},ratio=(a,b)=>{const p=lum(a),q=lum(b);return(Math.max(p,q)+.05)/(Math.min(p,q)+.05)};
function contrast(){const pool=["#6D5EF5","#13A89E","#E5487F","#F2A33A","#3B82F6","#8B5CF6","#FF7A1A","#10B981","#EC4899","#FFFFFF","#15122B","#F5F3FF","#FFF6E6","#0D4F4B","#24163F"],good=[],bad=[];pool.forEach(a=>pool.forEach(b=>{if(a===b)return;const r=ratio(a,b);if(r>=4.6&&r<9)good.push([a,b,r]);if(r>1.7&&r<4.2)bad.push([a,b,r])}));const pick=l=>l[Math.floor(Math.random()*l.length)];let n=0,ok=0;const b=over("Palette check","Which pair passes AA for body text? It needs 4.5:1 or more.",true),h=el("p","note"),g=el("div","pair");b.append(h,g);
  const round=()=>{if(n===4){g.remove();h.textContent=ok+" of 4 right."+(ok>=3?"":" You need three to finish the quest.");const x=el("button","btn p",ok>=3?"Done":"Try again");x.type="button";x.onclick=()=>ok>=3?closeOver():contrast();b.append(x);x.focus();if(ok>=3)done("contrast");return}
    h.textContent="Round "+(n+1)+" of 4";g.textContent="";const l=[pick(good),pick(bad),pick(bad)].sort(()=>Math.random()-.5);l.forEach(a=>{const x=el("button","","Aa");x.type="button";x.style.background=a[1];x.style.color=a[0];x.setAttribute("aria-label","Text "+a[0]+" on "+a[1]);const s=el("small","","Read me");x.append(s);x.onclick=()=>{const p=a[2]>=4.5;ok+=p;p?snd.get():snd.bad();[...g.children].forEach((c,i)=>{c.disabled=true;c.className=l[i][2]>=4.5?"y":c===x?"n":"";c.lastChild.textContent=l[i][2].toFixed(1)+":1"});n++;setTimeout(()=>{if(g.isConnected)round()},1300)};g.append(x)})};round()}
/* endpoint mini-game */
function simon(){const b=over("Bring the endpoints up","Watch the order, then press the endpoints in the same order.",true),h=el("p","note","Watch"),g=el("div","simon");b.append(h,g);const N=["Projects","Pricing","Team","Contact"],C=["#6A48F5","#0F9384","#D63F79","#B76A10"],B=N.map((n,i)=>{const x=el("button","",n);x.type="button";x.style.setProperty("--c",C[i]);g.append(x);return x});let seq=[],k=0,live=false,dead=false;$("#over")._off=()=>{dead=true};const lit=(i,ms)=>{B[i].classList.add("lit");tone([392,494,587,698][i],0,.3,.09,"triangle");setTimeout(()=>B[i].classList.remove("lit"),ms)};
  const show=()=>{live=false;h.textContent="Watch, "+seq.length+" of 4";seq.forEach((s,i)=>setTimeout(()=>{if(!dead)lit(s,380)},600+i*560));setTimeout(()=>{live=true;k=0;h.textContent="Your turn"},620+seq.length*560)},next=()=>{let r;do r=Math.floor(Math.random()*4);while(r===seq[seq.length-1]);seq.push(r);show()};seq=[Math.floor(Math.random()*4)];next();
  B.forEach((x,i)=>x.onclick=()=>{if(!live)return;lit(i,200);if(seq[k]!==i){live=false;snd.bad();h.textContent="Not that one. Watch again.";setTimeout(()=>{if(!dead)show()},900);return}k++;if(k===seq.length){live=false;if(seq.length>=4){S.st.api=1;S.cur="api";leds();save();ui();h.textContent="All four endpoints are answering. Let Zayan know.";snd.win();const d=el("button","btn p","Done");d.type="button";d.onclick=()=>closeOver();b.append(d);d.focus()}else setTimeout(()=>{if(!dead)next()},500)}})}
function leds(){W.leds.forEach((m,i)=>m.material.color.set(S.st.api?(i%7?0x3dffb0:0x9fd0ff):0xff5566))}
/* coffee mini-game */
function pour(){const b=over("Make a coffee","Stop the pour inside the green band.",true),h=el("p","note","Press the button to start."),m=el("div","pour"),f=el("i"),x=el("button","btn p","Start the pour");x.type="button";m.append(f,el("s"));b.append(h,m,x);x.focus();let v=0,on=false,raf=0,l=0;$("#over")._off=()=>cancelAnimationFrame(raf);const run=t=>{const d=Math.min(.05,(t-l)/1000||0);l=t;v=Math.min(1,v+d*(.3+v*.42));f.style.width=v*100+"%";if(v>=1){on=false;x.textContent="Try again";h.textContent="Overflowed. Try again.";snd.bad();return}raf=requestAnimationFrame(run)};
  x.onclick=()=>{if(x.dataset.d){closeOver();return}if(!on){v=0;on=true;l=performance.now();x.textContent="Stop";h.textContent="Pouring";nz(1200,1.6,.05);raf=requestAnimationFrame(run)}else{on=false;cancelAnimationFrame(raf);if(v>=.74&&v<=.9){S.has.coffee=1;if(!S.done.coffee)S.cur="coffee";snd.get();h.textContent="A good cup."+(S.done.coffee?"":" It is for "+(S.st.cCup?"Rafi.":"Sami."));x.textContent="Take it";x.dataset.d=1;hudItem();save();ui()}else{h.textContent=v<.74?"A bit short. Try again.":"Too full. Try again.";x.textContent="Try again";snd.bad()}}}}
/* ---------- meetings ---------- */
let meeting=null;const fade=f=>{$("#fade").classList.add("on");setTimeout(()=>{f();setTimeout(()=>$("#fade").classList.remove("on"),120)},calm?30:480)};
function startMeet(){unlock();closeSheet();UI.meet()}
function gather(ids,cb){if(meeting)return;Dash.close();if(lap)endLap();unlock();closeSheet();closeOver(false);meeting={i:0,l:[],who:null};fade(()=>{const l=ids.map(id=>npcs.find(n=>n.p.id===id)).filter(n=>n&&n.a);const o=[2,9,4,11,0,7,6,13,8,1,10,3,12,5,14,15];l.forEach((n,i)=>{const s=W.seats[l.length>8?i:o[i]]||W.seats[i];n.x=s[0];n.z=s[1];n.ry=s[2];n.meet=true;n.talk=false;n.turned=false;n.until=0;pose(n)});meeting.l=l;me.x=5;me.z=3.25;me.y=0;me.vx=me.vz=0;me.board=false;brd.visible=false;me.yaw=Math.PI;me.pit=-.12;document.body.classList.add("mt");mode="meet";ui();cb&&cb()})}
function speak(id){const n=meeting&&meeting.l.find(n=>n.p.id===id);if(!n)return;if(meeting.prev&&meeting.prev!==n&&meeting.prev.a)meeting.prev.a.play("sit",.4);meeting.prev=meeting.who=n;meeting.i=meeting.l.indexOf(n);n.a.play("think",.4);look={x:n.x,z:n.z,y:innerWidth<760?-.35:1.15,t:.9};snd.tap()}
function endMeet(full){if(!meeting)return;document.body.classList.remove("mt");mode="play";fade(()=>{npcs.forEach(n=>{if(!n.a||!n.meet)return;[n.x,n.z,n.ry]=n.home;n.seat=n.home[3];n.meet=false;n.wait=0;pose(n)});meeting=null;if(full&&!S.done.sync)done("sync");ui()})}
/* a working agent sits down and types; the walker comes back to the desk */
function setWork(id,on){const n=npcs.find(n=>n.p.id===id);if(!n)return;on=!!on;const go=on&&n.way;if(n.work===on&&!go)return;n.work=on;if(go){const f=()=>{n.way=0;n.wait=0;n.talk=false;n.home=n.desk;[n.x,n.z,n.ry]=n.desk;n.seat=true;if(!n.meet)pose(n)};if(meeting||n.meet){n.way=0;n.home=n.desk}else if(Math.hypot(me.x-n.x,me.z-n.z)<9&&mode!=="start")fade(f);else f()}else if(n.a&&n.seat&&!n.meet&&!n.turned&&!n.until)n.a.play(on?"type":"desk",.5)}
/* ---------- the wake-up slap: a foam hand, cartoon rules ---------- */
let foam=null,swing=0,shake=0;const stars=[];
function makeFoam(){foam=new T.Group();const m=new T.MeshStandardMaterial({color:new T.Color("#FFB547").convertSRGBToLinear(),roughness:.95}),ic=new T.MeshStandardMaterial({color:new T.Color("#6A48F5").convertSRGBToLinear(),roughness:.95});const cap=(x,y,w,h,r)=>{const g=new T.Group(),a=new T.Mesh(new T.CylinderGeometry(w,w,h,18),m),b=new T.Mesh(new T.SphereGeometry(w,18,12),m);b.position.y=h/2;g.add(a,b);g.position.set(x,y,0);g.rotation.z=r||0;foam.add(g)};
  const p=new T.Mesh(new T.SphereGeometry(.13,28,20),m);p.scale.set(1,1.05,.5);foam.add(p);[-.085,-.029,.029,.085].forEach((x,i)=>cap(x*1.05,.17,.033,.14+[0,.03,.035,.01][i],-x*1.3));cap(-.145,.02,.036,.11,.95);const cuff=new T.Mesh(new T.CylinderGeometry(.09,.1,.11,24),ic);cuff.position.y=-.16;cuff.scale.z=.7;foam.add(cuff);foam.visible=false;hud.add(foam);
  const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.028:.065,a=i*Math.PI/5+Math.PI/2;s[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r)}const g=new T.ExtrudeGeometry(s,{depth:.014,bevelEnabled:false}),sm=new T.MeshBasicMaterial({color:new T.Color("#FFD34D").convertSRGBToLinear(),toneMapped:false});for(let i=0;i<5;i++){const o=new T.Mesh(g,sm);o.visible=false;scene.add(o);stars.push(o)}}
function slap(n){if(swing||!n||!n.a||mode==="modal")return;if(me.tp)act("view");if(document.pointerLockElement==null)unlock();look={x:n.x,z:n.z,y:n.seat||n.meet?1.15:1.5,t:.4};if(!n.meet&&!n.talk){n.talk=true;n.turned=!!n.seat;if(n.turned)n.a.play("sit",.25);}swing=-.75;swingAt=n}
let swingAt=null;
function slapUp(dt,t){if(swing<0){swing+=dt;if(swing>=0)swing=.001}else if(swing){const o=swing;swing+=dt;const w=.34,k=clamp((swing-w)/.2,0,1),e=k*k*(3-2*k);foam.visible=true;foam.position.set(.42-e*.72,-.12+Math.sin(e*Math.PI)*.16,-.62);foam.rotation.set(-.15,-.9+e*1.9,.45-e*1.1);if(swing<w)foam.position.x+=(1-swing/w)*.4;const hit=w+.1;if(o<hit&&swing>=hit){const n=swingAt;n.hit=t;setTimeout(()=>UI.slapped(n.p.id),260);setTimeout(()=>{if(talking!==n)n.talk=false},2300);shake=calm?0:.22;nz(1900,.13,.5,"highpass");nz(500,.1,.4);tone(170,0,.16,.2,"triangle");[520,660,590,740].forEach((f,i)=>tone(f,.16+i*.09,.12,.04,"triangle"))}if(swing>.85){swing=0;foam.visible=false}}
  shake=Math.max(0,shake-dt);const n=swingAt,a=n&&n.hit?t-n.hit:9;stars.forEach((s,i)=>{s.visible=a<2.4;if(s.visible){const r=t*4+i*1.256;s.position.set(n.x+Math.cos(r)*.26,(n.seat||n.meet?1.47:1.9)+Math.sin(t*6+i)*.03,n.z+Math.sin(r)*.26);s.rotation.y=-r;s.scale.setScalar(clamp((2.4-a)*2,0,1))}})}
/* ---------- skateboard lap ---------- */
let lap=null;const gates=[];
function startLap(){lap={i:0,t:-3};me.x=PAD[0];me.z=PAD[1];me.vx=me.vz=0;me.yaw=-1.74;me.pit=-.05;if(!me.board)board(true);if(!S.done.lap)S.cur="lap";$("#timer").hidden=false;ui()}
function endLap(){lap=null;$("#timer").hidden=true;ui()}
function lapUp(dt){gates.forEach((g,i)=>{g.visible=!!lap&&(i===lap.i||i===lap.i+1);g.material.opacity=lap&&i===lap.i?.95:.3});if(!lap)return;const o=lap.t;lap.t+=dt;if(lap.t<0){$("#timer").textContent=Math.ceil(-lap.t);if(Math.ceil(-o)!==Math.ceil(-lap.t))tone(440,0,.12,.08);me.vx=me.vz=0;return}if(o<0)tone(880,0,.3,.09);$("#timer").textContent=lap.t.toFixed(1)+" s";
  const g=GATES[lap.i];if(Math.hypot(me.x-g[0],me.z-g[1])<1.15){lap.i++;snd.get();if(lap.i>=GATES.length){const t=lap.t,b=S.best;if(b==null||t<b)S.best=t;endLap();toast("Lap: "+t.toFixed(1)+" s"+(b==null||t<b?", your best yet":", best "+b.toFixed(1)+" s"));done("lap");save()}ui()}}
/* ---------- beads ---------- */
const beads=[];
function makeExtras(){const g=new T.SphereGeometry(.085,28,20),m=new T.MeshStandardMaterial({color:new T.Color("#7C5CFF").convertSRGBToLinear(),roughness:.16,metalness:.1,emissive:new T.Color("#4B24E8").convertSRGBToLinear(),emissiveIntensity:.7}),r=new T.TorusGeometry(.15,.008,8,40),rm=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
  BEADS.forEach((b,i)=>{const o=new T.Group(),t=new T.Mesh(r,rm);o.add(new T.Mesh(g,m),t);o.position.set(...b);o.visible=!S.beads[i];scene.add(o);beads.push(o)});
  GATES.forEach(a=>{const o=new T.Mesh(new T.TorusGeometry(.86,.05,12,56),new T.MeshBasicMaterial({color:new T.Color("#6A48F5").convertSRGBToLinear(),transparent:true,toneMapped:false}));o.position.set(a[0],1.0,a[1]);if(a[2])o.rotation.y=Math.PI/2;o.visible=false;scene.add(o);gates.push(o)});
  const bk=new T.Group();["#1F1B16","#F2A33A","#F7D9A0","#E2603B"].forEach((c,i)=>{const s=new T.Mesh(new T.BoxGeometry(.07,.004,.22),new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.6}));s.position.set((i-1.5)*.05,i*.006,0);s.rotation.y=(i-1.5)*-.22;bk.add(s)});bk.position.set(31,1.225,2.8);scene.add(bk);me.bk=bk;
  const pp=new T.Mesh(new T.BoxGeometry(.21,.004,.29),new T.MeshStandardMaterial({color:0xffffff,emissive:0x443399,emissiveIntensity:.25}));pp.position.set(-26.95,1.185,-1.3);scene.add(pp);me.pp=pp}
function extras(t){beads.forEach((b,i)=>{b.visible=!!S.track&&!meeting&&!S.beads[i];if(!b.visible)return;b.position.y=BEADS[i][1]+(calm?0:Math.sin(t*2+i)*.04);b.children[1].rotation.set(t*.9+i,t*.6,0);const y=me.y+.95;if(mode==="play"&&Math.hypot(me.x-BEADS[i][0],me.z-BEADS[i][2])<.75&&Math.abs(y-BEADS[i][1])<.98){b.visible=false;S.beads[i]=1;snd.get();const n=Object.keys(S.beads).length;toast("Bead "+n+" of 12");if(n===12)done("beads");save();ui()}});me.bk.visible=!S.has.orbit&&!S.done.orbit;me.pp.visible=!S.has.licence&&!S.done.licence}
function doorsUp(dt){for(const d of W.doors){let o=Math.hypot(me.x-d.x,me.z-d.z)<2.3;if(!o)for(const n of npcs)if(!n.seat&&Math.hypot(n.x-d.x,n.z-d.z)<.9)o=true;if(o&&d.o<.02&&Math.hypot(me.x-d.x,me.z-d.z)<6&&mode==="play")snd.door();d.o=clamp(d.o+(o?dt:-dt)*3,0,1);const e=d.o*d.o*(3-2*d.o);d.L.position.x=-.525-e*.98;d.R.position.x=.525+e*.98;d.L.position.z=d.R.position.z=(d.z<0?1:-1)*-.075;d.c.off=d.o>.45}}
/* ---------- map ---------- */
const DOOR={graphics:[-14.5,-2.2],product:[0,-2.2],rnd:[14.5,-2.2],ui:[-16.75,2.2],dev:[-10.25,2.2],theme:[-3.75,2.2],sync:[5,2.2],cafe:[15.25,2.2]};
const roomAt=(x,z)=>D.rooms.find(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1);
function route(p){const a=roomAt(me.x,me.z),b=roomAt(p[0],p[1]);if(a!==b){if(a&&DOOR[a.id])return[...DOOR[a.id],1.5];if(b&&DOOR[b.id])return[...DOOR[b.id],1.5]}return p}
const mini=$("#mini"),mx=mini.getContext("2d");
function minimap(tp){const w=320,h=200,s=9.4;mx.clearRect(0,0,w,h);mx.save();mx.translate(w/2-me.x*s,h/2-me.z*s);mx.lineWidth=2;const r_=roomAt(me.x,me.z);mx.fillStyle="#343A7A";mx.fillRect(-20*s,-2.2*s,40*s,4.4*s);D.rooms.forEach(r=>{mx.fillStyle=r===r_?"#4B52B0":"#2A2F66";mx.strokeStyle="#7F88D8";mx.fillRect(r.x0*s,r.z0*s,(r.x1-r.x0)*s,(r.z1-r.z0)*s);mx.strokeRect(r.x0*s,r.z0*s,(r.x1-r.x0)*s,(r.z1-r.z0)*s)});mx.fillStyle="#C9CFF7";for(const k in W.desks){const d=W.desks[k];mx.globalAlpha=.35;mx.fillRect((d.x-.85)*s,(d.z-.4)*s,1.7*s,.8*s)}mx.globalAlpha=1;npcs.forEach(n=>{mx.beginPath();mx.arc(n.x*s,n.z*s,5.5,0,7);mx.fillStyle=D.teams[n.p.team].c;mx.fill();mx.strokeStyle="#fff";mx.lineWidth=S.met[n.p.id]?0.01:2;mx.stroke()});mx.restore();
  if(tp){let x=(tp[0]-me.x)*s,y=(tp[1]-me.z)*s;const k=Math.min(1,146/Math.abs(x||1),86/Math.abs(y||1));x*=k;y*=k;mx.save();mx.translate(w/2+x,h/2+y);mx.rotate(.785);mx.fillStyle="#A48CFF";mx.strokeStyle="#fff";mx.lineWidth=3;mx.fillRect(-7,-7,14,14);mx.strokeRect(-7,-7,14,14);mx.restore()}
  mx.save();mx.translate(w/2,h/2);mx.rotate(-me.yaw);mx.beginPath();mx.moveTo(0,-13);mx.lineTo(9,10);mx.lineTo(0,5);mx.lineTo(-9,10);mx.closePath();mx.fillStyle="#fff";mx.fill();mx.restore()}
function openMap(){const b=over("Floor map","Pick a room to go straight there."),NS="http://www.w3.org/2000/svg",s=document.createElementNS(NS,"svg"),mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};s.id="plan";s.setAttribute("viewBox","-31 -13 66 25");mk("rect",{x:-20,y:-2.2,width:40,height:4.4},s);const jump_=r=>{closeOver();travel(r)};
  D.rooms.forEach(r=>{const g=mk("g",{class:"r"},s);mk("rect",{x:r.x0,y:r.z0,width:r.x1-r.x0,height:r.z1-r.z0,rx:.25},g);const t=mk("text",{x:(r.x0+r.x1)/2,y:r.z0<-9?-3.2:r.z0>0?4:.3},g);t.textContent=r.n;g.onclick=()=>jump_(r)});
  npcs.forEach(n=>{const c=mk("circle",{cx:n.x,cy:n.z,r:.42,fill:D.teams[n.p.team].c,stroke:"#fff","stroke-width":S.met[n.p.id]?0:.14},s);mk("title",{},c).textContent=n.p.n});const y=mk("path",{d:"M0 -1L.7 .8L0 .4L-.7 .8Z",fill:"#fff",transform:"translate("+me.x+" "+me.z+") rotate("+(-me.yaw*57.3)+")"},s);y.style.pointerEvents="none";
  const g=el("div","go");D.rooms.forEach(r=>{const x=el("button","btn",r.n);x.type="button";x.onclick=()=>jump_(r);g.append(x)});b.append(s,g)}
function travel(r){if(meeting)return;if(lap)endLap();fade(()=>{me.x=r.go[0];me.z=r.go[1];me.yaw=r.go[2];me.pit=0;me.y=0;me.vx=me.vz=me.vy=0;me.gnd=true;push(me)})}
function openTasks(){const b=over("Quests",S.xp+" XP, "+D.ranks[lvl()]+(lvl()<6?". Next rank at "+(lvl()+1)*150+" XP.":". Top rank reached.")),u=el("ul","ql");Q.forEach(q=>{const l=el("li"),x=el("button",(S.done[q.id]?"done":"")+(cur()===q?" on":""));x.type="button";x.append(el("b","",q.n),el("em","",S.done[q.id]?"Done":cur()===q?"Tracking":"+"+q.xp+" XP"),el("small","",S.done[q.id]&&q.id==="lap"&&S.best?"Best lap "+S.best.toFixed(1)+" s":S.done[q.id]?q.why:q.why+" "+q.step()+"."));x.onclick=()=>{if(S.done[q.id])return;S.cur=q.id;S.track=true;save();ui();closeOver()};l.append(x);u.append(l)});b.append(u);
  const r=el("div","row"),v=el("button","btn","Camera: "+(me.tp?"third person":"first person")),s=el("button","btn",S.snd?"Sound on":"Sound off"),z=el("button","btn","Start the day over");[v,s,z].forEach(x=>x.type="button");v.onclick=()=>{act("view");v.textContent="Camera: "+(me.tp?"third person":"first person")};s.onclick=()=>{act("sound");s.textContent=S.snd?"Sound on":"Sound off"};const h=el("button","btn","Hide quests");h.type="button";h.onclick=()=>{S.track=false;save();ui();closeOver()};if(S.track)r.append(h);z.onclick=()=>{if(!z.dataset.a){z.dataset.a=1;z.textContent="Press again to clear all progress";return}const m=S.me,k=S.looks;S=Object.assign(fresh(),{me:m,looks:k});save();leds();hudItem();ui();closeOver();toast("A new day on the floor.",1)};r.append(v,s,z);b.append(r)}
function finale(){const b=over("Studio day complete","Every quest is done and you finished as "+D.ranks[lvl()]+".",true);b.append(el("p","note","Three blockers cleared, fifteen check-ins, one sync"+(S.best?" and a "+S.best.toFixed(1)+" second lap.":".")));const x=el("button","btn p","Keep exploring");x.type="button";x.onclick=()=>closeOver();b.append(x);if(npcs.length)npcs.forEach(n=>{if(n.a&&!n.seat){n.a.play("clap",.3);n.until=lastT+5}});snd.win()}
/* ---------- input ---------- */
function act(a){if(a==="dash"){if(mode==="play"&&!meeting)Dash.open();return}if(a==="jump")jump();else if(a==="board"){if(mode==="play"&&!meeting)board()}else if(a==="view"){me.tp=!me.tp;me.face=me.yaw+Math.PI;me.cl=null;snd.tap()}else if(a==="map"){if(mode==="play"&&!meeting)openMap()}else if(a==="work"){if(mode==="play"&&!meeting)UI.board()}else if(a==="meet"){if(mode==="play"&&!meeting)UI.meet()}else if(a==="screen"){if(aim&&aim.n)UI.screen(aim.n.p.id)}else if(a==="slap"){if(aim&&aim.n)slap(aim.n)}else if(a==="tasks"){if(mode==="play"&&!meeting)openTasks()}else if(a==="sound"){S.snd=!S.snd;if(AC&&AC.air)AC.air.gain.value=S.snd?.035:0;save();ui()}}
document.querySelectorAll("[data-a]").forEach(b=>{b.addEventListener("click",e=>{act(b.dataset.a);if(!touch)canvas.focus({preventScroll:true})})});
$("#quest").onclick=()=>act("tasks");$("#mapBtn").onclick=()=>act("map");$("#prompt").onclick=()=>use();canvas.tabIndex=0;
const typing=e=>e.target.closest&&e.target.closest("button,input,a,[tabindex]:not(canvas)");
addEventListener("keydown",e=>{if(mode==="start"||e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&c!=="Escape")return;if(c==="Escape"){if(!$("#over").hidden)closeOver(false);else if(!$("#sheet").hidden)closeSheet();else if(mode==="dash")Dash.esc();return}if(mode==="dash"){if(c==="KeyB")Dash.close();return}
  if(mode==="modal"){if(c==="KeyM"||c==="KeyQ"||c==="KeyT")closeOver();return}
  if((c==="Space"||c==="Enter")&&typing(e))return;if(/^(Arrow|Space)/.test(c)&&!$("#sheet").contains(e.target))e.preventDefault();if(e.repeat)return;keys[c]=1;
  if(c==="KeyE"||c==="Enter")use();if(c==="KeyR"&&aim&&aim.n&&!meeting)UI.screen(aim.n.p.id);if(c==="KeyX"&&aim&&aim.n)slap(aim.n);if(c==="KeyT")act("work");if(c==="KeyG")act("meet");if(c==="KeyB")act("dash");if(c==="Space")jump();if(c==="KeyF")act("board");if(c==="KeyV")act("view");if(c==="KeyM")act("map");if(c==="KeyQ")act("tasks");if(/Key[WASD]|Arrow/.test(c)&&!me.mv){me.mv=1;setTimeout(()=>$("#keys").classList.add("off"),14000)}});
addEventListener("keyup",e=>{keys[e.code]=0});addEventListener("blur",()=>{for(const k in keys)keys[k]=0});
document.addEventListener("pointerlockchange",()=>{locked=document.pointerLockElement===canvas;if(locked&&(mode!=="play"||!$("#sheet").hidden))document.exitPointerLock()});
document.addEventListener("pointerlockerror",()=>{if(!noLock){noLock=true;toast("Drag to look around",1)}});
const turn=(x,y,s)=>{look=null;me.yaw-=x*s;me.pit=clamp(me.pit-y*s,-1.35,1.35)};
document.addEventListener("mousemove",e=>{if(locked&&mode==="play")turn(clamp(e.movementX,-160,160),clamp(e.movementY,-160,160),.0022)});
let dr=null;
canvas.addEventListener("pointerdown",e=>{if(mode!=="play"&&mode!=="meet")return;canvas.focus({preventScroll:true});if(locked){if(e.button===0)use();return}dr={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener("pointermove",e=>{if(!dr||dr.id!==e.pointerId||locked)return;const x=e.clientX-dr.x,y=e.clientY-dr.y;dr.m+=Math.abs(x)+Math.abs(y);dr.x=e.clientX;dr.y=e.clientY;turn(x,y,e.pointerType==="mouse"?.0042:.0062)});
const up=e=>{if(!dr||dr.id!==e.pointerId)return;if(dr.m<6&&e.type==="pointerup"&&mode==="play"){if(e.pointerType==="mouse"){closeSheet();relock()}else if($("#sheet").hidden&&aim)use();else closeSheet()}dr=null};canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);
{const s=$("#stick"),k=s.firstElementChild;let id=null;const mv=e=>{const r=s.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/46,y=(e.clientY-r.top-r.height/2)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;k.style.transform="translate("+x*42+"px,"+y*42+"px)"};s.addEventListener("pointerdown",e=>{id=e.pointerId;try{s.setPointerCapture(id)}catch(_){}mv(e)});s.addEventListener("pointermove",e=>{if(e.pointerId===id)mv(e)});const en=()=>{id=null;joy.x=joy.y=0;k.style.transform=""};s.addEventListener("pointerup",en);s.addEventListener("pointercancel",en)}
/* ---------- loop ---------- */
let tick=0,slow=0,cnt=0,mk=$("#marker"),dirty=0;
function marker(tp){if(!tp||meeting||mode==="start"){mk.style.display="none";return}const p=route(tp),d=Math.hypot(p[0]-me.x,p[1]-me.z);if(d<1.7){mk.style.display="none";return}mk.style.display="";v1.set(p[0],(p[2]||1.5)+.45,p[1]).applyMatrix4(cam.matrixWorldInverse);const bh=v1.z>0;v1.applyMatrix4(cam.projectionMatrix);let x=v1.x,y=v1.y;if(bh){x=-x;y=-.7}const m=Math.max(Math.abs(x)/.88,Math.abs(y)/.72);if(m>1||bh){x/=m;y/=m}mk.style.transform="translate("+((x*.5+.5)*innerWidth).toFixed(1)+"px,"+((-y*.5+.5)*innerHeight).toFixed(1)+"px) translate(-50%,-50%)";mk.lastElementChild.textContent=Math.round(Math.hypot(tp[0]-me.x,tp[1]-me.z))+" m"}
function frame(ms,force){const t=ms/1000,raw=t-lastT;let dt=clamp(raw,0,.05);lastT=t;tick++;
  gamepad();if(mode==="play"){step(dt);lapUp(dt);if(!$("#sheet").hidden&&talking&&Math.hypot(me.x-talking.x,me.z-talking.z)>3.4)closeSheet();}
  slapUp(dt,t);meUpdate(dt,t);camera(dt,t,raw);if(shake>0)cam.rotation.z+=Math.sin(t*70)*shake*.06;cam.updateMatrixWorld();people(dt,t);extras(t);doorsUp(dt);if(tick%4===0)aimAt();
  const q=mode==="start"||!S.track?null:cur(),tp=q&&W?q.pos():null;if(mode!=="start"){marker(tp);if(tick%3===0)minimap(tp)}
  const fx=mode==="start"?cam.position.x:me.x,fz=mode==="start"?cam.position.z-3:me.z;sun.position.set(fx+3,14,fz+4);sun.target.position.set(fx,0,fz);
  R.clear();R.render(scene,cam);if(hands&&(hands.g.visible||swing>0)){R.clearDepth();R.render(hud,hcam)}
  if(mode==="play"&&raw<.4){cnt++;slow+=raw;if(cnt===70){const a=slow/cnt;cnt=slow=0;if(a>.03&&qual<3)setQual(qual+1)}}
}
function loop(ms){requestAnimationFrame(loop);if(document.hidden||Dash.isOpen()){lastT=ms/1000;return}frame(ms)}
/* ---------- start ---------- */
$("#how").textContent=touch?"Left thumb moves, right thumb looks. Tap a person or object to use it.":"W A S D to move, mouse to look. E talks to someone, R opens their screen, T opens the work board.";
D.looks.slice(0,6).forEach((k,i)=>{const b=el("button"),m=el("img");b.type="button";m.src="faces/"+k+".webp";m.alt="Character "+(i+1);b.append(m);b.setAttribute("aria-pressed",S.me===k);b.onclick=()=>{S.me=k;save();document.querySelectorAll("#pick button").forEach(x=>x.setAttribute("aria-pressed",x===b));ready=makeMe()};$("#pick").append(b)});$("#pick").className="looks";
let ready=null;
function boot(){W=World.build(scene,{mirror:!touch});const pm=new T.PMREMGenerator(R);scene.environment=hud.environment=pm.fromScene(W.env,.03).texture;makeBoard();makeExtras();makeFoam();leds();UI.boot(W);setQual(qual);
  D.people.forEach(addNpc);requestAnimationFrame(loop);
  const o=["tariq","omar","nadim","ayan","sami","rohan","imran","pavel","hamza","zayan","rayan","naveed","mahin","rafi","nabil"].map(id=>npcs.find(n=>n.p.id===id)),go=$("#go");
  ready=People.loadMotion().then(()=>{const c=People.clips,A=/_R_(Clavicle|UpperArm|Forearm|Hand|Finger)/,b=c.sit.tracks.filter(t=>!A.test(t.name)),w=c.wave.tracks.filter(t=>A.test(t.name));c.hi=new T.AnimationClip("hi",c.wave.duration,b.concat(w));return makeMe()});
  let q=ready;let i=0;const nx=()=>{if(i>=o.length)return Promise.resolve();const n=o[i++];return loadNpc(n).then(nx)};
  ready.then(()=>{hudItem();ui();Promise.all([nx(),nx(),nx()]);go.disabled=$("#goD").disabled=false;go.textContent="Walk in"}).catch(()=>{go.textContent="Could not load";$("#how").textContent="The characters did not load. Check your connection and reload the page."});
}
document.body.append($("#toast"));$("#goD").onclick=()=>{ready&&ready.then(()=>{if(mode!=="start")return;$("#start").hidden=true;$("#hud").hidden=false;mode="play";me.eye=1.64;size();ui();Dash.open()})};
$("#go").onclick=()=>{audio();if(AC&&AC.state==="suspended")AC.resume();$("#go").disabled=true;$("#go").textContent="Walking in";ready.then(()=>fade(()=>{$("#start").hidden=true;$("#hud").hidden=false;mode="play";me.eye=1.64;size();ui();canvas.focus({preventScroll:true});relock();UI.hello()}))};
size();
Promise.race([Promise.all(["500","700","800"].map(w=>document.fonts.load(w+" 40px 'Plus Jakarta Sans'"))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]).then(boot);
 
window.G={setDash:o=>{if(o){unlock();closeSheet();closeOver(false);mode="dash"}else if(mode==="dash"||mode==="modal"){closeOver(false);mode="play";closeSheet()}},T,el,$,over,xBtn,closeOver,closeSheet,toast,npcs,snd,unlock,relock,me,slap,gather,speak,endMeet,setWork,faceOf,loadNpc,look:o=>{look=o},looks:()=>S.looks,save,meeting:()=>meeting,mode:()=>mode,done,card,canvas,frame,setTalk:n=>{if(talking)talking.talk=false;talking=n;if(n){n.talk=true;n.turned=!!n.seat}}};
})();
