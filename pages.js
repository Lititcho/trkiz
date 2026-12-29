/* هيكل التصميم الجديد وصفحات: المواد، الإحصائيات، الإنجازات */
(()=>{
const META={dash:['🏠','لوحة التحكم'],study:['⏱','غرفة التركيز','ركّز على جلسة واحدة.'],subjects:['📚','موادي','كل ما تدرسه في مكان واحد.'],progress:['📅','تقدّمي','رتبتك وأسبوعك.'],stats:['📊','الإحصائيات','الأنماط وراء تقدّمك.'],league:['🏆','الدوري والترتيب','دوري أسبوعي واحد للجميع.'],awards:['🎖','الإنجازات','كل محطة تترك أثراً.'],friends:['👥','الأصدقاء','ادرسوا معاً.'],ai:['🤖','الذكاء الاصطناعي','مساعدك في الدراسة.'],heroes:['🦸','الشخصيات','اختر رفيقك.'],shop:['🛍','المتجر','اصرف عملاتك.'],admin:['🛡','الإدارة','المستخدمون مرتبون حسب الدراسة.']};
const nav=$('.nav'),btn=n=>{let b=nav.querySelector(`[data-nav="${n}"]`);if(!b){b=document.createElement('button');b.dataset.nav=n;if(n==='admin')b.hidden=true}b.textContent=META[n][0]+'  '+META[n][1];b.removeAttribute('data-notr');return b};
const label=t=>{const s=document.createElement('small');s.textContent=t;s.removeAttribute('data-notr');return s};
['subjects','stats','awards'].forEach(n=>{NAVS.push(n);const s=document.createElement('section');s.id='pg-'+n;s.hidden=true;s.removeAttribute('data-notr');$('#pg-study').before(s)});
const go1=document.createElement('button');go1.className='dgo';go1.textContent='▶ ابدأ التركيز';go1.removeAttribute('data-notr');go1.onclick=()=>go('study');
const parts=[go1,label('الدراسة'),...['dash','study','subjects'].map(btn),label('النمو'),...['progress','stats','league','awards'].map(btn),label('أنت'),...['friends','ai','heroes','shop','admin'].map(btn)];
nav.append(...parts);
$$('[data-nav]',nav).forEach(b=>b.onclick=()=>go(b.dataset.nav));
const head=()=>{const m=META[S.nav];let h=$('#phead');if(!h){h=document.createElement('div');h.id='phead';h.removeAttribute('data-notr');$('#pg-study').parentNode.insertBefore(h,$('#pg-dash'))}h.hidden=!m||!m[2];if(m&&m[2])h.innerHTML=`<h1>${m[1]}</h1><p class="mut">${m[2]}</p>`};
const h=s=>(s/3600).toFixed(1)+' سا',card=(t,v)=>`<div class="card"><div class="mut">${t}</div><b class="dnum">${v}</b></div>`;
const rows=()=>(P&&P.rows)||[],since=n=>shift(dayKey(),-n);
const bySub=from=>{const o={};rows().forEach(r=>{if(r.subject&&r.day>=from)o[r.subject]=(o[r.subject]||0)+r.seconds});return o};
const PAGES={
  subjects(el){const w=bySub(since(6)),all=bySub(''),t=bySub(dayKey()),C=['#2563eb','#8b5cf6','#059669','#d97706'];
    el.innerHTML=`<div class="dsubs">${S.subs.map((s,i)=>`<div class="card"><h2 data-notr><i class="dot" style="background:${C[i%4]}"></i> ${esc(s.name)}</h2><div class="mut">${(s.videos||[]).length} فيديو · ${(s.items||[]).length} ملف</div><div class="dthree">${[['اليوم',t],['الأسبوع',w],['الكل',all]].map(([l,o])=>`<div><small>${l}</small><b>${h(o[s.name]||0)}</b></div>`).join('')}</div><button class="btn wide" data-op="${esc(s.id)}">▶ ابدأ التركيز</button></div>`).join('')||'<div class="card">أضف مادتك الأولى من غرفة التركيز.</div>'}</div>`;
    $$('[data-op]',el).forEach(b=>b.onclick=()=>{S.active=S.subs.find(s=>String(s.id)===b.dataset.op).id;render();go('study')})},
  stats(el){const map=(P&&P.map)||{},v=[6,5,4,3,2,1,0].map(i=>[since(i).slice(5),map[since(i)]||0]),mx=Math.max(1,...v.map(x=>x[1])),w=v.reduce((a,x)=>a+x[1],0),mo=Object.keys(map).filter(k=>k.startsWith(dayKey().slice(0,7))).reduce((a,k)=>a+map[k],0);
    const sub=Object.entries(bySub(since(6))),tot=sub.reduce((a,x)=>a+x[1],0),C=['#2563eb','#8b5cf6','#059669','#d97706','#db2777'];let at=0;
    const g=sub.map(([,n],i)=>`${C[i%5]} ${at}% ${at+=n/tot*100}%`).join(',');
    el.innerHTML=`<div class="dgrid">${card('إجمالي التركيز',h((P&&P.total)||0))}${card('هذا الأسبوع',h(w))}${card('هذا الشهر',h(mo))}${card('أطول ستريك',((P&&P.best)||0)+' يوم')}</div>
    <div class="card"><h3>التركيز اليومي</h3><div class="dbars">${v.map(([l,n])=>`<div><small>${n?(n/3600).toFixed(1):''}</small><i style="height:${Math.round(n/mx*130)+3}px"></i><span>${l}</span></div>`).join('')}</div></div>
    <div class="card drow"><div class="dring" style="background:radial-gradient(var(--card) 55%,transparent 56%),conic-gradient(${g||'var(--line) 0 100%'})"><b>${h(tot)}</b></div><div><h3>حسب المادة</h3>${sub.map(([n,x],i)=>`<div><i class="dot" style="background:${C[i%5]}"></i> <span data-notr>${esc(n)}</span> · ${h(x)} · ${Math.round(x/tot*100)}%</div>`).join('')||'<span class="mut">لا توجد بيانات بعد.</span>'}</div></div>`},
  awards(el){const all=allBadges(),c=P&&bctx(),got=all.map(b=>!!c&&hasBadge(b,c)),n=got.filter(Boolean).length,pc=all.length?Math.round(n/all.length*100):0;
    el.innerHTML=`<div class="card drow"><div class="dring" style="--p:${pc}"><b>${pc}%</b></div><div><h2>مجموعة إنجازاتك</h2><div>${n} من ${all.length} شارة</div></div></div><div class="dgrid">${all.map((b,i)=>`<div class="card daw${got[i]?'':' off'}"><span>${b[1]}</span><h3>${esc(b[2])}</h3><div class="mut">${esc(b[3])}</div><small>${got[i]?'✓ مفتوحة':'🔒 مقفلة'}</small></div>`).join('')}</div>`}
};
const base=renderPage;
renderPage=function(){base();head();const f=PAGES[S.nav];if(!f)return;const el=$('#pg-'+S.nav);f(el);if(user&&sb&&!P){const n=S.nav;loadProgress().then(()=>{if(S.nav===n)f(el)}).catch(()=>{})}};
renderNav();renderPage();
})();
