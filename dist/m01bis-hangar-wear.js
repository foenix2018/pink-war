// Authored AEGIS 07 surface decals. All positions are in the new hangar's
// coordinates; no lighting, collision or common campaign state is modified.
export function makeM01HangarWear(T,{mobile=false}={}){
 const group=new T.Group();
 group.name='M01bis.Hangar03.Wear';
 let seed=0x451b2;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function canvas(w,h){
   const b=document.createElement('canvas');b.width=w;b.height=h;
   return [b,b.getContext('2d')];
 }
 function overlay(b,w,h,x,y,z,rx=0,ry=0){
   const map=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace;
   map.anisotropy=mobile?4:8;
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
     map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
   }));
   mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);group.add(mesh);
 }
 function dab(g,x,y,w,h,body,edge='rgba(0,0,0,0)'){
   g.save();g.translate(x,y);g.scale(w,h);
   const p=g.createRadialGradient(0,0,.03,0,0,1);
   p.addColorStop(0,body);p.addColorStop(.52,body);p.addColorStop(1,edge);
   g.fillStyle=p;g.fillRect(-1,-1,2,2);g.restore();
 }
 const dim=mobile?512:1024;
 {
   const [b,g]=canvas(dim,dim),S=dim/1024;
   g.scale(S,S);const U=x=>(x+12.6)*1024/25.2,V=z=>(z+36.86)*1024/23.52;
   const floor=(x,z,w,h,color)=>dab(g,U(x),V(z),w*40,h*43.5,color);
   // Residual oil below the generator, tire paths from the loading door,
   // scuffing at the bench and matte contact along side rails.
   for(let i=0;i<76;i++){
     const x=-8.0+(rand()-.5)*5,z=-23.0+(rand()-.5)*6.7;
     floor(x,z,.14+rand()*.32,.24+rand()*.63,'rgba(11,13,16,'+(.045+rand()*.17)+')');
   }
   for(const x of [1.32,3.04])for(let i=0;i<37;i++){
     const z=-36.3+i*.42;
     floor(x+Math.sin(i*.115)*.58,z,.17+rand()*.095,.34+rand()*.34,'rgba(16,21,24,'+(.10+rand()*.12)+')');
   }
   for(const x of [-12.18,12.12])for(let i=0;i<25;i++){
     floor(x,-35.8+i*.88,.21+rand()*.40,.37+rand()*.61,'rgba(7,11,13,.25)');
   }
   for(let i=0;i<450;i++){
     const x=U((rand()-.5)*24.1),y=V(-36+rand()*22);
     g.strokeStyle=i%3?'rgba(130,131,129,.19)':'rgba(18,23,24,.24)';
     g.lineWidth=.50+rand()*.92;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rand()-.5)*11,y+1+rand()*7);g.stroke();
   }
   // Worn floor guides tied to the doorway, muted yellow rather than neon.
   for(const x of [-.35,4.87])for(let i=0;i<41;i++){
     const z=-36.39+i*.111;
     if(rand()<.18)continue;
     g.fillStyle='rgba(153,123,62,'+(.13+rand()*.34)+')';
     g.fillRect(U(x)+(rand()-.5)*1.6,V(z),3.1+rand()*1.8,4.4);
   }
   // Paint reflections into the same decal as the wear. No separate additive floor plane.
   for(const [x,z,rgb,width,length,strength] of [
    [5.1,-35.55,'223,80,141',.34,6.0,.38],[-10.8,-23.2,'191,64,127',.27,3.8,.29],
    [-5.5,-21.95,'174,202,220',.33,4.4,.31],[-3.6,-25.15,'196,216,239',.34,4.3,.26],
    [.9,-29.20,'181,204,238',.37,5.2,.36],[4.6,-32.72,'169,195,223',.34,3.2,.25],
    [-1.6,-33.5,'160,181,212',.22,3.7,.26],[3.8,-19.2,'175,72,131',.19,1.65,.25],
    [7.47,-20.4,'214,190,154',.33,2.15,.22],
   ]){
    for(let i=0;i<20;i++){
     const t=i/20,spread=width*(.63+t*.55),opacity=(1-t)*strength*.38;
     floor(x+(rand()-.5)*spread*.65,z+t*length,spread,.21+rand()*.16,'rgba('+rgb+','+opacity+')');
    }
   }
   overlay(b,25.2,23.52,0,.024,-25.1,-Math.PI/2);
 }
 function wall(w,x,y,z,angle,gateSide){
   const [b,g]=canvas(dim,dim/2),S=dim/1024;g.scale(S,S);
   const base=g.createLinearGradient(0,365,0,512);base.addColorStop(0,'rgba(15,13,13,0)');base.addColorStop(1,'rgba(10,12,14,.32)');
   g.fillStyle=base;g.fillRect(0,365,1024,147);
   for(let i=0;i<130;i++){
     const px=rand()*1024,py=22+rand()*480,h=8+rand()*88+(i%6===0?89:0);
     const t=g.createLinearGradient(0,py,0,py+h);
     const col=i%4===0?'118,116,107':i%4===1?'78,54,49':'14,19,21';
     t.addColorStop(0,'rgba('+col+',0)');t.addColorStop(.12,'rgba('+col+','+(.06+rand()*.27)+')');t.addColorStop(1,'rgba('+col+',0)');
     g.fillStyle=t;g.fillRect(px,py,2+rand()*10,h);
   }
   for(let i=0;i<70;i++){
     const px=rand()*1024,py=i%3===0?rand()*230:390+rand()*122;
     dab(g,px,py,6+rand()*29,4+rand()*28,i%4?'rgba(11,14,16,.22)':'rgba(120,113,99,.13)');
   }
   if(gateSide) {
     const xDoor=gateSide<0?1008:16;
     for(let i=0;i<36;i++)dab(g,xDoor+(rand()-.5)*50,54+rand()*390,3+rand()*11,6+rand()*23,'rgba(90,53,36,.26)');
   }
   overlay(b,w,7,x,y,z,0,angle);
 }
 wall(12.2,-6.9,3.5,-36.933,0,-1);
 wall(7.9,9.05,3.5,-36.933,0,1);
 wall(23.95,-12.734,3.5,-25.1,Math.PI/2,0);
 wall(23.95,12.734,3.5,-25.1,-Math.PI/2,0);
 return group;
}

