const BEH="https://www.behance.net/gallery/";
const vg=document.getElementById('visualGrid');
VISUALS.forEach(([f,t,c],i)=>{
  const fig=document.createElement('figure');fig.className='shot';fig.tabIndex=0;
  fig.innerHTML=`<img loading="lazy" referrerpolicy="no-referrer" alt="${t} — ${c}" src="${CDN_MOD+f}"><figcaption><b>${t}</b><span>${c}</span></figcaption>`;
  const open=()=>openLB(CDN_MOD+f,`${t} · ${c}`);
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
function openLB(src,cap){lb.querySelector('img').src=src;lb.querySelector('p').textContent=cap;lb.hidden=false}
lb.onclick=e=>{if(e.target!==lb.querySelector('img'))lb.hidden=true};
document.addEventListener('keydown',e=>{if(e.key==='Escape')lb.hidden=true});

const T={ar:{
nav_visuals:"الفيجوالز",nav_brands:"الهويات",nav_tools:"الإضافات",nav_about:"نبذة",nav_contact:"تواصل",
eyebrow:"آرت دايركتور · هوية بصرية وكي فيجوال · مصر",
headline:"محمد عبد الغني. أحوّل البريفات المعقدة إلى صورة واحدة لا تُنسى.",
lead:"كي فيجوال وهويات بصرية لعلامات عالمية في الرعاية الصحية والعافية والسلع الاستهلاكية والتقنية. قائد تصميم في NTAM ومتاح للعمل الحر باسم ghanydesigns.",
cta_work:"شاهد الأعمال",cta_contact:"تواصل معي",
s1:"كي فيجوال في Master Visuals Vol. 1",s2:"علامة تجارية في هذا الإصدار",s3:"مشروع هوية بصرية",s4:"إضافتان مجانيتان لأدوبي، تقييم 5.0",
h_visuals:"Master Visuals Vol. 1",more_visuals:"المشروع كاملًا على بيهانس ←",
sub_visuals:"فيجوالز حملات لإطلاقات دوائية ومؤتمرات علمية وعافية وتقنية. كل واحد يحوّل رسالة تجارية إلى قصة واحدة. اضغط على أي صورة لتكبيرها.",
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
about1:"أنا آرت دايركتور متخصص في الهوية البصرية والكي فيجوال. أعمل في الرعاية الصحية والعافية والسلع الاستهلاكية والتقنية، بسياقات عربية وإنجليزية.",
about2:"في NTAM أعمل مباشرة مع الرئيس التنفيذي على تنظيم عمليات التصميم: سير العمل والجودة ودمج أدوات الذكاء الاصطناعي والتأهيل وتطوير الفريق. كما أبني الأدوات التي يستخدمها فريقي ومصممون آخرون.",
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
