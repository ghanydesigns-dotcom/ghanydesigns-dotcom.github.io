// Live-preview editor. After sign-in it loads the real site (projects/index.html + style.css + script.js) into this page,
// feeds it the data from the repository, and adds editing on top. Changes show instantly and are committed
// to the repository in one go with "Publish changes".
(function(){
'use strict';
const {src,driveId,esc,TYPES,INDUSTRIES,sortPosts,secToText,textToSec}=PF;
const OWNER='ghanydesigns-dotcom',REPO='ghanydesigns-dotcom.github.io',BRANCH='main';
const API='https://api.github.com/repos/'+OWNER+'/'+REPO;
const $=id=>document.getElementById(id);
const KEY='pf_admin_token';
let token=localStorage.getItem(KEY)||sessionStorage.getItem(KEY)||'';
let posts=[],profile={},base={posts:'',profile:''},loaded={posts:'',profile:''},baseById={};
let site=null,editing=null,drawerMode='',showDrafts=true,avPending=null;
const pending=new Map(); // repo path -> {sha, url}

// ---------- GitHub ----------
async function gh(path,opt={}){
  const r=await fetch(path.startsWith('http')?path:API+path,{...opt,headers:{'Authorization':'Bearer '+token,'Accept':opt.accept||'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(opt.body?{'Content-Type':'application/json'}:{})}});
  if(!r.ok){let m=r.status+'';try{m+=' '+(await r.json()).message}catch(e){}throw new Error(m);}
  return opt.accept&&opt.accept.includes('raw')?r.text():r.json();
}
const raw=p=>gh('/contents/'+p+'?ref='+BRANCH+'&t='+Date.now(),{accept:'application/vnd.github.raw+json'});
function bufB64(buf){const b=buf instanceof Uint8Array?buf:new Uint8Array(buf);let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s);}
const b64=text=>bufB64(new TextEncoder().encode(text));
async function blob(base64){return (await gh('/git/blobs',{method:'POST',body:JSON.stringify({content:base64,encoding:'base64'})})).sha;}
// One commit with every changed file: [{path, sha}] or [{path, text}]
async function commit(files,message){
  const ref=await gh('/git/ref/heads/'+BRANCH);
  const head=ref.object.sha;
  const tree0=(await gh('/git/commits/'+head)).tree.sha;
  const tree=[];
  for(const f of files)tree.push({path:f.path,mode:'100644',type:'blob',sha:f.sha||await blob(b64(f.text))});
  const t=await gh('/git/trees',{method:'POST',body:JSON.stringify({base_tree:tree0,tree})});
  const c=await gh('/git/commits',{method:'POST',body:JSON.stringify({message,tree:t.sha,parents:[head]})});
  await gh('/git/refs/heads/'+BRANCH,{method:'PATCH',body:JSON.stringify({sha:c.sha})});
}

// ---------- data helpers ----------
const clean=p=>JSON.parse(JSON.stringify(p,(k,v)=>k.startsWith('_')?undefined:v));
const fmtPosts=a=>'[\n'+a.map(p=>JSON.stringify(clean(p))).join(',\n')+'\n]\n';
const fmtProfile=p=>JSON.stringify(p,null,1)+'\n';
const slug=s=>(s||'post').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'post';
const today=()=>new Date().toISOString().slice(0,10);
const isChanged=p=>baseById[p.id]!==JSON.stringify(clean(p));
function changes(){
  const ids=new Set(posts.map(p=>p.id));
  let n=posts.filter(isChanged).length+Object.keys(baseById).filter(id=>!ids.has(id)).length;
  if(fmtProfile(profile)!==base.profile||avPending)n++;
  return n;
}
function setBase(){baseById={};posts.forEach(p=>baseById[p.id]=JSON.stringify(clean(p)));base.posts=fmtPosts(sortPosts(posts.slice()));base.profile=fmtProfile(profile);}

// ---------- UI helpers ----------
function toast(m,bad){const t=$('a-toast');t.textContent=m;t.className='a-toast on'+(bad?' bad':'');clearTimeout(t._h);t._h=setTimeout(()=>t.className='a-toast',bad?7000:3000);}
function status(){
  const n=changes();
  $('a-state').textContent=n?n+' unsaved change'+(n>1?'s':''):'No changes';
  $('a-state').classList.toggle('a-warn',!!n);
  $('a-publish').disabled=!n;$('a-discard').hidden=!n;$('a-n').textContent=n||'';
}
let rh;
function refresh(now){clearTimeout(rh);const go=()=>{if(!site)return;site.load(showDrafts?posts:posts.filter(p=>p.status!=='draft'),profile);status();};if(now)go();else rh=setTimeout(go,250);}
const touched=()=>{status();refresh();};

// ---------- sign in & boot ----------
async function signIn(){
  $('loginErr').textContent='';
  try{
    const r=await gh('');
    if(!r.permissions||!r.permissions.push)throw new Error('This token can read the repository but cannot edit it. Give it Contents: Read and write.');
    const [p,pr]=await Promise.all([raw('data/posts.json'),raw('data/profile.json').catch(()=>'{}')]);
    loaded={posts:p,profile:pr};posts=JSON.parse(p);profile=JSON.parse(pr);
    posts.forEach(x=>{x.tags=x.tags||[];x.items=x.items||[];});
    setBase();
    $('a-login').hidden=true;$('a-bar').hidden=false;
    if(!site)await bootSite();
    refresh(true);
  }catch(e){
    $('loginErr').textContent=/^401/.test(e.message)?'That token was not accepted. Check it and try again.':e.message;
    $('a-login').hidden=false;
  }
}
function loadScript(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('Could not load '+u));document.body.appendChild(s);});}
async function bootSite(){
  const html=await (await fetch('/projects/index.html',{cache:'no-cache'})).text();
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.querySelectorAll('link[rel=stylesheet]').forEach(l=>{const n=document.createElement('link');n.rel='stylesheet';n.href=l.getAttribute('href');$('admincss').before(n);});
  const scripts=[...doc.querySelectorAll('body script[src]')].map(s=>s.getAttribute('src')).filter(s=>!/^\/common\.js/.test(s));
  doc.querySelectorAll('body script').forEach(s=>s.remove());
  const frag=document.createDocumentFragment();[...doc.body.childNodes].forEach(n=>frag.appendChild(document.importNode(n,true)));
  document.body.insertBefore(frag,$('a-login'));
  window.PF_EDIT={ready:api=>{site=api;},post:p=>editPost(p.id),tile:decorateTile};
  for(const s of scripts)await loadScript(s);
  setupProfileEditing();
}
$('login').onclick=()=>{token=$('tok').value.trim();if(!token)return;localStorage.removeItem(KEY);sessionStorage.removeItem(KEY);($('remember').checked?localStorage:sessionStorage).setItem(KEY,token);$('tok').value='';signIn();};
$('tok').addEventListener('keydown',e=>{if(e.key==='Enter')$('login').click();});
$('logout').onclick=()=>{if(changes()&&!confirm('Sign out and lose your unpublished changes?'))return;localStorage.removeItem(KEY);sessionStorage.removeItem(KEY);token='';location.reload();};

// ---------- tiles in the preview ----------
function decorateTile(b,p){
  if(isChanged(p))b.classList.add('a-changed');
  if(editing===p.id)b.classList.add('a-sel');
  const bar=document.createElement('span');bar.className='a-act';
  bar.innerHTML='<span role="button" tabindex="0" data-a="feat" class="'+(p.featured?'on':'')+'" title="'+(p.featured?'Remove from Featured':'Add to Featured')+'">★</span>'+
    '<span role="button" tabindex="0" data-a="pub" class="'+(p.status==='draft'?'dr':'')+'" title="Switch between draft and published">'+(p.status==='draft'?'Draft':'Live')+'</span>';
  bar.querySelectorAll('[data-a]').forEach(x=>x.addEventListener('click',e=>{e.stopPropagation();
    if(x.dataset.a==='feat'){if(p.featured)delete p.featured;else p.featured=true;}
    else p.status=p.status==='draft'?'published':'draft';
    if(editing===p.id)renderPostForm();touched();}));
  b.appendChild(bar);
}

// ---------- drawer ----------
function openDrawer(mode,title){drawerMode=mode;$('a-dtitle').textContent=title;$('a-drawer').hidden=false;document.body.classList.add('a-open');}
function closeDrawer(){$('a-drawer').hidden=true;document.body.classList.remove('a-open');drawerMode='';editing=null;$('a-dbody').innerHTML='';refresh(true);}
$('a-dclose').onclick=closeDrawer;
const cur=()=>posts.find(p=>p.id===editing);

function editPost(id){
  editing=id;openDrawer('post','Edit post');renderPostForm();refresh(true);
  setTimeout(()=>{const t=document.querySelector('.post[data-id="'+CSS.escape(id)+'"]');if(t)t.scrollIntoView({block:'nearest',behavior:'smooth'});},300);
}
$('a-new').onclick=()=>{
  const p={id:'new-'+Date.now().toString(36),_new:true,title:'',client:'',date:today(),tags:[],status:'draft',items:[]};
  posts.push(p);if(site)site.tab('posts');editPost(p.id);$('a-dtitle').textContent='New post';
  setTimeout(()=>{const t=$('f-title');if(t)t.focus();},50);
};
function field(label,html){return '<label class="a-f"><span>'+label+'</span>'+html+'</label>';}
function chips(id,list,on,note){return '<div class="a-f"><span>'+id+(note?' <small>'+note+'</small>':'')+'</span><div class="a-chips">'+list.map(t=>'<button type="button" class="a-chip'+(on.includes(t)?' on':'')+'" data-t="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div></div>';}
function renderPostForm(){
  const p=cur();if(!p)return closeDrawer();
  const clients=[...new Set(posts.map(x=>x.client).filter(Boolean))].sort();
  const others=[...new Set(['Motion'].concat(posts.flatMap(x=>x.tags||[])))].filter(t=>!TYPES.includes(t)&&!INDUSTRIES.includes(t));
  const firstCat=p.tags.find(t=>TYPES.includes(t));
  $('a-dbody').innerHTML=
    '<div class="a-seg" id="f-status"><button data-s="published" class="'+(p.status!=='draft'?'on':'')+'">Published</button><button data-s="draft" class="'+(p.status==='draft'?'on':'')+'">Draft</button></div>'+
    '<p class="a-mut">'+(p.status==='draft'?'Hidden on the site.':'Visible on the site after you publish changes.')+(p._new?'':' Link: /#p='+esc(p.id))+'</p>'+
    '<label class="a-row a-feat"><input type="checkbox" id="f-feat"'+(p.featured?' checked':'')+'> ★ Featured <small>(shown above the other projects)</small></label>'+
    field('Title','<input id="f-title" value="'+esc(p.title)+'" placeholder="e.g. Spell of Clarity key visual">')+
    '<div class="a-two">'+field('Client or brand','<input id="f-client" list="f-clients" value="'+esc(p.client)+'">')+field('Date','<input id="f-date" type="date" value="'+esc(p.date||'')+'">')+'</div>'+
    '<datalist id="f-clients">'+clients.map(c=>'<option value="'+esc(c)+'">').join('')+'</datalist>'+
    chips('Categories',TYPES,p.tags,firstCat?'shown under “'+esc(firstCat)+'”':'pick one; the first is its section')+
    chips('Industries',INDUSTRIES,p.tags)+
    chips('Other tags',others,p.tags)+
    '<div class="a-row"><input id="f-newtag" placeholder="New tag"><button class="a-btn" id="f-addtag">Add</button></div>'+
    field('Description <small>(optional, shown above the images)</small>','<textarea id="f-text" rows="3">'+esc(p.text||'')+'</textarea>')+
    '<h3>Images and videos <small>Drag to reorder. The first one is the cover.</small></h3><div id="f-items" class="a-items"></div>'+
    '<div class="a-add"><label class="a-btn a-upl">Upload files<input id="f-files" type="file" multiple accept="image/*,video/mp4,video/webm,application/pdf" hidden></label><small class="a-mut">Photos are resized to 2400px. Videos up to about 25 MB.</small></div>'+
    '<div class="a-add"><textarea id="f-drive" rows="2" placeholder="Paste Google Drive file links, one per line"></textarea><div class="a-row"><select id="f-dkind"><option value="i">Image</option><option value="v">Video</option><option value="p">PDF</option></select><button class="a-btn" id="f-adddrive">Add from Drive</button></div><small class="a-mut">Drive files must be shared as “Anyone with the link can view”.</small></div>'+
    '<p id="f-up" class="a-mut"></p>'+
    '<div class="a-foot"><button class="a-btn" id="f-preview">Open as visitors see it</button><button class="a-btn a-danger" id="f-del">Delete post</button></div>';
  const B=$('a-dbody');
  B.querySelectorAll('#f-status button').forEach(b=>b.onclick=()=>{p.status=b.dataset.s;renderPostForm();touched();});
  $('f-feat').onchange=e=>{if(e.target.checked)p.featured=true;else delete p.featured;touched();};
  $('f-title').oninput=e=>{p.title=e.target.value;touched();};
  $('f-client').oninput=e=>{p.client=e.target.value;touched();};
  $('f-date').onchange=e=>{p.date=e.target.value||today();touched();};
  $('f-text').oninput=e=>{const v=e.target.value;if(v.trim())p.text=v;else delete p.text;touched();};
  B.querySelectorAll('.a-chip').forEach(c=>c.onclick=()=>{const t=c.dataset.t;
    p.tags=p.tags.includes(t)?p.tags.filter(x=>x!==t):TYPES.includes(t)&&!p.tags.some(x=>TYPES.includes(x))?[t,...p.tags]:[...p.tags,t];
    renderPostForm();touched();});
  $('f-addtag').onclick=()=>{const t=$('f-newtag').value.trim();if(t&&!p.tags.includes(t))p.tags.push(t);renderPostForm();touched();};
  $('f-adddrive').onclick=()=>{
    const v=$('f-drive').value,lines=v.split(/[\s,]+/).filter(Boolean);let n=0,bad=0;
    lines.forEach(l=>{const id=driveId(l);if(id){p.items.push({s:'d:'+id,k:$('f-dkind').value});n++;}else bad++;});
    if(/\/folders\//.test(v))toast('Folder links can\'t be added. Open the folder and copy each file\'s link.',true);else if(bad)toast(bad+' line(s) were not Drive file links.',true);
    if(n){renderItems();touched();toast(n+' added from Drive');$('f-drive').value='';}
  };
  $('f-files').onchange=e=>upload([...e.target.files],p);
  $('f-preview').onclick=()=>{if(!p.items.length)return toast('Add an image first.',true);site.open(p);};
  $('f-del').onclick=()=>{if(!confirm('Delete "'+(p.title||'this post')+'"? It disappears from the site when you publish changes.'))return;posts=posts.filter(x=>x!==p);closeDrawer();touched();};
  renderItems();
}
function thumb(it){const [k,v]=PF.parts(it.s);if(k==='u'&&pending.has(v))return pending.get(v).url;return src(it,400);}
function renderItems(){
  const p=cur(),box=$('f-items');if(!p||!box)return;
  box.innerHTML=p.items.map((it,i)=>{
    const k=it.s.slice(0,1),cs=it.cs||['','','',''];
    const th=it.k==='v'&&k==='u'?'<video muted preload="metadata" src="'+esc(thumb(it))+'"></video>':it.k==='p'&&k==='u'?'<span>PDF</span>':'<img referrerpolicy="no-referrer" alt="" src="'+esc(thumb(it))+'">';
    return '<div class="a-it" draggable="true" data-i="'+i+'"><div class="a-th"><span class="a-grip" title="Drag to reorder">⋮⋮</span>'+th+'<b>'+(i===0?'Cover · ':'')+({d:'Drive',b:'Behance',u:'Upload'}[k]||'')+'</b></div><div class="a-ib">'+
      '<input data-f="c" placeholder="Caption (optional)" value="'+esc(it.c||'')+'">'+
      '<div class="a-row"><select data-f="k"><option value="i"'+(it.k==='i'?' selected':'')+'>Image</option><option value="v"'+(it.k==='v'?' selected':'')+'>Video</option><option value="p"'+(it.k==='p'?' selected':'')+'>PDF</option></select>'+
      '<button data-a="up" class="a-btn a-sm" title="Move earlier">↑</button><button data-a="down" class="a-btn a-sm" title="Move later">↓</button>'+(i?'<button data-a="cover" class="a-btn a-sm">Cover</button>':'')+'<button data-a="rm" class="a-btn a-sm a-danger" title="Remove">✕</button></div>'+
      '<details'+(it.cs&&it.cs.some(Boolean)?' open':'')+'><summary>Case study text</summary>'+['The message','The concept','My decision','The visual challenge'].map((l,j)=>'<textarea rows="2" data-cs="'+j+'" placeholder="'+l+'">'+esc(cs[j]||'')+'</textarea>').join('')+'</details>'+
      '</div></div>';
  }).join('')||'<p class="a-mut">No images yet. Upload some or add Drive links below.</p>';
  let drag=null;
  box.querySelectorAll('.a-it').forEach(el=>{
    const i=+el.dataset.i,it=p.items[i];
    el.querySelector('[data-f=c]').oninput=e=>{if(e.target.value)it.c=e.target.value;else delete it.c;touched();};
    el.querySelector('[data-f=k]').onchange=e=>{it.k=e.target.value;renderItems();touched();};
    el.querySelectorAll('[data-cs]').forEach(t=>t.oninput=()=>{it.cs=it.cs||['','','',''];it.cs[+t.dataset.cs]=t.value;if(!it.cs.some(x=>x&&x.trim()))delete it.cs;touched();});
    el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a,L=p.items;
      if(a==='up'&&i>0)[L[i-1],L[i]]=[L[i],L[i-1]];
      if(a==='down'&&i<L.length-1)[L[i+1],L[i]]=[L[i],L[i+1]];
      if(a==='cover')L.unshift(L.splice(i,1)[0]);
      if(a==='rm')L.splice(i,1);
      renderItems();touched();});
    // typing in a field shouldn't start a drag
    el.querySelectorAll('input,textarea,select').forEach(x=>{x.addEventListener('focus',()=>el.draggable=false);x.addEventListener('blur',()=>el.draggable=true);});
    el.addEventListener('dragstart',e=>{drag=i;el.classList.add('a-drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(i));});
    el.addEventListener('dragend',()=>el.classList.remove('a-drag'));
    el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('a-over');});
    el.addEventListener('dragleave',()=>el.classList.remove('a-over'));
    el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('a-over');if(drag==null||drag===i)return;const L=p.items;L.splice(i,0,L.splice(drag,1)[0]);drag=null;renderItems();touched();});
    const im=el.querySelector('img');if(im)im.onerror=()=>im.replaceWith(Object.assign(document.createElement('span'),{textContent:'No preview (check sharing)'}));
  });
}
async function shrink(file){
  if(!/^image\/(jpeg|png|webp)$/.test(file.type))return file;
  const img=await createImageBitmap(file);const max=2400;
  if(img.width<=max&&img.height<=max&&file.size<3e6)return file;
  const s=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  const png=file.type==='image/png'&&file.size<6e6;
  return await new Promise(r=>c.toBlob(b=>r(new File([b],file.name.replace(/\.\w+$/,png?'.png':'.jpg'),{type:png?'image/png':'image/jpeg'})),png?'image/png':'image/jpeg',.88));
}
async function upload(fs,p){
  if(!fs.length)return;
  const base=slug((p.client||'')+' '+(p.title||''));let done=0;
  const msg=()=>{const m=$('f-up');if(m)m.textContent=done<fs.length?'Uploading '+done+' / '+fs.length+'…':'Uploaded. They go live when you publish changes.';};msg();
  for(const f0 of fs){
    try{
      if(f0.size>25e6&&!f0.type.startsWith('image/'))throw new Error(f0.name+' is over 25 MB. Put it on Drive and add the link instead.');
      const f=await shrink(f0);
      const ext=(f.name.match(/\.\w+$/)||[''])[0].toLowerCase();
      const path='uploads/'+today().slice(0,4)+'/'+base+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)+ext;
      const sha=await blob(bufB64(await f.arrayBuffer()));
      pending.set(path,{sha,url:URL.createObjectURL(f)});
      p.items.push({s:'u:'+path,k:f.type.startsWith('video/')?'v':f.type==='application/pdf'?'p':'i'});
      if(editing===p.id)renderItems();touched();
    }catch(err){toast(err.message,true);}
    done++;msg();
  }
}

