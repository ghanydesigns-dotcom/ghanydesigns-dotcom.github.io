// Shared helpers for the site and the admin page.
window.PF=(function(){
const BEH='https://mir-s3-cdn-cf.behance.net/project_modules/';
const COVERS='https://mir-s3-cdn-cf.behance.net/projects/';
const th=(id,w)=>'https://drive.google.com/thumbnail?id='+id+'&sz=w'+w;
// item.s is "d:<drive id>", "b:<behance path>", "c:<behance project cover path>" or "u:<path in this repo>"
function parts(s){const i=s.indexOf(':');return [s.slice(0,i),s.slice(i+1)];}
// Files in the repository are addressed from the site root, because the projects page lives in /projects/
const abs=u=>!u||/^(\/|[a-z]+:)/i.test(u)?u:'/'+u;
function src(it,w){const [k,v]=parts(it.s);return k==='d'?th(v,w||1000):k==='b'?BEH+v:k==='c'?COVERS+v:abs(v);}
// The image on a project's card: its Behance cover (post.cover) when it has one, otherwise its first item
const cover=p=>p.cover?{s:p.cover,k:'i'}:p.items[0];
function big(it){const [k,v]=parts(it.s);return k==='d'?th(v,2000):src(it);}
function preview(it){const [k,v]=parts(it.s);return k==='d'?'https://drive.google.com/file/d/'+v+'/preview':src(it);}
// direct video file (for <video>). Drive blocks direct playback from other sites, so Drive videos
// stream through the Drive API, which needs a browser API key (profile.json "driveKey"). Files must be link-shared.
const cfg={driveKey:''};
function stream(it){const [k,v]=parts(it.s);if(k!=='d')return abs(v);return cfg.driveKey?'https://www.googleapis.com/drive/v3/files/'+v+'?alt=media&key='+encodeURIComponent(cfg.driveKey):'';}
function driveId(t){t=(t||'').trim();const m=t.match(/\/d\/([\w-]{20,})/)||t.match(/[?&]id=([\w-]{20,})/)||t.match(/^([\w-]{25,})$/);return m?m[1]:null;}
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const mon=d=>d?MN[+d.slice(5,7)-1]+' '+d.slice(0,4):'';
// Project categories (story circles) and industries (filter row). "Motion" is an extra tag for video posts.
const TYPES=['Master Visuals & Posters','Logos & Branding','Company Profiles','Social Media','Printing'];
const INDUSTRIES=['Medical','Hospitality','Food and beverages','Travel','Beauty','Education','Jewellery','Gov','Real estate','Logistics','Law'];
const sortPosts=a=>a.sort((x,y)=>(y.date||'').localeCompare(x.date||'')||(x.title||'').localeCompare(y.title||''));
function secToText(S){return (S||[]).map(s=>{
  if(s.kind==='work')return '## '+s.t+' #work\n\n'+s.entries.map(e=>'@ '+[e.co,e.logo||'',e.t||''].join(' | ')+'\n\n'+e.roles.map(r=>'> '+[r.h,r.d||'',r.l||'',r.t||''].join(' | ')+(r.b&&r.b.length?'\n'+r.b.map(b=>'- '+b).join('\n'):'')).join('\n\n')).join('\n\n');
  return '## '+s.t+'\n\n'+s.items.map(i=>i.h+(i.d||i.logo?' | '+(i.d||''):'')+(i.logo?' | '+i.logo:'')+(i.s?'\n'+i.s:'')+(i.b&&i.b.length?'\n'+i.b.map(b=>'- '+b).join('\n'):'')).join('\n\n');}).join('\n\n');}
function textToSec(t){const out=[];let cur=null,ent=null;
  (t||'').split(/\n\s*\n/).forEach(blk=>{blk=blk.trim();if(!blk)return;
    const m=blk.match(/^##\s*(.+)\n?([\s\S]*)$/);
    if(m){let ti=m[1].trim(),work=/\s#work$/.test(ti);ti=ti.replace(/\s#work$/,'');cur=work?{t:ti,kind:'work',entries:[]}:{t:ti,items:[]};out.push(cur);ent=null;blk=m[2].trim();if(!blk)return;}
    if(!cur){cur={t:'Section',items:[]};out.push(cur);}
    if(cur.kind==='work'){
      const L=blk.split('\n');
      if(L[0].startsWith('@ ')){const [co,logo,ty]=L[0].slice(2).split('|').map(x=>x.trim());ent={co:(co||'').trim(),roles:[]};if(logo&&logo.trim())ent.logo=logo.trim();if(ty&&ty.trim())ent.t=ty.trim();cur.entries.push(ent);L.shift();if(!L.length)return;}
      if(!ent){ent={co:'',roles:[]};cur.entries.push(ent);}
      if(L[0].startsWith('> ')){const [h,d,l,ty]=L[0].slice(2).split('|').map(x=>x.trim());const r={h:(h||'').trim(),d:(d||'').trim(),b:[]};if(l&&l.trim())r.l=l.trim();if(ty&&ty.trim())r.t=ty.trim();L.slice(1).forEach(x=>{x=x.trim();if(x.startsWith('- '))r.b.push(x.slice(2));else if(x)r.b.push(x);});ent.roles.push(r);}
      return;}
    const L=blk.split('\n');const [h,d,lg]=L[0].split('|').map(x=>x.trim());const it={h:h||'',s:'',d:d||'',b:[]};if(lg)it.logo=lg;
    L.slice(1).forEach(l=>{l=l.trim();if(l.startsWith('- '))it.b.push(l.slice(2));else if(l&&!it.s)it.s=l;else if(l)it.b.push(l);});
    cur.items.push(it);});
  return out;}
return {cfg,abs,secToText,textToSec,BEH,th,parts,src,cover,big,preview,stream,driveId,esc,mon,TYPES,INDUSTRIES,sortPosts};
})();
