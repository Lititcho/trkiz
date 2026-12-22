/* الشخصيات 3D */
const HEROES={neo:{n:'Neo',c:['#1d5fe0','#17171f','#1d5fe0'],hair:'#3a2418'},luna:{n:'Luna',c:['#7b3fe4','#d9d2c6','#7b3fe4'],hair:'#2e1b14',long:1,phones:1},byte:{n:'Byte',c:['#f2f4f8','#2a2d3a','#35d0ff'],bot:1},raze:{n:'Raze',c:['#18161c','#18161c','#d9202e'],hair:'#4a2a18',hood:1},nova:{n:'Nova',c:['#f4eef2','#ddd3c4','#ff8fc0'],hair:'#5a3422',long:1,bow:1},zed:{n:'Zed',c:['#15121f','#15121f','#8b4dff'],hood:2,phones:1}};
const SKINS=['الأصلي','ليلي','زمرد','لهب','ذهبي','محيط','وردي','ثلجي','ظل','أسطوري'];
const PAL=[0,['#232946','#121629','#eebbc3'],['#0f8a5f','#14261f','#7dffc4'],['#d9480f','#241611','#ffc233'],['#d4a017','#2b2410','#fff1a8'],['#0b7285','#102a43','#66e3ff'],['#e64980','#f8d7e3','#ffffff'],['#e9f1fa','#aebfd4','#4dabf7'],['#101014','#1c1c24','#ff3355'],['#5f1bbf','#160a2e','#ffd43b']];
let three;const load3=()=>three||(three=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';s.onload=ok;s.onerror=()=>{three=null;no()};document.head.appendChild(s)}));
function buildHero(id,skin){
  const T=THREE,h=HEROES[id]||HEROES.neo,[top,pant,acc]=PAL[skin]||h.c,root=new T.Group();
  const mat=(c,glow)=>new T.MeshStandardMaterial({color:c,roughness:.6,emissive:glow?c:'#000'});
  const add=(g,c,x,y,z,p=root,glow)=>{const m=new T.Mesh(g,mat(c,glow));m.position.set(x,y,z);p.add(m);return m};
  const ball=(r,c,x,y,z,p,glow)=>add(new T.SphereGeometry(r,24,18),c,x,y,z,p,glow),cap=(r,l,c,x,y,z,p)=>add(new T.CapsuleGeometry(r,l,6,14),c,x,y,z,p),box=(w,H,d,c,x,y,z,p,glow)=>add(new T.BoxGeometry(w,H,d),c,x,y,z,p,glow);
  const skinC='#e8ad86';
  for(const s of[-1,1]){cap(.17,.8,h.bot?top:pant,s*.22,.75,0);cap(.17,.16,acc,s*.22,.15,.1).rotation.x=Math.PI/2;box(.36,.07,.55,'#fff',s*.22,.03,.1)}
  cap(.4,.45,top,0,1.7,0);box(.3,.07,.05,h.bot?acc:'#fff',0,1.9,.4);box(.08,.24,.05,h.bot?acc:'#fff',0,1.76,.41);
  const arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.5,1.98,0);a.rotation.z=s*.18;root.add(a);cap(.13,.6,top,0,-.38,0,a);ball(.13,h.bot||h.hood===2?top:skinC,0,-.86,0,a);return a});
  const head=new T.Group();head.position.y=2.75;root.add(head);
  if(h.bot){ball(.62,top,0,0,0,head);ball(.5,'#0b0d14',0,0,.18,head).scale.set(1,.75,1);for(const s of[-1,1]){add(new T.TorusGeometry(.1,.03,8,16,Math.PI),acc,s*.2,.02,.69,head,1);ball(.18,acc,s*.62,0,0,head).scale.x=.6}box(.04,.3,.04,top,.3,.68,0,head);ball(.08,acc,.3,.86,0,head,1)}
  else{ball(.55,h.hood===2?'#07060c':skinC,0,0,0,head);
    for(const s of[-1,1]){if(h.hood===2)box(.2,.07,.05,acc,s*.2,.02,.54,head,1).rotation.z=s*.35;else{ball(.07,'#2a160e',s*.19,0,.51,head);box(.19,.04,.04,h.hair,s*.19,.14,.52,head)}}
    if(h.hair){add(new T.SphereGeometry(.59,24,16,0,Math.PI*2,0,1.15),h.hair,0,.04,-.02,head).rotation.x=-.3;for(let i=0;i<9;i++)ball(.19,h.hair,Math.cos(i*.7)*.34,.43+(i%2)*.08,Math.sin(i*.7)*.3-.06,head)}
    if(h.long)for(const s of[-1,0,1])cap(.22,.8,h.hair,s*.32,-.42,-.36,head);
    if(h.hood===2)add(new T.SphereGeometry(.68,24,18,Math.PI*.8,Math.PI*1.4),top,0,.04,0,head);
    if(h.hood===1)add(new T.TorusGeometry(.33,.13,10,24),acc,0,2.15,-.06).rotation.x=1.35;
    if(h.phones){add(new T.TorusGeometry(.62,.05,8,24,Math.PI),acc,0,0,0,head);for(const s of[-1,1])ball(.19,acc,s*.6,0,0,head).scale.x=.6}
    if(h.bow){for(const s of[-1,1])ball(.11,acc,.4+s*.1,.38,.34,head).scale.z=.4;box(.6,.7,.28,acc,0,1.65,-.48)}
  }
  return{root,head,arms};
}
async function hero3d(el,id,skin){
  el.innerHTML='<div class="mut">جارٍ التحميل…</div>';
  try{
    await load3();const T=THREE,r=new T.WebGLRenderer({antialias:true,alpha:true}),sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,50);
    cam.position.set(0,2.1,8);cam.lookAt(0,1.75,0);r.setPixelRatio(Math.min(devicePixelRatio,2));
    sc.add(new T.HemisphereLight('#ffffff','#443377',.95));const d=new T.DirectionalLight('#ffffff',.6);d.position.set(3,5,4);sc.add(d);
    const m=buildHero(id,skin);sc.add(m.root);
    const ring=new T.Mesh(new T.TorusGeometry(.85,.035,8,48),new T.MeshBasicMaterial({color:(PAL[skin]||HEROES[id].c)[2]}));ring.rotation.x=Math.PI/2;sc.add(ring);
    el.innerHTML='';el.appendChild(r.domElement);
    let spin=0,px=null,jump=-9,w=0;const cv=r.domElement,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    cv.style.touchAction='pan-y';cv.onpointerdown=e=>{px=e.clientX;jump=performance.now()/1000};cv.onpointerup=cv.onpointerleave=()=>px=null;cv.onpointermove=e=>{if(px!=null){spin+=(e.clientX-px)*.012;px=e.clientX}};
    (function loop(ms){
      if(!cv.isConnected){if(ms){r.dispose();r.forceContextLoss();return}}
      if(el.clientWidth!==w){w=el.clientWidth;const H=el.clientHeight||320;r.setSize(w,H);cam.aspect=w/H;cam.updateProjectionMatrix()}
      const t=(ms||0)/1000,j=t-jump;
      m.root.rotation.y=spin+(still?0:Math.sin(t*.6)*.25);
      m.root.position.y=j<.6?Math.sin(j/.6*Math.PI)*.45:0;
      if(!still){m.head.rotation.z=Math.sin(t*1.3)*.06;m.head.position.y=2.75+Math.sin(t*2.2)*.025;m.arms[0].rotation.x=Math.sin(t*2.2)*.08;m.arms[1].rotation.z=t%6<2?2.5+Math.sin(t*9)*.25:.18}
      r.render(sc,cam);requestAnimationFrame(loop);
    })();
  }catch(e){el.innerHTML='<div class="mut">تعذّر عرض 3D على هذا الجهاز.</div>'}
}
async function heroData(){
  if(sb&&user)try{return await rpc('hero_me')}catch(e){}
  let l={};try{l=JSON.parse(localStorage.getItem('trkiz.hero'))||{}}catch(e){}
  return{hero:l.hero,skin:l.skin,hours:0,rules:null,grants:[]};
}
const heroOpen=(d,h,s)=>{if(!d.rules)return['neo','luna','byte'].includes(h)&&s<2;const r=d.rules.find(x=>x.hero===h&&x.skin===s);return!!r&&(r.challenge?d.grants.includes(h+':'+s):d.hours>=r.hours)};
const heroNeed=(d,h,s)=>{const r=d.rules&&d.rules.find(x=>x.hero===h&&x.skin===s);return!r?'سجّل الدخول':r.challenge?'🏆 '+esc(r.challenge):'⏱ '+r.hours+' ساعة تركيز'};
async function pageHeroes(){
  const el=$('#pg-heroes'),d=await heroData();let h=HEROES[d.hero]?d.hero:'neo',s=d.skin||0;
  el.innerHTML='<div class="card"><h3>🦸 شخصياتي</h3><div id="hv" class="hv"></div><div class="mut" id="hi" style="text-align:center"></div><div class="row hg" id="hl"></div><h3>السكنات</h3><div class="row hg" id="hs"></div><button class="btn wide" id="hok">استعمال هذه الشخصية</button></div>';
  const draw=()=>{
    const ok=heroOpen(d,h,0)&&heroOpen(d,h,s);
    $('#hl').innerHTML=Object.keys(HEROES).map(k=>`<button class="chip ${k===h?'on':''}" data-h="${k}">${heroOpen(d,k,0)?'':'🔒 '}${HEROES[k].n}</button>`).join('');
    $('#hs').innerHTML=SKINS.map((n,i)=>`<button class="chip ${i===s?'on':''}" data-s="${i}"><i style="background:${(PAL[i]||HEROES[h].c)[0]}"></i>${heroOpen(d,h,i)?'':'🔒 '}${n}</button>`).join('');
    $('#hi').innerHTML=ok?'اضغط على الشخصية لتقفز، واسحب لتدويرها':heroNeed(d,h,heroOpen(d,h,0)?s:0);
    $('#hok').disabled=!ok;hero3d($('#hv'),h,s);
    $$('[data-h]').forEach(b=>b.onclick=()=>{h=b.dataset.h;s=0;draw()});
    $$('[data-s]').forEach(b=>b.onclick=()=>{s=+b.dataset.s;draw()});
  };
  $('#hok').onclick=async()=>{try{if(sb&&user)await rpc('hero_save',{p_hero:h,p_skin:s});else localStorage.setItem('trkiz.hero',JSON.stringify({hero:h,skin:s}));say('تم الحفظ')}catch(e){say(errMsg(e))}};
  draw();
}
async function heroProfile(card,un){
  let p=null;try{p=await rpc('hero_public',{p_username:un})}catch(e){}
  if(!p||!HEROES[p.hero]||!card.isConnected)return;
  const v=document.createElement('div');v.className='hv';card.prepend(v);hero3d(v,p.hero,p.skin);
}
function heroAdmin(el){
  const c=document.createElement('div');c.className='card';
  c.innerHTML=`<h3>🦸 تحديات الشخصيات</h3><div class="row"><select id="ah">${Object.keys(HEROES).map(k=>`<option value="${k}">${HEROES[k].n}</option>`).join('')}</select><select id="as">${SKINS.map((n,i)=>`<option value="${i}">${i?n:'فتح الشخصية'}</option>`).join('')}</select></div>
  <div class="row"><input id="ahr" type="number" min="0" placeholder="عدد الساعات"><input id="ach" placeholder="أو نص التحدي" style="flex:1"><button class="btn" id="asv">حفظ الشرط</button></div>
  <div class="row"><input id="aun" placeholder="اسم مستخدم أكمل التحدي" style="flex:1"><button class="btn g" id="agr">منح</button></div>`;
  el.appendChild(c);
  const run=(fn,extra)=>async()=>{try{await rpc(fn,{p_hero:$('#ah').value,p_skin:+$('#as').value,...extra()});say('تم')}catch(e){say(errMsg(e))}};
  $('#asv').onclick=run('hero_set_rule',()=>({p_hours:+$('#ahr').value||0,p_challenge:$('#ach').value.trim()}));
  $('#agr').onclick=run('hero_grant',()=>({p_username:$('#aun').value.trim().replace(/^@/,'')}));
}
if(S.nav==='heroes')pageHeroes();
