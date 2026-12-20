const BEH="https://www.behance.net/gallery/";
const vg=document.getElementById('visualGrid');
let cur=0;
VISUALS.forEach((v,i)=>{
  const [f,t,c,msg]=v;
  const fig=document.createElement('figure');fig.className='shot';fig.tabIndex=0;
  fig.innerHTML=`<img loading="lazy" referrerpolicy="no-referrer" alt="${t} — ${c}" src="${CDN_MOD+f}"><figcaption><b>${t}</b><span>${c}</span></figcaption>`;
  const open=()=>openCase(i);
  fig.onclick=open;fig.onkeydown=e=>{if(e.key==='Enter')open()};
  vg.appendChild(fig);
});
const bg=document.getElementById('brandGrid');
PROJECTS.forEach(([n,k,f,p])=>{
  const a=document.createElement('a');a.className='card';a.href=BEH+p;a.target='_blank';a.rel='noopener';
  a.innerHTML=`<img loading="lazy" referrerpolicy="no-referrer" alt="${n} ${k}" src="${CDN_PRJ+f}"><div class="body"><h3>${n}</h3><span>${k}</span></div>`;
  bg.appendChild(a);
});
const lb=document.getElementById('lightbox');
function openCase(i){
  cur=(i+VISUALS.length)%VISUALS.length;
  const [f,t,c,msg,con,dec,ch]=VISUALS[cur];
  const img=lb.querySelector('img');img.src=CDN_MOD+f;img.alt=`${t} — ${c}`;
  lb.querySelector('.client').textContent=c;
  lb.querySelector('.ctitle').textContent=t;
  cMsg.textContent=msg;cCon.textContent=con;cDec.textContent=dec;cCh.textContent=ch;
  lb.hidden=false;lb.scrollTop=0;
}
lb.onclick=e=>{if(e.target===lb)lb.hidden=true};
lbClose.onclick=()=>lb.hidden=true;
lbPrev.onclick=e=>{e.stopPropagation();openCase(cur-1)};
lbNext.onclick=e=>{e.stopPropagation();openCase(cur+1)};
document.addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')lb.hidden=true;if(e.key==='ArrowRight')openCase(cur+1);if(e.key==='ArrowLeft')openCase(cur-1)});

