import {pavementTone,pavementGrain} from './aegis-pavement.js?v=vent-1';

const cap=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const u=cap((x-a)/(b-a));return u*u*(3-2*u);};

export const ASSAUT_LINK=Object.freeze({
 start:-55.2,end:-40.24,x:105,y:12.067,halfWidth:4.41,
});
const widths=[-1,-.94,-.74,-.48,-.2,.12,.44,.70,.90,1];
export function assautLinkTone(x,z){
 const P=ASSAUT_LINK,u=x-P.x;
 const fine=pavementTone(x,z),broad=1+.016*Math.cos(z*.84+u*.93)-.029*Math.sin(z*.46-u*1.05);
 const runoff=(1-smooth(.09,.87,Math.abs(u-3.64+.17*Math.sin(z*.32))))*.13;
 const curb=smooth(2.89,4.41,Math.abs(u))*.08;
 const t=(.75+.09*smooth(P.start,P.end,z))*fine*broad-runoff-curb;
 return [t*.99,t,t*1.028];
}

export function assautLinkMesh(T,mesh,keep,{compact=false}={}){
 const P=ASSAUT_LINK,xyz=[],uv=[],rgba=[],idx=[],n=compact?22:31;
 for(let i=0;i<=n;i++){
  const z=P.start+(P.end-P.start)*i/n,at=i/n;
  for(const [j,u] of widths.entries()){
   const x=P.x+u*(P.halfWidth+.09*Math.sin(z*.74)*(1-at));
   const a=smooth(0,.23,at)*(1-smooth(.89,1,at))*(1-smooth(.74,1,Math.abs(u)));
   xyz.push(x,P.y,z);uv.push((x+z*.18)*.51,(x*.17-z)*.51);rgba.push(...assautLinkTone(x,z),a);
   if(i&&j){const b=i*widths.length+j,k=b-widths.length;idx.push(k-1,b-1,k,k,b-1,b);}
  }
 }
 const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(rgba,4));g.setIndex(idx);g.computeVertexNormals();
 const detail=keep(pavementGrain(T,{compact}));
 const m=keep(new T.MeshStandardMaterial({color:0x727a80,map:detail,bumpMap:detail,bumpScale:.032,roughness:.89,metalness:.031,
  vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 const o=mesh(g,m,0,0,0);o.name='N16 / raccord de béton cour–tunnel';o.renderOrder=1;o.receiveShadow=true;o.userData.noWorldShadow=true;
 return o;
}

// Surface-mounted marker luminaires on the portal's existing pillars. The
// thin lateral drain is flush and sits outside the central retreat path.
export function dressAssautLink({box,light}){
 const B=(m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m);
 for(const s of [-1,1]){
  const x=105+s*5.49;
  B('assautDark',x,14.28,-39.908,.35,.48,.145);
  B('assautMetal',x,14.49,-39.987,.46,.16,.302);
  B('blue',x,14.295,-40.015,.171,.112,.075);
  for(const a of [-1,1])B('assautDark',x+a*.128,14.29,-40.036,.046,.237,.081);
  light(x,14.19,-40.45,0x9ebfdf,32,6.2);
 }
 const x=108.67;
 for(const [z,d] of [[-50.54,1.19],[-46.31,1.44],[-43.12,.85]]){
  B('assautDark',x,12.067,z,.24,.012,d);
  for(const a of [-1,1])B('assautMetal',x+a*.109,12.076,z,.021,.017,d);
  for(let i=-d/2+.054;i<d/2-.04;i+=.106)B('assautMetal',x,12.080,z+i,.182,.011,.040);
 }
 return {metres:Number((ASSAUT_LINK.end-ASSAUT_LINK.start).toFixed(1)),jambLights:2,drains:3};
}
