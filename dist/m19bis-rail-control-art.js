import {createPanelFeedback} from './interaction-motion.js';
export const railControlState=({open,moving,progress})=>open?'open':moving||progress>0?'moving':'closed';
const STATE=Object.freeze({
 closed:['PORTAIL FERMÉ','#ffc388'],
 moving:['VANTAUX EN MOUVEMENT','#eec785'],
 open:['VOIE LIBÉRÉE','#94efd9'],
});

export function buildRailControl(T,group,site,height,{box,rod,cable,model=null}){
 const x=site.x-1.16,z=site.z,y=height(x,z);
 const left=x-1.55,right=x+1.24,back=z-1.58,roof=y+2.94;
 // A wayside rain shelter, open on its approach and to the side facing the track.
 for(const X of [left,right]){
  const ground=height(X,back)-.14;
  box('railConcrete',[X,ground+.125,back],[.43,.25,.49],0,.052);
  rod('iron',[X,ground+.16,back],[X,roof,back],.10,.10);
  rod('iron',[X,roof-.7,back],[X,roof-.01,back+.8],.066);
  box('ash',[X,roof-.08,back+1.00],[.22,.19,2.52],0,.037);
 }
 box('railPlate',[(left+right)/2,roof,back+.93],[3.32,.19,2.54],0,.063);
 for(const offset of [-.8,-.4,0,.4,.8])
  box('iron',[(left+right)/2+offset,roof+.101,back+.93],[.056,.035,2.42],0,.012);
 box('ash',[(left+right)/2,roof-.055,back+2.19],[3.35,.17,.13],0,.029);
 box('ash',[(left+right)/2,y+1.66,back],[2.65,1.94,.18],0,.036);
 box('railPlate',[(left+right)/2,y+1.52,back+.112],[2.57,1.64,.072],0,.016);
 for(const dx of [-.94,0,.94])
  box('iron',[(left+right)/2+dx,y+1.53,back+.169],[.06,1.59,.065],0,.012);
 // The signal desk remains on the original interaction's approach.
 if(model){model.position.set(x,y,z);group.add(model);}else{
 box('ash',[x,y+.58,z],[.68,1.16,.71],0,.082);
 box('railPlate',[x,y+.94,z-.07],[.82,.16,.83],0,.062);
 box('dark',[x,y+1.47,z-.14],[.86,.64,.20],0,.064);
 for(const u of [-.23,0,.23])box('iron',[x+u,y+1.05,z+.19],[.075,.061,.099],0,.018);
 }
 const bx=x+.87;
 box('dark',[bx,y+1.21,back+.20],[.34,.62,.22],0,.052);
 box('blue',[bx,y+1.31,back+.32],[.092,.084,.026],0,.012);
 rod('iron',[bx,y+1.51,back+.23],[bx,roof-.14,back+.23],.038);
 cable('ash',[x+.16,y+.43,z-.28],[bx,y+.99,back+.32],.075,.031,7);
 box('ash',[x,y+2.77,back+.83],[.83,.12,.17],0,.036);
 box('blue',[x,y+2.70,back+.83],[.70,.03,.067],0,.012);
 // Folded seat at the end of the shelter, away from the access lane.
 const sx=left+.37;
 box('dark',[sx,y+.53,back+.20],[.46,.57,.10],0,.052);
 rod('iron',[sx-.17,y+.31,back+.24],[sx+.17,y+.31,back+.24],.035);
 const canvas=document.createElement('canvas');canvas.width=320;canvas.height=192;
 const c=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const panel=new T.Mesh(new T.PlaneGeometry(.72,.49),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
 panel.position.set(x,y+1.48,z-.031);group.add(panel);
 let live='';const motion=createPanelFeedback();
 function update(gate){
  const next=railControlState(gate.snapshot());
  panel.material.color.setScalar(motion.update(next==='open'?'done':next==='moving'?'working':'ready').brightness);if(next===live)return;
  live=next;const [label,pigment]=STATE[next];
  c.fillStyle='#13242d';c.fillRect(0,0,320,192);
  c.fillStyle='#294451';c.fillRect(9,9,302,40);
  c.font='bold 23px monospace';c.fillStyle='#b9e8ef';c.fillText('R-19 / AIGUILLAGE',19,37);
  c.strokeStyle='#7fa8b4';c.lineWidth=3;c.beginPath();c.moveTo(22,116);c.lineTo(299,116);c.moveTo(65,116);c.lineTo(103,85);c.lineTo(178,85);c.stroke();
  c.strokeStyle=pigment;c.lineWidth=7;c.beginPath();
  if(next==='open'){c.moveTo(186,116);c.lineTo(269,116);}else{c.moveTo(205,96);c.lineTo(205,133);}
  c.stroke();
  c.fillStyle=pigment;c.font='bold 17px monospace';c.fillText(label,19,167);tex.needsUpdate=true;
 }
 return {update,stats:()=>({layout:'sheltered',signal:live})};
}