const T={ar:{
nav_visuals:"الفيجوالز",nav_approach:"أسلوبي",nav_brands:"الهويات",nav_tools:"الإضافات",nav_about:"نبذة",nav_contact:"تواصل",
eyebrow:"سينيور فيجوالايزر · ثري دي وموشن · في طريقي للإدارة الإبداعية · مصر",
headline:"محمد عبد الغني. أحوّل البريفات المعقدة إلى صورة واحدة لا تُنسى.",
lead:"سينيور فيجوالايزر أصنع كي فيجوال وهويات بصرية لعلامات عالمية في الرعاية الصحية والعافية والسلع الاستهلاكية والتقنية، بمهارات إضافية في الثري دي والموشن. أدرس الإدارة الإبداعية. قائد تصميم في NTAM.",
cta_work:"شاهد الأعمال",cta_contact:"تواصل معي",
s1:"كي فيجوال في Master Visuals Vol. 1",s2:"علامة تجارية في هذا الإصدار",s3:"مشروع هوية بصرية",s4:"إضافتان مجانيتان لأدوبي، تقييم 5.0",
h_visuals:"Master Visuals Vol. 1",more_visuals:"المشروع كاملًا على بيهانس ←",
sub_visuals:"فيجوالز حملات لإطلاقات دوائية ومؤتمرات علمية وعافية وتقنية. افتح أي فيجوال لتقرأ الرسالة والفكرة وقراري والتحدي البصري.",
l_msg:"الرسالة",l_con:"الفكرة",l_dec:"قراري",l_ch:"التحدي البصري",
h_approach:"كيف أفكر في الكي فيجوال",p1:"رسالة واحدة",p1d:"أختصر البريف في جملة واحدة يستطيع المشاهد ترديدها.",p2:"استعارة واحدة",p2d:"أختار الصورة التي تجعل الجملة واضحة: سفينة أو جسر أو قمة أو درع.",p3:"إشارة للعلامة داخل المشهد",p3d:"ظل على شكل K أو شفق على شكل جسم مضاد أو جسر مبني من اسم المنتج.",p4:"حرفية تبني الثقة",p4d:"إضاءة وقياس وتفاصيل تجعل المشهد المستحيل يبدو حقيقيًا، والعلم يبدو موثوقًا.",
h_brands:"الهوية البصرية",more_brands:"كل المشاريع على بيهانس ←",
h_archive:"ما وراء الأعمال المختارة",sub_archive:"الأرشيف الأوسع يغطي خمسة مجالات. تصفّح المجلدات كاملة على درايف.",
a1:"الشعارات والهويات",a1d:"استشارات ومجوهرات وفعاليات وعقارات ودليل هوية.",
a2:"كي فيجوال وبوسترات",a2d:"فيجوالز حملات للرعاية الصحية والأدوية.",
a3:"السوشيال ميديا",a3d:"أجهزة منزلية ومستحضرات تجميل وليموزين وقانون وكمبيوتر وموبايل.",
a4:"فيديو وموشن",a4d:"أعمال موشن وفيديو.",
a5:"أنشطة وطباعة",a5d:"لوحات إعلانية وهوية فعاليات واستاندات وطباعة.",
a_all:"افتح مجلد الأعمال كاملًا ←",
h_tools:"أدوات أصنعها",sub_tools:"إضافات أدوبي مجانية تنشرها SPOOF لتخفف العمل المتكرر عن المصممين.",
t1:"أنشئ المستندات وابنِ المودبوردات ونفّذ سكربتات النصوص والتخطيط من لوحة واحدة بسيطة.",
t2:"حزمة أدوات ذكية لفوتوشوب تسرّع خطوات الإنتاج اليومية.",t_more:"عن SPOOF ←",
h_about:"نبذة",
about1:"أنا سينيور فيجوالايزر متخصص في الكي فيجوال والهوية البصرية، بمهارات إضافية في الثري دي والموشن. أعمل في الرعاية الصحية والعافية والسلع الاستهلاكية والتقنية بسياقات عربية وإنجليزية، وأدرس الإدارة الإبداعية لأقود الفكرة كما أقود الصورة.",
h_contact:"لنعمل معًا",c1:"متاح لمشاريع العمل الحر ونقاشات قيادة التصميم."}};
const en={};document.querySelectorAll('[data-i18n]').forEach(e=>en[e.dataset.i18n]=e.innerHTML);
let lang='en';try{lang=localStorage.getItem('lang')||'en'}catch(e){}
function apply(l){
  document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-i18n]').forEach(e=>{const k=e.dataset.i18n;e.innerHTML=(l==='ar'&&T.ar[k])?T.ar[k]:en[k]});
  document.getElementById('lang').textContent=l==='ar'?'English':'عربي';
  try{localStorage.setItem('lang',l)}catch(e){}
}
document.getElementById('lang').onclick=()=>{lang=lang==='en'?'ar':'en';apply(lang)};
document.getElementById('yr').textContent=new Date().getFullYear();
apply(lang);

(function(){
  const th=(id,w)=>'https://drive.google.com/thumbnail?id='+id+'&sz=w'+w;
  const fill=(el,items,link)=>{
    const box=document.getElementById(el); if(!box) return;
    items.forEach(([id,t,y])=>{
      const a=document.createElement('a');
      a.href='https://drive.google.com/file/d/'+id+'/view'; a.target='_blank'; a.rel='noopener';
      a.innerHTML='<img loading="lazy" referrerpolicy="no-referrer" alt="'+t.replace(/"/g,'')+'" src="'+th(id,700)+'"><span>'+t+(y?' · '+y:'')+'</span>';
      box.appendChild(a);
    });
  };
  fill('aKv',ARCHIVE.kv); fill('aEv',ARCHIVE.ev); fill('aSoc',ARCHIVE.soc);
  const vb=document.getElementById('aVid');
  if(vb) ARCHIVE.vid.forEach(([id,t,y])=>{
    const d=document.createElement('div'); d.className='vid'; d.tabIndex=0;
    d.innerHTML='<img loading="lazy" referrerpolicy="no-referrer" alt="'+t+'" src="'+th(id,700)+'"><span>'+t+(y?' · '+y:'')+'</span>';
    const play=()=>{d.classList.remove('vid');d.innerHTML='<iframe src="https://drive.google.com/file/d/'+id+'/preview" allow="autoplay" allowfullscreen></iframe>';};
    d.addEventListener('click',play); d.addEventListener('keydown',e=>{if(e.key==='Enter')play();});
    vb.appendChild(d);
  });
})();
