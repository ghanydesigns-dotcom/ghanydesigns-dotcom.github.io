const T={
ar:{
nav_work:"الأعمال",nav_about:"نبذة",nav_contact:"تواصل",
eyebrow:"قائد تصميم · تقني إبداعي · مصر",
headline:"أبني فرق تصميم تعمل كأنظمة، وأدوات تجعلها أسرع.",
lead:"في NTAM أعمل مباشرة مع الرئيس التنفيذي على تنظيم عمليات التصميم. وخارجها أدير ghanydesigns: هويات وحملات وإضافات أدوبي.",
cta_work:"شاهد الأعمال",cta_contact:"تواصل معي",
s1:"أنظمة في Design OS",s2:"إضافات أدوبي",s3:"علامات فرعية في إعادة هوية واحدة",s4:"لغتا عمل",
h_work:"أعمال مختارة",t_ops:"عمليات التصميم",t_plugin:"إضافة أدوبي",t_auto:"أتمتة",t_brand:"هوية بصرية",t_social:"محتوى",
w1:"منظومة من خمسة أنظمة لفريق التصميم في NTAM تشمل سير العمل والجودة ودمج أدوات الذكاء الاصطناعي والتأهيل. خارطة الإصدار 2.0 قيد التنفيذ.",
w2:"لوحة لإليستريتور منشورة على متجر أدوبي ويتم تحديثها بإصدارات منتظمة.",
w3:"إضافة فوتوشوب بصيغة ‎.ccx‎ لتسريع خطوات الإنتاج المتكررة.",
w4:"مسار عمل على n8n يحوّل طلبات التصميم الواردة من العملاء إلى مهام منظمة وقابلة للمتابعة.",
w5t:"إعادة هوية لجهة صحية",w5:"شعار جديد و7 علامات فرعية ودليل هوية ومطبوعات، مسلّمة كنظام واحد.",
w6t:"حملات التواصل الاجتماعي",w6:"محتوى مجدول على إنستغرام ولينكدإن مع كاروسيل وبطاقات أخبار بالعربية والإنجليزية.",
note:"دراسات الحالة مع العملاء متاحة عند الطلب.",
h_about:"نبذة",
about1:"أقود التصميم من جهة العمليات: كيف يدخل العمل إلى الفريق، وكيف تُراجع الجودة، وكيف يتأهل المصممون الجدد، وأين توفّر أدوات الذكاء الاصطناعي وقتًا حقيقيًا.",
about2:"أعيش في مصر وأعمل بسلاسة بين السياقين العربي والإنجليزي، وهذا يؤثر في الخطوط ونبرة ما أصنعه.",
h_contact:"لنعمل معًا",c1:"متاح لنقاشات قيادة التصميم ومشاريع الهوية والتعاون في الأدوات."}};
const en={};document.querySelectorAll('[data-i18n]').forEach(e=>en[e.dataset.i18n]=e.innerHTML);
let lang=localStorage.getItem('lang')||'en';
function apply(l){
  document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-i18n]').forEach(e=>{const k=e.dataset.i18n;e.innerHTML=(l==='ar'&&T.ar[k])?T.ar[k]:en[k]});
  document.getElementById('lang').textContent=l==='ar'?'English':'عربي';
  try{localStorage.setItem('lang',l)}catch(e){}
}
document.getElementById('lang').onclick=()=>{lang=lang==='en'?'ar':'en';apply(lang)};
document.getElementById('yr').textContent=new Date().getFullYear();
apply(lang);
