(function(){
const {cfg,abs,src,big,preview,stream,parts,esc,mon,TYPES,INDUSTRIES,sortPosts}=PF;
const $=id=>document.getElementById(id);
const cap=t=>{t=(t||'').trim();return t.length>2&&!/[-–]\s*$/.test(t)&&!/^\d+$/.test(t)&&!/^image\d*$/i.test(t)&&!/^(img|dsc|untitled|psd)/i.test(t)};
const tagHash=t=>'#'+t.replace(/\s*&\s*/g,'').replace(/[^\w]+/g,'');
const short={};
let tag='',who=null;
let POSTS=[],PROFILE=null,cur='All',yr='All',view=[],vi=0,REELS=[];
const get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(u);return r.json();});

// The admin page (window.PF_EDIT) reuses this file as a live preview: it passes its own data in and handles clicks.
const ED=window.PF_EDIT||null;let booted=false;
function load(p,pr){
  POSTS=sortPosts(p.filter(x=>ED?x.items:x.status!=='draft'&&x.items&&x.items.length));PROFILE=pr;if(pr&&pr.driveKey)cfg.driveKey=pr.driveKey;
  if(pr)profile(pr);init();
}
if(ED)ED.ready({load,open:p=>open(p),tab:go,state:()=>({tab:curTab,tag:cur,year:yr})});
else Promise.all([get('/data/posts.json'),get('/data/profile.json').catch(()=>null)]).then(([p,pr])=>load(p,pr)).catch(e=>{$('count').textContent='Could not load projects.';console.error(e);});


