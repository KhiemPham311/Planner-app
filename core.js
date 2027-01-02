// ---------- small helpers ----------
const $=i=>document.getElementById(i), P={}, A={}, C={}, I={}, F={};
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0'), nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()), D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d||1)};
const today=()=>iso(new Date()), addD=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)}, diff=(a,b)=>Math.round((D(b)-D(a))/864e5);
const dow=s=>(D(s).getDay()+6)%7, monday=s=>addD(s,-dow(s)), weekOf=s=>[0,1,2,3,4,5,6].map(i=>addD(monday(s),i));
const fmt=(s,o)=>s?D(s).toLocaleDateString('en-GB',o||{day:'numeric',month:'short'}):'', DAY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const long={weekday:'long',day:'numeric',month:'long'}, MON=[...Array(12)].map((_,i)=>new Date(2027,i,1).toLocaleDateString('en-GB',{month:'long'}));
const addM=(ym,n)=>{const[y,m]=ym.split('-').map(Number),d=new Date(y,m-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const by=(k,r=1)=>(a,b)=>((a[k]??'')>(b[k]??'')?1:(a[k]??'')<(b[k]??'')?-1:0)*r, sum=(a,f)=>a.reduce((x,y)=>x+(+f(y)||0),0);
const plural=(n,w)=>n+' '+w+(n===1?'':'s'), until=s=>{const n=diff(today(),s);return n===0?'today':n===1?'tomorrow':n<0?plural(-n,'day')+' ago':'in '+plural(n,'day')};
const ic=(p,s=20)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
const IC={check:'M5 12.500l4.500 4.500L19 7.500',plus:'M12 5v14M5 12h14',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',heart:'M12 20C6 15.500 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 18 15.500 12 20z',gear:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',x:'M6 6l12 12M18 6L6 18',
 sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19',cal:'M4 6h16v14H4zM4 11h16M8 3v5M16 3v5',cap:'M2 9l10-5 10 5-10 5zM6 11.500V17c3 2.500 9 2.500 12 0v-5.500',star:'M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z',cam:'M4 7h4l2-3h4l2 3h4v12H4zM12 9.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',cup:'M5 8h12v7a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M9 2v3M13 2v3'};
const plus=ic(IC.plus), chk=ic(IC.check).replace('stroke-width="2"','stroke-width="3.5"');
const btn=(a,l,x='',c='btn')=>`<button class="${c}" data-a="${a}" ${x}>${l}</button>`;
const newB=(t,l,x='')=>btn('new',l||'Add',`data-t="${t}" ${x}`), plusB=(t,x='')=>btn('new',plus,`data-t="${t}" aria-label="Add ${e(T[t]?.n.toLowerCase())}" ${x}`,'ic');
const ck=(a,on,label,x='')=>`<button class="ck" role="checkbox" aria-checked="${!!on}" aria-label="${e(label)}" data-a="${a}" ${x}><i>${chk}</i></button>`;
const chips=(name,opts,cur)=>`<div class="chips">${opts.map(o=>`<button class="chip" aria-pressed="${o===cur}" data-a="flt" data-n="${name}" data-v="${e(o)}">${e(o)}</button>`).join('')}</div>`;
const bar=(v,m)=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,m?v/m*100:0))}%"></i></div>`;
const nav=(a,label,l='week')=>`<div class="nav">${btn(a,ic(IC.left),`data-n="-1" aria-label="Previous ${l}"`,'ic')}<span>${label}</span>${btn(a,ic(IC.right),`data-n="1" aria-label="Next ${l}"`,'ic')}</div>`;
const empty=(msg,sug,t)=>`<div class="empty"><p>${msg}</p>${sug?`<div class="chips">${sug.map(s=>btn('sug','+ '+e(s),`data-t="${t}" data-v="${e(s)}"`,'chip')).join('')}</div>`:''}</div>`;
const qa=(t,ph,x='')=>`<form class="qa" data-s="quick" data-t="${t}" ${x}><input id="qa-${t}${e((x.match(/data-k="(.*?)"/)||[])[1]||'')}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><button class="btn">Add</button></form>`;
const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const src=p=>typeof p==='string'&&p.startsWith('a:')?photoUrl(p)||BLANK:'';
const img=(p,alt='')=>src(p)?`<img src="${e(src(p))}" data-p="${e(p)}" alt="${e(alt)}">`:'';
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};

