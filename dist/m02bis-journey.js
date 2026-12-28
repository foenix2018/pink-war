export function m02bisNextChapter(hero,search){
 const params=new URLSearchParams({character:hero==='lylu'?'lylu':'ghju'});
 const incoming=new URLSearchParams(search);
 for(const name of ['renderer','quality','vr'])if(incoming.has(name))params.set(name,incoming.get(name));
 return './niveau3.html?'+params;
}
