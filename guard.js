/* منع الغش: السيرفر يحسب الوقت، ولا يدخل الدوري إلا الوقت المؤكَّد */
(function(){
if(!sb)return;
const DEV=(()=>{try{let d=sessionStorage.getItem('trkiz.dev');if(!d){d=uid()+uid();sessionStorage.setItem('trkiz.dev',d)}return d}catch(e){return uid()+uid()}})();
const MIN=60000,running=()=>S.subs.some(s=>s.tm&&s.tm.run);
const nextGap=()=>(25+Math.random()*15)*MIN;
let next=0,lastOk=0,lastInput=Date.now(),box=null,deadline=0,chain=Promise.resolve();
['pointerdown','pointermove','keydown','scroll','touchstart'].forEach(ev=>addEventListener(ev,()=>{lastInput=Date.now()},{passive:true,capture:true}));

function stop(msg){S.subs.forEach(s=>s.tm&&(s.tm.run=false));pend.sec=0;next=0;saveNow();if(cur())renderTimer();upd();if(msg)say(msg)}

async function send(){
  if(!user||pend.sec<1||Date.now()<nextTry||(prof&&prof.banned))return;
  const sec=Math.min(pend.sec,300),subj=pend.subj||'عام';pend.sec-=sec;
  try{await rpc('log_session',{p_subject:subj,p_seconds:sec,p_tz:TZ,p_device:DEV});afterLog()}
  catch(e){const m=String((e&&e.message)||e);
    if(/other_device/.test(m))stop('المؤقت شغّال في جهاز أو تبويب آخر بنفس الحساب');
    else if(/need_break/.test(m))stop('درست 3 ساعات متواصلة. خذ راحة 10 دقائق');
    else if(/daily_limit/.test(m))stop('وصلت للحد اليومي: 12 ساعة');
    else{pend.sec+=sec;nextTry=Date.now()+30000}}
}
flush=function(){return chain=chain.then(send,send)};

async function confirmHere(){
  if(!user)return;lastOk=Date.now();next=lastOk+nextGap();
  try{await flush();await rpc('focus_confirm',{p_device:DEV,p_tz:TZ});afterLog()}catch(e){}
}
function close(){if(box){box.remove();box=null}}
async function miss(){
  close();stop('لم تؤكّد حضورك، فتوقّف المؤقت ولن تُحتسب هذه الفترة في الدوري');
  try{await chain;await rpc('focus_miss',{p_device:DEV})}catch(e){}
}
function ask(){
  if(box||!user)return;deadline=Date.now()+2*MIN;
  box=document.createElement('div');
  box.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
  box.innerHTML='<div class="card" style="text-align:center;max-width:340px"><h3>👀 راك هنا؟</h3><p class="mut">أكّد خلال دقيقتين حتى يُحتسب وقتك في الدوري.</p><button class="btn wide">نعم، راني نقرا</button></div>';
  box.querySelector('button').onclick=()=>{const late=Date.now()>deadline;if(late){miss();return}close();lastInput=Date.now();confirmHere()};
  document.body.appendChild(box);beep();
}
setInterval(()=>{
  const now=Date.now();
  if(box){if(now>deadline)miss();return}
  if(!user||!running()){next=0;return}
  if(!next){next=now+nextGap();lastOk=now;return}
  if(now>=next||(now-lastInput>20*MIN&&now-lastOk>20*MIN))ask();
},1000);

const done0=done;done=function(s){done0(s);ask()};
['#tgo','#trs'].forEach(q=>{const b=$(q),o=b.onclick;b.onclick=function(e){const was=running();o.call(this,e);if(was&&!running()&&!box)confirmHere()}});

/* مكافأة المهام المكمَّلة */
document.addEventListener('change',e=>{
  const a=e.target.dataset&&e.target.dataset.a,row=e.target.closest&&e.target.closest('#pt [data-id]');
  if(!user||!row||!((a==='ck'&&e.target.checked)||(a==='st'&&e.target.value==='done')))return;
  rpc('task_done',{p_task:row.dataset.id,p_tz:TZ}).then(afterLog).catch(()=>{});
},true);
const load0=loadProgress;
loadProgress=async function(){const p=await load0();try{const b=await rpc('my_bonus')||0;p.lvl=Math.floor(Math.sqrt((Math.floor(p.total/60)+b)/25))+1}catch(e){}return p};

/* لوحة الإدارة: حسابات بساعات غير عادية */
new MutationObserver(async()=>{
  const p=$('#pg-admin');if(!adm()||!p.children.length||$('#susp'))return;
  const c=document.createElement('div');c.className='card';c.id='susp';c.innerHTML='<h3>🚩 ساعات غير عادية (7 أيام)</h3><div class="mut">…</div>';p.appendChild(c);
  try{const r=await rpc('admin_suspicious')||[];c.lastChild.innerHTML=r.length?r.map(x=>`<div class="row"><b dir="ltr">@${esc(x.username)}</b><span class="sp"></span><span>${x.hours} س · أقصى يوم ${x.max_day_hours} س · ${x.misses} تأكيد فائت</span></div>`).join(''):'لا شيء'}catch(e){c.lastChild.textContent='تعذّر التحميل'}
}).observe($('#pg-admin'),{childList:true});
})();