// ---------- flowers: the drawing used on Today and on cards without a photo ----------
function flower(k,x,y,h,s,c1,c2,open=true){
 const st=`<path d="M${x} ${y}q${k%2?9:-9} ${-h/2} 0 ${-h}" stroke="var(--stem)" stroke-width="3.500" fill="none"/><path d="M${x} ${y-h*.3}q${k%2?-20:20} -3 ${k%2?-25:25} -20q${k%2?22:-22} 0 ${k%2?25:-25} 20" fill="var(--stem)"/>`,t=`<g transform="translate(${x} ${y-h}) scale(${s})">`;
 if(!open)return st+t+`<path d="M0 8C-9 2-7-10 0-16 7-10 9 2 0 8z" fill="var(--stem)"/></g>`;
 const pet=(n,d)=>[...Array(n)].map((_,i)=>`<path d="${d}" transform="rotate(${i*360/n})" fill="${c1}"/>`).join('');
 const b=[()=>`<path d="M-17-24Q-10-15-6-23Q0-36 6-23Q10-15 17-24C22 2 12 12 0 12S-22 2-17-24z" fill="${c1}"/><path d="M0 12C-10 4-9-12 0-26 9-12 10 4 0 12z" fill="${c2}" opacity=".55"/>`,
  ()=>pet(10,'M0 0C-6-8-6-22 0-25 6-22 6-8 0 0z')+`<circle r="8" fill="${c2}"/>`,
  ()=>pet(5,'M0 0C-17-6-15-27 0-24 15-27 17-6 0 0z')+`<circle r="6.500" fill="${c2}"/>`,
  ()=>pet(8,'M0 0C-10-7-10-19 0-23 10-19 10-7 0 0z')+`<g transform="scale(.62) rotate(22)">${pet(8,'M0 0C-10-7-10-19 0-23 10-19 10-7 0 0z').replaceAll(c1,c2)}</g><circle r="4" fill="${c1}"/>`][k%4]();
 return st+t+b+'</g>';
}
const FC=[['var(--accent)','#ffd66b'],['#fff','#ffc23d'],['var(--pet)','var(--accent)'],['#ff9fb6','#fff3d6'],['#ffc23d','var(--pet)']];
const pick=(t,k)=>`<svg class="fl" style="--stem:var(--onfield)" viewBox="0 0 200 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[0,1,2].map(i=>{const h=hash(t)+i*7,c=FC[(h>>>2)%5];return flower(h,52+i*48,162,[74,104,66][i],1.25,c[0],c[1])}).join('')}</svg>`;
const ph=(p,t)=>src(p)?img(p,t):pick(t);

// ---------- data: one document per item ----------
const S=new Map(), dirty=new Set(), running=new Set(), failed=new Set(), UI={}; let ready=false,saveErr='',needLogin=false,pulling=false;
const brandT=()=>(opt('name','')?opt('name')+"'s ":'My ')+Math.max(2027,new Date().getFullYear());
const all=(t,f)=>{const r=[];for(const d of S.values())if(d.t===t&&(!f||f(d)))r.push(d);return r.sort(by('c'))};
const get=id=>S.get(id), set=()=>S.get('settings')||{t:'settings'}, cur=()=>set().cur||'Kč', opt=(k,d)=>set()[k]??d;
function put(id,patch,quiet){if(!ready)return;const was=S.get(id),o=was||{id,c:Date.now()},n={...o,...patch,id};for(const k in n)if(n[k]===undefined)delete n[k];S.set(id,n);mark(id,was);if(!quiet)render();return n}
const add=(t,o)=>put(nid(),{t,...o});
function del(id,quiet){if(!ready)return;const o=S.get(id);if(!o)return;S.delete(id);mark(id);render();if(quiet)return;let undone=false;toast('Deleted',()=>{undone=true;S.set(id,o);mark(id);render()});if(o.photo)setTimeout(()=>{if(!undone)dropPhoto(o.photo)},9000)}
const retry=()=>{for(const id of[...failed])if(!running.has(id)){dirty.add(id);flush(id)}};
function syncS(){$('sync').textContent=!ready?'':!navigator.onLine?'Offline':needLogin?'Sign in to sync':failed.size?(saveErr?'Not saved yet':'Waiting to sync'):running.size||dirty.size||pulling?'Syncing…':'Synced';$('sync').classList.toggle('fine',$('sync').textContent==='Synced')}
async function files(list,max){const r=[];if(!navigator.onLine||needLogin){toast(needLogin?'Sign in again to add photos.':'Adding a photo needs internet. Try again when you are online.');return r}toast('Adding photo…');for(const f of list)try{if(!f.type.startsWith('image/'))throw 0;r.push(await savePhoto(f,max))}catch(x){toast(x?.upload?'The photo could not be uploaded. Check your connection and try again.':/\.(arw|cr[23]|nef|raf|dng|orf|rw2|pef|srw)$/i.test(f.name)?'This is a RAW file straight from the camera. Save it as JPG first, then add it.':/\.hei[cf]$/i.test(f.name)?'This browser cannot open HEIC photos. Add it from the iPhone, or save it as JPG first.':'That photo could not be added. Try a JPG or PNG.');return r}toast('Photo added');return r}

