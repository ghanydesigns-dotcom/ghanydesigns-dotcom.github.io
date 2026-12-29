(function(){
const {cfg,abs,src,big,preview,stream,parts,esc,mon,TYPES,INDUSTRIES,sortPosts}=PF;
const $=id=>document.getElementById(id);
const cap=t=>{t=(t||'').trim();return t.length>2&&!/[-–]\s*$/.test(t)&&!/^\d+$/.test(t)&&!/^image\d*$/i.test(t)&&!/^(img|dsc|untitled|psd)/i.test(t)};
const tagHash=t=>'#'+t.replace(/\s*&\s*/g,'').replace(/[^\w]+/g,'');
let who=null;
if(location.search==='?home')history.replaceState(null,'','/'+location.hash); // added by the redirect in projects/index.html
let POSTS=[],PROFILE=null,cur='All',type='All',yr='All',view=[],vi=0,REELS=[];
const get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(u);return r.json();});

// The admin page (window.PF_EDIT) reuses this file as a live preview: it passes its own data in and handles clicks.
const ED=window.PF_EDIT||null;let booted=false;
// Cover shapes (width / height by item), so the wall is laid out before any image arrives. Covers missing here are measured when they load.
let RATIO={},STORY={};
const ratios=get('/data/covers.json').then(r=>{RATIO=Object.assign(r,RATIO);},()=>{});
// Projects that have their own full page (/work/<name>/)
get('/work/pages.json').then(r=>{STORY=r;},()=>{});
function load(p,pr){
  POSTS=sortPosts(p.filter(x=>ED?x.items:x.status!=='draft'&&x.items&&x.items.length));PROFILE=pr;if(pr&&pr.driveKey)cfg.driveKey=pr.driveKey;
  if(pr)profile(pr);init();
}
if(ED)ratios.then(()=>{if(booted)render();});
if(ED)ED.ready({load,open:p=>open(p),tab:go,state:()=>({tab:curTab,tag:cur,type,year:yr})});
else Promise.all([get('/data/posts.json'),get('/data/profile.json').catch(()=>null),ratios]).then(([p,pr])=>load(p,pr)).catch(e=>{$('count').textContent='Could not load projects.';console.error(e);});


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
  const tools=$('tools');if(tools)$('psections').before(tools); // out of the way before the sections are rewritten
  if(p.sections&&p.sections.length)$('psections').innerHTML=p.sections.map((sec,n)=>{
    const cnt=sec.kind==='work'?sec.entries.length:sec.items.length;
    const inner=sec.kind==='work'?sec.entries.map((e,i)=>i<5||ED?workEntry(e):workEntry(e).replace('class="we"','class="we late"')).join('')+(sec.entries.length>5&&!ED?'<button type="button" class="more">Show all experience</button>':''):sec.items.map(plainItem(sec)).join('');
    return '<details class="acc"'+(n===0||sec.kind==='work'?' open':'')+'><summary>'+esc(sec.t)+' <small>'+cnt+'</small></summary><div class="accb">'+inner+'</div></details>';}).join('');
  $('psections').querySelectorAll('.accb>.more').forEach(m=>m.onclick=()=>{m.parentNode.querySelectorAll('.late').forEach(x=>x.classList.remove('late'));m.remove();});
  const hi=[...$('psections').children].findIndex((_,n)=>p.sections[n].t==='Highlights');if(tools&&hi>=0)$('psections').children[hi].after(tools);
  const L=p.links||{};
  document.querySelectorAll('[data-link]').forEach(a=>{const k=a.dataset.link,v=L[k];if(!v){if(ED){a.classList.add('nolink');a.removeAttribute('href');}else a.remove();return;}a.classList.remove('nolink');a.href=k==='email'?'mailto:'+v:v;});
}

