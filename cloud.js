// ---------- Sign-in, syncing and the copy kept on this device ----------
const cfg=window.PLANNER||{};let sb=null,uid='',email='',idb=null;
const userEmail=()=>email, ver=new Map(), gone=new Set(), urls=new Map(), asked=new Set();
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(x){return null}};
// device copy: docs (the items), pending (changes not sent yet), photos (files already seen)
const openDb=()=>new Promise(ok=>{let r;try{r=indexedDB.open('planner-app',1)}catch(x){return ok(null)}r.onupgradeneeded=()=>['docs','pending','photos'].forEach(n=>r.result.createObjectStore(n));r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)});
const tx=(stores,f,m='readwrite')=>new Promise(ok=>{if(!idb)return ok();const t=idb.transaction(stores,m),q=f(...stores.map(s=>t.objectStore(s)));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>ok()});
const keep=(id,d)=>tx(['docs'],s=>{d?s.put(d,id):s.delete(id)});
function mark(id){dirty.add(id);const d=S.get(id);if(d)gone.delete(id);else gone.add(id);tx(['docs','pending'],(s,p)=>{d?s.put(d,id):s.delete(id);p.put(1,id)});flush(id)}
const offline=r=>r.status===0||/fetch|network|load failed|timeout/i.test(r.error?.message||'');
const denied=r=>r.status===401||r.status===403||['PGRST301','PGRST303','42501'].includes(r.error?.code);
async function flush(id){
 if(running.has(id)||!sb||needLogin){if(needLogin)failed.add(id);syncS();return}
 running.add(id);syncS();
 try{while(dirty.has(id)){dirty.delete(id);const d=S.get(id);let r;
  try{r=d?await sb.from('items').upsert({user_id:uid,id,data:d},{onConflict:'user_id,id'}).select('updated_at').single():await sb.from('items').delete().eq('user_id',uid).eq('id',id)}catch(x){r={error:x,status:0}}
  if(!r.error){failed.delete(id);if(r.data)ver.set(id,Date.parse(r.data.updated_at));if(!dirty.has(id))await tx(['pending'],p=>{p.delete(id)});if(saveErr&&!failed.size){saveErr='';banner()}continue}
  failed.add(id);if(denied(r)){signIn('Please sign in again to keep syncing.')}else if(!offline(r)){saveErr='The last change is kept on this device but could not be synced yet.';banner()}break}
 }finally{running.delete(id);syncS()}}
const busy=id=>dirty.has(id)||running.has(id)||failed.has(id);
function take(id,data,at){const t=Date.parse(at);if(busy(id)||gone.has(id)||t<(ver.get(id)||0))return false;ver.set(id,t);const v={...data,id};if(JSON.stringify(S.get(id))===JSON.stringify(v))return false;S.set(id,v);keep(id,v);return true}
async function pull(){
 if(pulling||!sb||needLogin)return false;pulling=true;syncS();
 try{const t0=new Map(ver),rows=[];for(let i=0;;i+=500){const r=await sb.from('items').select('id,data,updated_at').eq('user_id',uid).order('id').range(i,i+499);if(r.error){if(denied(r))signIn('Please sign in again to keep syncing.');return false}rows.push(...r.data);if(r.data.length<500)break}
  let ch=false;const seen=new Set();for(const r of rows){seen.add(r.id);if(take(r.id,r.data,r.updated_at))ch=true}
  for(const id of[...S.keys()])if(!seen.has(id)&&!busy(id)&&ver.get(id)===t0.get(id)){S.delete(id);ver.delete(id);keep(id);ch=true}
  ls('pl-synced','1');if(ready&&ch){theme();letterText();render(true)}return true
 }catch(x){return false}finally{pulling=false;syncS()}}
async function sync(){if(!sb||needLogin)return;retry();await pull()}
let chan=null;function live(){if(chan)sb.removeChannel(chan);chan=sb.channel('items').on('postgres_changes',{event:'*',schema:'public',table:'items'},p=>{let ch=false;if(p.eventType==='DELETE'){const id=p.old?.id;if((!p.old?.user_id||p.old.user_id===uid)&&S.has(id)&&!busy(id)){S.delete(id);ver.delete(id);keep(id);ch=true}}else if(p.new?.user_id===uid&&p.new.data)ch=take(p.new.id,p.new.data,p.new.updated_at);if(ch&&ready){theme();render(true)}}).subscribe(s=>{if(s==='SUBSCRIBED')pull()})}
// photos: private files, fetched with the login and then kept on the device
function photoUrl(p){if(urls.has(p))return urls.get(p);if(!asked.has(p)){asked.add(p);(async()=>{let b=await tx(['photos'],s=>s.get(p),'readonly');if(!b&&sb&&!needLogin){try{const r=await sb.storage.from('photos').download(p.slice(2));b=r.data;if(b)tx(['photos'],s=>{s.put(b,p)})}catch(x){}}if(!b){setTimeout(()=>asked.delete(p),15000);return}const u=URL.createObjectURL(b);urls.set(p,u);document.querySelectorAll('img[data-p]').forEach(i=>{if(i.dataset.p===p)i.src=u})})()}return''}
async function savePhoto(file){const url=URL.createObjectURL(file);let b,w;try{const im=new Image();im.src=url;await im.decode();const k=Math.min(1,1500/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,im.naturalWidth*k);c.height=Math.max(1,im.naturalHeight*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);w=c.width/c.height;b=await new Promise(r=>c.toBlob(r,'image/jpeg',.84))}finally{URL.revokeObjectURL(url)}
 const path=uid+'/'+nid()+'.jpg',r=await sb.storage.from('photos').upload(path,b,{contentType:'image/jpeg',cacheControl:'31536000'});if(r.error)throw{upload:true};const p='a:'+path;await tx(['photos'],s=>{s.put(b,p)});urls.set(p,URL.createObjectURL(b));return{p,r:w}}