// ---------- toast, render, theme ----------
let tt;function toast(m,undo){const b=$('toast');b.textContent=m;if(undo){const u=document.createElement('button');u.textContent='Undo';u.onclick=()=>{undo();b.className=''};b.append(u)}b.className='on';clearTimeout(tt);tt=setTimeout(()=>b.className='',undo?8000:3500)}
function banner(){syncS();let b=$('warn');if(!saveErr){b?.remove();return}if(!b){b=document.createElement('p');b.id='warn';b.className='warn';b.setAttribute('role','alert');$('head').after(b)}b.textContent=saveErr}
const NAV=[['today','Today','sun',[['today','Dashboard']]],['plan','Plan','cal',[['week','Week'],['inbox','Inbox'],['calendar','Calendar'],['habits','Habits'],['routines','Routines'],['projects','Projects'],['notes','Notes'],['reset','Weekly reset']]],['school','School','cap',[['school','Courses'],['timetable','Timetable'],['exams','Exams and deadlines'],['study','Study time']]],['dreams','Dreams','star',[['year','Your year'],['frames','Year in frames'],['goals','Goals'],['bucket','Bucket list'],['vision','Vision board']]],['insta','Posts','cam',[['feed','Feed preview'],['posts','Post plan'],['mood','Mood board'],['captions','Captions']]],['life','Life','cup',[['meals','Meals'],['workouts','Workouts'],['challenges','Challenges'],['money','Money'],['library','Library'],['travel','Travel'],['home','Home'],['people','People']]]];
let page='today';const hidden=()=>opt('hide',[]);
const band=(t,sub,acts='')=>{const g=NAV.find(g=>g[3].some(s=>s[0]===page));return`<div class="band"><div>${g?`<nav class="subs" data-keep="subs" aria-label="${g[1]} pages">${g[3].filter(s=>!hidden().includes(s[0])||s[0]===page).map(s=>`<a href="#${s[0]}" ${s[0]===page?'aria-current="page"':''}>${s[1]}${bdg(s[0])}</a>`).join('')}</nav>`:''}<div class="ttl"><div><h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div><div class="acts">${acts}</div></div></div></div>`};
// side bar groups: a group she opened or closed stays that way; the others open only while in use
const navOpen=(k,on)=>set().nav?.[k]??on;
A.navt=el=>{const g=el.closest('.ng'),o=!g.classList.contains('open');g.classList.toggle('open',o);el.setAttribute('aria-expanded',o);put('settings',{t:'settings',nav:{...set().nav,[el.dataset.k]:o}},true)};
const bdg=p=>{const n=p==='inbox'?all('inbox').length:0;return n?`<b class="bdg" aria-label="${plural(n,'thought')}">${n}</b>`:''};
let stale=false;
function render(remote){
 if(!ready)return;flushAll();const m=$('main'),f=document.activeElement;
 if(remote&&m.contains(f)&&/INPUT|TEXTAREA/.test(f.tagName)){stale=true;return}stale=false;
 const keep={},sc={};m.querySelectorAll('input[id],textarea[id]').forEach(x=>{if(x.dataset.i||x.value)keep[x.id]=x.value});m.querySelectorAll('[data-keep]').forEach(x=>sc[x.dataset.keep]=[x.scrollLeft,x.scrollTop]);
 const fid=m.contains(f)?f.id:'',sel=fid&&/text|search|area/.test(f.type)?[f.selectionStart,f.selectionEnd]:null,fk=m.contains(f)&&!fid?[f.dataset.a,f.dataset.id,f.dataset.k,f.dataset.n,f.dataset.v]:null;
 m.innerHTML=P[page]();document.title=opt('name','')?opt('name')+"'s planner":'Planner';
 for(const i in keep){const x=$(i);if(x&&(!x.dataset.i||i===fid)&&x.type!=='file')x.value=keep[i]}
 m.querySelectorAll('[data-keep]').forEach(x=>{const s=sc[x.dataset.keep];if(s)[x.scrollLeft,x.scrollTop]=s});
 if(fid&&$(fid)){$(fid).focus({preventScroll:true});if(sel)try{$(fid).setSelectionRange(...sel)}catch(x){}}
 else if(fk&&fk[0]){for(const x of m.querySelectorAll(`[data-a="${fk[0]}"]`))if(x.dataset.id===fk[1]&&x.dataset.k===fk[2]&&x.dataset.n===fk[3]&&x.dataset.v===fk[4]){x.focus({preventScroll:true});break}}
 $('brand').textContent=brandT();document.body.dataset.page=page;
 $('tabs').innerHTML=NAV.map(g=>{const s=g[3].filter(s=>!hidden().includes(s[0]));if(!s.length)return'';const on=g[3].some(x=>x[0]===page),many=s.length>1,op=many&&navOpen(g[0],on);return`<div class="ng ${on?'on':''} ${op?'open':''}"><a class="nm" href="#${s[0][0]}" ${on?'aria-current="true"':''}>${ic(IC[g[2]])}<span>${g[1]}</span></a>${many?`<button class="nt" data-a="navt" data-k="${g[0]}" aria-expanded="${op}" aria-label="Pages in ${g[1]}">${ic(IC.right,17)}</button><div class="sw"><div class="sn">${s.map(x=>`<a href="#${x[0]}" ${x[0]===page?'aria-current="page"':''}>${x[1]}${bdg(x[0])}</a>`).join('')}</div></div>`:''}</div>`}).join('');
 F[page]?.();
}
const go=()=>{const h=location.hash.slice(1),n=P[h]?h:'today';if(n!==page){if(page==='notes')UI.nl='';page=n;const m=$('main');m.innerHTML='';scrollTo(0,0)}render();document.querySelector('.subs [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'})};
const THEMES={Cherry:['#7a1436','#f7c6d3','#f0532d'],Sky:['#1b3f77','#bfdcf5','#e4572e'],Matcha:['#34502c','#d3e2b4','#e8704f'],Lilac:['#4a2a78','#dccbf4','#ec7a45'],Butter:['#6b3a12','#fbe08f','#d8432f'],Peach:['#8a2f1c','#ffccb0','#2f7f78'],Lagoon:['#0f4a4c','#b2e0d9','#f0654a'],Cocoa:['#3f2419','#e2ccb8','#b8405c'],Mono:['#1b1b1b','#e2e2e2','#d6336c']};
const FONTS={Romantic:['"Yeseva One",Georgia,serif',400],Round:['Quicksand,sans-serif',700],Handwritten:['"Dancing Script",cursive',700],Clean:['"Be Vietnam Pro",sans-serif',700]};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), hex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>v*t+y[i]*(1-t)))}, lum=h=>{const[r,g,b]=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const con=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}, fit=(c,bg,to,n=4.6)=>{let r=c;for(let i=1;i<=20&&con(r,bg)<n;i++)r=mix(to,c,i/20);return r};
function theme(){
 const s=set(),okc=c=>/^#[0-9a-f]{6}$/i.test(c||''),c=s.theme==='Custom'&&s.custom?.every?.(okc)?s.custom:THEMES[s.theme]||THEMES.Cherry,r=document.documentElement;
 const m=s.dark||'auto',dk=m==='dark'||m==='auto'&&(r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches);let[main,field,acc]=c,v;
 if(!dk){const head=fit(main,'#ffffff','#000000',5),fl=field;v={bg:mix(field,'#ffffff',.2),panel:'#ffffff',ink:mix(head,'#170d11',.4),mute:fit(mix(main,'#666666',.4),mix(field,'#ffffff',.2),'#000000'),line:mix(field,'#e8e4e5',.55),head,onhead:'#ffffff',field:fl,onfield:fit(mix(head,'#120509',.7),fl,lum(fl)>.2?'#000000':'#ffffff',6),btn:head,onbtn:'#ffffff'}}
 else{const bg=mix(main,'#121012',.16),panel=mix(main,'#1f1b1e',.24),fl=mix(main,'#17131a',.68),b=fit(field,panel,'#ffffff',6);v={bg,panel,ink:mix(field,'#ffffff',.2),mute:fit(mix(field,'#a09a9d',.4),panel,'#ffffff',5),line:mix(field,panel,.16),head:mix(main,'#0c080a',.45),onhead:'#ffffff',field:fl,onfield:fit(field,fl,'#ffffff',6),btn:b,onbtn:fit(main,b,'#000000',6)}}
 v.pet=dk?mix(field,'#ffffff',.8):v.head;v.accent=fit(acc,v.panel,dk?'#ffffff':'#000000',3);const f=FONTS[s.font]||FONTS.Romantic;v.disp=f[0];v.dw=f[1];
 let css='color-scheme:'+(dk?'dark':'light')+';';for(const k in v)css+=`--${k}:${v[k]};`;r.style.cssText=css;try{localStorage.setItem('pl-css',css);document.querySelector('meta[name=theme-color]').content=v.head}catch(x){}
}

