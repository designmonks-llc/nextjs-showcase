(function(){
'use strict';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var TAU=Math.PI*2;
function rand(a,b){return a+Math.random()*(b-a)}
function setup(c){
  var dpr=Math.min(Math.max(devicePixelRatio||1,2),3),r=c.getBoundingClientRect();
  c.width=Math.max(1,r.width*dpr);c.height=Math.max(1,r.height*dpr);
  var x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  return {c:c,x:x,w:r.width,h:r.height};
}
function bez(p0,p1,p2,p3,t){var u=1-t;return {x:u*u*u*p0.x+3*u*u*t*p1.x+3*u*t*t*p2.x+t*t*t*p3.x,y:u*u*u*p0.y+3*u*u*t*p1.y+3*u*t*t*p2.y+t*t*t*p3.y}}

/* ---------- HERO ---------- */
var hero=document.getElementById('heroCanvas'),H,mouse={x:0,y:0,tx:0,ty:0},streams=[],chains=[],digits=[];
function buildHero(){
  if(!hero)return;
  var old=H;H=setup(hero);if(old){H.mx=old.mx;H.my=old.my;H.glow=old.glow;H.over=old.over}else{H.mx=H.my=0;H.glow=0;H.over=false}var w=H.w,h=H.h,mob=w<768;
  var hub={x:w*.5-(mob?0:w*.015),y:h*(mob?.36:.4)};
  H.hub=hub;H.R=Math.min(w,h)*(mob?.34:.36);
  streams=[];
  var n=mob?16:30,i;
  for(i=0;i<n;i++){
    var left=i<n*.55,side=left?-1:1;
    var sx=hub.x+side*rand(w*.1,w*.34),sy=hub.y+rand(-h*.22,h*.12);
    var p0={x:hub.x,y:hub.y},p3={x:sx,y:sy};
    var p1={x:hub.x+side*rand(30,w*.1),y:hub.y+rand(-10,50)};
    var p2={x:sx-side*rand(20,w*.08),y:sy+rand(-60,60)};
    var hue=left?rand(175,200):rand(280,330);
    streams.push({p:[p0,p1,p2,p3],hue:hue,off:Math.random(),sp:rand(.05,.11),n:mob?14:26});
  }
  chains=[];
  for(i=0;i<2;i++){
    var dir=i?1:-1,y0=h*(i?.5:.32);
    chains.push({dir:dir,y:y0,amp:rand(50,95),f:rand(.004,.007),ph:rand(0,6),hue:i?200:300,sp:rand(.15,.3)});
  }
  digits=[];
  var dn=mob?26:60;
  for(i=0;i<dn;i++){var a=rand(0,TAU),d=Math.sqrt(Math.random())*H.R*.95;digits.push({x:hub.x+Math.cos(a)*d*.9,y:hub.y-H.R*.1+Math.sin(a)*d,ch:Math.random()<.5?'0':'1',ph:rand(0,6),s:rand(.5,1.1)})}
}
var sprites={};
function sprite(h){h=Math.round(h/8)*8;if(sprites[h])return sprites[h];
  var c=document.createElement('canvas');c.width=c.height=48;var g=c.getContext('2d'),r=g.createRadialGradient(24,24,0,24,24,24);
  r.addColorStop(0,'hsla('+h+',100%,92%,1)');r.addColorStop(.18,'hsla('+h+',95%,68%,.85)');r.addColorStop(.5,'hsla('+h+',95%,55%,.2)');r.addColorStop(1,'hsla('+h+',95%,50%,0)');
  g.fillStyle=r;g.fillRect(0,0,48,48);return sprites[h]=c}
var born=performance.now(),beatT=-9999,lastBeat=-1,ripples=[];
function ease(u){return 1-Math.pow(1-u,3)}
function drawHero(t){
  if(!hero)return;
  var x=H.x,w=H.w,h=H.h,hub=H.hub;
  x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);
  mouse.x+=(mouse.tx-mouse.x)*.06;mouse.y+=(mouse.ty-mouse.y)*.06;
  var ox=mouse.x*16,oy=mouse.y*12,intro=ease(Math.min(1,(performance.now()-born-300)/2400));
  // heartbeat: lub-dub every 1.7s
  var per=1700,bi=Math.floor(t/per),ph=(t%per);
  var pulse=Math.max(0,1-Math.abs(ph-60)/220)*1+Math.max(0,1-Math.abs(ph-330)/200)*.6;
  if(bi!==lastBeat){lastBeat=bi;ripples.push({t:t,s:1});}
  if(ph>300&&!H.dub){H.dub=1;ripples.push({t:t,s:.55})}if(ph<100)H.dub=0;
  x.save();x.translate(ox*.5,oy*.5);
  // dotted rings
  x.fillStyle='rgba(255,255,255,.32)';
  [H.R,H.R*.42,H.R*1.28].forEach(function(R,k){
    var cnt=Math.round(R*(k===1?.7:1.1)),rot=t*.00004*(k===1?-1:1);x.beginPath();
    for(var i=0;i<cnt;i++){var a=i/cnt*TAU+rot,px=hub.x+Math.cos(a)*R,py=hub.y+Math.sin(a)*R;x.moveTo(px+.8,py);x.arc(px,py,.8,0,TAU)}x.fill();
  });
  // heartbeat ripples
  for(var r=ripples.length-1;r>=0;r--){var rp=ripples[r],u=(t-rp.t)/2600;if(u>1){ripples.splice(r,1);continue}
    x.strokeStyle='hsla('+(320-u*130)+',95%,70%,'+((1-u)*.5*rp.s).toFixed(3)+')';x.lineWidth=1.4*(1-u)+.4;
    x.beginPath();x.arc(hub.x,hub.y,16+ease(u)*H.R*1.25,0,TAU);x.stroke()}
  x.font='9px "Inter Tight",monospace';x.textAlign='center';
  digits.forEach(function(d){var a=.5+.5*Math.sin(t*.0012*d.s+d.ph);x.fillStyle='rgba(255,255,255,'+(a*.55).toFixed(3)+')';x.fillText(d.ch,d.x,d.y);if(Math.random()<.0008)d.ch=d.ch==='0'?'1':'0'});
  x.restore();
  x.save();x.translate(ox,oy);
  var mx=H.mx-ox,my=H.my-oy,near=H.over?1:0;H.glow+=(near-H.glow)*.08;
  // streams
  x.globalCompositeOperation='lighter';
  streams.forEach(function(s,si){
    var p=s.p,sw=Math.sin(t*.0007+si)*9,pull=H.glow*.18;
    var P1={x:p[1].x,y:p[1].y+sw*.6+(my-p[1].y)*pull*.4},P2={x:p[2].x+(mx-p[2].x)*pull*.5,y:p[2].y+sw+(my-p[2].y)*pull};
    var P3={x:p[3].x+(mx-p[3].x)*pull*.35,y:p[3].y+sw*1.4+(my-p[3].y)*pull*.5};
    var N=64,end=Math.floor(N*intro),i,q;
    x.strokeStyle='hsla('+s.hue+',90%,70%,'+(.2+pulse*.16).toFixed(3)+')';x.lineWidth=.9;
    x.beginPath();for(i=0;i<=end;i++){q=bez(p[0],P1,P2,P3,i/N);i?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y)}x.stroke();
    var sp=sprite(s.hue);
    for(i=0;i<s.n;i++){
      var u=((i/s.n+s.off+t*.00012*s.sp*8)%1);if(u>intro)continue;q=bez(p[0],P1,P2,P3,u);
      var al=Math.sin(u*Math.PI)*.85+.1,sz=(3.4+(1-u)*3.2)*(1+pulse*.35);
      x.globalAlpha=Math.min(1,al);x.drawImage(sp,q.x-sz,q.y-sz,sz*2,sz*2);
    }
    // bright signal packet with comet tail, fired from hub outward
    var pu=((t*.00018*(.6+s.sp*6)+s.off)%1);if(pu<intro){
      for(var k=0;k<9;k++){var uu=pu-k*.012;if(uu<0)continue;q=bez(p[0],P1,P2,P3,uu);var z=(7-k*.6)*(1+pulse*.3);x.globalAlpha=(1-k/9)*.95;x.drawImage(sp,q.x-z,q.y-z,z*2,z*2)}}
    x.globalAlpha=1;
  });
  // wavy dotted chains
  chains.forEach(function(c,ci){
    var cnt=Math.round(w/8),spr=sprite(c.hue);
    for(var i=0;i<cnt;i++){
      var px=i/cnt*w,k=i/cnt;if(k>intro)break;
      var py=c.y+Math.sin(px*c.f+c.ph+t*.0005*c.sp)*c.amp*(.4+.6*Math.sin(k*3.1))+(c.dir>0?k*h*.12:-k*h*.05);
      var wv=.2+.8*Math.abs(Math.sin(k*3.1+t*.0006)),z=2.2+wv*2;
      x.globalAlpha=Math.min(1,.25+.6*wv);x.drawImage(spr,px-z,py-z,z*2,z*2);
    }
    x.globalAlpha=1;
  });
  // cursor light
  if(H.glow>.02){var cg=x.createRadialGradient(mx,my,0,mx,my,150);cg.addColorStop(0,'rgba(244,4,127,'+(.22*H.glow).toFixed(3)+')');cg.addColorStop(.5,'rgba(65,156,252,'+(.08*H.glow).toFixed(3)+')');cg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=cg;x.fillRect(mx-150,my-150,300,300)}
  // hub core
  var hr=22+pulse*26;
  var g=x.createRadialGradient(hub.x,hub.y,0,hub.x,hub.y,hr);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,170,230,.9)');g.addColorStop(1,'rgba(244,4,127,0)');
  x.fillStyle=g;x.beginPath();x.arc(hub.x,hub.y,hr,0,TAU);x.fill();
  x.restore();x.globalCompositeOperation='source-over';
}