// ---------- profile, edited in place ----------
const LINKS={whatsapp:'WhatsApp link',email:'Email address',behance:'Behance link',linkedin:'LinkedIn link',instagram:'Instagram link',adobe:'Adobe Exchange link'};
function editable(el,read){if(!el)return;el.contentEditable='true';el.spellcheck=true;el.classList.add('a-edit');el.addEventListener('input',()=>{read(el);status();});
  el.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'));});}
function setupProfileEditing(){
  const one=el=>el.innerText.replace(/\s+/g,' ').trim();
  editable($('pname'),el=>profile.name=one(el));
  editable($('prole'),el=>profile.role=one(el));
  editable($('pbio'),el=>profile.bio=el.innerText.replace(/\n{2,}/g,'\n').trim());
  editable($('pabout'),el=>profile.about=el.innerText.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean));
  [$('pname'),$('prole')].forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();el.blur();}}));
  document.querySelectorAll('.avatar').forEach(a=>{a.classList.add('a-click');a.title='Change photo';a.addEventListener('click',()=>$('a-avfile').click());});
  // links: click to edit instead of following them
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-link]');if(!a)return;e.preventDefault();e.stopPropagation();linkPop(a);},true);
  // work / education / certificates
  const ps=$('psections');if(ps){const b=document.createElement('button');b.className='a-btn a-inline';b.textContent='Edit work, education & certificates';b.onclick=editSections;ps.before(b);}
  document.querySelectorAll('.lgrid,.lgroups').forEach(g=>{const n=document.createElement('p');n.className='a-note';n.textContent='Client and brand logos are not editable here yet.';g.before(n);});
}
function linkPop(a){
  const k=a.dataset.link,pop=$('a-pop'),r=a.getBoundingClientRect();
  pop.innerHTML='<label class="a-f"><span>'+esc(LINKS[k]||k)+'</span><input id="pop-in" value="'+esc((profile.links||{})[k]||'')+'" placeholder="Leave empty to hide"></label><div class="a-row"><button class="a-pri" id="pop-ok">Done</button><button class="a-btn a-ghost" id="pop-x">Cancel</button>'+((profile.links||{})[k]&&k!=='email'?'<a class="a-mut" target="_blank" rel="noopener" href="'+esc(profile.links[k])+'">Open ↗</a>':'')+'</div>';
  pop.hidden=false;
  const w=Math.min(320,innerWidth-16);pop.style.width=w+'px';
  pop.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';pop.style.top=(r.bottom+8+pop.offsetHeight>innerHeight?Math.max(8,r.top-pop.offsetHeight-8):r.bottom+8)+'px';
  const inp=$('pop-in');inp.focus();inp.select();
  const done=()=>{const v=inp.value.trim();profile.links=profile.links||{};if(v)profile.links[k]=v;else delete profile.links[k];pop.hidden=true;refresh(true);};
  $('pop-ok').onclick=done;$('pop-x').onclick=()=>pop.hidden=true;
  inp.onkeydown=e=>{if(e.key==='Enter')done();if(e.key==='Escape')pop.hidden=true;};
}
document.addEventListener('mousedown',e=>{const pop=$('a-pop');if(!pop.hidden&&!pop.contains(e.target)&&!e.target.closest('a[data-link]'))pop.hidden=true;});
function editSections(){
  editing=null;openDrawer('sections','Work, education & certificates');
  $('a-dbody').innerHTML='<p class="a-mut">Start each section with <code>## Section name</code>. Each entry: <code>Title | dates</code>, the place on the next line, then lines starting with <code>- </code>. Leave a blank line between entries. The About tab updates as you type.</p><textarea id="f-sec" rows="28" class="a-mono"></textarea>';
  $('f-sec').value=secToText(profile.sections);
  $('f-sec').oninput=e=>{profile.sections=textToSec(e.target.value);touched();};
  if(site)site.tab('about');
}
$('a-sections').onclick=()=>{$('a-sections').closest('details').open=false;editSections();};
$('a-avfile').onchange=async e=>{
  const f0=e.target.files[0];e.target.value='';if(!f0)return;
  try{
    const img=await createImageBitmap(f0);const s=Math.min(img.width,img.height),c=document.createElement('canvas');c.width=c.height=480;
    c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,480,480);
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));
    const path='uploads/avatar-'+Date.now().toString(36)+'.jpg';
    avPending={path,sha:await blob(bufB64(await b.arrayBuffer())),url:URL.createObjectURL(b)};
    document.querySelectorAll('.av-img').forEach(i=>i.src=avPending.url);status();toast('New photo ready. Publish changes to make it live.');
  }catch(err){toast(err.message,true);}
};

