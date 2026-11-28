const KEY='tarkeez.v1',MAXS=4,MAXV=10,STREAK_MIN=600; /* يوم الستريك = 10 دقائق تركيز */
const TZ=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'Africa/Algiers'}catch(e){return 'Africa/Algiers'}})();
const NAVS=['study','progress','league','friends','ai','shop','admin'];
let COIN='<svg class="ci" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="cg1" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe29a"/><stop offset=".5" stop-color="#f2a03d"/><stop offset="1" stop-color="#b8661a"/></linearGradient><linearGradient id="cg2" x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c9741c"/><stop offset="1" stop-color="#ffd37a"/></linearGradient></defs><circle cx="32" cy="32" r="30" fill="url(#cg1)" stroke="#9a5412" stroke-width="1.5"/><circle cx="32" cy="32" r="26.5" fill="none" stroke="#fff3c4" stroke-width="1" stroke-dasharray="1.6 2.6" opacity=".85"/><circle cx="32" cy="32" r="22" fill="url(#cg2)" stroke="#9a5412" stroke-width="1"/><circle cx="32" cy="32" r="16" fill="#0b5a3c"/><circle cx="32" cy="32" r="11" fill="#fffdf8"/><circle cx="32" cy="32" r="6.5" fill="#0b5a3c"/><circle cx="32" cy="32" r="2.6" fill="#f2a03d"/><path d="M14 22a21 21 0 0 1 14-13" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/></svg>';const COIN0=COIN; /* عملة تركيز: هدف (target) بألوان الموقع */
/* ---- cloud (Supabase) ---- */
const CFG=window.TRKIZ_CONFIG||{};
const sb=(window.supabase&&CFG.url&&CFG.key&&!/PASTE/.test(CFG.url+CFG.key))?window.supabase.createClient(CFG.url,CFG.key):null;
/* ---- كل حساب له مساحته المحلية الخاصة (المواد، الفيديوهات، الملفات)، والزائر له مساحة منفصلة ---- */
const LU='tarkeez.lastuser',ukey=id=>id?'tarkeez.u.'+id:KEY;
function readState(k){
  let x=null;try{x=JSON.parse(localStorage.getItem(k))}catch(e){}
  if(!x||!x.subs)x={subs:[],active:null,tab:'v'};
  x.nav=NAVS.includes(x.nav)?x.nav:'study';
  x.remind=x.remind||{on:false,time:'20:00',last:''};
  x.subs.forEach(s=>{s.focus=s.focus||0;if(!s.tm)s.tm={total:25,rem:1500,run:false};if(s.tm.run&&s.tm.lastAt){const el=Math.max(0,Math.floor((Date.now()-s.tm.lastAt)/1000));const u=Math.min(el,s.tm.rem);s.tm.rem-=u;s.focus+=u;if(s.tm.rem<=0){s.tm.rem=0;s.tm.run=false;}s.tm.lastAt=Date.now();}});
  if(!x.active&&x.subs[0])x.active=x.subs[0].id;
  if(x.tab!=='f')x.tab='v';
  return x;
}
let curKey=KEY;try{const l=sb&&localStorage.getItem(LU);if(l)curKey=ukey(l)}catch(e){}
let S=readState(curKey);
try{if(sb&&localStorage.getItem(LU)){const k=localStorage.getItem('trkiz.skin');if(k)document.documentElement.dataset.skin=k}}catch(e){} /* الخلفية المشتراة تظهر فوراً بدون وميض */
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>(r||document).querySelectorAll(s),uid=()=>Math.random().toString(36).slice(2,9);
let st=0;function save(){clearTimeout(st);st=setTimeout(()=>{try{localStorage.setItem(curKey,JSON.stringify(S))}catch(e){}},300)}
const cur=()=>S.subs.find(s=>s.id===S.active);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const fmt=s=>{s=Math.max(0,Math.round(s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':':'')+(h?pad(m):m)+':'+pad(x)};
const hm=s=>{s=Math.max(0,Math.floor(s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} س ${m} د`:`${m} د`};
const mv=(a,i,j)=>{if(i===j||j<0||j>=a.length)return;a.splice(j,0,a.splice(i,1)[0])};
const dayKey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const shift=(k,n)=>{const [y,m,d]=k.split('-').map(Number);return dayKey(new Date(y,m-1,d+n))};

/* ---- IndexedDB (files) ---- */
let dbp=null;
function db(){return dbp||(dbp=new Promise((res,rej)=>{try{const r=indexedDB.open('tarkeez',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej()}catch(e){rej(e)}}))}
async function fput(k,b){const d=await db();return new Promise((r,j)=>{const t=d.transaction('f','readwrite');t.objectStore('f').put(b,k);t.oncomplete=r;t.onerror=j})}
async function fget(k){const d=await db();return new Promise((r,j)=>{const q=d.transaction('f').objectStore('f').get(k);q.onsuccess=()=>r(q.result);q.onerror=j})}
async function fdel(k){try{const d=await db();d.transaction('f','readwrite').objectStore('f').delete(k)}catch(e){}}

/* ---- generic UI helpers ---- */
function openModal(h,bind){const o=$('#ov');o.innerHTML=`<div class="modal" role="dialog" aria-modal="true"><div class="card">${h}</div></div>`;o.querySelector('.modal').onclick=e=>{if(e.target.classList.contains('modal'))closeModal()};if(bind)bind(o)}
const closeModal=()=>{const o=$('#ov'),m=o.querySelector('.modal');if(!m||m.classList.contains('out'))return;m.classList.add('out');setTimeout(()=>{if(o.querySelector('.modal.out'))o.innerHTML=''},200)};
function confirmBox(h,ok,yes){openModal(h+`<div class="row" style="margin-top:14px"><button class="btn" id="y">${yes||'نعم'}</button><button class="btn g" id="n">إلغاء</button></div>`,()=>{$('#n').onclick=closeModal;$('#y').onclick=()=>{closeModal();ok()}})}
function say(t){const e=document.createElement('div');e.className='say';e.innerHTML=`<div>${esc(t)}</div>`;document.body.appendChild(e);setTimeout(()=>e.remove(),3200)}
const ERR={user_not_found:'المستخدم غير موجود',not_friends:'أنت لست صديقاً لهذا المستخدم',already_friends:'أنتما صديقان بالفعل',already_sent:'أرسلت طلباً لهذا المستخدم من قبل',too_many_requests:'لديك طلبات معلّقة كثيرة',friends_full:'قائمة أصدقائك ممتلئة',too_many_groups:'وصلت للحد الأقصى من المجموعات',group_full:'المجموعة ممتلئة (30 عضواً)',bad_body:'النص قصير أو طويل جداً',too_fast:'مهلاً، أرسل ببطء قليلاً',banned:'حسابك محظور',not_authenticated:'سجّل دخولك أولاً',already_in_team:'أنت في فريق بالفعل',not_found:'الرمز غير صحيح أو الدوري غير موجود',team_full:'الفريق ممتلئ (30 عضواً)',bad_name:'الاسم يجب أن يكون بين 2 و40 حرفاً',challenge_ended:'انتهى هذا التحدي',forbidden:'ليست لديك صلاحية',not_enough_coins:'عملاتك لا تكفي',max_reached:'وصلت للحد الأقصى من هذا العنصر',not_owned:'لا تملك هذا العنصر',boost_cap:'وصلت لسقف التعزيز الأسبوعي (240 دقيقة)',referral_off:'نظام الإحالة متوقف حالياً',bad_value:'قيمة غير صحيحة',self_action:'لا يمكنك تنفيذ هذا على حسابك',bad:'قيمة غير صحيحة',challenge_full:'التحدي ممتلئ',username_taken:'اسم المستخدم مستعمل من قبل'};
const errMsg=e=>{const m=(e&&e.message)||'';for(const k in ERR)if(m.includes(k))return ERR[k];return m?('خطأ: '+m):'تعذّر تنفيذ الطلب، حاول مرة أخرى'};

/* ---- cloud (Supabase) ---- */


let user=null,prof=null,P=null;
async function rpc(fn,args){const {data,error}=await sb.rpc(fn,args||{});if(error)throw error;return data}

/* ---- subjects ---- */
function mk(name){return{id:uid(),name,videos:[],items:[],cv:null,ci:null,focus:0,exam:null,tm:{total:25,rem:1500,run:false}}}
function addSub(){const n=$('#ns').value.trim();if(!n||S.subs.length>=maxSubs())return;const s=mk(n);S.subs.push(s);S.active=s.id;save();render()}
function askDel(id){const s=S.subs.find(x=>x.id===id);confirmBox(`<b>حذف «<span data-notr>${esc(s.name)}</span>»؟</b><p class="mut">سيتم حذف الفيديوهات والملفات والمؤقت الخاصة بهذه المادة نهائياً.</p>`,()=>{if(s.tm.run){s.tm.run=false;flush()}s.items.forEach(i=>i.k&&fdel(i.k));S.subs=S.subs.filter(x=>x!==s);if(S.active===id)S.active=S.subs[0]?S.subs[0].id:null;save();render()},'نعم، احذف')}
function renderBar(){
  let h='<span>📘 المواد:</span>';
  S.subs.forEach(x=>h+=`<div class="chip ${x.id===S.active?'on':''}" data-sub="${x.id}"><span data-notr>${esc(x.name)}</span><b data-del="${x.id}">✕</b></div>`);
  const f=S.subs.length>=maxSubs()?'disabled':'';
  h+=`<span class="sp"></span><input id="ns" placeholder="مادة جديدة..." maxlength="30" ${f}><button class="btn o" id="as" ${f}>+ إضافة</button><span class="mut">${S.subs.length} / ${maxSubs()}</span>`;
  $('#bar').innerHTML=h;
  $$('[data-sub]').forEach(e=>e.onclick=()=>{S.active=e.dataset.sub;save();render()});
  $$('[data-del]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();askDel(e.dataset.del)});
  if(!f){$('#as').onclick=addSub;$('#ns').onkeydown=e=>{if(e.key==='Enter')addSub()}}
}
function render(){
  renderBar();const s=cur();
  $('#empty').hidden=!!s;$('#work').hidden=!s;
  if(!s){killFrame();return}
  $('#sn').textContent=s.name;
  renderTimer();renderExam();applyTab();renderVL();renderFL();mountPlayer(s);showItem(s);upd();
}
function applyTab(){
  $('#pv').hidden=S.tab!=='v';$('#pf').hidden=S.tab!=='f';
  $$('[data-tab]').forEach(e=>e.classList.toggle('on',e.dataset.tab===S.tab));
  if(S.tab==='f'&&frame)cmd(frame,'pauseVideo');if(S.tab==='f'&&pdfCur)setTimeout(()=>pdfCur&&pdfCur.relayout(true),30);
  if(S.tab==='v')$$('#fv video,#fv audio').forEach(m=>m.pause());
}

/* ---- exam mode (per subject, works offline) ---- */
function renderExam(){
  const s=cur(),el=$('#exam');if(!s)return;
  if(!s.exam){el.innerHTML='<button class="chip" id="ex">⏳ وضع الامتحان</button>';$('#ex').onclick=examModal;return}
  const e=s.exam,days=Math.round((new Date(e.date+'T00:00:00')-new Date(dayKey()+'T00:00:00'))/864e5);
  const done=Math.max(0,s.focus-e.base),goal=e.hours*3600,p=Math.min(100,Math.round(done/goal*100)),left=Math.max(0,goal-done);
  let main;
  if(days<0)main='<div class="grow"><b>انتهى موعد الامتحان</b><div class="mut">أزل الوضع أو حدّد موعداً جديداً.</div></div>';
  else{
    const per=days===0?Math.ceil(left/60):Math.ceil(left/60/days);
    main=`<div><div class="days">${days===0?'اليوم':days}</div><div class="mut">${days===0?'الامتحان':'يوم للامتحان'}</div></div>
      <div class="grow"><b>${left?(days===0?`متبقٍّ ${per} د من هدفك`:`المطلوب ${per} د يومياً`):'حققت هدفك 🎉'}</b>
      <div class="mut">أنجزت ${hm(done)} من هدف ${e.hours} ساعة (${p}%)</div><div class="bar tall"><i style="width:${p}%"></i></div></div>`;
  }
  el.innerHTML=`<div class="card">${main}<button class="btn g s" id="exe">تعديل</button><button class="btn g s" id="exd">إزالة</button></div>`;
  $('#exe').onclick=examModal;$('#exd').onclick=()=>{s.exam=null;save();renderExam()};
}
function examModal(){
  const s=cur(),e=s.exam;
  openModal(`<b style="font-size:20px">وضع الامتحان · <span data-notr>${esc(s.name)}</span></b>
    <label class="fld">تاريخ الامتحان<input type="date" id="xd" min="${dayKey()}" value="${e?e.date:''}"></label>
    <label class="fld">كم ساعة تريد أن تذاكر هذه المادة قبله؟<input type="number" id="xh" min="1" max="500" value="${e?e.hours:20}"></label>
    <div class="msg" id="xm"></div>
    <div class="row"><button class="btn" id="xs">حفظ</button><button class="btn g" id="xc">إلغاء</button></div>`,()=>{
    $('#xc').onclick=closeModal;
    $('#xs').onclick=()=>{
      const d=$('#xd').value,h=Math.round(+$('#xh').value);
      if(!d){$('#xm').textContent='اختر تاريخ الامتحان';return}
      if(!(h>=1&&h<=500)){$('#xm').textContent='الساعات بين 1 و500';return}
      s.exam={date:d,hours:h,base:e&&e.date?e.base:s.focus};
      if(e&&e.hours!==h&&e.base!==undefined)s.exam.base=e.base;
      save();closeModal();renderExam();
    };
  });
}

/* ---- timer (one running timer at a time; counts real elapsed time) ---- */
const pend={sec:0,subj:''};let lastTick=Date.now(),flushing=false,nextTry=0,tickN=0;
function renderTimer(){
  const t=cur().tm;
  $$('[data-pre]').forEach(e=>e.classList.toggle('on',+e.dataset.pre===t.total));
  if(document.activeElement!==$('#tc'))$('#tc').value=t.total;
  $('#tgo').textContent=t.run?'إيقاف مؤقت':'ابدأ';$('#tgo').classList.toggle('run',t.run);const fb=$('#fmb');if(fb)fb.hidden=false;
}
function setTotal(m){const t=cur().tm;t.total=m;t.rem=m*60;t.run=false;flush();save();renderTimer();upd()}
setInterval(()=>{
  const now=Date.now(),dt=Math.min(120,Math.max(0,Math.round((now-lastTick)/1000)));lastTick=now;
  const r=S.subs.find(s=>s.tm.run);ambSync(!!r);
  if(r&&dt){
    const t=r.tm,use=Math.min(dt,t.rem);
    t.rem-=use;t.lastAt=now;r.focus=(r.focus||0)+use;
    if(sb&&user)pend.sec+=use;
    if(t.rem<=0){t.rem=0;t.run=false;flush();done(r)}
  }
  if(pend.sec>=60)flush();
  if(++tickN%30===0&&cur()&&cur().exam)renderExam();
  save();upd();
},1000);
async function flush(){
  if(!sb||!user||flushing||pend.sec<1||Date.now()<nextTry||(prof&&prof.banned))return;
  const sec=pend.sec,subj=pend.subj||'عام';pend.sec=0;flushing=true;
  try{await rpc('log_session',{p_subject:subj,p_seconds:sec,p_tz:TZ});afterLog()}
  catch(e){pend.sec+=sec;nextTry=Date.now()+30000}
  finally{flushing=false}
}
function renderStackedBoxes(){
  const bar=$('#stacked-boxes-bar');if(!bar)return;
  const cnt=(prof&&prof.pending_boxes)||0;
  bar.hidden=cnt<1;
  if(cnt>=1){
    $('#sb-count').textContent=cnt;
    $('#sb-open-one').onclick=()=>openStackedBoxes(false);
    $('#sb-open-all').onclick=()=>openStackedBoxes(true);
  }
}
async function openStackedBoxes(all){
  if(!user||!sb)return;
  try{
    const r=await rpc('open_stacked_box',{p_all:!!all});
    await loadProfile();renderAcct();renderStackedBoxes();
    if(r&&r.opened>0){
      openModal(`<div class="boxr"><div class="boxi open" style="font-size:64px">🎁</div><h3>🎉 فتحت ${r.opened===1?'صندوقاً واحداً':r.opened+' صناديق'}!</h3><div class="bigcoin">${COIN} <b>+${r.coins}</b></div>${r.rare?'<div class="tg" style="margin-top:8px">🌟 حصلت على جائزة نادرة!</div>':''}<button class="btn wide" id="sb-ok" style="margin-top:16px">رائع</button></div>`,()=>{$('#sb-ok').onclick=closeModal});
    }
  }catch(e){say(errMsg(e))}
}
async function checkHalfHourBox(){
  if(!user||!sb)return;
  try{
    const r=await rpc('claim_half_hour_box');
    if(r&&r.added>0){
      await loadProfile();renderAcct();renderStackedBoxes();
      say(`🎁 أُضيف ${r.added===1?'صندوق مكافآت':r.added+' صناديق'} إلى رصيدك!`);
    }
  }catch(e){}
}
let rt=0;function afterLog(){clearTimeout(rt);rt=setTimeout(async()=>{if(!user)return;try{await syncRewards();await checkHalfHourBox();await loadProgress();syncBadges();renderStrip();if(S.nav==='progress')renderProgress($('#pg-progress'))}catch(e){}},800)}
function done(s){
  if(s.id===S.active){if(frame)cmd(frame,'pauseVideo');$$('#fv video,#fv audio').forEach(m=>m.pause());renderTimer()}
  beep();
  const b=document.createElement('div');b.className='banner';
  b.innerHTML=`<div>⏰ انتهى الوقت! خذ استراحة${S.subs.length>1?' ('+esc(s.name)+')':''}<button class="btn g" style="background:#fff">حسناً</button></div>`;
  b.querySelector('button').onclick=()=>b.remove();document.body.appendChild(b);setTimeout(()=>b.remove(),30000);
}
function beepDefault(){try{const c=new (window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach(t=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=880;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.3,c.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+t+.3);o.start(c.currentTime+t);o.stop(c.currentTime+t+.3)})}catch(e){}}
const pct=v=>v.done?100:v.dur?Math.min(100,v.watched/v.dur*100):0;
function upd(){
  const s=cur();if(!s)return;
  $('#tt').textContent=fmt(s.tm.rem);$('#tb').style.width=(100-s.tm.rem/(s.tm.total*60)*100)+'%';
  $('#sf').textContent=s.focus>=60?'· تركيزك في هذه المادة: '+hm(s.focus):'';
  const tot=s.videos.reduce((a,v)=>a+(v.dur||0),0),w=s.videos.reduce((a,v)=>a+(v.done&&v.dur?v.dur:Math.min(v.watched,v.dur||v.watched)),0);
  const p=tot?Math.min(100,Math.round(w/tot*100)):0;
  $('#op').textContent=p+'%';$('#ob').style.width=p+'%';
  $('#ot').textContent=`${s.videos.filter(v=>v.done).length} / ${s.videos.length} فيديوهات مكتملة · ${fmt(w)} من ${fmt(tot)}`;
  $$('[data-vi]').forEach((e,i)=>{const v=s.videos[i];if(v)e.querySelector('.bar i').style.width=pct(v)+'%'});
}

/* ---- videos ---- */
let frame=null,frameKey='',curT=0,pst=-1,rate=1,muted=false;
const curV=()=>{const s=cur();return s&&s.videos.find(x=>x.id===s.cv)};
function renderVL(){
  const s=cur();$('#vc').textContent=s.videos.length+' / '+MAXV;
  let h='';
  s.videos.forEach((v,i)=>{h+=`<div class="item ${s.cv===v.id?'on':''}" draggable="true" data-vi="${i}"><div class="th"><img src="https://i.ytimg.com/vi/${v.vid}/mqdefault.jpg" onerror="this.remove()" alt=""></div><div class="meta"><div>${esc(v.title)}</div><div class="mut">${v.dur?fmt(v.dur):'—'}</div><div class="bar" style="height:5px;margin-top:4px"><i style="width:${pct(v)}%"></i></div>${v.done?'<div class="ok">✓ مكتمل</div>':''}</div><div class="col"><button class="sm" data-up="${i}">▲</button><button class="sm" data-dn="${i}">▼</button><button class="sm" data-rm="${i}">✕</button></div></div>`});
  $('#vl').innerHTML=h;
  $$('[data-vi]').forEach(e=>{const i=+e.dataset.vi;
    e.onclick=()=>{s.cv=s.videos[i].id;save();renderVL();mountPlayer(s)};
    e.ondragstart=ev=>{ev.dataTransfer.setData('text/plain','v'+i);e.classList.add('drag')};
    e.ondragend=()=>e.classList.remove('drag');e.ondragover=ev=>ev.preventDefault();
    e.ondrop=ev=>{ev.preventDefault();const d=ev.dataTransfer.getData('text/plain');if(d[0]==='v'){mv(s.videos,+d.slice(1),i);save();renderVL()}}});
  $$('[data-up]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();mv(s.videos,+e.dataset.up,+e.dataset.up-1);save();renderVL()});
  $$('[data-dn]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();mv(s.videos,+e.dataset.dn,+e.dataset.dn+1);save();renderVL()});
  $$('[data-rm]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();const v=s.videos.splice(+e.dataset.rm,1)[0];if(s.cv===v.id)s.cv=s.videos[0]?s.videos[0].id:null;save();renderVL();mountPlayer(s);upd()});
}
function addVideo(){
  const s=cur(),m=$('#vu').value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/);
  if(!m){$('#vu').style.borderColor='#d33';return}
  $('#vu').style.borderColor='';if(s.videos.length>=MAXV)return;
  const v={id:uid(),vid:m[1],title:'فيديو '+(s.videos.length+1),dur:0,watched:0,pos:0,done:false};
  s.videos.push(v);if(!s.cv)s.cv=v.id;$('#vu').value='';save();probe(v);renderVL();mountPlayer(s);upd();
}
function killFrame(){if(frame){frame.remove();frame=null}frameKey=''}
function mountPlayer(s){
  const v=s.videos.find(x=>x.id===s.cv),key=v?s.id+v.id+v.vid:'';
  if(key===frameKey)return;
  killFrame();frameKey=key;pst=-1;curT=v?(v.pos||0):0;
  $('#ph').hidden=!!v;$('#zl').hidden=$('#zr').hidden=!v;
  if(!v)return;
  const p=v.done?0:Math.floor(v.pos||0);
  frame=document.createElement('iframe');
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;
  frame.src='https://www.youtube.com/embed/'+v.vid+'?enablejsapi=1&rel=0&origin='+encodeURIComponent(location.origin)+(p>2?'&start='+p:'');
  const f=frame;f.onload=()=>{sub(f);setTimeout(()=>sub(f),1200);setTimeout(()=>{if(rate!==1)cmd(f,'setPlaybackRate',[rate])},1500)};
  $('#pstage').insertBefore(frame,$('#ph'));
}
function sub(f){try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'*')}catch(e){}}
function cmd(f,fn,args){try{f.contentWindow.postMessage(JSON.stringify({event:'command',func:fn,args:args||[]}),'*')}catch(e){}}
const probes=[];
function probe(v){
  const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;width:200px;height:120px;border:0';
  f.src='https://www.youtube.com/embed/'+v.vid+'?enablejsapi=1&origin='+encodeURIComponent(location.origin);
  f.onload=()=>{sub(f);setTimeout(()=>sub(f),1200)};document.body.appendChild(f);probes.push({f,v});
  setTimeout(()=>f.remove(),15000);
}
addEventListener('message',e=>{
  if(!/youtube/.test(e.origin))return;let d;try{d=JSON.parse(e.data)}catch(x){return}
  const i=d&&d.info;if(d.event!=='infoDelivery'||!i)return;
  const p=probes.find(p=>p.f.contentWindow===e.source);
  if(p){let ch=0;if(i.videoData&&i.videoData.title&&p.v.title.startsWith('فيديو ')){p.v.title=i.videoData.title;ch=1}
    if(i.duration>0&&!p.v.dur){p.v.dur=i.duration;ch=1}
    if(p.v.dur&&!p.v.title.startsWith('فيديو '))p.f.remove();
    if(ch){save();renderVL();upd()}return}
  if(!frame||e.source!==frame.contentWindow)return;
  const v=curV();if(!v)return;let ch=0;
  if(i.videoData&&i.videoData.title&&v.title.startsWith('فيديو ')){v.title=i.videoData.title;ch=1}
  if(i.duration>0&&Math.abs(i.duration-v.dur)>1){v.dur=i.duration;ch=1}
  if('playerState' in i)pst=i.playerState;
  if(typeof i.currentTime==='number'){
    const dl=i.currentTime-curT;
    if(i.playerState===1&&dl>0&&dl<3&&v.dur)v.watched=Math.min(v.dur,v.watched+dl);
    curT=i.currentTime;v.pos=curT;
    if(v.dur&&v.watched>=v.dur-2&&!v.done){v.done=true;ch=1}
  }
  if(i.playerState===0){if(!v.done)v.watched=v.dur||v.watched;v.done=true;v.pos=0;ch=1}
  save();if(ch)renderVL();upd();
});
/* ---- video controls ---- */
function togglePlay(){if(frame)cmd(frame,pst===1?'pauseVideo':'playVideo')}
function toast(side,t){const e=$('#tst');e.className='tst '+side+' on';e.textContent=t;clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),600)}
function seekBy(d){
  if(!frame)return;const v=curV();let t=Math.max(0,curT+d);if(v&&v.dur)t=Math.min(v.dur-1,t);
  cmd(frame,'seekTo',[t,true]);curT=t;if(v)v.pos=t;save();
  toast(d>0?'r':'l',(d>0?'+':'−')+Math.abs(d)+' ث');
}
const tp={t:0,d:0,tm:0};
function tap(d){
  const n=Date.now();clearTimeout(tp.tm);
  if(n-tp.t<350&&tp.d===d){tp.t=n;seekBy(d*10);return}
  tp.t=n;tp.d=d;tp.tm=setTimeout(togglePlay,320);
}
/* ---- files ---- */
let fvKey='',blobUrl=null;
function icon(it){if(!it.k)return'🔗';const m=it.mime||'';return m.startsWith('image')?'🖼️':m.startsWith('video')?'🎞️':m.startsWith('audio')?'🎵':m.includes('pdf')?'📕':/word|document/.test(m)?'📘':/sheet|excel/.test(m)?'📗':/presentation|powerpoint/.test(m)?'📙':'📄'}
function renderFL(){
  const s=cur();let h=s.items.length?'':'<p class="mut">لا توجد ملفات بعد.</p>';
  s.items.forEach((it,i)=>{h+=`<div class="item ${s.ci===it.id?'on':''}" draggable="true" data-fi="${i}"><div class="th" style="width:40px;height:40px">${icon(it)}</div><div class="meta"><div data-notr>${esc(it.name)}</div><div class="mut">${it.k?(it.size/1048576).toFixed(2)+' MB':'رابط'}</div></div><div class="col"><button class="sm" data-fu="${i}">▲</button><button class="sm" data-fd="${i}">▼</button><button class="sm" data-fr="${i}">✕</button></div></div>`});
  $('#fl').innerHTML=h;
  $$('[data-fi]').forEach(e=>{const i=+e.dataset.fi;
    e.onclick=()=>{s.ci=s.items[i].id;save();renderFL();showItem(s)};
    e.ondragstart=ev=>{ev.dataTransfer.setData('text/plain','f'+i);e.classList.add('drag')};
    e.ondragend=()=>e.classList.remove('drag');e.ondragover=ev=>ev.preventDefault();
    e.ondrop=ev=>{ev.preventDefault();ev.stopPropagation();const d=ev.dataTransfer.getData('text/plain');if(d[0]==='f'){mv(s.items,+d.slice(1),i);save();renderFL()}}});
  $$('[data-fu]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();mv(s.items,+e.dataset.fu,+e.dataset.fu-1);save();renderFL()});
  $$('[data-fd]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();mv(s.items,+e.dataset.fd,+e.dataset.fd+1);save();renderFL()});
  $$('[data-fr]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();const it=s.items.splice(+e.dataset.fr,1)[0];if(it.k)fdel(it.k);if(s.ci===it.id)s.ci=null;save();renderFL();showItem(s)});
}
async function up(files){
  const s=cur();
  for(const f of files){const k=uid()+uid();
    try{await fput(k,f)}catch(e){alert(tt('تعذر حفظ الملف:')+' '+f.name);continue}
    const it={id:uid(),k,name:f.name,mime:f.type,size:f.size,pos:0};s.items.push(it);s.ci=it.id}
  save();renderFL();showItem(s);
}
function drive(u){let m=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/);if(m)return`https://drive.google.com/file/d/${m[1]}/preview`;
  m=u.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([\w-]+)/);if(m)return`https://docs.google.com/${m[1]}/d/${m[2]}/preview`;
  m=u.match(/drive\.google\.com\/drive\/folders\/([\w-]+)/);if(m)return`https://drive.google.com/embeddedfolderview?id=${m[1]}#list`;return u}
async function showItem(s){
  const box=$('#fv'),it=s.items.find(x=>x.id===s.ci),key=it?s.id+it.id:'';
  if(key===fvKey)return;fvKey=key;pdfDestroy(); /* same file => viewer untouched, position kept */
  if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null}
  if(!it){box.innerHTML='<div class="stage free">اختر ملفاً أو رابطاً لعرضه هنا</div>';return}
  if(!it.k){box.innerHTML=`<div class="stage free" style="flex-direction:column"><iframe src="${esc(drive(it.url))}" style="flex:1" allow="autoplay;fullscreen"></iframe><button class="fsx" aria-label="إغلاق">✕</button></div><p class="mut">إن لم يظهر المحتوى فالموقع يمنع العرض داخل الصفحة. <a href="${esc(it.url)}" target="_blank" rel="noopener" style="color:var(--g)">افتحه في تبويب جديد ↗</a> · <button class="lnk" id="fsb">⛶ ملء الشاشة</button></p>`;wireFs(box);return}
  let b;try{b=await fget(it.k)}catch(e){}
  if(fvKey!==key)return;
  if(!b){box.innerHTML='<div class="stage free">تعذر قراءة الملف.</div>';return}
  const m=it.mime||'',u=blobUrl=URL.createObjectURL(b);let h;
  if(m.startsWith('image'))h=`<img src="${u}" style="max-width:100%;max-height:100%">`;
  else if(m.startsWith('video'))h=`<video src="${u}" controls style="width:100%;height:100%"></video>`;
  else if(m.startsWith('audio'))h=`<audio src="${u}" controls></audio>`;
  else if(isPdf(it))h='<div class="mut">جارٍ فتح الملف…</div>';else if(m.startsWith('text'))h=`<iframe src="${u}" style="flex:1"></iframe>`;
  else h=`<div style="text-align:center"><div style="font-size:48px">${icon(it)}</div><p>لا يمكن عرض هذه الصيغة في المتصفح.</p><a class="btn" style="text-decoration:none;display:inline-block" href="${u}" download="${esc(it.name)}">⬇ تحميل الملف</a></div>`;
  const pdf=isPdf(it);box.innerHTML=`<div class="stage free" style="padding:${pdf?0:8}px">${h}<button class="fsx" aria-label="إغلاق">✕</button></div><p class="row"><a href="${u}" download="${esc(it.name)}" style="color:var(--g)">⬇ تحميل</a>${pdf?'':'<button class="lnk" id="fsb">⛶ ملء الشاشة</button>'}</p>`;wireFs(box);if(pdf)pdfView(box,b,key);
  const el=box.querySelector('video,audio');
  if(el){el.onloadedmetadata=()=>{if(it.pos>1)el.currentTime=it.pos};el.ontimeupdate=()=>{it.pos=el.currentTime;save()}}
}

