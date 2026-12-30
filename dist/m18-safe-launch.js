// N18 uniquement. Une trace de lancement interrompu n'établit PAS la cause ; elle déclenche
// un démarrage mobile prudent, sans écraser résolution/choix de qualité, tenue ou progression.
export function m18SafeLaunch(search,profile,{journal=[],campaign18bis=true}={}){
 const q=new URLSearchParams(search),prior=journal.some(x=>/le lancement précédent \(niveau18\.html\) s’est arrêté brutalement/i.test(String(x)));
 if(!campaign18bis||q.has('aerial'))return false;
 if(q.get('safe')==='1')return true;
 if(q.get('safe')==='0')return false;
 return !!(profile.phone&&profile.quality==='high'&&q.get('creator')!=='control'&&prior);
}
export function m18RecoveryURL(href){const u=new URL(href);u.searchParams.set('renderer','webgl');u.searchParams.set('safe','1');return u.href;}

// Same checkpoint validity as createM18Mission.start; never modify the saved campaign.
export function m18CheckpointZ({resume=true,save=null,interactions=[],stages=[]}={}){
 let stage=0;
 if(resume&&save?.version===1&&Number.isInteger(save.stage)&&save.stage>=0&&save.stage<interactions.length&&Array.isArray(save.done)&&save.done.length===save.stage&&save.done.every((id,i)=>id===interactions[i].id))stage=save.stage;
 return stages[stage]?.checkpoint?.z??0;
}
// Exactly the visible radius already used by the Blender scene. Everything else remains
// decoded; normal frustum rendering uploads distant resources well before their rooms.
export function m18WarmWindow(z,zones,{radius=2,doorAfter=6}={}){
 const i=zones.findIndex(q=>z>q.fin),centre=i<0?zones.length-1:i;
 const ids=zones.filter((q,k)=>Math.abs(k-centre)<=radius).map(q=>q.id);
 if(centre>=doorAfter)ids.push('porte');
 return ids;
}