// ---------- items: what each kind of thing has, and one form for all of them ----------
const AREAS=['Me','Love','Family','Friends','School','Work','Money','Health','Fun','Travel'], PS=['Idea','To shoot','To edit','Ready','Posted'], CATS=['Food','Transport','Shopping','Beauty','Fun','Home','School','Health','Travel','Gifts','Other'];
const T={
 task:{n:'Task',f:[['title','What needs doing','text',1],['date','Day','date',,'h'],['prio','Priority','sel',[['','Normal'],['1','Top priority']],'h'],['course','Course','ref','course'],['project','Project','ref','project'],['notes','Notes','area']]},
 event:{n:'Event',f:[['title','What is it','text',1],['date','Day','date',1,'h'],['repeat','Repeats','sel',[['','Never'],['weekly','Every week'],['monthly','Every month'],['yearly','Every year']],'h'],['start','Starts','time',,'h'],['end','Ends','time',,'h'],['until','Repeat until','date',,'h'],['place','Place','text',,'h'],['course','Course (puts it in the timetable)','ref','course'],['notes','Notes','area']]},
 habit:{n:'Habit',f:[['title','Habit','text',1],['goal','Days a week','num',,,7]]},
 routine:{n:'Routine',f:[['title','Name','text',1],['when','When','sel',['Morning','Evening','Weekly','Monthly']],['steps','Steps','plain']]},
 project:{n:'Project',f:[['title','Project','text',1],['photo','Cover photo','photo'],['area','Area','sel',AREAS,'h'],['status','Status','sel',['Not started','In progress','On hold','Finished'],'h'],['due','Finish by','date'],['next','Next step','text'],['notes','Notes','area']]},
 goal:{n:'Goal',f:[['title','Goal','text',1],['area','Area','sel',AREAS,'h'],['by','By when','date',,'h'],['why','Why it matters to you','area'],['photo','Photo','photo'],['steps','Steps to get there','list']]},
 bucket:{n:'Dream',f:[['title','Dream','text',1],['photo','Photo','photo'],['area','Kind','sel',['Travel','Adventure','Together','Learn','Create','Treat'],'h'],['date','When','date',,'h'],['notes','Notes','area'],['done','Done it','chk']]},
 course:{n:'Course',f:[['title','Course','text',1],['code','Code','text',,'h'],['credits','Credits','num',,'h'],['teacher','Teacher','text',,'h'],['room','Room','text',,'h'],['link','Link to materials','text'],['color','Colour','color'],['grade','Final grade','text',,'h'],['notes','Notes','area']]},
 exam:{n:'Exam or deadline',f:[['title','Title','text',1],['kind','Kind','sel',['Exam','Test','Assignment','Presentation','Reading'],'h'],['course','Course','ref','course','h'],['date','Date','date',1,'h'],['time','Time','time',,'h'],['place','Place','text',,'h'],['weight','Weight, %','num',,'h'],['steps','What to prepare','list'],['grade','Result','text'],['done','Finished','chk']]},
 study:{n:'Study session',f:[['course','Course','ref','course'],['date','Day','date',1,'h'],['mins','Minutes','num',1,'h'],['title','What you studied','text']]},
 post:{n:'Post',f:[['title','Idea','text',1],['photo','Photo or cover','photo'],['status','Stage','sel',PS,'h'],['kind','Format','sel',['Photo','Carousel','Reel','Story'],'h'],['date','Post on','date',,'h'],['time','Time','time',,'h'],['caption','Caption','area'],['tags','Hashtags','area'],['shots','Shots to take','list'],['notes','Location, outfit, music','area'],['link','Inspiration link','text']]},
 snip:{n:'Caption',f:[['title','Name','text',1],['kind','Kind','sel',['Caption','Hashtags','Bio','Hook']],['body','Text','area']]},
 recipe:{n:'Recipe',f:[['title','Recipe','text',1],['photo','Photo','photo'],['kind','Good for','sel',['Breakfast','Lunch','Dinner','Snack','Dessert'],'h'],['mins','Minutes','num',,'h'],['ingredients','Ingredients','plain'],['method','How to make it','area'],['link','Link','text']]},
 meal:{n:'Meal',f:[['recipe','From your recipes','ref','recipe'],['title','Or write it here','text'],['date','Day','date',1,'h'],['slot','Meal','sel',['Breakfast','Lunch','Dinner','Snack'],'h']]},
 shop:{n:'Item',f:[['title','Item','text',1],['done','Bought','chk']]},
 workout:{n:'Workout',f:[['title','Workout','text',1],['date','Day','date',1,'h'],['mins','Minutes','num',,'h'],['kind','Kind','sel',['Strength','Pilates','Yoga','Run','Walk','Dance','Swim','Other']],['notes','Exercises or notes','area'],['done','Done','chk']]},
 challenge:{n:'Challenge',f:[['title','Challenge','text',1],['days','How many days','num',1,'h',30],['date','Start','date',1,'h'],['why','Your reward at the end','text']]},
 money:{n:'Money entry',f:[['title','What for','text',1],['amount','Amount','num',1,'h'],['kind','Kind','sel',['Spent','Came in'],'h'],['cat','Category','sel',CATS,'h'],['date','Day','date',1,'h']]},
 bill:{n:'Regular bill',f:[['title','Bill','text',1],['amount','Amount','num',1,'h'],['day','Day of the month','num',1,'h',1],['cat','Category','sel',CATS]]},
 saving:{n:'Savings pot',f:[['title','Saving for','text',1],['target','Target','num',1,'h'],['saved','Saved so far','num',,'h'],['by','By','date']]},
 book:{n:'Book',f:[['title','Title','text',1],['author','Author','text'],['photo','Cover','photo'],['status','Shelf','sel',['Want to read','Reading','Finished'],'h'],['genre','Genre','text',,'h'],['pages','Pages','num',,'h'],['at','Page you are on','num',,'h'],['started','Started','date',,'h'],['finished','Finished','date',,'h'],['rating','Your rating','stars'],['quote','Favourite quote','area'],['notes','What you thought','area']]},
 trip:{n:'Trip',f:[['title','Where to','text',1],['photo','Photo','photo'],['date','From','date',,'h'],['to','To','date',,'h'],['budget','Budget','num',,'h'],['who','With','text',,'h'],['stay','Staying at','text'],['places','Places to see','list'],['packing','Packing list','list'],['notes','Flights, bookings, notes','area']]},
 chore:{n:'Chore',f:[['title','Chore','text',1],['room','Room','text',,'h'],['every','Every how many days','num',1,'h',7]]},
 person:{n:'Person',f:[['title','Name','text',1],['photo','Photo','photo'],['bday','Birthday','date'],['gifts','Gift ideas','list'],['notes','Things to remember','area']]},
 inbox:{n:'Thought',f:[['title','Thought','area']]},
 note:{n:'Note',f:[]}
};
let dlg=null;
const lrow=(k,d,t,box)=>`<div class="lr">${box?`<input type="checkbox" aria-label="Done" ${d?'checked':''}>`:''}<input value="${e(t)}" data-l="${k}" aria-label="List item" placeholder="Add one more">${btn('lrm',ic(IC.x,18),'aria-label="Remove"','ic')}</div>`;
const pfield=(k,v)=>`<div class="pf" data-pf="${k}">${img(v)}<span class="filebtn btn alt">${v?'Change photo':'Choose a photo'}<input type="file" accept="image/*" data-c="pf" data-k="${k}" aria-label="Choose a photo"></span>${v?btn('pfx','Remove',`data-k="${k}" type="button"`,'lnk'):''}</div>`;
function field([k,l,t,o,h,dv],v){v=v??dv??'';const i='f-'+k,L=(x)=>`<label ${h?'data-h':''}>${l}${x}</label>`;
 if(t==='area')return L(`<textarea id="${i}">${e(v)}</textarea>`);
 if(t==='sel')return L(`<select id="${i}">${o.map(x=>{const a=Array.isArray(x)?x:[x,x];return`<option value="${e(a[0])}" ${a[0]===v?'selected':''}>${e(a[1])}</option>`}).join('')}</select>`);
 if(t==='ref'){const a=all(o);return a.length?L(`<select id="${i}"><option value="">None</option>${a.map(x=>`<option value="${x.id}" ${x.id===v?'selected':''}>${e(x.title)}</option>`).join('')}</select>`):''}
 if(t==='list'||t==='plain'){const a=Array.isArray(v)?v:[];return`<div class="fl0" data-list="${k}"><span>${l}</span><div>${[...a,{x:''}].map(r=>lrow(k,r.d,r.x??r,t==='list')).join('')}</div></div>`}
 if(t==='photo')return`<div class="fl0"><span>${l}</span>${pfield(k,v)}</div>`;
 if(t==='chk')return`<label style="display:flex;align-items:center;gap:10px;min-height:44px"><input type="checkbox" id="${i}" ${v?'checked':''} style="width:22px;height:22px;accent-color:var(--btn)">${l}</label>`;
 if(t==='stars')return`<div class="fl0"><span>${l}</span><div class="sr" data-stars="${+v||0}">${[1,2,3,4,5].map(n=>btn('star',n<=v?'★':'☆',`type="button" data-n="${n}" aria-label="${plural(n,'star')}"`,'')).join('')}</div></div>`;
 if(t==='color')return L(`<input type="color" id="${i}" value="${/^#[0-9a-f]{6}$/i.test(v)?v:'#8a63d2'}">`);
 return L(`<input id="${i}" type="${{text:'text',date:'date',time:'time',num:'number'}[t]}" ${t==='num'?'step="any" min="0" inputmode="decimal"':''} value="${e(v)}" ${o===1?'required':''} ${t==='date'||t==='time'?`data-hint="${t==='date'?'Pick a day':'Pick a time'}" ${v?'':`data-none="${t==='date'?'Pick a day':'Pick a time'}"`}`:''} autocomplete="off">`);
}
function openForm(t,id,defs={},typed){
 const o=typed?{...(id?get(id):defs),...typed}:id?get(id):defs;if(!o)return;const s=T[t];dlg={t,id,photos:{},was:o,fresh:[]};
 let out='',buf=[];const fl=()=>{while(buf.length)out+=buf.length>1?`<div class="two">${buf.shift()}${buf.shift()}</div>`:buf.shift()};
 for(const f of s.f){const x=field(f,o[f[0]]);if(!x)continue;if(f[4]==='h')buf.push(x);else{fl();out+=x}if(f[2]==='photo')dlg.photos[f[0]]=o[f[0]]||''}fl();
 $('dlg').innerHTML=`<form class="f" data-s="form" novalidate><div class="hd" style="margin:0"><h2>${id?e(s.n):'New '+e(s.n.toLowerCase())}</h2>${btn('close',ic(IC.x),'type="button" aria-label="Close"','ic')}</div>${out}${id&&OWN.includes(t)?ownNotes(id):''}<p class="err" role="alert" hidden></p><div class="foot">${id?btn('delForm','Delete','type="button"','lnk'):'<span></span>'}<button class="btn">Save</button></div></form>`;
 if($('dlg').open)$('dlg').close();$('dlg').showModal();$('dlg').scrollTop=0;dlg.start=JSON.stringify(readForm());if(!id&&mouseUser())$('dlg').querySelector('input:not([type=file]),select')?.focus();
}
const mouseUser=()=>matchMedia('(hover:hover) and (pointer:fine)').matches; // on a phone, focusing would throw the keyboard up at once
const NUM1=['days','every','goal','day'];
function readForm(){const o={};for(const[k,,t]of T[dlg.t].f){const x=$('f-'+k);
 if(t==='list'||t==='plain'){o[k]=[...$('dlg').querySelectorAll(`[data-list="${k}"] .lr`)].map(r=>({x:r.querySelector('[data-l]').value.trim(),d:!!r.querySelector('[type=checkbox]')?.checked})).filter(r=>r.x)}
 else if(t==='photo')o[k]=dlg.photos[k];else if(t==='stars')o[k]=+$('dlg').querySelector('[data-stars]').dataset.stars;else if(!x)o[k]=dlg.was[k]??'';else if(t==='chk')o[k]=x.checked;else if(t==='num'){const v=Math.min(1e12,Math.max(0,+x.value||0));o[k]=x.value===''?'':NUM1.includes(k)?Math.max(1,Math.round(v)):v}else o[k]=x.value.trim()}return o}
