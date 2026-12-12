import {railControlState} from './m19bis-rail-control-art.js';

// Only fascia, lighting and electrical dressing. All power/control state
// is read from the real two-leaf gate; nothing here owns its collision or motion.
const TONES={closed:0xf63957,moving:0xffae51,open:0x9fe0c6};
export const railHeaderTone=gate=>TONES[railControlState(gate)];

export function dressRailHeader(T,group,{x,y,z,half},{box,rod}){
 const front=z+1.79, underside=y+7.79;
 const limit=(r,h)=>[x+r,underside+h,front];
 // Metal fascia and projecting rain lip, fitted to the existing lintel.
 box('iron',limit(0,.37),[2*half+.77,.91,.29],0,.075);
 box('ash',limit(0,.89),[2*half+.87,.20,.51],0,.038);
 box('railPlate',limit(0,-.077),[2*half+.54,.11,.44],0,.027);
 for(const side of [-1,1]){
  const offset=side*(half+.12);
  box('ash',limit(offset,.35),[.28,1.05,.34],0,.048);
  box('railPlate',limit(side*(half-.48),.43),[.46,.63,.1],0,.033);
  rod('iron',limit(side*(half+.15),.75),[x+side*(half+1.03),underside+.75,front-.22],.038);
  rod('iron',[x+side*(half+1.03),underside+.75,front-.22],[x+side*(half+1.03),y+3.99,front-.22],.042);
  for(const a of [4.23,5.51,6.70,7.99])box('railPlate',[x+side*(half+1.03),y+a,front-.21],[.19,.078,.075],0,.013);
 }
 for(let i=0;i<7;i++){
  const u=(i-3)*1.29;
  for(const h of [.075,.69])box('railPlate',[x+u,underside+h,front+.18],[.088,.083,.045],0,.013);
 }
 const id=document.createElement('canvas');id.width=512;id.height=112;
 const ctx=id.getContext('2d');
 ctx.fillStyle='#192027';ctx.fillRect(0,0,512,112);
 ctx.strokeStyle='#59636c';ctx.lineWidth=3;ctx.strokeRect(4,4,504,104);
 ctx.fillStyle='#b9c9cc';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 49px monospace';
 ctx.fillText('R-19  /  FRET',256,57);
 const texture=new T.CanvasTexture(id);texture.colorSpace=T.SRGBColorSpace;
 const label=new T.Mesh(new T.PlaneGeometry(2.93,.642),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
 label.position.set(x,underside+.36,front+.158);group.add(label);
 const lampMaterial=new T.MeshBasicMaterial({color:TONES.closed,toneMapped:false});
 const lampGeometry=new T.BoxGeometry(.78,.117,.037);
 for(const side of [-1,1]){
  const u=side*3.13;
  box('dark',[x+u,underside+.37,front+.18],[1.10,.35,.30],0,.055);
  box('railPlate',[x+u,underside+.57,front+.25],[1.19,.09,.43],0,.033);
  const lens=new T.Mesh(lampGeometry,lampMaterial);
  lens.position.set(x+u,underside+.353,front+.351);group.add(lens);
 }
 return {sync(state){lampMaterial.color.setHex(railHeaderTone(state));},stats:()=>({identification:'R-19 / FRET',stateLenses:2})};
}
