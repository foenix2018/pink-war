export const AEGIS_BRIEFING=Object.freeze({x:119.30,y:44,z:29.68,face:-Math.PI/2});
export const OLD_BRIEFING_FURNITURE='s14-transfer-1-furn';
export function aegisBriefingCollisions(){
 const p=AEGIS_BRIEFING;
 const b=(id,u,v,hu,hv,y,height)=>({id:'m14-briefing-'+id,kind:'mobilier coordination',x:p.x-v,z:p.z+u,hx:hv,hz:hu,y:p.y+y,height,navPad:.07});
 return [b('table',0,.50,.76,1.385,.766,.130),
  ...[-.365,1.4].map((v,i)=>b('base-'+i,0,v,.56,.183,0,.78)),
  ...[-1,1].flatMap(q=>[-.233,1.21].map((v,i)=>b('chair-'+q+'-'+i,q*1.153,v,.299,.267,0,1.025))),
  b('documents',2.583,-1.075,.657,.581,0,1.18)];
}
export function attachBriefingMap(T,root,p=AEGIS_BRIEFING,canvasFactory=()=>globalThis.document?.createElement('canvas')){
 const canvas=canvasFactory();
 if(!canvas)return{dispose(){}};
 canvas.width=512;canvas.height=736;
 const ctx=canvas.getContext('2d');if(!ctx)return{dispose(){}};
 ctx.fillStyle='#132434';ctx.fillRect(0,0,512,736);
 ctx.strokeStyle='#304655';ctx.lineWidth=1;
 for(let x=28;x<512;x+=25){ctx.beginPath();ctx.moveTo(x,75);ctx.lineTo(x,680);ctx.stroke();}
 for(let y=81;y<680;y+=25){ctx.beginPath();ctx.moveTo(29,y);ctx.lineTo(484,y);ctx.stroke();}
 ctx.fillStyle='#c8e3f0';ctx.font='bold 23px monospace';ctx.fillText('AEGIS · PLAN DE LIAISON',30,46);
 const points=[[171,160,'NOYAU'],[269,313,'BAIE AEGIS'],[318,523,'HÉLIPORT']];
 ctx.strokeStyle='#e2bc78';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(const [x,y] of points.slice(1))ctx.lineTo(x,y);ctx.stroke();
 ctx.font='bold 22px monospace';
 for(const [x,y,label] of points){
  ctx.fillStyle='#84c5dc';ctx.fillRect(x-9,y-9,18,18);
  ctx.fillStyle='#e0f0f7';ctx.fillText(label,x-80,y+54);
 }
 ctx.font='18px monospace';ctx.fillStyle='#a5c5d6';ctx.fillText('NIVEAU 14 · SCHÉMA NON À L’ÉCHELLE',31,712);
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;
 const g=new T.PlaneGeometry(.90,1.38),m=new T.MeshBasicMaterial({map:t,toneMapped:false});
 const o=new T.Mesh(g,m);o.name='Carte de briefing';o.userData.noWorldShadow=true;o.rotation.order='YXZ';o.rotation.set(-Math.PI/2,p.face,0);o.position.set(p.x-.48,p.y+.9235,p.z);root.add(o);
 return {dispose(){o.removeFromParent();g.dispose();m.dispose();t.dispose();}};
}
