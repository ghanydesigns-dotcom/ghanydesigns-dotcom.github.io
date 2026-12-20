(function(){
function cap(t){t=(t||'').trim();return t.length>2&&!/[-–]\s*$/.test(t)&&!/^\d+$/.test(t)&&!/^image\d*$/i.test(t)}

const BEH='https://mir-s3-cdn-cf.behance.net/project_modules/';
const th=(id,w)=>'https://drive.google.com/thumbnail?id='+id+'&sz=w'+w;
const src=(it,w)=>it[0]==='d'?th(it[1],w):BEH+it[1];
const TYPE=['Key visuals','Branding','Social media','Print & outdoor','Motion'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);
const all=new Set();WORK.forEach(c=>c.t.forEach(t=>all.add(t)));
const counts={};WORK.forEach(c=>c.t.forEach(t=>counts[t]=(counts[t]||0)+1));
const industries=[...all].filter(t=>!TYPE.includes(t)).sort((a,b)=>counts[b]-counts[a]||a.localeCompare(b));
WORK.forEach(c=>{c.y=[...new Set(c.g.flatMap(g=>g.items.map(i=>i[5].slice(0,4))))].sort().reverse();});
const ycount={};WORK.forEach(c=>c.y.forEach(y=>ycount[y]=(ycount[y]||0)+1));
const years=Object.keys(ycount).sort().reverse();
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const mon=d=>MN[+d.slice(5,7)-1]+' '+d.slice(0,4);
let cur='All',yr='All';

// stats
$('s-posts').textContent=WORK.length;
$('s-clients').textContent=typeof CLIENTS!=='undefined'?CLIENTS.length:0;
$('s-brands').textContent=typeof BRANDS!=='undefined'?BRANDS.length:0;

// story highlights = categories
const hlTags=['All'].concat(TYPE.filter(t=>counts[t]),industries);
const usedCov=new Set(),covers={};hlTags.forEach(t=>{const pool=t==='All'?WORK:WORK.filter(c=>c.t.includes(t));const c=pool.find(c=>!usedCov.has(c.n))||pool[0];if(c){usedCov.add(c.n);covers[t]=src(c.c,200);}});
const coverFor=t=>covers[t]||'';
const short={'Pharma & Healthcare':'Pharma','Food & Beverage':'F&B','Travel & Hospitality':'Travel','Print & outdoor':'Print','Marketing & Advertising':'Marketing','Business solutions':'Business'};
function drawHL(){
  $('hl').innerHTML=hlTags.map(t=>'<button class="hli'+(t===cur?' on':'')+'" data-t="'+esc(t)+'" title="'+esc(t)+(t==='All'?'':' ('+counts[t]+')')+'"><span class="hring"><img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+coverFor(t)+'"></span><span class="hlab">'+esc(t==='All'?'All work':(short[t]||t))+'</span></button>').join('');
  $('hl').querySelectorAll('.hli').forEach(b=>b.onclick=()=>{cur=b.dataset.t;tab('posts');render();});
}
function drawYears(){
  $('years').innerHTML=[['All','All years']].concat(years.map(y=>[y,y])).map(([y,l])=>'<button class="yr'+(y===yr?' on':'')+'" data-y="'+y+'">'+l+'</button>').join('');
  $('years').querySelectorAll('.yr').forEach(b=>b.onclick=()=>{yr=b.dataset.y;tab('posts');render();});
}
function render(){
  drawHL();drawYears();
  const list=WORK.filter(c=>(cur==='All'||c.t.includes(cur))&&(yr==='All'||c.y.includes(yr)));
  $('count').textContent=list.length+' project'+(list.length===1?'':'s')+(cur==='All'?'':' · '+cur)+(yr==='All'?'':' · '+yr);
  const grid=$('grid');grid.innerHTML='';
  list.forEach(c=>{
    const b=document.createElement('button');b.className='post';
    const vid=c.g.every(g=>g.items.every(i=>i[3]==='v'));
    const icon=vid?'i-reel':(c.k>1?'i-multi':'');
    b.innerHTML='<img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(c.n)+'" src="'+src(c.c,600)+'">'+(icon?'<svg class="ic"><use href="#'+icon+'"/></svg>':'')+'<span class="ov"><b>'+esc(c.n)+'</b><small>'+c.k+' piece'+(c.k===1?'':'s')+' · '+mon(c.dt)+'</small></span>';
    b.onclick=()=>open(c);grid.appendChild(b);
  });
}

// tabs
function tab(name){
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===name));
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+name));
}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>tab(b.dataset.tab));