/* =====================================================
   الحسابات · التقدم · الدوري · الأصدقاء
   ===================================================== */
const FF_RANKS=[
  {id:0,name:'برونز',en:'Bronze',color:'#cd7f32',g1:'#e6a15c',g2:'#7c4716',minH:0},
  {id:1,name:'سيلفر',en:'Silver',color:'#94a3b8',g1:'#e2e8f0',g2:'#475569',minH:5},
  {id:2,name:'غولد',en:'Gold',color:'#f59e0b',g1:'#fde68a',g2:'#b45309',minH:15},
  {id:3,name:'بلاتينيوم',en:'Platinum',color:'#06b6d4',g1:'#a5f3fc',g2:'#0e7490',minH:35},
  {id:4,name:'دايموند بنفسجي',en:'Diamond',color:'#a855f7',g1:'#e9d5ff',g2:'#6b21a8',minH:70},
  {id:5,name:'هيرويك',en:'Heroic',color:'#ef4444',g1:'#fca5a5',g2:'#991b1b',minH:120},
  {id:6,name:'غراند ماستر',en:'Grandmaster',color:'#eab308',g1:'#fef08a',g2:'#dc2626',minH:200}
];
function rankSvg(idx,size=32){
  const r=FF_RANKS[Math.min(6,Math.max(0,idx||0))];
  const uidG='rkg_'+r.id+'_'+Math.random().toString(36).slice(2,6);
  const crown=r.id>=5?`<path d="M18 14 L24 6 L32 13 L40 6 L46 14 Z" fill="#fde047" stroke="#92400e" stroke-width="1.5"/>`:'';
  const wings=r.id>=3?`<path d="M10 26 L2 20 L6 34 L12 36 Z M54 26 L62 20 L58 34 L52 36 Z" fill="${r.g1}" opacity=".85"/>`:'';
  return `<svg class="ff-emblem" style="width:${size}px;height:${size}px;--rk-c:${r.color}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${uidG}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${r.g1}"/><stop offset="100%" stop-color="${r.g2}"/></linearGradient></defs>${wings}${crown}<polygon points="32,8 52,20 48,46 32,58 16,46 12,20" fill="url(#${uidG})" stroke="#fff" stroke-width="2"/><polygon points="32,15 45,24 42,42 32,50 22,42 19,24" fill="rgba(0,0,0,0.22)"/><polygon points="32,20 39,32 32,44 25,32" fill="#fff" opacity=".9"/></svg>`;
}
function renderStarsHtml(stars=1){let h='<div class="ff-stars">';for(let i=1;i<=5;i++)h+=`<span class="ff-star ${i<=stars?'on':''}">★</span>`;return h+'</div>';}
const TIERS=FF_RANKS.map(r=>[rankSvg(r.id,24),r.name]);
const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const loadingCard='<div class="card empty mut">جارٍ التحميل…</div>';
function errCard(el,e){el.innerHTML=`<div class="card empty"><p>${errMsg(e)}</p><button class="btn g" id="rt">إعادة المحاولة</button></div>`;$('#rt').onclick=renderPage}
function gate(el,title){
  if(!sb){el.innerHTML=`<div class="card empty"><div class="em">🔌</div><h3>${title}</h3><p class="mut">هذه الميزة تحتاج ربط الموقع بقاعدة البيانات (ملف config.js).</p></div>`;return true}
  if(!user){el.innerHTML=`<div class="card empty"><div class="em">🔐</div><h3>${title}</h3><p class="mut">سجّل دخولك ليُحفظ تقدّمك على حسابك وتتنافس مع غيرك.</p><button class="btn" id="gl">تسجيل الدخول</button></div>`;$('#gl').onclick=authModal;return true}
  return false;
}
function renderNav(){
  $$('[data-nav]').forEach(e=>e.classList.toggle('on',e.dataset.nav===S.nav));
  NAVS.forEach(n=>$('#pg-'+n).hidden=S.nav!==n);
}
function go(n){S.nav=n;save();if(n!=='study'&&frame)cmd(frame,'pauseVideo');renderNav();renderPage()}
function renderPage(){
  if(S.nav==='progress')pageProgress();else if(S.nav==='league')pageLeague();else if(S.nav==='friends')pageFriends();else if(S.nav==='shop')pageShop();else if(S.nav==='ai')pageAI();else if(S.nav==='admin')pageAdmin();
  renderStrip();
}

/* ---- auth ---- */
const PROF_COLS='username,is_public,tier,rank_tier,rank_stars,rank_shields,pending_boxes,streak_freezes,streak_frozen_until,display_name,avatar_url,badges,ref_code,coins,ref_count,banned';
const PROF_ADM=PROF_COLS+',is_admin,admin_badges,hidden_badges';
const PROF_FULL=PROF_ADM+',equipped';
const ANON='طالب مجهول';
async function loadProfile(){
  if(!user)return;const id=user.id;
  try{
    let r=await sb.from('profiles').select(PROF_FULL).eq('id',id).maybeSingle();
    if(r.error)r=await sb.from('profiles').select(PROF_ADM).eq('id',id).maybeSingle();
    if(r.error)r=await sb.from('profiles').select(PROF_COLS).eq('id',id).maybeSingle();
    if(r.error)r=await sb.from('profiles').select('username,is_public,tier').eq('id',id).maybeSingle(); /* قبل تنفيذ ملف SQL الجديد */
    if(user&&user.id===id&&r.data){prof=r.data;checkBan()}
  }catch(e){}
}
const dname=p=>p?(p.display_name||p.name||p.username||''):'';
const eqOf=(p,k)=>p?(p[k]||(p.equipped&&p.equipped[k])||''):'';
const avHtml=(p,cls)=>{const n=dname(p)||'؟',u=p&&(p.avatar_url||p.avatar),f=eqOf(p,'frame');return`<span class="av ${cls||''} ${f}">${esc(n.slice(0,1).toUpperCase())}${u?`<img src="${esc(u)}" alt="" onerror="this.remove()">`:''}</span>`};
function nameHtml(p,txt){const c=eqOf(p,'color'),t=eqOf(p,'title'),ti=t&&SHOP[t]&&SHOP[t].data&&SHOP[t].data.text;return`<span class="${c?'nc '+c:''}" data-notr>${esc(txt==null?dname(p):txt)}</span>${ti?`<span class="ttl">${esc(ti)}</span>`:''}`}
const refPending=()=>{try{return localStorage.getItem('trkiz.ref')}catch(e){return null}};
let refAsked=false;
async function afterAuth(){
  prof=null;P=null;checkBan();if(!user){INV=null;applyEquip()}
  if(user){await loadProfile();renderAcct();await Promise.all([loadCustom(),loadShop()]);await syncRewards(true);try{await loadProgress();syncBadges()}catch(e){}handlePendingJoin();claimRef()}
  else if(pj)say('سجّل دخولك للانضمام');
  renderAcct();renderPage();
  if(!user&&sb&&!refAsked&&refPending()){refAsked=true;say('أنشئ حساباً جديداً لتحصل على عملاتك الهدية 🎁');authModal('up')}
  else if(!user&&pj&&sb)authModal();
}
function renderAcct(){
  const el=$('#acct');let h='';
  if(sb&&!user)h+='<button class="auth-btn" id="li"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg><span>تسجيل الدخول</span></button>';
  if(user){
    if(prof&&prof.coins!=null)h+=`<button class="coin" id="cn" title="عملاتك · المتجر">${COIN} <b>${prof.coins}</b></button>`;
    h+=`<button class="me" id="ma" aria-label="حسابي">${avHtml(prof)}<span class="un"><span class="${eqOf(prof,'color')?'nc '+eqOf(prof,'color'):''}">${esc(dname(prof))}</span></span></button>`;
  }
  h+='<button class="icon" id="gear" aria-label="الإعدادات">⚙️</button>';
  el.innerHTML=h;
  const na=$('#navadm');if(na)na.hidden=!adm();
  if($('#li'))$('#li').onclick=()=>authModal();
  if($('#ma'))$('#ma').onclick=settings;
  if($('#cn'))$('#cn').onclick=()=>go('shop');
  $('#gear').onclick=settings;
  if(typeof msgFab==='function')msgFab();
}
/* الشارات المكتسبة تُزامَن مع الملف الشخصي ليراها الآخرون */
const bctx=()=>({...P,refs:(prof&&prof.ref_count)||0});
let CUSTOM=[],FLAGS={},SHOP={},INV=null;
const allBadges=()=>BADGES.concat(CUSTOM);
const hasBadge=(b,c)=>{const a=(prof&&prof.admin_badges)||[],h=(prof&&prof.hidden_badges)||[];return !h.includes(b[0])&&(a.includes(b[0])||b[4](c))};
const earned=()=>P?allBadges().filter(b=>hasBadge(b,bctx())).map(b=>b[0]):[];
async function loadCustom(){try{CUSTOM=(await rpc('list_custom_badges')||[]).map(r=>[r.id,r.emoji,r.name,r.descr||'',()=>false])}catch(e){}}
async function loadFlags(){try{FLAGS=(await rpc('get_flags'))||{}}catch(e){FLAGS={}}renderAnn()}
function renderAnn(){const el=$('#ann'),t=(FLAGS.announcement||'').trim();let d='';try{d=localStorage.getItem('trkiz.ann')}catch(e){}if(!t||d===t){el.hidden=true;return}el.hidden=false;el.innerHTML=`<span>📢 ${esc(t)}</span><button aria-label="إخفاء">✕</button>`;el.querySelector('button').onclick=()=>{try{localStorage.setItem('trkiz.ann',t)}catch(e){}el.hidden=true}}
async function syncBadges(){
  if(!user||!prof||!P)return;
  const ids=earned(),old=prof.badges||[];
  if(ids.length===old.length&&ids.every(x=>old.includes(x)))return;
  prof.badges=ids;
  try{await sb.from('profiles').update({badges:ids}).eq('id',user.id)}catch(e){}
}
function authModal(m){
  let mode=m==='up'?'up':'in';
  const draw=()=>openModal(`<b style="font-size:20px">${mode==='in'?'تسجيل الدخول':'إنشاء حساب'}</b>
    <button class="gbtn" id="gg" type="button"><svg class="glogo" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>المتابعة بحساب Google</span></button>
    <div class="or mut">أو بالبريد الإلكتروني</div>
    <input id="em" type="email" dir="ltr" placeholder="you@email.com" autocomplete="email" aria-label="البريد الإلكتروني">
    <input id="pw" type="password" dir="ltr" placeholder="كلمة السر (6 أحرف على الأقل)" autocomplete="${mode==='in'?'current-password':'new-password'}" aria-label="كلمة السر">
    <div class="msg" id="am"></div>
    <button class="btn wide" id="ae">${mode==='in'?'دخول':'إنشاء الحساب'}</button>
    <div class="row" style="justify-content:space-between;margin-top:8px"><button class="lnk" id="sw">${mode==='in'?'ليس لدي حساب':'لدي حساب بالفعل'}</button>${mode==='in'?'<button class="lnk" id="fp">نسيت كلمة السر؟</button>':''}</div>`,()=>{
    const msg=(t,ok)=>{const m=$('#am');m.textContent=t;m.className='msg'+(ok?' ok':'')};
    const back=location.origin+location.pathname;
    $('#sw').onclick=()=>{mode=mode==='in'?'up':'in';draw()};
    $('#gg').onclick=async()=>{$('#gg').classList.add('busy');const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:back}});if(error){$('#gg').classList.remove('busy');msg('تعذّر الاتصال بـ Google')}};
    if($('#fp'))$('#fp').onclick=async()=>{const e=$('#em').value.trim();if(!e){msg('اكتب بريدك أولاً');return}
      const {error}=await sb.auth.resetPasswordForEmail(e,{redirectTo:back});msg(error?'تعذّر إرسال الرابط':'أرسلنا رابط إعادة التعيين إلى بريدك',!error)};
    $('#ae').onclick=async()=>{
      const e=$('#em').value.trim(),p=$('#pw').value;
      if(!/^\S+@\S+\.\S+$/.test(e)){msg('اكتب بريداً صحيحاً');return}
      if(p.length<6){msg('كلمة السر 6 أحرف على الأقل');return}
      $('#ae').disabled=true;
      try{
        if(mode==='in'){const {error}=await sb.auth.signInWithPassword({email:e,password:p});if(error)throw error;closeModal()}
        else{const {data,error}=await sb.auth.signUp({email:e,password:p,options:{emailRedirectTo:back}});if(error)throw error;
          if(data.session)closeModal();else msg('أرسلنا رابط التأكيد إلى بريدك. افتحه ثم ارجع وسجّل دخولك.',true)}
      }catch(x){const m=x.message||'';msg(/Invalid login/i.test(m)?'البريد أو كلمة السر غير صحيحة':/not confirmed/i.test(m)?'أكّد بريدك أولاً من الرابط الذي وصلك':/registered/i.test(m)?'هذا البريد مسجّل، سجّل دخولك':'تعذّر تنفيذ الطلب، حاول مرة أخرى')}
      $('#ae').disabled=false;
    };
  });
  draw();
}
function recoveryModal(){
  openModal(`<b style="font-size:20px">كلمة سر جديدة</b><input id="np" type="password" dir="ltr" placeholder="6 أحرف على الأقل" autocomplete="new-password"><div class="msg" id="rm2"></div><button class="btn wide" id="rs">حفظ</button>`,()=>{
    $('#rs').onclick=async()=>{const p=$('#np').value;if(p.length<6){$('#rm2').textContent='6 أحرف على الأقل';return}
      const {error}=await sb.auth.updateUser({password:p});if(error)$('#rm2').textContent='تعذّر الحفظ';else{closeModal();say('تم تغيير كلمة السر')}};
  });
}
function settings(){
  const r=S.remind;
  openModal(`<b style="font-size:20px">الإعدادات</b>
    ${user?`<div class="prow"><label class="avpick" for="avf" title="تغيير الصورة">${avHtml(prof,'lg')}<span class="cam">📷</span></label><input type="file" id="avf" accept="image/*" hidden><div class="col" style="gap:8px"><button class="btn g s" id="avb" type="button">تغيير الصورة</button><button class="btn g s" id="avr" type="button" ${prof&&prof.avatar_url?'':'hidden'}>إزالة الصورة</button></div></div>
    <label class="fld">الاسم الظاهر في الترتيب (يمكن أن يتكرر)<input id="dn2" maxlength="30" value="${esc(prof&&prof.display_name||'')}" placeholder="اسمك الظاهر للآخرين"></label>
    <label class="fld">اسم المستخدم (فريد: لا يستعمله غيرك)<input id="un2" dir="ltr" maxlength="20" value="${esc(prof?prof.username:'')}"></label>
    <button class="lnk" id="vp" type="button">👁 كيف يظهر ملفي للآخرين</button>`:''}
    <label class="chk"><input type="checkbox" id="rm" ${r.on?'checked':''}> ذكّرني يومياً بالمذاكرة</label>
    <label class="fld">وقت التذكير<input type="time" id="rt2" value="${r.time}"></label>
    <p class="mut">يعمل التذكير والموقع مفتوح (حتى في تبويب آخر). لا يمكنه إيقاظ الجهاز والموقع مغلق.</p>
    <div class="msg" id="sm"></div>
    <div class="row"><button class="btn" id="ss">حفظ</button><button class="btn g" id="sc">إغلاق</button><span class="sp"></span>${user?'<button class="btn g" id="lo">تسجيل الخروج</button>':''}</div>`,()=>{
    const msg=(t,ok)=>{const m=$('#sm');m.textContent=t;m.className='msg'+(ok?' ok':'')};
    $('#sc').onclick=closeModal;
    if($('#lo'))$('#lo').onclick=async()=>{await flush();await sb.auth.signOut();closeModal();say('تم تسجيل الخروج')};
    if(user){
      const paint=()=>{$('.avpick').innerHTML=avHtml(prof,'lg')+'<span class="cam">📷</span>';$('#avr').hidden=!(prof&&prof.avatar_url);renderAcct()};
      $('#avb').onclick=()=>$('#avf').click();
      $('#vp').onclick=()=>showProfile(prof&&prof.username,true);
      $('#avf').onchange=async e=>{
        const f=e.target.files[0];e.target.value='';if(!f)return;
        if(!/^image\//.test(f.type)||f.size>10485760){msg('اختر صورة أقل من 10 ميغابايت');return}
        msg('جارٍ رفع الصورة…',true);
        try{
          const b=await toAvatar(f),path=user.id+'/avatar.jpg';
          const {error}=await sb.storage.from('avatars').upload(path,b,{upsert:true,contentType:'image/jpeg',cacheControl:'3600'});if(error)throw error;
          const url=sb.storage.from('avatars').getPublicUrl(path).data.publicUrl+'?v='+Date.now();
          const {error:e2}=await sb.from('profiles').update({avatar_url:url}).eq('id',user.id);if(e2)throw e2;
          prof={...prof,avatar_url:url};paint();msg('تم تحديث الصورة',true);
        }catch(x){msg('تعذّر رفع الصورة (تأكد من تنفيذ ملف SQL)')}
      };
      $('#avr').onclick=async()=>{
        try{
          const {error}=await sb.from('profiles').update({avatar_url:null}).eq('id',user.id);if(error)throw error;
          try{await sb.storage.from('avatars').remove([user.id+'/avatar.jpg'])}catch(x){}
          prof={...prof,avatar_url:null};paint();msg('تمت إزالة الصورة',true);
        }catch(x){msg('تعذّرت الإزالة')}
      };
    }
    $('#ss').onclick=async()=>{
      if(user){
        const un=$('#un2').value.trim(),dn=$('#dn2').value.trim();
        if(!/^\S{3,20}$/.test(un)){msg('اسم المستخدم من 3 إلى 20 حرفاً بدون مسافات');return}
        const patch={username:un,display_name:dn||null};
        const {error}=await sb.from('profiles').update(patch).eq('id',user.id);
        if(error){msg(error.code==='23505'?'اسم المستخدم محجوز، جرّب غيره':'تعذّر الحفظ');return}
        prof={...prof,...patch};renderAcct();
      }
      S.remind={on:$('#rm').checked,time:$('#rt2').value||'20:00',last:''};save();
      if(S.remind.on&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission();
      closeModal();say('تم الحفظ');
    };
  });
}

/* ---- deep links: ?team=CODE / ?ch=CODE ---- */
let pj=null;try{pj=JSON.parse(localStorage.getItem('trkiz.join'))}catch(e){}
(function(){const q=new URLSearchParams(location.search),t=q.get('team'),c=q.get('ch'),r=q.get('ref');
  if(t||c){pj={t:t?'team':'ch',c:(t||c).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12)};try{localStorage.setItem('trkiz.join',JSON.stringify(pj))}catch(e){}}
  if(r){try{localStorage.setItem('trkiz.ref',r.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12))}catch(e){}}
  if(t||c||r)history.replaceState(null,'',location.pathname)})();