/* ---------- CARD VISUALS (healthcare, drawn in canvas) ---------- */
var vizs=[];
function buildViz(c){var v=setup(c);v.kind=c.dataset.viz;return v}
function glowLine(x,col,w,blur){x.strokeStyle=col;x.lineWidth=w;x.shadowBlur=0;x.lineJoin='round'}
function ecg(u){u=u%1;var y=0;
  if(u>.10&&u<.18)y=-.12*Math.sin((u-.10)/.08*Math.PI);
  else if(u>.26&&u<.29)y=.12*((u-.26)/.03);
  else if(u>=.29&&u<.33)y=.12-1.12*((u-.29)/.04);
  else if(u>=.33&&u<.38)y=-1+1.45*((u-.33)/.05);
  else if(u>=.38&&u<.41)y=.45*(1-(u-.38)/.03);
  else if(u>.55&&u<.72)y=-.2*Math.sin((u-.55)/.17*Math.PI);
  return y}
function drawViz(v,t){
  var x=v.x,w=v.w,h=v.h,k=v.kind,i,j;x.clearRect(0,0,w,h);x.shadowBlur=0;
  if(k==='pulse'){
    /* smooth scrolling ECG: continuous time-based sweep, 1px sampling, gradient tail (no gaps, no glow) */
    var P=.85,SP=96,T0=t*.001,base=h*.58,amp=h*.30;
    function gs(d,mu,sg){return Math.exp(-((d-mu)*(d-mu))/(2*sg*sg))}
    function beat(tau){var u=((tau%P)+P)%P;return .12*gs(u,.20,.035)-.10*gs(u,.36,.012)+1.0*gs(u,.40,.014)-.25*gs(u,.435,.014)+.28*gs(u,.62,.06)+.025*Math.sin(tau*.9)}
    x.strokeStyle='rgba(255,255,255,.06)';x.lineWidth=1;
    var off=-((T0*SP)%28);
    for(i=off;i<=w;i+=28){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}
    for(j=0;j<=h;j+=28){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}
    var gr=x.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(244,120,200,0)');gr.addColorStop(.3,'rgba(244,120,200,.55)');gr.addColorStop(1,'rgba(255,170,225,1)');
    x.strokeStyle=gr;x.lineWidth=1.8;x.lineJoin='round';x.lineCap='round';x.beginPath();
    for(i=0;i<=w;i+=1){var py=base-beat(T0+i/SP)*amp;i?x.lineTo(i,py):x.moveTo(i,py)}
    x.stroke();
    var ex=w-28,ey=base-beat(T0+ex/SP)*amp;
    x.fillStyle='#fff';x.beginPath();x.arc(ex,ey,2.8,0,TAU);x.fill();
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;x.beginPath();x.arc(ex,ey,6,0,TAU);x.stroke();
  } else if(k==='vitals'){
    /* calm: two vitals lines that draw themselves from left to right, hold, fade, repeat */
    var cyc=(t*.00042)%2.4,pg=Math.min(1,cyc/1.5);pg=1-Math.pow(1-pg,3);var fd=cyc>2?Math.max(0,1-(cyc-2)/.4):1,end=w*pg;
    x.globalAlpha=fd;
    [[65,156,252],[11,253,255]].forEach(function(c,n){
      var by=h*(.42+n*.2),A=h*.05,fy=function(px){return by+Math.sin(px*.024*(1+n*.35)+t*.0009+n*2)*A};
      x.strokeStyle='rgba('+c.join(',')+',.95)';x.lineWidth=1.6;x.lineJoin='round';x.lineCap='round';x.beginPath();
      for(i=0;i<=end;i+=3){i?x.lineTo(i,fy(i)):x.moveTo(i,fy(i))}
      x.stroke();
      if(pg<1){x.fillStyle='#fff';x.beginPath();x.arc(end,fy(end),2.4,0,TAU);x.fill()}
    });
    x.globalAlpha=1;
  } else if(k==='scan'){
    var cx=w*.5,cy=h*.52;
    x.shadowBlur=0;x.strokeStyle='rgba(244,4,127,.8)';x.lineWidth=1.3;
    // lungs / torso outline
    [-1,1].forEach(function(s){x.beginPath();x.moveTo(cx+s*8,cy-60);x.bezierCurveTo(cx+s*70,cy-60,cx+s*72,cy+20,cx+s*52,cy+56);x.bezierCurveTo(cx+s*30,cy+66,cx+s*10,cy+40,cx+s*8,cy+10);x.closePath();x.stroke()});
    x.beginPath();x.moveTo(cx,cy-80);x.lineTo(cx,cy+30);x.stroke();
    for(i=0;i<4;i++){var r=((t*.00035+i/4)%1);x.strokeStyle='rgba(244,4,127,'+(.55*(1-r)).toFixed(3)+')';x.beginPath();x.ellipse(cx,cy,20+r*130,10+r*70,0,0,TAU);x.stroke()}
    var sy=cy-80+((t*.0006)%1)*160;glowLine(x,'rgba(255,170,230,.9)',1.2,12);x.beginPath();x.moveTo(cx-110,sy);x.lineTo(cx+110,sy);x.stroke();
  } else if(k==='dna'){
    var n=46;
    for(i=0;i<n;i++){
      var px=16+i*(w-32)/(n-1),ph=i*.32+t*.0016,a=Math.sin(ph)*h*.3,b=-a,cy2=h*.5;
      var da=(Math.cos(ph)+1)/2,db=1-da;
      x.shadowBlur=0;x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=1;x.beginPath();x.moveTo(px,cy2+a);x.lineTo(px,cy2+b);x.stroke();
      x.fillStyle='rgba(11,253,255,'+(.35+.65*da).toFixed(2)+')';x.shadowBlur=0;x.beginPath();x.arc(px,cy2+a,1.6+da*1.6,0,TAU);x.fill();
      x.fillStyle='rgba(244,4,127,'+(.35+.65*db).toFixed(2)+')';x.shadowColor='#f4047f';x.beginPath();x.arc(px,cy2+b,1.6+db*1.6,0,TAU);x.fill();
    }
    x.shadowBlur=0;
  }
}

