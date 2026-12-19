import {CONTROL_DISPLAYS} from './m07-control-room-plan.js?v=dock-1';

export function buildM07PanoramicScreens(T,parent,ch,floor,centreZ){
 const p=[],uv=[],i=[];
 for(const [j,a] of CONTROL_DISPLAYS.entries()){
  const x=ch.x+a.dx,z=centreZ+a.dz,c=Math.cos(a.yaw),s=Math.sin(a.yaw),u=(a.w-.23)/2,v=(a.h-.24)/2,depth=.141;
  const coords=[[-u,-v],[u,-v],[-u,v],[u,v]];
  for(const [t,[lx,ly]] of coords.entries()){
   p.push(x+lx*c+depth*s,floor+2.14+ly,z-lx*s+depth*c);
   uv.push((j%4+(t%2?.985:.015))/4,(1-Math.floor(j/4)+(t>=2?.985:.015))/2);
  }
  const v0=j*4;i.push(v0,v0+1,v0+2,v0+2,v0+1,v0+3);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(i);geo.computeVertexNormals();geo.computeBoundingSphere();
 let atlas=null,paint=null;
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=1024;c.height=384;
  const g=c.getContext('2d');
  const label=['VEILLE // PÉRIMÈTRE','VEILLE // RÉSEAU','AQUEDUC // CAPTEURS','RELAIS // SYNCHRONISATION','LISIÈRE // ARCHIVES','CASCADE // SOUS-SOL','POSTE // NORD','POSTE // SUD'];
  paint=(on,tint)=>{
   const accent='#'+tint.toString(16).padStart(6,'0');
  for(let j=0;j<8;j++){
   const x=(j%4)*256,y=Math.floor(j/4)*192;
   g.save();g.translate(x,y);
   const v=g.createLinearGradient(0,3,155,190);
   v.addColorStop(0,on?'#163644':'#2c3b3f');v.addColorStop(.4,on?'#0c222d':'#203036');v.addColorStop(1,on?'#0b151f':'#18262f');
   g.fillStyle=v;g.fillRect(0,0,256,192);
   g.strokeStyle=on?'#285867':'#425154';g.lineWidth=.6;
   for(let a=32;a<239;a+=24){g.beginPath();g.moveTo(a,37);g.lineTo(a,151);g.stroke();}
   for(let a=51;a<149;a+=15){g.beginPath();g.moveTo(20,a);g.lineTo(239,a);g.stroke();}
   g.fillStyle=on?'#b8e4ed':'#809390';g.font='600 13px monospace';g.fillText(label[j],16,27,224);
   g.fillStyle='#778283';g.font='12px monospace';g.fillText(on?'LIAISON LOCALE  /  ACTIVE':'HORS SERVICE',16,173);
   if(on){g.strokeStyle=accent;g.lineWidth=1.6;g.beginPath();for(let x=23;x<232;x+=5){const y=108+Math.sin(x*.036+j)*19+Math.sin(x*.15+j*2)*9; x===23?g.moveTo(x,y):g.lineTo(x,y);}g.stroke();g.fillStyle=accent;g.fillRect(221,164,9,5);}
   if(j===1||j===5){g.strokeStyle='#66777a';g.lineWidth=1;g.beginPath();g.moveTo(95,42);g.lineTo(122,57);g.lineTo(118,87);g.lineTo(167,112);g.stroke();}
   g.restore();
  }
  };
  paint(false,0xffffff);
  atlas=new T.CanvasTexture(c);atlas.colorSpace=T.SRGBColorSpace;
 }
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({name:'Mur d’écrans · verre mat hors service',color:atlas?0xffffff:0x27383b,map:atlas,roughness:.43,metalness:.18,envMapIntensity:0,side:T.DoubleSide}));
 mesh.name='Poste VEILLE · huit écrans panoramiques';parent.add(mesh);
 mesh.userData.setPower=(on,tint)=>{if(!atlas)return;paint(on,tint);atlas.needsUpdate=true;mesh.material.emissive.setHex(on?0xffffff:0x000000);};
 mesh.material.emissiveMap=atlas;mesh.material.emissiveIntensity=.85;return mesh;
}