function handlePendingJoin(){
  if(!pj||!user)return;const j=pj;pj=null;try{localStorage.removeItem('trkiz.join')}catch(e){}
  confirmBox(`<b>${j.t==='team'?'الانضمام إلى فريق':'الانضمام إلى تحدٍّ'}</b><p class="mut">الرمز: <span dir="ltr">${esc(j.c)}</span></p>`,async()=>{
    try{await rpc(j.t==='team'?'join_team':'join_challenge',{p_code:j.c});say('تم الانضمام');go('friends')}catch(e){say(errMsg(e))}
  },'انضم');
}

/* ---- progress: streak, XP, level, badges, weekly summary ---- */
async function loadProgress(){
  const rows=await rpc('my_daily',{p_days:400}),map={},subj=new Set();let total=0,dawn=0;
  rows.forEach(r=>{map[r.day]=(map[r.day]||0)+r.seconds;total+=r.seconds;dawn+=r.dawn_seconds;if(r.subject)subj.add(r.subject)});
  const xp=Math.floor(total/60),vals=Object.values(map);
  let sh=[];try{sh=await rpc('my_shield_days')||[]}catch(e){}const smap={...map};sh.forEach(d=>{smap[d]=Math.max(smap[d]||0,STREAK_MIN)});P={rows,map,total,dawn,shields:sh,streak:streakOf(smap),best:bestOf(smap),maxDay:Math.max(0,...vals),days:vals.filter(v=>v>=STREAK_MIN).length,subjects:subj.size,lvl:Math.floor(Math.sqrt(xp/25))+1};return P;
}
function streakOf(map){
  let k=dayKey(),n=0;if((map[k]||0)<STREAK_MIN)k=shift(k,-1);
  while((map[k]||0)>=STREAK_MIN){n++;k=shift(k,-1)}return n;
}
function bestOf(map){
  const ks=Object.keys(map).filter(k=>map[k]>=STREAK_MIN).sort();let best=0,run=0,prev=null;
  ks.forEach(k=>{run=prev&&shift(prev,1)===k?run+1:1;prev=k;if(run>best)best=run});return best;
}
const BADGES=[ /* [id, emoji, name, description, test] */
  ['first','🌱','أول خطوة','5 دقائق تركيز',p=>p.total>=300],
  ['h1','⏳','ساعة أولى','ساعة تركيز واحدة',p=>p.total>=3600],
  ['h10','⏱️','10 ساعات','10 ساعات تركيز',p=>p.total>=36000],
  ['h25','🎯','25 ساعة','25 ساعة تركيز',p=>p.total>=90000],
  ['h50','📚','50 ساعة','50 ساعة تركيز',p=>p.total>=180000],
  ['h100','🏆','100 ساعة','100 ساعة تركيز',p=>p.total>=360000],
  ['h250','🚀','250 ساعة','250 ساعة تركيز',p=>p.total>=900000],
  ['h500','👑','500 ساعة','500 ساعة تركيز',p=>p.total>=1800000],
  ['h1000','💎','ألف ساعة','1000 ساعة تركيز',p=>p.total>=3600000],
  ['s3','🔥','3 أيام','3 أيام متتالية',p=>p.best>=3],
  ['s7','🔥','أسبوع كامل','7 أيام متتالية',p=>p.best>=7],
  ['s14','⚡','أسبوعان','14 يوماً متتالية',p=>p.best>=14],
  ['s30','🌟','شهر كامل','30 يوماً متتالية',p=>p.best>=30],
  ['s60','🌠','شهران','60 يوماً متتالية',p=>p.best>=60],
  ['s100','☄️','100 يوم','100 يوم متتالية',p=>p.best>=100],
  ['d2','💪','يوم قوي','ساعتان تركيز في يوم واحد',p=>p.maxDay>=7200],
  ['d4','🦾','يوم خارق','4 ساعات تركيز في يوم واحد',p=>p.maxDay>=14400],
  ['d6','🧠','ماراثون','6 ساعات تركيز في يوم واحد',p=>p.maxDay>=21600],
  ['a10','📅','10 أيام ناجحة','10 أيام بلغت 10 دقائق فأكثر',p=>p.days>=10],
  ['a30','🗓️','30 يوماً ناجحاً','30 يوماً بلغت 10 دقائق فأكثر',p=>p.days>=30],
  ['a100','🏅','100 يوم ناجح','100 يوم بلغت 10 دقائق فأكثر',p=>p.days>=100],
  ['dawn','🌅','مذاكر الفجر','جلسة بين 4 و6 صباحاً',p=>p.dawn>0],
  ['sub3','🗂️','متعدد المواد','ذاكرت 3 مواد مختلفة',p=>p.subjects>=3],
  ['l5','⭐','المستوى 5','وصلت إلى المستوى 5',p=>p.lvl>=5],
  ['l10','🎖️','المستوى 10','وصلت إلى المستوى 10',p=>p.lvl>=10],
  ['inv1','🤝','داعٍ','دعوت صديقاً بنجاح',p=>p.refs>=1],
  ['inv5','🎉','سفير','دعوت 5 أصدقاء',p=>p.refs>=5]
];
async function pageProgress(){
  const el=$('#pg-progress');if(gate(el,'تقدّمك'))return;
  if(!P){el.innerHTML=loadingCard;try{await loadProgress()}catch(e){errCard(el,e);return}}
  if(S.nav!=='progress')return;renderProgress(el);
}
function renderProgress(el){
  if(!P||!el)return;
  const xp=Math.floor(P.total/60),lvl=Math.floor(Math.sqrt(xp/25))+1,lo=(lvl-1)**2*25,hi=lvl**2*25,lp=Math.round((xp-lo)/(hi-lo)*100);
  const today=P.map[dayKey()]||0,tp=Math.min(100,Math.round(today/STREAK_MIN*100)),need=Math.ceil((STREAK_MIN-today)/60);
  const ws=shift(dayKey(),-new Date().getDay());
  const days=[0,1,2,3,4,5,6].map(i=>({k:shift(ws,i),v:P.map[shift(ws,i)]||0,i}));
  const tw=days.reduce((a,d)=>a+d.v,0),lw=[0,1,2,3,4,5,6].reduce((a,i)=>a+(P.map[shift(ws,i-7)]||0),0);
  const act=days.filter(d=>d.v>=STREAK_MIN).length,mx=Math.max(1800,...days.map(d=>d.v));
  const bs={};P.rows.filter(r=>r.day>=ws&&r.day<=shift(ws,6)).forEach(r=>bs[r.subject]=(bs[r.subject]||0)+r.seconds);
  const top=Object.entries(bs).sort((a,b)=>b[1]-a[1])[0];
  const delta=!lw?'أول أسبوع لك':tw>=lw?`+${hm(tw-lw)} عن الأسبوع الماضي`:`−${hm(lw-tw)} عن الأسبوع الماضي`;
  const bc=bctx(),got=allBadges().filter(b=>hasBadge(b,bc)),lock=allBadges().filter(b=>!hasBadge(b,bc));
  el.innerHTML=`
  <div class="two2">
    <div class="card hero">
      <div class="ring" style="--p:${tp}"><div><span class="fl">🔥</span><span class="n">${P.streak}</span></div></div>
      <div>
        <h3>${P.streak?`ستريك ${P.streak} ${P.streak<11?'أيام':'يوماً'}`:'ابدأ ستريكك اليوم'}</h3>
        <div>${today>=STREAK_MIN?'أنجزت يومك. حافظت على السلسلة 👏':`ذاكر ${need} ${need<11?'دقائق':'دقيقة'} أخرى اليوم ${P.streak?'لتحافظ على السلسلة':'لتبدأ السلسلة'}.`}</div>
        <div class="mut" style="margin-top:6px">اليوم الناجح = 10 دقائق تركيز · أطول سلسلة لك: ${P.best}</div>
      </div>
    </div>
    <div class="card">
      <h3>المستوى ${lvl}</h3>
      <div class="row"><span class="big sm">${xp}</span><span class="mut">نقطة XP · كل دقيقة تركيز = نقطة</span></div>
      <div class="bar tall"><i style="width:${lp}%"></i></div>
      <div class="mut" style="margin-top:6px">باقي ${hi-xp} نقطة للمستوى ${lvl+1}</div>
    </div>
  </div>
  <div class="card">
    <h3>ملخص هذا الأسبوع</h3>
    <div class="row"><span class="big sm">${hm(tw)}</span><span class="mut">${delta}</span></div>
    <div class="mut">${act} ${act<11?'أيام':'يوماً'} ناجحة${top?` · أكثر مادة: ${esc(top[0])} (${hm(top[1])})`:''}</div>
    <div class="wk">${days.map(d=>`<div class="${d.v>=STREAK_MIN?'on':''} ${d.k===dayKey()?'today':''}"><i style="height:${Math.max(4,Math.round(d.v/mx*100))}%"></i><span>${WD[d.i]}</span></div>`).join('')}</div>
  </div>
  <div class="card">
    <h3>الشارات <span class="mut">${got.length} / ${allBadges().length}</span></h3>
    <div class="badges">${[...got,...lock].map(b=>{const g=hasBadge(b,bc);return`<div class="bd ${g?'got':'lock'}"><span class="e">${b[1]}</span><b>${esc(b[2])}</b><span class="mut">${esc(b[3])}</span></div>`}).join('')}</div>
  </div>`;
}
function renderStrip(){
  const el=$('#strip');
  if(!sb||!user||!P||S.nav!=='study'){el.hidden=true;return}
  const today=P.map[dayKey()]||0,risk=P.streak>0&&today<STREAK_MIN;
  el.hidden=false;el.className='strip'+(risk&&new Date().getHours()>=17?' warn':'');
  el.innerHTML=`<span>🔥 <b>${P.streak}</b> ${P.streak<11?'أيام':'يوماً'}</span><span>اليوم: ${Math.floor(today/60)} / 10 د</span><span class="sp"></span><button id="sp">تقدّمي</button>`;
  $('#sp').onclick=()=>go('progress');
}

/* ---- league ---- */
async function pageLeague(){
  const el=$('#pg-league');if(gate(el,'الدوري الأسبوعي'))return;
  el.innerHTML=loadingCard;
  let r;try{r=await rpc('join_league')}catch(e){errCard(el,e);return}
  if(S.nav!=='league')return;
  const n=r.members.length,t=TIERS[r.tier]||TIERS[0],left=Math.max(0,Math.ceil((new Date(r.week_end+'T23:59:59Z')-Date.now())/864e5));
  el.innerHTML=`<div class="card">
    <div class="tier"><span class="t-e">${t[0]}</span><div><h3 style="margin:0">الدوري ${t[1]}</h3><div class="mut">ينتهي الأسبوع بعد ${left} ${left<11?'أيام':'يوماً'} · ${n} ${n<11?'متنافسين':'متنافساً'}</div></div></div>
    <div class="lbs">${r.members.map((m,i)=>{
      const z=n>=10&&i<5?'up':(n>=10&&i>=n-5?'down':(n<10&&i<5&&n>1?'up':''));
      return`<div class="lb ${m.me?'me':''} ${z}"><span class="rk">${i+1}</span>${avHtml(m)}<span class="nm"${pfAttr(m)}>${nameHtml(m)}${m.me?' <span class="mut">(أنت)</span>':''}</span><span class="zi">${z==='up'?'▲':z==='down'?'▼':''}</span><span class="mn">${hm(m.minutes*60)}</span></div>`}).join('')}</div>
    <div class="legend mut"><span>أول 5 يصعدون الأسبوع القادم</span><span class="dn">آخر 5 ينزلون (إن كان العدد 10 فأكثر)</span></div>
    <p class="mut">من ذاكر أقل من 10 دقائق في الأسبوع ينزل مستوى. الترتيب بدقائق التركيز الفعلية من المؤقت.</p>
  </div>`;bindProfiles(el);
}

/* ---- friends: team goal + friend challenges ---- */
const board=ms=>'<div class="lbs">'+ms.map((m,i)=>`<div class="lb ${m.me?'me':''}"><span class="rk">${i+1}</span>${avHtml(m)}<span class="nm"${pfAttr(m)}>${nameHtml(m)}${m.me?' <span class="mut">(أنت)</span>':''}</span><span class="mn">${hm(m.minutes*60)}</span></div>`).join('')+'</div>';
const inviteLink=(k,c)=>location.origin+location.pathname+'?'+k+'='+c;
async function act(btn,fn){btn.disabled=true;try{await fn()}catch(e){say(errMsg(e))}btn.disabled=false}
async function pageFriends(){
  const el=$('#pg-friends');if(gate(el,'الفرق والتحديات'))return;
  el.innerHTML=loadingCard;
  let team,chs;try{[team,chs]=await Promise.all([rpc('my_team'),rpc('my_challenges'),loadProfile()])}catch(e){errCard(el,e);return}
  if(S.nav!=='friends')return;renderAcct();
  let h='<div class="card row" id="msghint"><span style="font-size:26px">💬</span><span class="mut" style="flex:1">طلبات الصداقة والمحادثات والمجموعات صارت في زر 💬 أسفل الصفحة.</span><button class="btn s" id="msgh">افتح الرسائل</button></div>'+refCard()+'<div class="two2"><div class="card"><h3>👥 فريقك</h3>';
  if(team){
    const goal=team.goal_hours*60,tot=team.members.reduce((a,m)=>a+m.minutes,0),p=Math.min(100,Math.round(tot/goal*100));
    h+=`<div class="row"><b style="font-size:20px" data-notr>${esc(team.name)}</b><span class="sp"></span><button class="btn g s" data-copy="${esc(inviteLink('team',team.code))}">نسخ رابط الدعوة</button></div>
      <div class="mut">رمز الفريق: <b dir="ltr">${esc(team.code)}</b></div>
      <div class="row" style="margin-top:12px"><span class="big sm">${p}%</span><span class="mut">${hm(tot*60)} من ${team.goal_hours} ساعة هذا الأسبوع</span></div>
      <div class="bar tall"><i style="width:${p}%"></i></div>${board(team.members)}
      <button class="btn g s" id="lv" style="margin-top:14px">مغادرة الفريق</button>`;
  }else{
    h+=`<p class="mut">اجمعوا ساعات المذاكرة معاً نحو هدف أسبوعي مشترك.</p>
      <div class="cho"><b>إنشاء فريق</b><div class="row" style="margin-top:8px"><input id="f-tn" placeholder="اسم الفريق" maxlength="30" style="flex:1"><input id="f-tg" type="number" min="1" max="500" value="10" style="width:84px" aria-label="ساعات أسبوعياً"><span class="mut">ساعة/أسبوع</span><button class="btn" id="f-tc">إنشاء</button></div></div>
      <div class="cho"><b>الانضمام برمز</b><div class="row" style="margin-top:8px"><input id="f-tj" dir="ltr" placeholder="الرمز" maxlength="6" style="flex:1"><button class="btn" id="f-tjb">انضمام</button></div></div>`;
  }
  h+='</div><div class="card"><h3>⚔️ تحدّي صديق</h3>';
  if(chs.length)h+=chs.map(c=>{const over=c.ends<dayKey(new Date(Date.now()));return`<div class="cho"><div class="row"><b data-notr>${esc(c.title)}</b><span class="mut">${over?'انتهى':'ينتهي '+esc(c.ends)}</span><span class="sp"></span><button class="btn g s" data-copy="${esc(inviteLink('ch',c.code))}">نسخ الدعوة</button></div>${board(c.members)}</div>`}).join('');
  else h+='<p class="mut">تنافسوا في عدد دقائق التركيز خلال فترة محددة. أنشئ تحدياً وأرسل الرابط لصديقك.</p>';
  h+=`<div class="cho"><b>تحدٍّ جديد</b><div class="row" style="margin-top:8px"><input id="f-cn" placeholder="اسم التحدي" maxlength="40" style="flex:1"><select id="f-cd" aria-label="المدة"><option value="3">3 أيام</option><option value="7" selected>7 أيام</option><option value="14">14 يوماً</option></select><button class="btn" id="f-cc">إنشاء</button></div></div>
    <div class="cho"><b>الانضمام برمز</b><div class="row" style="margin-top:8px"><input id="f-cj" dir="ltr" placeholder="الرمز" maxlength="6" style="flex:1"><button class="btn" id="f-cjb">انضمام</button></div></div></div></div>`;
  el.innerHTML=h;bindProfiles(el);if($('#rsh'))$('#rsh').onclick=()=>navigator.share({title:tt('تركيز'),text:tt('ذاكر معي على «تركيز» واربح عملات')+' 🎯',url:$('#rl').value}).catch(()=>{});
  $$('[data-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);say('تم نسخ الرابط')}catch(e){prompt(tt('انسخ الرابط:'),b.dataset.copy)}});
  const mh=$('#msgh');if(mh)mh.onclick=()=>msgOpen();
  const again=()=>pageFriends();
  if(team)$('#lv').onclick=()=>confirmBox('<b>مغادرة الفريق؟</b>',()=>act($('#lv'),async()=>{await rpc('leave_team');again()}),'غادر');
  else{
    $('#f-tc').onclick=e=>act(e.target,async()=>{const c=await rpc('create_team',{p_name:$('#f-tn').value,p_goal_hours:+$('#f-tg').value||10});say('تم إنشاء الفريق · الرمز '+c);again()});
    $('#f-tjb').onclick=e=>act(e.target,async()=>{await rpc('join_team',{p_code:$('#f-tj').value});say('انضممت للفريق');again()});
  }
  $('#f-cc').onclick=e=>act(e.target,async()=>{const c=await rpc('create_challenge',{p_title:$('#f-cn').value,p_days:+$('#f-cd').value});say('تم إنشاء التحدي · الرمز '+c);again()});
  $('#f-cjb').onclick=e=>act(e.target,async()=>{await rpc('join_challenge',{p_code:$('#f-cj').value});say('انضممت للتحدي');again()});
}
/* =====================================================
   مساحة كل حساب · الملفات الشخصية · الإحالة · المتجر · عارض PDF
   ===================================================== */
const REF_INV=50,REF_NEW=20; /* يجب أن تطابق دالة claim_referral في SQL */

/* ---- كل حساب له مواده: عند الدخول/الخروج نبدّل المساحة المحلية ---- */
function setSpace(id){
  try{if(id)localStorage.setItem(LU,id);else localStorage.removeItem(LU)}catch(e){}
  const k=ukey(id);if(k===curKey)return false;
  clearTimeout(st);
  S.subs.forEach(s=>s.tm&&(s.tm.run=false));
  try{localStorage.setItem(curKey,JSON.stringify(S))}catch(e){} /* احفظ مواد الحساب السابق كما هي */
  curKey=k;S=readState(k);
  pend.sec=0;pdfDestroy();stageFsOff();
  killFrame();fvKey='';
  if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null}
  $('#fv').innerHTML='';$('#vl').innerHTML='';
  closeModal();renderNav();render();
  return true;
}

/* ---- ملف شخصي لحساب آخر (من الدوري/الفرق) ---- */
const pfAttr=m=>m&&(m.user||m.name)?` data-pf="${esc(m.user||m.name)}" data-me="${m.me?1:0}"`:'';
const bindProfiles=el=>el.querySelectorAll('[data-pf]').forEach(e=>e.onclick=()=>showProfile(e.dataset.pf,e.dataset.me==='1'));
async function showProfile(un,isMe){
  if(!un||un===ANON){say('هذا الحساب خاص');return}
  openModal('<div class="mut" style="text-align:center;padding:20px 0">جارٍ التحميل…</div>');
  let p=null;
  try{p=await rpc('public_profile_full',{p_username:un})}catch(e){}
  if(!p){try{p=isMe&&prof?{...prof,badges:earned()}:await rpc('public_profile',{p_username:un})}catch(e){}}
  const card=$('#ov .modal:not(.out) .card');if(!card)return;
  if(!p){card.innerHTML='<p style="text-align:center">تعذّر عرض هذا الملف.</p><button class="btn g wide" id="pc">إغلاق</button>';$('#pc').onclick=closeModal;return}
  const ids=p.badges||[],admB=p.admin_badges||[],hidB=p.hidden_badges||[];
  const list=allBadges().filter(b=>!hidB.includes(b[0])&&(ids.includes(b[0])||admB.includes(b[0])));
  const t=TIERS[p.tier]||TIERS[0];
  let chatAction='';
  if(!isMe&&user){
    if(p.rel==='friends')chatAction=`<button class="btn wide" id="pf-chat" style="margin-top:10px">💬 محادثة مباشرة (شات)</button>`;
    else if(p.rel==='sent')chatAction=`<button class="btn g wide" disabled style="margin-top:10px">⏳ بانتظار قبول الصداقة لفتح الشات</button>`;
    else if(p.rel==='received')chatAction=`<button class="btn wide" id="pf-acc" style="margin-top:10px">✅ قبول الصداقة وبدء الشات</button>`;
    else chatAction=`<button class="btn o wide" id="pf-add" style="margin-top:10px">➕ أضف صديقاً لفتح الشات</button>`;
  }
  card.innerHTML=`<div class="pf">${avHtml(p,'xl')}<h3>${nameHtml(p,p.display_name||p.username)} ${p.is_admin?'<span class="tg">مشرف</span>':''}</h3><div class="mut" dir="ltr">@${esc(p.username)} · ${t[0]} ${t[1]}</div></div>
    <div class="pf-stats">
      <div><b>${p.level||1}</b><span class="mut">المستوى (${p.xp||0} XP)</span></div>
      <div><b>${hm((p.total_minutes||0)*60)}</b><span class="mut">وقت الدراسة</span></div>
      <div><b>${p.coins!=null?p.coins:0}</b><span class="mut">العملات</span></div>
    </div>
    ${chatAction}
    <div class="mut" style="text-align:center;margin:12px 0 6px">🏅 ${list.length} من ${allBadges().length} شارة</div>
    ${list.length?`<div class="badges pb">${list.map(b=>`<div class="bd got" title="${esc(b[3])}"><span class="e">${b[1]}</span><b>${esc(b[2])}</b></div>`).join('')}</div>`:'<p class="mut" style="text-align:center">لا توجد شارات بعد.</p>'}
    <button class="btn g wide" id="pc" style="margin-top:14px">إغلاق</button>`;
  $('#pc').onclick=closeModal;
  if($('#pf-chat'))$('#pf-chat').onclick=()=>{closeModal();M.chat={kind:'dm',ref:p.username,title:p.display_name||p.username};msgOpen('chat')};
  if($('#pf-add'))$('#pf-add').onclick=async()=>{try{const r=await rpc('friend_request',{p_user:p.username});say(r==='accepted'?'أصبحتما صديقين 🎉':'تم إرسال طلب الصداقة');showProfile(p.username,false)}catch(e){say(errMsg(e))}};
  if($('#pf-acc'))$('#pf-acc').onclick=async()=>{try{await rpc('friend_respond',{p_user:p.username,p_accept:true});say('أصبحتما صديقين 🎉');showProfile(p.username,false)}catch(e){say(errMsg(e))}};
}

/* ---- صورة الملف الشخصي: قص مربع + تصغير 256px ---- */
function toAvatar(file){return new Promise((res,rej)=>{
  const img=new Image(),u=URL.createObjectURL(file);
  img.onload=()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;
    const m=Math.min(img.width,img.height),sx=(img.width-m)/2,sy=(img.height-m)/2;
    c.getContext('2d').drawImage(img,sx,sy,m,m,0,0,n,n);URL.revokeObjectURL(u);
    c.toBlob(b=>b?res(b):rej(),'image/jpeg',.86)};
  img.onerror=()=>{URL.revokeObjectURL(u);rej()};img.src=u})}