// ---------- publish / discard ----------
$('a-drafts').onchange=e=>{showDrafts=e.target.checked;refresh(true);};
$('a-discard2').onclick=()=>{$('a-more').open=false;if(changes())$('a-discard').click();};
$('a-discard').onclick=()=>{
  if(!confirm('Throw away all changes since you last published?'))return;
  posts=JSON.parse(loaded.posts);profile=JSON.parse(loaded.profile);posts.forEach(x=>{x.tags=x.tags||[];x.items=x.items||[];});
  pending.clear();avPending=null;closeDrawer();setBase();
  document.querySelectorAll('.av-img').forEach(i=>i.src=PF.abs(profile.avatar)||'/avatar.jpg');refresh(true);toast('Changes discarded.');
};
$('a-publish').onclick=async()=>{
  const bad=posts.filter(p=>p.status!=='draft'&&(!p.title.trim()||!p.items.length));
  if(bad.length){toast('These posts need a title and at least one image before they can be published: '+bad.map(p=>p.title||'(untitled)').join(', ')+'. Add them, or switch the posts to Draft.',true);if(bad[0])editPost(bad[0].id);return;}
  const btn=$('a-publish');btn.disabled=true;btn.textContent='Publishing…';$('a-more').open=false;
  try{
    // give new posts a readable id
    posts.forEach(p=>{if(!p._new)return;let s=slug(p.client+' '+p.title+' '+(p.date||'').slice(0,4)),b=s,i=2;while(posts.some(x=>x!==p&&x.id===s))s=b+'-'+i++;if(editing===p.id)editing=s;p.id=s;delete p._new;});
    posts.forEach(p=>{p.title=p.title.trim();p.client=(p.client||'').trim();});
    const files=[],what=[];
    const ptext=fmtPosts(sortPosts(posts.slice())),prtext=fmtProfile(Object.assign(profile,avPending?{avatar:avPending.path}:{}));
    if(ptext!==base.posts){
      const now=await raw('data/posts.json');if(now!==loaded.posts)throw new Error('The posts were changed somewhere else since you opened this page. Copy anything you need, then reload the page.');
      files.push({path:'data/posts.json',text:ptext});
      const used=new Set(posts.flatMap(p=>p.items.map(i=>i.s)).filter(s=>s.startsWith('u:')).map(s=>s.slice(2)));
      pending.forEach((v,path)=>{if(used.has(path))files.push({path,sha:v.sha});});
      const ch=posts.filter(isChanged).map(p=>p.title),gone=Object.keys(baseById).filter(id=>!posts.some(p=>p.id===id));
      what.push(ch.length+gone.length===1?(gone.length?'Delete post':'Update: '+ch[0]):(ch.length+gone.length)+' posts');
    }
    if(prtext!==base.profile){
      const now=await raw('data/profile.json').catch(()=>'{}');if(now!==loaded.profile)throw new Error('The profile was changed somewhere else since you opened this page. Reload the page and try again.');
      files.push({path:'data/profile.json',text:prtext});if(avPending)files.push({path:avPending.path,sha:avPending.sha});what.push('profile');
    }
    if(!files.length){status();return;}
    await commit(files,'Edit '+what.join(' and '));
    if(files.some(f=>f.path==='data/posts.json'))loaded.posts=ptext;
    if(files.some(f=>f.path==='data/profile.json'))loaded.profile=prtext;
    pending.clear();avPending=null;setBase();
    toast('Published. The site updates in about a minute.');
    if(drawerMode==='post')renderPostForm();
  }catch(e){toast(e.message,true);}
  finally{btn.innerHTML='Publish<span class="a-wide"> changes</span><span id="a-n" class="a-n"></span>';refresh(true);}
};
window.addEventListener('beforeunload',e=>{if(changes()){e.preventDefault();e.returnValue='';}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('a-drawer').hidden&&!document.querySelector('dialog[open]')&&$('a-pop').hidden)closeDrawer();});

if(token)signIn();
})();
