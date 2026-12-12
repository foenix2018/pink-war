const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const hash=n=>{const s=Math.sin(93.7+n*51.19)*17298.429;return s-Math.floor(s);};

// Long sheets laid with running seams. Never changes the solid deck footprint.
export function staggeredDeckPanels(width,length,{laneWidth=1.35,span=2.9,phase=0}={}){
 const lanes=Math.ceil(width/laneWidth),w=width/lanes,pieces=[];
 for(let i=0;i<lanes;i++){
  const prior=(.41+hash(phase+i*17.82)*.55)*span;
  let from=0,k=0;
  while(from<length-.001){
   const remaining=length-from,q=k===0?prior:span*(.86+.28*hash(phase+i*3.79+k*16.23));
   const to=remaining-q<.48?length:Math.min(length,from+q);
   pieces.push({x:-width/2+(i+.5)*w,z:(from+to)/2-length/2,w,d:to-from,lane:i,k});
   from=to;k++;
  }
 }
 return pieces;
}

// Variation lives in world coordinates, not in the albedo of each sheet.
// Stains and wear continue across seams. Colour is baked once, no extra sampler.
export function deckWear(x,z,kind){
 const s=Math.sin(x*.31+z*.13+Math.sin(z*.28)*.88);
 const t=Math.sin(z*.33-x*.50+Math.cos(x*.21)*.63);
 const u=Math.sin(x*.11-z*.093+1.14);
 const pooling=clamp(.38+.26*s+.21*t+.14*u,0,1);
 const damp=kind==='wet'?.19:kind==='warm'?.145:.11;
 const tint=kind==='warm'?.019:kind==='wet'?-.007:.002;
 const base=.94-pooling*damp+.038*t+.022*u;
 return [base+tint,base,base-tint*1.3];
}

export function paintDeckWear(T,root,treads){
 const kinds=new Map(['wet','warm','service','interior'].map(k=>[treads[k],k])),p=new T.Vector3();
 let meshes=0;
 root.updateMatrixWorld(true);
 root.traverse(m=>{
  if(!m.isMesh||!kinds.has(m.material)||m.geometry.attributes.color)return;
  const pos=m.geometry.attributes.position,arr=new Float32Array(pos.count*3),kind=kinds.get(m.material);
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
   arr.set(deckWear(p.x,p.z,kind),i*3);
  }
  m.geometry.setAttribute('color',new T.BufferAttribute(arr,3));meshes++;
 });
 return meshes;
}