let years,cats,inds;
function init(){
  const has=t=>POSTS.some(p=>p.tags.includes(t));
  cats=TYPES.concat('Motion').filter(has);inds=INDUSTRIES.filter(has);
  years=[...new Set(POSTS.map(yearOf).filter(Boolean))].sort().reverse();
  if(!cats.includes(type))type='All';if(!inds.includes(cur))cur='All';if(!years.includes(yr))yr='All';
  render();reels();clientLinks();
  if(booted)return;booted=true;
  const wall=/^#(projects|work)$/i.test(location.hash);tab(fromHash()||'posts');
  if(wall){history.replaceState(null,'',tabUrl('posts'));if(document.body.classList.contains('fly')){pos=ipos=null;land('instant');}}
  const p=fromLink();if(p){history.replaceState(null,'',tabUrl(curTab));open(p);}
}
const yearOf=p=>(p.date||'').slice(0,4);
// a project link is #p=<id>; ids of posts that were merged stay in "aka" so old links keep working
function fromLink(){const h=location.hash.match(/^#p=(.+)/);if(!h)return null;const id=decodeURIComponent(h[1]);return POSTS.find(x=>x.id===id)||POSTS.find(x=>(x.aka||[]).includes(id))||null;}
// ---------- filters: "Show me [all work] for [every industry] from [all years]" ----------
function drawFilters(){
  const sel=(id,label,v,all,list)=>'<select id="'+id+'" aria-label="'+label+'"'+(v==='All'?'':' class="set"')+'><option value="All">'+all+'</option>'+list.map(t=>'<option'+(t===v?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
  const on=cur!=='All'||type!=='All'||yr!=='All'||who;
  $('filters').innerHTML='<div class="fbar">'+(who?'<b>'+esc(who.name)+'</b>':'<span>Show me</span>'+sel('f-type','Kind of work',type,'All work',cats)+'<span>for</span>'+sel('f-ind','Industry',cur,'Every industry',inds)+'<span>from</span>'+sel('f-year','Year',yr,'All years',years))+(on?'<button type="button" id="f-clear" aria-label="Show all work">×</button>':'')+'</div>';
  if(!who){$('f-type').onchange=e=>pick({cur,yr,type:e.target.value},'f-type');$('f-ind').onchange=e=>pick({type,yr,cur:e.target.value},'f-ind');$('f-year').onchange=e=>pick({type,cur,yr:e.target.value},'f-year');}
  if(on)$('f-clear').onclick=()=>pick({});
}
// Change the filter. Tiles on screen glide to their new places.
function pick(f,focus){
  const before=named();
  morph(()=>{
    before.forEach(t=>t.style.viewTransitionName='');
    type=f.type||'All';cur=f.cur||'All';yr=f.yr||'All';who=f.who||null;fly=false;
    render();scrollTo({top:0,behavior:'instant'});if(focus&&$(focus))$(focus).focus({preventScroll:true});named();
  }).then(()=>tiles.forEach(t=>t.style.viewTransitionName=''));
}
// Runs a change as a view transition where the browser has them, plainly where it doesn't
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function morph(fn){
  if(calm||ED||!document.startViewTransition){fn();return Promise.resolve();}
  const t=document.startViewTransition(fn);t.ready.catch(()=>{});return t.finished.catch(()=>{});
}
const onScreen=el=>{const r=el.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight;};
const named=()=>curTab!=='posts'?[]:[...tiles.values()].filter(t=>t.isConnected&&onScreen(t)).slice(0,30).map(t=>{t.style.viewTransitionName='t'+t._n;return t;});

// ---------- the wall: whole artworks in rows that always reach both edges ----------
let fly=!calm&&!ED,groups=[],seq=0;const tiles=new Map();
const tileOf=id=>{const b=tiles.get(id);return b&&b.isConnected?b.querySelector('.shot'):null;};
const ratio=p=>Math.min(2.4,Math.max(.5625,(p.items[0]&&RATIO[p.items[0].s])||4/3));
function tile(p){
  if(!ED&&tiles.has(p.id))return tiles.get(p.id);
  const b=document.createElement('button');b.type='button';b.className='post';b.dataset.id=p.id;b._p=p;b._n=seq++;
  if(ED&&p.status==='draft')b.classList.add('isdraft');
  const it=p.items[0],vid=it&&p.items.every(i=>i.k==='v');
  b.innerHTML='<span class="shot">'+(it?'<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" src="'+esc(src(it,800))+'">':'<span class="noitems">No images yet</span>')+(vid?'<svg class="ic"><use href="#i-play"/></svg>':'')+'</span><span class="cap"><b>'+esc(p.title)+'</b><small>'+esc(p.client)+'</small></span>';
  const im=b.querySelector('img');
  if(im)im.addEventListener('load',()=>{const r=Math.round(im.naturalWidth/im.naturalHeight*1000)/1000;if(im.naturalWidth>1&&Math.abs(r-(RATIO[it.s]||0))>.02){RATIO[it.s]=r;relayout();}});
  b.onclick=()=>ED?ED.post(p):openFrom(p,b.querySelector('.shot'));
  if(ED)ED.tile(b,p);else if(it)react(b);
  tiles.set(p.id,b);return b;
}
// Split a list into rows whose heights stay as close as possible to the target height
function split(list,W,gap,H){
  const n=list.length,best=[0],from=[0];
  for(let j=1;j<=n;j++){best[j]=Infinity;let sum=0;
    for(let i=j-1;i>=0;i--){sum+=ratio(list[i]);const k=j-i,h=(W-gap*(k-1))/sum;
      const off=Math.log(h/H),c=best[i]+off*off*(off<0?1.6:1);if(c<best[j]){best[j]=c;from[j]=i;}
      if(h<H*.4)break;}}
  const rows=[];for(let j=n;j>0;j=from[j])rows.unshift(list.slice(from[j],j));return rows;
}
function fill(el,list,H){
  const W=el.clientWidth;if(!W)return;
  const gap=parseFloat(getComputedStyle(el).columnGap)||16;
  const rows=split(list,W,gap,H),key=rows.map(r=>r.map(p=>p.id+':'+ratio(p)).join()).join('|')+(ED?Math.random():'');
  if(el._key===key)return;el._key=key;
  el.replaceChildren(...rows.map(r=>{
    const d=document.createElement('div'),sum=r.reduce((a,p)=>a+ratio(p),0);d.className='line';
    const cap=sum>1.2?H*2.1:H*1.5; // a lone portrait keeps a sensible height
    if((W-gap*(r.length-1))/sum>cap)d.style.maxWidth=Math.round(sum*cap+gap*(r.length-1))+'px';
    r.forEach(p=>{const t=tile(p);t.style.flexGrow=ratio(p);t.style.setProperty('--r',ratio(p));d.append(t);});return d;}));
}
function layout(){
  if(!booted&&!POSTS.length||curTab!=='posts')return;
  const w=innerWidth,H=w<600?215:w<1000?250:w<1600?300:340;
  groups.forEach(g=>fill(g.el,g.list,g.lead&&w>=1000?H*1.12:H));measure();
}
let rl;const relayout=()=>{clearTimeout(rl);rl=setTimeout(layout,120);};
let lastW=0;new ResizeObserver(e=>{const w=Math.round(e[0].contentRect.width);if(w&&w!==lastW){lastW=w;layout();}}).observe($('p-posts'));

function render(){
  if(ED)tiles.clear();drawFilters();
  const plain=cur==='All'&&type==='All'&&yr==='All'&&!who;
  const isType=p=>type==='All'||p.tags.includes(type)||(type==='Motion'&&p.items.length&&p.items.every(i=>i.k==='v'));
  const list=POSTS.filter(p=>(cur==='All'||p.tags.includes(cur))&&isType(p)&&(yr==='All'||yearOf(p)===yr)&&(!who||who.ids.includes(p.id)));
  $('count').textContent=list.length?'':'Nothing here yet.';
  // Without a filter the featured projects (or the newest five) open the wall
  let lead=[];if(plain){lead=list.filter(p=>p.featured);if(!lead.length&&!ED)lead=list.slice(0,5);}
  lead.forEach(p=>{const im=tile(p).querySelector('img');if(im)im.loading='eager';}); // they are on their way before they are in view
  const rest=list.filter(p=>!lead.includes(p));
  $('lead')._key='';$('lead').innerHTML='';groups=lead.length?[{el:$('lead'),list:lead,lead:true}]:[];
  const wall=$('wall');wall.innerHTML='';
  const ys=[...new Set(rest.map(yearOf))];
  ys.forEach(y=>{const s=document.createElement('section'),el=document.createElement('div');s.className='year';s.id='y'+(y||'other');s.innerHTML='<h2>'+esc(y||'Undated')+'</h2>';el.className='rows';s.append(el);wall.append(s);groups.push({el,list:rest.filter(p=>yearOf(p)===y)});});
  document.body.classList.toggle('fly',fly&&plain);document.body.classList.toggle('filtered',!plain);
  drawRail(ys);sky(fly&&plain?rest:[]);deck(fly&&plain?lead:[]);layout();
}
function drawRail(ys){
  $('rail').innerHTML=ys.length>2?ys.map(y=>'<a href="#y'+y+'">'+esc(y)+'</a>').join(''):'';
  $('rail').querySelectorAll('a').forEach(a=>a.onclick=e=>{e.preventDefault();const s=$(a.hash.slice(1));if(s)s.scrollIntoView();});
}

// ---------- the flight: scroll moves a camera past the work, then the first projects land in the wall ----------
let flyers=[],landers=[],stageH=0,queued=false;
const DEPTH=1000,STEP=430,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=x=>x*x*(3-2*x);
// The flight has one chapter per kind of work; the line in the middle names what is flying past (#words)
const hasTag=t=>p=>p.tags.includes(t),CHAPTERS=[hasTag('Master Visuals & Posters'),hasTag('Logos & Branding'),hasTag('Social Media'),p=>p.items.some(i=>i.k==='v')];
const CAM_END=.8;
function sky(rest){
  const box=$('sky');box.innerHTML='';flyers=[];if(!rest.length)return;
  const each=innerWidth<700?3:4,used=new Set();
  CHAPTERS.forEach((is,ch)=>{
    const pool=rest.filter(p=>p.items[0]&&!used.has(p)&&is(p)&&(ch===3||p.items[0].k==='i')),n=Math.min(each,pool.length);
    for(let j=0;j<n;j++){const p=pool[Math.floor(j*pool.length/n)],i=flyers.length,el=document.createElement('div');used.add(p);el.className='flyer';
      el.innerHTML='<img decoding="async" referrerpolicy="no-referrer" alt="" src="'+esc(src(p.items[0],800))+'">'+(ch===3?'<svg class="ic"><use href="#i-play"/></svg>':'');
      const im=el.firstChild;im.onload=()=>el.classList.add('in');im.onerror=()=>el.remove();
      el.onclick=()=>openFrom(p,el);box.append(el);flyers.push({el,ch,r:ratio(p),a:i*2.399+.5,z:-i*STEP});}
  });
}
// ---------- the intro: "Every project / has a story / to tell.", one part per screen. The featured covers fan out in the middle one ----------
function deck(list){const d=$('deck');if(d)d.innerHTML=list.slice(0,5).map(p=>p.items[0]?'<img alt="" referrerpolicy="no-referrer" src="'+esc(src(p.items[0],800))+'">':'').join('');}
function intro(q){
  const el=$('intro');if(!el)return;
  [...$('tell').children].forEach((s,i)=>{
    const t=q*3-i,a=i?smooth(clamp((t+.14)/.36,0,1)):1,z=smooth(clamp((t-(i>1?.55:.7))/.3,0,1)),o=a*(1-z);
    s.style.opacity=o.toFixed(3);s.style.visibility=o?'visible':'hidden';
    s.style.transform='translate3d('+(look.x*10).toFixed(1)+'px,'+(look.y*8).toFixed(1)+'px,'+((a-1)*900+z*520).toFixed(1)+'px)';});
  const t=q*3-1,up=smooth(clamp((t+.1)/.4,0,1)),fan=smooth(clamp((t-.12)/.5,0,1)),off=smooth(clamp((t-.75)/.45,0,1)),cs=[...$('deck').children],mid=(cs.length-1)/2;
  cs.forEach((c,i)=>{const k=i-mid;c.style.opacity=(up*(1-off)).toFixed(3);c.style.zIndex=i;
    c.style.transform='translate3d('+(k*fan*innerWidth*.155-look.x*14).toFixed(1)+'px,'+((1-up)*innerHeight*.5+k*k*fan*innerHeight*.018).toFixed(1)+'px,'+(-1600*off).toFixed(1)+'px) rotateZ('+(k*(2+fan*5)).toFixed(2)+'deg) rotateY('+(look.x*6).toFixed(2)+'deg)';});
  const end=1-clamp((q-.85)/.12,0,1);el.querySelector('h1').style.opacity=end;$('iskip').style.opacity=end;$('iskip').style.visibility=end?'visible':'hidden';
}
function measure(){
  const st=$('stage');stageH=st.offsetHeight;landers=[];
  if(document.body.classList.contains('fly')){
    const w=innerWidth,vh=innerHeight,cx=w/2,cy=vh/2,size=Math.sqrt(w*vh)*.3;
    flyers.forEach(f=>{f.w=Math.min(size*Math.sqrt(f.r),w*.62);f.el.style.width=f.w+'px';f.el.style.aspectRatio=f.r;
      f.x=Math.cos(f.a)*(w*.42+f.w*.3);f.y=Math.sin(f.a)*(vh*.44+f.w/f.r*.25);});
    const o=st.getBoundingClientRect();
    landers=[...$('lead').querySelectorAll('.post')].map((el,i)=>{el.style.transform='';const r=el.getBoundingClientRect(),a=i*2.399+2;
      return {el,x:cx+Math.cos(a)*w*.75-(r.left+r.width/2),y:cy+Math.sin(a)*vh*.65-(r.top-o.top+r.height/2)};});
  }
  frame(performance.now());
}
// pos follows the scroll with a little weight, vel is its speed, look follows the pointer. pos is null until the first frame and after a jump.
let pos=null,ipos=null,vel=0,last=0;const look={x:0,y:0,tx:0,ty:0};
if(matchMedia('(hover: hover)').matches)addEventListener('pointermove',e=>{look.tx=e.clientX/innerWidth*2-1;look.ty=e.clientY/innerHeight*2-1;},{passive:true});
function frame(now){
  queued=false;if(curTab!=='posts')return;
  const flying=document.body.classList.contains('fly');let p=1;
  if(flying){
    const run=$('runway').offsetHeight-stageH,to=run>0?clamp((scrollY-$('runway').offsetTop)/run,0,1):1,dt=clamp(now-last,1,50);last=now;
    if(pos===null){pos=to;vel=0;}
    const was=pos;pos+=(to-pos)*(1-Math.exp(-dt/90));if(Math.abs(to-pos)<.0004)pos=to;p=pos;
    vel+=((pos-was)/dt*1000-vel)*(1-Math.exp(-dt/120));
    const lk=1-Math.exp(-dt/180);look.x+=(look.tx-look.x)*lk;look.y+=(look.ty-look.y)*lk;
    // The first covers come in from the distance while the last words of the intro leave
    const ito=$('intro')?clamp(scrollY/Math.max(1,$('intro').offsetHeight-innerHeight),0,1):1;
    ipos=ipos===null?ito:ipos+(ito-ipos)*(1-Math.exp(-dt/90));if(Math.abs(ito-ipos)<.0004)ipos=ito;
    intro(ipos);
    const arrive=smooth(clamp((ipos-.8)/.2,0,1)),t=now/1000;
    $('sky').style.opacity=arrive.toFixed(3);$('sky').style.visibility=arrive?'visible':'hidden';
    const cam=clamp(p/CAM_END,0,1)*(flyers.length*STEP+500)-(1-arrive)*1700;
    $('sky').style.transform='translate3d('+(-look.x*22).toFixed(1)+'px,'+(-look.y*16).toFixed(1)+'px,0) rotateX('+(-look.y*2.2).toFixed(2)+'deg) rotateY('+(look.x*3).toFixed(2)+'deg) rotateZ('+clamp(vel*9,-7,7).toFixed(2)+'deg)';
    let word=0;
    flyers.forEach((f,i)=>{const d=f.z+cam,o=clamp((d+2900)/1500,0,1)*clamp((720-d)/260,0,1);
      if(d>-250)word=f.ch;
      f.el.style.visibility=o?'visible':'hidden';if(!o)return;
      f.el.style.opacity=o.toFixed(3);
      f.el.style.transform='translate(-50%,-50%) translate3d('+(f.x+Math.sin(t*.5+i*1.7)*12).toFixed(1)+'px,'+(f.y+Math.cos(t*.6+i*2.3)*14).toFixed(1)+'px,'+d.toFixed(1)+'px) rotateY('+(-Math.cos(f.a)*(14+Math.min(16,Math.abs(vel)*26))).toFixed(2)+'deg) rotateZ('+(Math.sin(t*.4+i)*1.2).toFixed(2)+'deg)';});
    landers.forEach((l,i)=>{const t=clamp((p-.58-i*.018)/.32,0,1),e=1-smooth(t);
      l.el.style.opacity=clamp(t*5,0,1);l.el.style.setProperty('--cap',clamp((t-.8)*5,0,1));l.el.style.visibility=t?'visible':'hidden';
      l.el.style.transform=e?'translate3d('+(l.x*e).toFixed(1)+'px,'+(l.y*e).toFixed(1)+'px,'+(-3200*e).toFixed(1)+'px) rotateZ('+((i%2?1:-1)*24*e).toFixed(2)+'deg)':'';});
    const q=clamp((p-.66)/.12,0,1);const come=clamp((ipos-.95)/.05,0,1);$('title').style.opacity=((1-q)*come).toFixed(3);$('title').style.visibility=q<1&&come?'visible':'hidden';
    $('title').style.transform='translate3d('+(look.x*10).toFixed(1)+'px,'+(look.y*8).toFixed(1)+'px,'+(q*420).toFixed(0)+'px)';
    const ws=$('words');if(ws&&ws._at!==word){ws._at=word;[...ws.children].forEach((w,i)=>w.classList.toggle('on',i===word));}
    if(to<1||pos!==to)queue(); // keeps floating while the flight is on screen, rests once the wall is reached
  }
  else{$('title').removeAttribute('style');if($('tell'))[...$('tell').children].forEach(s=>s.removeAttribute('style'));}
  document.body.classList.toggle('landed',p>.97);
  let here='';groups.forEach(g=>{if(!g.lead&&g.el.getBoundingClientRect().top<innerHeight*.5)here=g.el.parentNode.id;});
  $('rail').querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.hash==='#'+here));
}

// ---------- tiles that react: lean towards the pointer, leaf through the project's images, play its video ----------
const LEAVES=5,thrifty=()=>navigator.connection&&navigator.connection.saveData;
function leaf(b){
  if(b._leaf||thrifty())return;
  const p=b._p,shot=b.querySelector('.shot');
  if(p.items[0].k==='v'){b._leaf=true;prev(b,true);return;}
  const its=p.items.filter(i=>i.k==='i').slice(0,LEAVES);if(its.length<2)return;
  if(!b._leaves){
    b._leaves=[shot.querySelector('img')];
    const dots=document.createElement('span');dots.className='dots';shot.append(dots);b._dots=dots;
  }
  let at=0,wait=0;b.classList.add('leafing');
  const dots=()=>{b._dots.innerHTML=its.map((_,i)=>'<i'+(i===at?' class="on"':'')+'></i>').join('');};dots();
  const turn=()=>{
    const n=(at+1)%its.length;
    if(!b._leaves[n]){const im=document.createElement('img');im.className='leaf';im.alt='';im.decoding='async';im.referrerPolicy='no-referrer';im.src=src(its[n],800);b._leaves[n]=im;b._dots.before(im);}
    const im=b._leaves[n];
    if(n&&!im.complete&&wait++<12)return; // still loading: stay on this one
    const old=b._leaves[at];wait=0;at=n;dots();
    if(n&&!im.naturalWidth)return; // a file that is not shared: keep the last image
    if(!n){b._leaves.forEach((x,i)=>{if(i)x.classList.remove('on');});return;}
    // the new image fades in over the old one, which leaves once it is covered
    b._leaves.forEach((x,i)=>{if(i)x.style.zIndex=i===n?2:x===old?1:0;});im.classList.add('on');
    setTimeout(()=>b._leaves.forEach((x,i)=>{if(i&&x!==im&&b._leaf)x.classList.remove('on');}),460);
  };
  turn();b._leaf=setInterval(turn,950);
}
function unleaf(b){
  if(!b._leaf)return;
  if(b._leaf===true)prev(b,false);else clearInterval(b._leaf);
  b._leaf=0;b.classList.remove('leafing','anim');if(b._leaves)b._leaves.forEach((x,i)=>{if(i)x.classList.remove('on');});
}
function react(b){
  if(calm||ED)return;
  const shot=b.querySelector('.shot');b._it=b._p.items[0];b._box=shot;
  if(!matchMedia('(hover: hover)').matches)return;
  let h;
  b.addEventListener('pointerenter',()=>{shot.classList.add('lean');h=setTimeout(()=>leaf(b),260);});
  b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();
    shot.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*9).toFixed(2)+'deg');shot.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*7).toFixed(2)+'deg');});
  b.addEventListener('pointerleave',()=>{clearTimeout(h);unleaf(b);shot.style.removeProperty('--rx');shot.style.removeProperty('--ry');});
}
// Touch screens have no pointer: once scrolling rests, the image project in the middle of the screen leafs instead
if(!calm&&!ED&&!matchMedia('(hover: hover)').matches){
  let rest,mid=null;
  addEventListener('scroll',()=>{clearTimeout(rest);rest=setTimeout(()=>{
    const el=curTab==='posts'&&!dlg.open&&document.body.classList.contains('landed')?document.elementFromPoint(innerWidth*.4,innerHeight*.45):null,b=el&&el.closest('.post');
    if(b===mid)return;if(mid)unleaf(mid);mid=b;if(b&&b._p.items[0].k==='i')leaf(b);
  },500);},{passive:true});
}
function belt(){
  const el=$('belt');if(!el||ED||typeof CLIENTS==='undefined')return;
  const pick=CLIENTS.filter((_,i)=>i%3===0),half=Math.ceil(pick.length/2);
  el.innerHTML=[pick.slice(0,half),pick.slice(half)].map(l=>'<div>'+l.concat(l).map(([,i])=>'<img alt="" loading="lazy" src="/logos/'+i+'.svg">').join('')+'</div>').join('');
  el.onclick=e=>{e.preventDefault();go('clients');scrollTo({top:0,behavior:'instant'});};
}
belt();
const queue=()=>{if(!queued){queued=true;requestAnimationFrame(frame);}};
addEventListener('scroll',queue,{passive:true});addEventListener('resize',relayout);
const land=b=>scrollTo({top:$('runway').offsetTop+$('runway').offsetHeight-stageH,behavior:b||'auto'});
$('skip').onclick=()=>land();if($('iskip'))$('iskip').onclick=()=>land();
$('lead').addEventListener('focusin',e=>{if(!document.body.classList.contains('landed')&&e.target.matches(':focus-visible'))land();});
// Open a project: its cover grows into the project view
function openFrom(p,el){
  el.style.viewTransitionName='shot';
  morph(()=>{el.style.viewTransitionName='';open(p);const ph=body.querySelector('.pg>*');if(ph&&!calm)ph.style.viewTransitionName='shot';})
    .then(()=>{const ph=body.querySelector('.pg>*');if(ph)ph.style.viewTransitionName='';});
}
function more(label,fn){const b=document.createElement('button');b.className='more';b.textContent=label;b.onclick=()=>{fn();b.remove();};return b;}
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
function prev(b,on){
  if(on){
    if(!stream(b._it))return;
    if(!b._pv){const vd=document.createElement('video');vd.className='prv';vd.muted=true;vd.loop=true;vd.playsInline=true;vd.preload='metadata';vd.src=stream(b._it);
      vd.addEventListener('playing',()=>b.classList.add('anim'));vd.addEventListener('error',()=>{b._bad=true;vd.remove();b.classList.remove('anim');});
      (b._box||b).appendChild(vd);b._pv=vd;}
    if(!b._bad){const p=b._pv.play();if(p&&p.catch)p.catch(()=>{});}
  }else if(b._pv){b._pv.pause();}
}
function previews(g){
  if(calm||(navigator.connection&&navigator.connection.saveData))return;
  const tiles=[...g.querySelectorAll('.reel')];
  // hover only: Drive throttles visitors who stream many videos at once, so no scroll-triggered previews
  if(matchMedia('(hover: hover)').matches)tiles.forEach(b=>{let h;b.addEventListener('mouseenter',()=>{h=setTimeout(()=>prev(b,true),350);});b.addEventListener('mouseleave',()=>{clearTimeout(h);prev(b,false);});});
}
// Each tab has its own URL: / (Projects), #reels, #clients, #brands, #about. #projects goes straight to the wall, past the flight
const TABS=['posts','reels','clients','about'];let curTab='posts';
function fromHash(){const h=decodeURIComponent(location.hash.slice(1)).toLowerCase();if(h==='projects'||h==='work')return 'posts';if(h==='brands')return 'clients';return TABS.includes(h)&&h!=='posts'?h:'';}
function tabUrl(name){return name==='posts'?location.pathname+location.search:'#'+name;}
function go(name){const was=curTab;tab(name);if(name!==was||location.hash)history.pushState(null,'',tabUrl(name));}
addEventListener('popstate',()=>{const p=fromLink();if(p){open(p,true);return;}if(dlg.open){fromPop=true;dlg.close();}tab(fromHash()||'posts');});
function tab(name){curTab=name;pos=ipos=null;
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===name));
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+name));
  document.body.classList.toggle('tab-posts',name==='posts');
  if(name==='posts')layout();
  const g=$('rgrid');if(name!=='reels'){if(g._stop)g._stop();g.querySelectorAll('video.prv').forEach(v=>v.pause());}
}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{const same=b.dataset.tab===curTab;go(b.dataset.tab);scrollTo({top:0,behavior:same?'smooth':'instant'});});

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
  const head='<header class="phead"><h2>'+esc(p.title)+'</h2><p>'+esc(p.client)+'</p></header>';
  let side=(STORY[p.id]?'<p class="pfull"><a class="btn" href="/work/'+STORY[p.id]+'/">See the full story ›</a></p>':'');
  if(p.text)side+='<p class="ptext">'+esc(p.text).replace(/\n/g,'<br>')+'</p>';
  side+='<dl class="facts"><div><dt>Date</dt><dd>'+mon(p.date)+'</dd></div>'+(p.tags.length?'<div><dt>Type</dt><dd class="tags">'+p.tags.map(t=>'<button type="button" data-t="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</dd></div>':'')+'</dl>';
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
  const foot=next&&next!==p?'<button type="button" class="next" id="pnext">'+(next.items[0]?'<img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+src(next.items[0],1600)+'">':'')+'<span><small>Next project</small><strong>'+esc(next.title)+'</strong></span></button>':'';
  const side2='<p class="pact">'+(wa?'<a class="pill" href="'+esc(wa)+'" target="_blank" rel="noopener">Discuss a project</a>':'')+'<button type="button" class="share" id="pshare"><svg><use href="#i-share"/></svg>Share</button></p>';
  body.innerHTML='<div class="pv"><aside class="pside">'+head+side+side2+'</aside><div class="pmain">'+h+'</div></div>'+foot;
  const late=body.querySelectorAll('.late');
  if(late.length)body.querySelector('.pg').after(more('Show all '+p.items.length,()=>late.forEach(x=>x.classList.remove('late'))));
  body.querySelectorAll('.v').forEach(v=>{if(v.dataset.src.startsWith('d:'))v.addEventListener('click',()=>{v.classList.add('play');player(v,{s:v.dataset.src});},{once:true});});
  body.querySelectorAll('.zoom').forEach(z=>z.addEventListener('click',()=>show(+z.dataset.n)));
  body.querySelectorAll('img').forEach(im=>im.addEventListener('error',()=>{const t=im.closest('.ph,.v')||im;t.remove();}));
  body.querySelectorAll('.tags button').forEach(b=>b.onclick=()=>{const t=b.dataset.t;dlg.close();go('posts');pick(INDUSTRIES.includes(t)?{cur:t}:{type:t});});
  const url='#p='+encodeURIComponent(p.id);
  if(!nav){if(dlg.open)history.replaceState(history.state,'',url);else{history.pushState({p:1},'',url);pushed=true;}}else pushed=!!(history.state&&history.state.p);
  $('pshare').onclick=()=>share(p);
  if($('pnext'))$('pnext').onclick=()=>open(next);
  dlg.dataset.id=p.id;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
  const s=body.querySelector('.pside');s.classList.toggle('still',s.offsetHeight<innerHeight-100);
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
// × sends the first image back to its tile; Esc and Back simply close
$('px').onclick=()=>{const ph=body.querySelector('.pg>*'),t=dlg.dataset.id&&tileOf(dlg.dataset.id);
  if(!ph||!t||!onScreen(t)||dlg.scrollTop>innerHeight/2)return dlg.close();
  ph.style.viewTransitionName='shot';
  morph(()=>{dlg.close();t.style.viewTransitionName='shot';}).then(()=>t.style.viewTransitionName='');};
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
    el.onclick=()=>{go('posts');pick({who:{name,ids}});};
    el.onkeydown=e=>{if(e.key==='Enter')el.onclick();};
  });
}
})();
