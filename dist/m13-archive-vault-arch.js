export function m13VaultPortalPlan(room,y){
 if(room?.id!=='archives')return null;
 const x=room.x+room.w/2,z=room.z;
 return {x,z,y,side:4.09,shoulder:y+3.42,labelGap:.30};
}
export function attachM13VaultPortal(T,root,room,y,mats,{compact=false,light}={}){
 const q=m13VaultPortalPlan(room,y);
 if(!q)return {arched:false,plates:0,triangles:0};
 const LED_MATERIAL='archivesLED',track='dark',rim='steel';
 const ledMaterial=new T.MeshStandardMaterial({color:0xe798af,emissive:0xff629c,
  emissiveIntensity:2.05,metalness:0,roughness:.31,side:T.DoubleSide});
 const filterMaterial=new T.MeshStandardMaterial({color:0x714451,emissive:0xba3d70,
  emissiveIntensity:.39,metalness:.27,roughness:.38,side:T.DoubleSide});
 let lensCount=0;
 const {side,shoulder}=q,x=0,z=.24,N=compact?13:19,batches=new Map(),parts=[];
 const tri=(k,...p)=>{if(!batches.has(k))batches.set(k,[]);batches.get(k).push(...p.flatMap(([u,y,d])=>[q.x+d,y,q.z-u]));};
 const quad=(k,a,b,c,d)=>{tri(k,a,b,c);tri(k,a,c,d);};
 const at=(a,t,d)=>[x+Math.cos(a)*(side+t*1.52),shoulder+Math.sin(a)*(2.66+t*.97),z+d];
 for(let i=0;i<N;i++){
  const a=i*Math.PI/N+.004,b=(i+1)*Math.PI/N-.004;
  const A=at(a,0,.24),B=at(b,0,.24),C=at(b,1,.43),D=at(a,1,.43);
  const a0=at(a,0,-.27),b0=at(b,0,-.27),c0=at(b,1,-.28),d0=at(a,1,-.28);
  quad(i%3?'steel':'dark',A,D,C,B);
  quad('dark',A,B,b0,a0);quad('dark',d0,c0,C,D);quad('steel',a0,d0,D,A);quad('steel',B,C,c0,b0);
  const a1=a+(b-a)*.10,b1=b-(b-a)*.10;
  quad('dark',at(a1,.37,.325),at(a1,.66,.392),at(b1,.66,.392),at(b1,.37,.325));
  if(i%4!==0){
   const u=a1+.012,v=b1-.012;
   const band=(k,l,h,d)=>quad(k,at(u,l,d),at(u,h,d+.013),at(v,h,d+.013),at(v,l,d));
   band(track,.410,.578,.354);band(rim,.434,.559,.376);band('archivesLEDFilter',.451,.541,.395);
   band(LED_MATERIAL,.475,.518,.402);lensCount++;
  }
 }
 for(const s of [-1,1]){
  const X=(u,Y,v)=>[x+s*(side+u),Y,z+v];
  const R=[[.0,1.52,.04,y+.05],[.02,1.48,.06,y+.59],[.04,1.40,.112,y+1.40],[.01,1.43,.18,y+2.42],[0,1.52,.24,shoulder]];
  for(let i=1;i<R.length;i++){
   const [l,r,d,y]=R[i-1],[L,H,D,Y]=R[i];
   const p=[X(l,y,d),X(r,y,d+.07),X(H,Y,D+.07),X(L,Y,D)];
   const reverse=s<0;
   quad(i===1?'dark':'steel',...(reverse?p.reverse():p));
   const a=[X(l,y,-.28),X(l,y,d),X(L,Y,D),X(L,Y,-.28)],b=[X(r,y,d+.07),X(r,y,-.29),X(H,Y,-.29),X(H,Y,D+.07)];
   quad('dark',...(reverse?a.reverse():a));quad('dark',...(reverse?b.reverse():b));
  }
  const strip=(k,u,v,a,b,depth)=>{
   const p=[X(u,y+a,.19+depth),X(v,y+a,.19+depth),X(v,y+b,.293+depth),X(u,y+b,.293+depth)];
   quad(k,...(s<0?p.reverse():p));
  };
  strip(track,.665,.98,.46,2.64,.018);strip(rim,.704,.941,.50,2.61,.045);
  strip('archivesLEDFilter',.742,.902,.544,2.56,.058);strip(LED_MATERIAL,.777,.866,.570,2.532,.064);
  lensCount++;
 }
 const lamps=[];
 if(light){
  const points=[[-4.12,2.10],[4.12,2.10],[0,5.94]];
  for(const [dz,h] of points){
   const source=light(q.x+.86,y+h,q.z+dz,0xff85ad,compact?9:13,4.4);
   lamps.push(source);
  }
 }
 let triangles=0;
 for(const [k,p] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.34,p[i+1]*.43]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,k===LED_MATERIAL?ledMaterial:k==='archivesLEDFilter'?filterMaterial:mats[k]);
  o.name='N13 / anneau blindé des Archives PINK / '+k;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);parts.push(o);triangles+=p.length/9;
 }
 return {arched:true,plates:N,triangles,batches:parts.length,lenses:lensCount,lights:lamps.length,
  dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}
   ledMaterial.dispose();filterMaterial.dispose();for(const l of lamps)l.intensity=0;
  }};

}