/* ---------- LOOP ---------- */
var heroVideo=document.getElementById('heroVideo');
if(heroVideo){
  /* 4K file for large or high-density screens, 1440p file for the rest */
  var big=matchMedia('(min-width:1100px)').matches||devicePixelRatio>=2&&innerWidth>=800;
  heroVideo.src=big?heroVideo.dataset.hi:heroVideo.dataset.lo;
  if(reduce){heroVideo.removeAttribute('autoplay')}else{var pp=heroVideo.play();if(pp&&pp.catch)pp.catch(function(){})}
}
var visHero=true,visCards=false,raf;
function frame(t){
  if(visHero)drawHero(t);
  if(visCards)vizs.forEach(function(v){drawViz(v,t)});
  raf=requestAnimationFrame(frame);
}
function init(){
  buildHero();
  vizs=[].slice.call(document.querySelectorAll('canvas[data-viz]')).map(buildViz);
  drawHero(0);vizs.forEach(function(v){drawViz(v,0)});
}
init();
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(init,200)});
if(!reduce)raf=requestAnimationFrame(frame);
if(hero){hero.parentElement.addEventListener('pointermove',function(e){mouse.tx=e.clientX/innerWidth-.5;mouse.ty=e.clientY/innerHeight-.5});}

if('IntersectionObserver' in window){
  if(hero)new IntersectionObserver(function(e){visHero=e[0].isIntersecting},{threshold:0}).observe(hero);
  new IntersectionObserver(function(e){visCards=e[0].isIntersecting},{threshold:0}).observe(document.getElementById('rail'));
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});
}else{document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in')})}

/* ---------- NAV on scroll ---------- */
var nav=document.getElementById('nav');
function onScroll(){nav.classList.toggle('scrolled',scrollY>innerHeight*.6)}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* ---------- TABS + RAIL ---------- */
var rail=document.getElementById('rail'),tabs=[].slice.call(document.querySelectorAll('.tab')),cards=[].slice.call(document.querySelectorAll('.card'));
var caps=[].slice.call(document.querySelectorAll('[data-cap]'));
function setActive(i){tabs.forEach(function(t,k){t.classList.toggle('is-active',k===i);t.setAttribute('aria-selected',k===i?'true':'false')});cards.forEach(function(c,k){c.classList.toggle('is-active',k===i)});caps.forEach(function(a,k){a.classList.toggle('is-active',k===i)})}
tabs.forEach(function(t,i){t.addEventListener('click',function(){
  setActive(i);lock=Date.now()+1200;rail.scrollTo({left:cards[i].offsetLeft-parseFloat(getComputedStyle(rail).paddingLeft),behavior:reduce?'auto':'smooth'});
})});
var lock=0;
var st;rail.addEventListener('scroll',function(){clearTimeout(st);st=setTimeout(function(){
  if(Date.now()<lock)return;
  var left=rail.scrollLeft+parseFloat(getComputedStyle(rail).paddingLeft),best=0,bd=1e9;
  cards.forEach(function(c,i){var d=Math.abs(c.offsetLeft-left);if(d<bd){bd=d;best=i}});
  if(rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4)best=cards.length-1;
  setActive(best);
},80)});
// mouse drag
var down=false,sx,sl;
rail.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;sx=e.clientX;sl=rail.scrollLeft;});
addEventListener('pointermove',function(e){if(!down)return;rail.classList.add('drag');rail.scrollLeft=sl-(e.clientX-sx)});
addEventListener('pointerup',function(){if(!down)return;down=false;rail.classList.remove('drag')});

/* nav items jump to the matching capability */
caps.forEach(function(a,i){a.addEventListener('click',function(e){
  e.preventDefault();
  document.getElementById('technology').scrollIntoView({behavior:reduce?'auto':'smooth'});
  setActive(i);lock=Date.now()+1400;
  rail.scrollTo({left:cards[i].offsetLeft-parseFloat(getComputedStyle(rail).paddingLeft),behavior:reduce?'auto':'smooth'});
})});
/* book demo dialog */
var demo=document.getElementById('demo'),demoForm=document.getElementById('demoForm'),demoOk=document.getElementById('demoOk');
function openDemo(){demoForm.hidden=false;demoOk.hidden=true;demoForm.reset();demo.showModal()}
[].slice.call(document.querySelectorAll('[data-open-demo]')).forEach(function(b){b.addEventListener('click',openDemo)});
[].slice.call(document.querySelectorAll('[data-close-demo]')).forEach(function(b){b.addEventListener('click',function(){demo.close()})});
demo.addEventListener('click',function(e){if(e.target===demo)demo.close()});
demoForm.addEventListener('submit',function(e){e.preventDefault();
  if(!demoForm.checkValidity()){demoForm.reportValidity();return}
  demoForm.hidden=true;demoOk.hidden=false});
})();
