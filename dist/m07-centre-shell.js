import {dressVeilleFacade,paintVeilleFacade} from './m07-veille-patina.js?v=1';
import {buildVeilleWindow,veilleWindowMaterials} from './m07-veille-window.js?v=1';
import {buildM07MainPortal} from './m07-centre-parvis.js?v=1';
import {m07ServiceStorePlan,buildM07ServiceStore} from './m07-service-store-front.js?v=2';
import {addCentreRoof} from './m07-centre-roof.js';

// Coordinates are in the facade's local space: x along the wall, y above grade, z out.
export function centreOpenings({width,height,kind,isFront,doorOffset=0}){
 const entry=isFront&&kind!=='store'?{x:doorOffset,w:kind==='archive'?5.64:kind==='main'?3.42:2.85,h:kind==='archive'?2.96:3.34}:null;
 const rows=kind==='main'?[1.20,4.78]:kind==='servers'?[1.38,4.78]:kind==='store'?[]:[4.62];
 const holes=[];
 rows.forEach((y,row)=>{
   const spacing=kind==='main'?(row?3.4:3.75):3;
   const count=Math.floor((width-1.6)/spacing);
   for(let i=0;i<count;i++){
     const x=(i-(count-1)*.5)*spacing,w=kind==='main'?(row?2.36:2.64):kind==='servers'?1.98:1.55,h=kind==='main'?(row?1.56:1.42):kind==='servers'?1.06:.29;
     if(y+h>height-.25||entry&&y<entry.h+.12&&Math.abs(x-entry.x)<(w+entry.w)*.5+.25)continue;
     holes.push({x,y,w,h,variant:kind==='servers'?'vent':kind==='main'&&(i+row*2)%4===0?'broken':'glass'});
   }
 });
 return {entry,holes};
}

