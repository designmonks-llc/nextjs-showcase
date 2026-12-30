// Scroll scenes for the front page: smooth scroll, the flight through the hall, reveals and the pinned ticket.
// Everything still reads and works if a library fails to load or the viewer asks for less motion.
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ramp=(p,a,b)=>cl((p-a)/(b-a)),soft=x=>x*x*(3-2*x);
{const n=180,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);for(let i=0;i<n*n;i++){const v=Math.random()*255;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);$('grain').style.backgroundImage=`url(${c.toDataURL()})`}
/* the flight: 141 full-HD frames. Files are fetched once, and only the frames around the current one are kept decoded,
   so drawing never waits for a picture and nothing is faded or stretched between frames */
const N=141,small=innerWidth<820,cv=$('film'),cx=cv.getContext('2d',{alpha:false}),blob=Array(N).fill(null),bmp=new Map(),busy=new Set(),src=i=>`img/fly/${String(i).padStart(3,'0')}.webp`;let W=0,H=0,pos=0,goal=0,shown=-1;
const STEP=small?2:1,SPAN=small?8:14,snap=i=>Math.max(0,Math.min(N-1,Math.round(i/STEP)*STEP));
const load=async i=>{if(blob[i])return;try{const r=await fetch(src(i));if(r.ok)blob[i]=await r.blob()}catch(e){}window_()};
const order=[0];for(let i=STEP;i<24;i+=STEP)order.push(i);for(let i=24;i<N;i+=8)order.push(i);for(let i=24;i<N;i+=STEP)if(!order.includes(i))order.push(i);if(!order.includes(N-1))order.push(N-1);
(async()=>{let k=0;await load(0);await Promise.all(Array.from({length:6},async()=>{while(k<order.length-1)await load(order[++k])}))})();
function window_(){const c=snap(pos),dir=goal>=pos?1:-1;let n=busy.size;for(let d=0;d<=SPAN;d+=STEP)for(const i of d?[c+d*dir,c-d*dir]:[c]){if(n>4)return;if(i<0||i>=N||!blob[i]||bmp.has(i)||busy.has(i))continue;busy.add(i);n++;createImageBitmap(blob[i]).then(b=>{bmp.set(i,b)}).catch(()=>{}).finally(()=>{busy.delete(i);for(const[k,b]of bmp)if(Math.abs(k-snap(pos))>SPAN+4){b.close();bmp.delete(k)}window_()})}}
const near=i=>{let b=-1,d=1e9;for(const k of bmp.keys())if(Math.abs(k-i)<d){d=Math.abs(k-i);b=k}return b};
const cover=m=>{const s=Math.max(W/m.width,H/m.height),w=m.width*s,h=m.height*s;cx.imageSmoothingQuality='high';cx.drawImage(m,(W-w)*.5,(H-h)*.5,w,h)};
const size=()=>{const r=Math.min(devicePixelRatio||1,2,2560/innerWidth);W=cv.width=Math.round(innerWidth*r);H=cv.height=Math.round(cv.clientHeight*r);shown=-1};addEventListener('resize',size);size();
const hero=$('hero'),s1=$('s1'),s2=$('s2'),s3=$('s3'),end=$('endArt'),quick=$('quick');
function hold(el,a,b,c,d,p){const i=soft(ramp(p,a,b)),o=1-soft(ramp(p,c,d));el.style.opacity=i*o;el.style.transform=`translateY(${(1-i)*60-(1-o)*60}px)`;el.style.visibility=i*o<.01?'hidden':'visible'}
function heroAt(p){goal=ramp(p,0,.9)*(N-1);const o=1-soft(ramp(p,.06,.2));s1.style.opacity=o;s1.style.transform=`translateY(${-(1-o)*90}px)`;s1.style.visibility=o<.01?'hidden':'visible';$('note').style.opacity=o;hold(s2,.24,.34,.46,.56,p);hold(s3,.62,.72,.84,.92,p);
 const e=soft(ramp(p,.88,.985));end.style.opacity=e;end.style.transform=`scale(${1.12-.12*e})`;if(innerWidth>1000){const q=soft(ramp(p,.84,.94));quick.style.transform=`translateY(${q*150}%)`;quick.style.visibility=q>.98?'hidden':'visible'}else quick.style.transform=quick.style.visibility=''}
