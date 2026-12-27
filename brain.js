// ---------- Second brain: inbox, notes that belong to things, key points, and notes that come back ----------
const OWN=['project','course','trip','post','goal','book'];
const OWNN={project:'Projects',course:'Courses',trip:'Trips',post:'Posts',goal:'Goals',book:'Books'};
const notesOf=id=>all('note',n=>n.link===id).sort((a,b)=>(b.u||0)-(a.u||0));
const nCount=id=>{const n=notesOf(id).length;return n?`<p>${btn('nfor',plural(n,'note'),`data-id="${id}"`,'lnk')}</p>`:''};
// inside the form of a project, course, trip, post, goal or book
const ownNotes=id=>`<div class="fl0"><span>Notes</span><div>${notesOf(id).map(n=>`<div class="row"><button type="button" class="t" data-a="fnote" data-id="${n.id}">${e(n.title||'Untitled')}<small>${e(n.key||(n.body||'').slice(0,70))}</small></button></div>`).join('')}<button type="button" class="lnk" data-a="fnote" data-own="${id}">Add a note</button></div></div>`;
// leaving the form for a note keeps what was typed in the form
A.fnote=el=>{const{id,own}=el.dataset;F.form();if(dlg)return;if(own){UI.nl=own;newNote(own)}else{UI.nl='';openNote(id)}};
const toNotes=()=>{if(page==='notes')render();else location.hash='notes'};
const openNote=id=>{UI.note=id;UI.nopen=1;toNotes()};
const newNote=link=>{const n=put(nid(),{t:'note',title:'',body:'',link:link||'',u:Date.now()},true);openNote(n.id);setTimeout(()=>$('ntitle')?.focus(),90)};
A.nfor=el=>{UI.nl=el.dataset.id;UI.note=notesOf(el.dataset.id)[0]?.id;UI.nopen=0;toNotes()};
A.nall=()=>{UI.nl='';render()};A.nnew=()=>newNote(get(UI.nl)?UI.nl:'');A.nsel=el=>{UI.note=el.dataset.id;UI.nopen=1;render()};A.nback=()=>{UI.nopen=0;render()};A.npin=el=>put(el.dataset.id,{pin:!get(el.dataset.id).pin});A.ndel=el=>{UI.nopen=0;UI.note='';del(el.dataset.id)};
A.nowner=el=>{const o=get(el.dataset.id);if(o)openForm(o.t,o.id)};
C.nlink=el=>put(el.dataset.id,{link:el.value});
I.nq=el=>{UI.nq=el.value;render()};I.nt=el=>{const id=el.dataset.id,k=el.dataset.k,v=el.value;later(id+k,()=>{if(!get(id))return;const n=put(id,{[k]:v,u:Date.now()},true),r=document.querySelector(`#nlist [data-id="${id}"]`);if(r){r.querySelector('b').textContent=(n.pin?'Pinned: ':'')+(n.title||'Untitled');r.querySelector('small').textContent=n.key||(n.body||'').slice(0,80)||'Empty'}})};
const nl=(l,n)=>l.map(x=>`<li><button class="nb" data-a="nsel" data-id="${x.id}" ${x===n?'aria-current="true"':''}><b>${x.pin?'Pinned: ':''}${e(x.title||'Untitled')}</b><small>${e(x.key||(x.body||'').slice(0,80))||'Empty'}</small>${get(x.link)?`<small>In ${e(get(x.link).title)}</small>`:''}</button></li>`).join('')||'<li class="mute" style="padding:12px">No notes found.</li>';
P.notes=()=>{const q=(UI.nq||'').toLowerCase(),own=get(UI.nl),ns=all('note',n=>!own||n.link===own.id).sort((a,b)=>!!b.pin-!!a.pin||(b.u||0)-(a.u||0)),l=ns.filter(n=>!q||[n.title,n.key,n.body].join(' ').toLowerCase().includes(q)),n=ns.find(x=>x.id===UI.note)||ns[0],o=n&&get(n.link);
 return band('Notes',own?`Everything you wrote about ${e(own.title)}.`:'Write it once, and find it where you need it.',(own?btn('nall','Show all notes','','btn alt'):'')+btn('nnew','New note'))+`<div class="wrap"><div class="notes ${UI.nopen?'open':''}"><div class="p nl"><input id="nq" data-i="nq" value="${e(UI.nq)}" placeholder="Search notes" aria-label="Search notes"><ul style="margin-top:10px" id="nlist" data-keep="nl">${nl(l,n)}</ul></div><div class="p ne">${n?`<div class="hd">${btn('nback','All notes','','lnk nback')}<span class="mute">Saves by itself</span><span>${btn('npin',n.pin?'Unpin':'Pin to top',`data-id="${n.id}"`,'lnk')}${btn('ndel','Delete',`data-id="${n.id}"`,'lnk')}</span></div>
 <input id="ntitle" data-i="nt" data-k="title" data-id="${n.id}" value="${e(n.title)}" placeholder="Title" aria-label="Note title">
 <div class="nmeta"><label>Key point<input id="nkey" data-i="nt" data-k="key" data-id="${n.id}" value="${e(n.key)}" placeholder="In one sentence, why does this matter?" maxlength="240" autocomplete="off"></label>
 <label>Belongs to<select id="nlink" data-c="nlink" data-id="${n.id}"><option value="">Nothing yet</option>${OWN.map(t=>{const a=all(t);return a.length?`<optgroup label="${OWNN[t]}">${a.map(x=>`<option value="${x.id}" ${x.id===n.link?'selected':''}>${e(x.title)}</option>`).join('')}</optgroup>`:''}).join('')}</select></label></div>${o?btn('nowner','Open '+e(o.title),`data-id="${o.id}"`,'lnk'):''}
 <textarea id="nbody" data-i="nt" data-k="body" data-id="${n.id}" placeholder="Write anything" aria-label="Note text">${e(n.body)}</textarea>`:empty(own?'No notes here yet.':'Your first note goes here.')}</div></div></div>`};
