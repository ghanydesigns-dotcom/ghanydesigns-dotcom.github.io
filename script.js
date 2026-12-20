(function(){
const {src,big,preview,parts,esc,mon,TYPES,sortPosts}=PF;
const $=id=>document.getElementById(id);
const cap=t=>{t=(t||'').trim();return t.length>2&&!/[-–]\s*$/.test(t)&&!/^\d+$/.test(t)&&!/^image\d*$/i.test(t)&&!/^(img|dsc|untitled)/i.test(t)};
const tagHash=t=>'#'+t.replace(/\s*&\s*/g,'').replace(/[^\w]+/g,'');
const short={'Pharma & Healthcare':'Pharma','Food & Beverage':'F&B','Travel & Hospitality':'Travel','Print & events':'Print','Marketing & Advertising':'Marketing','Business solutions':'Business'};
let POSTS=[],PROFILE=null,cur='All',yr='All',view=[],vi=0;
const get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(u);return r.json();});

Promise.all([get('data/posts.json'),get('data/profile.json').catch(()=>null)]).then(([p,pr])=>{
  POSTS=sortPosts(p.filter(x=>x.status!=='draft'&&x.items&&x.items.length));PROFILE=pr;
  if(pr)profile(pr);init();
}).catch(e=>{$('count').textContent='Could not load projects.';console.error(e);});

function profile(p){
  if(p.avatar)document.querySelectorAll('.av-img').forEach(i=>i.src=p.avatar);
  if(p.name)$('pname').textContent=p.name;
  if(p.role)$('prole').textContent=p.role;
  if(p.bio)$('pbio').innerHTML=esc(p.bio).replace(/\n/g,'<br>');
  if(p.handle)document.querySelectorAll('.handle-t').forEach(e=>e.textContent=p.handle);
  if(p.about&&p.about.length)$('pabout').innerHTML=p.about.map(t=>'<p>'+esc(t)+'</p>').join('');
  if(p.sections&&p.sections.length)$('psections').innerHTML=p.sections.map((sec,n)=>'<details class="acc"'+(n===0?' open':'')+'><summary>'+esc(sec.t)+' <small>'+sec.items.length+'</small></summary><div class="accb">'+sec.items.map(i=>'<div class="ai"><div class="ah"><b>'+esc(i.h)+'</b>'+(i.d?'<span>'+esc(i.d)+'</span>':'')+'</div>'+(i.s?'<div class="as">'+esc(i.s)+'</div>':'')+(i.b&&i.b.length?'<ul>'+i.b.map(b=>'<li>'+esc(b)+'</li>').join('')+'</ul>':'')+'</div>').join('')+'</div></details>').join('');
  const L=p.links||{};
  document.querySelectorAll('[data-link]').forEach(a=>{const k=a.dataset.link,v=L[k];if(!v){a.remove();return;}a.href=k==='email'?'mailto:'+v:v;});
}

let counts,hlTags,years,covers;
function init(){
  counts={};POSTS.forEach(p=>p.tags.forEach(t=>counts[t]=(counts[t]||0)+1));
  const inds=Object.keys(counts).filter(t=>!TYPES.includes(t)).sort((a,b)=>counts[b]-counts[a]||a.localeCompare(b));
  hlTags=['All'].concat(TYPES.filter(t=>counts[t]),inds);
  years=[...new Set(POSTS.map(p=>p.date.slice(0,4)))].sort().reverse();
  const used=new Set();covers={};
  hlTags.forEach(t=>{const pool=t==='All'?POSTS:POSTS.filter(p=>p.tags.includes(t));const p=pool.find(p=>!used.has(p.client)&&p.items[0].k!=='v')||pool[0];if(p){used.add(p.client);covers[t]=src(p.items[0],200);}});
  $('s-posts').textContent=POSTS.length;
  $('s-clients').textContent=typeof CLIENTS!=='undefined'?CLIENTS.length:0;
  $('s-brands').textContent=typeof BRANDS!=='undefined'?BRANDS.length:0;
  render();
  const h=location.hash.match(/^#p=(.+)/);if(h){const p=POSTS.find(x=>x.id===decodeURIComponent(h[1]));if(p)open(p);}
}
function drawHL(){
  $('hl').innerHTML=hlTags.map(t=>'<button class="hli'+(t===cur?' on':'')+'" data-t="'+esc(t)+'" title="'+esc(t)+(t==='All'?'':' ('+counts[t]+')')+'"><span class="hring"><img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+(covers[t]||'')+'"></span><span class="hlab">'+esc(t==='All'?'All work':(short[t]||t))+'</span></button>').join('');
  $('hl').querySelectorAll('.hli').forEach(b=>b.onclick=()=>{cur=b.dataset.t;tab('posts');render();});
}
function drawYears(){
  $('years').innerHTML=[['All','All years']].concat(years.map(y=>[y,y])).map(([y,l])=>'<button class="yr'+(y===yr?' on':'')+'" data-y="'+y+'">'+l+'</button>').join('');
  $('years').querySelectorAll('.yr').forEach(b=>b.onclick=()=>{yr=b.dataset.y;tab('posts');render();});
}
function render(){
  drawHL();drawYears();
  const list=POSTS.filter(p=>(cur==='All'||p.tags.includes(cur))&&(yr==='All'||p.date.startsWith(yr)));
  $('count').textContent=list.length+' post'+(list.length===1?'':'s')+(cur==='All'?'':' · '+cur)+(yr==='All'?'':' · '+yr);
  const grid=$('grid');grid.innerHTML='';
  list.forEach(p=>{
    const b=document.createElement('button');b.className='post';
    const n=p.items.length,vid=p.items.every(i=>i.k==='v');
    const icon=vid?'i-reel':(n>1?'i-multi':'');
    b.innerHTML='<img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(p.title)+'" src="'+src(p.items[0],600)+'">'+(icon?'<svg class="ic"><use href="#'+icon+'"/></svg>':'')+'<span class="ov"><b>'+esc(p.title)+'</b><small>'+esc(p.client)+' · '+mon(p.date)+'</small></span>';
    b.onclick=()=>open(p);grid.appendChild(b);
  });
}
function tab(name){
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===name));
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+name));
}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>tab(b.dataset.tab));

