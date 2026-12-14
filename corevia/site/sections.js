(function(){
'use strict';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var P='244,4,127',C='11,253,255',U='147,94,210',B='65,156,252';
var TAU=Math.PI*2;
function clamp(x,a,b){return Math.min(b,Math.max(a,x))}
function sm(x){x=clamp(x,0,1);return x*x*(3-2*x)}

/* ---------- original glossy 3D-style objects (drawn in SVG, no characters) ---------- */
var gid=0;
var SH={
 cross:'M40 10H60A6 6 0 0 1 66 16V34H84A6 6 0 0 1 90 40V60A6 6 0 0 1 84 66H66V84A6 6 0 0 1 60 90H40A6 6 0 0 1 34 84V66H16A6 6 0 0 1 10 60V40A6 6 0 0 1 16 34H34V16A6 6 0 0 1 40 10Z',
 heart:'M50 88C18 64 8 46 8 31C8 18 18 10 29 10C38 10 46 15 50 23C54 15 62 10 71 10C82 10 92 18 92 31C92 46 82 64 50 88Z',
 drop:'M50 8C50 8 20 44 20 62A30 30 0 0 0 80 62C80 44 50 8 50 8Z',
 disc:'M12 50A38 38 0 1 0 88 50A38 38 0 1 0 12 50Z',
 lungs:'M45 18C30 22 14 48 12 70C11 83 23 90 33 85C43 80 45 66 45 56ZM55 18C70 22 86 48 88 70C89 83 77 90 67 85C57 80 55 66 55 56Z',
 thermo:'M40 16A10 10 0 0 1 60 16V54A22 22 0 1 1 40 54Z'
};
function mixc(c,t,a){var p=c.split(',').map(Number),T=t==='w'?255:0;return p.map(function(v){return Math.round(v+(T-v)*a)}).join(',')}
function RG(id,cx,cy,r,stops){return '<radialGradient id="'+id+'" cx="'+cx+'" cy="'+cy+'" r="'+r+'" fx="'+cx+'" fy="'+cy+'">'+stops.map(function(s){return '<stop offset="'+s[0]+'" stop-color="rgb('+s[1]+')" stop-opacity="'+(s[2]==null?1:s[2])+'"/>'}).join('')+'</radialGradient>'}
function shade(id,c1,c2){return RG(id,.34,.26,.95,[[0,mixc(c1,'w',.55)],[.28,c1],[.75,mixc(c2,'b',.25)],[1,mixc(c2,'b',.6)]])}
function sphere(id,cx,cy,r,c1,c2){
  return '<defs>'+RG(id,.36,.28,.9,[[0,mixc(c1,'w',.5)],[.3,c1],[.72,mixc(c2,'b',.3)],[1,mixc(c2,'b',.62)]])+
  RG(id+'r',.7,.92,.5,[[0,'255,255,255',.28],[1,'255,255,255',0]])+RG(id+'v',.5,.5,.5,[[.7,'0,0,0',0],[1,'0,0,0',.35]])+'</defs>'+
  '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#'+id+')"/><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#'+id+'v)"/><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#'+id+'r)"/>'+
  '<ellipse cx="'+(cx-r*.34)+'" cy="'+(cy-r*.44)+'" rx="'+(r*.3)+'" ry="'+(r*.17)+'" fill="#fff" opacity=".6" transform="rotate(-32 '+(cx-r*.34)+' '+(cy-r*.44)+')"/>';
}
/* inner depth for flat-path shapes: edge darkening + soft bounce light from below */
function depth(id,d){
  return '<defs>'+RG(id+'v',.5,.42,.62,[[.5,'0,0,0',0],[1,'0,0,0',.4]])+RG(id+'r',.5,1.02,.55,[[0,'255,255,255',.3],[1,'255,255,255',0]])+'</defs>'+
  '<path d="'+d+'" fill="url(#'+id+'v)"/><path d="'+d+'" fill="url(#'+id+'r)"/>';
}
var FIT={heart:[.95,49],drop:[1.12,50],bubble:[1.34,61],gauge:[.93,54],lungs:[1.02,50],thermo:[1.08,56]};
function OBJ(t,c1,c2,size){
  var id='o'+(++gid),inner='';
  if(t==='heart'){
    var d=SH.heart;
    inner+='<defs>'+shade(id,c1,c2)+'<clipPath id="'+id+'c"><path d="'+d+'"/></clipPath></defs><path d="'+d+'" fill="url(#'+id+')"/>'+depth(id,d)+
    '<g clip-path="url(#'+id+'c)"><ellipse cx="30" cy="26" rx="14" ry="7" fill="#fff" opacity=".5" transform="rotate(-35 30 26)"/><path d="M50 24C50 40 50 56 50 80" stroke="#000" stroke-opacity=".14" stroke-width="6" fill="none"/></g>';
  }else if(t==='drop'){
    var dd=SH.drop;
    inner+='<defs>'+shade(id,c1,c2)+'<clipPath id="'+id+'c"><path d="'+dd+'"/></clipPath></defs><path d="'+dd+'" fill="url(#'+id+')"/>'+depth(id,dd)+
    '<g clip-path="url(#'+id+'c)"><path d="M33 58C33 49 38 41 44 31" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" fill="none"/></g>';
  }else if(t==='bubble'){
    inner+=sphere(id+'a',36,62,26,c1,c2)+
    '<defs>'+RG(id+'k',.5,.5,.5,[[.6,'0,0,0',.45],[1,'0,0,0',0]])+'</defs><circle cx="66" cy="52" r="30" fill="url(#'+id+'k)"/>'+
    sphere(id+'z',66,52,22,mixc(c1,'w',.12),c2);
  }else if(t==='gauge'){
    var i,tk='';
    for(i=0;i<9;i++){var an=(-210+i*30)*Math.PI/180;tk+='<line x1="'+(50+Math.cos(an)*26).toFixed(1)+'" y1="'+(54+Math.sin(an)*26).toFixed(1)+'" x2="'+(50+Math.cos(an)*31).toFixed(1)+'" y2="'+(54+Math.sin(an)*31).toFixed(1)+'" stroke="#fff" stroke-opacity="'+(i>5?.95:.5)+'" stroke-width="2" stroke-linecap="round"/>'}
    inner+='<defs><linearGradient id="'+id+'m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".45" stop-color="#8d949c"/><stop offset="1" stop-color="#3a3f45"/></linearGradient><linearGradient id="'+id+'n" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e6e9ec"/><stop offset=".5" stop-color="#7d848c"/><stop offset="1" stop-color="#30343a"/></linearGradient>'+RG(id+'f',.5,.35,.8,[[0,'46,50,58'],[1,'12,13,17']])+'</defs>'+
    '<circle cx="50" cy="54" r="42" fill="url(#'+id+'m)"/><circle cx="50" cy="54" r="37" fill="url(#'+id+'n)"/><circle cx="50" cy="54" r="35" fill="#15171c"/><circle cx="50" cy="54" r="34" fill="url(#'+id+'f)"/>'+tk+
    '<line x1="50" y1="54" x2="68" y2="38" stroke="rgb('+c2+')" stroke-width="3.5" stroke-linecap="round"/><circle cx="50" cy="54" r="5.5" fill="url(#'+id+'m)"/>'+
    '<path d="M20 44A34 34 0 0 1 60 22" stroke="#fff" stroke-opacity=".26" stroke-width="3" stroke-linecap="round" fill="none"/>';
  }else if(t==='lungs'){
    var lobes=[['M45 18C30 22 14 48 12 70C11 83 23 90 33 85C43 80 45 66 45 56Z',0],['M55 18C70 22 86 48 88 70C89 83 77 90 67 85C57 80 55 66 55 56Z',1]],ls='';
    lobes.forEach(function(L,k){
      var g=id+k;
      ls+='<defs><linearGradient id="'+g+'" x1="'+(k?1:0)+'" y1="0" x2="'+(k?0:1)+'" y2="1"><stop offset="0" stop-color="rgb('+mixc(c1,'w',.38)+')"/><stop offset=".45" stop-color="rgb('+c1+')"/><stop offset="1" stop-color="rgb('+mixc(c2,'b',.5)+')"/></linearGradient><clipPath id="'+g+'c"><path d="'+L[0]+'"/></clipPath></defs>'+
      '<path d="'+L[0]+'" fill="url(#'+g+')"/>'+depth(g,L[0])+
      '<g clip-path="url(#'+g+'c)"><ellipse cx="'+(k?72:28)+'" cy="36" rx="8" ry="15" fill="#fff" opacity=".32" transform="rotate('+(k?-22:22)+' '+(k?72:28)+' 36)"/><path d="M'+(k?55:45)+' 20V84" stroke="#000" stroke-opacity=".28" stroke-width="7"/></g>';
    });
    inner+=ls+'<g fill="none" stroke-linecap="round"><path d="M50 8V34" stroke="rgb('+mixc(c1,'b',.25)+')" stroke-width="6"/><path d="M50 8V34" stroke="rgb('+mixc(c1,'w',.6)+')" stroke-width="2.4"/><path d="M50 34C44 40 38 44 32 52M50 34C56 40 62 44 68 52" stroke="rgb('+mixc(c1,'b',.3)+')" stroke-width="3.6"/><path d="M50 34C44 40 38 44 32 52M50 34C56 40 62 44 68 52" stroke="rgb('+mixc(c1,'w',.55)+')" stroke-width="1.5"/></g>';
  }else if(t==='thermo'){
    var T=SH.thermo,tt='',k;
    for(k=0;k<6;k++)tt+='<line x1="63" y1="'+(22+k*7)+'" x2="'+(k%2?66:70)+'" y2="'+(22+k*7)+'" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/>';
    inner+='<defs><linearGradient id="'+id+'g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>'+shade(id,c1,c2)+'</defs>'+
    '<path d="'+T+'" fill="rgba(210,225,235,.16)"/>'+sphere(id+'s',50,74,13,c1,c2)+'<rect x="46.5" y="30" width="7" height="44" rx="3.5" fill="rgb('+c1+')"/><rect x="46.5" y="30" width="3" height="44" rx="1.5" fill="#fff" opacity=".35"/><path d="'+T+'" fill="url(#'+id+'g)" stroke="#fff" stroke-opacity=".4" stroke-width="1.2"/>'+tt+
    '<path d="M44.5 22V50" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>';
  }else{inner+=sphere(id,50,54,36,c1,c2)}
  var f=FIT[t]||[1,53];
  return '<svg viewBox="0 0 100 106" width="'+size+'" height="'+(size*1.06)+'" style="display:block;overflow:visible" aria-hidden="true"><g transform="translate(50 53) scale('+f[0]+') translate(-50 -'+f[1]+')">'+inner+'</g></svg>';
}

/* ---------- ECG model (synthetic, lead II) ---------- */
function GP(d,m,s){return Math.exp(-((d-m)*(d-m))/(2*s*s))}
function beatT(d,hasP){return 1.15*GP(d,0,.011)-.12*GP(d,-.034,.009)-.28*GP(d,.03,.011)+.30*GP(d,.27,.052)+.03*GP(d,.12,.05)+(hasP?.14*GP(d,-.17,.026):0)}
var IV=[.82,.82,.82,.82,.82,.82,.58,.90,.52,.83,.61,.82,.82,.82,.82],BT=[],CYT=0;
(function(){var a=0;IV.forEach(function(v){BT.push(a);a+=v});CYT=a})();
function ecgV(tau,irr){
  var mv=0,k,c;
  if(!irr){var P0=.82,k0=Math.floor(tau/P0);for(k=k0-1;k<=k0+1;k++)mv+=beatT(tau-k*P0,true)}
  else{
    var c0=Math.floor(tau/CYT);
    for(c=c0-1;c<=c0+1;c++){
      for(k=0;k<BT.length;k++){var d=tau-(BT[k]+c*CYT);if(d<-.32||d>.62)continue;mv+=beatT(d,!(k>=7&&k<=11))}
      var a=BT[6]+.3+c*CYT,b=BT[11]+.35+c*CYT,w=sm((tau-a)/.25)*(1-sm((tau-b)/.25));
      if(w>0)mv+=w*(.035*Math.sin(tau*41+.7)+.025*Math.sin(tau*57+2.1)+.02*Math.sin(tau*29+4));
    }
  }
  return mv+.03*Math.sin(tau*.9)+.015*Math.sin(tau*.31+1);
}
function staticEcg(w,h,amp,sp,tau0,irr){var d='';for(var x=0;x<=w;x+=1.5){d+=(x?'L':'M')+x+' '+(h/2-ecgV(tau0+x/sp,irr)*amp).toFixed(1)}return d}
function grid(w,h,st,o){var s='',x,y;for(x=0;x<=w;x+=st)s+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="'+h+'" stroke="#fff" stroke-opacity="'+o+'"/>';for(y=0;y<=h;y+=st)s+='<line x1="0" y1="'+y+'" x2="'+w+'" y2="'+y+'" stroke="#fff" stroke-opacity="'+o+'"/>';return s}

/* ======================= 03  DIAL ======================= */
var SIG=[
 {n:'Heart rhythm',t:'heart',c:[P,U],d:'Reads rhythm beat by beat and notices when the timing starts to change.'},
 {n:'Oxygen level',t:'bubble',c:[C,B],d:'Watches oxygen through the day and highlights slow, steady dips.'},
 {n:'Blood pressure',t:'gauge',c:[U,P],d:'Follows pressure through the day and flags steady drift, not just single readings.'},
 {n:'Breathing rate',t:'lungs',c:[B,C],d:'Tracks how fast and how evenly a patient breathes, even while resting.'},
 {n:'Temperature',t:'thermo',c:[P,U],d:'Looks at temperature trends together with everything else, not alone.'},
 {n:'Glucose',t:'drop',c:[C,B],d:'Brings glucose readings into the same picture as the rest of the chart.'}
];
var dial=document.getElementById('dial');
if(dial){
  var list=document.getElementById('dialList'),ring=document.getElementById('dialRing'),card=document.getElementById('dialCard'),prog=document.getElementById('dialProg');
  var n=SIG.length,active=2,pos=2,goal=null,resumeAt=0,speed=.5,tickPos=0,tickTarget=0,items=[],paused=false,visible=false,raf=0,lastT=0,desk=matchMedia('(min-width:768px)');
  SIG.forEach(function(s,i){
    var b=document.createElement('button');b.type='button';b.className='dial__item';b.setAttribute('role','tab');
    b.innerHTML='<span class="dial__obj">'+OBJ(s.t,s.c[0],s.c[1],56)+'</span><span class="dial__name">'+s.n+'</span>';
    b.addEventListener('click',function(){var d=((i-pos)%n+n)%n;if(d>n/2)d-=n;goal=pos+d;resumeAt=performance.now()+1800});
    list.appendChild(b);items.push(b);
  });
  function tickFor(i){return (78+i*7.2)%96}
  function drawTicks(){
    var N=96,cx=380,cy=380,r=330,s='',i,a,dd,l,on;
    for(i=0;i<N;i++){
      a=i/N*TAU-Math.PI/2;dd=Math.abs(i-tickPos);dd=Math.min(dd,N-dd);
      l=12+20*Math.max(0,1-dd/4);on=dd<1.1;
      s+='<line x1="'+(cx+Math.cos(a)*r).toFixed(1)+'" y1="'+(cy+Math.sin(a)*r).toFixed(1)+'" x2="'+(cx+Math.cos(a)*(r+l)).toFixed(1)+'" y2="'+(cy+Math.sin(a)*(r+l)).toFixed(1)+'" stroke="'+(on?'#F4047F':'#fff')+'" stroke-opacity="'+(on?1:(dd<4?.55:.22))+'" stroke-width="'+(on?3:2)+'" stroke-linecap="round"/>';
    }
    ring.innerHTML=s;
  }
  function tickStep(){
    var d=tickTarget-tickPos;if(d>48)d-=96;if(d<-48)d+=96;
    if(Math.abs(d)<.05){tickPos=tickTarget;drawTicks();return}
    tickPos=(tickPos+d*.18+96)%96;drawTicks();requestAnimationFrame(tickStep);
  }
  function lerpK(ad,a){ad=Math.min(ad,3);var i=Math.floor(ad),f=ad-i;return a[i]+(a[Math.min(i+1,3)]-a[i])*f}
  var OP=[1,.6,.26,0],SC=[1,.78,.66,.66],BL=[0,.6,1.4,2.2],R0=362;
  function layout(p){
    items.forEach(function(el,i){
      var d=((i-p)%n+n)%n;if(d>n/2)d-=n;
      var ad=Math.abs(d),dy=d*88,shift=R0-Math.sqrt(Math.max(0,R0*R0-Math.min(dy*dy,R0*R0*.9)));
      el.style.transform='translate('+shift.toFixed(1)+'px,'+dy.toFixed(1)+'px)';
      el.style.opacity=lerpK(ad,OP).toFixed(3);
      el.style.pointerEvents=ad>2?'none':'';
      el.style.filter='blur('+lerpK(ad,BL).toFixed(2)+'px)';
      el.firstChild.style.transform='scale('+lerpK(ad,SC).toFixed(3)+')';
      if(desk.matches){var k=Math.max(0,1-ad),nm=el.lastChild;nm.style.fontSize=(18+4*k).toFixed(1)+'px';nm.style.color='rgba(255,255,255,'+(.56+.44*k).toFixed(3)+')'}
    });
  }
  function setActive(i){
    active=i;tickTarget=tickFor(i);
    items.forEach(function(el,k){el.classList.toggle('is-active',k===i);el.setAttribute('aria-selected',k===i?'true':'false')});
    fillCard();card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');
    requestAnimationFrame(tickStep);
  }
  function fillCard(){
    var s=SIG[active];
    card.innerHTML='<div class="row"><span class="ic">'+OBJ(s.t,s.c[0],s.c[1],28)+'</span><span>'+s.n+'</span></div><p class="b">'+s.d+'</p><a class="btn btn--ghost" href="#action"><span>See it in action</span><i class="arr"></i></a>';
  }
  function frame(now){
    raf=requestAnimationFrame(frame);
    var dt=Math.min(.05,(now-(lastT||now))/1000);lastT=now;
    if(!visible)return;
    if(goal!==null){var dd=goal-pos;pos+=dd*Math.min(1,dt*7);if(Math.abs(dd)<.004){pos=goal;goal=null}}
    else if(!paused&&now>resumeAt)pos+=dt*speed;
    var cur=((Math.round(pos)%n)+n)%n;if(cur!==active)setActive(cur);
    layout(pos);
    var fr=pos-Math.floor(pos);prog.style.width=(fr*100).toFixed(1)+'%';
  }
  function pauseOn(){paused=true}function pauseOff(){paused=false}
  list.addEventListener('mouseenter',pauseOn);list.addEventListener('mouseleave',pauseOff);
  card.addEventListener('mouseenter',pauseOn);card.addEventListener('mouseleave',pauseOff);
  tickPos=tickTarget=tickFor(active);drawTicks();layout(pos);fillCard();items.forEach(function(el,k){el.classList.toggle('is-active',k===active)});
  if(!reduce){
    items.forEach(function(el){el.style.transition='none';el.firstChild.style.transition='none';el.lastChild.style.transition='none'});
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){visible=e[0].isIntersecting;lastT=0},{threshold:.3}).observe(dial);else visible=true;
    raf=requestAnimationFrame(frame);
  }
}

/* ======================= 04  STEPS ======================= */
var VIS=[
 function(){var s='<svg viewBox="0 0 318 190" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="hubS" cx=".34" cy=".28" r=".9"><stop offset="0" stop-color="#e7d4ff"/><stop offset=".3" stop-color="#a77ae6"/><stop offset=".75" stop-color="#5e2fa8"/><stop offset="1" stop-color="#2c1257"/></radialGradient><radialGradient id="hubV" cx=".5" cy=".5" r=".5"><stop offset=".65" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient><radialGradient id="hubR" cx=".7" cy=".95" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="318" height="190" fill="#000"/>'+grid(318,190,24,.04);
   ['Vitals','Labs','Notes','Imaging'].forEach(function(t,i){var y=26+i*34;s+='<path class="flow" d="M120 '+(y+13)+' C 185 '+(y+13)+' 185 95 247 95" fill="none" stroke="#fff" stroke-opacity=".35"/><rect x="24" y="'+y+'" width="96" height="26" rx="2" fill="#2b2140"/><rect x="24" y="'+y+'" width="96" height="26" rx="2" fill="none" stroke="#fff" stroke-opacity=".08"/><text x="36" y="'+(y+18)+'" font-size="12" fill="#fff" fill-opacity=".92" font-family="Arial">'+t+'</text>'});
   return s+'<circle class="hubring" cx="265" cy="95" r="20" fill="none" stroke="#a77ae6" stroke-opacity=".5"/><circle cx="265" cy="95" r="18" fill="url(#hubS)"/><circle cx="265" cy="95" r="18" fill="url(#hubV)"/><circle cx="265" cy="95" r="18" fill="url(#hubR)"/><ellipse cx="259" cy="87" rx="6" ry="3.4" fill="#fff" opacity=".6" transform="rotate(-32 259 87)"/></svg>'},
 function(){return '<svg viewBox="0 0 318 190" preserveAspectRatio="xMidYMid slice"><rect width="318" height="190" fill="#000"/>'+grid(318,190,24,.04)+'<g class="escroll"><path d="'+staticEcg(640,180,52,150,0,false)+'" transform="translate(0,5)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></g></svg>'},
 function(){return '<svg viewBox="0 0 318 190" preserveAspectRatio="xMidYMid slice"><rect width="318" height="190" fill="#000"/>'+grid(318,190,24,.04)+'<path d="'+staticEcg(318,180,46,150,BT[6]+CYT-.75,true)+'" transform="translate(0,5)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>'+
  '<g class="scanbar"><line x1="0" y1="14" x2="0" y2="176" stroke="#fff" stroke-opacity=".55"/><rect x="-18" y="14" width="18" height="162" fill="#fff" fill-opacity=".05"/></g>'+
  '<g class="flagbox"><rect x="104" y="40" width="150" height="110" rx="2" fill="rgb(244,4,127)" fill-opacity=".08" stroke="rgb(244,4,127)" stroke-dasharray="5 4"/><text x="104" y="32" font-size="11" fill="rgb(244,4,127)" font-family="Arial">Irregular rhythm</text></g>'+
  '<g class="flagpill"><rect x="206" y="148" width="104" height="22" rx="2" fill="#F4047F"/><text x="216" y="163" font-size="11" fill="#fff" font-family="Arial">Review suggested</text></g></svg>'},
 function(){var s='<svg viewBox="0 0 318 190" preserveAspectRatio="xMidYMid slice"><rect width="318" height="190" fill="#000"/>'+grid(318,190,24,.04)+'<path d="M50 140 L150 50 L262 120" fill="none" stroke="rgb(65,156,252)" stroke-width="2"/>';
   [[50,140,'Home'],[150,50,'Clinic'],[262,120,'ICU']].forEach(function(p){s+='<rect x="'+(p[0]-5)+'" y="'+(p[1]-5)+'" width="10" height="10" fill="#fff"/><text x="'+(p[0]+12)+'" y="'+(p[1]+4)+'" font-size="11" fill="#fff" fill-opacity=".8" font-family="Arial">'+p[2]+'</text>'});
   return s+'<circle r="4" fill="#fff"><animateMotion dur="3.2s" repeatCount="indefinite" path="M50 140 L150 50 L262 120"/></circle></svg>'}
];
[].slice.call(document.querySelectorAll('[data-vis]')).forEach(function(el){el.innerHTML=VIS[+el.getAttribute('data-vis')]()});

/* ======================= 05  PRODUCT WINDOW ======================= */
var win=document.getElementById('win');
if(win){
  var BEDS=[
   {n:'Bed 01',st:'Stable',tone:'ok',mode:'ecg',lead:'Lead II',hr:62,sp:98,rs:16,lab:'No flag',why:['Rhythm is regular','Signals within this patient\'s usual range'],sum:'No review needed',note:'Comfortable. No concerns raised.'},
   {n:'Bed 02',st:'Watching',tone:'info',mode:'resp',lead:'Respiration',hr:72,sp:95,rs:22,lab:'Watching',why:['Breathing a little quicker than usual','No other signal has changed'],sum:'Corevia keeps watching',note:'Slightly breathless after walking. Recheck at noon.'},
   {n:'Bed 03',st:'Improving',tone:'ok',mode:'pleth',lead:'Pulse oximetry',hr:68,sp:97,rs:17,lab:'Improving',why:['Oxygen has risen since this morning','Back within the usual range'],sum:'No review needed',note:'Oxygen support reduced. Tolerating it well.'},
   {n:'Bed 04',st:'Review suggested',tone:'warn',mode:'afib',lead:'Lead II',hr:98,sp:91,rs:26,flag:1},
   {n:'Bed 05',st:'Stable',tone:'ok',mode:'ecg',lead:'Lead II',hr:64,sp:98,rs:17,lab:'No flag',why:['Rhythm is regular','Signals within this patient\'s usual range'],sum:'No review needed',note:'Rested well overnight.'},
   {n:'Bed 06',st:'Recheck due',tone:'info',mode:'bp',lead:'Arterial pressure',hr:76,sp:97,rs:15,lab:'Recheck due',why:['Pressure drifting up over 6 hours','Last manual check was 4 hours ago'],sum:'Recheck suggested in 20 minutes',note:'Medication timing reviewed with the ward doctor.'},
   {n:'Bed 07',st:'Cooling',tone:'ok',mode:'temp',lead:'Temperature, last 12 h',hr:63,sp:95,rs:14,lab:'Improving',why:['Temperature easing since 02:00','Within range for the last 2 hours'],sum:'No review needed',note:'Fever settling. Fluids encouraged.'},
   {n:'Bed 08',st:'Ready to go home',tone:'ok',mode:'ecg',lead:'Lead II',hr:73,sp:96,rs:15,lab:'Ready',why:['All signals steady for 24 hours','Care plan steps complete'],sum:'Ready for clinician sign-off',note:'Family informed. Transport booked for this afternoon.'}];
  var wl=document.getElementById('winList'),stats=document.getElementById('winStats'),why=document.getElementById('winWhy'),lead=document.getElementById('winLead'),tr=document.getElementById('winTrends'),nt=document.getElementById('winNotes'),cv=document.getElementById('winEcg');
  var cur=3,beds=[];
  BEDS.forEach(function(b,i){
    var el=document.createElement('button');el.type='button';el.className='bed t-'+b.tone+(b.flag?' flag':'');
    el.innerHTML='<span>'+b.n+'</span><span class="st"><i class="dot '+b.tone+'"></i>'+b.st+'</span>';
    el.addEventListener('click',function(){pick(i)});
    wl.appendChild(el);beds.push(el);
  });
  function spark(seed,rise){var d='',i,u,y;for(i=0;i<=40;i++){u=i/40;y=34-Math.sin(u*7+seed)*8-Math.sin(u*17+seed*2)*3-rise*u*u*16;d+=(i?'L':'M')+(u*100).toFixed(1)+' '+y.toFixed(1)}return d}
  function pick(i){
    cur=i;dstart=performance.now();var b=BEDS[i];
    beds.forEach(function(e,k){e.classList.toggle('is-active',k===i)});
    lead.textContent=b.lead+' · '+b.n;
    stats.innerHTML=[['Heart rate',b.hr,'bpm'],['SpO2',b.sp,'%'],['Resp rate',b.rs,'/min']].map(function(x){return '<div class="stat"><small>'+x[0]+'</small><b class="'+(b.flag?'pk':'')+'">'+x[1]+' <small>'+x[2]+'</small></b></div>'}).join('');
    tr.innerHTML=[['Heart rate',b.hr,'bpm',0],['SpO2',b.sp,'%',1],['Resp rate',b.rs,'/min',0]].map(function(x,k){return '<div class="trend"><p class="b"><span>'+x[0]+', last 6 h</span><span class="'+(b.flag?'pk':'')+'">'+x[1]+' '+x[2]+'</span></p><svg viewBox="0 0 100 44" width="100%" height="60" preserveAspectRatio="none"> <path class="spk" pathLength="1" d="'+spark(i+k,b.flag?1:0)+'" fill="none" stroke="'+(b.flag?'#F4047F':'#fff')+'" stroke-opacity="'+(b.flag?1:.6)+'" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg></div>'}).join('');
    nt.innerHTML=b.flag?
      '<div class="note"><p class="b">09:40 &nbsp; Night nurse</p><p class="s">Breathing quicker than earlier. Will recheck in 30 minutes.</p></div><div class="note"><p class="b">10:12 &nbsp; Corevia</p><p class="s">Irregular beat timing flagged for review. Clinician has been notified.</p></div>':
      '<div class="note"><p class="b">08:15 &nbsp; Morning round</p><p class="s">'+b.note+'</p></div><div class="note"><p class="b">10:02 &nbsp; Corevia</p><p class="s">'+(b.tone==='ok'?'All signals within this patient\'s usual range.':'Kept in view. A clinician will be told if it changes.')+'</p></div>';
    why.innerHTML=b.flag?
      '<p class="lab">Why this was flagged</p>'+['Irregular beat-to-beat timing','No consistent P waves','Breathing rate up from baseline'].map(function(t){return '<div class="why__item"><i class="dot warn"></i><p class="b">'+t+'</p></div>'}).join('')+'<div class="why__conf"><p class="s">Confidence</p><div class="why__bar"><span style="width:91%"></span></div><p class="b">0.91 · clinician decides</p></div><button class="btn btn--white" type="button" data-open-demo><span>Open chart</span><i class="arr"></i></button>':
      '<p class="lab">'+b.lab+'</p>'+b.why.map(function(t){return '<div class="why__item"><i class="dot '+b.tone+'"></i><p class="b">'+t+'</p></div>'}).join('')+'<div class="why__conf"><p class="s">Status</p><p class="b">'+b.sum+'</p></div><button class="btn btn--ghost" type="button" data-open-demo><span>Open chart</span><i class="arr"></i></button>';
    var ob=why.querySelector('[data-open-demo]');if(ob)ob.addEventListener('click',function(){var d=document.getElementById('demo');if(d&&d.showModal){document.getElementById('demoForm').hidden=false;document.getElementById('demoOk').hidden=true;document.getElementById('demoForm').reset();d.showModal()}});
  }
  [].slice.call(win.querySelectorAll('.wtab')).forEach(function(t){t.addEventListener('click',function(){
    [].slice.call(win.querySelectorAll('.wtab')).forEach(function(x){x.classList.toggle('is-active',x===t);x.setAttribute('aria-selected',x===t?'true':'false')});
    [].slice.call(win.querySelectorAll('.pane')).forEach(function(p){p.classList.toggle('is-active',p.getAttribute('data-pane')===t.getAttribute('data-pane'))});
  })});
  pick(cur);

  /* live ECG */
  var cx=cv.getContext('2d'),W=0,H=220,dpr=1,vis=false,t0=performance.now(),rf=0;
  function size(){var r=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;cv.width=Math.max(1,W*dpr);cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
  function lbl(txt,col){cx.fillStyle=col;cx.font='12px Arial';cx.fillText(txt,0,14)}
  function under(col,top){var g=cx.createLinearGradient(0,top,0,H);g.addColorStop(0,col.replace('1)','.3)'));g.addColorStop(1,col.replace('1)','0)'));cx.lineTo(W,H);cx.lineTo(0,H);cx.closePath();cx.fillStyle=g;cx.fill()}
  var dstart=0,shown=false;
  function drawEcg(now){
    if(!W)size();
    cx.clearRect(0,0,W,H);var pr=reduce?1:Math.min(1,Math.max(0,(now-dstart)/1500));pr=1-Math.pow(1-pr,3);cx.save();cx.beginPath();cx.rect(0,0,Math.max(1,W*pr),H);cx.clip();drawEcgIn(now);cx.restore();
  }
  function drawEcgIn(now){
    if(!W)size();
    var b=BEDS[cur],mode=b.mode,irr=mode==='afib',SP=150,tt=(now-t0)*.001,tau0=tt+(irr?BT[6]+CYT-3.4:0),x,y,i;
    cx.clearRect(0,0,W,H);
    cx.strokeStyle='rgba(255,255,255,.04)';cx.lineWidth=1;
    for(x=-((tt*SP)%16);x<=W;x+=16){cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,H);cx.stroke()}
    for(y=0;y<=H;y+=16){cx.beginPath();cx.moveTo(0,y);cx.lineTo(W,y);cx.stroke()}
    cx.lineWidth=1.8;cx.lineJoin='round';
    if(mode==='resp'){
      var f=b.rs/60,C1='rgba(65,156,252,1)';cx.beginPath();
      for(i=0;i<=W;i+=2){var a=6.283*f*(tt+i/SP),v=Math.sin(a)+.18*Math.sin(2*a+1);y=H*.5-v*62;i?cx.lineTo(i,y):cx.moveTo(i,y)}
      cx.strokeStyle=C1;cx.stroke();under(C1,H*.2);
      var ph=6.283*f*(tt+W*.9/SP),yy=H*.5-(Math.sin(ph)+.18*Math.sin(2*ph+1))*62;cx.fillStyle='#fff';cx.beginPath();cx.arc(W*.9,yy,4,0,6.283);cx.fill();
      cx.strokeStyle='rgba(65,156,252,.45)';cx.beginPath();cx.arc(W*.9,yy,7+4*Math.abs(Math.sin(ph/2)),0,6.283);cx.stroke();
      lbl('Breathing · '+b.rs+' per min','rgba(143,194,255,1)');
    }else if(mode==='pleth'){
      var T=60/b.hr,C2='rgba(11,253,255,1)';cx.beginPath();
      for(i=0;i<=W;i+=1){var u=((tt+i/SP)%T)/T,v2=Math.exp(-Math.pow((u-.22)/.07,2))+.38*Math.exp(-Math.pow((u-.55)/.09,2));y=H*.76-v2*118;i?cx.lineTo(i,y):cx.moveTo(i,y)}
      cx.strokeStyle=C2;cx.stroke();under(C2,H*.3);
      var rr=26+1.2*Math.sin(tt*5),cxr=W-56,cyr=48;cx.lineWidth=3;cx.strokeStyle='rgba(11,253,255,.18)';cx.beginPath();cx.arc(cxr,cyr,rr,0,6.283);cx.stroke();cx.strokeStyle='rgba(11,253,255,.9)';cx.beginPath();cx.arc(cxr,cyr,rr,-1.57,-1.57+6.283*b.sp/100);cx.stroke();cx.fillStyle='#fff';cx.font='12px Arial';cx.textAlign='center';cx.fillText(b.sp+'%',cxr,cyr+4);cx.textAlign='left';
      lbl('Oxygen saturation · rising','rgba(11,253,255,1)');
    }else if(mode==='bp'){
      var T2=60/b.hr,C3='rgba(170,120,240,1)';cx.beginPath();
      for(i=0;i<=W;i+=1){var u2=((tt+i/SP)%T2)/T2,v3=(u2<.12?u2/.12:Math.exp(-(u2-.12)*4.2))-.1*Math.exp(-Math.pow((u2-.42)/.03,2));y=H*.78-v3*122;i?cx.lineTo(i,y):cx.moveTo(i,y)}
      cx.strokeStyle=C3;cx.stroke();
      cx.setLineDash([5,5]);cx.lineWidth=1;cx.strokeStyle='rgba(170,120,240,.5)';[[H*.78-122,'128'],[H*.78-27,'82']].forEach(function(l){cx.beginPath();cx.moveTo(0,l[0]);cx.lineTo(W,l[0]);cx.stroke();cx.fillStyle='rgba(200,170,250,1)';cx.fillText(l[1],W-30,l[0]-5)});cx.setLineDash([]);
      lbl('Pressure · 128 / 82','rgba(200,170,250,1)');
    }else if(mode==='temp'){
      var TP=[38.6,38.5,38.7,38.4,38.2,38,37.8,37.7,37.5,37.4,37.3,37.2],cyc=8,p=Math.min(1,(tt%cyc)/5.5),n=TP.length,L=28,R=W-28,pts=TP.map(function(t,k){return [L+k/(n-1)*(R-L),H-34-(t-37)/1.8*(H-80)]}),ye=H-34-(37.5-37)/1.8*(H-80);
      cx.setLineDash([4,6]);cx.strokeStyle='rgba(255,255,255,.3)';cx.lineWidth=1;cx.beginPath();cx.moveTo(0,ye);cx.lineTo(W,ye);cx.stroke();cx.setLineDash([]);cx.fillStyle='rgba(255,255,255,.5)';cx.fillText('37.5 °C normal',L,ye+16);
      var upto=p*(n-1),k2,gr2=cx.createLinearGradient(L,0,R,0);gr2.addColorStop(0,'#F4047F');gr2.addColorStop(1,'#0BFDFF');cx.strokeStyle=gr2;cx.lineWidth=2;cx.beginPath();
      for(k2=0;k2<=Math.floor(upto);k2++)k2?cx.lineTo(pts[k2][0],pts[k2][1]):cx.moveTo(pts[k2][0],pts[k2][1]);
      var fr=upto-Math.floor(upto),k3=Math.floor(upto),ex=pts[k3][0],ey=pts[k3][1];if(k3<n-1){ex+=(pts[k3+1][0]-ex)*fr;ey+=(pts[k3+1][1]-ey)*fr;cx.lineTo(ex,ey)}cx.stroke();
      for(k2=0;k2<=k3;k2++){cx.fillStyle='#fff';cx.beginPath();cx.arc(pts[k2][0],pts[k2][1],2.5,0,6.283);cx.fill()}
      cx.fillStyle='#fff';cx.beginPath();cx.arc(ex,ey,5,0,6.283);cx.fill();cx.font='14px Arial';cx.fillText((TP[0]+(TP[Math.min(n-1,Math.round(upto))]-TP[0])).toFixed(1)+' °C',Math.min(ex+10,W-64),ey-10);
      lbl('Temperature · easing','rgba(255,255,255,.7)');
    }else{
      var gr=cx.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(255,255,255,.25)');gr.addColorStop(.3,'rgba(255,255,255,.92)');gr.addColorStop(1,'rgba(255,255,255,1)');
      cx.strokeStyle=gr;cx.beginPath();
      for(i=0;i<=W;i+=1){var v4=ecgV(tau0+i/SP,irr);y=H*.52-v4*78;i?cx.lineTo(i,y):cx.moveTo(i,y)}
      cx.stroke();
      if(irr){
        var c0=Math.floor(tau0/CYT),c;
        for(c=c0-1;c<=c0+2;c++){
          var xl=(BT[6]+c*CYT-.3-tau0)*SP,xr=(BT[11]+c*CYT+.55-tau0)*SP;
          if(xr>0&&xl<W){
            cx.fillStyle='rgba(244,4,127,.05)';cx.fillRect(xl,24,xr-xl,H-56);
            cx.setLineDash([6,5]);cx.strokeStyle='rgba(244,4,127,.8)';cx.lineWidth=1;cx.strokeRect(xl,24,xr-xl,H-56);cx.setLineDash([]);
            cx.fillStyle='#F4047F';cx.font='12px Arial';cx.fillText('Irregular rhythm',xl,16);
          }
        }
      }
    }
  }
  function loop(now){if(vis&&document.querySelector('.pane.is-active[data-pane="ov"]')&&!reduce)drawEcg(now);rf=requestAnimationFrame(loop)}
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!shown){shown=true;dstart=performance.now()}},{threshold:0}).observe(win);else vis=true;
  addEventListener('resize',function(){W=0});
  if(reduce){size();drawEcg(t0+1500)}
  rf=requestAnimationFrame(loop);
}