const MS={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
function mi(t){t=(t||'').trim();if(/present/i.test(t)){const n=new Date();return n.getFullYear()*12+n.getMonth();}const m=t.match(/([A-Za-z]{3})\w*\s+(\d{4})/);return m?(+m[2])*12+(MS[m[1]]||0):null;}
function dur(a,b){if(a==null||b==null)return '';const n=b-a+1;if(n<1)return '';const y=Math.floor(n/12),m=n%12;return [y?y+(y>1?' yrs':' yr'):'',m?m+(m>1?' mos':' mo'):''].filter(Boolean).join(' ');}
function rng(d){const [a,b]=(d||'').split(/\s*[–-]\s*/);return [mi(a),mi(b||a)];}
function logo(e){const ini=(e.co||'?').replace(/[^A-Za-z0-9 ]/g,'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  return e.logo?'<img class="lg2" alt="" loading="lazy" src="'+esc(abs(e.logo))+'" onerror="this.outerHTML=\'<span class=&quot;lg2 ini&quot;>'+esc(ini)+'</span>\'">':'<span class="lg2 ini">'+esc(ini)+'</span>';}
function roleBody(r,solo){const [a,b]=rng(r.d);const du=dur(a,b);
  return '<div class="rt"><b>'+esc(r.h)+'</b>'+(solo?'':(r.t?'<div class="rs">'+esc(r.t)+'</div>':''))+'<div class="rd">'+esc(r.d)+(du?' · '+du:'')+'</div>'+(r.l?'<div class="rl">'+esc(r.l)+'</div>':'')+(r.b&&r.b.length?'<ul>'+r.b.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'</div>';}
function plainItem(sec){return i=>{const e={co:i.s||i.h,logo:i.logo};const icon=i.logo||/^(Education|Certificates)$/.test(sec.t);
  return '<div class="we">'+(icon?logo(e):'')+'<div class="wb"><b>'+esc(i.h)+'</b>'+(i.s?'<div class="rs">'+esc(i.s)+'</div>':'')+(i.d?'<div class="rd">'+esc(i.d)+'</div>':'')+(i.b&&i.b.length?'<ul>'+i.b.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'</div></div>';};}
function workEntry(e){
  if(e.roles.length===1){const r=e.roles[0];const [a,b]=rng(r.d);const du=dur(a,b);
    return '<div class="we">'+logo(e)+'<div class="wb"><b>'+esc(r.h)+'</b><div class="rs">'+esc(e.co)+(r.t||e.t?' · '+esc(r.t||e.t):'')+'</div><div class="rd">'+esc(r.d)+(du?' · '+du:'')+'</div>'+(r.l?'<div class="rl">'+esc(r.l)+'</div>':'')+(r.b&&r.b.length?'<ul>'+r.b.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'</div></div>';}
  let lo=1e9,hi=-1;e.roles.forEach(r=>{const [a,b]=rng(r.d);if(a!=null&&a<lo)lo=a;if(b!=null&&b>hi)hi=b;});
  return '<div class="we">'+logo(e)+'<div class="wb"><b>'+esc(e.co)+'</b><div class="rs">'+(e.t?esc(e.t)+' · ':'')+dur(lo,hi)+'</div><div class="tl">'+e.roles.map(r=>'<div class="tr">'+roleBody(r,false)+'</div>').join('')+'</div></div></div>';}
function profile(p){
  if(p.avatar)document.querySelectorAll('.av-img').forEach(i=>i.src=abs(p.avatar));
  if(p.name)$('pname').textContent=p.name;
  if(p.role)$('prole').textContent=p.role;
  if(p.bio)$('pbio').innerHTML=esc(p.bio).replace(/\n/g,'<br>');
  if(p.about&&p.about.length)$('pabout').innerHTML=p.about.map(t=>'<p>'+esc(t)+'</p>').join('');
  if(p.sections&&p.sections.length)$('psections').innerHTML=p.sections.map((sec,n)=>{
    const cnt=sec.kind==='work'?sec.entries.length:sec.items.length;
    const inner=sec.kind==='work'?sec.entries.map((e,i)=>i<5||ED?workEntry(e):workEntry(e).replace('class="we"','class="we late"')).join('')+(sec.entries.length>5&&!ED?'<button type="button" class="more">Show all experience</button>':''):sec.items.map(plainItem(sec)).join('');
    return '<details class="acc"'+(n===0||sec.kind==='work'?' open':'')+'><summary>'+esc(sec.t)+' <small>'+cnt+'</small></summary><div class="accb">'+inner+'</div></details>';}).join('');
  $('psections').querySelectorAll('.accb>.more').forEach(m=>m.onclick=()=>{m.parentNode.querySelectorAll('.late').forEach(x=>x.classList.remove('late'));m.remove();});
  const L=p.links||{};
  document.querySelectorAll('[data-link]').forEach(a=>{const k=a.dataset.link,v=L[k];if(!v){if(ED){a.classList.add('nolink');a.removeAttribute('href');}else a.remove();return;}a.classList.remove('nolink');a.href=k==='email'?'mailto:'+v:v;});
}

let counts,hlTags,years,covers;
function init(){
  counts={};POSTS.forEach(p=>p.tags.forEach(t=>counts[t]=(counts[t]||0)+1));
  hlTags=['All'].concat(INDUSTRIES.filter(t=>counts[t]));if(!hlTags.includes(cur))cur='All';
  years=[...new Set(POSTS.map(p=>(p.date||'').slice(0,4)).filter(Boolean))].sort().reverse();if(yr!=='All'&&!years.includes(yr))yr='All';
  const used=new Set();covers={};
  hlTags.forEach(t=>{const pool=t==='All'?POSTS:POSTS.filter(p=>p.tags.includes(t));const p=pool.find(p=>!used.has(p.client)&&p.items[0]&&p.items[0].k!=='v')||pool[0];if(p&&p.items[0]){used.add(p.client);covers[t]=src(p.items[0],200);}});
  render();reels();clientLinks();
  if(booted)return;booted=true;tab(fromHash()||'posts');
  const p=fromLink();if(p){history.replaceState(null,'',tabUrl(curTab));open(p);}
}
// a project link is #p=<id>; ids of posts that were merged stay in "aka" so old links keep working
function fromLink(){const h=location.hash.match(/^#p=(.+)/);if(!h)return null;const id=decodeURIComponent(h[1]);return POSTS.find(x=>x.id===id)||POSTS.find(x=>(x.aka||[]).includes(id))||null;}
function drawHL(){
  $('hl').innerHTML=hlTags.map(t=>'<button class="hli'+(t===cur?' on':'')+'" data-t="'+esc(t)+'" title="'+esc(t)+'"><span class="hring"><img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+(covers[t]||'')+'"></span><span class="hlab">'+esc(t==='All'?'All work':(short[t]||t))+'</span></button>').join('');
  $('hl').querySelectorAll('.hli').forEach(b=>b.onclick=()=>{cur=b.dataset.t;go('posts');render();});
}
function drawYears(){
  const tagged=tag?' <button class="yr on" id="tagx">#'+esc(tagHash(tag).slice(1))+' ×</button>':'';
  $('years').innerHTML='<select class="yrs" aria-label="Filter by year">'+[['All','All years']].concat(years.map(y=>[y,y])).map(([y,l])=>'<option value="'+y+'"'+(y===yr?' selected':'')+'>'+l+'</option>').join('')+'</select>'+tagged;
  $('years').querySelector('select').onchange=e=>{yr=e.target.value;go('posts');render();};
  if(tag)$('tagx').onclick=()=>{tag='';render();};
}
const PAGE=10,opened={};
function render(){
  drawHL();drawYears();
  const list=POSTS.filter(p=>(cur==='All'||p.tags.includes(cur))&&(yr==='All'||(p.date||'').startsWith(yr))&&(!tag||p.tags.includes(tag))&&(!who||who.ids.includes(p.id)));
  const filtered=cur!=='All'||yr!=='All'||tag||who;
  $('count').innerHTML=esc([who?who.name:'',cur==='All'?'':cur,yr==='All'?'':yr].filter(Boolean).join(' · ')+(filtered&&!list.length?' · nothing here yet':''))+(who?' <button class="yr" id="whox">Show all work</button>':'');
  if(who)$('whox').onclick=()=>{who=null;render();};
  const feat=list.filter(p=>p.featured),rest=list.filter(p=>!p.featured);
  $('feat').hidden=!feat.length;
  fill($('fgrid'),feat,true);
  $('top-clients').hidden=!!filtered;
  // "More projects" split by category: each post goes under its first category; video-only posts under Motion
  const groups=TYPES.concat(['Motion']).map(c=>[c,[]]),byName=Object.fromEntries(groups);
  rest.forEach(p=>{const c=p.tags.find(t=>TYPES.includes(t))||'Motion';byName[c].push(p);});
  const box=$('cats');box.innerHTML='';
  groups.filter(([,l])=>l.length).forEach(([c,l])=>{
    const h=document.createElement('h2');h.className='sech cat';h.innerHTML=esc(c)+' <small>'+l.length+'</small>';
    const g=document.createElement('div');g.className='feed';box.append(h,g);
    const short=!ED&&!opened[c]&&l.length>PAGE+2;fill(g,short?l.slice(0,PAGE):l,false);
    if(short)box.append(more('Show all '+l.length,()=>{opened[c]=true;fill(g,l,false);}));
  });
}
function more(label,fn){const b=document.createElement('button');b.className='more';b.textContent=label;b.onclick=()=>{fn();b.remove();};return b;}
function fill(grid,list,big){
  grid.innerHTML='';grid.classList.toggle('big',big);
  list.forEach(p=>{
    const b=document.createElement('button');b.className='post';
    const n=p.items.length,vid=n&&p.items.every(i=>i.k==='v');
    const icon=vid?'i-reel':(n>1?'i-multi':'');
    b.dataset.id=p.id;if(ED&&p.status==='draft')b.classList.add('isdraft');
    b.innerHTML='<span class="shot">'+(p.items[0]?'<img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(p.title)+'" src="'+src(p.items[0],big?1000:600)+'">':'<span class="noitems">No images yet</span>')+(icon?'<svg class="ic"><use href="#'+icon+'"/></svg>':'')+'</span><span class="ov"><b>'+esc(p.title)+'</b><small>'+esc(p.client)+' · '+mon(p.date)+'</small></span>';
    b.onclick=()=>ED?ED.post(p):open(p);grid.appendChild(b);if(ED)ED.tile(b,p);
  });
}
// Reels: one tile per video item, from every post that has videos (they stay in Projects too)
function reels(){
  REELS=[];POSTS.forEach(p=>{const vs=p.items.filter(it=>it.k==='v');vs.forEach((it,i)=>REELS.push({it,p,i,n:vs.length}));});
  const g=$('rgrid');g.innerHTML='';
  REELS.forEach((r,n)=>{
    const b=document.createElement('button');b.className='reel';
    const [k,v]=parts(r.it.s),t=r.p.title+(r.n>1?' · '+(r.i+1)+'/'+r.n:'');
    b.innerHTML=(k==='u'?'<video muted preload="metadata" src="'+esc(abs(v))+'#t=0.5"></video>':'<img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(t)+'" src="'+src(r.it,600)+'">')+'<svg class="ic"><use href="#i-play"/></svg><span class="rov"><b>'+esc(t)+'</b><small>'+esc(r.p.client)+' · '+mon(r.p.date)+'</small></span>';
    b.dataset.id=r.p.id;if(ED&&r.p.status==='draft')b.classList.add('isdraft');
    b.onclick=ED?()=>ED.post(r.p):()=>{g.querySelectorAll('video.prv').forEach(v=>v.pause());view=REELS.map(x=>Object.assign({},x.it,{post:x.p,rt:x.p.title+(x.n>1?' · '+(x.i+1)+'/'+x.n:'')}));show(n);};
    const im=b.querySelector('img');if(im)im.addEventListener('error',()=>b.classList.add('noimg'));
    b._it=r.it;g.appendChild(b);
  });
  previews(g);
  if(!ED){const extra=[...g.children].slice(12);extra.forEach(b=>b.hidden=true);const old=g.parentNode.querySelector('.more');if(old)old.remove();
    if(extra.length)g.after(more('Show all '+REELS.length,()=>extra.forEach(b=>b.hidden=false)));}
  document.querySelector('.tabs [data-tab="reels"]').hidden=!REELS.length;
}
// Animated tiles: a muted looping preview plays on hover (desktop) or for the one reel most in view (touch)
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection&&navigator.connection.saveData);
function prev(b,on){
  if(on){
    if(!stream(b._it))return;
    if(!b._pv){const vd=document.createElement('video');vd.className='prv';vd.muted=true;vd.loop=true;vd.playsInline=true;vd.preload='metadata';vd.src=stream(b._it);
      vd.addEventListener('playing',()=>b.classList.add('anim'));vd.addEventListener('error',()=>{b._bad=true;vd.remove();b.classList.remove('anim');});
      b.appendChild(vd);b._pv=vd;}
    if(!b._bad){const p=b._pv.play();if(p&&p.catch)p.catch(()=>{});}
  }else if(b._pv){b._pv.pause();}
}
function previews(g){
  if(calm)return;
  const tiles=[...g.querySelectorAll('.reel')];
  // hover only: Drive throttles visitors who stream many videos at once, so no scroll-triggered previews
  if(matchMedia('(hover: hover)').matches)tiles.forEach(b=>{let h;b.addEventListener('mouseenter',()=>{h=setTimeout(()=>prev(b,true),350);});b.addEventListener('mouseleave',()=>{clearTimeout(h);prev(b,false);});});
}
// Each tab has its own URL: / (Projects), #reels, #clients, #brands, #about
const TABS=['posts','reels','clients','about'];let curTab='posts';
function fromHash(){const h=decodeURIComponent(location.hash.slice(1)).toLowerCase();if(h==='projects')return 'posts';if(h==='brands')return 'clients';return TABS.includes(h)&&h!=='posts'?h:'';}
function tabUrl(name){return name==='posts'?location.pathname+location.search:'#'+name;}
function go(name){const was=curTab;tab(name);if(name!==was||location.hash)history.pushState(null,'',tabUrl(name));}
addEventListener('popstate',()=>{const p=fromLink();if(p){open(p,true);return;}if(dlg.open){fromPop=true;dlg.close();}tab(fromHash()||'posts');});
function tab(name){curTab=name;
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===name));
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+name));
  document.body.classList.toggle('tab-posts',name==='posts');
  const g=$('rgrid');if(name!=='reels'){if(g._stop)g._stop();g.querySelectorAll('video.prv').forEach(v=>v.pause());}
}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>go(b.dataset.tab));

// Plays a video item straight away; falls back to Drive's own player if the file can't stream
function player(el,it){
  if(!stream(it)){el.innerHTML='<iframe allow="autoplay; fullscreen" allowfullscreen src="'+esc(preview(it))+'"></iframe>';return;}
  const vd=document.createElement('video');vd.controls=true;vd.autoplay=true;vd.playsInline=true;vd.src=stream(it);
  vd.addEventListener('error',()=>{const [k]=parts(it.s);if(k==='d')el.innerHTML='<iframe allow="autoplay; fullscreen" allowfullscreen src="'+esc(preview(it))+'"></iframe>';},{once:true});
  el.innerHTML='';el.appendChild(vd);const p=vd.play();if(p&&p.catch)p.catch(()=>{});
}
const dlg=$('proj'),body=$('pbody');
let fromPop=false,pushed=false;
const SHOW=8;
// nav: true when the address already points at this project (Back/Forward)
function open(p,nav){
  view=[];
  const av=PROFILE&&PROFILE.avatar?abs(PROFILE.avatar):'/avatar.jpg';
  let head='<div class="phead"><img class="mini" alt="" src="'+esc(av)+'"><div><b>'+esc(p.title)+'</b><small>'+esc(p.client)+' · '+mon(p.date)+'</small></div><button class="share" id="pshare" title="Share this project" aria-label="Share this project"><svg><use href="#i-share"/></svg>Share</button></div>';
  let side='<div class="tags">'+p.tags.map(t=>'<button type="button" data-t="'+esc(t)+'">'+esc(tagHash(t))+'</button>').join('')+'</div>';
  if(p.text)side+='<p class="ptext">'+esc(p.text).replace(/\n/g,'<br>')+'</p>';
  let h='<div class="pg">';
  p.items.forEach((it,i)=>{
    const late=!ED&&p.items.length>SHOW+2&&i>=SHOW?' late':'';
    if(it.cs&&it.cs.some(Boolean)){
      const [m,co,d,ch]=it.cs;
      side+='<div class="case"><h4>'+esc(it.c||p.title)+'</h4><dl>'+(m?'<dt>The message</dt><dd>'+esc(m)+'</dd>':'')+(co?'<dt>The concept</dt><dd>'+esc(co)+'</dd>':'')+(d?'<dt>My decision</dt><dd>'+esc(d)+'</dd>':'')+(ch?'<dt>The visual challenge</dt><dd>'+esc(ch)+'</dd>':'')+'</dl></div>';
    }
    if(it.k==='v'){
      const [k,v]=parts(it.s);
      h+='<div class="v'+late+'" data-src="'+esc(it.s)+'">'+(k==='u'?'<video controls preload="metadata" src="'+esc(abs(v))+'"></video>':'<img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+src(it,600)+'">')+(cap(it.c)?'<span class="cap">'+esc(it.c)+'</span>':'')+'</div>';
    }else{
      h+='<button class="ph zoom'+late+'" data-n="'+(view.push(it)-1)+'"><img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(it.c)+'" src="'+src(it,1000)+'">'+(cap(it.c)&&!(it.cs&&it.cs.some(Boolean))?'<span class="cap">'+esc(it.c)+'</span>':'')+'</button>';
    }
  });
  h+='</div>';
  const i=POSTS.indexOf(p),next=POSTS[(i+1)%POSTS.length];
  const wa=((PROFILE&&PROFILE.links)||{}).whatsapp;
  const foot='<div class="pfoot">'+(wa?'<a class="btn wa" href="'+esc(wa)+'" target="_blank" rel="noopener"><svg><use href="#i-wa"/></svg>Discuss a project</a>':'')+(next&&next!==p?'<button type="button" class="btn" id="pnext">Next project: '+esc(next.title)+' ›</button>':'')+'</div>';
  body.innerHTML='<div class="pv"><div class="pmain">'+head+h+'</div><aside class="pside">'+side+'</aside>'+foot+'</div>';
  const late=body.querySelectorAll('.late');
  if(late.length)body.querySelector('.pg').after(more('Show all '+p.items.length,()=>late.forEach(x=>x.classList.remove('late'))));
  body.querySelectorAll('.v').forEach(v=>{if(v.dataset.src.startsWith('d:'))v.addEventListener('click',()=>{v.classList.add('play');player(v,{s:v.dataset.src});},{once:true});});
  body.querySelectorAll('.zoom').forEach(z=>z.addEventListener('click',()=>show(+z.dataset.n)));
  body.querySelectorAll('img').forEach(im=>im.addEventListener('error',()=>{const t=im.closest('.ph,.v');if(t)t.remove();}));
  body.querySelectorAll('.tags button').forEach(b=>b.onclick=()=>{const t=b.dataset.t;cur='All';yr='All';who=null;tag='';if(INDUSTRIES.includes(t))cur=t;else tag=t;dlg.close();go('posts');render();scrollTo(0,0);});
  const url='#p='+encodeURIComponent(p.id);
  if(!nav){if(dlg.open)history.replaceState(history.state,'',url);else{history.pushState({p:1},'',url);pushed=true;}}else pushed=!!(history.state&&history.state.p);
  $('pshare').onclick=()=>share(p);
  if($('pnext'))$('pnext').onclick=()=>open(next);
  if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function toast(m){const t=$('toast');const host=lb.open?lb:dlg.open?dlg:document.body;if(t.parentNode!==host)host.appendChild(t);t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2500);}
async function share(p){
  const url=location.origin+location.pathname+'#p='+encodeURIComponent(p.id);
  const title=p.title+' · '+p.client;
  if(navigator.share){try{await navigator.share({title,text:title,url});return;}catch(e){if(e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(url);toast('Link copied. Paste it anywhere to share.');}
  catch(e){window.prompt('Copy this link to share:',url);}
}
// closing goes back one step, so the phone's Back button and the × behave the same
dlg.addEventListener('close',()=>{body.innerHTML='';if(fromPop){fromPop=false;return;}if(pushed){pushed=false;history.back();}else history.replaceState(null,'',tabUrl(curTab));});
const lb=$('lb'),lbm=$('lbm'),lbc=$('lbc');
function show(n){
  if(!view.length)return;vi=(n+view.length)%view.length;const it=view[vi];
  const [k,v]=parts(it.s);
  if(it.k==='v')player(lbm,it);else lbm.innerHTML=it.k==='p'?'<iframe allow="autoplay; fullscreen" allowfullscreen src="'+esc(preview(it))+'"></iframe>':'<img referrerpolicy="no-referrer" alt="'+esc(it.c)+'" src="'+esc(big(it))+'">';
  lb.classList.toggle('vid',it.k==='v');
  lbc.textContent=(it.post?it.rt+' · '+it.post.client+' · ':cap(it.c)?it.c+' · ':'')+(vi+1)+' / '+view.length;
  $('lbo').hidden=!it.post;
  lb.classList.toggle('one',view.length<2);
  if(!lb.open)lb.showModal();
}
$('lbx').onclick=()=>lb.close();
$('lbo').onclick=()=>{const p=view[vi]&&view[vi].post;lb.close();if(p)open(p);};
lb.addEventListener('close',()=>{lbm.innerHTML='';});$('lbp').onclick=()=>show(vi-1);$('lbn').onclick=()=>show(vi+1);
lb.addEventListener('click',e=>{if(e.target===lb||e.target===lbm)lb.close();});
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(vi-1);if(e.key==='ArrowRight')show(vi+1);});
$('px').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});

function logos(id,list){const el=$(id);if(!el||!list)return;el.innerHTML=list.map(([n,i])=>'<div class="lg" title="'+esc(n)+'"><img loading="lazy" alt="'+esc(n)+'" src="/logos/'+i+'.svg"><span>'+esc(n)+'</span></div>').join('');}
function logoGroups(id,groups){const el=$(id);if(!el||!groups)return;el.innerHTML=groups.map(([g,l],k)=>'<h3 class="lgh">'+esc(g)+'</h3><div class="lgrid" id="'+id+'-'+k+'"></div>').join('');groups.forEach(([g,l],k)=>logos(id+'-'+k,l));}
if(typeof CLIENTS!=='undefined'){if(typeof CLIENT_GROUPS!=='undefined')logoGroups('lclients',CLIENT_GROUPS);else logos('lclients',CLIENTS);logos('lbrands',BRANDS);}
// which projects belong to a logo on the Clients wall (matched on client name and title)
const norm=t=>' '+String(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()+' ';
const ALIAS={'emirates-health-services-ehs':['ehs'],'accor-makkah-madinah':['accor'],'nestle-nutrition-and-health':[],'aki-al-khayyat-investments':[],'nestle-nan':['nan'],'ds-rent-car-rental':['ds rent'],'millennium-hotels-and-resorts':['grand millennium','millennium hotels'],'plaza-premium-group':['plaza premium'],'menarini-group':['menarini'],'aspen-health-care':['aspen'],'amico':['amico']};
function clientLinks(){
  if(typeof CLIENTS==='undefined'||ED)return;
  document.querySelectorAll('#lclients .lg,#lbrands .lg').forEach(el=>{
    const name=el.title,id=el.querySelector('img').getAttribute('src').slice(7,-4);
    const keys=(ALIAS[id]||[name.replace(/\s*[-(].*$/,'')]).map(norm);
    const ids=POSTS.filter(p=>{const t=norm(p.client+' '+p.title);return keys.some(k=>t.includes(k));}).map(p=>p.id);
    if(!ids.length)return;
    el.classList.add('has');el.tabIndex=0;el.setAttribute('role','button');
    el.onclick=()=>{who={name,ids};cur='All';yr='All';tag='';go('posts');render();scrollTo(0,0);};
    el.onkeydown=e=>{if(e.key==='Enter')el.onclick();};
  });
  const top=['nestle','astrazeneca','bayer','novartis','accor-makkah-madinah','air-arabia','dubai-municipality','nusuk'],all=CLIENTS.concat(BRANDS);
  $('top-clients').innerHTML=top.map(i=>all.find(c=>c[1]===i)).filter(Boolean).map(([n,i])=>'<img alt="'+esc(n)+'" src="/logos/'+i+'.svg">').join('');
}
})();