function shut(saved){if(!dlg)return;if(!saved)dlg.fresh.forEach(dropPhoto);dlg=null;$('dlg').close();$('dlg').innerHTML=''}
F.form=()=>{const o=readForm(),t=dlg.t,err=$('dlg').querySelector('.err');for(const[k,l,ty,r]of T[t].f)if(r===1&&(o[k]===''||o[k]==null)){err.hidden=false;err.textContent=l+' is needed.';$('f-'+k).focus();return}
 if(t==='meal'&&!o.recipe&&!o.title){err.hidden=false;err.textContent='Pick a recipe or write the meal.';return}
 if(o.link&&/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(o.link))o.link='https://'+o.link;if(t==='book'&&o.status==='Finished'&&!o.finished)o.finished=today();if(t==='post'&&dlg.was.pos==null)o.pos=Date.now();
 for(const k in dlg.photos)if(dlg.was[k]&&dlg.was[k]!==o[k])dropPhoto(dlg.was[k]);
 const extra=dlg.id?{}:Object.fromEntries(Object.entries(dlg.was).filter(([k])=>!(k in o)));put(dlg.id||nid(),{t,...extra,...o});shut(true)};
A.new=el=>{const{t,a,id,n,k,...d}=el.dataset;openForm(t,null,{date:['event','exam','study','workout','challenge','money','meal'].includes(t)?today():'',...d})};
A.open=el=>{const o=get(el.dataset.id);if(!o)return;if(o.t==='note'){UI.note=o.id;UI.nopen=1;location.hash='notes';render();return}openForm(o.t,o.id)};
const closeForm=()=>{if(!dlg)return;if(!T[dlg.t]||dlg.fresh.length)return shut();const v=readForm(),{t,id,was,start}=dlg;const ch=JSON.stringify(v)!==start;shut();if(ch)toast('Closed without saving',()=>openForm(t,id,was,v))};A.close=closeForm;A.delForm=()=>{const i=dlg.id;shut(true);del(i)};A.rm=el=>del(el.dataset.id);
A.lrm=el=>{const p=el.closest('.lr'),w=p.parentNode;if(w.children.length>1)p.remove();else p.querySelector('[data-l]').value=''};
A.star=el=>{const w=el.parentNode,n=+el.dataset.n===+w.dataset.stars?0:+el.dataset.n;w.dataset.stars=n;[...w.children].forEach((b,i)=>b.textContent=i<n?'★':'☆')};
A.pfx=el=>{const k=el.dataset.k;dlg.photos[k]='';el.closest('.pf').outerHTML=pfield(k,'')};
C.pf=async el=>{const k=el.dataset.k,d=dlg,r=await files([...el.files].slice(0,1));if(!r[0])return;if(dlg!==d){dropPhoto(r[0].p);return}if(d.photos[k]&&d.fresh.includes(d.photos[k]))dropPhoto(d.photos[k]);d.photos[k]=r[0].p;d.fresh.push(r[0].p);const w=$('dlg').querySelector(`[data-pf="${k}"]`);if(w)w.outerHTML=pfield(k,r[0].p)};
A.sug=el=>{const{t,v}=el.dataset;add(t,{title:v,...(SUG[t]?.(v)||{})})};const SUG={habit:()=>({goal:7,log:{}}),bucket:()=>({area:'Together'}),challenge:()=>({days:30,date:today(),log:[]}),chore:()=>({every:7}),goal:()=>({area:'Me',steps:[]}),post:()=>({status:'Idea',kind:'Photo',pos:Date.now()}),book:()=>({status:'Want to read'})};
F.quick=(f)=>{const i=f.querySelector('input'),v=i.value.trim();if(!v)return;i.value='';const{t,s,...d}=f.dataset;add(t,{title:v,...(SUG[t]?.(v)||{}),...d})};
// one place that knows how to turn a loose thought into each kind of thing
const MAKE={inbox:['your inbox',v=>add('inbox',{title:v})],today:["today's tasks",v=>add('task',{title:v,date:today()})],later:['tasks for later',v=>add('task',{title:v,date:''})],note:['your notes',v=>v.length>70?add('note',{title:v.slice(0,60).replace(/\s+\S*$/,'')+'…',body:v,u:Date.now()}):add('note',{title:v,body:'',u:Date.now()})],post:['your post plan',v=>add('post',{title:v,...SUG.post()})],bucket:['your bucket list',v=>add('bucket',{title:v,area:'Together'})],shop:['the shopping list',v=>add('shop',{title:v})],book:['your library',v=>add('book',{title:v,status:'Want to read'})]};
F.catch=()=>{const i=$('catch'),v=i.value.trim(),m=MAKE[$('catchto').value];if(!v||!ready)return;i.value='';m[1](v);toast('Saved to '+m[0])};
A.flt=el=>{UI[el.dataset.n]=el.dataset.v;render()};
A.done=el=>{const o=get(el.dataset.id);put(o.id,{done:!o.done,at2:o.done?undefined:today()})};
A.li=el=>{const o=get(el.dataset.id),k=el.dataset.k,l=structuredClone(o[k]||[]);l[el.dataset.n].d=!l[el.dataset.n].d;put(o.id,{[k]:l})};
A.copy=async el=>{const o=get(el.dataset.id),x=el.dataset.k?o[el.dataset.k]:[o.caption,o.tags].filter(Boolean).join('\n\n');try{await navigator.clipboard.writeText(x||'');toast('Copied')}catch(r){toast('Copying is blocked here. Open it and copy the text.')}};
const lis=(o,k,n=99)=>(o[k]||[]).slice(0,n).map((s,i)=>`<div class="row ${s.d?'done':''}">${ck('li',s.d,s.x,`data-id="${o.id}" data-k="${k}" data-n="${i}"`)}<span class="t">${e(s.x)}</span></div>`).join('');
const prog=l=>l?.length?l.filter(s=>s.d).length/l.length*100:0;
A.search=()=>{shut();$('dlg').innerHTML=`<div class="f"><div class="hd" style="margin:0"><h2>Search</h2>${btn('close2',ic(IC.x),'aria-label="Close"','ic')}</div><input id="q" data-i="q" placeholder="Search everything" aria-label="Search everything" autocomplete="off"><div id="qr"></div></div>`;$('dlg').showModal();$('q').focus()};
A.close2=()=>$('dlg').close();
I.q=el=>{const q=el.value.toLowerCase().trim();$('qr').innerHTML=q?([...S.values()].filter(o=>T[o.t]&&[o.title,o.key,o.body,o.notes,o.author,o.caption,o.quote].some(x=>String(x||'').toLowerCase().includes(q))).slice(0,30).map(o=>`<div class="row"><button class="t" data-a="found" data-id="${o.id}">${e(o.title||T[o.t].n)}<small>${T[o.t].n}${o.date?', '+fmt(o.date):''}${o.key?': '+e(o.key):''}</small></button></div>`).join('')||'<p class="mute">Nothing found. Try another word.</p>'):''};
A.found=el=>{$('dlg').close();A.open(el)};