/* ---- رابط الإحالة والعملات ---- */
function refCard(){
  if(!prof||!prof.ref_code||FLAGS.referral_on==='false')return'';const RI=FLAGS.ref_inviter||REF_INV,RN=FLAGS.ref_new||REF_NEW;
  const link=location.origin+location.pathname+'?ref='+prof.ref_code,n=prof.ref_count||0;
  return`<div class="card refc"><div class="row" style="flex-wrap:nowrap"><div style="font-size:38px">🎁</div><div><h3 style="margin:0 0 4px">ادعُ أصدقاءك واربح عملات</h3><div class="mut">كل صديق يسجّل عبر رابطك: تربح <b>${RI}</b> ${COIN} ويربح هو <b>${RN}</b> ${COIN}.</div></div></div>
    <div class="row" style="margin-top:12px"><input id="rl" readonly dir="ltr" value="${esc(link)}" style="flex:1" aria-label="رابط الإحالة" onfocus="this.select()"><button class="btn" data-copy="${esc(link)}">نسخ</button>${navigator.share?'<button class="btn g" id="rsh">مشاركة</button>':''}</div>
    <div class="mut" style="margin-top:8px">أصدقاء دعوتهم: <b>${n}</b> · رصيدك: <b>${COIN} ${prof.coins||0}</b></div></div>`;
}
async function claimRef(){
  const c=refPending();if(!c||!user)return;
  try{const n=await rpc('claim_referral',{p_code:c});say(`🎉 حصلت على ${n} عملة هدية`)}
  catch(e){if(/fetch|network/i.test((e&&e.message)||''))return} /* أخطاء الشبكة: نعيد المحاولة لاحقاً */
  try{localStorage.removeItem('trkiz.ref')}catch(e){}
  await loadProfile();renderAcct();if(S.nav==='friends')pageFriends();
}

/* =====================================================
   المتجر · العناصر · المكافآت · الأصوات · وضع التركيز
   ===================================================== */
const KINDS_EQ=['frame','color','title','theme','sound','alert','coin_icon'];
const KIND_TAB={frame:'look',color:'look',title:'look',coin_icon:'look',theme:'bg',shield:'study',slot:'study',focus:'study',sound:'study',alert:'study',boost:'comp',badge:'comp',mystery:'comp'};
const SHOP_TABS=[['all','الكل'],['look','المظهر'],['bg','الخلفيات'],['study','الدراسة'],['comp','التنافس'],['bag','حقيبتي']];
const ICONS={
  ci_gem:'<svg class="ci" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6 54 24 32 58 10 24Z" fill="#5eead4" stroke="#0f766e" stroke-width="3" stroke-linejoin="round"/><path d="M23 24 32 6l9 18Z" fill="#a7f3d0"/><path d="M10 24h44M23 24l9 34 9-34" fill="none" stroke="#0f766e" stroke-width="2"/></svg>',
  ci_star:'<svg class="ci" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#f2a03d" stroke="#9a5412" stroke-width="2"/><circle cx="32" cy="32" r="24" fill="#ffd166" stroke="#9a5412"/><path d="M32 14l5.4 11 12.1 1.8-8.8 8.5 2.1 12.1L32 41.7 21.2 47.4l2.1-12.1-8.8-8.5L26.6 25z" fill="#b45309"/></svg>'
};
let shopTab='all';
const owns=id=>!!(INV&&INV.items&&INV.items[id]>0);
const qtyOf=id=>(INV&&INV.items&&INV.items[id])||0;
const eqId=k=>(INV&&INV.equipped&&INV.equipped[k])||(prof&&prof.equipped&&prof.equipped[k])||'';
const maxSubs=()=>MAXS+qtyOf('slot');

async function loadShop(){
  try{const c=await rpc('list_shop');SHOP={};(c||[]).forEach(i=>SHOP[i.id]=i)}catch(e){}
  if(user){try{const v=await rpc('my_inventory');if(v){INV=v;if(prof){prof.coins=v.coins;prof.equipped=v.equipped||{}}}}catch(e){}}
  applyEquip();
}
/* الخلفية/العملة/وضع التركيز تتطبق مباشرة */
function applyEquip(){
  const th=user?eqId('theme'):'',root=document.documentElement;
  if(th)root.dataset.skin=th;else delete root.dataset.skin;
  try{if(th)localStorage.setItem('trkiz.skin',th);else localStorage.removeItem('trkiz.skin')}catch(e){}
  COIN=(user&&ICONS[eqId('coin_icon')])||COIN0;
  const fb=$('#fmb');if(fb)fb.hidden=false;
  if(!(user&&owns('fm_focus')))fmOff();
  renderAcct();renderBar();
}
function previewSkin(id){
  document.documentElement.dataset.skin=id;
  let b=$('#pvb');if(!b){b=document.createElement('div');b.id='pvb';b.className='pvb';document.body.appendChild(b)}
  b.innerHTML='<span>👁 معاينة الخلفية</span><button class="btn s">إنهاء</button>';
  const end=()=>{clearTimeout(b._t);b.remove();applyEquip()};
  b.querySelector('button').onclick=end;clearTimeout(b._t);b._t=setTimeout(end,9000);
}

/* ---- مكافآت: درع الستريك + المكافأة اليومية + الإنجازات ---- */
let lastSync=0;
async function syncRewards(force){
  if(!user)return false;const now=Date.now();if(!force&&now-lastSync<300000)return false;lastSync=now;
  try{
    const r=await rpc('daily_sync',{p_tz:TZ});if(!r)return false;
    if(prof&&r.coins!=null)prof.coins=r.coins;
    const parts=[];let gain=(r.daily||0);
    if(r.daily)parts.push('مكافأة اليوم +'+r.daily);
    (r.milestones||[]).forEach(m=>{gain+=m.coins;parts.push('إنجاز +'+m.coins)});
    if(r.shield_used)parts.push('🛡️ الدرع حمى ستريكك');
    if(parts.length)say('🎁 '+parts.join(' · '));
    renderAcct();return !!r.shield_used;
  }catch(e){return false}
}

/* ---- صفحة المتجر ---- */
async function pageShop(){
  const el=$('#pg-shop');
  if(!Object.keys(SHOP).length)await loadShop();
  if(S.nav!=='shop')return;
  drawShop(el);
  if(user)loadShop().then(()=>{if(S.nav==='shop')drawShop(el)});
}
function shopPrev(i){
  const d=i.data||{},me={display_name:dname(prof)||'أنت',avatar_url:prof&&prof.avatar_url};
  if(i.kind==='frame')return avHtml({...me,frame:i.id},'lg');
  if(i.kind==='color')return`<b class="nc ${i.id}" style="font-size:22px">${esc(dname(prof)||'اسمك')}</b>`;
  if(i.kind==='title')return`<div><b>${esc(dname(prof)||'اسمك')}</b><div><span class="ttl">${esc(d.text||'')}</span></div></div>`;
  if(i.kind==='theme'){const w=d.sw||[];return`<div class="swatch" style="background:linear-gradient(135deg,${w[0]||'#222'},${w[1]||'#444'} 60%,${w[2]||w[1]||'#666'})"><span>${d.emoji||''}</span></div>`}
  if(i.kind==='coin_icon'&&ICONS[i.id])return ICONS[i.id].replace('class="ci"','class="ci big"');
  return`<span class="emo">${d.emoji||'🎁'}</span>`;
}
function shopCard(i){
  const q=qtyOf(i.id),cons=['shield','slot','boost'].includes(i.kind),own=q>0,mx=(i.data&&i.data.max)||(cons?99:1);
  const eqable=KINDS_EQ.includes(i.kind),eq=eqable&&eqId(i.kind)===i.id;
  let btn='',extra='';
  if(eqable&&own)btn=eq?`<button class="btn g" data-un="${i.kind}">✓ مُجهّز · إزالة</button>`:`<button class="btn" data-eq="${i.id}">تجهيز</button>`;
  else if((i.kind==='focus'||i.kind==='badge')&&own)btn='<span class="ok">✓ مملوك</span>';
  else btn=`<button class="btn o" data-buy="${i.id}" ${q>=mx&&i.kind!=='mystery'?'disabled':''}>${i.kind==='mystery'?'افتح · ':'شراء · '}${COIN}${i.price}</button>`;
  if(i.kind==='theme'&&!eq)extra=`<button class="btn g s" data-pv="${i.id}">معاينة</button>`;
  if(i.kind==='boost'&&own)extra=`<button class="btn g s" data-use="${i.id}">استخدام (${q})</button>`;
  const note=cons&&own?`<div class="mut">${i.kind==='slot'?'أضفت':'عندك'} ×${q}</div>`:'';
  return`<div class="card shi ${eq?'eq':''}"><div class="shp">${shopPrev(i)}</div><b>${esc(i.name)}</b>${i.active?'':' <span class="tg red">مخفي</span>'}<div class="mut">${esc(i.descr)}</div>${note}<div class="row" style="justify-content:center">${btn}${extra}</div></div>`;
}
function drawShop(el){
  const items=Object.values(SHOP).filter(i=>i.active||adm());
  const list=items.filter(i=>shopTab==='all'||(shopTab==='bag'?owns(i.id):KIND_TAB[i.kind]===shopTab));
  const coins=user&&prof&&prof.coins!=null?prof.coins:null,ri=FLAGS.ref_inviter||REF_INV;
  el.innerHTML=`<div class="card shophd"><div class="row"><div><h3 style="margin:0">🛍️ المتجر</h3><div class="mut">اصرف عملاتك على مظهر وأدوات تميّزك</div></div><span class="sp"></span>${coins!=null?`<div class="bal">${COIN}<b>${coins}</b></div>`:'<button class="btn" id="shl">سجّل الدخول للشراء</button>'}</div>
    <details class="earn"><summary>💡 كيف أربح عملات؟</summary><ul>
      <li>⏱ <b>كل نصف ساعة تركيز</b>: +5 وصندوق مكافأة عشوائي 🎁</li>
      <li>🎁 <b>مكافأة يومية</b> عند بلوغ 10 دقائق: 10 + 2 لكل يوم ستريك (حتى 15) + 50 كل 7 أيام متتالية</li>
      <li>🏅 <b>إنجازات</b>: ساعات التركيز (1، 10، 25 … 1000) وأيام الستريك (3 … 100)</li>
      <li>🏆 <b>الدوري</b>: +40 عند الصعود، و+100 للمركز الأول (في مجموعات من 5 فأكثر)</li>
      <li>🤝 <b>دعوة صديق</b>: +${ri}</li></ul></details>
    <div class="tabs shtabs">${SHOP_TABS.map(t=>`<button class="tab ${shopTab===t[0]?'on':''}" data-st="${t[0]}">${t[1]}</button>`).join('')}</div></div>
    <div class="shopg">${list.map(shopCard).join('')||'<div class="card empty mut" style="grid-column:1/-1">لا شيء هنا بعد</div>'}</div>`;
  el.onclick=e=>{
    const b=e.target.closest('[data-buy],[data-eq],[data-un],[data-use],[data-pv],[data-st],#shl');if(!b)return;
    if(b.id==='shl')return authModal();
    if(b.dataset.st){shopTab=b.dataset.st;return drawShop(el)}
    if(b.dataset.pv)return previewSkin(b.dataset.pv);
    if(!user)return authModal();
    if(b.dataset.buy)act(b,()=>shopBuy(b.dataset.buy));
    else if(b.dataset.eq)act(b,async()=>{const it=SHOP[b.dataset.eq];await rpc('equip_item',{p_slot:it.kind,p_item:it.id});await loadShop();drawShop(el)});
    else if(b.dataset.un)act(b,async()=>{await rpc('equip_item',{p_slot:b.dataset.un,p_item:''});await loadShop();drawShop(el)});
    else if(b.dataset.use)act(b,async()=>{const n=await rpc('use_boost',{p_item:b.dataset.use});await loadShop();say(`⚡ تمت الإضافة · مكافأتك هذا الأسبوع ${n} دقيقة`);drawShop(el)});
  };
}
async function shopBuy(id){
  const it=SHOP[id],r=await rpc('buy_item',{p_item:id});
  await loadShop();
  if(it.kind==='mystery')boxReveal(r.result||{});
  else say(KINDS_EQ.includes(it.kind)?'✨ تم الشراء وتفعيله فوراً':'✅ تم الشراء');
  drawShop($('#pg-shop'));
}
function boxReveal(r){
  let big,txt;
  if(r.type==='coins'){big=`<span class="emo">${COIN}</span>`;txt=`ربحت ${r.coins} عملة`}
  else{const it=SHOP[r.item]||{name:r.item,data:{}};big=`<span class="emo">${(it.data&&it.data.emoji)||'🎁'}</span>`;txt=`ربحت: ${it.name}${r.rare?' · نادر جداً 🌟':''}`}
  openModal(`<div class="boxr"><div class="boxi" id="bxi">🎁</div><div class="boxp" id="bxp" hidden>${big}<h3>${esc(txt)}</h3></div><button class="btn wide" id="bxo" style="margin-top:12px">رائع</button></div>`,()=>{
    $('#bxo').onclick=closeModal;
    setTimeout(()=>{const a=$('#bxi');if(!a)return;a.classList.add('open');setTimeout(()=>{const p=$('#bxp');if(!p||!$('#bxi'))return;$('#bxi').hidden=true;p.hidden=false;p.classList.add('show')},650)},500);
  });
}
/* لوحة الأدمن: أسعار وإظهار عناصر المتجر */
function adminShopCard(el){
  if(!el)return;
  const rows=Object.values(SHOP).map(i=>`<div class="adsi"><span class="mut" style="flex:1;min-width:140px">${esc((i.data&&i.data.emoji)||'')} ${esc(i.name)} <span dir="ltr">(${esc(i.id)})</span></span><input type="number" min="0" value="${i.price}" data-p="${esc(i.id)}" style="width:90px"><label class="chk" style="margin:0"><input type="checkbox" data-ac="${esc(i.id)}" ${i.active?'checked':''}> نشط</label><button class="btn g s" data-sv="${esc(i.id)}">حفظ</button></div>`).join('');
  el.insertAdjacentHTML('beforeend',`<div class="card" id="ashc"><h3>🛍️ إدارة المتجر</h3><div class="adsl">${rows||'<div class="mut">لا عناصر (نفّذ supabase_shop.sql).</div>'}</div></div>`);
  $('#ashc').onclick=e=>{const b=e.target.closest('[data-sv]');if(!b)return;const id=b.dataset.sv,c=$('#ashc');
    act(b,async()=>{await rpc('admin_set_item',{p_id:id,p_price:parseInt(c.querySelector(`[data-p="${id}"]`).value,10)||0,p_active:c.querySelector(`[data-ac="${id}"]`).checked});await loadShop();say('تم الحفظ')})};
}

/* ---- أصوات المؤقت والتحكم في أصوات الدراسة (WebAudio) ---- */
const AMB={ctx:null,on:false,id:'',src:null,lfo:null,gain:null};
let ambVol=+(localStorage.getItem('trkiz.ambVol')||50)/100;
let ambPick=localStorage.getItem('trkiz.ambPick')||'';
const aCtx=()=>{const c=AMB.ctx||(AMB.ctx=new (window.AudioContext||window.webkitAudioContext)());if(c.resume)c.resume();return c};
function noiseBuf(c,brown){const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}return b}
function ambStart(id){
  try{
    const c=aCtx(),src=c.createBufferSource(),g=c.createGain();
    src.buffer=noiseBuf(c,id!=='sd_rain');src.loop=true;let lfo=null;
    if(id==='sd_rain'){const hp=c.createBiquadFilter(),lp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=900;lp.type='lowpass';lp.frequency.value=9000;src.connect(hp);hp.connect(lp);lp.connect(g)}
    else if(id==='sd_ocean'){const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;src.connect(lp);lp.connect(g);lfo=c.createOscillator();lfo.frequency.value=.09;const lg=c.createGain();lg.gain.value=.08;lfo.connect(lg);lg.connect(g.gain)}
    else{const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=id==='sd_brown'?280:500;bp.Q.value=.7;src.connect(bp);bp.connect(g);if(id!=='sd_brown'){lfo=c.createOscillator();lfo.frequency.value=.15;const lg=c.createGain();lg.gain.value=250;lfo.connect(lg);lg.connect(bp.frequency)}}
    g.gain.value=ambVol*0.25;g.connect(c.destination);src.start();if(lfo)lfo.start();
    Object.assign(AMB,{on:true,id,src,lfo,gain:g});
  }catch(e){}
}
function ambStop(){try{AMB.src&&AMB.src.stop();AMB.lfo&&AMB.lfo.stop()}catch(e){}AMB.on=false;AMB.id='';AMB.src=AMB.lfo=AMB.gain=null}
function ambSync(running){
  const id=ambPick||(user?eqId('sound'):'');
  if(running&&id){if(!AMB.on||AMB.id!==id){ambStop();ambStart(id)}}
  else if(AMB.on)ambStop();
}
function initAudioControls(){
  const sel=$('#amb-sel'),vol=$('#amb-vol');if(!sel||!vol)return;
  sel.value=ambPick;vol.value=Math.round(ambVol*100);
  sel.onchange=()=>{
    ambPick=sel.value;localStorage.setItem('trkiz.ambPick',ambPick);
    const running=S.subs.some(s=>s.tm&&s.tm.run);
    ambStop();
    if(ambPick&&running)ambStart(ambPick);
    else if(ambPick){ambStart(ambPick);setTimeout(()=>{if(!S.subs.some(s=>s.tm&&s.tm.run))ambStop()},2000)}
  };
  vol.oninput=()=>{
    ambVol=(+vol.value)/100;localStorage.setItem('trkiz.ambVol',vol.value);
    if(AMB.gain&&AMB.ctx)AMB.gain.gain.setTargetAtTime(ambVol*0.25,AMB.ctx.currentTime,0.05);
  };
}
initAudioControls();
function playAlert(){
  const id=user?eqId('alert'):'';if(!id)return beepDefault();
  const P={al_bell:[[660,0,1.6,'sine'],[1320,0,1.1,'sine'],[1980,0,.6,'sine'],[660,.8,1.6,'sine'],[1320,.8,1.1,'sine']],
    al_harp:[[523,0,.9,'sine'],[659,.18,.9,'sine'],[784,.36,.9,'sine'],[1047,.54,1.2,'sine']],
    al_arcade:[[523,0,.18,'square'],[659,.14,.18,'square'],[784,.28,.18,'square'],[1047,.42,.3,'square']]}[id];
  if(!P)return beepDefault();
  try{const c=aCtx();P.forEach(([f,t,d,ty])=>{const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.value=f;o.connect(g);g.connect(c.destination);
    const t0=c.currentTime+t;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(ty==='square'?.12:.22,t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.start(t0);o.stop(t0+d+.05)})}catch(e){beepDefault()}
}
function beep(){playAlert()}

/* ---- وضع التركيز ---- */
let fmOn=false;
function fmOff(){if(!fmOn)return;fmOn=false;document.body.classList.remove('fm');const x=$('#fmx');if(x)x.remove()}
function fmToggle(){
  if(fmOn){fmOff();return}
  if(!(user&&owns('fm_focus'))){go('shop');return}
  fmOn=true;document.body.classList.add('fm');
  const x=document.createElement('button');x.id='fmx';x.className='btn g';x.textContent='✕ خروج من وضع التركيز';x.onclick=fmOff;document.body.appendChild(x);
}

/* ---- تأثير الموجة عند الضغط على أي زر ---- */
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest&&e.target.closest('button,.btn,.chip,.tab');
  if(!b||b.disabled||b.matches('.me,.fsx,.sm,.icon,.coin'))return;
  const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,s=document.createElement('span');
  s.className='rip';s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
  b.appendChild(s);setTimeout(()=>s.remove(),650);
},{passive:true});

/* ---- ملء الشاشة للملفات (يعمل في الهاتف أيضاً) ---- */
function stageFs(st,on){if(!st)return;st.classList.toggle('fs',on);document.body.classList.toggle('nos',on);if(pdfCur)setTimeout(()=>pdfCur&&pdfCur.relayout(true),30)}
function stageFsOff(){const f=document.querySelector('.stage.fs');if(f)stageFs(f,false);document.body.classList.remove('nos')}
function wireFs(box){const st=box.querySelector('.stage'),x=box.querySelector('.fsx'),b=box.querySelector('#fsb');if(x)x.onclick=()=>stageFs(st,false);if(b)b.onclick=()=>stageFs(st,true)}

/* ---- عارض PDF (PDF.js): زوم + سحب + قرص بإصبعين + ملء الشاشة ---- */
let pdfCur=null,pdfLoad=null,pdfRz=0;
const isPdf=it=>/pdf/i.test(it.mime||'')||/\.pdf$/i.test(it.name||'');
function pdfDestroy(){if(pdfCur){try{pdfCur.destroy()}catch(e){}pdfCur=null}}
function loadPdfJs(){
  if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
  return pdfLoad||(pdfLoad=new Promise((res,rej)=>{
    const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';res(window.pdfjsLib)};
    s.onerror=()=>{pdfLoad=null;rej(new Error('pdfjs'))};document.head.appendChild(s)}));
}
async function pdfView(box,blob,key){
  const stage=box.querySelector('.stage');if(!stage)return;
  const fallback=()=>{if(fvKey!==key)return;stage.innerHTML=`<iframe src="${blobUrl}" style="flex:1"></iframe><button class="fsx" aria-label="إغلاق">✕</button>`;wireFs(box)};
  let doc;
  try{const lib=await loadPdfJs();doc=await lib.getDocument({data:new Uint8Array(await blob.arrayBuffer())}).promise}catch(e){fallback();return}
  if(fvKey!==key){try{doc.destroy()}catch(e){}return}
  stage.innerHTML=`<div class="pdfv" dir="ltr"><div class="pdft"><button class="btn g s" data-z="-" aria-label="تصغير">−</button><span class="mut zl">100%</span><button class="btn g s" data-z="+" aria-label="تكبير">+</button><button class="btn g s" data-z="0">ملائمة</button><span class="sp"></span><span class="mut pgn">1 / ${doc.numPages}</span><button class="btn g s" data-z="fs" aria-label="ملء الشاشة">⛶</button></div><div class="pdfs"><div class="pdfp"></div></div></div>`;
  const sc=stage.querySelector('.pdfs'),host=stage.querySelector('.pdfp'),zl=stage.querySelector('.zl'),pgn=stage.querySelector('.pgn');
  let z=1,gen=0,io=null,pinch=null,lastW=-1,raf=0;
  const dpr=Math.min(2,window.devicePixelRatio||1),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  async function layout(){
    const g=++gen,p1=await doc.getPage(1),v1=p1.getViewport({scale:1});
    if(g!==gen)return;
    lastW=sc.clientWidth;
    const w=Math.max(160,lastW-16)*z,h=Math.round(w*v1.height/v1.width);
    host.style.width=w+'px';host.innerHTML='';if(io)io.disconnect();
    io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)draw(e.target,g);else if(e.target.firstChild){e.target.replaceChildren();e.target.dataset.g=''}}),{root:sc,rootMargin:'700px 0px'});
    for(let i=1;i<=doc.numPages;i++){const d=document.createElement('div');d.className='pg';d.dataset.n=i;d.style.height=h+'px';host.appendChild(d);io.observe(d)}
    zl.textContent=Math.round(z*100)+'%';
  }
  async function draw(d,g){
    if(d.dataset.g===String(g))return;d.dataset.g=g;
    try{
      const p=await doc.getPage(+d.dataset.n),v=p.getViewport({scale:1}),w=host.clientWidth,k=w/v.width;
      let s=k*dpr;const px=v.width*s*v.height*s;if(px>16e6)s*=Math.sqrt(16e6/px); /* حد ذاكرة الكانفاس في الهواتف */
      const vp=p.getViewport({scale:s}),c=document.createElement('canvas');
      c.width=Math.floor(vp.width);c.height=Math.floor(vp.height);c.style.width=w+'px';c.style.height=Math.round(v.height*k)+'px';
      await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
      if(g!==gen||d.dataset.g!==String(g))return;
      d.style.height=c.style.height;d.replaceChildren(c);
    }catch(e){}
  }
  async function setZoom(nz,cx,cy){
    nz=clamp(nz,.5,4);if(Math.abs(nz-z)<.001)return;
    const f=nz/z;if(cx==null)cx=sc.clientWidth/2;if(cy==null)cy=sc.clientHeight/2;
    const sx=sc.scrollLeft,sy=sc.scrollTop;z=nz;
    await layout();sc.scrollLeft=(sx+cx)*f-cx;sc.scrollTop=(sy+cy)*f-cy;
  }
  async function relayout(force){
    if(!force&&Math.abs(sc.clientWidth-lastW)<2)return; /* شريط المتصفح في الهاتف يغيّر الارتفاع فقط */
    const r=sc.scrollTop/Math.max(1,sc.scrollHeight);await layout();sc.scrollTop=r*sc.scrollHeight;
  }
  /* قرص بإصبعين */
  const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  sc.addEventListener('touchstart',e=>{if(e.touches.length===2){const r=sc.getBoundingClientRect();
    pinch={d:dist(e.touches),z0:z,f:1,mx:(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,my:(e.touches[0].clientY+e.touches[1].clientY)/2-r.top}}},{passive:true});
  sc.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){e.preventDefault();
    pinch.f=clamp(pinch.z0*dist(e.touches)/pinch.d,.5,4)/pinch.z0;
    host.style.transformOrigin=(sc.scrollLeft+pinch.mx-host.offsetLeft)+'px '+(sc.scrollTop+pinch.my-host.offsetTop)+'px';
    host.style.transform='scale('+pinch.f+')'}},{passive:false});
  const endPinch=()=>{if(!pinch)return;const p=pinch;pinch=null;host.style.transform='';if(Math.abs(p.f-1)>.02)setZoom(p.z0*p.f,p.mx,p.my)};
  sc.addEventListener('touchend',e=>{if(pinch&&e.touches.length<2)endPinch()});sc.addEventListener('touchcancel',endPinch);
  /* رقم الصفحة الحالية */
  sc.addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;
    const c=host.children,mid=sc.scrollTop+sc.clientHeight*.35;let n=c.length;
    for(let i=0;i<c.length;i++){if(c[i].offsetTop+c[i].offsetHeight>mid){n=i+1;break}}
    pgn.textContent=Math.max(1,n)+' / '+doc.numPages})},{passive:true});
  stage.querySelector('.pdft').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;const k=b.dataset.z;
    if(k==='+')setZoom(z*1.25);else if(k==='-')setZoom(z/1.25);else if(k==='0')setZoom(1);
    else if(k==='fs')stageFs(stage,!stage.classList.contains('fs'))};
  pdfCur={relayout,destroy(){gen++;if(io)io.disconnect();try{doc.destroy()}catch(e){}}};
  layout();
}
addEventListener('resize',()=>{if(!pdfCur)return;clearTimeout(pdfRz);pdfRz=setTimeout(()=>pdfCur&&pdfCur.relayout(),250)});
addEventListener('keydown',e=>{if(e.key==='Escape')stageFsOff()});


