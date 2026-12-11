import {Assembly,limb} from './geo.js';
const TAU=Math.PI*2;
export const basinValveState=s=>s.open?'equalized':s.started?'balancing':'waiting';
const STATES=Object.freeze({
 waiting:['VANNE EN ATTENTE','#f7be78'],
 balancing:['ÉQUILIBRAGE','#9edff0'],
 equalized:['HERSE LIBÉRÉE','#a0ecde'],
});

export function installBasinValve(T,root,y,z,mats,{box,rod}){
 const x=15.8;
 const addBox=(m,X,Y,Z,a,b,c,r=.038)=>box(m,[x+X,y+Y,z+Z],[a,b,c],0,r);
 const pipe=(m,a,b,r)=>rod(m,[x+a[0],y+a[1],z+a[2]],[x+b[0],y+b[1],z+b[2]],r);
 // The pedestal and outlet connect just behind the rail; the controls face the deck.
 addBox('iron',.016,.083,0,.81,.115,.83,.052);
 addBox('coal',.048,.48,0,.62,.75,.66,.073);
 pipe('frost',[-.08,.79,0],[.73,.79,0],.26);
 pipe('wetSteel',[.10,.79,0],[.21,.79,0],.328);
 pipe('wetSteel',[.62,.79,0],[.74,.79,0],.318);
 pipe('coal',[.72,.79,0],[1.08,.56,0],.254);
 pipe('frost',[1.08,.56,0],[1.28,.25,0],.246);
 pipe('wetSteel',[1.28,.25,0],[1.33,-.19,0],.242);
 pipe('frost',[1.33,-.19,0],[1.33,-1.15,0],.235);
 pipe('wetSteel',[1.33,-.34,0],[1.33,-.45,0],.291);
 pipe('coal',[1.33,-1.15,0],[1.33,-1.65,-.48],.225);
 pipe('frost',[1.33,-1.65,-.48],[1.33,-1.79,-2.16],.218);
 addBox('coal',1.33,-1.24,-1.77,.52,.86,.27,.050);
 for(const d of [-1,1])pipe('iron',[1.33,-1.26,d*.18],[.51,-.26,d*.18],.042);
 for(let i=0;i<8;i++){
  const a=i/8*TAU,Y=.79+.303*Math.cos(a),Z=.295*Math.sin(a);
  for(const X of [.082,.617])pipe('iron',[X,Y,Z],[X-.037,Y,Z],.029);
 }
 pipe('iron',[-.14,.79,0],[-.50,.79,0],.063);

 addBox('iron',.066,1.103,.18,.13,.61,.12);
 addBox('coal',.025,1.47,.10,.264,.51,.73,.055);
 addBox('wetSteel',-.13,1.472,.10,.058,.489,.72,.034);
 for(const dz of [-.23,.42])addBox('iron',-.173,1.43,dz,.064,.40,.043,.012);
 addBox('frost',-.163,1.428,-.22,.037,.08,.019,.004);
 pipe('coal',[.14,1.30,.26],[.32,.89,.26],.027);
 pipe('coal',[.32,.89,.26],[.46,.50,.23],.027);

 const wheel=new T.Group();wheel.name='05 / volant P-05';
 wheel.position.set(x-.50,y+.79,z);wheel.rotation.y=-Math.PI/2;root.add(wheel);
 const bearing=new T.Group();wheel.add(bearing);
 const rim=new T.Mesh(new T.TorusGeometry(.253,.037,6,16),mats.rose);bearing.add(rim);
 const spokes=new Assembly();
 for(let i=0;i<5;i++){
  const a=i*TAU/5,p=[.24*Math.cos(a),.24*Math.sin(a),0];
  const g=limb([0,0,0],p,.022,.024,5);spokes.add(g,mats.iron,null,false);g.dispose();
 }
 spokes.build(bearing);for(const q of spokes.items)q.geometry.dispose();spokes.items.length=0;
 const grip=new T.Mesh(limb([.254,0,-.008],[.254,0,.119],.032,.035,6),mats.frost);
 bearing.add(grip);
 const cap=new T.Mesh(new T.CylinderGeometry(.076,.076,.067,10),mats.wetSteel);
 cap.rotation.x=Math.PI/2;bearing.add(cap);

 const canvas=document.createElement('canvas');canvas.width=310;canvas.height=170;
 const c=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(.61,.385),new T.MeshBasicMaterial({map:texture,toneMapped:false}));
 face.position.set(x-.168,y+1.482,z+.10);face.rotation.y=-Math.PI/2;root.add(face);
 let live='',last=-1;
 function update(state){
  bearing.rotation.z=-state.position*TAU*1.36;
  const mode=basinValveState(state),progress=Math.round(state.position*20);
  if(live===mode&&last===progress)return;
  live=mode;last=progress;const [status,col]=STATES[mode];
  c.fillStyle='#15303a';c.fillRect(0,0,310,170);
  c.fillStyle='#214756';c.fillRect(7,7,296,41);
  c.fillStyle='#d3ecf2';c.font='bold 22px monospace';c.fillText('BASSIN / P-05',16,35);
  c.lineWidth=3;c.strokeStyle='#6999a5';c.beginPath();
  c.moveTo(20,88);c.lineTo(112,88);c.lineTo(146,74);c.lineTo(272,74);
  c.moveTo(112,88);c.lineTo(146,110);c.lineTo(272,110);c.stroke();
  c.lineWidth=5;c.strokeStyle=col;c.beginPath();c.moveTo(20,88);c.lineTo(112,88);
  c.lineTo(146,mode==='equalized'?110:74);c.lineTo(151+111*(mode==='balancing'?progress/20:1),mode==='equalized'?110:74);
  c.stroke();c.fillStyle=col;c.font='bold 19px monospace';c.fillText(status,16,148);
  texture.needsUpdate=true;
 }
 update({position:0,started:false,open:false});
 return {update,stats:()=>({state:live,handwheel:true,connected:true})};
}