/* ======================= 06  ROLES ======================= */
function AV(kind,p,size){
  var id='av'+(++gid),rg=function(c,a){return 'rgba('+c+','+a+')'};
  var shape={clin:'M60 14C88 8 112 20 115 48C119 82 98 120 60 123C22 120 1 82 5 48C8 20 32 8 60 14Z',nurse:'M60 12C90 12 114 34 114 66C114 98 90 122 60 122C30 122 6 98 6 66C6 34 30 12 60 12Z',admin:'M60 17C92 17 113 44 113 76C113 105 91 122 60 122C29 122 7 105 7 76C7 44 28 17 60 17Z'}[kind];
  var d='<defs>'+
   '<radialGradient id="'+id+'" cx=".32" cy=".2" r=".98"><stop offset="0" stop-color="rgb('+p.hi+')"/><stop offset=".36" stop-color="rgb('+p.mid+')"/><stop offset=".84" stop-color="rgb('+p.deep+')"/><stop offset="1" stop-color="rgb('+mixc(p.deep,'b',.35)+')"/></radialGradient>'+
   '<radialGradient id="'+id+'b" cx=".5" cy="1.02" r=".62"><stop offset="0" stop-color="'+rg(p.bounce,.95)+'"/><stop offset=".5" stop-color="'+rg(p.bounce,.34)+'"/><stop offset="1" stop-color="'+rg(p.bounce,0)+'"/></radialGradient>'+
   '<radialGradient id="'+id+'v" cx=".5" cy=".45" r=".62"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>'+
   '<linearGradient id="'+id+'e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe6fb"/></linearGradient>'+
   '<linearGradient id="'+id+'h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ecf5"/><stop offset=".5" stop-color="#8f96a8"/><stop offset="1" stop-color="#4a5062"/></linearGradient>'+
   '<filter id="'+id+'f1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter><filter id="'+id+'f2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".7"/></filter><filter id="'+id+'f3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.5"/></filter><filter id="'+id+'f4" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation=".55"/></filter>'+
   '<clipPath id="'+id+'c"><path d="'+shape+'"/></clipPath></defs>';
  d+='<path d="'+shape+'" fill="none" stroke="'+rg(p.bounce,.5)+'" stroke-width="6" filter="url(#'+id+'f3)" opacity=".5"/><g filter="url(#'+id+'f4)"><path d="'+shape+'" fill="url(#'+id+')"/><path class="avglow" d="'+shape+'" fill="url(#'+id+'b)"/></g>'+
   '<g clip-path="url(#'+id+'c)"><path class="avglow" d="'+shape+'" fill="none" stroke="'+rg(p.bounce,.5)+'" stroke-width="10" filter="url(#'+id+'f3)"/><ellipse cx="38" cy="30" rx="30" ry="15" fill="#fff" opacity=".5" filter="url(#'+id+'f1)" transform="rotate(-24 38 30)"/><ellipse cx="86" cy="26" rx="14" ry="5" fill="#fff" opacity=".22" filter="url(#'+id+'f2)" transform="rotate(22 86 26)"/><path d="'+shape+'" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="3" filter="url(#'+id+'f2)"/><path d="M17 52C19 33 33 21 50 17" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5" stroke-linecap="round" filter="url(#'+id+'f2)"/></g>';
  if(kind==='clin'){
    d+='<g class="eyes" style="animation-delay:-1s"><g class="blink" filter="url(#'+id+'f2)" fill="url(#'+id+'e)" opacity=".92"><path d="M31 59C40 56 49 58 55 64C55 70 47 72 40 71C34 69 31 65 31 59Z"/><path d="M89 59C80 56 71 58 65 64C65 70 73 72 80 71C86 69 89 65 89 59Z"/></g></g>';
  }else if(kind==='nurse'){
    d+='<g class="eyes" style="animation-delay:-3s"><g class="blink" filter="url(#'+id+'f2)" fill="url(#'+id+'e)"><ellipse cx="45" cy="58" rx="7.6" ry="11.5"/><ellipse cx="75" cy="58" rx="7.6" ry="11.5"/></g></g>';
  }else{
    d+='<g class="eyes" style="animation-delay:-5s"><g class="blink" filter="url(#'+id+'f2)" fill="rgb(236,240,250)" opacity=".85"><ellipse cx="40" cy="72" rx="10" ry="7"/><ellipse cx="80" cy="72" rx="10" ry="7"/></g></g>'+
       '<ellipse cx="60" cy="8" rx="29" ry="7.5" fill="none" stroke="url(#'+id+'h)" stroke-width="5"/><ellipse cx="60" cy="7" rx="29" ry="7.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>';
  }
  return '<svg viewBox="0 -12 120 142" width="'+size+'" height="'+(size*142/120)+'" style="display:block;overflow:visible" aria-hidden="true">'+d+'</svg>';
}
function RART(k,rgb){
  var L='rgba('+mixc(rgb,'w',.5)+',.95)',F=function(a){return 'rgba('+rgb+','+a+')'},nd=function(x,y){return '<rect x="'+(x-2.5)+'" y="'+(y-2.5)+'" width="5" height="5" fill="'+L+'"/>'},P=function(pts,f){return '<path d="M'+pts.map(function(p){return p.join(' ')}).join('L')+'Z" fill="'+F(f)+'" stroke="'+L+'"/>'},o='',i;
  var iso=function(cx,cy,w,h,d,f1,f2,f3){return P([[cx,cy-h/2],[cx+w/2,cy-h/2+d/2],[cx,cy-h/2+d],[cx-w/2,cy-h/2+d/2]],f1)+P([[cx-w/2,cy-h/2+d/2],[cx,cy-h/2+d],[cx,cy+h/2],[cx-w/2,cy+h/2-d/2]],f2)+P([[cx+w/2,cy-h/2+d/2],[cx,cy-h/2+d],[cx,cy+h/2],[cx+w/2,cy+h/2-d/2]],f3)};
  if(k==='tree'){
    o='<path d="M30 100H70M70 50V150M70 50H112M70 100H112M70 150H112" fill="none" stroke="'+L+'"/>';
    [50,100,150].forEach(function(y){o+='<rect x="112" y="'+(y-14)+'" width="76" height="28" fill="'+F(.2)+'" stroke="'+L+'"/>'+nd(112,y)});
    o+=nd(30,100)+nd(70,50)+nd(70,100)+nd(70,150);
  }else if(k==='cubes'){
    o=iso(112,118,110,110,56,.3,.14,.4)+iso(52,62,52,52,26,.26,.12,.34)+nd(112,63)+nd(167,91)+nd(57,91)+nd(112,174);
  }else if(k==='gate'){
    var hx=function(cx,cy,r){var a=[];for(i=0;i<6;i++){a.push([cx+r*Math.cos(i*1.0472-1.5708),cy+r*Math.sin(i*1.0472-1.5708)])}return a};
    o=P(hx(110,110,76),.16)+P(hx(110,110,48),.28)+'<path d="M90 112l14 14 28-32" fill="none" stroke="'+L+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'+hx(110,110,76).map(function(p){return nd(p[0],p[1])}).join('');
  }else if(k==='plates'){
    [[150,.12],[112,.2],[74,.32]].forEach(function(p){o+=P([[110,p[0]-32],[184,p[0]],[110,p[0]+32],[36,p[0]]],p[1])});
    o+=nd(110,42)+nd(184,74)+nd(36,74)+nd(110,106)+'<path d="M36 74V150M184 74V150M110 106V182" stroke="'+L+'" stroke-opacity=".4" stroke-dasharray="3 4"/>';
  }else if(k==='alert'){
    o=P([[110,36],[186,168],[34,168]],.18)+P([[110,70],[158,152],[62,152]],.18)+'<path d="M110 96V128" stroke="'+L+'" stroke-width="3"/>'+nd(110,140)+nd(110,36)+nd(186,168)+nd(34,168);
  }else if(k==='link'){
    var hx2=function(cx,cy,r){var a=[];for(i=0;i<6;i++){a.push([cx+r*Math.cos(i*1.0472),cy+r*Math.sin(i*1.0472)])}return a};
    o=P(hx2(78,112,56),.18)+P(hx2(138,112,56),.26)+nd(78,112)+nd(138,112)+nd(106,64)+nd(106,160);
  }else if(k==='dial'){
    o='<circle cx="110" cy="118" r="76" fill="'+F(.14)+'" stroke="'+L+'"/><circle cx="110" cy="118" r="52" fill="none" stroke="'+L+'" stroke-opacity=".5" stroke-dasharray="2 5"/>';
    for(i=0;i<=10;i++){var an=(Math.PI*.8)+i*(Math.PI*1.4/10);o+='<path d="M'+(110+Math.cos(an)*68).toFixed(1)+' '+(118+Math.sin(an)*68).toFixed(1)+'L'+(110+Math.cos(an)*76).toFixed(1)+' '+(118+Math.sin(an)*76).toFixed(1)+'" stroke="'+L+'"/>'}
    o+='<path d="M110 118L152 80" stroke="'+L+'" stroke-width="2"/>'+nd(110,118)+nd(152,80);
  }else if(k==='bars'){
    [[44,60],[84,100],[124,76],[164,128]].forEach(function(b,j){var x=b[0],h=b[1],y=176-h;o+=P([[x-14,y],[x+14,y],[x+14,176],[x-14,176]],.14+j*.05)+P([[x-14,y],[x,y-10],[x+28,y-10],[x+14,y]],.34)+nd(x-14,y)+nd(x+14,y)});
  }else{
    var sh=[[110,34],[172,60],[172,118],[110,178],[48,118],[48,60]];
    o=P(sh,.16)+'<path d="M110 34V178M48 60L110 98L172 60M48 118L110 98L172 118" fill="none" stroke="'+L+'" stroke-opacity=".7"/>'+sh.map(function(p){return nd(p[0],p[1])}).join('')+nd(110,98);
  }
  return '<svg class="rart" viewBox="0 0 200 200" fill="none" stroke-width="1" aria-hidden="true">'+o+'</svg>';
}
var roleObjs=document.getElementById('roleObjs');
if(roleObjs){
  var ROLES=[
   {n:'Clinician',k:'clin',hue:212,p:{hi:'205,232,255',mid:'74,150,238',deep:'28,58,130',bounce:'120,225,255'},g:'65,156,252',lead:'Clinicians see why. Every flag shows its reasons, so a decision is quick and well informed.',cards:[['Reasons, not just alerts','Every flag lists what changed and why it matters.','tree'],['The whole picture','Vitals, labs and notes together in one view.','cubes'],['You decide, always','Nothing happens until a clinician has reviewed it.','gate']]},
   {n:'Nurse',k:'nurse',hue:305,p:{hi:'255,226,244',mid:'236,130,214',deep:'128,52,160',bounce:'214,160,255'},g:'244,120,200',lead:'Nurses see who needs attention now. A short, clear list to start every round.',cards:[['A calm start to every round','A short list of patients who need attention first.','plates'],['Alerts that explain themselves','The reasons are always shown,<br>never a black box.','alert'],['Nothing falls between shifts','Every flag is tracked until someone has seen it.','link']]},
   {n:'Administrator',k:'admin',hue:262,p:{hi:'226,214,255',mid:'148,112,232',deep:'58,38,128',bounce:'255,170,205'},g:'147,94,210',lead:'Administrators see how the ward is coping, from response times to workload across shifts.',cards:[['Response you can measure','See how quickly alerts are seen and acted on.','dial'],['Workload at a glance','Understand pressure across wards and shifts.','bars'],['Records you can trust','A full audit trail of who saw what, and when.','shield']]}
  ];
  var rc=document.getElementById('roleCards'),rl=document.getElementById('roleLead')||{classList:{add:function(){},remove:function(){}},textContent:''},btns=[],ract=1,tints=[B,C,U],slot=[-1,0,1];
  function place(){var sp=innerWidth<700?118:innerWidth<1000?170:250;btns.forEach(function(b,i){b.style.transform='translateX(calc(-50% + '+(slot[i]*sp)+'px))'})}
  ROLES.forEach(function(r,i){
    var b=document.createElement('button');b.type='button';b.className='role';b.style.setProperty('--g',r.g);b.setAttribute('role','tab');
    b.innerHTML='<span class="role__obj">'+AV(r.k,r.p,150)+'</span><span class="role__pill">'+r.n+'</span>';
    b.addEventListener('click',function(){setRole(i)});
    roleObjs.appendChild(b);btns.push(b);
  });
  function fillRole(){
    var r=ROLES[ract];rl.textContent=r.lead;
    rc.innerHTML=r.cards.map(function(c,i){var t=tints[i];return '<div class="rcard" style="--t:'+t+'"><div class="rcard__art">'+RART(c[2],t)+'</div><h3>'+c[0]+'</h3><p class="b">'+c[1]+'</p></div>'}).join('');
  }
  function setRole(i){
    if(i===ract)return;
    var fin=btns[ract].querySelector('.role__obj svg').getBoundingClientRect();
    var o=slot[ract];slot[ract]=slot[i];slot[i]=o;ract=i;
    btns.forEach(function(b,k){b.classList.toggle('is-active',k===i);b.setAttribute('aria-selected',k===i?'true':'false')});
    place();if(typeof beam!=='undefined'){beam.target=ROLES[i].hue;beam.moving=true;beam.amtT=0;beam.pending=true;beam.boost=0;if(typeof anc!=='undefined'&&bmc){var cr0=bmc.parentNode.getBoundingClientRect(),nm0=ROLES[i].n,sc0=fin.width/120,P0=nm0==='Clinician'?[55,36,.183]:nm0==='Administrator'?[53,58,.204]:[54,54,.169];anc.rx=P0[0]*sc0;anc.ry=P0[1]*sc0;anc.R=anc.rx;anc.x=fin.left+fin.width/2-cr0.left;anc.y=fin.top+fin.height*P0[2]-cr0.top;anc.ok=true}setTimeout(function(){beam.moving=false},1000)}
    rl.classList.add('swapping');rc.classList.add('swapping');
    setTimeout(function(){fillRole();rl.classList.remove('swapping');rc.classList.remove('swapping')},220);
  }
  addEventListener('resize',place);
  btns[ract].classList.add('is-active');place();fillRole();
  /* vertical laser over the centre avatar: hot core, volumetric haze, drifting smoke, impact splash */
  var bmc=document.getElementById('roleBeam'),beam={hue:262,target:262,boost:0,vis:false,w:0,h:0,dp:1,amt:1,amtT:1,moving:false,rev:0,revStart:0,started:false,pending:false};
  if(bmc){
    var bx=bmc.getContext('2d'),off=document.createElement('canvas'),ox=off.getContext('2d'),grain=document.createElement('canvas'),gx=grain.getContext('2d'),gpat=null,q;
    grain.width=grain.height=160;var gd=gx.createImageData(160,160);for(q=0;q<gd.data.length;q+=4){var nv=Math.random();gd.data[q]=gd.data[q+1]=gd.data[q+2]=0;gd.data[q+3]=Math.pow(nv,1.3)*255}gx.putImageData(gd,0,0);
    var sizeB=function(){var r=bmc.parentNode.getBoundingClientRect(),dp=beam.dp=Math.min(devicePixelRatio||1,1.5);beam.w=r.width;beam.h=r.height;bmc.width=off.width=Math.max(1,r.width*dp);bmc.height=off.height=Math.max(1,r.height*dp);ox.setTransform(dp,0,0,dp,0,0);gpat=bx.createPattern(grain,'repeat')};
    /* funnel: very thin at the top, flaring sharply near the impact point (like a torch / Huly hero) */
    var funnel=function(cx,y0,yE,wTop,wBot,pw,g){var n=40,i,y,wd;ox.fillStyle=g;ox.beginPath();
      for(i=0;i<=n;i++){y=y0+(yE-y0)*i/n;wd=wTop+(wBot-wTop)*Math.pow(i/n,pw);i?ox.lineTo(cx-wd,y):ox.moveTo(cx-wd,y)}
      for(i=n;i>=0;i--){y=y0+(yE-y0)*i/n;wd=wTop+(wBot-wTop)*Math.pow(i/n,pw);ox.lineTo(cx+wd,y)}ox.closePath();ox.fill()};
    var drawB=function(now){
      var t=now*.001,w=beam.w,h=beam.h,cx=w/2,y0=-10,yE=h*.72;
      beam.hue+=(beam.target-beam.hue)*.06;beam.boost*=.95;
      var bo=beam.boost,H=beam.hue,fl=.92+.08*Math.sin(t*7)+.04*Math.sin(t*19),br=.5+.5*Math.sin(t*1.1),k=1+bo*.6;
      ox.clearRect(0,0,w,h);ox.globalCompositeOperation='lighter';
      // layered funnel glow: wide deep blue/violet -> tight white-lavender
      [[116,.5,4.2,.55],[66,.7,3.8,.72],[30,.95,3.4,.88]].forEach(function(L){
        var g=ox.createLinearGradient(0,y0,0,yE);
        g.addColorStop(0,'hsla('+H+',90%,60%,0)');g.addColorStop(.35,'hsla('+H+',90%,'+(60+L[3]*14)+'%,'+(L[1]*.35*k).toFixed(3)+')');g.addColorStop(1,'hsla('+(H+12)+',90%,'+(62+L[3]*22)+'%,'+(L[1]*fl*k*(.9+.1*br)).toFixed(3)+')');
        funnel(cx,y0,yE,3+L[0]*.04,L[0],L[2],g)});
      // impact bloom: wide soft horizontal pool
      var pool=function(rx,ry,a,l){var pg=ox.createRadialGradient(cx,yE,0,cx,yE,rx);pg.addColorStop(0,'hsla('+(H+10)+',90%,'+l+'%,'+(a*k*(.88+.12*br)).toFixed(3)+')');pg.addColorStop(.45,'hsla('+H+',90%,60%,'+(a*.35*k).toFixed(3)+')');pg.addColorStop(1,'hsla('+H+',90%,55%,0)');ox.save();ox.translate(cx,yE);ox.scale(1,ry/rx);ox.translate(-cx,-yE);ox.fillStyle=pg;ox.fillRect(cx-rx,yE-rx,rx*2,rx*2);ox.restore()};
      pool(210,48,.5,64);pool(110,26,.7,76);pool(50,12,.9,90);
      var fg=ox.createRadialGradient(cx,yE,0,cx,yE,34);fg.addColorStop(0,'rgba(255,255,255,'+Math.min(1,.5*fl).toFixed(3)+')');fg.addColorStop(1,'hsla('+H+',100%,85%,0)');ox.fillStyle=fg;ox.fillRect(cx-36,yE-36,72,72);
      ox.globalCompositeOperation='source-over';
      // composite with heavy bloom + soft sharp layer
      bx.setTransform(1,0,0,1,0,0);bx.clearRect(0,0,bmc.width,bmc.height);bx.globalCompositeOperation='lighter';
      var K=beam.dp;
      bx.filter='blur('+(42*K)+'px)';bx.globalAlpha=1;bx.drawImage(off,0,0);
      bx.filter='blur('+(20*K)+'px)';bx.globalAlpha=.9;bx.drawImage(off,0,0);
      bx.filter='blur('+(9*K)+'px)';bx.globalAlpha=.55;bx.drawImage(off,0,0);
      bx.filter='none';bx.globalAlpha=1;
      // thin core line, kept soft
      bx.setTransform(K,0,0,K,0,0);bx.filter='blur('+(1.1*K)+'px)';
      // continuous core line with a soft shimmer travelling along it
      var cg=bx.createLinearGradient(0,y0,0,yE),sh=(t*.3)%1.4-.2;
      cg.addColorStop(0,'rgba(255,255,255,0)');cg.addColorStop(.2,'hsla('+H+',60%,92%,'+(.55*fl).toFixed(3)+')');cg.addColorStop(1,'rgba(255,255,255,'+Math.min(1,.95*fl).toFixed(3)+')');
      bx.fillStyle=cg;bx.fillRect(cx-.8,y0,1.6,yE-y0);
      var sg=bx.createLinearGradient(0,(sh-.25)*yE,0,(sh+.05)*yE);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(1,'rgba(255,255,255,'+(.55*k).toFixed(3)+')');bx.fillStyle=sg;bx.fillRect(cx-1.4,(sh-.25)*yE,2.8,.3*yE);
      bx.filter='none';bx.setTransform(1,0,0,1,0,0);
      // fine film grain dithers the glow
      if(gpat){bx.globalCompositeOperation='destination-out';bx.save();bx.translate((Math.random()*160)|0,(Math.random()*160)|0);bx.fillStyle=gpat;bx.globalAlpha=.14;bx.fillRect(-160,-160,bmc.width+320,bmc.height+320);bx.restore()}
      bx.globalAlpha=1;bx.globalCompositeOperation='source-over';
    };
    /* version B: field lines pulled up from the whole top of the avatar, as if the ball were a magnet */
    var strands=[],SN=420,qq,anc={x:0,y:0,R:60,rx:60,ry:60,ok:false},fc=0;
    for(qq=0;qq<SN;qq++){var th0=(Math.random()*2-1)*1.3;strands.push({th:th0,u:th0/1.3,ln:.5+.5*Math.random(),al:.3+.7*Math.random(),sp:.4+.8*Math.random(),ph:Math.random()*6.28,spr:.5+.5*Math.random()})}
    var anchor=function(){var sv=document.querySelector('.role.is-active .role__obj svg');if(!sv||!bmc)return;var r=sv.getBoundingClientRect(),cr=bmc.parentNode.getBoundingClientRect();if(!r.width)return;var nm=(document.querySelector('.role.is-active .role__pill')||{}).textContent||'',sc=r.width/120,P=nm==='Clinician'?[55,36,.183]:nm==='Administrator'?[53,58,.204]:[54,54,.169];anc.rx=P[0]*sc;anc.ry=P[1]*sc;anc.R=anc.rx;anc.x=r.left+r.width/2-cr.left;anc.y=r.top+r.height*P[2]-cr.top;anc.ok=true};
    var drawF=function(now){
      var t=now*.001,w=beam.w,h=beam.h,i,m;
      if(!beam.moving&&(!anc.ok||(fc++%30)===0))anchor();
      var ax=anc.ok?anc.x:w/2,ay=anc.ok?anc.y:h*.72,R=anc.ok?anc.R:70,H0=Math.min(ay-8,R*6);
      beam.hue+=(beam.target-beam.hue)*.035;beam.boost*=.96;
      var bo=beam.boost,H=beam.hue+8,br=.5+.5*Math.sin(t*1.1);
      ox.clearRect(0,0,w,h);ox.globalCompositeOperation='lighter';
      // volumetric haze above the ball
      var hz=ox.createRadialGradient(ax,ay-H0*.45,0,ax,ay-H0*.45,H0*.8);hz.addColorStop(0,'hsla('+H+',85%,60%,'+(.2+.04*br+bo*.12).toFixed(3)+')');hz.addColorStop(1,'hsla('+H+',85%,55%,0)');
      ox.save();ox.translate(ax,ay-H0*.45);ox.scale(.7,1);ox.translate(-ax,-(ay-H0*.45));ox.fillStyle=hz;ox.fillRect(ax-H0*1.4,ay-H0*1.4,H0*2.8,H0*1.8);ox.restore();
      ox.lineWidth=.6;ox.lineCap='round';
      for(i=0;i<SN;i++){
        var st=strands[i],th=st.th,sn=Math.sin(th),cs=Math.cos(th),au=Math.abs(st.u),len=H0*(.62+.38*st.ln);
        var x0=ax+R*sn,y0=ay+R*(1-cs)+1.5;
        var sw=Math.sin(t*.5*st.sp+st.ph)*4*(.4+au);
        var x1=ax+R*sn*1.03+sw*.3,y1=y0-len*.3;
        var x2=ax+st.u*R*1.15+sw*.8,y2=ay-len*.56;
        var x3=ax+st.u*R*4.8*st.spr*(1+.05*Math.sin(t*.6+st.ph))+sw*1.4,y3=ay-len;
        var a0=(.045+.13*st.al)*(.8+.2*Math.sin(t*st.sp*1.4+st.ph))*(1+bo*.9),hu=H+st.u*10;
        var g=ox.createLinearGradient(0,y0,0,y3);g.addColorStop(0,'hsla('+hu+',90%,88%,'+Math.min(1,a0*.7).toFixed(3)+')');g.addColorStop(.1,'hsla('+hu+',90%,84%,'+Math.min(1,a0*1.7).toFixed(3)+')');g.addColorStop(.4,'hsla('+hu+',88%,74%,'+Math.min(1,a0).toFixed(3)+')');g.addColorStop(.8,'hsla('+hu+',86%,70%,'+Math.min(1,a0*.55).toFixed(3)+')');g.addColorStop(1,'hsla('+hu+',85%,66%,0)');
        ox.strokeStyle=g;ox.beginPath();ox.moveTo(x0,y0);ox.bezierCurveTo(x1,y1,x2,y2,x3,y3);ox.stroke();
      }
      // glowing rim along the top edge of the ball, where the lines wrap around it
      var cy0=ay+R,rw=function(wd,al,l){var rg=ox.createLinearGradient(ax-R,0,ax+R,0);rg.addColorStop(0,'hsla('+H+',90%,'+l+'%,0)');rg.addColorStop(.28,'hsla('+H+',90%,'+l+'%,'+(al*.7).toFixed(3)+')');rg.addColorStop(.5,'rgba(255,255,255,'+Math.min(1,al).toFixed(3)+')');rg.addColorStop(.72,'hsla('+H+',90%,'+l+'%,'+(al*.7).toFixed(3)+')');rg.addColorStop(1,'hsla('+H+',90%,'+l+'%,0)');ox.strokeStyle=rg;ox.lineWidth=wd;ox.beginPath();ox.arc(ax,cy0,R+1,-2.55,-.59);ox.stroke()};
      var pk=1+bo*.5;rw(30,.3*pk*(.85+.15*br),66);rw(12,.5*pk,78);rw(3,.85*pk,92);
      var cg=ox.createRadialGradient(ax,ay+2,0,ax,ay+2,R*1.5);cg.addColorStop(0,'rgba(255,255,255,'+Math.min(1,.95+.05*br).toFixed(3)+')');cg.addColorStop(.22,'hsla('+H+',95%,84%,'+(.55*pk).toFixed(3)+')');cg.addColorStop(.6,'hsla('+H+',90%,66%,'+(.2*pk).toFixed(3)+')');cg.addColorStop(1,'hsla('+H+',90%,60%,0)');
      ox.save();ox.translate(ax,ay+2);ox.scale(1.25,.55);ox.translate(-ax,-(ay+2));ox.fillStyle=cg;ox.fillRect(ax-R*1.6,ay-R*1.6,R*3.2,R*3.2);ox.restore();
      // sandy sparkle along the rim
      for(i=0;i<160;i++){var an=-2.5+Math.random()*1.9,rr2=R+(Math.random()-.4)*14,spx=ax+Math.cos(an)*rr2,spy=cy0+Math.sin(an)*rr2,fade=Math.pow(Math.sin((an+2.5)/1.9*Math.PI),.7);ox.fillStyle='rgba(255,255,255,'+(Math.random()*.9*fade*pk).toFixed(3)+')';ox.fillRect(spx,spy,Math.random()<.2?1.6:1,1)}
      var kg=ox.createLinearGradient(0,ay+4,0,ay-H0*.7);kg.addColorStop(0,'rgba(255,255,255,.85)');kg.addColorStop(.5,'rgba(220,200,255,.35)');kg.addColorStop(1,'rgba(255,255,255,0)');ox.fillStyle=kg;ox.fillRect(ax-.6,ay-H0*.7,1.2,H0*.7+4);
      ox.globalCompositeOperation='source-over';
      bx.setTransform(1,0,0,1,0,0);bx.clearRect(0,0,bmc.width,bmc.height);bx.globalCompositeOperation='lighter';var K=beam.dp;
      bx.filter='blur('+(30*K)+'px)';bx.globalAlpha=.95;bx.drawImage(off,0,0);
      bx.filter='blur('+(10*K)+'px)';bx.globalAlpha=.75;bx.drawImage(off,0,0);
      bx.filter='blur('+(2.4*K)+'px)';bx.globalAlpha=.55;bx.drawImage(off,0,0);
      bx.filter='blur('+(.7*K)+'px)';bx.globalAlpha=.8;bx.drawImage(off,0,0);
      bx.filter='none';
      if(gpat){bx.globalCompositeOperation='destination-out';bx.save();bx.translate((Math.random()*160)|0,(Math.random()*160)|0);bx.fillStyle=gpat;bx.globalAlpha=.17;bx.fillRect(-160,-160,bmc.width+320,bmc.height+320);bx.restore()}
      bx.globalAlpha=1;bx.globalCompositeOperation='source-over';
    };
    beam.mode='fil';
    /* WebGL version: light shaft + subtle magnetic field wisps pulled toward the ball */
    var glc=document.getElementById('roleGL'),G=null,gp=null,gU={};
    function hsl2rgb(hh,ss,ll){hh=((hh%360)+360)%360/360;var a=ss*Math.min(ll,1-ll),f=function(n){var k=(n+hh*12)%12;return ll-a*Math.max(-1,Math.min(k-3,9-k,1))};return [f(0),f(8),f(4)]}
    if(glc){try{
      G=glc.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:false});
      var mk=function(t,src){var o=G.createShader(t);G.shaderSource(o,src);G.compileShader(o);if(!G.getShaderParameter(o,G.COMPILE_STATUS))throw new Error(G.getShaderInfoLog(o));return o};
      gp=G.createProgram();G.attachShader(gp,mk(G.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));G.attachShader(gp,mk(G.FRAGMENT_SHADER,document.getElementById('roleFS').textContent));G.linkProgram(gp);G.useProgram(gp);
      var bf=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,bf);G.bufferData(G.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),G.STATIC_DRAW);var at=G.getAttribLocation(gp,'a');G.enableVertexAttribArray(at);G.vertexAttribPointer(at,2,G.FLOAT,false,0,0);
      ['uRes','uDpr','uTime','uBoost','uA','uCol','uRev','uE'].forEach(function(n){gU[n]=G.getUniformLocation(gp,n)});
    }catch(e){G=null;beam.mode='laser';if(glc.parentNode)glc.parentNode.setAttribute('data-mode','laser');console.warn('WebGL beam unavailable, using canvas laser')}}
    var sizeG=function(){if(!G)return;var r=glc.parentNode.getBoundingClientRect(),dp=beam.gdp=Math.min(devicePixelRatio||1,2);glc.width=Math.max(1,r.width*dp);glc.height=Math.max(1,r.height*dp);G.viewport(0,0,glc.width,glc.height)};
    var drawG=function(now){
      if(!G)return;
      if(!beam.moving&&(!anc.ok||(fc++%30)===0))anchor();
      beam.hue+=(beam.target-beam.hue)*.035;beam.boost*=.96;
      var rgb=hsl2rgb(beam.hue+10,.85,.64),dp=beam.gdp||1;
      G.uniform2f(gU.uRes,glc.width,glc.height);G.uniform1f(gU.uDpr,dp);G.uniform1f(gU.uTime,now*.001);G.uniform1f(gU.uBoost,beam.boost);
      G.uniform3f(gU.uA,anc.ok?anc.x:beam.w/2,anc.ok?anc.y:beam.h*.72,anc.ok?anc.R:70);G.uniform2f(gU.uE,anc.rx,anc.ry);
      if(beam.vis&&!beam.started){beam.started=true;beam.revStart=now;beam.rev=0}
      if(beam.revStart){var kk=Math.min(1,(now-beam.revStart)/1150);beam.rev=kk<.5?4*kk*kk*kk:1-Math.pow(-2*kk+2,3)/2;if(kk>=1){beam.revStart=0;beam.rev=1;beam.boost=1.4}}
      G.uniform1f(gU.uRev,beam.rev);G.uniform3f(gU.uCol,rgb[0],rgb[1],rgb[2]);
      G.drawArrays(G.TRIANGLE_STRIP,0,4);
    };
    beam.mode=G?'gl':'laser';
    if(glc&&glc.parentNode)glc.parentNode.setAttribute('data-mode',beam.mode);
    var loopB=function(now){beam.amt+=(beam.amtT-beam.amt)*(beam.amtT>beam.amt?.045:.26);if(beam.pending&&beam.amt<.08){beam.pending=false;beam.hue=beam.target;beam.amt=1;beam.amtT=1;beam.rev=0;beam.revStart=now}var op=beam.amt.toFixed(3);bmc.style.opacity=op;if(glc)glc.style.opacity=op;if(beam.vis){if(beam.mode==='gl')drawG(now);else if(beam.mode==='fil')drawF(now);else drawB(now)}requestAnimationFrame(loopB)};
    sizeB();sizeG();addEventListener('resize',function(){sizeB();sizeG()});
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){beam.vis=e[0].isIntersecting},{threshold:0}).observe(roleObjs);else beam.vis=true;
    if(reduce){if(beam.mode==='gl')drawG(2000);else drawB(2000)}else requestAnimationFrame(loopB);
    [].slice.call(document.querySelectorAll('[data-beam]')).forEach(function(bt){bt.addEventListener('click',function(){beam.mode=bt.getAttribute('data-beam');if(beam.mode==='gl'&&!G)beam.mode='laser';glc&&glc.parentNode.setAttribute('data-mode',beam.mode);[].slice.call(document.querySelectorAll('[data-beam]')).forEach(function(x){x.classList.toggle('on',x===bt)});beam.boost=1})});
    beam.target=ROLES[ract].hue;beam.hue=beam.target;
  }

}

