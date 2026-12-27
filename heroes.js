/* الشخصيات 3D */
const HEROES={neo:{n:'Neo',c:['#1d5fe0','#17171f','#1d5fe0'],hair:'#3a2418'},luna:{n:'Luna',c:['#7b3fe4','#d9d2c6','#7b3fe4'],hair:'#2e1b14',long:1,phones:1},byte:{n:'Byte',c:['#f2f4f8','#2a2d3a','#35d0ff'],bot:1},raze:{n:'Raze',c:['#18161c','#18161c','#d9202e'],hair:'#4a2a18',hood:1},nova:{n:'Nova',c:['#f4eef2','#ddd3c4','#ff8fc0'],hair:'#5a3422',long:1,bow:1},zed:{n:'Zed',c:['#15121f','#15121f','#8b4dff'],hood:2,phones:1}};
const SKINS=['الأصلي','ليلي','زمرد','لهب','ذهبي','محيط','وردي','ثلجي','ظل','أسطوري'];
const PAL=[0,['#232946','#121629','#eebbc3'],['#0f8a5f','#14261f','#7dffc4'],['#d9480f','#241611','#ffc233'],['#d4a017','#2b2410','#fff1a8'],['#0b7285','#102a43','#66e3ff'],['#e64980','#f8d7e3','#ffffff'],['#e9f1fa','#aebfd4','#4dabf7'],['#101014','#1c1c24','#ff3355'],['#5f1bbf','#160a2e','#ffd43b']];
const HUE={neo:[220,30],luna:[265,30],byte:[198,28],raze:[355,13,.68,.3],nova:[332,16,.36,.62],zed:[265,32]};
function toHsv(r,g,b){const v=Math.max(r,g,b),d=v-Math.min(r,g,b);let h=!d?0:v===r?(g-b)/d:v===g?(b-r)/d+2:(r-g)/d+4;return[(h*60+360)%360,v?d/v:0,v/255]}
function paint(cv,img,id,skin){
  cv.width=img.width;cv.height=img.height;const x=cv.getContext('2d');x.drawImage(img,0,0);
  if(!PAL[skin])return;
  const hex=PAL[skin][0],[th,ts,tv]=toHsv(...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))),[c,w,ms=.38,mv=.2]=HUE[id],data=x.getImageData(0,0,cv.width,cv.height),p=data.data;
  for(let i=0;i<p.length;i+=4){
    const[h,s,v]=toHsv(p[i],p[i+1],p[i+2]),dist=Math.abs((h-c+540)%360-180);
    if(dist>w||s<ms||v<mv)continue;
    const S=ts*Math.min(1,s/.75),V=Math.min(1,v*(.35+.8*tv))*255;
    [5,3,1].forEach((n,j)=>{const k=(n+th/60)%6;p[i+j]=V-V*S*Math.max(0,Math.min(k,4-k,1))});
  }
  x.putImageData(data,0,0);
}
const HC={};
function heroImage(id,skin){const k=id+':'+skin;return HC[k]||(HC[k]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');paint(c,i,id,skin);ok(c)};i.onerror=()=>{delete HC[k];no()};i.src='hero-'+id+'.webp'}))}
function hero3d(el,id,skin){
  el.innerHTML='<div class="hstage"><div class="hring"></div><div class="htilt"><div class="hfloat"><canvas role="img"></canvas></div></div></div>';
  const st=el.firstChild,tilt=st.querySelector('.htilt'),cv=st.querySelector('canvas');
  cv.setAttribute('aria-label',HEROES[id].n);
  st.style.setProperty('--hc',(PAL[skin]||HEROES[id].c)[skin?0:2]);
  cv.style.opacity=0;
  heroImage(id,skin).then(c=>{if(!cv.isConnected)return;cv.width=c.width;cv.height=c.height;cv.getContext('2d').drawImage(c,0,0);cv.style.opacity=1}).catch(()=>{if(st.isConnected)el.innerHTML='<div class="mut">تعذّر تحميل صورة الشخصية.</div>'});
  let raf=0;
  st.onpointermove=e=>{const x=e.clientX;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const r=st.getBoundingClientRect();tilt.style.transform=`rotateY(${((x-r.left)/r.width-.5)*16}deg)`})};
  st.onpointerleave=st.onpointerup=st.onpointercancel=()=>{cancelAnimationFrame(raf);tilt.style.transform=''};
  cv.onanimationend=()=>cv.classList.remove('hjump');
  st.onclick=()=>{cv.classList.remove('hjump');void cv.offsetWidth;cv.classList.add('hjump')};
}
async function heroData(){
  if(sb&&user)try{return await rpc('hero_me')}catch(e){}
  let l={};try{l=JSON.parse(localStorage.getItem('trkiz.hero'))||{}}catch(e){}
  return{hero:l.hero,skin:l.skin,hours:0,rules:null,grants:[]};
}
const heroOpen=(d,h,s)=>{if((d.blocked||[]).includes(h))return false;if(!d.rules)return['neo','luna','byte'].includes(h)&&s<2;const r=d.rules.find(x=>x.hero===h&&x.skin===s);return!!r&&(r.challenge?d.grants.includes(h+':'+s):d.hours>=r.hours)};
const heroNeed=(d,h,s)=>{const r=d.rules&&d.rules.find(x=>x.hero===h&&x.skin===s);return!r?'سجّل الدخول':r.challenge?'🏆 '+esc(r.challenge):'⏱ '+r.hours+' ساعة تركيز'};
async function pageHeroes(){
  const el=$('#pg-heroes'),d=await heroData();const avail=Object.keys(HEROES).filter(k=>!(d.blocked||[]).includes(k));
  if(!avail.length){el.innerHTML='<div class="card mut">لا توجد شخصيات متاحة لك حالياً.</div>';if(prof&&prof.is_admin)heroAdmin(el);return}
  let h=avail.includes(d.hero)?d.hero:avail[0],s=avail.includes(d.hero)?d.skin||0:0;
  el.innerHTML='<div class="card"><h3>🦸 شخصياتي</h3><div id="hv" class="hv"></div><div class="mut" id="hi" style="text-align:center"></div><div class="row hg" id="hl"></div><h3>السكنات</h3><div class="row hg" id="hs"></div><button class="btn wide" id="hok">استعمال هذه الشخصية</button></div>';
  const draw=()=>{
    const ok=heroOpen(d,h,0)&&heroOpen(d,h,s);
    $('#hl').innerHTML=avail.map(k=>`<button class="chip ${k===h?'on':''}" data-h="${k}">${heroOpen(d,k,0)?'':'🔒 '}${HEROES[k].n}</button>`).join('');
    $('#hs').innerHTML=SKINS.map((n,i)=>`<button class="chip ${i===s?'on':''}" data-s="${i}"><i style="background:${(PAL[i]||HEROES[h].c)[0]}"></i>${heroOpen(d,h,i)?'':'🔒 '}${n}</button>`).join('');
    $('#hi').innerHTML=ok?'اضغط على الشخصية لتقفز، وحرّك المؤشر لتميل':heroNeed(d,h,heroOpen(d,h,0)?s:0);
    $('#hok').disabled=!ok;hero3d($('#hv'),h,s);
    $$('[data-h]').forEach(b=>b.onclick=()=>{h=b.dataset.h;s=0;draw()});
    $$('[data-s]').forEach(b=>b.onclick=()=>{s=+b.dataset.s;draw()});
  };
  $('#hok').onclick=async()=>{try{if(sb&&user)await rpc('hero_save',{p_hero:h,p_skin:s});else localStorage.setItem('trkiz.hero',JSON.stringify({hero:h,skin:s}));say('تم الحفظ')}catch(e){say(errMsg(e))}};
  draw();
}
async function heroProfile(card,un){
  let p=null;try{p=await rpc('hero_public',{p_username:un})}catch(e){}
  if(sb&&user)rpc('seen_of',{p_username:un}).then(t=>{if(!card.isConnected)return;const d=document.createElement('div');d.style.textAlign='center';d.dataset.pres=un;d.dataset.t=t||'';d.dataset.k='full';card.prepend(d)}).catch(()=>{});
  if(!p||!HEROES[p.hero]||!card.isConnected)return;
  const v=document.createElement('div');v.className='hv';card.prepend(v);hero3d(v,p.hero,p.skin);
}
function heroAdmin(el){
  const c=document.createElement('div');c.className='card';
  c.innerHTML=`<h3>🦸 تحديات الشخصيات</h3><div class="row"><select id="ah">${Object.keys(HEROES).map(k=>`<option value="${k}">${HEROES[k].n}</option>`).join('')}</select><select id="as">${SKINS.map((n,i)=>`<option value="${i}">${i?n:'فتح الشخصية'}</option>`).join('')}</select></div>
  <div class="row"><input id="ahr" type="number" min="0" placeholder="عدد الساعات"><input id="ach" placeholder="أو نص التحدي" style="flex:1"><button class="btn" id="asv">حفظ الشرط</button></div>
  <div class="row"><input id="aun" placeholder="اسم مستخدم أكمل التحدي" style="flex:1"><button class="btn g" id="agr">منح</button></div>
  <h3>منع أو إرجاع الشخصية المختارة</h3><div class="row"><input id="abu" placeholder="اسم المستخدم (فارغ = الجميع)" style="flex:1"><button class="btn" id="abk">منع</button><button class="btn g" id="abr">إرجاع</button></div>`;
  c.querySelectorAll('#abk,#abr').forEach(b=>b.onclick=async()=>{const name=c.querySelector('#abu').value.trim(),on=b.id==='abk';if(!name&&!confirm((on?'منع':'إرجاع')+' هذه الشخصية للجميع؟'))return;try{await rpc('admin_hero_block',{p_hero:c.querySelector('#ah').value,p_username:name,p_block:on});say('تم')}catch(e){say(errMsg(e))}});
  el.appendChild(c);
  const run=(fn,extra)=>async()=>{try{await rpc(fn,{p_hero:$('#ah').value,p_skin:+$('#as').value,...extra()});say('تم')}catch(e){say(errMsg(e))}};
  $('#asv').onclick=run('hero_set_rule',()=>({p_hours:+$('#ahr').value||0,p_challenge:$('#ach').value.trim()}));
  $('#agr').onclick=run('hero_grant',()=>({p_username:$('#aun').value.trim().replace(/^@/,'')}));
}
if(S.nav==='heroes')pageHeroes();
