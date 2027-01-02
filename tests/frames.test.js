const {chromium}=require('/opt/npm-tools/node_modules/playwright');const B=require('./srv.js');let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
(async()=>{await B.start();const br=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const open=async(w,h,set)=>{const c=await br.newContext({viewport:{width:w,height:h},hasTouch:w<800,isMobile:w<800,deviceScaleFactor:w<800?2:1}),p=await c.newPage();p.on('pageerror',e=>ok('script '+e.message,false));p.clk=w<800?'tap':'click';await p.goto('http://localhost:8300/');await p.waitForTimeout(400);await p.fill('#lemail','a@b.c');await p.fill('#lpass','x');await p.click('#login .btn');await p.waitForTimeout(1400);return p};
const W=(p,n=500)=>p.waitForTimeout(n);
B.fresh();Object.assign(B.st.rows.get('settings').data,{theme:'Cherry',dark:'light',dash:[['today','L'],['habits','T']],dashV:2});
const p=await open(393,760);ok('tile appears on an arranged dashboard',await p.locator('[data-tile=frame]').count()===1);await p.screenshot({path:'f1.png'});
let fc=p.waitForEvent('filechooser');await p.tap('[data-tile=frame] [data-a=fpick]');await (await fc).setFiles(require('path').join(__dirname,'fr/p1.jpg'));await W(p,1500);
ok('photo saved from the dashboard',await p.evaluate(()=>!!frame(today())?.photo&&thumbOk(frame(today()).th).length>500));console.log('   thumb bytes',await p.evaluate(()=>frame(today()).th.length));
await p.evaluate(()=>location.hash='frames');await W(p,900);await p.fill('#fwt','Coffee & <b>snow</b>');await W(p,900);ok('words saved',await p.evaluate(()=>frame(today()).x)==='Coffee & <b>snow</b>');ok('words reached the server',B.st.rows.get('day-'+await p.evaluate(()=>today()))?.data.x==='Coffee & <b>snow</b>');
// another day
await p.evaluate(()=>{UI.fy='2026';render()});await p.tap('[data-d="2026-12-25"]');await W(p);await p.screenshot({path:'f2.png'});fc=p.waitForEvent('filechooser');await p.tap('#dlg [data-a=fpick]');await (await fc).setFiles(require('path').join(__dirname,'fr/p2.jpg'));await W(p,1500);ok('older day saved, dialog shows it',await p.locator('#dlg .fbig img').count()===1);await p.fill('#fwd','Christmas');await p.screenshot({path:'f3.png'});
const old=await p.evaluate(()=>frame('2026-12-25').photo);fc=p.waitForEvent('filechooser');await p.tap('#dlg [data-a=fpick]');await (await fc).setFiles(require('path').join(__dirname,'fr/p3.jpg'));await W(p,1500);ok('photo changed, words kept',await p.evaluate(o=>frame('2026-12-25').photo!==o&&frame('2026-12-25').x==='Christmas',old));
await p.tap('#dlg .foot .btn');await W(p);ok('closed',!await p.evaluate(()=>$('dlg').open));
// not an image
await p.tap('[data-d="2026-12-20"]');fc=p.waitForEvent('filechooser');await p.tap('#dlg [data-a=fpick]');await (await fc).setFiles(__filename);await W(p);ok('a wrong file changes nothing',await p.evaluate(()=>!frame('2026-12-20')));await p.evaluate(()=>A.fclose());
// second device
const q=await open(1440,900);ok('other device has it',await q.evaluate(()=>!!frame('2026-12-25')?.photo));
// fill a year
await q.evaluate(async()=>{const src=[frame('2026-12-25'),frame(today())];for(let i=0;i<300;i+=1+(i%5==0)){const s=src[i%2],d=addD('2026-01-01',i);S.set(fid(d),{id:fid(d),t:'frame',date:d,photo:s.photo,th:s.th,x:i%3?'':'Day '+i})}});
await q.evaluate(()=>{location.hash='frames'});await W(q,900);await q.screenshot({path:'f4.png'});await q.evaluate(()=>{UI.fy='2026';render()});await W(q);await q.screenshot({path:'f5.png',fullPage:true});
console.log('   drawing a full year takes ms',await q.evaluate(()=>{const t=performance.now();for(let i=0;i<5;i++)render();return Math.round((performance.now()-t)/5)}));
await q.click('text=Play the year');await W(q,2600);const n1=await q.evaluate(()=>fl.i);ok('plays by itself '+n1,n1>=3);await q.screenshot({path:'f6.png'});await q.keyboard.press('ArrowLeft');const n2=await q.evaluate(()=>[fl.i,fl.play]);await W(q,900);ok('arrow stops and steps back',!n2[1]&&await q.evaluate(()=>fl.i)===n2[0]);await q.keyboard.press('Escape');await W(q,300);ok('escape closes',await q.evaluate(()=>!film.open&&!fl&&!UI.hold));
await q.evaluate(()=>{location.hash='today'});await W(q,900);await q.screenshot({path:'f7.png'});
await p.evaluate(()=>{const s=[frame('2026-12-25'),frame(today())];for(let i=0;i<280;i++){const d=addD('2026-01-01',i);S.set(fid(d),{id:fid(d),t:'frame',date:d,photo:s[i%2].photo,th:s[i%2].th})}render()});await W(p,300);await p.screenshot({path:'f8.png',fullPage:true});
await p.evaluate(()=>{UI.fy='';render();scrollTo(0,0)});await W(p,300);await p.screenshot({path:'f9.png'});await p.evaluate(()=>location.hash='today');await W(p,800);await p.screenshot({path:'f10.png',fullPage:true});
await p.evaluate(()=>{location.hash='frames'});await W(p,700);await p.tap('.fnow .fbig');await W(p,700);ok('phone full screen',await p.evaluate(()=>film.open));await p.screenshot({path:'f11.png'});await p.tap('#film [data-a=fend]');
// delete and undo
await p.evaluate(()=>fopen(today()));await W(p,300);await p.tap('#dlg [data-a=fdel]');await W(p,300);ok('deleted',await p.evaluate(()=>!frame(today())));await p.tap('#toast button');await W(p,400);ok('undo brings it back',await p.evaluate(()=>!!frame(today())?.photo));
ok('no page errors',!(await p.evaluate(()=>__E)).length&&!(await q.evaluate(()=>__E)).length);ok('not wider than the screen',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
console.log(bad?'PROBLEMS '+bad:'ALL GOOD');await br.close();process.exit()})()