/* ======================= INTERACTIVE DOT PATTERN ======================= */
function DotField(host){
  var cv=document.createElement('canvas');cv.className='dots';cv.setAttribute('aria-hidden','true');host.insertBefore(cv,host.firstChild);
  var ctx=cv.getContext('2d'),SP=parseFloat(host.getAttribute('data-dot-sp')||11),R=110,tint=(host.getAttribute('data-dot-color')||'255,255,255').split(',').map(Number);
  var w=0,h=0,dpr=1,cols=0,rows=0,mx=-999,my=-999,pin=false,inf=0,ripples=[],vis=false,raf=0,t0=performance.now(),last=0;
  function size(){var r=host.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;cv.width=Math.max(1,w*dpr);cv.height=Math.max(1,h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);cols=Math.ceil(w/SP)+1;rows=Math.ceil(h/SP)+1}
  var stat=host.hasAttribute('data-dot-idle');
  function draw(now,still){
    ctx.clearRect(0,0,w,h);
    var t=still?0:(now-t0)*.001,i,j,q,x,y,dx,dy,d,k,ox,oy,rr,a,m,rp,age,rd,wv,mix,live=ripples.length>0,NB=6,bk=[],bi;
    for(bi=0;bi<NB;bi++)bk.push(new Path2D());
    inf+=((pin?1:0)-inf)*.14;
    for(i=0;i<cols;i++)for(j=0;j<rows;j++){
      x=i*SP+8;y=j*SP+8;dx=x-mx;dy=y-my;d=Math.sqrt(dx*dx+dy*dy);
      k=inf*Math.max(0,1-d/R);k=k*k*(3-2*k);
      ox=0;oy=0;rr=.8;m=0;
      var busyDot=k>.001;
      if(live&&!busyDot){for(q=0;q<ripples.length;q++){rp=ripples[q];age=(now-rp.t)/1200;if(age<1&&Math.abs(Math.hypot(x-rp.x,y-rp.y)-age*560)<110){busyDot=true;break}}}
      if(!busyDot){
        // idle dot: bucketed so one fill draws thousands
        bi=(still||stat)?2:Math.min(NB-1,Math.floor((.5+.5*Math.sin(t*.8+i*.35+j*.28))*NB));
        bk[bi].moveTo(x+rr,y);bk[bi].arc(x,y,rr,0,TAU);
        continue;
      }
      a=.10+((still||stat)?0:.02*Math.sin(t*.8+i*.35+j*.28));
      if(k>.001){var push=k*7/(d||1);ox=dx*push;oy=dy*push;rr+=k*1.9;a+=k*.82;m=k*1.2}
      if(live){for(q=0;q<ripples.length;q++){rp=ripples[q];age=(now-rp.t)/1200;if(age>=1)continue;rd=Math.hypot(x-rp.x,y-rp.y);wv=Math.exp(-Math.pow(rd-age*560,2)/(2*36*36))*(1-age);if(wv>.01){rr+=wv*2.4;a+=wv*.75;m=Math.max(m,Math.min(1,wv*1.4));ox+=(x-rp.x)/(rd||1)*wv*5;oy+=(y-rp.y)/(rd||1)*wv*5}}}
      mix=Math.min(1,m);
      ctx.fillStyle='rgba('+Math.round(255+(tint[0]-255)*mix)+','+Math.round(255+(tint[1]-255)*mix)+','+Math.round(255+(tint[2]-255)*mix)+','+Math.min(a,1).toFixed(3)+')';
      ctx.beginPath();ctx.arc(x+ox,y+oy,rr,0,TAU);ctx.fill();
    }
    for(bi=0;bi<NB;bi++){ctx.fillStyle='rgba(255,255,255,'+(.08+bi*.0125).toFixed(3)+')';ctx.fill(bk[bi])}
    if(live)ripples=ripples.filter(function(r){return now-r.t<1200});
  }
  function loop(now){
    raf=requestAnimationFrame(loop);
    if(!vis)return;
    var busy=pin||ripples.length||inf>.01;
    if(!busy&&(stat||now-last<90))return;           // idle: ~11 fps for the faint shimmer
    last=now;draw(now,false);
  }
  function rel(e){var r=host.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top}
  host.addEventListener('pointermove',function(e){rel(e);pin=true});
  host.addEventListener('pointerleave',function(){pin=false});
  host.addEventListener('pointerdown',function(e){rel(e);ripples.push({x:mx,y:my,t:performance.now()})});
  host._ripple=function(x,y){ripples.push({x:x,y:y,t:performance.now()})};
  size();draw(performance.now(),true);
  if(reduce)return;
  if('ResizeObserver' in window)new ResizeObserver(function(){size();draw(performance.now(),true)}).observe(host);
  else addEventListener('resize',size);
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting},{threshold:0}).observe(host);else vis=true;
  raf=requestAnimationFrame(loop);
}
[].slice.call(document.querySelectorAll('[data-dots]')).forEach(DotField);

