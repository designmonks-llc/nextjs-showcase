// home pages, Bangla and English: the example in the search field types itself, the cursor blinks twice, it is erased, and the next one starts at once. every example gives a result in the search.
// it rests while the field is in use, holds text, or is off the screen, and stays still for people who asked for less motion. where the question and the longest example do not fit on one line, only the example is shown
(()=>{const I=document.getElementById('sIn'),en=document.documentElement.lang=='en',Q=en?'What do you need? ':'কী খুঁজছেন? ',W=en?['Tax free income','File a return','Return check']:['করমুক্ত আয়সীমা','রিটার্ন দাখিল','রিটার্ন যাচাই'];
if(!I||!window.Intl||!Intl.Segmenter)return;
const cut=new Intl.Segmenter(en?'en':'bn',{granularity:'grapheme'}),G=W.map(w=>[...cut.segment(w)].map(x=>x.segment)),X=document.createElement('canvas').getContext('2d');
let A=Q,k=0,n=G[0].length,blink=0,back=false,seen=true,t=0;
const fit=()=>{const s=getComputedStyle(I);X.font=s.font;if('letterSpacing' in X)X.letterSpacing=s.letterSpacing=='normal'?'0px':s.letterSpacing;
A=Math.max(...W.map(w=>X.measureText(Q+w+'|').width))>I.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)?'':Q},
show=c=>I.placeholder=A+G[k].slice(0,n).join('')+(c?'|':''),
later=ms=>{clearTimeout(t);t=setTimeout(step,ms)},
busy=()=>!seen||document.hidden||document.activeElement===I||I.value,
rest=()=>{clearTimeout(t);fit();n=G[k].length;blink=0;back=false;show(0)};
function step(){if(busy())return rest();
if(back){n--;show(1);if(n)return later(40);k=(k+1)%G.length;fit();back=false;return later(90)}
if(n<G[k].length){n++;show(1);return later(n<G[k].length?90:400)}
if(blink<3){blink++;show(blink%2==0);return later(400)}
blink=0;back=true;step()}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,go=()=>{rest();if(!still&&!busy()){show(1);later(400)}};
I.addEventListener('focus',go);I.addEventListener('blur',go);addEventListener('resize',fit);document.addEventListener('visibilitychange',go);if(document.fonts)document.fonts.ready.then(fit);
new IntersectionObserver(e=>{const s=e[e.length-1].isIntersecting;if(s!==seen){seen=s;go()}}).observe(I);go()})()
