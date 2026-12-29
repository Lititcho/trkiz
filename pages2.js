/* الجدول الأسبوعي، الإعدادات، الدوري، الشخصيات، الشريط العلوي */
(()=>{
const D=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],PR=[['m','☀️ صباحاً'],['a','🌤️ بعد الظهر'],['n','🌙 ليلاً']];
const NEW={schedule:['📆 الجدول الأسبوعي','الجدول الأسبوعي','صمّم أسبوعاً يجعل الدراسة عادة.'],settings:['⚙ الإعدادات','الإعدادات','ملفك وتفضيلاتك وحسابك.']};
Object.entries(NEW).forEach(([n,m])=>{NAVS.push(n);const s=document.createElement('section');s.id='pg-'+n;s.hidden=true;s.setAttribute('data-notr','');$('#pg-study').before(s);
  const b=document.createElement('button');b.dataset.nav=n;b.textContent=m[0];b.setAttribute('data-notr','');b.onclick=()=>go(n);
  n==='schedule'?$('.nav [data-nav="subjects"]').after(b):$('.nav').append(b)});

async function schedule(el){
  const lk='trkiz.plan';let plan={},ok=true;
  if(sb&&user){const {data,error}=await sb.from('planner').select('data').eq('user_id',user.id).maybeSingle();ok=!error;plan=(data&&data.data)||{}}
  else try{plan=JSON.parse(localStorage.getItem(lk))||{}}catch(e){}
  if(!ok){el.innerHTML='<div class="card">تعذّر تحميل الجدول، تحقق من الاتصال.</div>';return}
  const save=async()=>{if(sb&&user){const {error}=await sb.from('planner').upsert({user_id:user.id,data:plan,updated_at:new Date().toISOString()});if(error)say('تعذّر الحفظ')}else localStorage.setItem(lk,JSON.stringify(plan))};
  const draw=()=>{const all=Object.values(plan).flatMap(d=>Object.values(d).flat()),done=all.filter(x=>x.done).length,pc=all.length?Math.round(done/all.length*100):0;
    el.innerHTML=`<div class="card"><div class="row"><h3>تقدّم الأسبوع</h3><span class="sp"></span><b>${done} / ${all.length} · ${pc}%</b></div><div class="bar"><i style="width:${pc}%"></i></div></div>
    <div class="card wsc"><div class="wgrid">${[0,1,2,3,4,5,6].map(d=>`<div class="wday${d===new Date().getDay()?' now':''}"><h4>${D[d]}</h4>${PR.map(([k,l])=>`<small>${l}</small>${((plan[d]||{})[k]||[]).map((x,j)=>`<div class="wit${x.done?' done':''}" data-d="${d}" data-k="${k}" data-j="${j}"><div class="row"><input type="checkbox"${x.done?' checked':''}><span class="sp"></span><button class="lnk" data-x>✕</button></div><input data-f="t" value="${esc(x.t||'')}" placeholder="08:00-09:00" maxlength="20"><input data-f="x" value="${esc(x.x||'')}" placeholder="المادة / المهمة" maxlength="80"></div>`).join('')}<button class="lnk" data-add="${d},${k}">+ أضف</button>`).join('')}</div>`).join('')}</div></div>`};
  el.onchange=e=>{const r=e.target.closest('.wit');if(!r)return;const x=plan[r.dataset.d][r.dataset.k][r.dataset.j];if(e.target.type==='checkbox'){x.done=e.target.checked;save();draw()}else{x[e.target.dataset.f]=e.target.value;save()}};
  el.onclick=e=>{const a=e.target.closest('[data-add]'),x=e.target.closest('[data-x]');
    if(a){const [d,k]=a.dataset.add.split(',');((plan[d]=plan[d]||{})[k]=plan[d][k]||[]).push({t:'',x:''})}else if(x){const r=x.closest('.wit');plan[r.dataset.d][r.dataset.k].splice(r.dataset.j,1)}else return;save();draw()};
  draw();
}
function settingsPage(el){
  const om=openModal;openModal=(h,bind)=>{el.innerHTML=`<div class="shead"><div class="sban"></div><div class="row">${avHtml(prof,'lg')}<h2>${esc(user?dname(prof):'زائر')}</h2></div></div><div class="card sform">${h}</div>`;if(bind)bind()};
  try{settings()}finally{openModal=om}
  const c=$('#sc',el);if(c)c.onclick=()=>go('dash');
}
const league0=pageLeague;
pageLeague=async function(){
  await league0();const el=$('#pg-league');if(S.nav!=='league'||!user)return;
  let r;try{r=await rpc('join_league')}catch(e){return}
  if(S.nav!=='league')return;const m=r.members||[],me=m.findIndex(x=>x.me),sec=Math.max(0,(new Date(r.week_end+'T23:59:59Z')-Date.now())/1000);
  $$('.ff-rank-card,.lgx',el).forEach(x=>x.remove());
  el.insertAdjacentHTML('afterbegin',`<div class="lgx" data-notr><div class="dhero"><div><h1>دوري واحد. الكل يشارك.</h1><p>ركّز، اجمع النقاط، واصعد في الترتيب.</p></div><div class="dlvl">ينتهي الدوري بعد<h2>${Math.floor(sec/86400)} يوم · ${Math.floor(sec%86400/3600)} سا</h2></div></div>
  <div class="podium">${[1,0,2].filter(i=>m[i]).map(i=>`<div class="card p${i+1}"><b>${['👑 1','2','3'][i]}</b><div>${avHtml(m[i],'lg')}</div><h3>${nameHtml(m[i])}</h3><span class="mut">${m[i].minutes||0} د</span></div>`).join('')}</div>
  <div class="dgrid">${me<0?'':`<div class="card"><div class="mut">ترتيبك</div><b class="dnum">#${me+1}</b><div>${m[me].minutes||0} د من ${m.length} متنافسين</div>${me?`<p>${(m[me-1].minutes||0)-(m[me].minutes||0)+1} د لتصل إلى #${me}</p>`:''}</div>`}<div class="card"><h3>مكافآت الأسبوع</h3><p>👑 الأول: 100 عملة</p><p>🏅 من 2 إلى 5: 40 عملة</p></div></div></div>`);
};
pageHeroes=async function(){
  const el=$('#pg-heroes'),d=await heroData(),av=Object.keys(HEROES).filter(k=>!(d.blocked||[]).includes(k));
  if(S.nav!=='heroes')return;
  if(!av.length){el.innerHTML='<div class="card mut">لا توجد شخصيات متاحة.</div>';if(prof&&prof.is_admin)heroAdmin(el);return}
  let cur=av.includes(d.hero)?d.hero:av[0],h=cur,s=d.hero===cur?d.skin||0:0;
  const draw=()=>{const ok=heroOpen(d,h,0)&&heroOpen(d,h,s);
    el.innerHTML=`<div class="card hbig"><div id="hv"></div><div><div class="mut">رفيقك</div><h1>${HEROES[h].n}</h1><div class="row">${SKINS.map((n,i)=>`<button class="chip${i===s?' on':''}" data-s="${i}">${heroOpen(d,h,i)?'':'🔒 '}${n}</button>`).join('')}</div><p class="mut">${ok?'':heroNeed(d,h,heroOpen(d,h,0)?s:0)}</p><button class="btn" id="hok"${ok?'':' disabled'}>✓ اختيار</button></div></div>
    <h2>مجموعة الرفقاء</h2><div class="hcol">${av.map(k=>`<div class="card${k===h?' sel':''}"><div id="hc-${k}" class="hth"></div><h3>${HEROES[k].n}</h3><button class="btn wide" data-h="${k}">${k===cur?'✓ مختار':heroOpen(d,k,0)?'عرض':'🔒 عرض'}</button></div>`).join('')}</div>`;
    hero3d($('#hv'),h,s);av.forEach(k=>hero3d($('#hc-'+k),k,0));
    $$('[data-s]',el).forEach(b=>b.onclick=()=>{s=+b.dataset.s;draw()});
    $$('[data-h]',el).forEach(b=>b.onclick=()=>{h=b.dataset.h;s=0;draw();scrollTo(0,0)});
    $('#hok').onclick=async()=>{try{if(sb&&user)await rpc('hero_save',{p_hero:h,p_skin:s});else localStorage.setItem('trkiz.hero',JSON.stringify({hero:h,skin:s}));cur=h;say('تم الحفظ');draw()}catch(e){say(errMsg(e))}};
    if(prof&&prof.is_admin)heroAdmin(el)};
  draw();
};
/* الشريط العلوي */
const names=()=>Object.fromEntries([...document.querySelectorAll('.nav [data-nav]')].filter(b=>!b.hidden).map(b=>[b.textContent.replace(/^[^\u0621-\u064A]+/,''),b.dataset.nav]));
const bar=document.createElement('div');bar.className='tbar';bar.setAttribute('data-notr','');
bar.innerHTML='<b id="crumb"></b><input id="tsearch" list="tlist" placeholder="🔍 بحث"><datalist id="tlist"></datalist><button class="btn s" id="tfocus">▶ ابدأ التركيز</button><button class="icon" id="tmode" aria-label="المظهر">🌙</button><button class="icon" id="tbell" aria-label="الإشعارات">🔔</button>';
$('.tools').before(bar);
$('#tsearch').onfocus=()=>$('#tlist').innerHTML=Object.keys(names()).concat(S.subs.map(s=>s.name)).map(n=>`<option value="${esc(n)}">`).join('');
$('#tsearch').onchange=e=>{const v=e.target.value,n=names()[v],sub=S.subs.find(s=>s.name===v);if(n)go(n);else if(sub){S.active=sub.id;render();go('study')}e.target.value=''};
$('#tfocus').onclick=()=>go('study');
$('#tmode').onclick=()=>{const r=document.documentElement,c=r.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'),t=c==='dark'?'light':'dark';r.dataset.theme=t;try{localStorage.setItem('trkiz.basetheme',t)}catch(e){}};
$('#tbell').onclick=()=>{const a=$('#ann'),today=(P&&P.map[dayKey()])||0;openModal(`<b>🔔 الإشعارات</b>${a&&!a.hidden?`<p>${esc(a.textContent)}</p>`:''}<p>ركّزت اليوم ${Math.floor(today/60)} دقيقة.</p>`)};
const base=renderPage;
renderPage=function(){base();$('#crumb').textContent='تركيز › '+(Object.keys(names()).find(k=>names()[k]===S.nav)||'');
  const m=NEW[S.nav];if(!m)return;const h=$('#phead');h.hidden=false;h.innerHTML=`<h1>${m[1]}</h1><p class="mut">${m[2]}</p>`;
  (S.nav==='schedule'?schedule:settingsPage)($('#pg-'+S.nav))};
document.addEventListener('click',e=>{if(e.target.closest('#gear,#ma')){e.stopImmediatePropagation();go('settings')}},true);
renderNav();renderPage();
})();