/* ======================= 09  LIVE DEMO (ask the chart) ======================= */
var dcard=document.getElementById('dcard');
if(dcard){
  var QA=[
   {chip:'Why was Bed 04 flagged?',q:'Q. Why was Bed 04 flagged?',meta:'Ward A · Bed 04 · Alert opened 2 min ago',lab:'Best answer from the chart',
    a:'Beat-to-beat timing has been irregular for 12 minutes, with no consistent P waves, and breathing is up from 14 to 26 a minute. Review suggested. A clinician decides next steps.',
    src:[['ecg','ECG, lead II','Bed 04 · live, 12 min'],['doc','Handover note','Night nurse · 09:40']],
    viz:[['Beat timing','Irregular for 12 min',.86],['P waves','None consistent',.7],['Breathing','14 to 26 per min',.9]]},
   {chip:'What changed since the last round?',q:'Q. What changed since the last round?',meta:'Ward A · Bed 04 · Compared with the 06:00 round',lab:'Compared with the last round',
    a:'Heart rate rose from 76 to 98, oxygen dipped from 97% to 91%, and breathing quickened. Everything else is within this patient\'s usual range.',
    src:[['ecg','Vitals trend','Last 6 hours'],['doc','Round note','Morning round · 06:00']],
    viz:[['Heart rate','76 to 98 bpm',.78,'up'],['SpO\u2082','97 to 91 %',.4,'down'],['Resp rate','14 to 26 per min',.9,'up']]},
   {chip:'Who has seen this alert?',q:'Q. Who has seen this alert?',meta:'Ward A · Bed 04 · Alert log',lab:'From the alert log',
    a:'The night nurse opened it at 10:12 and the on-call clinician was notified at 10:13. It stays open until someone records a decision.',
    src:[['doc','Alert log','Bed 04 · today'],['ecg','Escalation rule','Ward A · on call']],
    steps:[['10:12','Night nurse opened it','done'],['10:13','On-call clinician notified','done'],['After 10 min','Ward lead alerted if still open','next']]}
  ];
  var aq=document.getElementById('aQ'),aMeta=document.getElementById('aMeta'),aLab=document.getElementById('aLab'),aA=document.getElementById('aA'),aSrc=document.getElementById('aSrc'),aViz=document.getElementById('aViz'),assist=document.getElementById('assist'),chipsEl=document.getElementById('dChips'),cur=-1,typer=0,autoT=null,lastUser=0,dHover=false,dVis=false,chips=[];
  document.getElementById('assistAv').innerHTML=AV('nurse',{hi:'255,226,244',mid:'236,130,214',deep:'128,52,160',bounce:'214,160,255'},46);
  var botEl=document.getElementById('assistAv');botEl.classList.add('bot');
  var curEl=document.createElement('div');curEl.className='dcur';curEl.innerHTML='<svg width="22" height="26" viewBox="0 0 22 26" fill="none"><path d="M2 1l17 12-7.4 1.4L15.4 23l-3.6 1.6-3.7-8.4L2 21z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>';dcard.appendChild(curEl);
  QA.forEach(function(it,i){var b=document.createElement('button');b.type='button';b.className='dchip';b.textContent=it.chip;b.addEventListener('click',function(){lastUser=Date.now();show(i)});chipsEl.appendChild(b);chips.push(b)});
  function icon(k){return k==='ecg'?'<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 8h3l2-5 3 10 2-5h4"/></svg>':'<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"><path d="M3 1h7l3 3v11H3zM10 1v3h3"/></svg>'}
  function type(text){
    clearTimeout(typer);
    if(reduce){aA.textContent=text;return}
    var n=0;aA.innerHTML='<span class="cur"></span>';
    (function tick(){n+=3;aA.innerHTML=text.slice(0,n).replace(/&/g,'&amp;').replace(/</g,'&lt;')+(n<text.length?'<span class="cur"></span>':'');if(n<text.length)typer=setTimeout(tick,12);else botEl.classList.remove('think')})();
  }
  function show(i){
    if(i===cur)return;
    var it=QA[i];cur=i;
    chips.forEach(function(c,k){c.classList.toggle('is-active',k===i)});
    assist.classList.add('swap');
    setTimeout(function(){
      aMeta.textContent=it.meta;aq.textContent=it.q;aLab.textContent=it.lab;
      aSrc.innerHTML=it.src.map(function(s,k){return '<div class="src"><span class="src__ic" style="background:linear-gradient(135deg,rgba('+(k?B:P)+',.9),rgba('+U+',.6))">'+icon(s[0])+'</span><span><b>'+s[1]+'</b><small>'+s[2]+'</small></span></div>'}).join('');
      aViz.innerHTML=(it.viz||[]).map(function(v,k){return '<div class="vz'+(v[3]?' vz--'+v[3]:'')+'" style="--d:'+(k*.12)+'s;--w:'+Math.round(v[2]*100)+'%"><small>'+v[0]+'</small><b>'+v[1]+(v[3]?' <em>'+(v[3]==='up'?'\u25B2':'\u25BC')+'</em>':'')+'</b><span class="vz__bar"><i></i></span></div>'}).join('')||(it.steps||[]).map(function(v,k){return '<div class="vz vz--step vz--'+v[2]+'" style="--d:'+(k*.2)+'s"><small>'+v[0]+'</small><b>'+v[1]+'</b><span class="vz__dot"></span></div>'}).join('');
      assist.classList.remove('swap');botEl.classList.add('think');type(it.a);
      if(dcard._ripple){var r=assist.getBoundingClientRect(),h=dcard.getBoundingClientRect();dcard._ripple(r.left-h.left+r.width/2,r.top-h.top+r.height/2)}
    },reduce?0:240);
  }
  chipsEl.addEventListener('mouseenter',function(){dHover=true});chipsEl.addEventListener('mouseleave',function(){dHover=false});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){var was=dVis;dVis=e[0].isIntersecting;if(dVis&&!was&&!reduce&&!running&&!dHover&&Date.now()-lastUser>8000)setTimeout(function(){if(dVis&&!running)cycle()},500)},{threshold:.08}).observe(dcard);else dVis=true;
  /* prototype: a cursor moves to the next question, clicks it, and the assistant answers */
  var running=false;
  function cycle(){
    running=true;setTimeout(function(){running=false},1700);
    var n=(cur+1)%QA.length,hb=dcard.getBoundingClientRect(),cb=chips[n].getBoundingClientRect(),ab=assist.getBoundingClientRect();
    curEl.style.transition='none';curEl.style.opacity='0';curEl.style.transform='translate('+(ab.left-hb.left+ab.width*.78)+'px,'+(ab.top-hb.top+ab.height*.55)+'px)';
    void curEl.offsetWidth;
    curEl.style.transition='transform .6s cubic-bezier(.45,.05,.2,1),opacity .25s';curEl.style.opacity='1';
    curEl.style.transform='translate('+(cb.left-hb.left+cb.width*.5)+'px,'+(cb.top-hb.top+cb.height*.55)+'px)';
    setTimeout(function(){curEl.classList.add('press');chips[n].classList.add('press')},640);
    setTimeout(function(){curEl.classList.remove('press');chips[n].classList.remove('press');show(n)},780);
    setTimeout(function(){curEl.style.transform='translate('+(cb.left-hb.left+cb.width*.5+60)+'px,'+(cb.top-hb.top-30)+'px)';curEl.style.opacity='0'},1250);
  }
  if(!reduce){autoT=setInterval(function(){if(dVis&&!dHover&&!running&&Date.now()-lastUser>6000)cycle()},3200);setTimeout(function(){if(dVis&&!dHover&&!running)cycle()},1000)}
  show(0);
}

