// Garde-corps et rambardes : un cadre ouvert (poteaux + lisses), pas un mur.
// OPT-IN : seul un collider marqué `openFrame: true` par le niveau qui le dessine ouvert est converti. Plusieurs niveaux
// dessinent leurs rails comme des panneaux pleins (La Brèche, rails non « roof-rail » du niveau 8) : les convertir
// rendrait traversable ce qu'on voit solide. Ne pas retirer le marquage explicite.
// Le collider de marche reste la boîte pleine ; seul le tir et la vue passent par les vraies pièces
// (platine, poteaux tous les 2,6 m, plinthe, lisse basse, lisse haute), les mêmes positions que
// `railDetail` (infrastructure-detail.js) qui dessine ces rambardes. Entre deux pièces, une balle passe.

const KINDS=new Set(['rail','garde-corps','quay-watch-hatch-rail']);

export function isOpenFrameRail(o){
  return !!o&&o.openFrame===true&&KINDS.has(o.kind)&&!o.shotParts&&o.ballistic!==false&&!o.noCollision&&!o.trigger
    &&o.surface==='metal'&&!o.slope&&!o.collisionYaw
    &&Number.isFinite(o.height)&&o.height>=.9&&o.height<=1.3
    &&Math.min(o.hx,o.hz)<=.3&&Math.max(o.hx,o.hz)>=.4;
}

export function openFrameParts(o){
  const along=o.hx>=o.hz,half=along?o.hx:o.hz,length=half*2,y0=o.y||0,H=Math.min(o.height,1.15);
  const part=(u,b,w,h,d)=>({x:o.x+(along?u:0),y:y0+b,z:o.z+(along?0:u),hx:(along?w:d)/2,hz:(along?d:w)/2,height:h,surface:'metal'});
  const out=[];
  const n=Math.max(1,Math.ceil(length/2.6));
  for(let i=0;i<=n;i++){
    const u=-half+length*i/n;
    out.push(part(u,0,.23,.07,.23));             // platine
    out.push(part(u,.07,.05,H-.07,.05));         // poteau
  }
  out.push(part(0,.10,length,.10,.10));          // plinthe
  out.push(part(0,.56,length,.04,.04));          // lisse basse
  out.push(part(0,Math.max(.1,Math.min(o.height,1.15)-.07),length,.04,.04)); // lisse haute
  return out;
}

export function withOpenFrameShots(o){
  if(!isOpenFrameRail(o))return o;
  const shotParts=openFrameParts(o);
  let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity,lo=Infinity,hi=-Infinity;
  for(const p of shotParts){
    a=Math.min(a,p.x-p.hx);b=Math.max(b,p.x+p.hx);c=Math.min(c,p.z-p.hz);d=Math.max(d,p.z+p.hz);
    lo=Math.min(lo,p.y);hi=Math.max(hi,p.y+p.height);
  }
  const shotBounds={x:(a+b)/2,z:(c+d)/2,y:lo-.001,hx:(b-a)/2+.001,hz:(d-c)/2+.001,height:hi-lo+.002};
  return {...o,shotParts,shotBounds,openFrameShots:true};
}

export function openFrameObstacles(list){
  if(!Array.isArray(list))return list;
  let changed=false;
  const out=list.map(o=>{const r=withOpenFrameShots(o);if(r!==o)changed=true;return r;});
  return changed?out:list;
}