// ---------- everything that has a date ----------
const inMonth=(ym,n)=>ym+'-'+pad(Math.min(n,diff(ym+'-01',addM(ym,1)+'-01'))), yearly=(s,y)=>inMonth(y+s.slice(4,7),+s.slice(8));
const occurs=(o,d)=>{if(!o.date||d<o.date||(o.until&&d>o.until))return false;if(d===o.date)return true;return o.repeat==='weekly'?dow(d)===dow(o.date):o.repeat==='monthly'?d===inMonth(d.slice(0,7),+o.date.slice(8)):o.repeat==='yearly'?d===yearly(o.date,d.slice(0,4)):false};
function onDay(d){const r=[],p=(o,k,x={})=>r.push({o,k,title:o.title,s:o.start||o.time||'',e:o.end||'',...x});
 for(const o of S.values())switch(o.t){case'event':occurs(o,d)&&p(o,o.course?'school':'event',{sub:o.place||get(o.course)?.room});break;case'exam':o.date===d&&p(o,'school',{title:o.kind+': '+o.title,sub:o.place});break;case'post':o.date===d&&p(o,'post',{sub:o.kind+', '+(o.status||'').toLowerCase()});break;case'trip':o.date&&o.date<=d&&d<=(o.to||o.date)&&p(o,'trip');break;case'person':o.bday&&d===yearly(o.bday,d.slice(0,4))&&p(o,'bday',{title:o.title+"'s birthday"});break;case'goal':o.by===d&&p(o,'goal');break;case'project':o.due===d&&p(o,'goal',{sub:'Due'});break;case'workout':o.date===d&&p(o,'trip',{sub:o.mins?o.mins+' min':''});break;case'bucket':o.date===d&&p(o,'goal')}
 return r.sort(by('s'))}
const itB=(i,x='')=>`<button class="it" style="--k:var(--k-${i.k})${x}" data-a="open" data-id="${i.o.id}">${e(i.title)}${i.s||i.sub?`<small>${[i.s+(i.e?' to '+i.e:''),e(i.sub||'')].filter(Boolean).join(', ')}</small>`:''}</button>`;
const taskR=(o,x='')=>`<div class="row ${o.done?'done':''}" ${x}>${ck('done',o.done,o.title,`data-id="${o.id}"`)}<button class="t" data-a="open" data-id="${o.id}">${o.prio?'<b>'+e(o.title)+'</b>':e(o.title)}${get(o.course)||get(o.project)?`<small>${e((get(o.course)||get(o.project)).title)}</small>`:''}</button></div>`;
const tasks=d=>all('task',o=>(o.date||'')===d).sort((a,b)=>!!a.done-!!b.done||(b.prio||0)-(a.prio||0)||a.c-b.c);