/* ======================= SEPARATOR: laser sweep between FAQ and CTA ======================= */
(function(){
  /* FAQ help card: the same assistant bot as the demo, plus a small live-chat variation */
  var PB={hi:'255,226,244',mid:'236,130,214',deep:'128,52,160',bounce:'214,160,255'};
  var a=document.getElementById('faqBotA'),b=document.getElementById('faqBotB'),art=document.getElementById('faqArt');
  if(a)a.innerHTML=AV('nurse',PB,56);if(b)b.innerHTML='<svg viewBox="0 0 80 80" width="56" height="56" aria-hidden="true" style="display:block;overflow:visible"><circle cx="40" cy="42" r="32" fill="#E0066F"/><g class="eyes"><g class="blink" fill="#fff"><ellipse cx="29" cy="39" rx="5" ry="8"/><ellipse cx="51" cy="39" rx="5" ry="8"/></g></g></svg>';if(art)art.innerHTML=RART('link','244,4,127');
  var chat=document.getElementById('faqChat'),form=document.getElementById('chatForm'),field=document.getElementById('chatField'),body=document.getElementById('chatBody'),busy=false,tm=0;
  var KB=[
   {k:['replace','judgment','judgement','decide','decision','doctor','clinician','nurse','automat','instead','autonomous'],a:'No. Corevia highlights what deserves attention and shows why. A clinician always decides what happens next, and every decision is recorded.'},
   {k:['connect','integrat','system','ehr','emr','record','hl7','fhir','api','software','existing','tools'],a:'It connects through standard healthcare data links, so your teams keep the tools they already use. There is no rip and replace.'},
   {k:['store','stored','where','region','host','cloud','location','encrypt','privacy','secure','security','safe','gdpr','hipaa'],a:'Patient data stays in the region you choose, encrypted in transit and at rest. It is never sold or shared.'},
   {k:['train','model','learn','use our data','used'],a:'No. Your patient data is never used to train models for anyone else.'},
   {k:['regulat','device','diagnos','fda','ce mark','approval','certif','classif','medical device','compliance'],a:'Corevia is designed to support clinicians and does not diagnose. How it is classified depends on the region and the use, and we walk through our position with your team.'},
   {k:['long','time','set up','setup','start','live','weeks','deploy','rollout','implement','pilot','trial','ward'],a:'Most teams start with a single ward and are live within a few weeks. We agree the plan with you in the demo.'},
   {k:['price','cost','pricing','fee','quote','budget','licen','expens','cheap','how much'],a:'Pricing follows the number of wards and beds. We share a clear quote after the demo, with no surprises.'},
   {k:['demo','book','talk','contact','sales','call','meeting','speak'],a:'You can book a short guided demo, or write to hello@corevia.example and our team will reply within one working day.'},
   {k:['alert','flag','review','suggest','warn','notif'],a:'Alerts show what changed and why, and stay open until a clinician records a decision. Nothing is acted on automatically.'},
   {k:['train staff','staff','learn to use','onboard','teach','support','help'],a:'We train your teams during the first weeks, and our clinical team stays on hand afterwards.'}
  ];
  function answer(q){
    q=q.toLowerCase();var best=null,bs=0;
    KB.forEach(function(e){var sc=0;e.k.forEach(function(w){if(q.indexOf(w)>-1)sc+=w.length>4?2:1});if(sc>bs){bs=sc;best=e}});
    return best?best.a:'I am not sure about that one. Our clinical team can answer it, just write to hello@corevia.example.';
  }
  function bubble(txt,me){var p=document.createElement('p');p.className='chat__bubble'+(me?' me':'');p.textContent=txt||'';body.appendChild(p);while(body.children.length>4)body.removeChild(body.firstChild);return p}
  if(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();var q=field.value.trim();if(!q||busy)return;busy=true;field.value='';var sg=document.getElementById('chatSug');if(sg)sg.hidden=true;
      bubble(q,true);
      var d=document.createElement('p');d.className='chat__bubble dots';d.innerHTML='<i></i><i></i><i></i>';body.appendChild(d);
      var txt=answer(q);
      tm=setTimeout(function(){
        body.removeChild(d);var p=bubble('',false);
        if(reduce){p.textContent=txt;busy=false;return}
        var n=0;(function t(){n+=2;p.textContent=txt.slice(0,n);if(n<txt.length)tm=setTimeout(t,16);else busy=false})();
      },reduce?0:700);
    });
  }
  [].slice.call(document.querySelectorAll('#chatSug button')).forEach(function(sb){sb.addEventListener('click',function(){field.value=sb.textContent;form.dispatchEvent(new Event('submit',{cancelable:true}))})});
  [].slice.call(document.querySelectorAll('[data-faqv]')).forEach(function(bt){bt.addEventListener('click',function(){
    var v=bt.getAttribute('data-faqv');[].slice.call(document.querySelectorAll('[data-faqv]')).forEach(function(x){x.classList.toggle('on',x===bt)});
    [].slice.call(document.querySelectorAll('.faq__help')).forEach(function(c){c.hidden=c.getAttribute('data-v')!==v});
    if(v==='b'&&field)setTimeout(function(){try{field.focus({preventScroll:true})}catch(e){}},50);
  })});
})();
(function(){
  var cv=document.getElementById('sepCanvas');if(!cv)return;
  var cx=cv.getContext('2d'),off=document.createElement('canvas'),ox=off.getContext('2d'),W=0,H=0,dp=1,vis=false,dust=[],i;
  for(i=0;i<44;i++)dust.push({o:Math.random(),y:(Math.random()-.5)*28,a:.25+Math.random()*.6,s:.6+Math.random()*1.4});
  function size(){var r=cv.getBoundingClientRect();dp=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=off.width=Math.max(1,W*dp);cv.height=off.height=Math.max(1,H*dp);ox.setTransform(dp,0,0,dp,0,0)}
  function ss(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
  function draw(now,still){
    var t=now*.001,f=still?.46:(t%4.4)/4.4,ef=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2,hx=W*(-.04+1.08*ef),y=H/2,al=still?1:ss(0,.07,f)*(1-ss(.93,1,f)),breathe=.85+.15*Math.sin(t*1.4);
    ox.clearRect(0,0,W,H);
    var g=ox.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(180,140,255,0)');g.addColorStop(.12,'rgba(180,140,255,'+(.35*breathe).toFixed(3)+')');g.addColorStop(.5,'rgba(200,170,255,'+(.5*breathe).toFixed(3)+')');g.addColorStop(.88,'rgba(180,140,255,'+(.35*breathe).toFixed(3)+')');g.addColorStop(1,'rgba(180,140,255,0)');
    ox.fillStyle=g;ox.fillRect(0,y-.5,W,1);
    var tl=Math.min(W*.35,hx+20),t2=ox.createLinearGradient(hx-tl,0,hx,0);t2.addColorStop(0,'rgba(244,4,127,0)');t2.addColorStop(1,'rgba(255,170,230,'+(.95*al).toFixed(3)+')');ox.fillStyle=t2;ox.fillRect(hx-tl,y-1,tl,2);
    var hd=ox.createRadialGradient(hx,y,0,hx,y,15);hd.addColorStop(0,'rgba(255,255,255,'+al.toFixed(3)+')');hd.addColorStop(1,'rgba(255,160,230,0)');ox.fillStyle=hd;ox.fillRect(hx-18,y-18,36,36);
    for(i=0;i<dust.length;i++){var d=dust[i],px=hx-d.o*W*.25,py=y+d.y*(.4+d.o);ox.fillStyle='rgba(255,200,240,'+(d.a*(1-d.o)*al*(.6+.4*Math.sin(t*3+i))).toFixed(3)+')';ox.fillRect(px,py,d.s,d.s)}
    cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.globalCompositeOperation='lighter';
    cx.filter='blur('+(16*dp)+'px)';cx.globalAlpha=.9;cx.drawImage(off,0,0);
    cx.filter='blur('+(5*dp)+'px)';cx.globalAlpha=.8;cx.drawImage(off,0,0);
    cx.filter='none';cx.globalAlpha=1;cx.drawImage(off,0,0);
    cx.globalCompositeOperation='source-over';
  }
  function loop(now){requestAnimationFrame(loop);if(vis)draw(now,false)}
  size();draw(0,true);
  addEventListener('resize',function(){size();draw(0,true)});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting},{threshold:0}).observe(cv);else vis=true;
  if(!reduce)requestAnimationFrame(loop);
})();
})();
