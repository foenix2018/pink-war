// Precast tiles are a surface over the existing roof slab; original actor
// and camera coordinates stay fixed. All dimensions below are metric.
export const MORNING_ROOF=Object.freeze({x0:-5.51,x1:5.51,z0:-3.51,z1:6.63,top:.048,columns:15,rows:14});
const grain=(x,z)=>{const a=Math.sin(x*127.1+z*311.7)*43758.5453;return a-Math.floor(a);};

export function morningPavers(){
 const {x0,x1,z0,z1,top,columns,rows}=MORNING_ROOF;
 const dx=(x1-x0)/columns,dz=(z1-z0)/rows,tiles=[];
 for(let j=0;j<rows;j++){
  const keys=Array.from({length:columns+1},(_,i)=>x0+dx*i+((j%2&&i>0&&i<columns)?dx*.29:0));
  for(let i=0;i<columns;i++){
   const replacement=(j===5&&i>=9&&i<=11)||(j===6&&i===10)||(j===11&&i<2);
   tiles.push({
    x0:keys[i]+.007,x1:keys[i+1]-.007,z0:z0+j*dz+.007,z1:z0+(j+1)*dz-.007,
    top:top-.002*grain(i,j),tau:grain(i,j+1),replacement,
   });
  }
 }
 return tiles;
}

export function mountMorningPavers(T,root,detail=null){
 const p=[],uv=[],colors=[],color=new T.Color();
 function push(v,mul){
  p.push(...v);uv.push(v[0]*1.33,v[2]*1.33);
  colors.push(color.r*mul,color.g*mul,color.b*mul);
 }
 function quad(a,b,c,d,shade=1){for(const v of [a,b,c,a,c,d])push(v,shade);}
 const tiles=morningPavers();
 for(const r of tiles){
  // A cut edge catches the sun, with a darker shoulder below it.
  const e=.009,h=r.top,lo=h-.011;
  const outer=[[r.x0,lo,r.z0],[r.x0,lo,r.z1],[r.x1,lo,r.z1],[r.x1,lo,r.z0]];
  const inner=[[r.x0+e,h,r.z0+e],[r.x0+e,h,r.z1-e],[r.x1-e,h,r.z1-e],[r.x1-e,h,r.z0+e]];
  color.setHex(r.replacement?0x8e8782:0x787c80).multiplyScalar(.88+.21*r.tau);
  quad(...inner);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(outer[i],outer[j],inner[j],inner[i],.67);}
 }
 const g=new T.BufferGeometry();
 for(const [key,values,size] of [['position',p,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(values,size));
 g.computeVertexNormals();g.computeBoundingSphere();
 let tex=null;
 if(!detail&&typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d');
  if(ctx){
   const image=ctx.createImageData(128,128);
   for(let z=0;z<128;z++)for(let x=0;x<128;x++){
    const i=(z*128+x)*4,v=207+38*grain(x,z)-20*grain(x>>3,z>>3);
    image.data[i]=v;image.data[i+1]=v;image.data[i+2]=v;image.data[i+3]=255;
   }
   ctx.putImageData(image,0,0);
   tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
  }
 }
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.89,metalness:.012,map:tex,vertexColors:true,bumpMap:tex,bumpScale:.004});
 if(detail)detail.apply(m,{strength:.57});
 const deck=new T.Mesh(g,m);deck.name='Épilogue / dalles du toit et reprises';deck.receiveShadow=true;root.add(deck);
 return {tiles:tiles.length,triangles:p.length/9,dispose(){deck.removeFromParent();g.dispose();m.dispose();tex?.dispose();}};
}
