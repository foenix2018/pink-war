// Large-scale wear in world metres. The same field crosses deck tessellation
// and miter boundaries; the micro-grain texture never supplies visible joints.
const hash=(x,z)=>{let h=Math.imul(x^717,2246822519)^Math.imul(z^681,3266489917);h=Math.imul(h^(h>>>16),2654435761);return ((h^(h>>>15))>>>0)/4294967295;};
function noise(x,z){
 const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,s=u*u*(3-2*u),t=v*v*(3-2*v);
 const m=hash(a,b)*(1-s)+hash(a+1,b)*s,n=hash(a,b+1)*(1-s)+hash(a+1,b+1)*s;
 return m*(1-t)+n*t;
}
export function pavementTone(x,z){
 const u=x*.88+z*.474,v=z*.88-x*.474;
 return .84+.115*noise(u*.064,v*.111)+.12*noise(u*.187-8.1,v*.161+12.4)+.065*noise(u*.37+23.4,v*.29-3.1);
}
export function pavementTint(T,g){
 const p=g.attributes.position,rgb=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){
  const t=pavementTone(p.getX(i),p.getZ(i));rgb.set([t*.992,t,t*1.012],i*3);
 }
 g.setAttribute('color',new T.BufferAttribute(rgb,3));
}
export function pavementGrain(T,{compact=false}={}){
 const n=128,grain=new Uint8Array(n*n*4);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const m=hash(i+721,j-71),a=hash(i-1200,j+83),g=198+m*25+a*10-(a<.065?28:0),k=(j*n+i)*4;
  grain[k]=g;grain[k+1]=g;grain[k+2]=g;grain[k+3]=255;
 }
 const t=new T.DataTexture(grain,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=compact?2:4;t.needsUpdate=true;
 return t;
}
