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
