// Disposable browser profile only. Use the game serializer, real venue resets,
// reload logic and renderer. No external storage or network involved.
window.sfx=new Proxy(window.sfx,{get:(a,k)=>k==='beat'?()=>null:()=>false});
(()=>{
 let checks=0;
 const check=(ok,label)=>{if(!ok)throw Error(label+' / '+level+' / '+vault.warning);checks++};
 localStorage.setItem('unrelated.key','stay');
 const start=n=>{$('venue').value=n;reset();playing=true;update(.016)};
 const fail=fn=>{try{fn();return false}catch{return true}};
 for(const n of campaign){
  start(n);player.hp=89;
  check(saveRun(),'save');const old=readSlot(n);
  check(old?.player?.hp===89,'read');
  player.hp=72;check(saveRun(),'save again');
  const save=readSlot(n);reset();restoreRun(save);update(.016);render();
  check(player.hp===72&&readSlot(n).player.hp===72,'resume');
  check(JSON.parse(vault.previousSlot(saveKey+n)).player.hp===89,'history');
 }
 start(1);player.hp=56;stats.elapsed=65;nextBackup=60;update(.01);
 check(readSlot(1).player.hp===56,'periodic');
 $('periodic').checked=false;player.hp=40;stats.elapsed=140;update(.01);
 check(readSlot(1).player.hp===56,'periodic disabled');$('periodic').checked=true;
 const disk1=localStorage.getItem(saveKey+1);const legacy=readSlot(1);delete legacy.savedAt;
 localStorage.setItem(saveKey+1,JSON.stringify(legacy));
 check(readSlot(1)?.player?.hp===56,'R42B migration');
 localStorage.setItem(saveKey+1,disk1);
 const key=saveKey+18,current=localStorage.getItem(key);
 localStorage.setItem(key,current.slice(0,-10));
 check(readSlot(18).player.hp===89,'recover');
 localStorage.setItem(key,current);
 const before=vault.snapshot(),file=vault.encode(before);
 check(vault.decode(file).data[key]===before[key],'roundtrip');
 check(fail(()=>vault.decode(file.slice(0,-5))),'truncated');
 check(fail(()=>vault.decode(file.replace('Drenched','Other'))),'wrong game');
 check(fail(()=>vault.decode(file.replace('72','99'))),'checksum');
 check(fail(()=>vault.decode(vault.encode({'other.key':'1'}))),'scope');
 const broken=JSON.parse(before[key]);broken.player.x=999;
 check(fail(()=>vault.decode(vault.encode({[key]:JSON.stringify(broken)}))),'position');
 check(fail(()=>vault.decode(vault.encode({[prefKey]:'{"music":125}'}))),'preferences');
 const orig=Storage.prototype.setItem;
 let fault=true;
 Storage.prototype.setItem=function(k,v){
  if(k===key&&fault){fault=false;throw Error('injected failure')}
  return orig.call(this,k,v);
 };
 try{
  check(fail(()=>vault.replace({[key]:before[key]})),'import interrupted');
  check(!localStorage.getItem('drenched.pending43')&&Object.keys(before).every(k=>vault.getItem(k)===before[k]),'rollback');
 }finally{Storage.prototype.setItem=orig}
 check(localStorage.getItem('unrelated.key')==='stay','other app');
 vault.setItem('drenched.badge.HELL HATH NO FURY','1');
 for(const id of Object.keys(modes)){
  configureRun(id);start(0);player.hp=id==='glass'?1:61;check(saveRun(),id);
  check(readSlot(0).player.hp===player.hp,'mode isolation');
 }
 dailyDate='2000-01-01';check(!readSlot(0),'stale daily');
 configureRun('story');start(0);player.hp=45;
 const prior=localStorage.getItem(saveKey+0),last=localStorage.getItem(saveKey+'last');
 Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')};
 try{
  check(!saveRun()&&readSlot(0).player.hp===45,'session copy');
  check(localStorage.getItem(saveKey+0)===prior&&localStorage.getItem(saveKey+'last')===last,'preserve disk');
  check(JSON.parse(vault.decode(vault.encode(vault.snapshot())).data[saveKey+0]).player.hp===45,'session export');
 }finally{Storage.prototype.setItem=orig}
 check(saveRun(),'retry');
 localStorage.setItem(saveKey+0,prior);player.hp=31;
 check(!saveRun()&&localStorage.getItem(saveKey+0)===prior,'stale tab');
 return {checks,venues:campaign.length,modes:Object.keys(modes).length};
})()