// ---------- Inbox ----------
const SORT=[['today','Today'],['later','Later'],['note','Note'],['post','Post idea'],['bucket','Bucket list'],['book','Book'],['shop','To buy']];
A.sortto=el=>{const o=get(el.dataset.id),m=MAKE[el.dataset.v];if(!o)return;flushAll();const n=m[1](o.title);S.delete(o.id);mark(o.id);render();toast('Moved to '+m[0],()=>{S.delete(n.id);mark(n.id);const{id,...r}=o;put(id,r)})};
P.inbox=()=>{const a=all('inbox').reverse();return band('Inbox','Put everything here first. Decide what it is later.')+`<div class="wrap"><div class="p">${qa('inbox',"What's on your mind?").replace('margin-top','margin')}</div>${a.length?a.map(o=>`<div class="p ib"><button class="t" data-a="open" data-id="${o.id}">${e(o.title)}<small class="mute">${until(iso(new Date(o.c||Date.now())))}</small></button><div class="chips" role="group" aria-label="Move it to">${SORT.map(([v,l])=>btn('sortto',l,`data-id="${o.id}" data-v="${v}"`,'chip')).join('')}${btn('rm','Delete',`data-id="${o.id}"`,'lnk')}</div></div>`).join(''):`<div class="p">${empty('All clear. Nothing is waiting for a decision.')}</div>`}</div>`};
// ---------- One thing a day comes back ----------
let memN=0;A.memnext=()=>{memN++;render()};
function memory(){const d=today(),c=[];
 for(const n of all('note')){const x=n.key||(n.body||'').trim();if(x)c.push({o:n,text:x,from:n.title||'Note',fresh:iso(new Date(n.u||n.c||0))===d})}
 for(const b of all('book'))if(b.quote)c.push({o:b,text:b.quote,from:b.title+(b.author?', '+b.author:'')});
 for(const s of all('snip'))if(s.body&&s.kind!=='Hashtags')c.push({o:s,text:s.body,from:s.title||s.kind});
 const old=c.filter(x=>!x.fresh),l=(old.length?old:c).sort((a,b)=>hash(a.o.id+d)-hash(b.o.id+d));if(!l.length)return null;const m=l[memN%l.length];return{...m,more:l.length>1,text:m.text.length>170?m.text.slice(0,165).replace(/\s+\S*$/,'')+'…':m.text}}