async function dropPhoto(p){if(!p?.startsWith?.('a:'))return;tx(['photos'],s=>{s.delete(p)});try{await sb.storage.from('photos').remove([p.slice(2)])}catch(x){}}
// sign in and out
function signIn(note){needLogin=true;$('lnote').textContent=note||'Sign in to open your planner.';$('lemail').value=email||'';$('login').hidden=false;inertAll(true);syncS()}
F.login=async f=>{const b=f.querySelector('button'),er=$('lerr');b.disabled=true;er.hidden=true;let r;try{r=await sb.auth.signInWithPassword({email:$('lemail').value.trim(),password:$('lpass').value})}catch(x){r={error:x}}b.disabled=false;
 if(r.error){er.hidden=false;er.textContent=/invalid login/i.test(r.error.message)?'That email and password do not match.':/fetch|network/i.test(r.error.message)?'No connection. Check your internet and try again.':'Sign-in did not work: '+r.error.message;return}
 $('lpass').value='';const u=r.data.user;if(ls('pl-uid')&&ls('pl-uid')!==u.id)await wipe();uid=u.id;email=u.email||'';ls('pl-uid',uid);ls('pl-email',email);needLogin=false;$('login').hidden=true;inertAll(false);if(ready){live();sync()}else first()};
async function wipe(){S.clear();ver.clear();gone.clear();dirty.clear();failed.clear();await tx(['docs','pending','photos'],(a,b,c)=>{a.clear();b.clear();c.clear()});['pl-synced','pl-uid','pl-email','pl-css'].forEach(k=>ls(k,null));ready=false}
let sure=0;A.signout=async()=>{flushAll();retry();if((dirty.size||running.size||failed.size)&&Date.now()-sure>8000){sure=Date.now();toast('Some changes are not synced yet. Press Sign out again to leave without them.');return}try{await sb.auth.signOut({scope:'local'})}catch(x){}await wipe();location.replace(location.pathname)};
F.pass=async f=>{const a=$('np1').value,b=$('np2').value;if(a.length<10)return toast('Use at least 10 characters.');if(a!==b)return toast('The two passwords are not the same.');const r=await sb.auth.updateUser({password:a});if(r.error)return toast('Not changed: '+r.error.message);f.reset();toast('Password changed')};
// start
function start(){if(ready)return;ready=true;theme();letterText();page=P[location.hash.slice(1)]?location.hash.slice(1):'today';render();syncS();if(set().msg&&!set().seen)A.replay()}
async function first(){$('load').textContent='Opening your planner…';if(await pull()){start();live()}else if(!needLogin){$('load').innerHTML='The planner could not be reached. Check your internet.<br><br>'+btn('again','Try again')}}
A.again=()=>first();
const badKey=k=>{if(/^sb_secret_/.test(k))return true;try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch(x){return false}};
(async()=>{theme();$('lfl').innerHTML=[0,1,2,3,4].map(i=>flower(i+1,40+i*55,124,[58,82,64,86,56][i],.95,...FC[i])).join('');
 if('serviceWorker'in navigator&&location.protocol!=='file:')updates();
 if(!/^https:\/\/[\w-]+\.supabase\.co\/?$/.test(cfg.url||'')||!cfg.key||/PASTE/.test(cfg.key)){$('load').textContent='Not set up yet. Add the project address and public key to config.js.';return}
 if(badKey(cfg.key)){$('load').textContent='Stopped: config.js holds a secret key. Replace it with the publishable key, and create a new secret key in Supabase.';return}
 sb=supabase.createClient(cfg.url,cfg.key,{auth:{storageKey:'planner-login',detectSessionInUrl:false}});
 idb=await openDb();uid=ls('pl-uid')||'';email=ls('pl-email')||'';
 if(!uid||!ls('planner-login'))return signIn();
 sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&!sure&&ls('pl-uid'))signIn('Please sign in again to keep syncing.')});
 if(ls('pl-synced')&&idb){const ks=await tx(['pending'],p=>p.getAllKeys(),'readonly')||[];(await tx(['docs'],s=>s.getAll(),'readonly')||[]).forEach(d=>S.set(d.id,d));ks.forEach(k=>{failed.add(k);if(!S.has(k))gone.add(k)});start();live();sync()}else first();
})();
addEventListener('online',()=>{syncS();sync()});addEventListener('offline',syncS);setInterval(()=>failed.size&&retry(),20000);setInterval(()=>!document.hidden&&ready&&pull(),120000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready)sync()});

// new versions: look for one when the planner is opened or comes back, then switch over when she is not in the middle of something
function updates(){const sw=navigator.serviceWorker;let had=!!sw.controller,due=false,last=0,reg=null;
 const swap=()=>{const f=document.activeElement;if(!due||$('dlg').open||!$('login').hidden&&$('lpass').value||$('letter').classList.contains('show')||/INPUT|TEXTAREA|SELECT/.test(f?.tagName)&&!document.hidden||dr)return;due=false;flushAll();setTimeout(()=>location.reload(),250)};
 const look=()=>{if(reg&&Date.now()-last>60000){last=Date.now();reg.update().catch(()=>{})}};
 sw.addEventListener('controllerchange',()=>{if(!had){had=true;return}due=true;swap()});
 sw.register('sw.js',{updateViaCache:'none'}).then(r=>{reg=r;look()}).catch(()=>{});
 document.addEventListener('visibilitychange',()=>{swap();if(!document.hidden)look()});document.addEventListener('focusout',()=>setTimeout(swap,300));setInterval(()=>{swap();look()},15000)}
