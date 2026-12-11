const tau=Math.PI*2;
const seed=i=>{const f=Math.sin(49.25+i*37.313)*48753.29;return f-Math.floor(f);};

// A lightweight art effect. The upstream spout stays fixed even as the
// existing mission cycle bends and narrows the lower part of the display.
export function flowSection(t,shift,time,index){
 const diverge=t*t*(.29+.71*t),sway=Math.sin(time*3.2+t*9+index);
 return {dx:.13*t+.087*t*sway,dz:.38*t+shift*.54*diverge,
  radius:(.58-.24*Math.sin(t*Math.PI)+.20*t*t*t)*(1-shift*(index===0?.36:.15)*t)};
}
export function makeFlowGeometry(T,low){
 const radial=low?10:14,vertical=low?14:20,n=(radial+1)*(vertical+1),p=new Float32Array(n*3);
 const uv=new Float32Array(n*2),ix=[];
 for(let j=0;j<=vertical;j++)for(let i=0;i<=radial;i++){
  const k=j*(radial+1)+i;
  uv[k*2]=i/radial;uv[k*2+1]=1-j*2.2/vertical;
  if(i<radial&&j<vertical){const d=k+radial+1;ix.push(k,k+1,d,d,k+1,d+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);
 function update(height,shift,time,k){
  for(let j=0;j<=vertical;j++){
   const t=j/vertical,{dx,dz,radius}=flowSection(t,shift,time,k);
   for(let i=0;i<=radial;i++){
    const a=i/radial*tau,s=(j*(radial+1)+i)*3;
    const shape=radius*(1+.115*Math.sin(a*3+t*7)+.065*Math.sin(a*5-t*3+time*3));
    p[s]=dx+Math.cos(a)*shape;p[s+1]=-height*t;p[s+2]=dz+Math.sin(a)*shape;
   }
  }
  if(!g.boundingSphere)g.boundingSphere=new T.Sphere(new T.Vector3(0,-height/2,.46),Math.hypot(height/2,1.66));
  g.attributes.position.needsUpdate=true;
 }
 return {geometry:g,update};
}

export function forgeSurfaceMaterials(T,low){
 const W=low?128:256,H=W;
 const make=()=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;return cv;};
 const jet=make(),jc=jet.getContext('2d');
 jc.scale(W/128,H/128);jc.fillStyle='#aa280c';jc.fillRect(0,0,128,128);
 for(let i=0;i<51;i++){
  const x=seed(i*2)*128,thick=1+seed(i*3+3)*4.6;
  const col=i%6===0?'#ffe9a9':i%3===0?'#f9aa51':i%2===0?'#ba330e':'#eb652a';
  jc.strokeStyle=col;jc.lineWidth=thick;jc.globalAlpha=.34+seed(i+30)*.52;
  for(const off of [-128,0,128]){
   const a=x+off,shift=6*Math.sin(i*.63);
   jc.beginPath();jc.moveTo(a,0);jc.bezierCurveTo(a+shift,41,a-shift,88,a,128);jc.stroke();
  }
 }
 const surface=make(),c=surface.getContext('2d');c.scale(W/128,H/128);
 const g=c.createRadialGradient(60,62,2,64,64,66);
 for(const [s,col] of [[0,'#ffdfa0'],[.18,'#fba355'],[.42,'#bc4524'],[.70,'#983420'],[.87,'#682719'],[1,'#3d1f19']])g.addColorStop(s,col);
 c.fillStyle=g;c.fillRect(0,0,128,128);
 for(let i=0;i<190;i++){
  const a=seed(i*4)*tau,b=.30+seed(i*4+1)*.78,w=3+seed(i*4+2)*13;
  const x=64+Math.cos(a)*b*58,y=64+Math.sin(a)*b*58;
  c.save();c.translate(x,y);c.rotate(a/2+seed(i*4+3)*2);
  c.fillStyle=i%7===0?'rgba(255,176,85,.42)':i%4===0?'rgba(244,107,47,.36)':'rgba(52,26,23,.41)';
  c.beginPath();c.ellipse(0,0,w,w*.18,0,0,tau);c.fill();c.restore();
 }
 const j=new T.CanvasTexture(jet),s=new T.CanvasTexture(surface);
 j.colorSpace=s.colorSpace=T.SRGBColorSpace;j.wrapS=j.wrapT=T.RepeatWrapping;s.center.set(.5,.5);
 return {jet:j,pool:s};
}
