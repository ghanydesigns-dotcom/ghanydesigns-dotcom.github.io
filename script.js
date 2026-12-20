(function(){
const BEH='https://mir-s3-cdn-cf.behance.net/project_modules/';
const th=(id,w)=>'https://drive.google.com/thumbnail?id='+id+'&sz=w'+w;
const src=(it,w)=>it[0]==='d'?th(it[1],w):BEH+it[1];
const TYPE=['Key visuals','Branding','Social media','Print & outdoor','Motion'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const all=new Set();WORK.forEach(c=>c.t.forEach(t=>all.add(t)));
const counts={};WORK.forEach(c=>c.t.forEach(t=>counts[t]=(counts[t]||0)+1));
const industries=[...all].filter(t=>!TYPE.includes(t)).sort((a,b)=>counts[b]-counts[a]||a.localeCompare(b));
const fbox=document.getElementById('filters'),grid=document.getElementById('grid'),cnt=document.getElementById('count');
let cur='All';
function chip(t,label){const b=document.createElement('button');b.className='chip'+(t===cur?' on':'');b.dataset.t=t;b.innerHTML=esc(label||t)+(t==='All'?'':'<small>'+counts[t]+'</small>');b.onclick=()=>{cur=t;render();};return b;}
function render(){
  fbox.innerHTML='';
  fbox.appendChild(chip('All','All work'));
  TYPE.filter(t=>counts[t]).forEach(t=>fbox.appendChild(chip(t)));
  const s=document.createElement('span');s.className='sep';fbox.appendChild(s);
  industries.forEach(t=>fbox.appendChild(chip(t)));
  const list=WORK.filter(c=>cur==='All'||c.t.includes(cur));
  cnt.textContent=list.length+' client'+(list.length===1?'':'s')+(cur==='All'?'':' · '+cur);
  grid.innerHTML='';
  list.forEach(c=>{
    const b=document.createElement('button');b.className='card';
    b.innerHTML='<div class="im"><img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(c.n)+'" src="'+src(c.c,600)+'"></div><div class="tx"><h3>'+esc(c.n)+'</h3><div class="n">'+c.k+' piece'+(c.k===1?'':'s')+' · '+mon(c.dt)+'</div><div class="tags">'+c.t.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div></div>';
    b.onclick=()=>open(c);grid.appendChild(b);
  });
}
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function mon(d){return MN[+d.slice(5,7)-1]+' '+d.slice(0,4);}
const dlg=document.getElementById('proj'),body=document.getElementById('pbody');
function open(c){
  let h='<h2>'+esc(c.n)+'</h2><div class="tags">'+c.t.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>';
  c.g.forEach(g=>{
    h+='<div class="sec"><h3>'+esc(g.label)+' <em>'+esc(g.tag)+'</em> <small>'+mon(g.dt)+'</small></h3><div class="pg">';
    g.items.forEach(it=>{
      const kind=it[3];
      if(it[4]){
        const [m,co,d,ch]=it[4];
        h+='<div class="case"><img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(it[2])+'" src="'+src(it,1000)+'"><div><h4>'+esc(it[2])+'</h4><dl><dt>The message</dt><dd>'+esc(m)+'</dd><dt>The concept</dt><dd>'+esc(co)+'</dd><dt>My decision</dt><dd>'+esc(d)+'</dd><dt>The visual challenge</dt><dd>'+esc(ch)+'</dd></dl></div></div>';
      }else if(kind==='v'){
        h+='<div class="v" data-id="'+it[1]+'"><img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+th(it[1],600)+'"><span class="cap">'+esc(it[2])+'</span></div>';
      }else{
        const link=it[0]==='d'?'https://drive.google.com/file/d/'+it[1]+'/view':src(it,1400);
        h+='<a href="'+link+'" target="_blank" rel="noopener"><img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(it[2])+'" src="'+src(it,600)+'">'+(it[2]?'<span class="cap">'+esc(it[2])+'</span>':'')+'</a>';
      }
    });
    h+='</div></div>';
  });
  body.innerHTML=h;
  body.querySelectorAll('.v').forEach(v=>v.addEventListener('click',()=>{v.classList.add('play');v.innerHTML='<iframe allow="autoplay" allowfullscreen src="https://drive.google.com/file/d/'+v.dataset.id+'/preview"></iframe>';}));
  dlg.showModal();dlg.scrollTop=0;
}
document.getElementById('px').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
render();
})();