const dlg=$('proj'),body=$('pbody');
function open(p){
  view=[];
  const av=PROFILE&&PROFILE.avatar?PROFILE.avatar:'avatar.jpg';
  let side='<div class="phead"><img class="mini" alt="" src="'+esc(av)+'"><div><b>'+esc(p.title)+'</b><small>'+esc(p.client)+' · '+mon(p.date)+' · '+p.items.length+' piece'+(p.items.length===1?'':'s')+'</small></div></div>';
  side+='<div class="tags">'+p.tags.map(t=>'<span>'+esc(tagHash(t))+'</span>').join('')+'</div>';
  if(p.text)side+='<p class="ptext">'+esc(p.text).replace(/\n/g,'<br>')+'</p>';
  let h='<div class="pg">';
  p.items.forEach(it=>{
    if(it.cs&&it.cs.some(Boolean)){
      const [m,co,d,ch]=it.cs;
      h+='<div class="case"><img class="zoom" data-n="'+(view.push(it)-1)+'" loading="lazy" referrerpolicy="no-referrer" alt="'+esc(it.c)+'" src="'+src(it,1000)+'"><div><h4>'+esc(it.c||p.title)+'</h4><dl>'+(m?'<dt>The message</dt><dd>'+esc(m)+'</dd>':'')+(co?'<dt>The concept</dt><dd>'+esc(co)+'</dd>':'')+(d?'<dt>My decision</dt><dd>'+esc(d)+'</dd>':'')+(ch?'<dt>The visual challenge</dt><dd>'+esc(ch)+'</dd>':'')+'</dl></div></div>';
    }else if(it.k==='v'){
      const [k,v]=parts(it.s);
      h+='<div class="v" data-src="'+esc(it.s)+'">'+(k==='u'?'<video controls preload="metadata" src="'+esc(v)+'"></video>':'<img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+src(it,600)+'">')+(cap(it.c)?'<span class="cap">'+esc(it.c)+'</span>':'')+'</div>';
    }else{
      h+='<button class="ph zoom" data-n="'+(view.push(it)-1)+'"><img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(it.c)+'" src="'+src(it,600)+'">'+(cap(it.c)?'<span class="cap">'+esc(it.c)+'</span>':'')+'</button>';
    }
  });
  h+='</div>';
  body.innerHTML='<div class="pv">'+h+'<aside class="pside">'+side+'</aside></div>';
  body.querySelectorAll('.v').forEach(v=>{if(v.dataset.src.startsWith('d:'))v.addEventListener('click',()=>{v.classList.add('play');v.innerHTML='<iframe allow="autoplay" allowfullscreen src="'+preview({s:v.dataset.src})+'"></iframe>';},{once:true});});
  body.querySelectorAll('.zoom').forEach(z=>z.addEventListener('click',()=>show(+z.dataset.n)));
  body.querySelectorAll('img').forEach(im=>im.addEventListener('error',()=>{const t=im.closest('.ph,.v,.case');if(t)t.remove();}));
  history.replaceState(null,'','#p='+encodeURIComponent(p.id));
  dlg.showModal();dlg.scrollTop=0;
}
dlg.addEventListener('close',()=>history.replaceState(null,'',location.pathname+location.search));
const lb=$('lb'),lbm=$('lbm'),lbc=$('lbc');
function show(n){
  if(!view.length)return;vi=(n+view.length)%view.length;const it=view[vi];
  lbm.innerHTML=it.k==='p'?'<iframe allowfullscreen src="'+esc(preview(it))+'"></iframe>':'<img referrerpolicy="no-referrer" alt="'+esc(it.c)+'" src="'+esc(big(it))+'">';
  lbc.textContent=(cap(it.c)?it.c+' · ':'')+(vi+1)+' / '+view.length;
  lb.classList.toggle('one',view.length<2);
  if(!lb.open)lb.showModal();
}
$('lbx').onclick=()=>lb.close();$('lbp').onclick=()=>show(vi-1);$('lbn').onclick=()=>show(vi+1);
lb.addEventListener('click',e=>{if(e.target===lb||e.target===lbm)lb.close();});
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(vi-1);if(e.key==='ArrowRight')show(vi+1);});
$('px').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});

function logos(id,list){const el=$(id);if(!el||!list)return;el.innerHTML=list.map(([n,i])=>'<div class="lg" title="'+esc(n)+'"><img loading="lazy" alt="'+esc(n)+'" src="logos/'+i+'.svg"><span>'+esc(n)+'</span></div>').join('');}
if(typeof CLIENTS!=='undefined'){logos('lclients',CLIENTS);logos('lbrands',BRANDS);}
})();
