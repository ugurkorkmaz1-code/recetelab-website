const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const year=$('#year');if(year)year.textContent=new Date().getFullYear();
const header=$('.header');let scrollTick=false;addEventListener('scroll',()=>{if(scrollTick)return;scrollTick=true;requestAnimationFrame(()=>{header?.classList.toggle('scrolled',scrollY>20);scrollTick=false})},{passive:true});
$('.lang>button')?.addEventListener('click',e=>{e.stopPropagation();$('.lang').classList.toggle('open')});document.addEventListener('click',()=>$('.lang')?.classList.remove('open'));
$('.menu-toggle')?.addEventListener('click',()=>$('.nav-links').classList.toggle('open'));$$('.nav-links a').forEach(a=>a.addEventListener('click',()=>$('.nav-links').classList.remove('open')));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.12});$$('.reveal').forEach(x=>io.observe(x));

const sliders=$$('#optimizer input[type=range]');function optimize(){const p=+$('#perf').value,c=+$('#cost').value,w=+$('#work').value;sliders.forEach(s=>s.nextElementSibling.value=s.value);const score=Math.round(p*.46+w*.34+(100-c)*.2);$('#scoreValue').textContent=score;$('.score-ring').style.setProperty('--score',score);$('#qualityBar').style.width=`${Math.max(20,(p+w)/2)}%`;$('#savingBar').style.width=`${Math.max(10,100-c)}%`}sliders.forEach(s=>s.addEventListener('input',optimize));if(sliders.length)optimize();
const regions=window.RECETELAB?.regions||{};const mapPoints=$$('.region-point');const selectRegion=b=>{const k=b.dataset.region,v=regions[k];if(!v)return;mapPoints.forEach(x=>{const active=x===b;x.classList.toggle('active',active);x.setAttribute('aria-pressed',active?'true':'false')});$('#regionCode').textContent=k;$('#regionName').textContent=v[0];$('#regionText').textContent=v[1];const list=$('#regionFeatures');if(list){list.innerHTML='';(v[2]||[]).forEach(item=>{const li=document.createElement('li');li.textContent=item;list.appendChild(li)})}};mapPoints.forEach(b=>{b.setAttribute('aria-pressed',b.classList.contains('active')?'true':'false');b.addEventListener('click',()=>selectRegion(b));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectRegion(b)}})});

const assessmentCopy = {
  adh: 'Сначала проверьте тип и дозировку полимера, отношение воды к сухой смеси, гранулометрию заполнителя и условия твердения.',
  open: 'Начните с проверки водоудержания, эфира целлюлозы и сроков схватывания. Проверьте образование поверхностной плёнки при повышенной температуре.',
  crack: 'Проверьте соотношение вяжущего и заполнителя, усадку, деформативность, водопотребность и плёнкообразование.',
  cost: 'Оцените вклад дорогих добавок в свойства смеси, проверьте местные аналоги и сравните рабочие дозировки.',
  other: 'Сопоставьте требования стандарта, действующую рецептуру, производственные условия и описание проблемы на объекте.'
};

$('#assessmentForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.currentTarget;
  const fields = new FormData(form);
  const problem = fields.get('problem');
  const problemCode = form.elements.namedItem('problem').selectedOptions[0]?.dataset.assessment;
  const text = assessmentCopy[problemCode] || assessmentCopy.other;
  const headline = `${fields.get('product')} — ${fields.get('goal')}`;
  $('#assessmentHeadline').textContent = headline;
  $('#assessmentText').textContent = text;
  $('#assessmentResult').hidden = false;
  $('#assessmentShare').href = `https://wa.me/905537718776?text=${encodeURIComponent([headline, problem, text].join('\n'))}`;
  $('#assessmentResult').scrollIntoView({behavior: 'smooth', block: 'nearest'});
});

const contactFields = {
  name: 'Имя',
  company: 'Компания',
  phone: 'Телефон',
  email: 'Электронная почта',
  service: 'Услуга или продукт',
  message: 'Описание проекта'
};

$('#contactForm')?.addEventListener('submit', function (event) {
  event.preventDefault();
  if (!this.reportValidity()) return;
  const fields = new FormData(this);
  const rows = Object.entries(contactFields).map(([name, label]) => `${label}: ${fields.get(name) || '-'}`);
  const message = ['Запрос на консультацию ReceteLab (ru)', ...rows].join('\n');
  location.href = `https://wa.me/905537718776?text=${encodeURIComponent(message)}`;
});

// Use the site's existing visit and unique-visitor totals across languages.
(async () => {
  const visitKey = 'recetelab_visit_counted';
  const visitorKey = 'recetelab_visitor_id';

  try {
    if (sessionStorage.getItem(visitKey)) return;

    let visitorId = localStorage.getItem(visitorKey);
    if (!visitorId) {
      visitorId = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(visitorKey, visitorId);
    }

    const response = await fetch('/api/visit', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({visitorId, path: location.pathname, event: 'visit', webdriver: navigator.webdriver === true}),
      referrerPolicy: 'no-referrer',
      keepalive: true
    });
    if (response.ok) sessionStorage.setItem(visitKey, '1');
  } catch {
    // Counting is optional when storage or the network is unavailable.
  }
})();
