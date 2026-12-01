import {panelSnapshot} from './rendered-door-collisions.js';
export function movingBarrierParts(amount,z=-34){
 const a=amount*1.35;
 return [{x:-9.6+9.3*Math.cos(a),y:1.2+9.3*Math.sin(a),z,hx:.115,hy:.145,hz:9.3,yaw:Math.PI/2,pitch:-a}];
}
export function movingTrailerParts(amount,{x=80,z=-51,hx=6.5,hz=1.4,height=3.6}={}){
 const L=hx*2,W=hz*2,H=height,yaw=.1+amount*(Math.PI/2-.1),cx=x+9*amount,cz=z-9*amount,c=Math.cos(yaw),s=Math.sin(yaw),parts=[];
 const box=(x,y,z,w,h,d)=>parts.push({x:cx+x*c+z*s,y,z:cz-x*s+z*c,hx:w/2,hy:h/2,hz:d/2,yaw});
 box(0,.90+(H-.90)/2,0,L,H-.90,W);
 for(const side of [-1,1]){
  box(0,.76,side*W*.32,L-.3,.23,.13);
  box(-L*.26,.39,side*W*.30,.10,.66,.10);box(-L*.26,.04,side*W*.30,.33,.08,.27);
  box(0,1.13,side*(W/2+.05),L-.8,.055,.024);
  box(L/2+.15,.67,side*W*.34,.035,.12,.23);
 }
 for(let x=-L/2+.5;x<L/2-.2;x+=1.3)box(x,.69,0,.09,.12,W-.25);
 for(const x of [L*.20,L*.30,L*.40]){
  box(x,.43,0,.11,.11,W-.22);
  for(const side of [-1,1])for(let i=0;i<8;i++){const lo=-.43+i*.86/8,hi=lo+.86/8,mid=(lo+hi)/2,r=Math.sqrt(Math.max(0,.43*.43-mid*mid));box(x,.43+mid,side*(W/2-.10),2*r,.86/8,.25);}
 }
 box(L/2+.08,.39,0,.16,.10,W-.1);
 return parts;
}
export function m03MovingSnapshot(movable,layout){
 const a=movable.get('barriere')?.open??0,b=movable.get('remorque')?.open??0,t=layout.remorque;
 return panelSnapshot([{id:'barriere',amount:a,closed:{x:-.3,z:layout.barriere.z,y:0,hx:9.3,hz:.115,height:1.345},parts:movingBarrierParts(a,layout.barriere.z)},{id:'remorque',amount:b,closed:{x:t.x,z:t.z,y:0,hx:t.hx,hz:t.hz,height:t.height},parts:movingTrailerParts(b,t)}]);
}