/* ---- daily reminder (only while the site is open) ---- */
setInterval(()=>{
  const r=S.remind;if(!r.on)return;
  const n=new Date(),k=dayKey(n);if(r.last===k)return;
  if(pad(n.getHours())+':'+pad(n.getMinutes())<r.time)return;
  if(P&&(P.map[k]||0)>=STREAK_MIN){r.last=k;save();return}
  r.last=k;save();
  const msg='حان وقت جلسة المذاكرة'+(P&&P.streak?` · ستريكك ${P.streak} ${P.streak<11?'أيام':'يوماً'}`:'');
  try{if('Notification' in window&&Notification.permission==='granted')new Notification(tt('تركيز')+' 🎯',{body:tt(msg)})}catch(e){}
  const b=document.createElement('div');b.className='banner';b.innerHTML=`<div>🎯 ${esc(msg)}<button class="btn g" style="background:#fff">حسناً</button></div>`;
  b.querySelector('button').onclick=()=>b.remove();document.body.appendChild(b);setTimeout(()=>b.remove(),30000);
},30000);

/* ---- one-time bindings ---- */
$$('[data-nav]').forEach(e=>e.onclick=()=>{if(e.dataset.nav==='ai')return openAIDrawer();go(e.dataset.nav)});
$$('[data-pre]').forEach(e=>e.onclick=()=>setTotal(+e.dataset.pre));
$('#tc').onchange=e=>{let n=Math.round(+e.target.value);if(!(n>=1))n=1;if(n>240)n=240;setTotal(n)};
$('#fmb').onclick=fmToggle;
$('#tgo').onclick=()=>{
  if(prof&&prof.banned)return;
  const s=cur(),t=s.tm;
  if(t.run){t.run=false;flush()}
  else{S.subs.forEach(x=>{if(x!==s)x.tm.run=false});flush();pend.subj=s.name;if(t.rem<=0)t.rem=t.total*60;t.run=true;lastTick=Date.now()}
  save();renderTimer();upd();
};
$('#trs').onclick=()=>{const t=cur().tm;t.run=false;flush();t.rem=t.total*60;save();renderTimer();upd()};
$$('[data-tab]').forEach(e=>e.onclick=()=>{S.tab=e.dataset.tab;save();applyTab()});
$('#va').onclick=addVideo;$('#vu').onkeydown=e=>{if(e.key==='Enter')addVideo()};
$('#zl').onclick=()=>tap(-1);$('#zr').onclick=()=>tap(1);
$('#cb').onclick=()=>seekBy(-10);$('#cf').onclick=()=>seekBy(10);$('#cp').onclick=togglePlay;
$('#cs').onclick=()=>{const r=[.75,1,1.25,1.5,2];rate=r[(r.indexOf(rate)+1)%r.length];$('#cs').textContent=rate+'x';if(frame)cmd(frame,'setPlaybackRate',[rate])};
$('#cm').onclick=()=>{muted=!muted;$('#cm').textContent=muted?'🔇':'🔊';if(frame)cmd(frame,muted?'mute':'unMute')};
$('#cz').onclick=()=>{try{$('#pstage').requestFullscreen()}catch(e){}};
addEventListener('keydown',e=>{
  if(S.nav!=='study'||S.tab!=='v'||!frame||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.key==='ArrowRight')seekBy(10);else if(e.key==='ArrowLeft')seekBy(-10);else if(e.key===' '||e.key==='k'){e.preventDefault();togglePlay()}
});
const dz=$('#dz'),fi=$('#fi');
dz.onclick=()=>fi.click();fi.onchange=()=>{up([...fi.files]);fi.value=''};
dz.ondragover=e=>{e.preventDefault();dz.classList.add('hot')};dz.ondragleave=()=>dz.classList.remove('hot');
dz.ondrop=e=>{e.preventDefault();dz.classList.remove('hot');if(e.dataTransfer.files.length)up([...e.dataTransfer.files])};
$('#la').onclick=()=>{const s=cur();let u=$('#lu').value.trim();if(!u)return;if(!/^https?:\/\//i.test(u))u='https://'+u;
  const it={id:uid(),name:$('#lt').value.trim()||u.replace(/^https?:\/\//,'').slice(0,40),url:u};
  s.items.push(it);s.ci=it.id;$('#lt').value=$('#lu').value='';save();renderFL();showItem(s)};
addEventListener('pagehide',()=>{flush();try{localStorage.setItem(curKey,JSON.stringify(S))}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});

/* =====================================================
   لوحة الإدارة المنظمة (تبويبات مضغوطة + صلاحيات كاملة)
   ===================================================== */
const adm=()=>!!(prof&&prof.is_admin);
let adUsers=[],adBadges=[],adTab='users';
function askBox(title,label,def,cb,type){
  openModal(`<b style="font-size:19px">${esc(title)}</b><label class="fld">${esc(label)}<input id="ab" ${type==='num'?'type="number" inputmode="numeric"':''} value="${esc(def==null?'':def)}"></label><div class="msg" id="abm"></div><div class="row"><button class="btn" id="aby">تأكيد</button><button class="btn g" id="abn">إلغاء</button></div>`,()=>{
    $('#abn').onclick=closeModal;$('#ab').focus();
    const go=async()=>{try{await cb($('#ab').value)}catch(e){$('#abm').textContent=errMsg(e);return}closeModal()};
    $('#aby').onclick=go;$('#ab').onkeydown=e=>{if(e.key==='Enter')go()};
  });
}
async function pageAdmin(){
  const el=$('#pg-admin');
  if(!adm()){el.innerHTML='<div class="card empty"><div class="em">🔒</div><h3>هذه الصفحة للمشرفين فقط</h3></div>';return}
  el.innerHTML=loadingCard;
  let st,cb;
  try{[st,cb]=await Promise.all([rpc('admin_stats'),rpc('list_custom_badges')])}catch(e){errCard(el,e);return}
  adBadges=cb||[];
  el.innerHTML=`
  <div class="card" style="padding:14px 18px">
    <div class="row" style="margin-bottom:10px"><h3 style="margin:0">🛡️ لوحة الإدارة</h3><span class="sp"></span><button class="btn g s" id="adm-ref">🔄 تحديث البيانات</button></div>
    <div class="adst"><div><b>${st.users}</b><span class="mut">مستخدم</span></div><div><b>${st.new_today}</b><span class="mut">جدد اليوم</span></div><div><b>${st.active_today}</b><span class="mut">نشطون اليوم</span></div><div><b>${st.hours}</b><span class="mut">ساعة تركيز</span></div></div>
  </div>
  <div class="ad-tabs" id="ad-tabs">
    <button type="button" class="${adTab==='users'?'on':''}" data-adt="users">👥 المستخدمون والدوري</button>
    <button type="button" class="${adTab==='shop'?'on':''}" data-adt="shop">🛍️ المتجر والشارات</button>
    <button type="button" class="${adTab==='settings'?'on':''}" data-adt="settings">⚙️ المنصة والملاحظات</button>
  </div>
  <div id="ad-pane"></div>`;
  $('#adm-ref').onclick=()=>pageAdmin();
  $('#ad-tabs').onclick=e=>{
    const b=e.target.closest('[data-adt]');if(!b)return;
    adTab=b.dataset.adt;
    $$('#ad-tabs button').forEach(x=>x.classList.toggle('on',x.dataset.adt===adTab));
    renderAdminPane();
  };
  renderAdminPane();
}
function renderAdminPane(){
  const pane=$('#ad-pane');if(!pane)return;
  const f=FLAGS;
  if(adTab==='users'){
    pane.innerHTML=`
    <div class="card" style="padding:14px 18px">
      <div class="row">
        <b>🏆 الدوري السريع:</b>
        <input id="alg-un" dir="ltr" placeholder="اسم المستخدم (username)" style="flex:1;min-width:150px">
        <select id="alg-tier">${TIERS.map((t,i)=>`<option value="${i}">${t[0]} ${t[1]}</option>`).join('')}</select>
        <button class="btn s" id="alg-add">نقل للدوري</button>
        <button class="btn o s" id="alg-pull" title="ينقله مباشرة إلى نفس مجموعتك الأسبوعية">🧲 اسحبه لدوريي</button>
      </div>
    </div>
    <div class="card">
      <div class="row"><h3 style="margin:0">👥 المستخدمون (<span id="ucnt">0</span>)</h3><span class="sp"></span><button class="btn g s" id="all-u-btn">🔄 تحديث</button></div>
      <div class="row" style="margin-top:10px"><input id="aq" placeholder="بحث باليوزر نيم أو الاسم أو الإيميل…" style="flex:1"><button class="btn s" id="ago">بحث</button></div>
      <div id="au" class="adl-grid"></div>
    </div>`;
    $('#alg-add').onclick=()=>act($('#alg-add'),async()=>{
      const un=$('#alg-un').value.trim(),tr=+$('#alg-tier').value;
      if(!un){say('اكتب اسم المستخدم أولاً');return}
      await rpc('admin_league_add_user',{p_username:un,p_tier:tr});
      $('#alg-un').value='';say('تم نقل '+un+' إلى الدوري بنجاح 🏆');adminLoadAllUsers('');
    });
    $('#alg-pull').onclick=()=>act($('#alg-pull'),async()=>{
      const un=$('#alg-un').value.trim();
      if(!un){say('اكتب اسم المستخدم أولاً');return}
      await rpc('admin_pull_user_to_my_league',{p_username:un});
      $('#alg-un').value='';say('تم سحب '+un+' إلى مجموعتك في الدوري بنجاح 🏆');adminLoadAllUsers('');
    });
    $('#all-u-btn').onclick=()=>adminLoadAllUsers($('#aq').value);
    $('#ago').onclick=()=>adminLoadAllUsers($('#aq').value);
    $('#aq').oninput=()=>renderAdminUsersList($('#aq').value);
    $('#aq').onkeydown=e=>{if(e.key==='Enter')adminLoadAllUsers($('#aq').value)};
    adminLoadAllUsers('');
  }else if(adTab==='shop'){
    pane.innerHTML=`
    <div class="two2">
      <div class="card"><h3>🏅 شارات مخصصة</h3>
        <div id="acb">${adBadges.length?adBadges.map(b=>`<div class="item" style="cursor:default"><span class="th" style="width:36px;height:36px">${esc(b.emoji)}</span><div class="meta"><div>${esc(b.name)}</div><div class="mut">${esc(b.descr)}</div></div><button class="sm" data-bdel="${esc(b.id)}">🗑</button></div>`).join(''):'<div class="mut">لا توجد شارات مخصصة بعد.</div>'}</div>
        <div class="cho"><div class="row"><input id="be" placeholder="🌟" style="width:65px;text-align:center"><input id="bn" placeholder="اسم الشارة" style="flex:1"></div>
        <input id="bd" placeholder="الوصف (اختياري)" style="width:100%;margin-top:8px"><button class="btn wide" id="bad" style="margin-top:10px">إنشاء الشارة</button><div class="msg" id="bm"></div></div>
      </div>
      <div id="ashc-wrap"></div>
    </div>`;
    adminShopCard($('#ashc-wrap'));
    $$('[data-bdel]',pane).forEach(b=>b.onclick=()=>confirmBox('<b>حذف هذه الشارة من الجميع؟</b>',async()=>{try{await rpc('admin_delete_badge',{p_id:b.dataset.bdel});CUSTOM=CUSTOM.filter(x=>x[0]!==b.dataset.bdel);pageAdmin()}catch(e){say(errMsg(e))}},'حذف'));
    $('#bad').onclick=async()=>{
      const n=$('#bn').value.trim(),e=$('#be').value.trim(),m=$('#bm');
      if(!n||!e){m.textContent='اكتب الأيقونة والاسم';return}
      try{await rpc('admin_create_badge',{p_id:n.replace(/\s+/g,'_')+'_'+Date.now().toString(36).slice(-4),p_emoji:e,p_name:n,p_descr:$('#bd').value.trim()});await loadCustom();pageAdmin()}catch(x){m.textContent=errMsg(x)}
    };
  }else if(adTab==='settings'){
    pane.innerHTML=`
    <div class="two2">
      <div class="card"><h3>⚙️ إعدادات المنصة</h3>
        <label class="fld">رسالة عامة تظهر لكل المستخدمين (اتركها فارغة لإخفائها)<input id="fa" maxlength="300" value="${esc(f.announcement||'')}"></label>
        <label class="chk"><input type="checkbox" id="fr" ${f.referral_on==='false'?'':'checked'}> تفعيل نظام الإحالة</label>
        <div class="row"><label class="fld" style="flex:1">عملات الداعي<input id="a-fi" type="number" min="0" value="${esc(f.ref_inviter||50)}"></label><label class="fld" style="flex:1">عملات المدعو<input id="a-fn" type="number" min="0" value="${esc(f.ref_new||20)}"></label></div>
        <button class="btn wide" id="fs">حفظ الإعدادات</button><div class="msg" id="fm"></div>
        <div class="cho">
          <b>🎁 مكافأة جماعية لكل المستخدمين</b>
          <div class="row" style="margin-top:8px"><input id="bulk-c" type="number" placeholder="عدد العملات (مثال: 50)" style="flex:1"><button class="btn o" id="bulk-send">إرسال للجميع</button></div>
        </div>
      </div>
      <div id="afc-wrap"></div>
    </div>`;
    adminFeedbackCard($('#afc-wrap'));
    $('#fs').onclick=async()=>{
      const m=$('#fm');
      try{
        await rpc('admin_set_flag',{p_key:'announcement',p_value:$('#fa').value});
        await rpc('admin_set_flag',{p_key:'referral_on',p_value:$('#fr').checked?'true':'false'});
        await rpc('admin_set_flag',{p_key:'ref_inviter',p_value:String($('#a-fi').value||0)});
        await rpc('admin_set_flag',{p_key:'ref_new',p_value:String($('#a-fn').value||0)});
        await loadFlags();m.className='msg ok';m.textContent='تم الحفظ ✓';
      }catch(x){m.className='msg';m.textContent=errMsg(x)}
    };
    $('#bulk-send').onclick=()=>act($('#bulk-send'),async()=>{
      const amt=parseInt($('#bulk-c').value,10);if(!amt||amt<=0){say('اكتب عدداً صحيحاً موجباً');return}
      confirmBox(`<b>إرسال ${amt} عملة لجميع المستخدمين؟</b>`,async()=>{
        try{const cnt=await rpc('admin_give_all_coins',{p_amount:amt});$('#bulk-c').value='';say(`تم إرسال ${amt} عملة لـ ${cnt} مستخدم 🎉`)}catch(e){say(errMsg(e))}
      },'إرسال للجميع');
    });
  }
}
async function adminLoadAllUsers(filterQ){
  const box=$('#au');if(!box)return;box.innerHTML='<div class="mut">جارٍ تحميل قائمة المستخدمين…</div>';
  try{
    adUsers=await rpc('admin_all_users',{p_limit:500});
  }catch(e){
    try{adUsers=await rpc('admin_find_users',{p_q:''})}catch(e2){box.innerHTML=`<div class="msg">${errMsg(e2)}</div>`;return}
  }
  renderAdminUsersList(filterQ||'');
}
function renderAdminUsersList(q){
  const box=$('#au');if(!box)return;
  const s=(q||'').trim().toLowerCase();
  const list=s?adUsers.filter(u=>(u.username||'').toLowerCase().includes(s)||(u.display_name||'').toLowerCase().includes(s)||(u.email||'').toLowerCase().includes(s)):adUsers;
  const cnt=$('#ucnt');if(cnt)cnt.textContent=list.length;
  if(!list.length){box.innerHTML='<div class="mut">لا يوجد مستخدمون مطابقون.</div>';return}
  box.innerHTML=list.map(u=>{const idx=adUsers.indexOf(u);return`<div class="adu">
    <div>
      <div class="row">${avHtml(u)}<div class="meta"><div><b>${esc(u.display_name||u.username)}</b> <span class="mut" dir="ltr">@${esc(u.username)}</span>${u.is_admin?' <span class="tg">مشرف</span>':''}${u.banned?' <span class="tg red">محظور</span>':''}</div><div class="mut" dir="ltr" style="text-align:start;font-size:12px">${esc(u.email||'')}</div></div></div>
      <div class="mut" style="margin-top:6px;font-size:12.5px">${COIN} ${u.coins} · ${TIERS[u.tier]?TIERS[u.tier][0]+' '+TIERS[u.tier][1]:'—'} · ⏱ ${u.minutes||0} د${u.bonus?` · نقاط إضافية ${u.bonus>0?'+':''}${u.bonus}`:''}</div>
    </div>
    <div class="adu-acts">
      <button class="btn s" data-a="editall" data-i="${idx}">✏️ تعديل</button>
      <button class="btn o s" data-a="pull_me" data-i="${idx}">🧲 لدوريي</button>
      <button class="btn g s" data-a="coins" data-i="${idx}">🪙 عملات</button>
      <button class="btn g s" data-a="study_min" data-i="${idx}">⏱ دقائق</button>
      <button class="btn g s" data-a="bonus" data-i="${idx}">🏆 نقاط الدوري</button>
      <button class="btn g s" data-a="badges" data-i="${idx}">🏅 شارات</button>
      <button class="btn g s" data-a="tier" data-i="${idx}">📊 المستوى</button>
      <button class="btn g s" data-a="ban" data-i="${idx}">${u.banned?'🔓 فك الحظر':'🚫 حظر'}</button>
    </div></div>`}).join('');
  $$('[data-a]',box).forEach(b=>b.onclick=()=>adminAct(b.dataset.a,adUsers[+b.dataset.i]));
}
function adminAct(a,u){
  const refresh=()=>adminLoadAllUsers($('#aq')?$('#aq').value:'');
  if(a==='editall'){
    openModal(`<b style="font-size:19px">✏️ تعديل شامل: <span dir="ltr">@${esc(u.username)}</span></b>
      <label class="fld">اسم المستخدم (Username)<input id="eu-un" dir="ltr" maxlength="20" value="${esc(u.username)}"></label>
      <label class="fld">الاسم الظاهر (Display Name)<input id="eu-dn" maxlength="30" value="${esc(u.display_name||'')}"></label>
      <div class="adu-grid">
        <label class="fld" style="margin:0">العملات<input id="eu-cn" type="number" min="0" value="${u.coins||0}"></label>
        <label class="fld" style="margin:0">الدوري<select id="eu-tr">${TIERS.map((t,i)=>`<option value="${i}" ${u.tier===i?'selected':''}>${t[0]} ${t[1]}</option>`).join('')}</select></label>
      </div>
      <label class="chk"><input type="checkbox" id="eu-adm" ${u.is_admin?'checked':''}> صلاحية مشرف (Admin)</label>
      <label class="chk"><input type="checkbox" id="eu-pub" ${u.is_public!==false?'checked':''}> حساب عام (يظهر في الدوري)</label>
      <div class="msg" id="eu-msg"></div>
      <div class="row"><button class="btn" id="eu-sv">حفظ التعديلات</button><button class="btn g" id="eu-cx">إلغاء</button><span class="sp"></span><button class="btn g" id="eu-rst" style="color:var(--red)">تصفير التقدم</button></div>`,()=>{
      $('#eu-cx').onclick=closeModal;
      $('#eu-rst').onclick=()=>confirmBox(`<b>تصفير جلسات ونقاط ${esc(u.username)}؟</b>`,async()=>{
        try{await rpc('admin_reset_user_progress',{p_user:u.id});closeModal();say('تم تصفير التقدم');refresh()}catch(e){$('#eu-msg').textContent=errMsg(e)}
      },'نعم، صفّر');
      $('#eu-sv').onclick=async()=>{
        try{
          await rpc('admin_update_user',{
            p_user:u.id,
            p_username:$('#eu-un').value.trim(),
            p_display_name:$('#eu-dn').value.trim(),
            p_coins:parseInt($('#eu-cn').value,10)||0,
            p_tier:+$('#eu-tr').value,
            p_is_admin:$('#eu-adm').checked,
            p_is_public:$('#eu-pub').checked
          });
          closeModal();say('تم حفظ جميع التعديلات ✓');refresh();
        }catch(e){$('#eu-msg').textContent=errMsg(e)}
      };
    });
  }
  else if(a==='pull_me')confirmBox(`<b>سحب ${esc(u.username)} إلى مجموعتك في الدوري؟</b><p class="mut">سيتم نقله من دوريه الحالي ووضعه معك في نفس المجموعة فوراً.</p>`,async()=>{try{await rpc('admin_pull_user_to_my_league',{p_username:u.username});say('تم سحب '+u.username+' إلى دوريك 🏆');refresh()}catch(e){say(errMsg(e))}},'نعم، اسحبه');
  else if(a==='coins')askBox('تعديل عملات '+u.username,'الكمية (موجب للإضافة، سالب للخصم)','0',async v=>{const n=parseInt(v,10);if(!n)throw new Error('bad');await rpc('admin_give_coins',{p_user:u.id,p_amount:n});say('تم التعديل');refresh()},'num');
  else if(a==='study_min')askBox('إضافة دقائق دراسة لـ '+u.username,'عدد الدقائق المضافة لسجل دراسته اليوم (تُحسب في XP والدوري والستريك)','30',async v=>{const n=parseInt(v,10);if(!(n>0))throw new Error('bad');await rpc('admin_add_study_minutes',{p_user:u.id,p_minutes:n});say('تمت إضافة '+n+' دقيقة دراسة ⏱');refresh()},'num');
  else if(a==='bonus')askBox('نقاط الدوري لـ '+u.username,'دقائق مضافة لترتيبه هذا الأسبوع (0 للإلغاء)',u.bonus||0,async v=>{await rpc('admin_league_bonus',{p_user:u.id,p_minutes:parseInt(v,10)||0});say('تم التعديل');refresh()},'num');
  else if(a==='ban')confirmBox(`<b>${u.banned?'رفع الحظر عن':'حظر'} ${esc(u.username)}؟</b><p class="mut">المحظور لا تُسجَّل جلساته ولا يظهر في الدوري.</p>`,async()=>{try{await rpc('admin_ban',{p_user:u.id,p_banned:!u.banned});say('تم');refresh()}catch(e){say(errMsg(e))}},'تأكيد');
  else if(a==='tier')openModal(`<b style="font-size:19px">نقل ${esc(u.username)} إلى دوري</b><p class="mut">ينقله لدوري هذا الأسبوع فوراً.</p><div class="col" style="gap:8px">${TIERS.map((t,i)=>`<button class="btn ${u.tier===i?'':'g'}" data-t="${i}">${t[0]} ${t[1]}</button>`).join('')}</div><button class="btn g wide" id="tx" style="margin-top:12px">إغلاق</button>`,()=>{
    $('#tx').onclick=closeModal;
    $$('[data-t]').forEach(b=>b.onclick=async()=>{try{await rpc('admin_league_add_user',{p_username:u.username,p_tier:+b.dataset.t});closeModal();say('تم النقل للدوري');refresh()}catch(e){say(errMsg(e))}});
  });
  else if(a==='badges')adminBadges(u,refresh);
}
function adminBadges(u,refresh){
  const on=b=>{const h=u.hidden_badges||[];return !h.includes(b[0])&&((u.admin_badges||[]).includes(b[0])||(u.badges||[]).includes(b[0]))};
  const draw=()=>{
    $('#ov .modal:not(.out) .card').innerHTML=`<b style="font-size:19px">شارات ${esc(u.username)}</b><p class="mut">اضغط الشارة لمنحها أو سحبها. «↺» يرجعها للوضع التلقائي.</p>
      <div class="badges pb">${allBadges().map(b=>`<div class="bd ${on(b)?'got':'lock'}" data-b="${esc(b[0])}" style="cursor:pointer;position:relative"><span class="e">${b[1]}</span><b>${esc(b[2])}</b>${(u.admin_badges||[]).includes(b[0])?'<span class="tg">ممنوحة</span>':(u.hidden_badges||[]).includes(b[0])?'<span class="tg red">مسحوبة</span>':''}<button class="sm" data-r="${esc(b[0])}" style="position:absolute;top:4px;inset-inline-start:4px" title="رجوع للتلقائي">↺</button></div>`).join('')}</div>
      <button class="btn g wide" id="bx" style="margin-top:12px">إغلاق</button>`;
    $('#bx').onclick=()=>{closeModal();refresh()};
    const set=async(id,mode)=>{
      try{await rpc('admin_set_badge',{p_user:u.id,p_badge:id,p_mode:mode});
        const a=(u.admin_badges||[]).filter(x=>x!==id),h=(u.hidden_badges||[]).filter(x=>x!==id);
        if(mode==='give')a.push(id);if(mode==='revoke')h.push(id);
        u.admin_badges=a;u.hidden_badges=h;draw()}catch(e){say(errMsg(e))}};
    $$('[data-b]').forEach(t=>t.onclick=e=>{if(e.target.closest('[data-r]'))return;const b=allBadges().find(x=>x[0]===t.dataset.b);set(t.dataset.b,on(b)?'revoke':'give')});
    $$('[data-r]').forEach(t=>t.onclick=()=>set(t.dataset.r,'reset'));
  };
  openModal('<div class="mut">…</div>');draw();
}

/* =====================================================
   الحظر · محادثة المجموعات · الملاحظات · صفحة الذكاء الاصطناعي · مساعد الموقع
   ===================================================== */

/* ---- الحظر: شاشة تمنع الاستعمال + إيقاف المؤقت (والسيرفر يرفض التسجيل والشراء والمراسلة) ---- */
function checkBan(){
  const b=!!(prof&&prof.banned),o=$('#banov');
  if(!b){if(o)o.remove();return}
  S.subs.forEach(s=>s.tm&&(s.tm.run=false));pend.sec=0;ambSync(false);fmOff();
  if(o)return;
  const d=document.createElement('div');d.id='banov';
  d.innerHTML='<div class="card"><div class="em">🚫</div><h3>حسابك محظور</h3><p class="mut">أوقفت الإدارة هذا الحساب، فلا تُسجَّل جلساتك ولا يمكنك الشراء أو المراسلة. إن كنت تظن أن هذا خطأ فراسلنا على <a href="mailto:haithamafkir1@gmail.com">haithamafkir1@gmail.com</a></p><button class="btn g wide" id="banlo">تسجيل الخروج</button></div>';
  document.body.appendChild(d);
  $('#banlo').onclick=async()=>{try{await sb.auth.signOut()}catch(e){}say('تم تسجيل الخروج')};
}
setInterval(()=>{if(user&&!document.hidden)loadProfile()},180000); /* يلتقط الحظر/رفعه أثناء فتح الموقع */

/* ---- محادثة مجموعة (فريق أو تحدٍّ): أعضاء المجموعة فقط ---- */
function chatModal(kind,code,title){
  let last=0,timer=0,stop=false;
  const alive=()=>!stop&&!!document.getElementById('cms');
  const msgHtml=m=>{const t=new Date(m.ts);
    return`<div class="cm ${m.me?'me':''}" data-mid="${m.id}">${avHtml(m)}<div class="cb"><div class="ch"><span>${nameHtml(m)}</span><span class="mut">${pad(t.getHours())}:${pad(t.getMinutes())}</span>${m.me?`<button class="cx" data-cd="${m.id}" aria-label="حذف الرسالة">✕</button>`:''}</div><div class="ct">${esc(m.body)}</div></div></div>`};
  openModal(`<div class="chat"><div class="row"><b style="font-size:18px">💬 ${esc(title||'المحادثة')}</b><span class="sp"></span><button class="btn g s" id="chx">إغلاق</button></div>
    <div class="mut">محادثة خاصة بأعضاء هذه المجموعة فقط. كن لطيفاً 🤝</div>
    <div class="cmsgs" id="cms" aria-live="polite"><div class="mut ph" style="text-align:center">جارٍ التحميل…</div></div>
    <div class="msg" id="cem"></div>
    <div class="row" style="flex-wrap:nowrap"><input id="cin" maxlength="500" placeholder="اكتب رسالة…" autocomplete="off" aria-label="رسالة" style="flex:1;margin-top:0"><button class="btn" id="csd">إرسال</button></div></div>`,()=>{
    async function pull(first){
      clearTimeout(timer);
      try{
        const r=await rpc('chat_list',{p_kind:kind,p_code:code,p_after:last}),cm=document.getElementById('cms');
        if(!cm)return;
        const near=first||cm.scrollHeight-cm.scrollTop-cm.clientHeight<90;
        if(r.length){const ph=cm.querySelector('.ph');if(ph)ph.remove();r.forEach(m=>{if(m.id>last){last=m.id;cm.insertAdjacentHTML('beforeend',msgHtml(m))}});if(near)cm.scrollTop=cm.scrollHeight}
        else if(first)cm.innerHTML='<div class="mut ph" style="text-align:center">لا رسائل بعد. ابدأ المحادثة 👋</div>';
        const em=$('#cem');if(em)em.textContent='';
      }catch(e){const em=$('#cem');if(em)em.textContent=errMsg(e);if(first){const ph=document.querySelector('#cms .ph');if(ph)ph.textContent='تعذّر تحميل الرسائل'}}
      if(alive())timer=setTimeout(pull,document.hidden?15000:4000);
    }
    const send=async()=>{
      const i=$('#cin'),v=i.value.trim();if(!v)return;
      i.value='';$('#csd').disabled=true;
      try{await rpc('chat_send',{p_kind:kind,p_code:code,p_body:v});await pull()}
      catch(e){const em=$('#cem');if(em)em.textContent=errMsg(e);i.value=v}
      const sd=$('#csd');if(sd)sd.disabled=false;i.focus();
    };
    $('#chx').onclick=()=>{stop=true;clearTimeout(timer);closeModal()};
    $('#csd').onclick=send;$('#cin').onkeydown=e=>{if(e.key==='Enter')send()};
    $('#cms').onclick=async e=>{
      const b=e.target.closest('[data-cd]');if(!b)return;
      try{await rpc('chat_delete',{p_id:+b.dataset.cd});const el=b.closest('.cm');if(el)el.remove()}catch(x){say(errMsg(x))}
    };
    pull(true);$('#cin').focus();
  });
}

/* ---- ملاحظات المستخدمين → لوحة الإدارة ---- */
const FBK={idea:'💡 اقتراح',bug:'🐞 مشكلة',love:'❤️ إعجاب',other:'✉️ أخرى'};
function feedbackModal(pre){
  if(!sb){say('هذه الميزة تحتاج ربط الموقع بقاعدة البيانات');return}
  if(!user){say('سجّل دخولك لإرسال ملاحظة');authModal();return}
  openModal(`<b style="font-size:20px">💬 ملاحظاتك تهمّنا</b><p class="mut">اقتراح، مشكلة، سؤال، أو كلمة طيبة — تصل مباشرة إلى الإدارة.</p>
    <label class="fld">النوع<select id="fk">${Object.entries(FBK).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
    <label class="fld">رسالتك<textarea id="fb" maxlength="1000" rows="5" placeholder="اكتب هنا…"></textarea></label>
    <div class="msg" id="fbm"></div><div class="row"><button class="btn" id="fbs">إرسال</button><button class="btn g" id="fbc">إلغاء</button></div>`,()=>{
    $('#fb').value=pre||'';$('#fb').focus();$('#fbc').onclick=closeModal;
    $('#fbs').onclick=async()=>{
      const v=$('#fb').value.trim(),m=$('#fbm');
      if(v.length<3){m.textContent='اكتب رسالة أطول قليلاً';return}
      $('#fbs').disabled=true;
      try{await rpc('send_feedback',{p_kind:$('#fk').value,p_body:v,p_page:S.nav});closeModal();say('شكراً! وصلت ملاحظتك 💚')}
      catch(e){m.textContent=errMsg(e);$('#fbs').disabled=false}
    };
  });
}
async function adminFeedbackCard(el){
  if(!el)return;
  el.insertAdjacentHTML('beforeend','<div class="card" id="afc"><h3>📬 الملاحظات الواردة</h3><div id="afl" class="mut">جارٍ التحميل…</div></div>');
  const draw=async()=>{
    const box=$('#afl');if(!box)return;
    let rows;try{rows=await rpc('admin_list_feedback',{p_limit:100})}catch(e){box.innerHTML=`<div class="msg">${errMsg(e)} · نفّذ supabase_chat_feedback.sql</div>`;return}
    const nw=rows.filter(r=>r.status==='new').length;
    $('#afc h3').innerHTML='📬 الملاحظات الواردة'+(nw?` <span class="tg red">${nw} جديدة</span>`:'');
    box.className='';
    box.innerHTML=rows.length?rows.map(r=>`<div class="fbi ${r.status==='new'?'new':''}"><div class="row"><span class="tg">${FBK[r.kind]||FBK.other}</span><b>${esc(r.display_name||r.username||'—')}</b><span class="mut" dir="ltr">${r.username?'@'+esc(r.username):''}</span><span class="sp"></span><span class="mut">${esc(new Date(r.created_at).toLocaleString('ar'))}</span></div>
      <div class="mut" dir="ltr" style="text-align:start">${esc(r.email||'')}${r.page?' · '+esc(r.page):''}</div>
      <div class="fbt" data-notr>${esc(r.body)}</div>
      <div class="row">${r.status==='new'?`<button class="btn g s" data-fs="read" data-id="${r.id}">✓ تمت القراءة</button>`:''}<button class="btn g s" data-fs="delete" data-id="${r.id}">🗑 حذف</button></div></div>`).join(''):'<div class="mut">لا توجد ملاحظات بعد.</div>';
  };
  $('#afc').onclick=async e=>{
    const b=e.target.closest('[data-fs]');if(!b)return;
    b.disabled=true;try{await rpc('admin_feedback_set',{p_id:+b.dataset.id,p_status:b.dataset.fs});await draw()}catch(x){say(errMsg(x));b.disabled=false}
  };
  draw();
}

/* ---- صفحة الذكاء الاصطناعي: Claude · Gemini · ChatGPT (تُفتح في نفس النافذة والتبويب) ---- */
const AIS=[
  {id:'claude',name:'Claude',by:'Anthropic',url:'https://claude.ai/new',q:'https://claude.ai/new?q=',
   svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#d97757"/><g stroke="#fff" stroke-width="3.4" stroke-linecap="round"><path d="M24 9v30M9 24h30M13.4 13.4l21.2 21.2M34.6 13.4 13.4 34.6"/></g></svg>'},
  {id:'gemini',name:'Gemini',by:'Google',url:'https://gemini.google.com/app',q:null,
   svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="gmg2" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse"><stop stop-color="#4285f4"/><stop offset=".55" stop-color="#9b72cb"/><stop offset="1" stop-color="#d96570"/></linearGradient></defs><rect width="48" height="48" rx="12" fill="#eef3ff"/><path d="M24 6c1.5 10.5 7.5 16.5 18 18-10.5 1.5-16.5 7.5-18 18-1.5-10.500-7.500-16.500-18-18C16.500 22.500 22.500 16.500 24 6Z" fill="url(#gmg)"/></svg>'},
  {id:'chatgpt',name:'ChatGPT',by:'OpenAI',url:'https://chatgpt.com/',q:'https://chatgpt.com/?q=',
   svg:'<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#10a37f"/><path d="M24 9.5l12.6 7.250v14.500L24 38.500 11.400 31.250v-14.500Z" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M24 24V9.500M24 24l12.600 7.250M24 24 11.400 31.250" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'}
];
let aiPick='';try{aiPick=localStorage.getItem('trkiz.ai')||''}catch(e){}
function pageAI(){
  const el=$('#pg-ai'),s=cur(),sj=s?'«'+s.name+'»':'مادتي';
  const tpl=[tt('اشرح لي ببساطة: '),tt('لخّص لي أهم النقاط في: '),tt('اختبرني بـ 10 أسئلة في ')+sj+' '+tt('ثم صحّح إجاباتي.'),tt('ضع لي خطة مراجعة لـ ')+sj+' '+tt('خلال أسبوع.'),tt('أعطني تمارين مع الحل في: ')];
  el.innerHTML=`<div class="card"><h3>🤖 مساعدك الذكي</h3>
    <p class="mut">اختر المساعد الذي تريده ثم افتحه. يُفتح في نفس النافذة والتبويب، ولأن هذه المواقع لا تسمح بعرضها داخل صفحة أخرى فستنتقل إليها، وللرجوع إلى «تركيز» اضغط زر الرجوع في المتصفح. تحتاج حسابك عندهم (توجد خطط مجانية).</p>
    <div class="aig">${AIS.map(a=>`<button class="aic ${aiPick===a.id?'on':''}" data-ai="${a.id}" aria-pressed="${aiPick===a.id}"><span class="aiv">${a.svg}</span><b data-notr>${a.name}</b><span class="mut" data-notr>${a.by}</span></button>`).join('')}</div>
    <div class="mut" style="margin-bottom:6px">أفكار سريعة (اختيارية):</div>
    <div class="aip">${tpl.map((t,i)=>`<button class="chip" data-tp="${i}">${esc(t.length>30?t.slice(0,28)+'…':t)}</button>`).join('')}</div>
    <textarea id="aiq" rows="4" placeholder="اكتب سؤالك هنا (اختياري)…"></textarea>
    <div class="row" style="margin-top:10px"><button class="btn" id="aigo" ${aiPick?'':'disabled'}>فتح</button><span class="mut" id="aim">${aiPick?'':'اختر مساعداً أولاً'}</span></div>
    <p class="mut" style="margin-top:10px">يُنسخ سؤالك تلقائياً. مع Claude أو ChatGPT يُدرَج في المحادثة مباشرة، ومع Gemini الصقه (Ctrl+V).</p></div>`;
  const open=()=>{
    const a=AIS.find(x=>x.id===aiPick);if(!a)return;
    const q=$('#aiq').value.trim();let u=a.url;
    if(q){try{navigator.clipboard.writeText(q)}catch(e){}if(a.q&&q.length<1500)u=a.q+encodeURIComponent(q)}
    const run=()=>{clearTimeout(st);try{localStorage.setItem(curKey,JSON.stringify(S))}catch(e){}$('#aim')&&($('#aim').textContent='جارٍ الفتح…');location.assign(u)}; /* نفس النافذة ونفس التبويب */
    if(S.subs.some(x=>x.tm&&x.tm.run))confirmBox('<b>المؤقت شغّال</b><p class="mut">فتح المساعد في نفس النافذة سيُغادر الموقع ويوقف المؤقت. هل تريد المتابعة؟</p>',run,'نعم، افتح');
    else run();
  };
  el.onclick=e=>{
    const c=e.target.closest('[data-ai]'),t=e.target.closest('[data-tp]');
    if(c){aiPick=c.dataset.ai;try{localStorage.setItem('trkiz.ai',aiPick)}catch(x){}
      $$('[data-ai]',el).forEach(b=>{const on=b.dataset.ai===aiPick;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
      $('#aigo').disabled=false;$('#aim').textContent=''}
    else if(t){const q=$('#aiq');q.value=tpl[+t.dataset.tp];q.focus();q.setSelectionRange(q.value.length,q.value.length)}
    else if(e.target.closest('#aigo'))open();
  };
}

/* ---- مساعد الموقع: أسئلة جاهزة + فهم الأسئلة المكتوبة (مجاني، بدون أي API) ---- */
const nz=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\u0621-\u064A\u05D0-\u05EAa-z0-9\s]/g,' ');
const KB=[
 {t:'ما هو تركيز وكيف أبدأ؟',k:'ابدا بدايه شرح موقع تركيز استخدام استعمال مساعده help',g:['study','اذهب للمذاكرة'],
  a:()=>'«تركيز» موقع مجاني للمذاكرة بتركيز: مؤقت لكل مادة، فيديوهات يوتيوب، ملفاتك وتمارينك، ثم ستريك وعملات ودوري أسبوعي تتنافس فيه.\n\nللبدء: 1) أضف مادتك من الشريط أعلى «المذاكرة». 2) اختر مدة المؤقت واضغط «ابدأ». 3) أضف فيديوهات أو ملفات. 4) سجّل دخولك ليُحفظ تقدّمك وتدخل الدوري.'},
 {t:'المواد وعددها',k:'ماده مواد اضافه اضافة حذف خانه عدد اربع زياده',a:()=>`لكل مادة مؤقتها وفيديوهاتها وملفاتها المستقلة. الحد الأساسي ${MAXS} مواد، ويمكنك زيادته حتى ${MAXS+3} بشراء «خانة مادة إضافية» من المتجر. حذف المادة يحذف كل ما فيها.`},
 {t:'كيف يعمل المؤقت؟',k:'مؤقت تايمر وقت ساعه بومودورو دقائق ايقاف اعاده ابدا تشغيل',a:()=>'اختر 15 أو 25 أو 45 أو 60 دقيقة، أو اكتب مدة خاصة (حتى 240 دقيقة) ثم «ابدأ». يعدّ الوقت الفعلي حتى لو انتقلت لتبويب آخر، ويعمل مؤقت واحد فقط في كل مرة. عند النهاية يرنّ تنبيه. وقت التركيز يُسجَّل في حسابك إن كنت مسجّلاً.'},
 {t:'الفيديوهات',k:'فيديو فيديوهات يوتيوب youtube رابط مشاهده سرعه تقدم',a:()=>'في تبويب «الفيديوهات» الصق رابط يوتيوب (حتى 10 فيديوهات لكل مادة). يحسب الموقع نسبة مشاهدتك وتقدّمك ويكمل من حيث توقفت. اضغط مرتين على يمين الفيديو للتقدم 10 ثوانٍ وعلى يساره للرجوع، أو استعمل الأسهم والمسافة من الكيبورد.'},
 {t:'الملفات والتمارين',k:'ملف ملفات pdf رفع تمارين درايف drive تحميل صور ورد',a:()=>'في تبويب «التمارين والملفات» ارفع أي صيغة (PDF، Word، صور، فيديو…) أو أضف رابطاً. الملفات المرفوعة تُحفظ في متصفحك على هذا الجهاز فقط (لا تنتقل لجهاز آخر). لروابط Drive اجعل المشاركة «أي شخص لديه الرابط». عارض PDF يدعم التكبير بإصبعين وملء الشاشة.'},
 {t:'وضع الامتحان',k:'امتحان اختبار موعد هدف ساعات امتحانات',a:()=>'اضغط «⏳ وضع الامتحان» داخل المادة، اختر تاريخ الامتحان وعدد الساعات التي تريد مذاكرتها، فيحسب لك كم دقيقة يومياً تحتاج وتتبّع تقدّمك نحو الهدف.'},
 {t:'الستريك ودرع الحماية',k:'ستريك streak سلسله متتاليه نار درع حمايه يوم ناجح',g:['progress','تقدّمي'],a:()=>'اليوم الناجح = 10 دقائق تركيز. كل يوم ناجح متتالٍ يزيد الستريك 🔥. إن فاتك يوم واحد يحميك «درع الستريك» تلقائياً (يُشترى من المتجر بـ 120 عملة، حتى 5 دروع).'},
 {t:'المستوى والنقاط XP',k:'مستوي xp نقاط خبره level لفل',a:()=>'كل دقيقة تركيز = نقطة XP. ترتفع المستويات تدريجياً (المستوى 2 عند 25 نقطة، ثم 100، 225…) وتظهر في صفحة «تقدّمي».'},
 {t:'الشارات والإنجازات',k:'شارات شاره وسام انجازات badges',g:['progress','شاراتي'],a:()=>'تفتح الشارات بساعات التركيز (1، 10، 25… 1000 ساعة)، وأيام الستريك، وأيام قوية، ودعوة الأصدقاء وغيرها. تراها كلها في «تقدّمي» ويراها الآخرون في ملفك. هناك شارات حصرية تُشترى من المتجر.'},
 {t:'كيف أربح العملات؟',k:'عملات عمله فلوس دراهم كوينز coins ربح اربح احصل',g:['shop','افتح المتجر'],a:()=>`• كل نصف ساعة تركيز: +5 وصندوق مكافأة عشوائي 🎁\n• مكافأة يومية عند 10 دقائق: 10 + 2 لكل يوم ستريك (حتى 15) + 50 كل 7 أيام متتالية\n• إنجازات الساعات والستريك\n• الدوري: +40 عند الصعود و+100 للمركز الأول (مجموعات من 5 فأكثر)\n• دعوة صديق: +${FLAGS.ref_inviter||REF_INV}\n• صندوق المفاجأة قد يمنحك عملات`},
 {t:'المتجر وما فيه',k:'متجر شراء اشتري اطار خلفيه لقب صندوق مفاجاه ثيم مظهر تجهيز معاينه',g:['shop','افتح المتجر'],a:()=>'في المتجر: إطارات للصورة، ألوان وألقاب للاسم، خلفيات للموقع (مع معاينة)، أصوات مطر وأمواج، نغمات تنبيه، وضع التركيز، دروع، خانات مواد، تعزيزات الدوري، شارات، وصندوق مفاجأة (150 عملة). ما اشتريته تجده في تبويب «حقيبتي» وتبدّل بينه متى شئت.'},
 {t:'الدوري الأسبوعي',k:'دوري ترتيب منافسه اسبوعي برونزي فضي ذهبي صعود نزول ليق league',g:['league','اذهب للدوري'],a:()=>'كل أسبوع (يبدأ الأحد) تُوضع في مجموعة من حتى 30 طالباً في مستواك (برونزي ← ماسي) ويُرتَّب الجميع بدقائق التركيز الفعلية. أول 5 يصعدون، وآخر 5 ينزلون (إن كان العدد 10 فأكثر)، ومن ذاكر أقل من 10 دقائق ينزل مستوى.'},
 {t:'الرسائل والأصدقاء',k:'محادثه رسائل رساله شات دردشه مراسله اراسل راسل ارسل اتواصل تواصل اكلم كلام chat صديق اصدقاء طلب صداقه اضافه مجموعه جروب قروب friend friends request group',g:['msg','افتح الرسائل'],a:()=>'تجد زر 💬 العائم أسفل يمين الصفحة بعد تسجيل الدخول: منه ترسل طلبات صداقة، وتحادث أصدقاءك، وتنشئ مجموعات، وتفتح محادثات فريقك وتحدياتك. الرسائل تظهر لأطرافها فقط، ويمكنك حذف رسائلك. للأمان: الإرسال بطيء نسبياً (5 رسائل كل 10 ثوانٍ كحد أقصى) والمحظور لا يستطيع المراسلة.'},
 {t:'الفرق',k:'فريق فرق مجموعه هدف مشترك team انشاء رمز انضمام',g:['friends','صفحة الأصدقاء'],a:()=>'من «الأصدقاء» أنشئ فريقاً بهدف ساعات أسبوعي (حتى 30 عضواً) وشارك رابط الدعوة أو الرمز. تتجمع ساعات الجميع نحو الهدف المشترك. لكل فريق محادثة خاصة من زر 💬.'},
 {t:'التحديات',k:'تحدي تحديات تحدي صديق challenge مبارزه',g:['friends','صفحة الأصدقاء'],a:()=>'أنشئ تحدياً (3 أو 7 أو 14 يوماً) وأرسل الرمز أو الرابط لأصدقائك، فيتنافس المشاركون على دقائق التركيز في تلك الفترة. لكل تحدٍّ محادثة خاصة من زر 💬.'},
 {t:'الذكاء الاصطناعي',k:'ذكاء اصطناعي ai كلود جيميني جيمني شات جي بي تي chatgpt claude gemini gpt مساعد ذكي',g:['ai','افتح صفحة الذكاء'],a:()=>'في تبويب «🤖 الذكاء الاصطناعي» اختر Claude أو Gemini أو ChatGPT، واكتب سؤالك (اختياري) ثم افتحه، فيُفتح في نفس النافذة والتبويب. للرجوع إلى «تركيز» اضغط زر الرجوع في المتصفح. لا تُعرض داخل الموقع لأنها تمنع ذلك، وتحتاج حسابك عندها.'},
 {t:'الحساب وتسجيل الدخول',k:'حساب تسجيل دخول خروج جوجل google بريد ايميل كلمه سر نسيت اسم مستخدم صوره ملف شخصي',a:()=>'سجّل بحساب Google أو بالبريد وكلمة سر. من ⚙️ الإعدادات تغيّر صورتك واسمك الظاهر (يمكن أن يتكرر) واسم المستخدم (فريد). نسيت كلمة السر؟ اضغط «نسيت كلمة السر؟» في نافذة الدخول.'},
 {t:'التذكير اليومي',k:'تذكير اشعار تنبيه ينبهني يومي',a:()=>'من ⚙️ الإعدادات فعّل «ذكّرني يومياً» واختر الوقت. يعمل والموقع مفتوح (حتى في تبويب آخر) ولا يستطيع إيقاظ الجهاز والموقع مغلق.'},
 {t:'دعوة الأصدقاء',k:'دعوه احاله صديق رابط ربح ادعو invite',g:['friends','رابط الدعوة'],a:()=>`في صفحة «الأصدقاء» ستجد رابط الإحالة الخاص بك. كل صديق يسجّل عبره: تربح ${FLAGS.ref_inviter||REF_INV} عملة ويربح هو ${FLAGS.ref_new||REF_NEW}.`},
 {t:'بياناتي والخصوصية',k:'بيانات خصوصيه امان مزامنه جهاز اجهزه فقدت ضاعت مسح',a:()=>'تقدّمك وعملاتك وترتيبك محفوظة في حسابك السحابي. أما المواد والفيديوهات والملفات فتُحفظ في متصفحك على هذا الجهاز لكل حساب، فلا تنتقل لجهاز آخر ولا تبقى إن مسحت بيانات المتصفح.'},
 {t:'هل الموقع مجاني؟',k:'مجاني مجانا سعر اشتراك دفع فلوس حقيقيه',a:()=>'نعم، الموقع مجاني بالكامل. العملات تُكسب بالمذاكرة فقط وليس لها قيمة مالية.'},
 {t:'حسابي محظور / مشكلة',k:'حظر محظور حضر banned موقوف مشكله خطا عطل لا يعمل يخدم bug',g:['fb','أرسل ملاحظة'],a:()=>'إن ظهر أن حسابك محظور فراسل الإدارة على haithamafkir1@gmail.com. لأي مشكلة أخرى اضغط «أرسل ملاحظة» وصف ما حدث وسنصلحه.'},
 {t:'اقتراح أو تواصل مع الإدارة',k:'ملاحظه ملاحظات اقتراح بلاغ اتصال تواصل ادمن ادارة feedback راي',g:['fb','أرسل ملاحظة'],a:()=>'ملاحظاتك تصلنا مباشرة في لوحة الإدارة. اضغط «أرسل ملاحظة» (أو «ملاحظات واقتراحات» أسفل الصفحة).'}
];
const KBX=["start begin help how use site tarkeez commencer aide comment utiliser site התחלה עזרה איך להשתמש", "subject subjects add delete slot matiere matieres ajouter supprimer emplacement מקצוע מקצועות הוספה מחיקה", "timer pomodoro time minutes stop reset minuteur temps pause טיימר זמן דקות", "video videos youtube link speed vidéo vidéos lien vitesse סרטון סרטונים יוטיוב קישור", "file files pdf upload exercises drive download images word fichier fichiers importer exercices telecharger קובץ קבצים העלאה תרגילים", "exam test date goal hours examen objectif heures מבחן בחינה תאריך יעד", "streak fire shield protection serie bouclier רצף מגן", "xp level points experience niveau expérience רמה נקודות", "badge badges achievements medals succes médailles תג תגים הישגים", "coins coin money earn win gold pieces argent gagner מטבעות כסף להרוויח", "shop store buy frame background title mystery box theme boutique acheter cadre titre חנות קניה מסגרת רקע", "league ranking weekly bronze silver gold promotion ligue classement hebdomadaire ליגה דירוג שבועי", "chat message messages friends friend request requests group groups dm conversation discuter ami amis demande groupe discussion messagerie הודעות חבר חברים בקשה קבוצה", "team teams shared goal create code equipe equipes objectif commun creer צוות צוותים", "challenge challenges duel defi defis אתגר אתגרים", "ai artificial intelligence chatgpt claude gemini assistant ia intelligence artificielle בינה מלאכותית", "account login logout signin sign google email password forgot username photo profile compte connexion mot de passe oublie חשבון התחברות סיסמה", "reminder notification daily rappel quotidien תזכורת יומית", "invite referral link friend earn coins inviter parrainage lien הזמנה הפניה", "data privacy sync device lost clear donnees confidentialite appareil perdu נתונים פרטיות", "free price subscription pay money gratuit prix abonnement payer חינם מחיר מנוי", "banned ban problem bug error broken suspendu probleme erreur חסום תקלה בעיה", "feedback suggestion contact admin report remarque contacter משוב הצעה יצירת קשר"];KB.forEach((e,i)=>e.x=KBX[i]||'');
function hbAnswer(q){
  const SW=new Set(['ما','هو','هي','كيف','كيفاش','واش','وش','في','من','على','الي','الى','عن','how','what','the','is','to','do','my','of','and','comment','quoi','le','la','les','de','du','des','un','une','est','je','mon','ma','כיצד','מה','איך','של','את','על','هل','لي','انا','نحب','ابغي','اريد','اي','ان','او','مع','هذا','هاد','شنو','وين','علاش','لماذا','متي','ممكن','نقدر','اقدر','يمكن']);
  const nq=nz(q).trim(),toks=nq.split(/\s+/).filter(t=>t.length>1&&!SW.has(t)).map(t=>t.replace(/^(وال|لل|ال)/,''));
  if(!toks.length)return null;
  let best=null,bs=0;
  KB.forEach(e=>{
    const ws=e._w||(e._w=nz(e.k+' '+(e.x||'')).split(/\s+/).filter(Boolean));let s=0;
    toks.forEach(t=>ws.forEach(w=>{if(w===t)s+=3;else if(t.length>=3&&w.length>=3&&(t.includes(w)||w.includes(t)))s+=1.5}));
    if(s>bs){bs=s;best=e}
  });
  return bs>=3?best:null;
}
function initHelp(){
  if($('#hb'))return;
  const b=document.createElement('button');b.id='hb';b.type='button';b.setAttribute('aria-label','مساعد الموقع');b.textContent='❔';
  const p=document.createElement('div');p.id='hbp';p.className='hbp';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','مساعد تركيز');
  p.innerHTML=`<div class="hbh"><b>🎯 مساعد تركيز</b><span class="mut">اسألني عن أي شيء في الموقع</span><button type="button" id="hbx" aria-label="إغلاق">✕</button></div><div class="hbm" id="hbm" aria-live="polite"></div><div class="hbc" id="hbc">${KB.map((e,i)=>`<button class="chip" data-k="${i}">${esc(e.t)}</button>`).join('')}</div><div class="hbi"><input id="hbq" maxlength="200" placeholder="اكتب سؤالك…" aria-label="سؤالك" autocomplete="off"><button class="btn" id="hbs">إرسال</button></div>`;
  document.body.append(b,p);
  const m=$('#hbm'),add=(h,u)=>{const d=document.createElement('div');d.className='hbb'+(u?' u':'');d.innerHTML=h;m.appendChild(d);m.scrollTop=m.scrollHeight;return d};
  const act2=(d,txt,fn)=>{const br=document.createElement('br'),bt=document.createElement('button');bt.className='btn s';bt.textContent=txt;bt.onclick=fn;d.append(br,bt)};
  const hide=()=>{p.hidden=true;b.textContent='❔'};
  const reply=e=>{const d=add(esc(e.a()).replace(/\n/g,'<br>'));
    if(e.g)act2(d,e.g[1],()=>{hide();e.g[0]==='fb'?feedbackModal():e.g[0]==='msg'?msgOpen():go(e.g[0])})};
  const ask=q=>{
    q=q.trim();if(!q)return;add(esc(q),true);const nq=nz(q).trim();
    if(/^(سلام|مرحبا|اهلا|هلا|السلام|hi|hello|hey|bonjour|salut|salam|hola|שלום|היי)/.test(nq))setTimeout(()=>add('أهلاً بك 👋 اسألني عن أي شيء في الموقع أو اختر موضوعاً من الأسفل.'),250);
    else if(/(شكرا|بارك|تسلم|يعطيك|thanks|thank|merci|תודה)/.test(nq))setTimeout(()=>add('العفو 💚 أنا هنا متى احتجت.'),250);
    else{const e=hbAnswer(q);setTimeout(()=>{if(e)reply(e);else act2(add('لم أجد جواباً دقيقاً لسؤالك 🤔 جرّب كلمات أبسط، أو اختر موضوعاً من الأسفل، أو أرسل سؤالك للإدارة وسنجيبك.'),'📨 أرسل سؤالي للإدارة',()=>{hide();feedbackModal(q)})},350)}
  };
  b.onclick=()=>{p.hidden=!p.hidden;b.textContent=p.hidden?'❔':'✕';
    if(!p.hidden){if(!m.children.length)add('أهلاً! أنا مساعد «تركيز» 👋 أشرح لك كل شيء في الموقع. اكتب سؤالك أو اختر موضوعاً من الأسفل.');$('#hbq').focus()}};
  $('#hbx').onclick=hide;
  $('#hbc').onclick=e=>{const c=e.target.closest('[data-k]');if(!c)return;const k=KB[+c.dataset.k];add(esc(k.t),true);setTimeout(()=>reply(k),300)};
  $('#hbs').onclick=()=>{const i=$('#hbq');ask(i.value);i.value=''};
  $('#hbq').onkeydown=e=>{if(e.key==='Enter'){ask(e.target.value);e.target.value=''}};
}
initHelp();
addEventListener('langchange',()=>{if(S.nav==='ai')pageAI()});
$('#fbk').onclick=()=>feedbackModal();



/* =====================================================
   الرسائل والأصدقاء والمجموعات — زر عائم أسفل يمين الصفحة
   (طلبات صداقة · رسائل خاصة · مجموعات · محادثات الفريق والتحديات)
   يعتمد على supabase_social.sql
   ===================================================== */
const M={lv:'',open:false,view:'chats',sum:null,fr:null,chat:null,stop:null,timer:0,poll:0,q:'',st:0};
const mtime=ts=>{const d=new Date(ts),n=new Date();return d.toDateString()===n.toDateString()?pad(d.getHours())+':'+pad(d.getMinutes()):pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const mbody=()=>$('#mpb');
const mav=(u,cls)=>avHtml({name:u.name||u.title||u.user,avatar:u.avatar,frame:u.frame},cls);
const mic={team:'👥',challenge:'⚔️',group:'🗨️'};
function msgFab(){
  const ok=!!(sb&&user&&!(prof&&prof.banned));
  let f=$('#mf'),p=$('#mp');
  if(!ok){if(f)f.remove();if(p)p.remove();if(M.stop){M.stop();M.stop=null}clearInterval(M.poll);M.poll=0;M.open=false;M.sum=null;M.fr=null;M.chat=null;M.view='chats';return}
  if(f)return;
  f=document.createElement('button');f.id='mf';f.type='button';f.setAttribute('aria-label','الرسائل والأصدقاء');f.innerHTML='💬<span class="mfb" hidden></span>';
  p=document.createElement('div');p.id='mp';p.className='mp';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','الرسائل والأصدقاء');
  p.innerHTML=`<div class="mph"><button type="button" data-a="back" aria-label="رجوع" hidden></button><b id="mpt"></b><span class="sp"></span><button type="button" data-a="info" aria-label="معلومات المجموعة" hidden>ⓘ</button><button type="button" data-a="close" aria-label="إغلاق">✕</button></div>
    <div class="mtabs" id="mptabs"><button type="button" data-tab="chats">💬 المحادثات</button><button type="button" data-tab="friends">👥 الأصدقاء</button><button type="button" data-tab="reqs">🔔 الطلبات<span class="mfb" hidden></span></button></div>
    <div class="mpb" id="mpb"></div>`;
  document.body.append(f,p);
  f.onclick=()=>M.open?msgClose():msgOpen();
  p.onclick=msgClick;
  M.poll=setInterval(()=>{if(!user||document.hidden)return;msgSummary();if(M.open&&(M.view==='chats'||M.view==='reqs'))msgRender()},20000);
  addEventListener('langchange',msgBack);
  msgSummary();
}
function msgBack(){const b=$('#mp [data-a="back"]');if(b)b.textContent=document.documentElement.dir==='rtl'?'›':'‹'}
async function msgSummary(){
  if(!user||!sb)return;
  try{M.sum=await rpc('social_summary');msgBadge()}catch(e){}
}
function msgBadge(){
  const f=$('#mf .mfb'),q=M.sum?+M.sum.requests||0:0,n=q+(M.sum?M.sum.convs.reduce((a,c)=>a+(+c.unread||0),0):0);
  if(f){f.hidden=!n;f.textContent=n>99?'99+':n}
  const r=$('#mptabs [data-tab="reqs"] .mfb');if(r){r.hidden=!q;r.textContent=q}
}
function msgOpen(v){
  if(!sb||!user){say('سجّل دخولك لاستخدام الرسائل والأصدقاء');authModal();return}
  msgFab();const p=$('#mp');if(!p)return;
  const hp=$('#hbp');if(hp&&!hp.hidden){hp.hidden=true;const hb=$('#hb');if(hb)hb.textContent='❔'}
  M.open=true;p.hidden=false;$('#mf').classList.add('on');
  if(v)M.view=v;else if(M.view==='newgroup'||M.view==='ginfo'||(M.view==='chat'&&!M.chat))M.view='chats';
  msgBack();msgRender();
}
function msgClose(){
  M.open=false;M.lv='';if(M.stop){M.stop();M.stop=null}
  const p=$('#mp'),f=$('#mf');if(p)p.hidden=true;if(f)f.classList.remove('on');
}
function msgRender(){
  const p=$('#mp');if(!p||!M.open)return;
  const v=M.view,tabs=v==='chats'||v==='friends'||v==='reqs';
  if(M.stop){M.stop();M.stop=null}
  if(M.lv!==v){mbody().innerHTML='';M.lv=v}
  $('#mptabs').hidden=!tabs;
  $$('#mptabs [data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===v));
  $('[data-a="back"]',p).hidden=tabs;
  $('[data-a="info"]',p).hidden=!(v==='chat'&&M.chat&&M.chat.kind==='group');
  const t=$('#mpt');
  if(v==='chat'&&M.chat)t.innerHTML=`${mic[M.chat.kind]||'💬'} <span data-notr>${esc(M.chat.title)}</span>`;
  else t.textContent=v==='newgroup'?'➕ مجموعة جديدة':v==='ginfo'?'ⓘ معلومات المجموعة':'💬 الرسائل والأصدقاء';
  ({chats:vChats,friends:vFriends,reqs:vReqs,newgroup:vNewGroup,chat:vChat,ginfo:vGInfo})[v]();
}
const drv=c=>c.kind==='team'||c.kind==='challenge'
  ?{list:a=>rpc('chat_list',{p_kind:c.kind,p_code:c.ref,p_after:a}),send:b=>rpc('chat_send',{p_kind:c.kind,p_code:c.ref,p_body:b}),del:id=>rpc('chat_delete',{p_id:id})}
  :{list:a=>rpc('msg_list',{p_kind:c.kind,p_ref:c.ref,p_after:a}),send:b=>rpc('msg_send',{p_kind:c.kind,p_ref:c.ref,p_body:b}),del:id=>rpc('msg_delete',{p_id:id})};
async function loadFr(){M.fr=await rpc('friends_overview');if(M.sum)M.sum.requests=M.fr.incoming.length;msgBadge();return M.fr}

/* --- المحادثات --- */
async function vChats(){
  const b=mbody();if(!b.firstChild)b.innerHTML='<div class="mut mpe">جارٍ التحميل…</div>';
  let sum,team=null,chs=[];
  try{[sum,team,chs]=await Promise.all([rpc('social_summary'),rpc('my_team').catch(()=>null),rpc('my_challenges').catch(()=>[])])}
  catch(e){if(M.view==='chats'&&M.open)b.innerHTML=`<div class="mut mpe">${errMsg(e)}</div>`;return}
  if(M.view!=='chats'||!M.open)return;
  M.sum=sum;msgBadge();
  const items=[];
  if(team)items.push({kind:'team',ref:team.code,title:team.name,sub:'محادثة فريق'});
  (chs||[]).forEach(c=>items.push({kind:'challenge',ref:c.code,title:c.title,sub:'محادثة تحدٍّ'}));
  sum.convs.forEach(c=>items.push(c));
  b.innerHTML=`<div class="row" style="margin-bottom:6px"><button class="btn s" data-a="newgroup">➕ مجموعة جديدة</button><button class="btn g s" data-tab="friends">👥 أضف صديقاً</button></div>`+
   (items.length?items.map(c=>`<button class="mpi" data-a="open" data-k="${c.kind}" data-r="${esc(c.ref)}" data-t="${esc(c.title)}">${c.kind==='dm'?mav(c):`<span class="av">${mic[c.kind]}</span>`}
     <span class="mpm"><b data-notr>${esc(c.title)}</b><span class="mut mps" ${c.sub?'':'data-notr'}>${c.sub?c.sub:esc(c.last_body||'')}</span></span>
     <span class="mpx">${c.last_ts?`<span class="mut">${mtime(c.last_ts)}</span>`:''}${+c.unread?`<span class="mfb">${+c.unread}</span>`:''}</span></button>`).join('')
   :'<div class="mut mpe">لا محادثات بعد. أضف صديقاً أو أنشئ مجموعة لتبدأ.</div>');
}

/* --- الأصدقاء + البحث --- */
const relBtn=u=>u.rel==='friends'?`<button class="btn s" data-a="dm" data-u="${esc(u.user)}" data-t="${esc(u.name)}">💬 مراسلة</button>`
  :u.rel==='sent'?'<span class="mut">بانتظار قبوله</span>'
  :u.rel==='received'?`<button class="btn s" data-a="accept" data-u="${esc(u.user)}">قبول</button>`
  :`<button class="btn s" data-a="freq" data-u="${esc(u.user)}">➕ أرسل طلباً</button>`;
const urow=(u,btn)=>`<div class="mpr">${mav(u)}<span class="mpm"><b data-notr${pfAttr(u)}>${esc(u.name)}</b><span class="mut mps" dir="ltr" data-notr>@${esc(u.user)}</span></span>${btn}</div>`;
async function vFriends(){
  const b=mbody();
  b.innerHTML=`<input id="mfq" placeholder="ابحث عن صديق باسم المستخدم…" maxlength="20" autocomplete="off" aria-label="أضف صديقاً" value="${esc(M.q)}" style="width:100%"><div id="mfr" style="margin:6px 0"></div><div class="mph2">أصدقاؤك</div><div id="mfl"><div class="mut mpe">جارٍ التحميل…</div></div>`;
  const run=async()=>{
    const q=M.q.trim(),r=$('#mfr');if(!r)return;
    if(!q){r.innerHTML='';return}
    if(q.length<2){r.innerHTML='<div class="mut mpe">اكتب حرفين على الأقل للبحث</div>';return}
    try{const rs=await rpc('friend_search',{p_q:q});if(M.q.trim()!==q||!$('#mfr'))return;
      r.innerHTML=rs.length?rs.map(u=>urow(u,relBtn(u))).join(''):'<div class="mut mpe">لا يوجد مستخدمون بهذا الاسم</div>';bindProfiles(r)}
    catch(e){r.innerHTML=`<div class="mut mpe">${errMsg(e)}</div>`}
  };
  M.run=run;
  $('#mfq').oninput=e=>{M.q=e.target.value;clearTimeout(M.st);M.st=setTimeout(run,350)};
  run();
  try{
    const o=await loadFr();if(M.view!=='friends'||!$('#mfl'))return;
    $('#mfl').innerHTML=o.friends.length?o.friends.map(u=>urow(u,`<button class="btn s" data-a="dm" data-u="${esc(u.user)}" data-t="${esc(u.name)}">💬</button><button class="btn g s" data-a="unfriend" data-u="${esc(u.user)}" aria-label="حذف الصديق">✕</button>`)).join(''):'<div class="mut mpe">لا أصدقاء بعد. ابحث عن صديق باسم المستخدم وأرسل له طلباً.</div>';
    bindProfiles($('#mfl'));
  }catch(e){const l=$('#mfl');if(l)l.innerHTML=`<div class="mut mpe">${errMsg(e)}</div>`}
}

/* --- الطلبات --- */
async function vReqs(){
  const b=mbody();if(!b.firstChild)b.innerHTML='<div class="mut mpe">جارٍ التحميل…</div>';
  try{
    const o=await loadFr();if(M.view!=='reqs'||!M.open)return;
    b.innerHTML=(o.incoming.length||o.outgoing.length)?
      (o.incoming.length?`<div class="mph2">طلبات واردة</div>`+o.incoming.map(u=>urow(u,`<button class="btn s" data-a="accept" data-u="${esc(u.user)}">قبول</button><button class="btn g s" data-a="decline" data-u="${esc(u.user)}">رفض</button>`)).join(''):'')+
      (o.outgoing.length?`<div class="mph2">طلبات مرسلة</div>`+o.outgoing.map(u=>urow(u,`<button class="btn g s" data-a="cancel" data-u="${esc(u.user)}">إلغاء الطلب</button>`)).join(''):'')
      :'<div class="mut mpe">لا توجد طلبات</div>';
    bindProfiles(b);
  }catch(e){b.innerHTML=`<div class="mut mpe">${errMsg(e)}</div>`}
}

/* --- مجموعة جديدة --- */
async function vNewGroup(){
  const b=mbody();b.innerHTML='<div class="mut mpe">جارٍ التحميل…</div>';
  try{
    const o=await loadFr();if(M.view!=='newgroup')return;
    b.innerHTML=`<label class="fld">اسم المجموعة<input id="mgn" maxlength="40" style="width:100%"></label><div class="mph2">اختر الأعضاء من أصدقائك</div>`+
      (o.friends.length?o.friends.map(u=>`<label class="mpr mpg">${mav(u)}<span class="mpm"><b data-notr>${esc(u.name)}</b><span class="mut mps" dir="ltr" data-notr>@${esc(u.user)}</span></span><input type="checkbox" value="${esc(u.user)}" class="mgc"></label>`).join(''):'<div class="mut mpe">لا أصدقاء بعد. ابحث عن صديق باسم المستخدم وأرسل له طلباً.</div>')+
      `<div class="msg" id="mge"></div><button class="btn wide" data-a="gcreate" style="margin-top:10px">إنشاء المجموعة</button>`;
  }catch(e){b.innerHTML=`<div class="mut mpe">${errMsg(e)}</div>`}
}

/* --- معلومات المجموعة --- */
async function vGInfo(){
  const b=mbody();b.innerHTML='<div class="mut mpe">جارٍ التحميل…</div>';
  try{
    const [g,o]=await Promise.all([rpc('group_info',{p_group:+M.chat.ref}),loadFr()]);if(M.view!=='ginfo')return;
    const inG=new Set(g.members.map(m=>m.user)),cand=o.friends.filter(u=>!inG.has(u.user));
    b.innerHTML=`<div class="mph2">أعضاء المجموعة (${g.members.length})</div>`+g.members.map(m=>urow(m,m.owner?'<span class="mut">المالك</span>':m.me?'<span class="mut">أنت</span>':g.owner?`<button class="btn g s" data-a="gkick" data-u="${esc(m.user)}">طرد</button>`:'')).join('')+
      `<div class="mph2">إضافة عضو</div>`+(cand.length?`<div class="row" style="flex-wrap:nowrap"><select id="gam" style="flex:1">${cand.map(u=>`<option value="${esc(u.user)}" data-notr>${esc(u.name)} (@${esc(u.user)})</option>`).join('')}</select><button class="btn s" data-a="gadd">إضافة</button></div>`:'<div class="mut mpe">لا يوجد أصدقاء لإضافتهم</div>')+
      `<div class="msg" id="mge"></div><button class="btn g wide" data-a="gleave" style="margin-top:14px">مغادرة المجموعة</button>`;
    bindProfiles(b);
  }catch(e){b.innerHTML=`<div class="mut mpe">${errMsg(e)}</div>`}
}

/* --- نافذة المحادثة --- */
function vChat(){
  const c=M.chat,b=mbody();if(!c){M.view='chats';return vChats()}
  const d=drv(c);let last=0,stop=false;
  M.stop=()=>{stop=true;clearTimeout(M.timer)};
  const alive=()=>!stop&&M.open&&M.view==='chat'&&!!$('#mcm');
  const html=m=>{const t=new Date(m.ts);
    return`<div class="cm ${m.me?'me':''}" data-mid="${m.id}">${avHtml(m)}<div class="cb"><div class="ch"><span>${nameHtml(m)}</span><span class="mut">${pad(t.getHours())}:${pad(t.getMinutes())}</span>${m.me?`<button class="cx" data-cd="${m.id}" aria-label="حذف الرسالة">✕</button>`:''}</div><div class="ct" data-notr>${esc(m.body)}</div></div></div>`};
  b.innerHTML=`<div class="chat" style="height:100%"><div class="mut mpn">${c.kind==='dm'?'محادثة خاصة بينك وبين صديقك. كن لطيفاً 🤝':'محادثة خاصة بأعضاء هذه المجموعة فقط. كن لطيفاً 🤝'}</div>
    <div class="cmsgs" id="mcm" aria-live="polite"><div class="mut ph" style="text-align:center">جارٍ التحميل…</div></div><div class="msg" id="mce"></div>
    <div class="row" style="flex-wrap:nowrap"><input id="mci" maxlength="500" placeholder="اكتب رسالة…" autocomplete="off" aria-label="اكتب رسالة" style="flex:1;margin-top:0"><button class="btn" id="mcs">إرسال</button></div></div>`;
  async function pull(first){
    clearTimeout(M.timer);
    try{
      const r=await d.list(last),cm=$('#mcm');if(!cm||stop)return;
      const near=first||cm.scrollHeight-cm.scrollTop-cm.clientHeight<90;
      if(r.length){const ph=cm.querySelector('.ph');if(ph)ph.remove();r.forEach(m=>{if(m.id>last){last=m.id;cm.insertAdjacentHTML('beforeend',html(m))}});if(near)cm.scrollTop=cm.scrollHeight}
      else if(first)cm.innerHTML='<div class="mut ph" style="text-align:center">لا رسائل بعد. ابدأ المحادثة 👋</div>';
      const em=$('#mce');if(em)em.textContent='';
      if(first||r.some(m=>!m.me))msgSummary();
    }catch(e){const em=$('#mce');if(em)em.textContent=errMsg(e);if(first){const ph=document.querySelector('#mcm .ph');if(ph)ph.textContent='تعذّر تحميل الرسائل'}}
    if(alive())M.timer=setTimeout(pull,document.hidden?15000:4000);
  }
  const send=async()=>{
    const i=$('#mci'),v=i.value.trim();if(!v)return;
    i.value='';$('#mcs').disabled=true;
    try{await d.send(v);await pull()}catch(e){const em=$('#mce');if(em)em.textContent=errMsg(e);i.value=v}
    const sd=$('#mcs');if(sd)sd.disabled=false;i.focus();
  };
  $('#mcs').onclick=send;$('#mci').onkeydown=e=>{if(e.key==='Enter')send()};
  $('#mcm').onclick=async e=>{
    const x=e.target.closest('[data-cd]');if(!x)return;
    try{await d.del(+x.dataset.cd);const el=x.closest('.cm');if(el)el.remove()}catch(err){say(errMsg(err))}
  };
  pull(true);$('#mci').focus();
}

/* --- الأحداث (تفويض) --- */
async function msgClick(e){
  const t=e.target.closest('[data-a],[data-tab]');if(!t)return;
  if(t.dataset.tab){M.view=t.dataset.tab;msgRender();return}
  const a=t.dataset.a,u=t.dataset.u;
  if(a==='close')return msgClose();
  if(a==='back'){M.view=M.view==='ginfo'?'chat':'chats';msgRender();return}
  if(a==='info'){M.view='ginfo';msgRender();return}
  if(a==='newgroup'){M.view='newgroup';msgRender();return}
  if(a==='open'){M.chat={kind:t.dataset.k,ref:t.dataset.r,title:t.dataset.t};M.view='chat';msgRender();return}
  if(a==='dm'){M.chat={kind:'dm',ref:u,title:t.dataset.t};M.view='chat';msgRender();return}
  if(a==='freq')return act(t,async()=>{const r=await rpc('friend_request',{p_user:u});say(r==='accepted'?'أصبحتما صديقين 🎉':'تم إرسال الطلب');if(M.run)M.run();vFriends()});
  if(a==='accept')return act(t,async()=>{await rpc('friend_respond',{p_user:u,p_accept:true});say('أصبحتما صديقين 🎉');msgSummary();msgRender()});
  if(a==='decline')return act(t,async()=>{await rpc('friend_respond',{p_user:u,p_accept:false});msgSummary();msgRender()});
  if(a==='cancel')return act(t,async()=>{await rpc('friend_remove',{p_user:u});msgRender()});
  if(a==='unfriend')return confirmBox('<b>حذف الصديق؟</b>',()=>act(t,async()=>{await rpc('friend_remove',{p_user:u});msgRender()}),'حذف');
  if(a==='gcreate')return act(t,async()=>{
    const n=$('#mgn').value.trim(),ms=[...$$('.mgc:checked',mbody())].map(x=>x.value);
    try{const id=await rpc('group_create',{p_name:n,p_members:ms});say('تم إنشاء المجموعة');M.chat={kind:'group',ref:String(id),title:n};M.view='chat';msgRender()}
    catch(err){const em=$('#mge');if(em)em.textContent=errMsg(err)}
  });
  if(a==='gadd')return act(t,async()=>{const sel=$('#gam');if(!sel)return;try{await rpc('group_add',{p_group:+M.chat.ref,p_user:sel.value});say('تمت إضافته');vGInfo()}catch(err){const em=$('#mge');if(em)em.textContent=errMsg(err)}});
  if(a==='gkick')return act(t,async()=>{await rpc('group_kick',{p_group:+M.chat.ref,p_user:u});vGInfo()});
  if(a==='gleave')return confirmBox('<b>مغادرة المجموعة؟</b>',()=>act(t,async()=>{await rpc('group_leave',{p_group:+M.chat.ref});M.chat=null;M.view='chats';msgSummary();msgRender()}),'غادر');
}

/* ---- start ---- */
renderNav();render();renderAcct();
if(sb){loadFlags();loadShop()}
if(sb){
  sb.auth.onAuthStateChange((ev,sess)=>{
    const nu=sess?sess.user:null;
    setTimeout(()=>{
      const changed=(nu?nu.id:null)!==(user?user.id:null);
      user=nu;setSpace(nu?nu.id:null); /* كل حساب = مواده الخاصة */
      if(ev==='PASSWORD_RECOVERY')recoveryModal();
      if(changed||ev==='INITIAL_SESSION'||ev==='PASSWORD_RECOVERY')afterAuth();
    },0);
  });
}else renderPage();


/* =====================================================
   الذكاء الاصطناعي (يعمل بسلاسة بدون حظر iframe ولا إيقاف المؤقت)
   ===================================================== */
let drawerAI=localStorage.getItem('trkiz.ai')||'chatgpt';
const AI_BOTS=[
  {id:'chatgpt',name:'ChatGPT',by:'OpenAI',color:'#10a37f',url:'https://chatgpt.com/',q:'https://chatgpt.com/?q='},
  {id:'claude',name:'Claude',by:'Anthropic',color:'#d97757',url:'https://claude.ai/new',q:'https://claude.ai/new?q='},
  {id:'gemini',name:'Gemini',by:'Google',color:'#4285f4',url:'https://gemini.google.com/app',q:null}
];

function launchAIPopup(bot,question){
  let targetUrl=bot.url;
  if(question){
    try{navigator.clipboard.writeText(question)}catch(e){}
    if(bot.q&&question.length<1500)targetUrl=bot.q+encodeURIComponent(question);
  }
  const w=Math.min(480,window.screen.availWidth-40);
  const h=Math.min(720,window.screen.availHeight-60);
  const left=window.screen.availWidth-w-20;
  const win=window.open(targetUrl,'trkiz_ai_win',`width=${w},height=${h},left=${left},top=40,resizable=yes,scrollbars=yes`);
  if(!win)window.open(targetUrl,'_blank','noopener');
  say(question?'تم نسخ سؤالك وفتح '+bot.name+' (ألصقه بـ Ctrl+V إن لزم)':'تم فتح '+bot.name+' في نافذة جانبية دون إيقاف المؤقت');
}

function openAIDrawer(){
  const dr=$('#ai-drawer');if(!dr)return;
  dr.hidden=false;renderAIDrawer();
}
if($('#aid-close'))$('#aid-close').onclick=()=>{$('#ai-drawer').hidden=true};

function renderAIDrawer(){
  const tabs=$('#aid-tabs'),body=$('#aid-body');if(!tabs||!body)return;
  tabs.innerHTML=AI_BOTS.map(b=>`<button type="button" class="${drawerAI===b.id?'on':''}" data-dai="${b.id}">${b.name}</button>`).join('');
  const curBot=AI_BOTS.find(b=>b.id===drawerAI)||AI_BOTS[0];
  const s=cur(),subj=s?s.name:'دروسي';
  body.innerHTML=`
    <div class="card" style="margin:0;padding:12px;background:var(--bg)">
      <div class="row" style="margin-bottom:6px">
        <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${curBot.color}"></span>
        <b>مساعد ${curBot.name}</b>
        <span class="mut">(${curBot.by})</span>
      </div>
      <p class="mut" style="margin:0;font-size:12.5px">مؤقت المذاكرة سيبقى شغالاً في الخلفية ولن يتوقف عند فتح المساعد.</p>
    </div>
    <div class="mut" style="font-size:12px;margin-top:4px">أوامر سريعة لمادة «${esc(subj)}»:</div>
    <div class="aip">
      <button class="chip" data-dq="اشرح لي ببساطة هذا الدرس في ${esc(subj)}: ">💡 شرح مبسط</button>
      <button class="chip" data-dq="لخّص لي أهم النقاط والقوانين في ${esc(subj)}: ">📝 تلخيص</button>
      <button class="chip" data-dq="اختبرني بـ 5 أسئلة تدريجية في ${esc(subj)} وانتظر إجابتي ثم صححها.">❓ اختبار تفاعلي</button>
      <button class="chip" data-dq="أعطني تمريناً تطبيقياً مع الحل المفصل في ${esc(subj)} حول: ">✍️ تمرين محلول</button>
    </div>
    <textarea id="aid-q" rows="5" placeholder="اكتب سؤالك أو الصق نص الدرس هنا…"></textarea>
    <div class="row">
      <button class="btn" id="aid-send" style="flex:1">🚀 اسأل ${curBot.name} الآن</button>
      <button class="btn g" id="aid-copy" title="نسخ النص">📋 نسخ</button>
    </div>
    <div class="mut" style="font-size:12px;text-align:center;margin-top:4px">
      يتم نسخ سؤالك تلقائياً وفتح <b>${curBot.name}</b> في نافذة جانبية مخصصة للدراسة.
    </div>
  `;
  tabs.onclick=e=>{
    const b=e.target.closest('[data-dai]');if(!b)return;
    drawerAI=b.dataset.dai;localStorage.setItem('trkiz.ai',drawerAI);renderAIDrawer();
  };
  body.onclick=e=>{
    const c=e.target.closest('[data-dq]');
    if(c){const q=$('#aid-q');q.value=c.dataset.dq;q.focus()}
  };
  $('#aid-copy').onclick=()=>{
    const v=$('#aid-q').value;
    if(!v.trim()){say('اكتب نصاً أولاً');return}
    navigator.clipboard.writeText(v).catch(()=>{});say('تم نسخ النص ✓');
  };
  $('#aid-send').onclick=()=>{
    const txt=$('#aid-q').value.trim();
    launchAIPopup(curBot,txt);
  };
}


/* ========== التحديث الشامل: الثيمات الـ 3 + الصوت المزدوج + Realtime + المخططات + الأدمن ========== */
const FREE_THEMES=['light','dark','midnight'];
function applyFreeTheme(th){
  const t=FREE_THEMES.includes(th)?th:(localStorage.getItem('trkiz.freeTheme')||'light');
  document.documentElement.dataset.theme=t;
  localStorage.setItem('trkiz.freeTheme',t);
  const btn=$('#thm-btn');
  if(btn)btn.textContent=t==='light'?'☀️':(t==='dark'?'🌙':'🌌');
}
function cycleFreeTheme(){
  const curTh=document.documentElement.dataset.theme||'light';
  const next=FREE_THEMES[(FREE_THEMES.indexOf(curTh)+1)%FREE_THEMES.length];
  applyFreeTheme(next);
  const labels={light:'المظهر الفاتح ☀️',dark:'المظهر الداكن 🌙',midnight:'ثيم منتصف الليل الزمردي 🌌'};
  say('تم التبديل إلى '+labels[next]);
}
if($('#thm-btn'))$('#thm-btn').onclick=cycleFreeTheme;
applyFreeTheme();

// Dual Ambient Audio Mixer with smooth fade-in/out
const AMB_DUAL={ctx:null,slots:[{id:'',src:null,gain:null,vol:0.55},{id:'',src:null,gain:null,vol:0.35}]};
function createDualNoise(ctx,id){
  const sr=ctx.sampleRate,len=sr*3,buf=ctx.createBuffer(1,len,sr),d=buf.getChannelData(0);
  let b0=0,b1=0,b2=0,last=0;
  for(let i=0;i<len;i++){
    const w=Math.random()*2-1;
    if(id==='sd_brown'){last=(last+0.02*w)/1.02;d[i]=last*3.2;}
    else if(id==='sd_rain'){d[i]=w*(Math.random()>0.985?0.9:0.28);}
    else if(id==='sd_ocean'){const wave=0.5+0.5*Math.sin(i/(sr*0.65));b0=0.96*b0+0.04*w;d[i]=b0*2.5*wave;}
    else{b0=0.997*b0+w*0.029;b1=0.985*b1+w*0.032;b2=0.950*b2+w*0.048;d[i]=(b0+b1+b2)*0.5;}
  }
  const src=ctx.createBufferSource();src.buffer=buf;src.loop=true;return src;
}
const _origAmbSync=typeof ambSync==='function'?ambSync:null;
ambSync=function(running){
  [0,1].forEach(idx=>{
    const slot=AMB_DUAL.slots[idx];
    const sel=$('#amb-sel-'+(idx+1)),volEl=$('#amb-vol-'+(idx+1));
    const wantId=sel?sel.value:'';
    slot.vol=volEl?(+volEl.value)/100:slot.vol;
    if(running&&wantId){
      if(!AMB_DUAL.ctx)AMB_DUAL.ctx=new (window.AudioContext||window.webkitAudioContext)();
      if(AMB_DUAL.ctx.state==='suspended')AMB_DUAL.ctx.resume();
      if(slot.id!==wantId||!slot.src){
        if(slot.src){try{slot.src.stop()}catch(e){}}
        const g=AMB_DUAL.ctx.createGain();
        g.gain.setValueAtTime(0.001,AMB_DUAL.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(Math.max(0.001,slot.vol*0.25),AMB_DUAL.ctx.currentTime+0.8);
        const src=createDualNoise(AMB_DUAL.ctx,wantId);
        src.connect(g);g.connect(AMB_DUAL.ctx.destination);src.start();
        slot.id=wantId;slot.src=src;slot.gain=g;
      }else if(slot.gain){
        slot.gain.gain.setTargetAtTime(slot.vol*0.25,AMB_DUAL.ctx.currentTime,0.08);
      }
    }else if(slot.src){
      const oldSrc=slot.src,oldGain=slot.gain;
      slot.src=null;slot.gain=null;slot.id='';
      try{oldGain.gain.setTargetAtTime(0.0001,AMB_DUAL.ctx.currentTime,0.15);setTimeout(()=>{try{oldSrc.stop()}catch(e){}},450);}catch(e){}
    }
  });
};
[1,2].forEach(i=>{
  const s=$('#amb-sel-'+i),v=$('#amb-vol-'+i);
  if(s)s.onchange=()=>{localStorage.setItem('trkiz.amb'+i,s.value);ambSync(S.subs.some(x=>x.tm&&x.tm.run))};
  if(v)v.oninput=()=>{localStorage.setItem('trkiz.ambv'+i,v.value);ambSync(S.subs.some(x=>x.tm&&x.tm.run))};
  if(s&&localStorage.getItem('trkiz.amb'+i))s.value=localStorage.getItem('trkiz.amb'+i);
  if(v&&localStorage.getItem('trkiz.ambv'+i))v.value=localStorage.getItem('trkiz.ambv'+i);
});

// Rank-Up Celebration Screen
function showRankUpCelebration(newTierIdx,stars=1){
  const r=FF_RANKS[Math.min(6,Math.max(0,newTierIdx))];
  const ov=document.createElement('div');ov.className='rankup-overlay';
  ov.innerHTML=`<div style="font-size:15px;letter-spacing:1px;color:#fbbf24;font-weight:700">🎉 ترقية رتبة جديدة!</div><div class="rankup-badge" style="margin:16px 0">${rankSvg(r.id,126)}</div><h2 style="font-size:30px;margin:4px 0;color:${r.g1}">${r.name}</h2>${renderStarsHtml(stars)}<p style="max-width:340px;color:#cbd5e1;margin:12px 0 20px">واصل التركيز لجمع المزيد من النجوم وحماية رتبتك!</p><button class="btn o" id="rk-close" style="min-width:160px">متابعة الدراسة 🚀</button>`;
  document.body.appendChild(ov);
  try{const c=new (window.AudioContext||window.webkitAudioContext)();[523.25,659.25,783.99,1046.5].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(0.22,c.currentTime+i*0.11);g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+i*0.11+0.35);o.start(c.currentTime+i*0.11);o.stop(c.currentTime+i*0.11+0.35)})}catch(e){}
  ov.querySelector('#rk-close').onclick=()=>ov.remove();
}

// Supabase Realtime Sync
let rtLiveChannel=null;
function initRealtimeSync(){
  if(!sb||!user)return;
  if(rtLiveChannel){try{sb.removeChannel(rtLiveChannel)}catch(e){}}
  rtLiveChannel=sb.channel('trkiz-live-'+user.id)
    .on('postgres_changes',{event:'UPDATE',schema:'public',table:'profiles',filter:'id=eq.'+user.id},payload=>{
      const oldTier=prof?(prof.rank_tier??prof.tier??0):0;
      prof={...(prof||{}),...payload.new};
      const newTier=prof.rank_tier??prof.tier??0;
      renderAcct();renderStackedBoxes();
      if(newTier>oldTier)showRankUpCelebration(newTier,prof.rank_stars||1);
      if(S.nav==='progress')renderProgress($('#pg-progress'));
    }).subscribe();
}

// Hook into afterAuth & renderProgress
const _origAfterAuth=afterAuth;
afterAuth=async function(){
  await _origAfterAuth();
  renderStackedBoxes();
  initRealtimeSync();
};

const _origRenderProgress=renderProgress;
renderProgress=function(el){
  _origRenderProgress(el);
  if(!el)return;
  const rkIdx=(prof&&(prof.rank_tier??prof.tier))||0;
  const rk=FF_RANKS[Math.min(6,Math.max(0,rkIdx))];
  const stars=(prof&&prof.rank_stars)||1;
  const shields=(prof&&prof.rank_shields)||0;
  const freezes=(prof&&prof.streak_freezes)||0;
  const list=S.subs.map(s=>({name:s.name,sec:s.focus||0})).sort((a,b)=>b.sec-a.sec);
  const maxSec=Math.max(1,...list.map(x=>x.sec));
  const totalSec=list.reduce((a,b)=>a+b.sec,0);
  const chartRows=list.length?list.map(x=>{
    const w=Math.round((x.sec/maxSec)*100),pAll=totalSec?Math.round((x.sec/totalSec)*100):0;
    return `<div class="subj-chart-row"><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" data-notr>${esc(x.name)}</b><div class="subj-bar-bg"><div class="subj-bar-fill" style="width:${w}%"></div></div><span class="mut" style="text-align:left;font-size:12px">${hm(x.sec)} (${pAll}%)</span></div>`;
  }).join(''):'<div class="mut">أضف موادك الدراسية لرؤية توزيع ساعاتك هنا.</div>';

  const extraCard=document.createElement('div');
  extraCard.innerHTML=`
    <div class="ff-rank-card" style="--rk-c:${rk.color};margin:14px 0">
      ${rankSvg(rk.id,56)}
      <div class="grow">
        <div class="row" style="justify-content:space-between">
          <b style="font-size:18px;color:${rk.color}">${rk.name}</b>
          <span class="chip">🛡️ دروع الحماية: ${shields}</span>
        </div>
        ${renderStarsHtml(stars)}
        <div class="row" style="margin-top:10px;gap:8px">
          <button class="btn g s" id="btn-buy-frz">❄️ شراء مجمّد حماسة (80) · لديك ${freezes}</button>
          <button class="btn g s" id="btn-use-frz" ${freezes<1?'disabled':''}>تفعيل التجميد الآن</button>
          <button class="btn g s" id="btn-buy-shd">🛡️ شراء درع رتبة (120)</button>
        </div>
      </div>
    </div>
    <div class="card" style="margin-top:14px">
      <b>📊 توزيع ساعات الدراسة حسب المواد</b>
      <div style="margin-top:10px">${chartRows}</div>
    </div>`;
  el.prepend(extraCard);
  $('#btn-buy-frz').onclick=async()=>{try{await rpc('buy_protection_item',{p_kind:'streak_freeze'});await loadProfile();renderAcct();say('❄️ تم شراء مجمّد الحماسة!');renderProgress(el)}catch(e){say(errMsg(e))}};
  $('#btn-use-frz').onclick=async()=>{try{await rpc('activate_streak_freeze');await loadProfile();say('❄️ تم تفعيل مجمّد الحماسة بنجاح!');renderProgress(el)}catch(e){say(errMsg(e))}};
  $('#btn-buy-shd').onclick=async()=>{try{await rpc('buy_protection_item',{p_kind:'rank_shield'});await loadProfile();renderAcct();say('🛡️ تم شراء درع حماية الرتبة!');renderProgress(el)}catch(e){say(errMsg(e))}};
};

// Full Admin Control Modal Override
const _origAdminAct=adminAct;
adminAct=function(a,u){
  if(a==='edit'){
    const refresh=()=>adminLoadAllUsers($('#aq')?$('#aq').value:'');
    const curTier=u.rank_tier??u.tier??0;
    openModal(`
      <h3>🛡️ التحكم الشامل · <span data-notr>${esc(u.username||u.display_name||'')}</span></h3>
      <div class="two" style="margin-top:10px">
        <label class="fld">العملات (Coins)<input type="number" id="adm-c" value="${u.coins||0}"></label>
        <label class="fld">الرتبة (Free Fire)
          <select id="adm-rk">${FF_RANKS.map(r=>`<option value="${r.id}" ${curTier===r.id?'selected':''}>${r.name}</option>`).join('')}</select>
        </label>
        <label class="fld">النجوم (1 - 5)<input type="number" id="adm-st" min="1" max="5" value="${u.rank_stars||1}"></label>
        <label class="fld">دروع حماية الرتبة<input type="number" id="adm-sh" min="0" value="${u.rank_shields||0}"></label>
        <label class="fld">مجمّد الحماسة ❄️<input type="number" id="adm-fr" min="0" value="${u.streak_freezes||0}"></label>
        <label class="fld">الصناديق المكدسة 🎁<input type="number" id="adm-bx" min="0" value="${u.pending_boxes||0}"></label>
      </div>
      <div class="row" style="margin-top:10px">
        <label class="chk"><input type="checkbox" id="adm-ban" ${u.banned?'checked':''}> حظر الحساب</label>
        <label class="chk"><input type="checkbox" id="adm-isadm" ${u.is_admin?'checked':''}> صلاحية أدمن</label>
      </div>
      <div class="row" style="margin-top:14px">
        <button class="btn" id="adm-save">حفظ التعديلات</button>
        <button class="btn g" id="adm-cancel">إغلاق</button>
      </div>
    `,()=>{
      $('#adm-cancel').onclick=closeModal;
      $('#adm-save').onclick=async()=>{
        try{
          await rpc('admin_full_control',{
            p_user:u.id,
            p_coins:+$('#adm-c').value,
            p_rank_tier:+$('#adm-rk').value,
            p_rank_stars:+$('#adm-st').value,
            p_rank_shields:+$('#adm-sh').value,
            p_streak_freezes:+$('#adm-fr').value,
            p_pending_boxes:+$('#adm-bx').value,
            p_banned:$('#adm-ban').checked,
            p_is_admin:$('#adm-isadm').checked
          });
          closeModal();say('تم تحديث بيانات المستخدم فوراً ✅');refresh();
        }catch(e){say(errMsg(e))}
      };
    });
    return;
  }
  return _origAdminAct(a,u);
};

window.addEventListener('beforeunload',()=>{
  S.subs.forEach(s=>{if(s.tm&&s.tm.run)s.tm.lastAt=Date.now()});
  try{localStorage.setItem(curKey,JSON.stringify(S))}catch(e){}
});
