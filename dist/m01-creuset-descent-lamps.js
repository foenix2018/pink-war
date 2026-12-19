const DATA=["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NV46PRSuRz43icE9NV46vRSuRz43icE9NV46vbgehT13vp88NV46PbgehT13vp88NV46PbgehT03icE9NV46vbgehT03icE9NV46PbgehT13vp88NV46PRSuRz53vp88NV46PRSuRz43icE9NV46PbgehT03icE9NV46PRSuRz53vp88NV46vRSuRz53vp88NV46vRSuRz43icE9NV46PRSuRz43icE9NV46vRSuRz53vp88NV46vbgehT13vp88NV46vbgehT03icE9NV46vRSuRz43icE9FK7HvVYOzT4EVk4+nMSgvVYOzT4EVk4+nMSgvaAajz4EVk4+FK7HvaAajz4EVk4+FK7HvaAajz5U42U+nMSgvaAajz5U42U+nMSgvVYOzT5U42U+FK7HvVYOzT5U42U+FK7HvaAajz4EVk4+nMSgvaAajz4EVk4+nMSgvaAajz5U42U+FK7HvaAajz5U42U+nMSgvaAajz4EVk4+nMSgvVYOzT4EVk4+nMSgvVYOzT5U42U+nMSgvaAajz5U42U+nMSgvVYOzT4EVk4+FK7HvVYOzT4EVk4+FK7HvVYOzT5U42U+nMSgvVYOzT5U42U+FK7HvVYOzT4EVk4+FK7HvaAajz4EVk4+FK7HvaAajz5U42U+FK7HvVYOzT5U42U+nMSgPVYOzT4EVk4+FK7HPVYOzT4EVk4+FK7HPaAajz4EVk4+nMSgPaAajz4EVk4+nMSgPaAajz5U42U+FK7HPaAajz5U42U+FK7HPVYOzT5U42U+nMSgPVYOzT5U42U+nMSgPaAajz4EVk4+FK7HPaAajz4EVk4+FK7HPaAajz5U42U+nMSgPaAajz5U42U+FK7HPaAajz4EVk4+FK7HPVYOzT4EVk4+FK7HPVYOzT5U42U+FK7HPaAajz5U42U+FK7HPVYOzT4EVk4+nMSgPVYOzT4EVk4+nMSgPVYOzT5U42U+FK7HPVYOzT5U42U+nMSgPVYOzT4EVk4+nMSgPaAajz4EVk4+nMSgPaAajz5U42U+nMSgPVYOzT5U42U+","i4uLi4uLi4uSkpKSkpKSkouLi4uOjo6OkZGRkYuLi4uOjo6OkZGRkYuLi4uOjo6On5+fn6ampqafn5+foqKioqWlpaWfn5+fj4+Pj5aWlpaPj4+PkpKSkpWVlZWPj4+Pj4+Pj5aWlpaPj4+PkpKSkpWVlZWPj4+PlZWVlZycnJyVlZWVmJiYmJubm5uVlZWVfHx8fIODg4N8fHx8f39/f4KCgoJ8fHx8sbGxsbi4uLixsbGxtLS0tLe3t7exsbGxsbGxsbi4uLixsbGxtLS0tLe3t7exsbGx","BwAAAAEAAQACAAMAAwAEAAUABQAGAAcABwABAAMAAwAFAAcADwAIAAkACQAKAAsACwAMAA0ADQAOAA8ADwAJAAsACwANAA8AEAARABIAEAASABMAFAAVABYAFAAWABcAGAAZABoAGAAaABsAHAAdAB4AHAAeAB8AIAAhACIAIAAiACMAJAAlACYAJAAmACcAKAApACoAKAAqACsALAAtAC4ALAAuAC8AMAAxADIAMAAyADMANAA1ADYANAA2ADcAOAA5ADoAOAA6ADsAPAA9AD4APAA+AD8AQABBAEIAQABCAEMARABFAEYARABGAEcASABJAEoASABKAEsATABNAE4ATABOAE8AUABRAFIAUABSAFMAVABVAFYAVABWAFcAWABZAFoAWABaAFsAXABdAF4AXABeAF8AYABhAGIAYABiAGMAZABlAGYAZABmAGcAaABpAGoAaABqAGsAbABtAG4AbABuAG8AcABxAHIAcAByAHMAdAB1AHYAdAB2AHcAeAB5AHoAeAB6AHsAfAB9AH4AfAB+AH8AgACBAIIAgACCAIMAhACFAIYAhACGAIcAiACJAIoAiACKAIsAjACNAI4AjACOAI8AkACRAJIAkACSAJMAlACVAJYAlACWAJcAmACZAJoAmACaAJsAnACdAJ4AnACeAJ8AoAChAKIAoACiAKMApAClAKYApACmAKcAqACpAKoAqACqAKsArACtAK4ArACuAK8AsACxALIAsACyALMAtAC1ALYAtAC2ALcAuAC5ALoAuAC6ALsAvAC9AL4AvAC+AL8AwADBAMIAwADCAMMAxADFAMYAxADGAMcAyADJAMoAyADKAMsAzADNAM4AzADOAM8A0ADRANIA0ADSANMA1ADVANYA1ADWANcA"];
const dim=(x)=>Math.max(0,1-Math.abs(x));
const choose=[[1,0,1],[2,1,1],[2,0,2],[3,1,1],[4,0,1],[5,1,1]];
export function descentLamps({left,right,center,wx,wz,height}){
 const result=[],rails=[left,right];let along=0;
 for(let j=1;j<center.length;j++){
  const d=Math.hypot(wx(center[j][1])-wx(center[j-1][1]),wz(center[j][0])-wz(center[j-1][0]));
  for(const [k,s,i] of choose){
   if(k!==j)continue;
   const [u,v]=rails[s][j-1],[U,V]=rails[s][j];
   // Same post division as the original railing; no invented floor supports.
   const N=Math.ceil(Math.hypot(U-u,V-v)/19);if(i>=N)continue;
   const t=i/N,uu=u+(U-u)*t,vv=v+(V-v)*t,parallel=new TAxis(wx(V)-wx(v),wz(U)-wz(u));
   const other=rails[1-s],c=other[j-1],e=other[j];
   const qx=wx(c[1]+(e[1]-c[1])*t),qz=wz(c[0]+(e[0]-c[0])*t);
   let nx=-parallel.z,nz=parallel.x;
   if(nx*(qx-wx(vv))+nz*(qz-wz(uu))<0){nx=-nx;nz=-nz;}
   result.push({x:wx(vv),y:height(uu,vv),z:wz(uu),ux:parallel.x,uz:parallel.z,nx,nz,s,long:along+d*t});
  }
  along+=d;
 }
 return {items:result,length:along};
}
function TAxis(x,z){const l=Math.hypot(x,z)||1;this.x=x/l;this.z=z/l;}
export function descentGrateLightmap(T,layout){
 const w=16,h=64,d=new Uint8Array(w*h*4);
 for(let y=1;y<h;y++)for(let x=0;x<w;x++){
  const s=(x+.5)/w,l=(y-.5)/(h-1)*layout.length;
  let m=0;
  for(const t of layout.items){
   const f=dim((l-t.long)/3.17),cross=1-Math.abs(t.s-s)*.82;
   m+=f*f*cross*.61;
  }
  const i=(x+y*w)*4,L=Math.min(194,Math.round(m*248));
  d[i]=L*.83;d[i+1]=L*.96;d[i+2]=L;d[i+3]=255;
 }
 const tex=new T.DataTexture(d,w,h);tex.name='Descente · éclairage local du caillebotis';
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex;
}
export function fitDescentLamps(T,{room,layout,metal}){
 const enc=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer;
 const [pp,cc,ii]=DATA,profile=new Float32Array(enc(pp)),tone=new Uint8Array(enc(cc)),inds=new Uint16Array(enc(ii));
 const p=[],t=[],c=[],ix=[],lp=[],li=[];
 for(const a of layout.items){
  const n=p.length/3,m=lp.length/3;
  const transform=(x,y,z)=>[a.x+a.ux*x+a.nx*z,a.y+y,a.z+a.uz*x+a.nz*z];
  for(let i=0;i<tone.length;i++){
   const j=i*3,[x,y,z]=transform(profile[j],profile[j+1],profile[j+2]);
   p.push(x,y,z);t.push(profile[j]*1.3,profile[j+1]*1.9);const l=tone[i]/255;c.push(.88*l,.96*l,l);
  }
  for(const i of inds)ix.push(n+i);
  for(const [x,y,z] of [[-.115,.258,.169],[.115,.258,.169],[.115,.328,.169],[-.115,.328,.169]])lp.push(...transform(x,y,z));
  li.push(m,m+1,m+2,m,m+2,m+3);
 }
 const g=new T.BufferGeometry(),pts=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['uv',t,2],['color',c,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
 pts.setAttribute('position',new T.Float32BufferAttribute(lp,3));pts.setIndex(li);pts.computeBoundingSphere();
 const steel=metal.clone();steel.color.setHex(0x41464c);steel.vertexColors=true;steel.side=T.DoubleSide;
 steel.name='Descente · fer noir des veilleuses';
 const housing=new T.Mesh(g,steel);housing.name='Descente · veilleuses sur poteaux';
 const lens=new T.Mesh(pts,new T.MeshBasicMaterial({color:0xb8c9d4,side:T.DoubleSide,toneMapped:false}));
 lens.name='Descente · diffuseurs bas';
 for(const ob of [housing,lens]){ob.updateMatrix();ob.matrixAutoUpdate=false;room.add(ob);}
 return {draw:2,triangles:(ix.length+li.length)/3};
}
