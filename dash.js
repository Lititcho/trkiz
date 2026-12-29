/* لوحة التحكم — تعتمد على متغيرات script.js */
window.pageDash=async function(){
  const el=$('#pg-dash');
  if(user&&sb&&!P){try{await loadProgress()}catch(e){}}
  let hero={},lg=null;try{hero=await heroData()}catch(e){}
  if(user&&sb){try{lg=await rpc('join_league')}catch(e){}}
  if(S.nav!=='dash')return;
  const hid=HEROES[hero.hero]?hero.hero:'neo',skin=hero.skin||0;
  const map=(P&&P.map)||{},rows=(P&&P.rows)||[],total=(P&&P.total)||0;
  const h=s=>(s/3600).toFixed(1)+' سا',day=i=>shift(dayKey(),-i);
  const sum=(a,b)=>{let t=0;for(let i=a;i<b;i++)t+=map[day(i)]||0;return t};
  const today=map[dayKey()]||0,week=sum(0,7),last=sum(7,14),month=Object.keys(map).filter(k=>k.startsWith(dayKey().slice(0,7))).reduce((a,k)=>a+map[k],0);
  const goal=+localStorage.getItem('trkiz.goal')||180,pc=Math.min(100,Math.round(today/60/goal*100));
  const xp=Math.floor(total/60),lvl=Math.floor(Math.sqrt(xp/25))+1,lo=(lvl-1)**2*25,hi=lvl**2*25;
  const name=(prof&&(prof.display_name||prof.username))||'';
  const bars=(list,unit)=>{const mx=Math.max(1,...list.map(d=>d[1]));return `<div class="dbars">${list.map(([l,v],i)=>`<div><small>${v?(v/3600).toFixed(1):''}</small><i style="height:${Math.round(v/mx*130)+3}px"${i===list.length-1?' class="now"':''}></i><span>${l}</span></div>`).join('')}</div>`};
  const wd=[6,5,4,3,2,1,0].map(i=>[new Date(day(i)+'T12:00').toLocaleDateString('ar',{weekday:'short'}),map[day(i)]||0]);
  const now=new Date(),months=[5,4,3,2,1,0].map(i=>{const d=new Date(now.getFullYear(),now.getMonth()-i,1),p=dayKey(d).slice(0,7);return [d.toLocaleDateString('ar',{month:'short'}),Object.keys(map).filter(k=>k.startsWith(p)).reduce((a,k)=>a+map[k],0)]});
  const by={};rows.forEach(r=>{if(r.subject&&r.day>=day(6))by[r.subject]=(by[r.subject]||0)+r.seconds});
  const stat=(t,v)=>`<div class="card"><div class="mut">${t}</div><b class="dnum">${v}</b></div>`;
  el.innerHTML=`<div class="dhero"><div><div class="mut">${now.toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long'})}</div><h1>${now.getHours()<12?'صباح الخير':'مساء الخير'} <span data-notr>${esc(name)}</span></h1><p>خطوات صغيرة ومركّزة تصنع الفرق.</p>
    <div class="dlvl"><div class="row"><b>⭐ المستوى ${lvl}</b><span class="sp"></span><span>${xp} / ${hi} XP</span></div><div class="bar"><i style="width:${Math.round((xp-lo)/(hi-lo)*100)}%"></i></div></div></div><div class="dchar"><div id="dh1"></div><b>${HEROES[hid].n} · يشجعك</b></div></div>
  ${user?'':'<div class="card mut">سجّل الدخول لتظهر إحصائياتك.</div>'}
  <div class="card row"><div class="dring" style="--p:${pc}"><b>${pc}%</b></div><div><h3>تقدّم اليوم</h3><b class="dnum">${Math.floor(today/3600)}سا ${Math.floor(today%3600/60)}د</b><div class="mut">🔥 ${(P&&P.streak)||0} يوم · الهدف <select id="dgoal">${[60,120,180,240,360].map(m=>`<option value="${m}"${m===goal?' selected':''}>${m/60} سا</option>`).join('')}</select></div></div></div>
  <div class="card"><div class="row"><h3>مؤقت التركيز</h3><span class="sp"></span><select id="dsub" data-notr>${S.subs.map(s=>`<option value="${esc(s.id)}"${s.id===S.active?' selected':''}>${esc(s.name)}</option>`).join('')}</select></div>
    <div class="dtimer"><b id="dtime">25:00</b></div><div class="row dpre">${[15,25,45,60].map(m=>`<button class="chip${m===25?' on':''}" data-dm="${m}">${m} د</button>`).join('')}</div><button class="btn wide" id="dstart"${S.subs.length?'':' disabled'}>▶ ابدأ</button></div>
  <div class="card"><div class="row"><h3>نشاط آخر 7 أيام</h3><span class="sp"></span><b>${h(week)}</b></div>${bars(wd)}</div>
  <div class="card"><h3>موادي</h3><div class="dgrid">${S.subs.map(s=>`<div class="adu"><div class="row"><b data-notr>${esc(s.name)}</b><span class="sp"></span><button class="btn s" data-ds="${esc(s.id)}">▶</button></div><div class="mut">هذا الأسبوع: ${h(by[s.name]||0)}</div></div>`).join('')||'<div class="mut">لا توجد مواد بعد.</div>'}</div></div>
  <div class="dgrid">${stat('إجمالي التركيز',h(total))}${stat('هذا الشهر',h(month))}${stat('المعدل اليومي',h(week/7))}${stat('مقارنة بالأسبوع الماضي',(week>=last?'+':'−')+h(Math.abs(week-last)))}</div>
  ${lg&&lg.members?`<div class="card"><h3>🏆 دوري تركيز</h3>${lg.members.map((m,i)=>[m,i]).filter(([m,i])=>i<3||m.me).map(([m,i])=>`<div class="row adu"><b>${i+1}</b>${avHtml(m)}<span>${nameHtml(m)}</span><span class="sp"></span>${m.minutes!=null?`<span>${m.minutes} د</span>`:''}</div>`).join('')}<button class="btn g wide" id="dlg">افتح الدوري</button></div>`:''}
  <div class="card drow"><div id="dh2"></div><div><div class="mut">رفيقك</div><h2>${HEROES[hid].n}</h2><p>المستوى ${lvl} · ${xp} XP</p><button class="btn" id="dhs">غيّر الشخصية</button></div></div>
  <div class="card"><h3>آخر 6 أشهر</h3>${bars(months)}</div>`;
  hero3d($('#dh1'),hid,skin);hero3d($('#dh2'),hid,skin);
  let mins=25;$$('[data-dm]',el).forEach(b=>b.onclick=()=>{mins=+b.dataset.dm;$$('[data-dm]',el).forEach(x=>x.classList.toggle('on',x===b));$('#dtime').textContent=mins+':00'});
  $('#dstart').onclick=()=>{const s=S.subs.find(s=>String(s.id)===$('#dsub').value);if(!s)return;S.active=s.id;render();go('study');setTotal(mins);$('#tgo').click()};
  if($('#dlg'))$('#dlg').onclick=()=>go('league');$('#dhs').onclick=()=>go('heroes');
  $('#dgoal').onchange=e=>{localStorage.setItem('trkiz.goal',e.target.value);pageDash()};
  $$('[data-ds]',el).forEach(b=>b.onclick=()=>{S.active=S.subs.find(s=>String(s.id)===b.dataset.ds).id;render();go('study')});
};
renderNav();renderPage();