// post view
const dlg=$('proj'),body=$('pbody');
function open(c){
  view=[];
  let h='<div class="phead"><span class="mini">MA</span><div><b>'+esc(c.n)+'</b><small>'+mon(c.dt)+' · '+c.k+' piece'+(c.k===1?'':'s')+'</small></div></div><div class="tags">'+c.t.map(t=>'<span>#'+esc(t.replace(/\s*&\s*/g,'').replace(/\s+/g,''))+'</span>').join('')+'</div>';
  c.g.forEach(g=>{
    h+='<div class="sec"><h3>'+esc(g.label)+' <em>'+esc(g.tag)+'</em> <small>'+mon(g.dt)+'</small></h3><div class="pg">';
    g.items.forEach(it=>{
      const kind=it[3];
      if(it[4]){
        const [m,co,d,ch]=it[4];
        h+='<div class="case"><img class="zoom" data-n="'+(view.push(it)-1)+'" loading="lazy" referrerpolicy="no-referrer" alt="'+esc(it[2])+'" src="'+src(it,1000)+'"><div><h4>'+esc(it[2])+'</h4><dl><dt>The message</dt><dd>'+esc(m)+'</dd><dt>The concept</dt><dd>'+esc(co)+'</dd><dt>My decision</dt><dd>'+esc(d)+'</dd><dt>The visual challenge</dt><dd>'+esc(ch)+'</dd></dl></div></div>';
      }else if(kind==='v'){
        h+='<div class="v" data-id="'+it[1]+'"><img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+th(it[1],600)+'"><span class="cap">'+esc(it[2])+'</span></div>';
      }else{
        h+='<button class="ph zoom" data-n="'+(view.push(it)-1)+'"><img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(it[2])+'" src="'+src(it,600)+'">'+(cap(it[2])?'<span class="cap">'+esc(it[2])+'</span>':'')+'</button>';
      }
    });
    h+='</div></div>';
  });
  body.innerHTML=h;
  body.querySelectorAll('.v').forEach(v=>v.addEventListener('click',()=>{v.classList.add('play');v.innerHTML='<iframe allow="autoplay" allowfullscreen src="https://drive.google.com/file/d/'+v.dataset.id+'/preview"></iframe>';}));
  body.querySelectorAll('.zoom').forEach(z=>z.addEventListener('click',()=>show(+z.dataset.n)));
  body.querySelectorAll('img').forEach(im=>im.addEventListener('error',()=>{const t=im.closest('.ph,.v,.case');if(t)t.remove();}));
  dlg.showModal();dlg.scrollTop=0;
}
// in-site viewer
let view=[],vi=0;
const lb=$('lb'),lbm=$('lbm'),lbc=$('lbc');
function big(it){return it[0]==='d'?th(it[1],2000):src(it);}
function show(n){
  if(!view.length)return;vi=(n+view.length)%view.length;const it=view[vi];
  lbm.innerHTML=it[3]==='p'?'<iframe allowfullscreen src="https://drive.google.com/file/d/'+it[1]+'/preview"></iframe>':'<img referrerpolicy="no-referrer" alt="'+esc(it[2])+'" src="'+big(it)+'">';
  lbc.textContent=(cap(it[2])?it[2]+' · ':'')+(vi+1)+' / '+view.length;
  lb.classList.toggle('one',view.length<2);
  if(!lb.open)lb.showModal();
}
$('lbx').onclick=()=>lb.close();$('lbp').onclick=()=>show(vi-1);$('lbn').onclick=()=>show(vi+1);
lb.addEventListener('click',e=>{if(e.target===lb||e.target===lbm)lb.close();});
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(vi-1);if(e.key==='ArrowRight')show(vi+1);});
$('px').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});

// logo walls
function logos(id,list){const el=$(id);if(!el||!list)return;el.innerHTML=list.map(([n,i])=>'<div class="lg" title="'+esc(n)+'"><img loading="lazy" alt="'+esc(n)+'" src="logos/'+i+'.svg"><span>'+esc(n)+'</span></div>').join('');}
if(typeof CLIENTS!=='undefined'){logos('lclients',CLIENTS);logos('lbrands',BRANDS);}
render();
})();
