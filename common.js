// Shared helpers for the site and the admin page.
window.PF=(function(){
const BEH='https://mir-s3-cdn-cf.behance.net/project_modules/';
const th=(id,w)=>'https://drive.google.com/thumbnail?id='+id+'&sz=w'+w;
// item.s is "d:<drive id>", "b:<behance path>" or "u:<path in this repo>"
function parts(s){const i=s.indexOf(':');return [s.slice(0,i),s.slice(i+1)];}
function src(it,w){const [k,v]=parts(it.s);return k==='d'?th(v,w||1000):k==='b'?BEH+v:v;}
function big(it){const [k,v]=parts(it.s);return k==='d'?th(v,2000):src(it);}
function preview(it){const [k,v]=parts(it.s);return k==='d'?'https://drive.google.com/file/d/'+v+'/preview':src(it);}
function driveId(t){t=(t||'').trim();const m=t.match(/\/d\/([\w-]{20,})/)||t.match(/[?&]id=([\w-]{20,})/)||t.match(/^([\w-]{25,})$/);return m?m[1]:null;}
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const mon=d=>d?MN[+d.slice(5,7)-1]+' '+d.slice(0,4):'';
const TYPES=['Key visuals','Branding','Social media','Print & events','Motion','Editorial'];
const sortPosts=a=>a.sort((x,y)=>(y.date||'').localeCompare(x.date||'')||(x.title||'').localeCompare(y.title||''));
function secToText(S){return (S||[]).map(s=>'## '+s.t+'\n\n'+s.items.map(i=>i.h+(i.d?' | '+i.d:'')+'\n'+(i.s||'')+(i.b&&i.b.length?'\n'+i.b.map(b=>'- '+b).join('\n'):'')).join('\n\n')).join('\n\n');}
function textToSec(t){const out=[];let cur=null;
  (t||'').split(/\n\s*\n/).forEach(blk=>{blk=blk.trim();if(!blk)return;
    const m=blk.match(/^##\s*(.+)\n?([\s\S]*)$/);
    if(m){cur={t:m[1].trim(),items:[]};out.push(cur);blk=m[2].trim();if(!blk)return;}
    if(!cur){cur={t:'Section',items:[]};out.push(cur);}
    const L=blk.split('\n');const [h,...d]=L[0].split(' | ');const it={h:h.trim(),s:'',d:d.join(' | ').trim(),b:[]};
    L.slice(1).forEach(l=>{l=l.trim();if(l.startsWith('- '))it.b.push(l.slice(2));else if(l&&!it.s)it.s=l;else if(l)it.b.push(l);});
    cur.items.push(it);});
  return out;}
return {secToText,textToSec,BEH,th,parts,src,big,preview,driveId,esc,mon,TYPES,sortPosts};
})();
