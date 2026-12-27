/* Planner, monthly stats, sound volume, guided tour */
(()=>{
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const need=()=>{if(sb&&user)return true;say('سجّل دخولك أولاً');authModal();return false};
const DAYS=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],PER={m:'☀️ صباحاً',a:'🌤️ بعد الظهر',n:'🌙 ليلاً'};

/* weekly planner */
let plan={},timer=null,dirty=false,owner=null;
async function save(){if(!dirty||!user||user.id!==owner)return;dirty=false;const st=$('#pl-st');
  const {error}=await sb.from('planner').upsert({user_id:owner,data:plan,updated_at:new Date().toISOString()});
  if(error)dirty=true;if(st)st.textContent=error?'تعذّر الحفظ، تحقق من الاتصال':'تم الحفظ ✓'}
const touch=()=>{dirty=true;$('#pl-st').textContent='…';clearTimeout(timer);timer=setTimeout(save,800)};
async function planner(){if(!need())return;
  if(dirty&&owner===user.id)await save();
  if(!(dirty&&owner===user.id)){const {data,error}=await sb.from('planner').select('data').eq('user_id',user.id).maybeSingle();
    if(error){say('تعذّر تحميل المخطط');return}plan=data?data.data:{};owner=user.id;dirty=false}
  openModal('<b>📅 المخطط الأسبوعي</b><div class="mut" id="pl-st"></div><div id="pl" class="fx-scroll"></div><button class="btn wide" id="fx-x">إغلاق</button>',()=>{draw(new Date().getDay());$('#fx-x').onclick=()=>{save();closeModal()}})}
function draw(open){const box=$('#pl');
  box.innerHTML=DAYS.map((d,i)=>`<details data-d="${i}" ${i===open?'open':''}><summary>${d}</summary>${Object.entries(PER).map(([k,l])=>`<div class="fx-per"><b>${l}</b>${((plan[i]||{})[k]||[]).map((r,j)=>`<div class="fx-row" data-k="${k}" data-j="${j}"><input data-f="t" value="${esc(r.t)}" placeholder="08:00-09:00" maxlength="20" dir="ltr"><input data-f="x" value="${esc(r.x)}" placeholder="المادة / المهمة" maxlength="200"><button class="btn g s" data-del>✕</button></div>`).join('')}<button class="btn g s" data-add="${k}">+ فترة</button></div>`).join('')}</details>`).join('');
  box.oninput=e=>{const r=e.target.closest('.fx-row');if(!r)return;const d=r.closest('details').dataset.d;plan[d][r.dataset.k][+r.dataset.j][e.target.dataset.f]=e.target.value;touch()};
  box.onclick=e=>{const b=e.target.closest('[data-add],[data-del]');if(!b)return;const d=b.closest('details').dataset.d;
    if(b.dataset.add){((plan[d]=plan[d]||{})[b.dataset.add]=plan[d][b.dataset.add]||[]).push({t:'',x:''})}
    else{const r=b.closest('.fx-row');plan[d][r.dataset.k].splice(+r.dataset.j,1)}
    touch();draw(+d)}}

/* monthly stats */
const hm2=s=>s?`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}`:'—';
function stats(){if(!need())return;
  const n=new Date(),cur=`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}`;
  openModal(`<b>📊 إحصائيات الشهر</b><input type="month" id="ms" value="${cur}" max="${cur}"><div id="mt" class="fx-scroll"></div><button class="btn wide" id="fx-x">إغلاق</button>`,()=>{
    let seq=0;const load=async()=>{const my=++seq,v=$('#ms').value,box=$('#mt');if(!v)return;box.textContent='جارٍ التحميل…';
      let rows;try{rows=await rpc('my_month',{p_month:v+'-01'})}catch(e){box.textContent=errMsg(e);return}
      if(my!==seq)return;if(!rows.length){box.textContent='لا توجد جلسات في هذا الشهر.';return}
      const tot={},days={};rows.forEach(r=>{tot[r.subject]=(tot[r.subject]||0)+ +r.secs});
      const top=Object.keys(tot).sort((a,b)=>tot[b]-tot[a]).slice(0,4),cols=Object.keys(tot).length>4?[...top,'أخرى']:top;
      let all=0;rows.forEach(r=>{const c=top.includes(r.subject)?r.subject:'أخرى',d=days[r.day]=days[r.day]||{};d[c]=(d[c]||0)+ +r.secs;d._=(d._||0)+ +r.secs;all+=+r.secs});
      const k=Object.keys(days).sort();
      box.innerHTML=`<p>المجموع <b>${hm2(all)}</b> · أيام الدراسة <b>${k.length}</b> · المعدل <b>${hm2(all/k.length)}</b> (ساعة:دقيقة)</p><table class="fx-t"><tr><th>اليوم</th>${cols.map(c=>`<th data-notr>${esc(c)}</th>`).join('')}<th>المجموع</th></tr>${k.map(d=>`<tr><td>${d.slice(5)}</td>${cols.map(c=>`<td>${hm2(days[d][c])}</td>`).join('')}<td><b>${hm2(days[d]._)}</b></td></tr>`).join('')}</table>`};
    $('#ms').onchange=load;$('#fx-x').onclick=closeModal;load()})}

/* volume */
let vol=Math.min(1,Math.max(0,+(ls('trkiz.vol')??1))),mute=ls('trkiz.mute')==='1',node=null;
window.ambOut=c=>{if(!node){node=c.createGain();node.gain.value=mute?0:vol;node.connect(c.destination)}return node};
const apply=()=>{if(node)node.gain.value=mute?0:vol;ls('trkiz.vol',vol);ls('trkiz.mute',mute?'1':'0')};
function sound(){openModal(`<b>🔊 صوت الخلفية</b><input type="range" id="vr" min="0" max="100" value="${vol*100}" aria-label="مستوى الصوت"><button class="btn g" id="vm"></button><button class="btn wide" id="fx-x">إغلاق</button>`,()=>{
  const t=()=>$('#vm').textContent=mute?'🔇 إلغاء الكتم':'🔈 كتم';t();
  $('#vr').oninput=e=>{vol=e.target.value/100;mute=false;apply();t()};$('#vm').onclick=()=>{mute=!mute;apply();t()};$('#fx-x').onclick=closeModal})}

/* guided tour */
const STEPS=[['⏱️ المذاكرة','أضف موادك وشغّل مؤقت التركيز. وقتك يُسجَّل تلقائياً.'],['📈 تقدّمي','تابع ساعاتك وسلسلتك ورتبتك وشاراتك.'],['🏆 الدوري','دوري أسبوعي واحد للجميع، والترتيب حسب دقائق التركيز.'],['📅 المخطط','من زر 🧰 وزّع أسبوعك: صباحاً، بعد الظهر وليلاً.'],['📊 الإحصائيات','من زر 🧰 شاهد وقت كل مادة يوماً بيوم.'],['💬 الملاحظات','أرسل اقتراحك من رابط «ملاحظات واقتراحات» أسفل الصفحة.']];
function tour(i=0){openModal(`<div class="mut">${i+1} / ${STEPS.length}</div><h3>${STEPS[i][0]}</h3><p>${STEPS[i][1]}</p><div class="row"><button class="btn" id="tn">${i<STEPS.length-1?'التالي':'فهمت'}</button>${i?'<button class="btn g" id="tp">السابق</button>':''}<button class="lnk" id="fx-x">تخطي</button></div>`,()=>{
  $('#tn').onclick=()=>i<STEPS.length-1?tour(i+1):closeModal();if(i)$('#tp').onclick=()=>tour(i-1);$('#fx-x').onclick=closeModal})}
setInterval(()=>{if(user&&user.created_at&&Date.now()-new Date(user.created_at)<864e5&&!ls('trkiz.tour.'+user.id)&&!$('#ov .modal')){ls('trkiz.tour.'+user.id,'1');tour()}},3000);

/* launcher */
const b=document.createElement('button');b.className='fx-fab';b.textContent='🧰';b.title='أدواتي';b.setAttribute('aria-label','أدواتي');
b.onclick=()=>openModal('<b>🧰 أدواتي</b><button class="btn wide" id="f1">📅 المخطط الأسبوعي</button><button class="btn wide" id="f2">📊 إحصائيات الشهر</button><button class="btn wide" id="f3">🔊 صوت الخلفية</button><button class="btn wide" id="f4">❓ How to Use Tarkiz</button><button class="btn wide" id="f5">🎁 صندوق ساعة التركيز</button><button class="btn g wide" id="fx-x">إغلاق</button>',()=>{$('#f1').onclick=planner;$('#f2').onclick=stats;$('#f3').onclick=sound;$('#f4').onclick=()=>tour();$('#f5').onclick=async()=>{if(!need())return;const b=$('#f5');b.disabled=true;try{const r=await rpc('claim_hourly_box');if(r.claimed){prof.coins+=r.coins;say('🎁 ربحت '+r.coins+' عملة')}else say('بقي '+Math.ceil(r.remaining_sec/60)+' دقيقة تركيز للصندوق التالي')}catch(e){say(errMsg(e))}b.disabled=false};$('#fx-x').onclick=closeModal});
document.body.appendChild(b);
addEventListener('pagehide',save);
document.addEventListener('click',async e=>{const b=e.target.closest('[data-rp]');if(!b||b.disabled)return;b.disabled=true;
  try{await rpc('chat_report',{p_id:+b.dataset.rp});say('تم إرسال البلاغ')}catch(x){b.disabled=false;say(errMsg(x))}},true);

/* live presence: updates without refresh */
const online=new Set(),gone={};let ch=null,me='';
function paintPres(){document.querySelectorAll('[data-pres]').forEach(e=>{const u=e.dataset.pres.toLowerCase(),k=e.dataset.k,t=gone[u]||e.dataset.t,old=t?seenDot(t):'';
  const on=online.has(u)||(!!t&&Date.now()-new Date(t)<12e4);
  const h=on?(k==='dot'?'<i class="on-dot" title="متصل الآن"></i>':k==='full'?'🟢 متصل الآن':''):(k!=='dot'&&old.startsWith('<small')?old:'');
  if(e._h!==h){e._h=h;e.innerHTML=h}})}
function presence(){const name=user&&prof&&prof.username?prof.username.toLowerCase():'';
  if(name===me||!sb)return;me=name;if(ch){sb.removeChannel(ch);ch=null}online.clear();if(!name)return;
  const c=ch=sb.channel('tarkiz-online',{config:{presence:{key:name}}});
  c.on('presence',{event:'sync'},()=>{const now=Object.keys(c.presenceState());online.forEach(u=>{if(!now.includes(u))gone[u]=new Date().toISOString()});online.clear();now.forEach(u=>{online.add(u);delete gone[u]});paintPres()})
   .subscribe(s=>{if(s==='SUBSCRIBED')c.track({at:Date.now()})})}
setInterval(()=>{presence();paintPres()},1000);
setInterval(()=>{if(!user||!sb||document.hidden)return;
  new Set([...document.querySelectorAll('[data-pres]')].map(e=>e.dataset.pres)).forEach(async u=>{try{const t=await rpc('seen_of',{p_username:u});if(t)document.querySelectorAll('[data-pres]').forEach(e=>{if(e.dataset.pres===u)e.dataset.t=t})}catch(e){}})},20000);

/* no header flash while the session loads */
const tools=document.querySelector('.tools');
if(sb&&tools){tools.classList.add('fx-wait');const show=()=>tools.classList.remove('fx-wait');sb.auth.getSession().then(()=>setTimeout(show,250),show);setTimeout(show,3000)}

/* badges and coins: award and celebrate */
function party(text){const d=document.createElement('div');d.className='fx-party';d.setAttribute('role','status');d.textContent=text;
  for(let i=0;i<18;i++){const p=document.createElement('i');p.style.cssText=`--x:${Math.random()*240-120}px;--y:${-30-Math.random()*110}px;background:hsl(${i*47},80%,65%)`;d.appendChild(p)}
  document.body.appendChild(d);setTimeout(()=>d.remove(),3200)}
let coins=null,who=null;
setInterval(()=>{if(!user||!prof||!P||document.hidden)return;
  if(who!==user.id){who=user.id;coins=null}
  if(coins!==null&&prof.coins>coins)party('+'+(prof.coins-coins)+' 💎');coins=prof.coins;
  const k='trkiz.badges.'+user.id,now=earned(),old=ls(k);
  if(old!==null){const had=old.split(','),fresh=allBadges().filter(b=>now.includes(b[0])&&!had.includes(b[0]));if(fresh.length)party('🏅 '+fresh.map(b=>b[1]+' '+b[2]).join(' · '))}
  ls(k,[...new Set([...(old||'').split(','),...now])].join(','));syncBadges()},5000);
})();
