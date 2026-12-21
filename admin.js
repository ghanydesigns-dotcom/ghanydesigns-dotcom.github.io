(function(){
'use strict';
const {src,driveId,esc,mon,TYPES,INDUSTRIES,sortPosts}=PF;
const OWNER='ghanydesigns-dotcom',REPO='ghanydesigns-dotcom.github.io',BRANCH='main';
const API='https://api.github.com/repos/'+OWNER+'/'+REPO;
const $=id=>document.getElementById(id);
const KEY='pf_admin_token';
let token=localStorage.getItem(KEY)||sessionStorage.getItem(KEY)||'';
let posts=[],profile={},loaded={posts:'',profile:''},cur=null,isNew=false,filter='all';
const pending=new Map(); // repo path -> {blob sha, preview url}

// ---------- GitHub ----------
async function gh(path,opt={}){
  const r=await fetch(path.startsWith('http')?path:API+path,{...opt,headers:{'Authorization':'Bearer '+token,'Accept':opt.accept||'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(opt.body?{'Content-Type':'application/json'}:{})}});
  if(!r.ok){let m=r.status+'';try{m+=' '+(await r.json()).message}catch(e){}throw new Error(m);}
  return opt.accept&&opt.accept.includes('raw')?r.text():r.json();
}
const raw=p=>gh('/contents/'+p+'?ref='+BRANCH+'&t='+Date.now(),{accept:'application/vnd.github.raw+json'});
function b64(text){const b=new TextEncoder().encode(text);let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s);}
function bufB64(buf){const b=new Uint8Array(buf);let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s);}
async function blob(base64){return (await gh('/git/blobs',{method:'POST',body:JSON.stringify({content:base64,encoding:'base64'})})).sha;}
// One commit with every changed file: [{path, sha}] or [{path, text}]
async function commit(files,message){
  const ref=await gh('/git/ref/heads/'+BRANCH);
  const head=ref.object.sha;
  const base=(await gh('/git/commits/'+head)).tree.sha;
  const tree=[];
  for(const f of files)tree.push({path:f.path,mode:'100644',type:'blob',sha:f.sha||await blob(b64(f.text))});
  const t=await gh('/git/trees',{method:'POST',body:JSON.stringify({base_tree:base,tree})});
  const c=await gh('/git/commits',{method:'POST',body:JSON.stringify({message,tree:t.sha,parents:[head]})});
  await gh('/git/refs/heads/'+BRANCH,{method:'PATCH',body:JSON.stringify({sha:c.sha})});
}
const fmtPosts=a=>'[\n'+a.map(p=>JSON.stringify(p)).join(',\n')+'\n]\n';

// ---------- UI helpers ----------
function toast(m,bad){const t=$('toast');t.textContent=m;t.className='toast on'+(bad?' bad':'');clearTimeout(t._h);t._h=setTimeout(()=>t.className='toast',bad?6000:3000);}
function view(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+name));document.querySelectorAll('#nav [data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===(name==='edit'?'list':name)));window.scrollTo(0,0);}
function busy(on){document.querySelectorAll('#saveDraft,#publish,#del,#p-save').forEach(b=>b.disabled=on);}
const slug=s=>(s||'post').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'post';
const today=()=>new Date().toISOString().slice(0,10);
function thumb(it){const k=it.s.slice(0,2);if(k==='u:'&&pending.has(it.s.slice(2)))return pending.get(it.s.slice(2)).url;return src(it,400);}

// ---------- sign in ----------
async function signIn(){
  $('loginErr').textContent='';
  try{
    const r=await gh('');
    if(!r.permissions||!r.permissions.push)throw new Error('This token can read the repository but cannot edit it. Give it Contents: Read and write.');
    const [p,pr]=await Promise.all([raw('data/posts.json'),raw('data/profile.json').catch(()=>'{}')]);
    loaded={posts:p,profile:pr};posts=JSON.parse(p);profile=JSON.parse(pr);
    $('nav').hidden=false;list();view('list');
  }catch(e){
    $('loginErr').textContent=/^401/.test(e.message)?'That token was not accepted. Check it and try again.':e.message;
    view('login');
  }
}
$('login').onclick=()=>{token=$('tok').value.trim();if(!token)return;localStorage.removeItem(KEY);sessionStorage.removeItem(KEY);($('remember').checked?localStorage:sessionStorage).setItem(KEY,token);$('tok').value='';signIn();};
$('tok').addEventListener('keydown',e=>{if(e.key==='Enter')$('login').click();});
$('logout').onclick=()=>{localStorage.removeItem(KEY);sessionStorage.removeItem(KEY);token='';$('nav').hidden=true;view('login');};
document.querySelectorAll('#nav [data-view]').forEach(b=>b.onclick=()=>{if(b.dataset.view==='profile')loadProfile();else list();view(b.dataset.view);});

// ---------- list ----------
function list(){
  const q=$('q').value.trim().toLowerCase();
  const a=sortPosts(posts.slice()).filter(p=>(filter==='all'||(filter==='featured'?p.featured:(p.status||'published')===filter))&&(!q||[p.title,p.client,(p.tags||[]).join(' ')].join(' ').toLowerCase().includes(q)));
  const nd=posts.filter(p=>p.status==='draft').length,nf=posts.filter(p=>p.featured).length;
  $('cnt').textContent=a.length+' shown · '+posts.length+' total · '+nd+' draft'+(nd===1?'':'s')+' · '+nf+' featured';
  $('rows').innerHTML=a.map(p=>{const c=p.items&&p.items[0];return '<button class="r" data-id="'+esc(p.id)+'">'+(c?'<img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+esc(thumb(c))+'">':'<span></span>')+'<span><b>'+esc(p.title||'(untitled)')+'</b><small>'+esc(p.client||'')+' · '+(p.items||[]).length+' items · '+esc((p.tags||[]).join(', '))+'</small></span><small class="d">'+esc(p.date?mon(p.date):'')+'</small><span>'+(p.featured?'<span class="pill feat">★ Featured</span>':'')+'<span class="pill'+(p.status==='draft'?' draft':'')+'">'+(p.status==='draft'?'Draft':'Published')+'</span></span></button>';}).join('')||'<p class="mut">No posts match.</p>';
  $('rows').querySelectorAll('.r').forEach(r=>r.onclick=()=>edit(posts.find(p=>p.id===r.dataset.id)));
}
$('q').oninput=list;
$('flt').querySelectorAll('button').forEach(b=>b.onclick=()=>{filter=b.dataset.f;$('flt').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));list();});
$('new').onclick=()=>{isNew=true;edit({id:'',title:'',client:'',date:today(),tags:[],status:'draft',items:[]},true);};

// ---------- editor ----------
function allTags(){const s=new Set([...TYPES,...INDUSTRIES,'Motion']);posts.forEach(p=>(p.tags||[]).forEach(t=>s.add(t)));return [...s];}
function edit(p,fresh){
  isNew=!!fresh;cur=JSON.parse(JSON.stringify(p));
  $('e-title').value=cur.title||'';$('e-client').value=cur.client||'';$('e-date').value=cur.date||today();$('e-text').value=cur.text||'';$('e-feat').checked=!!cur.featured;
  $('clients').innerHTML=[...new Set(posts.map(p=>p.client).filter(Boolean))].sort().map(c=>'<option value="'+esc(c)+'">').join('');
  $('e-status').textContent=isNew?'New post, not saved yet.':(cur.status==='draft'?'This post is a draft and is hidden on the site.':'This post is live on the site.')+(isNew?'':' Link: /#p='+cur.id);
  $('del').hidden=isNew;
  tags();items();view('edit');
}
function tags(){
  const on=new Set(cur.tags);const all=allTags();cur.tags.forEach(t=>{if(!all.includes(t))all.push(t);});
  $('e-tags').innerHTML=all.map(t=>'<button type="button" class="chip'+(on.has(t)?' on':'')+'" data-t="'+esc(t)+'">'+esc(t)+'</button>').join('');
  $('e-tags').querySelectorAll('.chip').forEach(c=>c.onclick=()=>{const t=c.dataset.t;cur.tags=cur.tags.includes(t)?cur.tags.filter(x=>x!==t):TYPES.includes(t)?[t,...cur.tags]:[...cur.tags,t];tags();});
}
$('addTag').onclick=()=>{const t=$('e-newtag').value.trim();if(t&&!cur.tags.includes(t))cur.tags.push(t);$('e-newtag').value='';tags();};
function items(){
  const box=$('items');
  box.innerHTML=cur.items.map((it,i)=>{
    const k=it.s.slice(0,1),cs=it.cs||['','','',''];const isVid=it.k==='v'&&k==='u';
    const th=isVid?'<video muted preload="metadata" src="'+esc(thumb(it))+'"></video>':(it.k==='p'&&k==='u'?'PDF':'<img referrerpolicy="no-referrer" alt="" src="'+esc(thumb(it))+'">');
    return '<div class="it" data-i="'+i+'"><div class="th">'+th+'<span class="badge">'+(i===0?'Cover · ':'')+({d:'Drive',b:'Behance',u:'Upload'}[k]||'')+'</span></div><div class="body">'+
    '<input data-f="c" placeholder="Caption (optional)" value="'+esc(it.c||'')+'">'+
    '<select data-f="k"><option value="i"'+(it.k==='i'?' selected':'')+'>Image</option><option value="v"'+(it.k==='v'?' selected':'')+'>Video</option><option value="p"'+(it.k==='p'?' selected':'')+'>PDF</option></select>'+
    '<details'+(it.cs?' open':'')+'><summary>Case study text</summary>'+['The message','The concept','My decision','The visual challenge'].map((l,j)=>'<textarea rows="2" data-cs="'+j+'" placeholder="'+l+'">'+esc(cs[j]||'')+'</textarea>').join('')+'</details>'+
    '<div class="ctl"><button data-a="up" title="Move earlier">←</button><button data-a="down" title="Move later">→</button><button data-a="cover" title="Make cover">Cover</button><button data-a="rm" class="danger" title="Remove">✕</button></div></div></div>';
  }).join('')||'<p class="mut">No images yet. Upload some or add Drive links below.</p>';
  box.querySelectorAll('.it').forEach(el=>{
    const i=+el.dataset.i,it=cur.items[i];
    el.querySelector('[data-f=c]').oninput=e=>{it.c=e.target.value;};
    el.querySelector('[data-f=k]').onchange=e=>{it.k=e.target.value;items();};
    el.querySelectorAll('[data-cs]').forEach(t=>t.oninput=()=>{it.cs=it.cs||['','','',''];it.cs[+t.dataset.cs]=t.value;});
    el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a,L=cur.items;
      if(a==='up'&&i>0)[L[i-1],L[i]]=[L[i],L[i-1]];
      if(a==='down'&&i<L.length-1)[L[i+1],L[i]]=[L[i],L[i+1]];
      if(a==='cover')L.unshift(L.splice(i,1)[0]);
      if(a==='rm')L.splice(i,1);
      items();});
    const im=el.querySelector('img');if(im)im.onerror=()=>{im.replaceWith(Object.assign(document.createElement('span'),{textContent:'No preview (check sharing)'}));};
  });
}
$('addDrive').onclick=()=>{
  const lines=$('drive').value.split(/[\s,]+/).filter(Boolean);let n=0,bad=0;
  lines.forEach(l=>{const id=driveId(l);if(id){cur.items.push({s:'d:'+id,k:$('driveKind').value});n++;}else bad++;});
  if(/\/folders\//.test($('drive').value))toast('Folder links can\'t be added. Open the folder and copy each file\'s link.',true);
  else if(bad)toast(bad+' line(s) were not Drive file links.',true);
  if(n){$('drive').value='';items();toast(n+' added from Drive');}
};
async function shrink(file){
  if(!/^image\/(jpeg|png|webp)$/.test(file.type))return file;
  const img=await createImageBitmap(file);const max=2400;
  if(img.width<=max&&img.height<=max&&file.size<3e6)return file;
  const s=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  const png=file.type==='image/png'&&file.size<6e6;
  return await new Promise(r=>c.toBlob(b=>r(new File([b],file.name.replace(/\.\w+$/,png?'.png':'.jpg'),{type:png?'image/png':'image/jpeg'})),png?'image/png':'image/jpeg',.88));
}
$('files').onchange=async e=>{
  const fs=[...e.target.files];e.target.value='';if(!fs.length)return;
  const base=slug(($('e-client').value||'')+' '+($('e-title').value||''));
  let done=0;$('upMsg').textContent='Uploading 0 / '+fs.length+'…';
  for(const f0 of fs){
    try{
      if(f0.size>25e6&&!f0.type.startsWith('image/'))throw new Error(f0.name+' is over 25 MB. Put it on Drive and add the link instead.');
      const f=await shrink(f0);
      const ext=(f.name.match(/\.\w+$/)||[''])[0].toLowerCase();
      const path='uploads/'+today().slice(0,4)+'/'+base+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)+ext;
      const sha=await blob(bufB64(await f.arrayBuffer()));
      pending.set(path,{sha,url:URL.createObjectURL(f)});
      cur.items.push({s:'u:'+path,k:f.type.startsWith('video/')?'v':f.type==='application/pdf'?'p':'i'});
      items();
    }catch(err){toast(err.message,true);}
    $('upMsg').textContent='Uploading '+(++done)+' / '+fs.length+'…';
  }
  $('upMsg').textContent='Uploaded. They go live when you publish or save.';
};
function collect(status){
  cur.title=$('e-title').value.trim();cur.client=$('e-client').value.trim();cur.date=$('e-date').value||today();
  const tx=$('e-text').value.trim();if(tx)cur.text=tx;else delete cur.text;
  cur.items.forEach(it=>{if(!it.c)delete it.c;if(it.cs&&!it.cs.some(x=>x&&x.trim()))delete it.cs;});
  if($('e-feat').checked)cur.featured=true;else delete cur.featured;
  cur.status=status;
  if(!cur.id){let s=slug(cur.client+' '+cur.title+' '+cur.date.slice(0,4)),b=s,i=2;while(posts.some(p=>p.id===s))s=b+'-'+i++;cur.id=s;}
}
async function savePosts(next,msg){
  busy(true);
  try{
    const now=await raw('data/posts.json');
    if(now!==loaded.posts)throw new Error('The posts were changed somewhere else since you opened this page. Reload the page and try again.');
    const text=fmtPosts(sortPosts(next.slice()));
    const used=new Set(next.flatMap(p=>(p.items||[]).map(i=>i.s)).filter(s=>s.startsWith('u:')).map(s=>s.slice(2)));
    const files=[{path:'data/posts.json',text}];
    pending.forEach((v,path)=>{if(used.has(path))files.push({path,sha:v.sha});});
    await commit(files,msg);
    pending.clear();
    posts=JSON.parse(text);loaded.posts=text;
    return true;
  }catch(e){toast(e.message,true);return false;}
  finally{busy(false);}
}
async function save(status){
  collect(status);
  if(!cur.title)return toast('Add a title first.',true);
  if(status==='published'&&!cur.items.length)return toast('Add at least one image before publishing.',true);
  const next=posts.filter(p=>p.id!==cur.id).concat([cur]);
  const ok=await savePosts(next,(status==='draft'?'Save draft: ':'Publish: ')+cur.title);
  if(ok){toast(status==='draft'?'Draft saved. It stays hidden on the site.':'Published. It will be live in about a minute.');isNew=false;edit(posts.find(p=>p.id===cur.id));}
}
$('saveDraft').onclick=()=>save('draft');
$('publish').onclick=()=>save('published');
$('del').onclick=async()=>{
  if(!confirm('Delete "'+(cur.title||'this post')+'"? This removes it from the site.'))return;
  if(await savePosts(posts.filter(p=>p.id!==cur.id),'Delete post: '+cur.title)){toast('Deleted.');list();view('list');}
};
$('back').onclick=()=>{list();view('list');};

// ---------- profile ----------
const LINKS=[['whatsapp','WhatsApp link'],['email','Email address'],['behance','Behance'],['linkedin','LinkedIn'],['instagram','Instagram'],['adobe','Adobe Exchange']];
let avPending=null;
function loadProfile(){
  const p=profile;$('p-name').value=p.name||'';$('p-handle').value=p.handle||'';$('p-role').value=p.role||'';$('p-bio').value=p.bio||'';$('p-about').value=(p.about||[]).join('\n\n');$('p-sec').value=PF.secToText(p.sections);
  $('p-av').src=avPending?avPending.url:(p.avatar||'avatar.jpg');
  $('p-links').innerHTML=LINKS.map(([k,l])=>'<label>'+l+'<input data-l="'+k+'" value="'+esc((p.links||{})[k]||'')+'"></label>').join('');
}
$('p-avfile').onchange=async e=>{
  const f0=e.target.files[0];e.target.value='';if(!f0)return;
  try{
    const img=await createImageBitmap(f0);const s=Math.min(img.width,img.height),c=document.createElement('canvas');c.width=c.height=480;
    c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,480,480);
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));
    const path='uploads/avatar-'+Date.now().toString(36)+'.jpg';
    avPending={path,sha:await blob(bufB64(await b.arrayBuffer())),url:URL.createObjectURL(b)};
    $('p-av').src=avPending.url;$('p-msg').textContent='New photo ready. Save the profile to publish it.';
  }catch(err){toast(err.message,true);}
};
$('p-save').onclick=async()=>{
  const p=JSON.parse(JSON.stringify(profile));
  p.name=$('p-name').value.trim();p.handle=$('p-handle').value.trim();p.role=$('p-role').value.trim();p.bio=$('p-bio').value.trim();
  p.about=$('p-about').value.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean);
  p.sections=PF.textToSec($('p-sec').value);
  p.links={};document.querySelectorAll('[data-l]').forEach(i=>{if(i.value.trim())p.links[i.dataset.l]=i.value.trim();});
  if(avPending)p.avatar=avPending.path;
  busy(true);
  try{
    const now=await raw('data/profile.json').catch(()=>'{}');
    if(now!==loaded.profile)throw new Error('The profile was changed somewhere else. Reload the page and try again.');
    const text=JSON.stringify(p,null,1)+'\n';
    const files=[{path:'data/profile.json',text}];if(avPending)files.push({path:avPending.path,sha:avPending.sha});
    await commit(files,'Update profile');
    profile=p;loaded.profile=text;avPending=null;$('p-msg').textContent='';toast('Profile saved. Live in about a minute.');
  }catch(e){toast(e.message,true);}
  finally{busy(false);}
};

window.addEventListener('beforeunload',e=>{if(pending.size||avPending){e.preventDefault();e.returnValue='';}});
if(token)signIn();else view('login');
})();
