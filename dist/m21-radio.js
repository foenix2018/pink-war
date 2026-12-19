/** Pure in-game ORDRE dispatch. No outside network operations. */
export function createFieldRadio(){
 const contacts=new Map();
 let online=true,received=0;
 function setOnline(value,enemies=[],time=0){
  online=!!value;
  if(online)return;
  for(const [id,r] of contacts){
   const e=enemies.find(a=>a.id===id);
   if(!e||e.awareness!=='search'||(e.lastSeenAt??-Infinity)>=r.at||(e.lastHeardAt??-Infinity)>r.at+1e-5)continue;
   if(e.lastKnownX===r.x&&e.lastKnownZ===r.z){
    e.alertedUntil=time;e.awareness='patrol';e.lastKnownX=e.homeX??e.x;e.lastKnownZ=e.homeZ??e.z;
   }
  }
  contacts.clear();
 }
 function report(sender,enemies,time){
  if(!online||!sender?.radioLinked||!Number.isFinite(sender.lastKnownX)||!Number.isFinite(sender.lastKnownZ))return 0;
  let n=0;
  for(const e of enemies){
   if(e===sender||!e.radioLinked||e.hp<=0||e.awareness==='engaged'||(e.lastSeenAt??-Infinity)>time-.35)continue;
   e.awareness='search';e.lastKnownX=sender.lastKnownX;e.lastKnownZ=sender.lastKnownZ;e.lastKnownHeight=sender.lastKnownHeight||0;
   e.alertedUntil=Math.max(e.alertedUntil||0,time+7);
   contacts.set(e.id,{at:time,x:e.lastKnownX,z:e.lastKnownZ});n++;received++;
  }
  return n;
 }
 return {report,setOnline,read:()=>({online,received,remoteContacts:contacts.size})};
}
