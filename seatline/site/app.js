// Data first: add a hall, a show or a new kind of event here and the whole flow works with it.
const VENUES={
 bcity:{name:'Star Cineplex, Bashundhara City',area:'Panthapath',halls:['Hall 1','Hall 3'],spec:{kind:'cinema',rows:13,cols:22,vip:2,rake:.36,price:[400,550,1000]}},
 sony:{name:'Star Cineplex, Sony Square',area:'Mirpur 2',halls:['Hall 2','Hall 3'],spec:{kind:'cinema',rows:11,cols:18,vip:2,rake:.38,price:[400,450,1000]}},
 sks:{name:'Star Cineplex, SKS Tower',area:'Mohakhali',halls:['Hall 1','Hall 2'],spec:{kind:'cinema',rows:9,cols:16,vip:3,rake:.4,price:[400,500,1000]}},
 centre:{name:'Star Cineplex, Centrepoint',area:'Uttara',halls:['Hall 1','Hall 4'],spec:{kind:'cinema',rows:12,cols:20,vip:2,rake:.36,price:[400,550,1000]}},
 jamuna:{name:'Blockbuster Cinemas, Jamuna Future Park',area:'Kuril',halls:['Hall 5','Hall 6'],spec:{kind:'cinema',rows:15,cols:26,vip:2,rake:.36,price:[350,500,900]}},
 iccb:{name:'ICCB Expo Zone',area:'Purbachal Express Highway',spec:{kind:'concert',w:56,d:56,h:15,stage:24,side:6,foh:36.6,roof:'truss',pit:{id:'PIT',name:'Fan pit',z:5.2,w:24,d:7.5,n:260,price:3500},blocks:[
  {id:'A1',name:'Floor A1',x:-11,z:15,cols:14,rows:9,tier:2,price:4000},{id:'A2',name:'Floor A2',x:0,z:15,cols:14,rows:9,tier:2,price:4500},{id:'A3',name:'Floor A3',x:11,z:15,cols:14,rows:9,tier:2,price:4000},
  {id:'B1',name:'Floor B1',x:-11,z:26.5,cols:14,rows:9,tier:1,price:3000},{id:'B2',name:'Floor B2',x:0,z:26.5,cols:14,rows:9,tier:1,price:3000},{id:'B3',name:'Floor B3',x:11,z:26.5,cols:14,rows:9,tier:1,price:3000},
  {id:'L1',name:'Left stand 1',x:-19.5,z:13,ry:-1.2,cols:16,rows:8,rake:.42,y:1.2,tier:0,price:2000},{id:'L2',name:'Left stand 2',x:-20.5,z:26,ry:-1.2,cols:16,rows:8,rake:.42,y:1.2,tier:0,price:1500},
  {id:'R1',name:'Right stand 1',x:19.5,z:13,ry:1.2,cols:16,rows:8,rake:.42,y:1.2,tier:0,price:2000},{id:'R2',name:'Right stand 2',x:20.5,z:26,ry:1.2,cols:16,rows:8,rake:.42,y:1.2,tier:0,price:1500},
  {id:'C1',name:'Rear stand 1',x:-11.5,z:39,cols:16,rows:9,rake:.45,y:1.4,tier:0,price:1500},{id:'C2',name:'Rear stand 2',x:0,z:39,cols:16,rows:9,rake:.45,y:1.4,tier:0,price:1500},{id:'C3',name:'Rear stand 3',x:11.5,z:39,cols:16,rows:9,rake:.45,y:1.4,tier:0,price:1500}]}},
 aloki:{name:'Aloki',area:'Tejgaon Link Road',spec:{kind:'concert',w:36,d:34,h:11.5,stage:15,side:3.6,foh:19.6,roof:'arch',pit:{id:'PIT',name:'Standing',z:4.8,w:16,d:5.5,n:130,price:2000},blocks:[
  {id:'A1',name:'Floor left',x:-6,z:12.4,cols:15,rows:7,tier:2,price:3000},{id:'A2',name:'Floor right',x:6,z:12.4,cols:15,rows:7,tier:2,price:3000},
  {id:'D1',name:'Deck left',x:-10.6,z:23,cols:13,rows:7,rake:.45,y:1.1,tier:1,price:1800},{id:'D2',name:'Deck centre',x:0,z:23,cols:16,rows:7,rake:.45,y:1.1,tier:1,price:2200},{id:'D3',name:'Deck right',x:10.6,z:23,cols:13,rows:7,rake:.45,y:1.1,tier:1,price:1800}]}}
};
const HALLS=['bcity','sony','sks','centre','jamuna'];
const SHOWS=[
 {id:'monks',kind:'film',en:'Design Monks Movie',meta:'Drama, 2 h 14 min, 2D',line:'A quiet studio takes on the one brief nobody else would touch.'},
 {id:'dev',kind:'film',en:'Dev Monks Creation',meta:'Sci-fi, 2 h 02 min, 3D',plus:100,line:'They built it overnight. By morning it was building them.'},
 {id:'ferry',kind:'film',en:'The Last Ferry',meta:'Thriller, 1 h 58 min, 2D',line:'The night boat leaves with one passenger too many.'},
 {id:'monsoon',kind:'film',en:'Monsoon Protocol',meta:'Mystery, 2 h 21 min, 3D',plus:100,line:'The rain over Dhaka has started answering back.'},
 {id:'live',kind:'concert',en:'Design Monks Live',meta:'Orchestral pop',line:'The whole album, start to finish, with a twelve-piece string section.',gigs:[['iccb',9,'19:00']]},
 {id:'sessions',kind:'concert',en:'Dev Monks Sessions',meta:'Late-night jazz and electronics',line:'Two sets, one long interval, and a horn section that never sits down.',gigs:[['aloki',16,'18:30'],['iccb',30,'18:00']]},
 {id:'floor',kind:'concert',en:'Fourteenth Floor',meta:'Alternative rock',line:'Loud guitars, no backing track. Doors open two hours before.',gigs:[['aloki',23,'19:30']]}
];
const EXTRAS=[
 {id:'pop',cat:'Snacks',name:'Popcorn, large',price:250,k:'film'},{id:'cha',cat:'Snacks',name:'Masala tea',price:80},{id:'roll',cat:'Snacks',name:'Chicken roll',price:180},{id:'drink',cat:'Snacks',name:'Cold drink',price:120,k:'film'},
 {id:'tee',cat:'Merch',name:'Tour T-shirt',price:900,k:'concert'},{id:'car',cat:'Getting home',name:'Car, waiting at the gate',price:450},{id:'cng',cat:'Getting home',name:'CNG, waiting at the gate',price:250},{id:'park',cat:'Getting home',name:'Parking spot',price:100}
];
const FEE=20,HOLD=480,MAX=8;
{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),tk=n=>'Tk '+n.toLocaleString('en-IN');
const DAY=864e5,base=new Date();base.setHours(0,0,0,0);const dayAt=n=>{const d=new Date(base);d.setDate(d.getDate()+n);return d},fmtDay=(n,o={weekday:'short',day:'numeric',month:'short'})=>dayAt(n).toLocaleDateString('en-GB',o),nextFri=n=>{let k=n;while(dayAt(k).getDay()!=5)k++;return k};
const clock=t=>{let[h,m]=t.split(':').map(Number);return`${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'am':'pm'}`};
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt();h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return(h>>>0)/4294967296};
SHOWS.forEach(s=>s.gigs&&(s.gigs=s.gigs.map(([v,d,t])=>({v,d:nextFri(d),t}))));
const show=i=>SHOWS.find(s=>s.id==i),films=SHOWS.filter(s=>s.kind=='film'),gigs=SHOWS.filter(s=>s.kind=='concert');
const S={kind:'film',ev:'monks',venue:'bcity',day:0,time:'',step:'home',sel:[],extras:{},pay:'bKash',phone:'',party:2,until:0};
let tickets=[];try{tickets=JSON.parse(localStorage.getItem('ashon.tickets')||'[]')}catch(e){}
const saveT=()=>{try{localStorage.setItem('ashon.tickets',JSON.stringify(tickets))}catch(e){}};
const times=(ev,v,d)=>{const all=['11:15','14:00','16:45','19:30','22:00'],now=new Date(),off=Math.floor(hash(ev+v)*4)*5;return all.filter((_,i)=>hash(ev+v+i)>.22||i==3).map(t=>{let[h,m]=t.split(':').map(Number);m+=off;return String(h+(m/60|0)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}).filter(t=>d>0||t>String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'))};
const firstDay=()=>times(S.ev,S.venue,0).length?0:1;
const keyOf=(x=S)=>`${x.ev}|${x.venue}|${dayAt(x.day).toDateString()}|${x.time}`,fill=()=>.1+hash(keyOf())*.28;
const taken=s=>{const k=keyOf();if(tickets.some(t=>t.key==k&&t.ids.includes(s.id)))return true;if(s.ga)return false;const f=fill(),g=Math.floor(s.num/2+(s.r%2)*.5);return hash(k+s.sec+s.row+'g'+g)<f*(s.tier==2&&show(S.ev).kind=='film'?.75:1)};
const plus=()=>show(S.ev).plus||0,priceOf=s=>s.price+plus();
const where=(x=S)=>VENUES[x.venue].name,hallName=()=>{const h=VENUES[S.venue].halls;return h?h[Math.floor(hash(S.ev+S.time)*h.length)]:''};
const seatName=s=>s.ga?`${VENUES[S.venue].spec.pit.name} ${s.num}`:s.sec=='hall'?s.id:`${s.sec}-${s.row}${s.num}`;
const seat=i=>Stage.ok?Stage.room.seats.find(s=>s.id==i):flatSeats().find(s=>s.id==i);
let flatCache={};function flatSeats(){const k=keyOf();if(flatCache.k==k)return flatCache.l;const sp=VENUES[S.venue].spec,l=[],L=i=>String.fromCharCode(65+i);if(sp.kind=='cinema')for(let r=0;r<sp.rows;r++){const v=r>=sp.rows-sp.vip,n=v?Math.max(4,Math.floor(sp.cols*.62/1.02)-1):sp.cols,t=v?2:r>=sp.rows*.42?1:0;for(let c=1;c<=n;c++)l.push({id:L(r)+c,row:L(r),num:c,r,sec:'hall',tier:t,price:sp.price[t]})}else{for(let i=1;i<25;i++)l.push({id:'PIT-'+i,ga:1,row:'Standing',num:i,r:0,sec:'PIT',tier:3,price:sp.pit.price});sp.blocks.forEach(b=>{for(let r=0;r<b.rows;r++)for(let c=1;c<=b.cols;c++)l.push({id:`${b.id}-${L(r)}${c}`,row:L(r),num:c,r,sec:b.id,tier:b.tier,price:b.price})})}l.forEach(s=>s.taken=taken(s));flatCache={k,l};return l}
const allSeats=()=>Stage.ok?Stage.room.seats:flatSeats(),sections=()=>{const sp=VENUES[S.venue].spec;return sp.kind=='cinema'?[]:[{...sp.pit,ga:1},...sp.blocks].map(b=>({...b,list:allSeats().filter(s=>s.sec==b.id)}))};
let toastT;function toast(m){$('toast').textContent=m;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,3600)}

/* the room behind the page */
let loaded='';function loadRoom(force){const k=keyOf();if(!Stage.ok||(k==loaded&&!force))return;loaded=k;const s=show(S.ev);Stage.load(VENUES[S.venue].spec,{taken,art:S.ev,title:s.en});Stage.select(S.sel)}

/* quick booking on the first screen */
const opt=(v,l,on)=>`<option value="${v}"${on?' selected':''}>${esc(l)}</option>`;
function quick(){const f=S.kind=='film',s=show(S.ev);$('tabF').setAttribute('aria-pressed',f);$('tabC').setAttribute('aria-pressed',!f);
 $('qShow').innerHTML=(f?films:gigs).map(x=>opt(x.id,x.en,x.id==S.ev)).join('');
 $('qWhere').innerHTML=f?HALLS.map(v=>opt(v,VENUES[v].name,v==S.venue)).join(''):s.gigs.map((g,i)=>opt(i,VENUES[g.v].name,g.v==S.venue)).join('');
 $('qDay').innerHTML=f?[0,1,2,3,4,5,6].filter(d=>times(S.ev,S.venue,d).length).map(d=>opt(d,d==0?'Today':d==1?'Tomorrow':fmtDay(d),d==S.day)).join(''):opt(S.day,fmtDay(S.day),1);
 const ts=f?times(S.ev,S.venue,S.day):[S.time];$('qTime').innerHTML=ts.map(t=>opt(t,clock(t),t==S.time)).join('')}
function fix(){const s=show(S.ev);if(s.kind=='concert'){const g=s.gigs.find(g=>g.v==S.venue)||s.gigs[0];S.venue=g.v;S.day=g.d;S.time=g.t}else{if(!HALLS.includes(S.venue))S.venue='bcity';let ts=times(S.ev,S.venue,S.day);if(!ts.length||S.day>6){S.day=firstDay();ts=times(S.ev,S.venue,S.day)}if(!ts.includes(S.time))S.time=ts.find(t=>t>'18')||ts[0]}}
function change(o,keep){const old=keyOf();Object.assign(S,o);S.kind=show(S.ev).kind;fix();if(keyOf()!=old){S.sel=[];S.until=0;S.extras={}}quick();filmTimes();}
$('tabF').onclick=()=>change({ev:'monks',venue:'bcity',day:0,time:''});$('tabC').onclick=()=>change({ev:'live'});
$('qShow').onchange=e=>change({ev:e.target.value});$('qWhere').onchange=e=>change(S.kind=='film'?{venue:e.target.value}:{venue:show(S.ev).gigs[e.target.value].v});$('qDay').onchange=e=>change({day:+e.target.value,time:''},1);$('qTime').onchange=e=>change({time:e.target.value},1);
const sheet=v=>$('quick').classList.toggle('up',v);$('qGo').onclick=()=>{sheet(false);open()};$('qOpen').onclick=()=>sheet(true);$('qX').onclick=()=>sheet(false);$('navGo').onclick=()=>open();

/* films: a wall of panels, and a pop-up with every hall and time */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,A='<svg class="ar" viewBox="0 0 16 16"><path d="M3 13L13 3M5 3h8v8"/></svg>',EASE='cubic-bezier(.16,1,.3,1)';
let fDay=0,fVen='bcity';if(!films.some(f=>times(f.id,fVen,0).length))fDay=1;
$('films').innerHTML=films.map((f,i)=>`<article data-f="${f.id}"${i?'':' class="on"'}><img src="img/${f.id}.webp" alt="" style="object-position:${FOCUS[f.id]*100}% 50%"><div class="shade"></div><div class="cap"><h3>${f.en}</h3><div class="more"><p>${f.line}</p><p class="meta">${f.meta}</p><div class="times" id="t-${f.id}"></div><button class="all" data-open="${f.id}">All halls and times ${A}</button></div></div></article>`).join('');
$('fWhere').innerHTML=HALLS.map(v=>opt(v,VENUES[v].name)).join('');
const dayBtns=()=>[0,1,2,3,4,5,6].map(d=>`<button data-d="${d}" aria-pressed="${d==fDay}"><b>${fmtDay(d,{day:'numeric'})}</b>${d==0?'Today':fmtDay(d,{weekday:'short'})}</button>`).join('');
const timeBtns=(f,v,d)=>{const ts=times(f,v,d);return ts.length?ts.map(t=>`<button data-ev="${f}" data-v="${v}" data-t="${t}" aria-label="${show(f).en}, ${VENUES[v].name}, ${clock(t)}">${clock(t)}</button>`).join(''):'<span>No more shows this day</span>'};
function filmTimes(){$('fWhere').value=fVen;$('fDays').innerHTML=dayBtns();films.forEach(f=>$('t-'+f.id).innerHTML=timeBtns(f.id,fVen,fDay))}
const pickDay=(box,after)=>e=>{const b=e.target.closest('button');if(!b)return;fDay=+b.dataset.d;filmTimes();after?.();$(box).querySelector(`[data-d="${fDay}"]`).focus({preventScroll:true})};
$('fWhere').onchange=e=>{fVen=e.target.value;filmTimes()};$('fDays').onclick=pickDay('fDays');
const book=b=>{change({ev:b.dataset.ev,venue:b.dataset.v,day:fDay,time:b.dataset.t},1);if($('filmPop').open)$('filmPop').close();open()};
const activate=el=>{if(!el||el.classList.contains('on'))return false;document.querySelectorAll('#films article').forEach(x=>x.classList.toggle('on',x==el));return true};
$('films').addEventListener('pointerover',e=>{if(e.pointerType=='mouse')activate(e.target.closest('article'))});$('films').addEventListener('focusin',e=>activate(e.target.closest('article')));
$('films').onclick=e=>{const t=e.target.closest('[data-t]');if(t)return book(t);const el=e.target.closest('article');if(el&&innerWidth>820&&activate(el))return;if(el)openFilm(el.dataset.f,el)};
let fm='';function openFilm(id,from){fm=id;const f=show(id),d=$('filmPop');$('fmImg').src=`img/${id}.webp`;$('fmImg').style.objectPosition=FOCUS[id]*100+'% 50%';$('fmT').textContent=f.en;$('fmL').textContent=f.line;$('fmM').textContent=f.meta;filmRows();d.showModal();window.lenis?.stop();
 if(from&&!calm){const a=from.getBoundingClientRect(),b=d.getBoundingClientRect(),v=x=>Math.max(0,x)+'px';d.animate([{clipPath:`inset(${v(a.top-b.top)} ${v(b.right-a.right)} ${v(b.bottom-a.bottom)} ${v(a.left-b.left)} round 20px)`},{clipPath:'inset(0px 0px 0px 0px round 24px)'}],{duration:900,easing:EASE});$('fmImg').animate([{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:1600,easing:EASE});d.querySelectorAll('.st').forEach((x,i)=>x.animate([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'none'}],{duration:900,delay:220+i*70,easing:EASE,fill:'backwards'}))}}
function filmRows(){$('fmDays').innerHTML=dayBtns();$('fmHalls').innerHTML=HALLS.map(v=>`<li><div><b>${VENUES[v].name.split(', ')[1]}</b><span>${VENUES[v].name.split(', ')[0]}, ${VENUES[v].area}</span></div><div class="times">${timeBtns(fm,v,fDay)}</div></li>`).join('')}
$('fmDays').onclick=pickDay('fmDays',filmRows);$('fmHalls').onclick=e=>{const b=e.target.closest('[data-t]');if(b)book(b)};
for(const id of['filmPop','dlg']){$(id).addEventListener('close',()=>{if(S.step=='home')window.lenis?.start()});$(id).addEventListener('click',e=>{if(e.target==$(id))$(id).close()})}$('fmX').onclick=()=>$('filmPop').close();
const fromP=v=>Math.min(VENUES[v].spec.pit.price,...VENUES[v].spec.blocks.map(b=>b.price));
$('gigs').innerHTML=gigs.map(g=>`<article><div class="card"><img src="img/${g.id}.webp" alt="" style="object-position:${FOCUS[g.id]*100}% 50%"><div class="shade"></div><div class="gin"><div><h3>${g.en}</h3><p>${g.meta}. ${g.line}</p></div><ul>${g.gigs.map(x=>`<li><div><b>${fmtDay(x.d,{weekday:'short',day:'numeric',month:'long'})}</b><span>${VENUES[x.v].name}, ${clock(x.t)}, from ${tk(fromP(x.v))}</span></div><button class="gold" data-ev="${g.id}" data-v="${x.v}">Choose seats</button></li>`).join('')}</ul></div></div></article>`).join('');
$('gigs').onclick=e=>{const b=e.target.closest('button');if(b){change({ev:b.dataset.ev,venue:b.dataset.v},1);open()}};

/* booking */
let curSec=null,sitting=null,flat=!Stage.ok,tier=null;
const isGig=()=>show(S.ev).kind=='concert';
function open(restore){building=false;S.step='seats';if(location.hash!='#seats')history.pushState(null,'','#seats');document.body.className='book';window.lenis?.stop();if(!$('hud').hidden||!calm)$('hud').animate?.([{opacity:0},{opacity:1}],{duration:700});loadRoom();$('hVenue').textContent=where();$('hShow').textContent=show(S.ev).en;tier=null;curSec=sitting=null;$('checkout').hidden=$('done').hidden=true;$('hud').hidden=false;if(Stage.ok){Stage.run(true);Stage.setTier(null);requestAnimationFrame(()=>Stage.go('over'))}if(flat&&isGig())curSec='PIT';legend();bar();labels();drawFlat();$('back').focus({preventScroll:true})}
function close(){S.step='home';document.body.className='';$('hud').hidden=$('checkout').hidden=$('done').hidden=true;if(Stage.ok){Stage.setPip();Stage.setTier(null);building=false}window.lenis?.start();if(location.hash=='#seats')history.replaceState(null,'',location.pathname+location.search);scrollRun()}
addEventListener('hashchange',()=>{if(location.hash!='#seats'&&S.step!='home')close();else if(location.hash=='#seats'&&S.step=='home')open()});
addEventListener('popstate',()=>{if(location.hash!='#seats'&&S.step!='home')close()});
$('back').onclick=()=>{if(sitting){stand()}else if(curSec&&!(flat&&!Stage.ok)){curSec=null;Stage.go('over');labels();bar();drawFlat()}else close()};
function stand(){sitting=null;document.body.classList.remove('sit');Stage.go(curSec?'section':'over',curSec);bar();labels()}
function sit(s){sitting=s.id;document.body.classList.add('sit');Stage.setPip();Stage.go('seat',s.id);const f=Stage.room.focus,d=Math.hypot(s.x-f.x,s.y-f.y,s.z-f.z),a=Math.atan2(s.x,s.z-f.z)*57.3;$('sitInfo').textContent=`${seatName(s)}, ${Math.round(d)} m from the ${isGig()?'stage':'screen'}, ${Math.abs(a)<4?'dead centre':Math.round(Math.abs(a))+'° to the '+(a<0?'left':'right')}`;bar();labels()}
$('stand').onclick=stand;
function legend(){const v=VENUES[S.venue].spec,t=v.kind=='cinema'?[['Regular',v.price[0]],['Premium',v.price[1]],['VIP',v.price[2]]]:[...new Map([...v.blocks].map(b=>[b.tier,b])).keys()].sort().map(k=>{const p=v.blocks.filter(b=>b.tier==k).map(b=>b.price),n={0:'Stands',1:S.venue=='aloki'?'Deck':'Floor B',2:S.venue=='aloki'?'Floor':'Floor A'}[k];return[n,Math.min(...p),Math.max(...p),k]}).concat([[v.pit.name,v.pit.price,v.pit.price,3]]);
 $('legend').innerHTML=t.map((x,i)=>{const k=x[3]??i;return`<button data-k="${k}" aria-pressed="${tier==k}"><i class="t${k}"></i>${x[0]} <b>${tk(x[1]+plus())}${x[2]>x[1]?'+':''}</b></button>`}).join('')+'<span><i class="tk"></i>Taken</span>'}
$('legend').onclick=e=>{const b=e.target.closest('button');if(!b)return;tier=tier==b.dataset.k?null:+b.dataset.k;if(Stage.ok)Stage.setTier(tier);legend();drawFlat()};
function toggle(s){const i=S.sel.indexOf(s.id);if(i>=0)S.sel.splice(i,1);else{if(s.taken)return;if(S.sel.length>=MAX)return toast(`You can book up to ${MAX} seats at once.`);S.sel.push(s.id)}after()}
function after(){if(S.sel.length&&!S.until)S.until=Date.now()+HOLD*1000;if(!S.sel.length)S.until=0;if(Stage.ok)Stage.select(S.sel);bar();labels();drawFlat();snap()}
function gaSet(n){const sp=sections()[0].list.filter(s=>!s.taken),have=S.sel.filter(i=>sp.some(s=>s.id==i));if(n>have.length){const s=sp.find(s=>!S.sel.includes(s.id));if(s)toggle(s)}else if(have.length)toggle(seat(have.pop()))}
function best(){const n=S.party,mid=isGig()?null:(VENUES[S.venue].spec.rows*.66),pool=allSeats().filter(s=>!s.taken&&!s.ga&&(!curSec||s.sec==curSec)&&(tier==null||s.tier==tier)&&(tier!=null||isGig()||s.tier<2)),g={};pool.forEach(s=>(g[s.sec+s.row]??=[]).push(s));let b=null,bs=1e9;const max={};allSeats().forEach(s=>max[s.sec+s.row]=Math.max(max[s.sec+s.row]||0,s.num));
 for(const k in g){const l=g[k].sort((a,b)=>a.num-b.num);for(let i=0;i+n<=l.length;i++){if(l[i+n-1].num-l[i].num!=n-1)continue;const c=(l[i].num+l[i+n-1].num)/2,m=(max[k]+1)/2,sc=isGig()?(Stage.ok?Math.hypot(l[i].x*1.4,l[i].z):l[i].r)-(l[i].tier==2&&!curSec?0:0)+Math.abs(c-m)*.1:Math.abs(l[i].r-mid)*1.6+Math.abs(c-m);if(sc<bs){bs=sc;b=l.slice(i,i+n)}}}
 if(!b)return toast(`No ${n} seats together here. Try fewer, or another area.`);S.sel=b.map(s=>s.id);S.until=S.until||Date.now()+HOLD*1000;if(isGig()&&curSec!=b[0].sec){curSec=b[0].sec;if(Stage.ok)Stage.go('section',curSec)}after()}
$('best').onclick=best;$('less').onclick=()=>{S.party=Math.max(1,S.party-1);party()};$('more').onclick=()=>{S.party=Math.min(MAX,S.party+1);party()};
const party=()=>{$('best').textContent=S.party==1?'Best single seat':`Best ${S.party} together`};
const seatSum=()=>S.sel.reduce((a,i)=>a+priceOf(seat(i)),0),extraSum=()=>EXTRAS.reduce((a,x)=>a+(S.extras[x.id]||0)*x.price,0),total=()=>seatSum()+extraSum()+S.sel.length*FEE;
function bar(){const s=show(S.ev);$('bShow').textContent=s.en;$('bWhen').textContent=`${S.day==0?'Today':fmtDay(S.day)}, ${clock(S.time)}${hallName()?', '+hallName():''}`;
 const list=S.sel.map(seat);$('bSeats').innerHTML=list.length?list.map(s=>`<button data-i="${s.id}" aria-label="Remove ${seatName(s)}">${seatName(s)}<svg viewBox="0 0 10 10"><path d="M2 2l6 6M8 2l-6 6"/></svg></button>`).join(''):`<p>${isGig()&&!curSec?'Tap an area to fly in, then pick a seat.':curSec=='PIT'?'Use the plus button to add places.':'Tap a seat. The dark ones are taken.'}</p>`;
 $('bTotal').textContent=list.length?tk(seatSum()):'';$('next').disabled=!list.length;$('back').querySelector('span').textContent=sitting?'Leave seat':curSec&&Stage.ok?'All areas':'Shows';
 const p=!sitting&&!flat&&Stage.ok&&list.length?list[list.length-1]:null;$('pip').hidden=!p;if(p){$('pipName').textContent=`View from ${seatName(p)}`;$('pip').dataset.i=p.id;Stage.setPip($('pipHole'),p)}else if(Stage.ok)Stage.setPip();
 const ga=curSec=='PIT'&&!sitting;$('ga').hidden=!ga;$('finder').hidden=ga||!!sitting;if(ga){const l=sections()[0].list,n=l.filter(q=>S.sel.includes(q.id)).length;$('gaN').textContent=n;$('gaName').textContent=`${VENUES[S.venue].spec.pit.name}, no fixed seats. ${tk(VENUES[S.venue].spec.pit.price)} each`}
 $('planBtn').hidden=!!sitting||!Stage.ok;$('sitbar').hidden=!sitting;$('legend').hidden=!!sitting}
$('gaLess').onclick=()=>gaSet(-1);$('gaMore').onclick=()=>gaSet(99);
$('bSeats').onclick=e=>{const b=e.target.closest('button');if(b)toggle(seat(b.dataset.i))};
$('pip').onclick=()=>sit(seat($('pip').dataset.i));$('next').onclick=()=>checkout();
/* labels that stick to the 3D areas */
let lab=[];function labels(){const show=Stage.ok&&S.step=='seats'&&isGig()&&!curSec&&!sitting&&!flat;$('labels').hidden=!show;if(!show){lab=[];$('labels').innerHTML='';return}
 lab=sections().map(q=>{const l=q.list,c=l.reduce((a,s)=>[a[0]+s.x/l.length,a[1]+s.y/l.length,a[2]+s.z/l.length],[0,0,0]),n=l.filter(s=>S.sel.includes(s.id)).length,left=l.filter(s=>!s.taken).length;return{id:q.id,p:Stage.V(c[0],c[1]+1.1,c[2]),h:`<button data-s="${q.id}"${n?' class="has"':''} aria-label="${q.name}, ${tk(q.price)}, ${left} left"><b>${q.id=='PIT'?q.name:q.id}</b> ${tk(q.price)}</button>`}});$('labels').innerHTML=lab.map(l=>l.h).join('');lab.forEach((l,i)=>l.el=$('labels').children[i])}
$('labels').onclick=e=>{const b=e.target.closest('button');if(b)enter(b.dataset.s)};
$('labels').onpointerover=e=>{const b=e.target.closest('button');Stage.hoverSection(b?b.dataset.s:null)};$('labels').onpointerleave=()=>Stage.hoverSection(null);
function enter(i){curSec=i;if(Stage.ok)Stage.go('section',i);tip();labels();bar();drawFlat()}
const tip=(h,e)=>{const t=$('tip');t.hidden=!h;if(h){t.innerHTML=h;t.style.transform=`translate(${Math.min(innerWidth-190,e.clientX+16)}px,${e.clientY-54}px)`}};
if(Stage.ok){Stage.onframe=()=>lab.forEach(l=>{const p=Stage.project(l.p);l.el.style.transform=`translate(${p.x}px,${p.y}px) translate(-50%,-50%)`});
 Stage.insets=()=>{const n=innerWidth<760;if(building){const w=innerWidth>=900;return{t:80,b:w?50:innerHeight*.5,l:0,r:w?440:0}}return{t:n?120:104,b:n?250:190,l:0,r:0}};
 Stage.onpick=o=>{tip();if(S.step!='seats')return;if(o.sec)enter(o.sec);else if(o.seat.ga)return;else toggle(o.seat)};
 Stage.onhover=(o,e)=>{if(!o||S.step!='seats')return tip();if(o.sec){const q=sections().find(q=>q.id==o.sec);tip(`<b>${q.name}</b>${tk(q.price)}, ${q.list.filter(s=>!s.taken).length} left`,e)}else if(!o.seat.ga)tip(`<b>${seatName(o.seat)}</b>${tk(priceOf(o.seat))}`,e)}}
/* flat plan: same seats as buttons, for keyboards, small screens and browsers without 3D */
$('planBtn').onclick=()=>{flat=!flat;if(flat&&isGig()&&!curSec)enter('PIT');drawFlat();bar();labels()};
function drawFlat(){$('planBtn').setAttribute('aria-pressed',flat);$('planBtn').textContent=flat?'3D view':'Flat plan';$('flat').hidden=!flat||S.step!='seats';if($('flat').hidden)return;const sc=sections();$('flatSec').hidden=!sc.length;$('flatSec').innerHTML=sc.map(q=>`<button data-s="${q.id}" aria-pressed="${q.id==curSec}">${q.name}</button>`).join('');
 const l=allSeats().filter(s=>(sc.length?s.sec==curSec:true)&&!s.ga),rows={};l.forEach(s=>(rows[s.row]??=[]).push(s));$('flatGrid').innerHTML=`<p class="scr">${sc.length?'Stage this way':'Screen'}</p>`+(l.length?Object.entries(rows).map(([r,q])=>`<div><span>${r}</span>${q.map(s=>`<button class="t${s.tier}${tier!=null&&s.tier!=tier?' dim':''}" data-i="${s.id}" aria-pressed="${S.sel.includes(s.id)}"${s.taken?' disabled':''} aria-label="${seatName(s)}, ${tk(priceOf(s))}${s.taken?', taken':''}"></button>`).join('')}</div>`).join(''):'<p>Standing area. Use the plus button below to add places.</p>')}
$('flatSec').onclick=e=>{const b=e.target.closest('button');if(b)enter(b.dataset.s)};$('flatGrid').onclick=e=>{const b=e.target.closest('button');if(b){const i=b.dataset.i;toggle(seat(i));$('flatGrid').querySelector(`[data-i="${i}"]`)?.focus()}};

/* checkout */
function checkout(){S.step='extras';$('hud').hidden=true;$('checkout').hidden=false;document.body.className='book sit';tip();labels();$('flat').hidden=true;if(Stage.ok){Stage.setPip();Stage.go('seat',S.sel[0])}drawExtras();sums();$('payErr').textContent='';$('coBack').focus({preventScroll:true});snap()}
$('coBack').onclick=()=>{S.step='seats';sitting=null;$('checkout').hidden=true;$('hud').hidden=false;document.body.className='book';if(Stage.ok)Stage.go(curSec?'section':'over',curSec);bar();labels();drawFlat()};
function drawExtras(){const k=show(S.ev).kind,cats=[...new Set(EXTRAS.map(x=>x.cat))];$('extras').innerHTML=cats.map(c=>{const l=EXTRAS.filter(x=>x.cat==c&&(!x.k||x.k==k));return l.length?`<h3>${c}</h3><ul>${l.map(x=>`<li><span>${x.name}<small>${tk(x.price)}</small></span><div class="step"><button type="button" data-x="${x.id}" data-d="-1" aria-label="One less ${x.name}">−</button><output>${S.extras[x.id]||0}</output><button type="button" data-x="${x.id}" data-d="1" aria-label="One more ${x.name}">+</button></div></li>`).join('')}</ul>`:''}).join('')}
$('extras').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset.x;S.extras[x]=Math.max(0,Math.min(9,(S.extras[x]||0)+ +b.dataset.d));b.parentNode.querySelector('output').textContent=S.extras[x];sums();snap()};
function sums(){const n=S.sel.length,l=[[`${n} ${n>1?'seats':'seat'}: ${S.sel.map(i=>seatName(seat(i))).join('; ')}`,seatSum()],...EXTRAS.filter(x=>S.extras[x.id]).map(x=>[`${S.extras[x.id]} × ${x.name}`,S.extras[x.id]*x.price]),[`Booking fee, ${tk(FEE)} a seat`,n*FEE]];$('coShow').textContent=show(S.ev).en;$('coWhen').textContent=`${where()}. ${S.day==0?'Today':fmtDay(S.day)}, ${clock(S.time)}`;$('sums').innerHTML=l.map(r=>`<div><dt>${r[0]}</dt><dd>${tk(r[1])}</dd></div>`).join('')+`<div class="tot"><dt>Total</dt><dd>${tk(total())}</dd></div>`;$('payBtn').textContent=`Pay ${tk(total())} with ${S.pay}`}
$('pays').innerHTML=['bKash','Nagad','Rocket','Card'].map(p=>`<label><input type="radio" name="pay" id="p-${p}" value="${p}"${p==S.pay?' checked':''}><span>${p}</span></label>`).join('');$('pays').onchange=e=>{S.pay=e.target.value;sums()};
$('phone').oninput=e=>{S.phone=e.target.value;$('payErr').textContent='';snap()};
$('payForm').onsubmit=e=>{e.preventDefault();const p=S.phone.replace(/[\s-]/g,'').replace(/^\+?88/,'');if(!/^01[3-9]\d{8}$/.test(p)){$('payErr').textContent='Enter an 11-digit mobile number that starts with 01, such as 01700 000000.';$('phone').focus();return}
 $('payBtn').disabled=true;$('payBtn').textContent='Printing your ticket';setTimeout(()=>{$('payBtn').disabled=false;const t={no:'SL'+Math.floor(hash(keyOf()+S.sel.join()+Date.now())*1e7).toString(36).toUpperCase().padStart(5,'0'),key:keyOf(),ev:S.ev,en:show(S.ev).en,where:where(),hall:hallName(),when:`${fmtDay(S.day,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}, ${clock(S.time)}`,ids:[...S.sel],seats:S.sel.map(i=>seatName(seat(i))),extras:EXTRAS.filter(x=>S.extras[x.id]).map(x=>[S.extras[x.id],x.name,x.cat]),total:total(),pay:S.pay};tickets.unshift(t);saveT();count();S.step='done';S.until=0;$('checkout').hidden=true;$('done').hidden=false;$('final').innerHTML=ticket(t);$('final').firstChild.classList.add('print');S.extras={};S.sel=[];if(Stage.ok)Stage.select([]);snap();$('doneBtn').focus({preventScroll:true})},900)};
const qr=s=>{try{const q=qrcode(0,'M');q.addData(s);q.make();const n=q.getModuleCount();let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c} ${r}h1v1h-1z`;return`<svg class="qr" viewBox="-2 -2 ${n+4} ${n+4}" role="img" aria-label="QR code"><path d="${d}"/></svg>`}catch(e){return''}};
const ticket=t=>`<article class="tkt">${Object.hasOwn(IMG,t.ev)?`<img class="tart" src="img/${t.ev}.webp" alt="">`:''}<div class="main"><h3>${esc(t.en)}</h3><p>${esc(t.where)}${t.hall?', '+esc(t.hall):''}</p><p><b>${esc(t.when)}</b></p><p class="seatsbig">${t.seats.map(esc).join('<br>')}</p>${t.extras.length?`<ul class="coup">${t.extras.map(x=>`<li><b>${esc(x[0])} × ${esc(x[1])}</b>${{Snacks:'Collect at the snack counter',Merch:'Collect at the merch desk','Getting home':'Show at the gate'}[x[2]]||''}</li>`).join('')}</ul>`:''}</div><div class="stub">${qr('SEATLINE SAMPLE '+t.no)}<b>${esc(t.no)}</b><span>${tk(+t.total)}, ${esc(t.pay)}</span><small>Sample, not valid for entry</small></div></article>`;
$('doneBtn').onclick=close;
/* my tickets */
const count=()=>{$('myN').textContent=tickets.length||''};$('my').onclick=()=>{drawMy();$('dlg').showModal();window.lenis?.stop()};$('dlgX').onclick=()=>$('dlg').close();
const drawMy=()=>{$('myList').innerHTML=tickets.length?tickets.map((t,i)=>ticket(t)+`<button class="line-btn" data-i="${i}">Cancel this booking</button>`).join(''):'<p>No tickets yet. Pick a show and it will be kept here, on this device.</p>'};
$('myList').onclick=e=>{const b=e.target.closest('.line-btn');if(!b)return;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to cancel and free the seats';return}tickets.splice(+b.dataset.i,1);saveT();count();drawMy();loaded=''};
/* seat hold */
setInterval(()=>{const l=Math.max(0,Math.round((S.until-Date.now())/1000)),t=S.until?`Held for ${l/60|0}:${String(l%60).padStart(2,'0')}`:'';$('hold').textContent=$('hold2').textContent=t;if(S.until&&!l){S.until=0;S.sel=[];if(S.step=='extras')$('coBack').onclick();if(S.step=='seats')after();toast('The hold ran out, so your seats were released. Pick again.')}},500);
addEventListener('keydown',e=>{if($('dlg').open||S.step=='home')return;if(e.key=='Escape'){S.step=='extras'?$('coBack').click():S.step=='done'?close():$('back').click()}if(sitting&&/^Arrow/.test(e.key)&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();Stage.look({ArrowLeft:.12,ArrowRight:-.12}[e.key]||0,{ArrowUp:.08,ArrowDown:-.08}[e.key]||0)}});

/* hall builder, seen through a window in the page */
let building=false,bT;const B={rows:12,cols:20,vip:2,rake:36,price:400,full:35};
const bSpec=()=>({kind:'cinema',rows:B.rows,cols:B.cols,vip:Math.min(B.vip,B.rows-2),rake:B.rake/100,price:[B.price,Math.round(B.price*1.35/10)*10,B.price*2.5]});
function bLoad(cut){if(!Stage.ok)return bSum(flatCount());Stage.load(bSpec(),{taken:s=>hash('b'+s.id)<B.full/100,art:'blank',title:'Your hall'});loaded='build';Stage.go('build',null,cut);bSum(Stage.room.seats)}
const flatCount=()=>{const s=bSpec(),l=[];for(let r=0;r<s.rows;r++){const v=r>=s.rows-s.vip,n=v?Math.max(4,Math.floor(s.cols*.62/1.02)-1):s.cols,t=v?2:r>=s.rows*.42?1:0;for(let i=0;i<n;i++)l.push({tier:t,price:s.price[t],id:r+'-'+i,taken:hash('b'+r+i)<B.full/100})}return l};
function bSum(l){const full=l.reduce((a,s)=>a+s.price,0);$('bCount').textContent=l.length;$('bGross').textContent=tk(Math.round(full*B.full/100/100)*100)}
document.querySelectorAll('#build input').forEach(i=>{const f=()=>{B[i.id.slice(2)]=+i.value;i.nextElementSibling.textContent=i.id=='b-price'?tk(+i.value):i.id=='b-full'?i.value+'%':i.id=='b-rake'?i.value+' cm':i.value};f();i.oninput=()=>{f();clearTimeout(bT);bT=setTimeout(()=>bLoad(true),60)}});bSum(flatCount());
function scrollRun(){if(S.step!='home'||!Stage.ok)return;const r=$('build').getBoundingClientRect(),b=r.top<innerHeight*1.2&&r.bottom>-innerHeight*.2;if(b!=building){building=b;if(b)bLoad(true)}Stage.run(b)}
addEventListener('scroll',scrollRun,{passive:true});addEventListener('resize',()=>{if(S.step=='seats')labels()});
$('list').onclick=()=>{navigator.clipboard?.writeText(JSON.stringify(bSpec(),null,1)).then(()=>toast('Hall layout copied. It is the same format every venue here uses.')).catch(()=>toast('Copying is blocked in this browser.'))};

/* one ticket: four objects, pinned while you scroll, each can be added or taken off */
const NIGHT=[['Your seat','The exact chair you looked around from, held while you decide.',800,1,'ticket'],['Snacks at the counter','Popcorn, tea and rolls, ready when the doors open. No queue at the interval.',330,1,'popcorn'],['A ride home','A car or CNG waiting at the gate when the credits roll.',450,1,'key'],['Merch from the show','Records and T-shirts, set aside with your name on them.',900,0,'vinyl']];
$('nList').innerHTML=NIGHT.map((n,i)=>`<li${i?'':' class="on"'}><button data-i="${i}" aria-expanded="${!i}"><svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg>${n[0]}</button><div class="body"><div><p>${n[1]}</p><button class="add" data-a="${i}"></button></div></div></li>`).join('');
$('nObj').innerHTML=NIGHT.map((n,i)=>`<img src="img/o_${n[4]}.webp" alt="${n[0]}"${i?'':' class="on"'}>`).join('');
const nSum=()=>{$('nSum').textContent=tk(NIGHT.reduce((s,n)=>s+n[2]*n[3],0));document.querySelectorAll('#nList .add').forEach((b,i)=>{b.setAttribute('aria-pressed',!!NIGHT[i][3]);b.textContent=NIGHT[i][3]?`On the ticket, ${tk(NIGHT[i][2])}`:`Add for ${tk(NIGHT[i][2])}`})};nSum();
let nAt=0;const nightAt=window.nightAt=i=>{if(i==nAt)return;nAt=i;document.querySelectorAll('#nList li').forEach((x,k)=>{x.classList.toggle('on',k==i);x.firstChild.setAttribute('aria-expanded',k==i)});document.querySelectorAll('#nObj img').forEach((x,k)=>{x.classList.toggle('on',k==i);x.classList.toggle('past',k<i)})};
$('nList').onclick=e=>{const a=e.target.closest('.add');if(a){NIGHT[a.dataset.a][3]^=1;return nSum()}const b=e.target.closest('[data-i]');if(b){const i=+b.dataset.i;window.nightGo?window.nightGo(i):nightAt(i)}};

/* start, and pick up where the last version of the page left off */
const hot=window.claude?.hot;function snap(){}
hot?.snapshot?.(()=>({S:{...S,phone:''},curSec}));
const start=d=>{if(d?.S&&show(d.S.ev))Object.assign(S,d.S);const want=S.step;S.step='home';if(!S.time)S.day=firstDay();fix();quick();filmTimes();party();count();if(!Stage.ok)document.body.classList.add('nogl');
 if(location.hash=='#seats'||want=='seats'||want=='extras'){open();if(d?.S?.sel?.length){S.sel=d.S.sel.filter(i=>seat(i));if(d.curSec)enter(d.curSec);after()}}
 document.fonts?.load('400 40px Newsreader').catch(()=>{});scrollRun()};
hot?.ready?hot.ready(start):start({});
}
