// ---------- Soft motion: a glow under the cursor, lit edges, taps and ticks ----------
const calm=matchMedia('(prefers-reduced-motion:reduce)'), mouse=matchMedia('(hover:hover) and (pointer:fine)');
const LIT='.tile,.hero,.p,.card,.day,.mo,.md,.cd,.kc,.feed,#head,#login form';
const glow=document.createElement('div');glow.id='glow';glow.setAttribute('aria-hidden','true');document.body.append(glow);
let gx=0,gy=0,tx2=0,ty2=0,run=0,lit=null;
const light=()=>{const n=document.elementFromPoint(tx2,ty2)?.closest(LIT);if(n!==lit){lit?.classList.remove('lit');lit=n||null;lit?.classList.add('lit')}if(lit){const b=lit.getBoundingClientRect();lit.style.setProperty('--mx',tx2-b.left+'px');lit.style.setProperty('--my',ty2-b.top+'px')}};
// on a slow computer, drop the live blur so everything stays smooth
let ft=0,slow=0,seen=0;const pace=()=>{const t=performance.now(),d=t-ft;ft=t;if(d<250&&seen<240){seen++;slow+=d>42?1:-.5;slow=Math.max(0,slow);if(slow>24)document.documentElement.classList.add('lite')}};
function follow(){pace();gx+=(tx2-gx)*.16;gy+=(ty2-gy)*.16;glow.style.transform=`translate3d(${gx}px,${gy}px,0)`;if(Math.abs(tx2-gx)+Math.abs(ty2-gy)>.4)run=requestAnimationFrame(follow);else run=0}
let ask1=0;addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse'||!mouse.matches||calm.matches)return;tx2=ev.clientX;ty2=ev.clientY;if(!glow.classList.contains('on')){gx=tx2;gy=ty2;glow.classList.add('on')}if(!run)run=requestAnimationFrame(follow);if(!ask1)ask1=requestAnimationFrame(()=>{ask1=0;light()})},{passive:true});
document.documentElement.addEventListener('mouseleave',()=>{glow.classList.remove('on');lit?.classList.remove('lit');lit=null});
addEventListener('scroll',()=>{if(glow.classList.contains('on')&&!ask1)ask1=requestAnimationFrame(()=>{ask1=0;light()})},{passive:true});
// a soft ring where you tap; it lives outside the page so a redraw cannot cut it off
let popped=null;const sig=x=>['a','id','k','n','d','v'].map(k=>x.dataset[k]||'').join('|');
document.addEventListener('click',ev=>{const b=ev.target.closest?.('button,a,.chip');if(!b||calm.matches||!ev.detail)return;const r=document.createElement('i');r.className='rip';r.style.left=ev.clientX+'px';r.style.top=ev.clientY+'px';(b.closest('dialog')||document.body).append(r);const q=r.getBoundingClientRect(),ox=ev.clientX-q.left-q.width/2,oy=ev.clientY-q.top-q.height/2;if(Math.abs(ox)+Math.abs(oy)>1){r.style.left=ev.clientX+ox+'px';r.style.top=ev.clientY+oy+'px'}/* inside a form, positions count from the form, so measure and correct */r.onanimationend=()=>r.remove();popped=b.matches('[role=checkbox],[aria-pressed]')?sig(b):null},true);
// after each redraw: put the light back, and let only the thing just ticked bounce
new MutationObserver(()=>{if(lit&&!lit.isConnected){lit=null;if(glow.classList.contains('on'))light()}if(popped){const k=popped;popped=null;for(const x of document.querySelectorAll('#main [role=checkbox],#main [aria-pressed]'))if(sig(x)===k){x.classList.add('pop');break}}}).observe($('main'),{childList:true});
// pages arrive gently, only when the page really changes
let shown='';const arrive=()=>{const h=location.hash;if(h===shown||calm.matches)return;shown=h;const b=document.body;b.classList.remove('enter');void b.offsetWidth;b.classList.add('enter');clearTimeout(arrive.t);arrive.t=setTimeout(()=>b.classList.remove('enter'),1100)};
addEventListener('hashchange',arrive);

// iPhone only shows pressed buttons when the page listens for touches
document.addEventListener('touchstart',()=>{},{passive:true});
