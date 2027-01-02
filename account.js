/* مزامنة بيانات الطالب، البيانات الإلزامية، الشارة السوداء، والإبلاغ */
const BSET=new Set();
window.BSET_HAS=p=>BSET.has(String(p.user||p.username||'').toLowerCase());
(function(){
if(!sb)return;
const jget=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* ---- المزامنة: البيانات محفوظة في قاعدة البيانات وتظهر في أي جهاز ---- */
const sig=()=>JSON.stringify(S,(k,v)=>k==='nav'||k==='tab'?undefined:k==='run'?false:v);
let last=sig(),lastKey=curKey,ready=null,busy=false,pushed=0;
const meta=()=>jget('trkiz.sync.'+user.id)||{at:null,dirty:false},setMeta=m=>jset('trkiz.sync.'+user.id,m);
const save0=saveNow;
saveNow=function(){save0();if(!user||curKey!==ukey(user.id))return;const s=sig();if(lastKey!==curKey){lastKey=curKey;last=s;return}if(s!==last){last=s;setMeta({...meta(),dirty:true})}};
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
function merge(a,b){ /* a من السيرفر، b من هذا الجهاز: لا يضيع شيء */
  if(Array.isArray(a)&&Array.isArray(b)){
    if(![...a,...b].every(x=>isObj(x)&&x.id))return b.length?b:a;
    const m=new Map(a.map(x=>[x.id,x]));b.forEach(x=>m.set(x.id,m.has(x.id)?merge(m.get(x.id),x):x));return[...m.values()];
  }
  if(isObj(a)&&isObj(b)){const o={...a};Object.keys(b).forEach(k=>o[k]=k in a?merge(a[k],b[k]):b[k]);return o}
  if(typeof a==='number'&&typeof b==='number')return Math.max(a,b);
  if(typeof a==='boolean')return a||!!b;
  return b===''||b==null?a:b;
}
function apply(data){
  const nav=S.nav;jset(curKey,{...data,nav});S=readState(curKey);lastKey=curKey;last=sig();
  killFrame();fvKey='';closeModal();renderNav();render();
}
async function row(cols){const {data,error}=await sb.from('user_state').select(cols).eq('user_id',user.id).maybeSingle();if(error)throw error;return data}
async function pull(){
  const uid=user.id,r=await row('data,updated_at');if(!user||user.id!==uid||curKey!==ukey(uid))return;
  const m=meta();
  if(!r){setMeta({at:null,dirty:true})}
  else if(r.updated_at!==m.at){
    if(S.subs.some(s=>s.tm&&s.tm.run))return; /* لا نقاطع مؤقتاً شغّالاً */
    const merged=(m.at&&!m.dirty)?r.data:merge(r.data,JSON.parse(sig()));
    apply(merged);setMeta({at:r.updated_at,dirty:!!(!m.at||m.dirty)});
  }
  if(lastKey!==curKey){lastKey=curKey;last=sig()}
  ready=uid;
}
async function push(){
  const r=await row('updated_at');
  if(r&&r.updated_at!==meta().at){await pull();return}
  const s=sig();
  const {data,error}=await sb.from('user_state').upsert({user_id:user.id,data:JSON.parse(s),updated_at:new Date().toISOString()}).select('updated_at').single();
  if(error)throw error;
  setMeta({at:data.updated_at,dirty:sig()!==s});pushed=Date.now();
}
async function tick(force){
  if(busy||!user||curKey!==ukey(user.id))return;busy=true;
  try{if(ready!==user.id||force==='pull')await pull();else if(meta().dirty&&(force||Date.now()-pushed>5000))await push()}catch(e){}
  busy=false;
}
setInterval(tick,3000);
document.addEventListener('visibilitychange',()=>{saveNow();tick(document.hidden?true:'pull')});

/* ---- الاسم واللقب وتاريخ الميلاد: إلزامية ---- */
let checked=null,gate=null;
async function identity(){
  if(!user){checked=null;if(gate){gate.remove();gate=null}return}
  if(checked===user.id||gate||!prof)return;
  const uid=user.id,{data,error}=await sb.from('user_private').select('user_id').eq('user_id',uid).maybeSingle();
  if(error||!user||user.id!==uid||gate)return;
  if(data){checked=uid;return}
  const needU=/^student_/.test(prof.username||'');
  gate=document.createElement('div');gate.id='gate';
  gate.innerHTML=`<div class="card"><h3>أكمل معلوماتك</h3><p class="mut">كل الخانات إلزامية. تاريخ الميلاد لا يظهر للمستخدمين الآخرين.</p>
    <label>الاسم<input id="g-f" maxlength="40" autocomplete="given-name"></label><label>اللقب<input id="g-l" maxlength="40" autocomplete="family-name"></label>
    <label>تاريخ الميلاد<input id="g-b" type="date" min="1930-01-01" max="${new Date().getFullYear()-5}-12-31"></label>
    ${needU?'<label>اسم المستخدم<input id="g-u" dir="ltr" maxlength="20" placeholder="a-z 0-9 _"></label>':''}
    <div class="msg" id="g-m"></div><button class="btn wide" id="g-ok">حفظ</button><button class="btn g wide" id="g-out">تسجيل الخروج</button></div>`;
  document.body.appendChild(gate);
  const q=s=>gate.querySelector(s),msg=t=>q('#g-m').textContent=t;
  q('#g-out').onclick=async()=>{await sb.auth.signOut({scope:'local'});gate.remove();gate=null};
  q('#g-ok').onclick=async()=>{
    const f=q('#g-f').value.trim(),l=q('#g-l').value.trim(),b=q('#g-b').value,u=needU?q('#g-u').value.trim().toLowerCase():'';
    if(f.length<2||l.length<2||!b||(needU&&!u))return msg('املأ كل الخانات');
    if(needU&&(!/^[a-z0-9_]{3,20}$/.test(u)||/^student_/.test(u)))return msg('اسم المستخدم: من 3 إلى 20 حرفاً لاتينياً أو أرقاماً أو _');
    q('#g-ok').disabled=true;
    try{
      if(needU){const {error}=await sb.from('profiles').update({username:u}).eq('id',user.id);if(error){msg('اسم المستخدم محجوز، اختر غيره');q('#g-ok').disabled=false;return}}
      await rpc('save_identity',{p_first:f,p_last:l,p_birth:b});checked=user.id;gate.remove();gate=null;await loadProfile();renderAcct();
    }catch(e){msg('تعذّر الحفظ، تأكد من المعلومات');q('#g-ok').disabled=false}
  };
}
setInterval(()=>identity().catch(()=>{}),2000);

/* ---- الشارة السوداء والإبلاغ داخل الملف الشخصي ---- */
const loadBlack=async()=>{try{const a=await rpc('black_users');BSET.clear();(a||[]).forEach(u=>BSET.add(String(u).toLowerCase()))}catch(e){}};
loadBlack();setInterval(loadBlack,60000);
const show0=showProfile;
showProfile=async function(un,isMe){
  await show0(un,isMe);
  const card=$('#ov .modal:not(.out) .card');
  if(!card||!user||!un||un===ANON)return;
  const me=isMe||(prof&&prof.username===un);
  const add=(text,fn)=>{const b=document.createElement('button');b.className='btn g wide';b.style.marginTop='8px';b.textContent=text;b.onclick=fn;card.appendChild(b)};
  if(adm()){const on=BSET.has(un.toLowerCase());add(on?'⚫ سحب الشارة السوداء':'⚫ منح الشارة السوداء',async()=>{try{await rpc('admin_set_black',{p_username:un,p_on:!on});await loadBlack();say('تم');closeModal()}catch(e){say(errMsg(e))}})}
  if(!me)add('🚩 إبلاغ عن هذا المستخدم',()=>{
    openModal('<b>سبب الإبلاغ</b><textarea id="rp-t" maxlength="500" rows="4" style="width:100%"></textarea><button class="btn wide" id="rp-ok">إرسال</button><button class="btn g wide" id="rp-no">إلغاء</button>',()=>{
      $('#rp-no').onclick=closeModal;
      $('#rp-ok').onclick=async()=>{const t=$('#rp-t').value.trim();if(t.length<2)return say('اكتب السبب');try{await rpc('report_user',{p_username:un,p_reason:t});closeModal();say('وصل البلاغ إلى الإدارة')}catch(e){say(errMsg(e))}};
    });
  });
};
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-pf]');if(el&&!el.onclick)showProfile(el.dataset.pf,el.dataset.me==='1')});
})();
