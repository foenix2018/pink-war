import {colliderYaw,footprintContains,solidCollider} from './world-collision.js';

// Chapter 3 uses a flat navigation mask even though movement samples the 3D surfaces.
// Instead of checking every collider at every grid cell, visit only each collider's
// conservative bounding rectangle, and use the exact legacy footprint predicate.
export function rasterizeM03Solid(obstacles,{edge,size,surface}){
 if(surface||!Number.isFinite(edge)||!Number.isInteger(size)||size<=0)return null;
 const solid=new Uint8Array(size*size);
 for(const b of obstacles){
  if(!solidCollider(b)||b.passageDoor||b.walkableSurface||b.quai||(!b.slope&&(b.y||0)>=2))continue;
  const pad=b.navPad??1.3, hx=b.hx+pad,hz=b.hz+pad;
  if(![b.x,b.z,hx,hz].every(Number.isFinite)||hx<0||hz<0)return null;
  let bx=hx,bz=hz;
  if(b.shape==='disc')bz=hx;
  else if(colliderYaw(b))bx=bz=hx+hz;
  const lo=(v,x)=>Math.max(0,Math.floor((v-x-edge)/2));
  const hi=(v,x)=>Math.min(size-1,Math.ceil((v+x-edge)/2));
  for(let z=lo(b.z,bz);z<=hi(b.z,bz);z++){
   const wz=edge+z*2;
   for(let x=lo(b.x,bx), i=z*size+x,end=hi(b.x,bx);x<=end;x++,i++){
    if(!solid[i]&&footprintContains(b,edge+x*2,wz,pad))solid[i]=1;
   }
  }
 }
 // Quais de la gare : praticables dessus, infranchissables par le bord. Les plans inclinés et les marches restent ouverts.
 if(obstacles.some(b=>b.quai))for(const [x1,z1,x2,z2] of M03_BORDS_DE_QUAI)for(let z=Math.ceil((z1-(z1===z2)-edge)/2);edge+z*2<=z2+(z1===z2);z++)for(let x=Math.ceil((x1-(x1===x2)-edge)/2);edge+x*2<=x2+(x1===x2);x++)if(x>=0&&z>=0&&x<size&&z<size)solid[z*size+x]=1;
 return solid;
}
// Bords de quai [x1,z1,x2,z2] : une case de la grille à moins d’un mètre du bord est fermée.
export const M03_BORDS_DE_QUAI=Object.freeze([
 [-2.105,-218.5,-2.105,-169.49],[3.605,-218.5,3.605,-194],[3.605,-186.4,3.605,-169.49],[3.605,-194,6.72,-194],[3.605,-186.4,6.72,-186.4],
 [6.72,-218.5,6.72,-194],[6.72,-186.4,6.72,-169.49],[-12.75,-218.5,-12.75,-169.49],
 [-2.105,-169.49,-1.4,-169.49],[2.4,-169.49,3.605,-169.49],[6.72,-169.49,7.5,-169.49],[9.9,-169.49,10.92,-169.49],[-16.56,-169.49,-15.7,-169.49],[-13.3,-169.49,-12.75,-169.49]]);
