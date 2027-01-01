/* خاص بتطبيق الهاتف فقط: الدخول بـ Google، زر الرجوع، والتحديثات */
(function(){
const C=window.Capacitor;if(!C||!C.isNativePlatform())return;
const P=C.Plugins,BACK='site.tarkiz.app://login',REL='https://github.com/lititcho/trkiz/releases/',K='trkiz.oauth';
window.nativeGoogle=async msg=>{
  const {data,error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:BACK,skipBrowserRedirect:true}});
  if(error){msg('تعذّر الاتصال بـ Google');return}
  localStorage.setItem(K,Date.now());await P.Browser.open({url:data.url});
};
P.App.addListener('appUrlOpen',async({url})=>{
  if(!url.startsWith(BACK)||Date.now()-(+localStorage.getItem(K)||0)>600000)return;
  localStorage.removeItem(K);P.Browser.close().catch(()=>{});
  const q=new URLSearchParams(url.split('#')[1]||''),a=q.get('access_token'),r=q.get('refresh_token');
  if(!a||!r){say('تعذّر الدخول');return}
  const {error}=await sb.auth.setSession({access_token:a,refresh_token:r});
  if(error)say('تعذّر الدخول');else closeModal();
});
P.App.addListener('backButton',()=>{if($('#ov .modal'))closeModal();else if(M.open)msgClose();else P.App.minimizeApp()});
const U=P.CapacitorUpdater;U.notifyAppReady();
(async()=>{try{
  const mine=+(await (await fetch('version.txt')).text());
  let d=(await P.CapacitorHttp.get({url:REL+'latest/download/version.json'})).data;if(typeof d==='string')d=JSON.parse(d);
  const v=+d.version;if(!(v>mine))return;
  const old=(await U.list()).bundles.find(b=>b.version===String(v)&&b.status!=='error');
  const b=old||await U.download({url:REL+'download/v'+v+'/app.zip',version:String(v)});
  await U.next({id:b.id});say('تحديث جديد جاهز، يتطبق كي تعاود تفتح التطبيق');
}catch(e){}})();
})();