function drawFilm(){if(scrollY>hero.offsetHeight)return;pos+=(goal-pos)*(calm?1:.2);if(Math.abs(goal-pos)<.05)pos=goal;window_();const k=near(snap(pos));if(k<0||k==shown)return;shown=k;cover(bmp.get(k))}
const loop=()=>{drawFilm();requestAnimationFrame(loop)};loop();
/* native scroll drives everything; Lenis only smooths it */
const night=$('night');let lastY=0;
function onScroll(){const y=scrollY,h=innerHeight;heroAt(cl(y/(hero.offsetHeight-h)));const n=$('nav');n.classList.toggle('solid',y>h*.6);if(Math.abs(y-lastY)>6){n.classList.toggle('away',y>lastY&&y>hero.offsetHeight-h);lastY=y}
 const r=night.getBoundingClientRect(),p=-r.top/(r.height-h);if(r.top<h&&r.bottom>0)window.nightAt?.(cl(Math.floor(cl(p,0,.999)*4),0,3))}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
window.nightGo=i=>{const t=night.offsetTop+(night.offsetHeight-innerHeight)*(i+.5)/4;window.lenis?window.lenis.scrollTo(t,{duration:1.2}):scrollTo({top:t,behavior:calm?'auto':'smooth'})};
if(!calm&&window.Lenis){const l=window.lenis=new Lenis({lerp:.09,smoothWheel:true,anchors:false});if(window.gsap){l.on('scroll',()=>window.ScrollTrigger?.update());gsap.ticker.add(t=>l.raf(t*1000));gsap.ticker.lagSmoothing(0)}else{const f=t=>{l.raf(t);requestAnimationFrame(f)};requestAnimationFrame(f)}}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||!window.lenis)return;const t=a.hash=='#top'?0:document.querySelector(a.hash);if(t!=null){e.preventDefault();window.lenis.scrollTo(t,{duration:1.6})}});
addEventListener('DOMContentLoaded',()=>{onScroll();if(calm||!window.gsap||!window.ScrollTrigger)return;gsap.registerPlugin(ScrollTrigger);
 /* headlines rise line by line out of a mask */
 const split=el=>{const w=el.textContent.split(' ');el.setAttribute('aria-label',el.textContent);el.innerHTML=w.map(x=>`<span aria-hidden="true" style="display:inline-block;overflow:clip;overflow-clip-margin:.12em;vertical-align:top;padding-bottom:.12em;margin-bottom:-.12em"><span class="wd" style="display:inline-block">${x}</span></span>`).join(' ');return el.querySelectorAll('.wd')};
 document.querySelectorAll('h2.rv,p.rv').forEach(el=>gsap.from(split(el),{yPercent:115,duration:1.5,ease:'expo.out',stagger:.045,scrollTrigger:{trigger:el,start:'top 88%'}}));
 gsap.from(split($('s1').firstElementChild),{yPercent:115,duration:1.7,ease:'expo.out',stagger:.07,delay:.15});if(innerWidth>1000)gsap.from('#quick>*',{opacity:0,y:18,duration:1.3,ease:'expo.out',stagger:.06,delay:.7,clearProps:'transform,opacity'});
 gsap.from('#films article',{yPercent:18,opacity:0,duration:1.5,ease:'expo.out',stagger:.09,scrollTrigger:{trigger:'#films',start:'top 86%'},clearProps:'transform,opacity'});
 /* concerts stack: the card behind settles back as the next arrives */
 if(innerWidth>820){const c=gsap.utils.toArray('#gigs article');c.forEach((a,i)=>{const card=a.firstElementChild;gsap.fromTo(card.querySelector('img'),{yPercent:-4},{yPercent:4,ease:'none',scrollTrigger:{trigger:a,start:'top bottom',end:'bottom top',scrub:true}});if(c[i+1])gsap.fromTo(card,{scale:1,filter:'brightness(1)'},{scale:.9,filter:'brightness(.4)',ease:'none',scrollTrigger:{trigger:c[i+1],start:'top bottom',end:'top top',scrub:true}})})}
 gsap.from('#panel',{scale:.86,borderRadius:'60px',ease:'none',scrollTrigger:{trigger:'#night',start:'top bottom',end:'top top',scrub:true}});
 gsap.from('#grow article',{y:60,opacity:0,duration:1.4,ease:'expo.out',stagger:.12,scrollTrigger:{trigger:'#grow div',start:'top 84%'}});
 gsap.from('#mark',{yPercent:45,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});addEventListener('load',()=>ScrollTrigger.refresh())});
}