export function buildCentreShell(T,{parts,materials,slab,colliders,ground,low,x1,x2,z1,z2,h,kind,solids,entryX}){
 const {concrete,metal,dark,pink,moss,rust,brokenGlass}=materials;
 const glass=new T.MeshStandardMaterial({name:'verre vert fumé du Centre',color:0x455b52,roughness:.43,metalness:.18});
 const clearGlass=kind==='main'?veilleWindowMaterials(T):null;
 const patina=kind==='main'?(materials.patina??concrete.clone()):null;
 if(patina)patina.vertexColors=true;
 const ivy=new T.MeshStandardMaterial({name:'feuilles du lierre',color:0x617941,roughness:.93,vertexColors:true,side:T.DoubleSide});
 const y=ground, w=x2-x1,d=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2,depth=.46,H=h-.4,collisionTop=y-.4+h;
 const add=(g,m)=>{const a=new T.Mesh(g,m);a.castShadow=a.receiveShadow=true;parts.push(a);return a;};
 if(kind==='archive'){
   for(const [a,b,c,e] of solids){
      colliders.push({x:(a+b)*.5,z:(c+e)*.5,hx:(b-a)*.5+.35,hz:(e-c)*.5+.35,ry:0,top:collisionTop});
      const A=a===x1?a+depth:a,B=b===x2?b-depth:b,C=c===z1?c+depth:c,E=e===z2?e-depth:e;
      slab(B-A,H+.4,E-C,(A+B)*.5,(C+E)*.5,y-.4,concrete,0,false);
   }
 }else if(kind!=='servers')colliders.push({x,z,hx:w*.5+.35,hz:d*.5+.35,ry:0,top:collisionTop});
 for(const [fx,fz,width,angle,isFront] of [[x,z2,w,0,true],[x2,z,d,Math.PI*.5,false],[x,z1,w,Math.PI,false],[x1,z,d,-Math.PI*.5,false]]){
   const {entry,holes}=centreOpenings({width,height:H,kind,isFront,doorOffset:(entryX??x)-x});
   const service=isFront&&kind==='store'?m07ServiceStorePlan(width,H):null;
   // The lit surfaces sit BEHIND holes cut in one solid masonry outline per facade.
   const wall=new T.Shape(),L=width*.5;
   wall.moveTo(-L,-.4);
   if(entry){
      const a=entry.x-entry.w*.5,b=entry.x+entry.w*.5;
      wall.lineTo(a,-.4);wall.lineTo(a,entry.h);wall.lineTo(b,entry.h);wall.lineTo(b,-.4);
   }
   wall.lineTo(L,-.4);wall.lineTo(L,H);wall.lineTo(-L,H);wall.closePath();
   for(const q of holes){
      const a=q.x-q.w*.5,b=q.x+q.w*.5;
      const p=new T.Path();p.moveTo(a,q.y);p.lineTo(a,q.y+q.h);p.lineTo(b,q.y+q.h);p.lineTo(b,q.y);p.closePath();wall.holes.push(p);
   }
   if(service){
      const o=service.opening,a=o.x-o.w*.5,b=o.x+o.w*.5,path=new T.Path();
      path.moveTo(a,o.y);path.lineTo(a,o.y+o.h);path.lineTo(b,o.y+o.h);path.lineTo(b,o.y);path.closePath();wall.holes.push(path);
   }
   const tr=(g)=>g.rotateY(angle).translate(fx,y,fz);
   const facade=new T.ShapeGeometry(wall);const uv=facade.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3.2,uv.getY(i)/2.8);
   if(kind==='main'){
     add(tr(paintVeilleFacade(T,facade,{width,top:H,seed:angle*2.11})),patina);
     facade.dispose();
   }else add(tr(facade),concrete);
   const box=(u,v,n,sx,sy,sz,m)=>add(tr(new T.BoxGeometry(sx,sy,sz).translate(u,v,n)),m);
   function surround(q){
      box(q.x-q.w*.5-.045,q.y+q.h*.5,-depth*.5,.09,q.h+.12,depth,concrete);
      box(q.x+q.w*.5+.045,q.y+q.h*.5,-depth*.5,.09,q.h+.12,depth,concrete);
      box(q.x,q.y+q.h+.05,-depth*.5,q.w,.10,depth,concrete);
      if(q.y>0)box(q.x,q.y-.055,-depth*.36,q.w,.11,depth*.72+.035,concrete);
   }
   for(const [i,q] of holes.entries()){
      if(kind==='main'){
        buildVeilleWindow(T,{q,transform:tr,materials,glass:clearGlass,add,box,upper:q.y>3,side:Math.round(angle/Math.PI*2),i});
        continue;
      }
      surround(q);
      box(q.x,q.y+q.h*.5,-depth-.035,q.w+.015,q.h+.018,.065,dark);
      if(q.variant==='vent'){
        if(i%3===0)box(q.x,q.y+q.h*.59,-depth+.025,q.w*.77,.048,.027,pink);
        for(let l=0;l<5;l++){
          const g=new T.BoxGeometry(q.w-.055,.065,.19).rotateX(-.40).translate(q.x,q.y+.12+l*.188,-.205);
          add(tr(g),i%4===0?rust:metal);
        }
      } else {
        for(const v of [q.y+.043,q.y+q.h-.043])box(q.x,v,-.285,q.w,.072,.076,metal);
        for(const u of [q.x-q.w*.5+.038,q.x+q.w*.5-.038])box(u,q.y+q.h*.5,-.285,.071,q.h,.076,metal);
        if(q.variant==='glass')box(q.x,q.y+q.h*.5,-.324,q.w-.11,q.h-.11,.037,glass);
        else {
          const g=new T.BufferGeometry(),a=q.x-q.w*.5+.075,b=q.x+q.w*.5-.075,c=q.y+.08,e=q.y+q.h-.08;
          g.setAttribute('position',new T.Float32BufferAttribute([a,c,-.311,a+q.w*.47,c,-.311,a,c+.68,-.311,b,e,-.311,b-q.w*.36,e,-.311,b,e-.51,-.311],3));
          g.computeVertexNormals();add(tr(g),brokenGlass);
        }
        box(q.x,q.y+q.h*.5,-.275,.065,q.h,.072,metal);
      }
   }
   if(entry&&kind==='servers')surround({...entry,y:0});
   if(entry&&kind==='main'){
      surround({...entry,y:0});
      buildM07MainPortal(T,{opening:entry,box,add,tr,materials});
   }
   if(kind==='main'){
     dressVeilleFacade(T,{width,top:H,isFront,angle,entry,holes,add,box,tr,material:patina,metal,dark,low});
     // Tapered board-formed canopy, cut from one continuous shell rather than beams on the path.
     if(isFront){
       const g=new T.BufferGeometry(),p=[],uv=[],N=low?20:36;
       const addQ=(a,b,c,d)=>{for(const t of [a,b,c,a,c,d]){p.push(...t);uv.push(t[0]/3,(t[1]+t[2])/2);}};
       const profile=t=>{const u=t*L, s=Math.pow(Math.max(0,1-t*t),.72),back=H+.055,edge=H-.33+1.26*s;return [[u,back,0],[u,edge,.24+2.55*s],[u,edge-.22,.24+2.55*s],[u,back-.28,0]];};
       for(let j=0;j<N;j++){const a=profile(2*j/N-1),b=profile(2*(j+1)/N-1);
         addQ(a[0],a[1],b[1],b[0]);addQ(a[1],a[2],b[2],b[1]);addQ(a[2],a[3],b[3],b[2]);
       }
       addQ(...profile(-1).slice().reverse());addQ(...profile(1));
       g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(tr(g),concrete);
     }
     const p=[],col=[];
     for(let k=0;k<(isFront?7:4);k++){
       const u=(k+.5)/(isFront?7:4)*width-L, top=H-.12, limit=Math.max(.31, Math.min(...holes.filter(q=>Math.abs(u-q.x)<q.w*.5+.27).map(q=>top-q.y-q.h-.06),3.1)), len=Math.min(limit,.66+1.62*(.5+.5*Math.sin(k*7.54+fx)));
       if(k%2===0&&isFront) for(let j=0;j<(low?12:20);j++){
         const t=j/20,xx=u+Math.sin(j*.68+k)*.15,yy=top-len*t-.04,dx=.11+.06*Math.sin(j*3),s=j%2===0?1:-1;
         p.push(xx,yy,.032,xx+dx*s,yy-.033,.092,xx+dx*.33*s,yy-.136,.047);
         const s0=.7+.21*Math.sin(j*4);
         col.push(s0,s0,s0,1,1,1,.65,.65,.65);
       }
     }
     if(p.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();add(tr(g),ivy);}
   }
   if(service){buildM07ServiceStore(T,{plan:service,low,materials,transform:tr,parts});}
   else if(kind==='store'){
      // Service store: no false windows, ribbed cap fixed inside the original roof footprint.
      for(let j=0;j<Math.ceil(width*.6);j++)box(j/Math.ceil(width*.6)*width-L+.29,H-.22,.024,.067,.37,.11,j%3?metal:moss);
   }
 }
 slab(w+.3,.31,d+.3,x,z,y+H,concrete,0,false);
 addCentreRoof(T,{kind,w,d,x,y:y+H+.022,z,materials,parts,low});
}
