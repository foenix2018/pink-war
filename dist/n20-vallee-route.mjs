export function approachURL(href){
 const u=new URL(href);
 if(u.searchParams.get('entree')==='interieur'||u.searchParams.has('aerial')||u.searchParams.has('debug'))return null;
 const next=new URL('./vallee-nocturne/index.html',u);
 next.search=u.search;next.hash=u.hash;
 return next.href;
}
export function refugeURL(href){
 const u=new URL(href);
 const next=new URL('../niveau20.html',u);
 next.search=u.search;next.hash=u.hash;next.searchParams.set('entree','interieur');
 return next.href;
}

const ARRIVAL='pinkwars:n20:arrival';
export function saveValleyArrival(character,run,storage){
 try {(storage??globalThis.sessionStorage).setItem(ARRIVAL,JSON.stringify({character,hp:run.hp,shield:run.shield,at:Date.now()}));}
 catch {}
}
export function takeValleyArrival(character,storage){
 try{
   storage??=globalThis.sessionStorage;const raw=storage.getItem(ARRIVAL);
   if(!raw)return null;storage.removeItem(ARRIVAL);
   const v=JSON.parse(raw);
   if(v.character!==character||Date.now()-v.at>600000||!Number.isFinite(v.hp)||!Number.isFinite(v.shield)||v.hp<=0)return null;
   return {hp:Math.min(100,v.hp),shield:Math.max(0,Math.min(50,v.shield))};
 }catch{return null;}
}
