import {SHAFT_BRACKET_MESH} from './m19bis-shaft-bracket-mesh.js';

const TAU=Math.PI*2;
export const CROWN_INNER=5.86;
export const crownSectors=low=>low?8:12;
export const crownHeight=top=>top-1.10;

// An annular daylight head with the centre left open for the conduits.
export function addShaftCrown(T,root,{cx,cz,radius,top,low,add,rod,ring}){
 const n=crownSectors(low),y=crownHeight(top),rim=radius-.43,at=(a,r,h)=>[cx+r*Math.cos(a),h,cz+r*Math.sin(a)];
 const source=Object.fromEntries(Object.entries(SHAFT_BRACKET_MESH).map(([k,[v,t]])=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(v.length/3*2,2));
  g.setIndex(t);g.computeVertexNormals();return [k,g];
 }));
 const pos=[],rgb=[],idx=[];
 function insertPane(a,b,r0,r1,delta){
  const rings=[r0,r0+(r1-r0)*.35,r1],base=pos.length/3;
  const shade=new T.Color(0x567695),bright=new T.Color(0xdbeeff);
  for(const [j,r] of rings.entries())for(let k=0;k<5;k++){
   const u=k/4,theta=a+(b-a)*u;
   pos.push(...at(theta,r,y+.74-.032*(r-CROWN_INNER)));
   const color=shade.clone().lerp(bright,Math.max(0,Math.min(1,[.60,.91,.23][j]+delta+.14*Math.sin(Math.PI*u))));
   rgb.push(color.r,color.g,color.b);
   if(j&&k){const p=base+j*5+k;idx.push(p-6,p-1,p,p-6,p,p-5);}
  }
 }
 for(let i=0;i<n;i++){
  const a=i*TAU/n,b=(i+1)*TAU/n,c=a+.064;
  for(const [key,g] of Object.entries(source)){
   const rotated=g.clone();rotated.rotateY(-a).translate(cx,y,cz);add(rotated,key);
  }
  // Two rows of panes with edge bars, and folded outer flashing.
  const bias=.105*Math.sin(i*1.17+.64);
  insertPane(a+.029,b-.029,CROWN_INNER+.19,10.36,bias);
  insertPane(a+.021,b-.021,10.51,rim-.25,bias-.29);
  rod('iron',at(c,CROWN_INNER+.24,y+.74),at(c,rim-.21,y+.37),.061);
  rod('dark',at(a,rim-.12,y+.43),at(b,rim-.12,y+.43),.16);
 }
 Object.values(source).forEach(g=>g.dispose());
 for(const [r,t,key] of [[CROWN_INNER,.194,'satin'],[CROWN_INNER+.21,.068,'iron'],[10.46,.096,'dark'],[rim-.128,.232,'satin']])
  ring(key,r,t,cx,y+.72-.032*(r-CROWN_INNER),cz);
 const panes=new T.BufferGeometry();
 panes.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 panes.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 panes.setIndex(idx);panes.computeBoundingSphere();
 const glass=new T.Mesh(panes,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
 glass.name='07 / verrière du puits';root.add(glass);
 return {arches:n,panes:n*2};
}
