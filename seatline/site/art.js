// Rendered key visuals for every show. The same image serves the poster, the cinema screen and the LED wall.
const TAU=Math.PI*2, rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const IMG={};for(const k of['monks','dev','ferry','monsoon','live','sessions','floor']){const i=new Image();i.src=`img/${k}.webp`;IMG[k]=i}
const FOCUS={monks:.5,dev:.62,ferry:.27,monsoon:.5,live:.55,sessions:.5,floor:.42};
function paintArt(c,w,h,id,t){const i=IMG[id];c.fillStyle='#0c0d0f';c.fillRect(0,0,w,h);if(id=='blank'){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e4e5e8');g.addColorStop(1,'#a5a8ae');c.fillStyle=g;c.fillRect(0,0,w,h);return}
 if(!i||!i.naturalWidth)return;const z=1.05+.035*Math.sin(t*.12),s=Math.max(w/i.naturalWidth,h/i.naturalHeight)*z,iw=i.naturalWidth*s,ih=i.naturalHeight*s,f=FOCUS[id];c.drawImage(i,(w-iw)*f+Math.sin(t*.09)*w*.006,(h-ih)*.5,iw,ih)}
function drawTitle(c,w,h,title){const wide=w>h,dark=title=='Your hall',lines=wide?[title]:title.split(/ (?=\S+$)/);let f=wide?h*.13:w*.14;c.textAlign='center';c.textBaseline='alphabetic';const set=()=>c.font=`400 ${f}px "Newsreader",Georgia,serif`;set();const m=Math.max(...lines.map(l=>c.measureText(l).width));if(m>w*.84){f*=w*.84/m;set()}
 if(!dark){const g=c.createLinearGradient(0,h*.5,0,h);g.addColorStop(0,'rgba(9,10,12,0)');g.addColorStop(1,'rgba(9,10,12,.8)');c.fillStyle=g;c.fillRect(0,h*.5,w,h*.5+1)}c.fillStyle=dark?'#17181b':'#f6f3ee';lines.forEach((l,i)=>c.fillText(l,w/2,h*(dark?.55:.89)-(lines.length-1-i)*f*1.02))}
