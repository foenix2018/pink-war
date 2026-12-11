const TAU=Math.PI*2;
const random=i=>{const s=Math.sin(71.3+i*68.19)*43921.18;return s-Math.floor(s);};
const sat=x=>Math.max(0,Math.min(1,x));

export function surfaceWake(x,z,spills){
 let energy=0;
 for(const [i,s] of spills.entries()){
  const dx=x-s.tx,dz=z-s.tz,along=i<3?dx:dz,across=i<3?dz:dx;
  const local=Math.exp(-((along-1.6)**2)/21-(across**2)/(s.w*.54)**2);
  energy=Math.max(energy,local);
 }
 return energy;
}
export function basinWaterGeometry(T,spills,low){
 const g=new T.PlaneGeometry(72.5,57.5,low?21:40,low?18:32);
 const a=g.attributes.position,colors=new Float32Array(a.count*3);
 for(let i=0;i<a.count;i++){
  const x=a.getX(i)+8.7,z=-a.getY(i)-277.95;
  const wake=surfaceWake(x,z,spills);
  const shore=sat((Math.abs(x-8.7)-18)/16),pattern=.52+.26*Math.sin(x*.31+z*.13)+.18*Math.cos(z*.27-x*.18);
  const tint=sat(.49+pattern*.29+shore*.07+wake*.26);
  colors.set([tint*(.83+wake*.12),tint*(.96+wake*.07),tint*(1.09-wake*.13)],i*3);
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));return g;
}

export function forgeBasinFoam(T,group,spills){
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const c=cv.getContext('2d');
 for(let i=0;i<19;i++){
  const x=35+random(i*3+80)*37,y=48+random(i*3+81)*33,r=7+random(i*3+82)*13;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(161,208,215,.27)');g.addColorStop(1,'rgba(161,208,215,0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 for(let i=0;i<215;i++){
  const a=random(i*3)*TAU,f=.15+random(i*3+1)*.81,xx=59+Math.cos(a)*f*50,yy=64+Math.sin(a)*f*50;
  const opacity=(1-f)**.7*(.25+random(i+17)*.50),length=2+random(i*3+2)*8.0;
  c.strokeStyle=`rgba(212,240,244,${opacity})`;c.lineWidth=.8+random(i*7)*1.64;
  c.beginPath();c.moveTo(xx-length*.66,yy);
  c.quadraticCurveTo(xx-1,yy-2.9,xx+length*.50,yy-1.0);c.stroke();
 }
 for(let i=0;i<24;i++){
  const phi=random(3*i+500)*TAU,r=random(3*i+501)*31,xx=54+Math.cos(phi)*r,yy=64+Math.sin(phi)*r;
  c.fillStyle=`rgba(225,249,250,${.11+random(3*i+502)*.26})`;
  c.fillRect(xx,yy,1.3,1.2);
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
 const pos=[],uv=[],ix=[];
 for(const [i,s] of spills.entries()){
  const w=s.w*1.41,L=i<3?8.3:10.4,x=s.tx+(i<3?1.18:0),z=s.tz+(i===3?1.35:0),k=pos.length/3;
  const pts=i<3?[[x-L/2,z-w/2],[x+L/2,z-w/2],[x-L/2,z+w/2],[x+L/2,z+w/2]]:
   [[x+w/2,z-L/2],[x+w/2,z+L/2],[x-w/2,z-L/2],[x-w/2,z+L/2]];
  for(const [X,Z] of pts)pos.push(X,0,Z);
  uv.push(0,0,1,0,0,1,1,1);ix.push(k,k+2,k+1,k+1,k+2,k+3);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:.61,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const mesh=new T.Mesh(g,mat);mesh.name='05 / écume au pied des déversoirs';group.add(mesh);
 return {count:spills.length,update(t,y,k){mesh.position.y=y+.026;mat.opacity=.86-.19*k+.08*Math.sin(t*1.9);}};
}
