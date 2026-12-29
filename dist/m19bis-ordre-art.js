import {createPanelFeedback} from './interaction-motion.js';
import {detailOrdreFinish} from './m19bis-ordre-finish.js?v=m19-modernisation-19';
import { Assembly, bevelBox, limb, matrix, profile } from './geo.js';
import { metricUvs } from './m19bis-front-materials.js';
import { createOrdreProjection } from './m19-projection.js?v=m19-visage-face';
import { ORDRE_ROOM as P, ORDRE_FLOORS, ORDRE_RIBS } from './m19bis-ordre-plan.js';

// The screen reflects the actual visit state. It is not a second interaction.
export function ordreRelayReadout(state){
 if(state.complete)return 'Journal associé';
 if(state.finished)return 'Journal disponible';
 if(state.active)return 'Réception du canal';
 return 'Canal en attente';
}

export function ordreJournalReadout(state){
 if(state.complete)return 'Rencontre consignée';
 if(state.finished)return 'Journal prêt';
 if(state.active)return 'Canal en réception';
 return 'En attente du canal';
}

export function buildOrdreRoom(T,root,M,surfaces,{low=false}={}) {
 const {y,z,projection}=P;
 const room=new T.Group(),roof=new T.Group(),gate=new T.Group();
 room.name='19 bis / salle de projection d’ORDRE';room.add(roof,gate);root.add(room);room.visible=false;
 const light=(color)=>new T.MeshBasicMaterial({color,toneMapped:false});
 const mk=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const mats={stone:surfaces.thresholdConcrete,deck:surfaces.treads.interior,steel:surfaces.plate,coal:surfaces.burnt,
    iron:M.iron,dark:mk(0x151925,.61,.38),titanium:mk(0x737680,.53,.60),bronze:mk(0x805b49,.64,.50),
    paint:mk(0x363e47,.68,.36), satin:mk(0x596370,.49,.42), graphite:mk(0x272d36,.72,.24),
    cast:mk(0x65696b,.91,.035), castPale:mk(0x737371,.91,.035),
    slab:mk(0x5d6164,.84,.065), slabPale:mk(0x64686a,.86,.06),
    rib:mk(0x404752,.68,.39), flange:mk(0x646973,.53,.44),
    track:mk(0x2d353d,.77,.24), acoustic:mk(0x24252a,.94,.06),
    wire:mk(0x242735,.81,.21),glass:mk(0x20364d,.24,.25),ice:light(0x9bd5ff),white:light(0xfce6df),
    rose:light(0xff6280),ember:light(0xec9860),ruby:light(0xff284a),rubyEdge:light(0xbd182b)};
 const scale={stone:5.76,deck:1.12,steel:3.40,coal:3.34,cast:2.79,castPale:2.79,slab:1.75,slabPale:1.75,rib:2.8,flange:2.45,track:2.30};
 const base=new Assembly(),top=new Assembly(),door=new Assembly();let a=base;
 function add(g,k,m=null){
  if(scale[k]){const uv=metricUvs(g,m,scale[k]);a.add(uv,mats[k],null,false);uv.dispose();}
  else a.add(g,mats[k],m,false);
  g.dispose();
 }
 const box=(k,x,h,zz,w,th,d,r=.075,rot=[0,0,0])=>add(bevelBox(w,th,d,Math.min(r,Math.min(w,th,d)/3),1),k,matrix([x,h,zz],rot));
 const bar=(k,p,q,r,r0=r,count=low?7:10)=>add(limb(p,q,r,r0,count),k);
 const face=(k,x,points,d)=>add(profile(points,d,.075),k,matrix([x,y,z]));
 const cat=(k,x,coords,d)=>{for(let i=0;i<coords.length-1;i++){
   const [u,h]=coords[i],[v,j]=coords[i+1];bar(k,[x,y+h,z+u],[x,y+j,z+v],d,d,low?6:9);
 }};
 for(const f of ORDRE_FLOORS)box(f.x<360?'coal':'track',f.x,y-.353,z,f.hx*2,.586,f.hz*2,.124);
 // Corridor between the Hall sill and the first structural bay. Surface
 // plates are sub-flush: the original walk surface and collider stay put.
 for(let i=0;i<4;i++){
   const x=354.42+(i+.5)*1.375;
   box('deck',x,y-.025,z,1.359,.050,5.55,.007);
   for(const s of [-1,1]){
     box('paint',x,y-.029,z+s*3.12,1.36,.055,.68,.007);
     box('graphite',x,y-.054,z+s*3.62,1.36,.12,.34,.009);
     for(let j=0;j<7;j++)add(new T.BoxGeometry(.054,.024,.31),'satin',matrix([x+(j-3)*.177,y-.005,z+s*3.62]));
   }
 }
 for(const s of [-1,1]){
   const w=z+s*3.815;
   box('paint',357.23,y+.31,w,5.49,.62,.20,.052);
   box('bronze',357.23,y+1.12,w+s*.025,5.49,.14,.12,.030);
   for(let i=0;i<3;i++){
     const x=355.38+i*1.83;
     box('iron',x,y+2.32,w,1.63,2.18,.18,.062);
     box('graphite',x,y+2.49,w-s*.11,1.42,1.64,.075,.037);
     for(let j=0;j<5;j++)add(new T.BoxGeometry(1.17,.052,.095),'satin',matrix([x,y+2.14+j*.154,w-s*.17],[.20,0,0]));
     for(const side of [-1,1])box('bronze',x+side*.64,y+3.1,w-s*.19,.074,.115,.048,.011);
     box('iron',x,y+5.88,w-s*.27,.26,.88,.52,.048);
   }
   for(let j=0;j<3;j++){
     const zz=z+s*(3.46-j*.14);
     bar(j===0?'bronze':'wire',[354.64,y+5.62,zz],[359.77,y+5.62,zz],.048);
   }
   box('paint',354.59,y+3.49,z+s*3.84,.32,6.94,.39,.066);
   box('satin',354.53,y+3.46,z+s*3.62,.19,6.72,.092,.017);
   box('graphite',359.66,y+3.50,w,.45,6.94,.47,.074);
 }
 const rel=P.relay;
 box('graphite',rel.x+.08,y+.065,rel.z,1.02,.13,.93,.056);
 for(const s of [-1,1]){
   box('paint',rel.x+.23,y+.48,rel.z+s*.30,.49,.79,.19,.068,[0,0,-.17]);
   box('bronze',rel.x+.22,y+.49,rel.z+s*.393,.21,.53,.071,.024,[0,0,-.17]);
   box('satin',rel.x-.14,y+.115,rel.z+s*.37,.36,.065,.11,.015);
 }
 box('iron',rel.x+.23,y+.57,rel.z,.46,.91,.47,.080);
 for(let i=0;i<6;i++)box('satin',rel.x+.31,y+.30+i*.085,rel.z+.242,.23,.031,.065,.009);
 box('paint',rel.x,y+1.04,rel.z,.79,.37,.92,.090);
 box('glass',rel.x-.407,y+1.075,rel.z,.042,.254,.716,.032);
 box('dark',rel.x-.29,y+.849,rel.z,.27,.11,.73,.027);
 for(let i=0;i<5;i++)box(i===0?'ice':'titanium',rel.x-.38,y+.911,rel.z+(i-2)*.120,.08,.019,.068,.006);
 for(let i=0;i<3;i++){
   const zz=rel.z+(i-1)*.112;
   const line=[[rel.x+.45,y+.85,zz],[rel.x+.51,y+.83,zz],[rel.x+.56,y+.75,zz],[rel.x+.57,y+.13,zz],[rel.x+.54,y+.047,zz],[rel.x+.45,y+.035,zz]];
   for(let j=1;j<line.length;j++)bar(i===0?'bronze':'wire',line[j-1],line[j],.021);
 }
 box('paint',rel.x+.48,y+.021,rel.z,.27,.041,.44,.010);
 // Wide central steel walkway and staggered, matte slabs to either side.
 // All finish geometry tops out at the fixed walking elevation.
 const floor=(k,x,zz,w,d)=>add(new T.BoxGeometry(w,.062,d),k,matrix([x,y-.031,zz]));
 const hallMin=359.92,hallMax=399.78;
 for(let i=0;i<10;i++){
   const x=hallMin+(i+.5)*(hallMax-hallMin)/10;
   floor('track',x,z,(hallMax-hallMin)/10-.026,4.52);
 }
 for(const s of [-1,1]){
   for(let j=0;j<4;j++){
     let x=hallMin;
     for(let i=0;x<hallMax-.045;i++){
        const step=i===0&&j%2?1.99:3.98,end=Math.min(hallMax,x+step);
        floor((i*3+j+s)%4===0?'slabPale':'slab',(x+end)/2,z+s*(3.74+j*3.03),end-x-.024,2.994);
        x=end;
     }
   }
   floor('flange',(hallMin+hallMax)/2,z+s*2.319,hallMax-hallMin,.072);
   for(let i=0;i<5;i++){
     const x=362.45+i*6.79;
     floor('track',x,z+s*11.87,2.41,.174);
     for(let n=0;n<9;n++)add(new T.BoxGeometry(.091,.018,.137),'flange',matrix([x+(n-4)*.249,y-.009,z+s*11.87]));
   }
 }
 for(const s of [-1,1]){
  const side=z+s*14.37;
  box('stone',356.55,y+3.68,z+s*4.22,7.08,7.36,.71,.18);
  box('cast',359.86,y+10.84,z+s*9.39,1.25,21.76,10.57,.14);
  for(let i=0;i<6;i++){
   const x=363.21+i*6.61;
   box(i%2?'castPale':'cast',x,y+11.03,side,6.6,22.07,1.22,.19);
   // Three courses of shuttered wall above a maintenance recess.
   for(let level=0;level<3;level++){
    const yy=y+11.82+level*3.05;
    add(new T.BoxGeometry(6.41,3.015,.085),(i+level)%3===1?'castPale':'cast',matrix([x,yy,side-s*.629]));
    for(const n of [-1,1])bar('track',[x+n*2.55,yy,side-s*.677],[x+n*2.55,yy,side-s*.708],.078,.078,6);
   }
   box('dark',x,y+5.73,side-s*.71,4.76,9.95,.43,.18);
   box('rib',x,y+1.00,side-s*1.50,5.24,2.0,1.65,.18);
   const casing=side-s*2.36;
   box('track',x,y+.94,casing,4.72,1.43,.125,.065);
   for(const n of [-1,0,1]){
      const u=x+n*1.44;
      box('rib',u,y+.95,casing-s*.092,1.30,1.25,.126,.065);
      box('flange',u+.46,y+.94,casing-s*.176,.081,.21,.062,.015);
      for(let f=0;f<3;f++)add(new T.BoxGeometry(.73,.043,.059),'track',matrix([u-.13,y+1.29-f*.080,casing-s*.159]));
   }
   box('iron',x,y+8.97,side-s*1.48,5.76,1.18,1.48,.21);
   for(let j=0;j<5;j++){
    const u=x+(j-2)*.74;
    box('titanium',u,y+5.2,side-s*1.09,.64,4.72,.43,.16);
    box((j+i)%3?'graphite':'glass',u,y+5.42,side-s*1.35,.49,3.8,.12,.064);
    if(i%2===0)box('ice',u,y+6.84,side-s*1.42,.26,.081,.039,.018);
   }
   bar('rib',[x-3.20,y+9.76,side-s*1.91],[x+3.3,y+9.76,side-s*1.91],.24,.24,10);
   bar('bronze',[x-3.23,y+9.25,side-s*1.91],[x+3.34,y+9.25,side-s*1.91],.046);
   for(const j of [-1,1])box('iron',x+j*2.39,y+9.52,side-s*1.86,.24,1.0,1.11,.085);
  }
  for(const [i,x] of ORDRE_RIBS.entries()){
   const u=s*12.69;
   box('track',x,y+.79,z+u,1.62,1.57,2.14,.20);
   face('rib',x,[[s*11.75,1.05],[s*13.66,1.05],[s*13.62,5.92],[s*12.08,10.24],[s*9.28,15.0],[s*8.46,14.46],[s*11.08,8.94],[s*11.74,5.83]],1.45);
   // The flange follows the shape of the load-bearing rib.
   for(let k=0;k<4;k++){
    const h=2.18+k*.97;
    add(new T.BoxGeometry(.10,.245,1.48),'track',matrix([x-.738,y+h,z+s*12.64]));
    for(const n of [-1,1])bar('flange',[x-.80,y+h,z+s*12.64+n*.57],[x-.89,y+h,z+s*12.64+n*.57],.075,.075,6);
   }
   cat('flange',x-.77,[[s*12.34,1.33],[s*12.34,5.85],[s*11.57,8.75],[s*9.15,13.3]],.107);
   box(i%2?'ice':'ember',x-.89,y+4.49,z+s*12.13,.061,1.31,.172,.022);
   for(const n of [-1,1])bar('iron',[x+n*.37,y+.31,z+u-s*.49],[x+n*.37,y+.96,z+u-s*.49],.093,.091);
  }
 }
 const finish=detailOrdreFinish(T,{add,box,bar,low});
 box('cast',399.48,y+11.04,z,1.22,22.11,29.07,.15);
 // Matte acoustic backing behind the original face: no visible background
 // behind its optical texture, and no new surface drawn on the face.
 for(let i=0;i<11;i++){
   const zz=z+(i-5)*.81;
   box(i%2===0?'dark':'acoustic',398.76,y+8.43,zz,.29,15.45,.82,.057);
 }
 box('rib',396.66,y+.52,z,4.75,1.04,8.29,.25);
 face('track',396.95,[[-4.0,1.06],[-3.4,1.51],[-2.8,1.88],[2.8,1.88],[3.4,1.51],[4.0,1.06]],3.75);
 for(const s of [-1,1]){
   const zz=z+s*4.26;
   face('rib',397.63,[[s*4.16,1.06],[s*5.45,1.49],[s*5.32,7.98],[s*3.94,12.46],[s*3.38,12.15],[s*3.95,7.11]],1.39);
   cat('titanium',396.84,[[s*4.51,1.31],[s*4.51,7.77],[s*3.60,11.38],[s*3.32,12.34]],.173);
   cat('rose',396.64,[[s*4.45,2.42],[s*4.45,7.77],[s*3.60,10.94]],.057);
   box('dark',397.06,y+10.58,zz,.69,1.22,.79,.19);
   box('rose',396.69,y+10.58,zz,.055,.17,.48,.034);
   const p=[[398,y+13.54,z+s*3.42],[395.54,y+15.48,z+s*5.12],[390.23,y+18.74,z+s*8.76],[383.51,y+19.3,z+s*10.56]];
   for(let i=1;i<p.length;i++){
    for(let n=0;n<3;n++)bar(n===1?'bronze':'wire',p[i-1].map((v,k)=>v+(k===2?(n-1)*.23:0)),p[i].map((v,k)=>v+(k===2?(n-1)*.23:0)),.065);
   }
 }
 // The crown holds the lens, rather than a decoration floating behind it.
 face('track',397.5,[[-4.52,12.55],[-3.32,13.84],[-1.85,14.34],[1.85,14.34],[3.32,13.84],[4.52,12.55],[3.65,11.92],[2.44,12.77],[-2.44,12.77],[-3.65,11.92]],2.16);
 box('titanium',397.45,y+13.14,z,2.36,.62,3.74,.22);
 box('rose',396.20,y+13.16,z,.061,.123,1.50,.022);
 const journal=P.journal,jTilt=.55;
 box('track',journal.x+.04,y+.081,journal.z,1.00,.162,.93,.051);
 for(const side of [-1,1]){
   const zz=journal.z+side*.325;
   box('flange',journal.x+.1,y+.392,zz,.52,.587,.104,.035,[0,0,-.17]);
   for(const a of [-1,1])bar('satin',[journal.x+.08+a*.327,y+.16,zz],[journal.x+.08+a*.327,y+.179,zz],.043,.043,6);
 }
 box('rib',journal.x+.14,y+.437,journal.z,.58,.645,.59,.049,[0,0,-.13]);
 box('track',journal.x+.02,y+1.01,journal.z,.27,.58,.89,.050,[0,0,-jTilt]);
 // The input ledge is physically separate from the tilted archive display.
 box('rib',journal.x-.255,y+.825,journal.z,.49,.103,.778,.024,[0,0,.1]);
 for(let i=0;i<5;i++){
   const zz=journal.z+(i-2)*.116;
   box(i===2?'ember':'flange',journal.x-.305,y+.879,zz,.091,.028,.072,.010,[0,0,.10]);
 }
 box('graphite',journal.x+.285,y+.509,journal.z,.267,.33,.495,.046);
 for(const [i,dz] of [-.08,.08].entries()){
   const zz=journal.z+dz;
   const cable=[[journal.x+.42,y+.406,zz],[journal.x+.495,y+.364,zz],[journal.x+.518,y+.112,zz],[journal.x+.47,y+.042,zz]];
   for(let j=1;j<cable.length;j++)bar(i?'wire':'bronze',cable[j-1],cable[j],.021,.021,7);
 }
 box('flange',journal.x+.441,y+.019,journal.z,.274,.038,.39,.010);
 a=top;
 box('coal',356.48,y+7.29,z,7.47,.56,8.90,.17);
 for(let i=0;i<3;i++){
   const x=355.40+i*1.83;
   box('steel',x,y+6.84,z,.32,.54,7.52,.059);
   box('dark',x,y+6.50,z,.38,.24,2.15,.048);
   box(i===1?'white':'ice',x,y+6.36,z,.15,.035,1.82,.011);
 }
 box('cast',379.83,y+21.96,z,40.11,.92,29.06,.21);
 // Longitudinal service rails over the arched frames. Suspended from the
 // slab, they carry the overhead runs without crossing the face optics.
 for(const s of [-1,1]){
   const zz=z+s*7.52;
   box('rib',379.84,y+21.14,zz,39.16,.33,.52,.034);
   box('flange',379.84,y+20.94,zz,39.13,.09,.75,.020);
   for(const x of ORDRE_RIBS){
     box('track',x,y+21.46,zz,.52,.54,.79,.038);
     box('rib',x,y+19.81,zz-s*1.52,.46,2.56,.39,.042,[s*.62,0,0]);
   }
 }
 for(const x of ORDRE_RIBS){
   face('rib',x,[[-9.47,15.20],[-6.77,18.79],[-4.41,19.84],[4.41,19.84],[6.77,18.79],[9.47,15.20],[8.46,14.46],[6.07,17.65],[3.94,18.63],[-3.94,18.63],[-6.07,17.65],[-8.46,14.46]],1.45);
   for(const s of [-1,1]){
    box('track',x,y+17.92,z+s*5.17,1.66,.52,1.78,.17);
    box('castPale',x,y+17.64,z+s*5.17,1.15,.06,1.15,.022);
    for(const dz of [-.32,.32])box(s===-1?'white':'ice',x,y+17.599,z+s*5.17+dz,1.08,.031,.22,.014);
    bar('iron',[x,y+18.19,z+s*5.65],[x,y+18.8,z+s*5.95],.077);
    box('track',x,y+19.95,z+s*3.1,.42,.55,.44,.045);
   }
 }
 a=door;
 box('steel',354.43,3.59,z,.36,7.20,8.56,.14);
 box('coal',354.18,3.22,z,.23,5.5,6.9,.13);
 for(let i=0;i<9;i++)box('iron',354.03,.59+i*.68,z,.18,.13,6.72,.031);
 box('ember',353.90,4.15,z,.052,.107,1.89,.016);
 for(const [batch,parent] of [[base,room],[top,roof],[door,gate]]){
  batch.build(parent);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 }
 const sight=new T.PointLight(0xff6573,265,14.5,2);
 sight.position.set(395.82,y+7.2,z);room.add(sight);
 const ambient=new T.PointLight(0xc0cfe9,820,29,2);
 ambient.position.set(374.58,y+17.53,z-5.17);room.add(ambient);
 const thresholdLight=new T.PointLight(0xd0d8e6,63,8,2);
 thresholdLight.position.set(357.05,y+4.8,z);room.add(thresholdLight);
 let reliefReady=false;
 // Keep the small irregularities of the real scan but compress its full
 // range before using it as interior albedo. One neutral tile is shared by
 // the slabs; the walls use the level’s shared cast concrete.
 function slabAlbedo(){
   const src=surfaces.rubble.map?.image;
   const c=globalThis.document?.createElement('canvas'),ctx=c?.getContext('2d',{willReadFrequently:true});
   if(!src||!ctx)return null;
   c.width=c.height=256;
   let p;
   try{ctx.drawImage(src,0,0,256,256);p=ctx.getImageData(0,0,256,256);}
   catch{return null;}
   for(let i=0;i<p.data.length;i+=4){
     const n=p.data[i]*.26+p.data[i+1]*.60+p.data[i+2]*.14;
     const v=Math.round(185+n*.26);
     p.data[i]=p.data[i+1]=p.data[i+2]=v;
     p.data[i+3]=255;
   }
   ctx.putImageData(p,0,0);
   const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
   return t;
 }
 // The worn scans used outside would make the interior read as exposed
 // rock. Re-use their normal maps only, with much subtler indoor scales.
 function fitInteriorNormals(){
   if(reliefReady||!surfaces.thresholdConcrete.normalMap||!surfaces.plate.normalMap)return;
   const slabTile=slabAlbedo();
   for(const k of ['cast','castPale','slab','slabPale','rib','flange','track']){
     const wall=k.startsWith('cast'),slab=k.startsWith('slab');
     mats[k].normalMap=(wall?surfaces.thresholdConcrete:slab?surfaces.rubble:surfaces.plate).normalMap;
     if(wall){
       mats[k].map=surfaces.thresholdConcrete.map;
       mats[k].roughnessMap=surfaces.thresholdConcrete.roughnessMap;
       mats[k].color.multiplyScalar(1.47);
     }else if(slab)mats[k].map=slabTile;
     mats[k].normalScale.setScalar(wall?(low?.34:.46):slab?(low?.085:.13):(low?.075:.11));
     mats[k].needsUpdate=true;
   }
   reliefReady=true;
 }
 let portrait=null;
 function mountReadout(position,width,height,tilt,heading,readout){
   let screen=null,text=null;const motion=createPanelFeedback({isolates:heading.includes('RELAIS')});
   return {
    text:()=>text,
    update(state){
      const label=readout(state);
      if(!screen){
        const c=globalThis.document?.createElement('canvas'),ctx=c?.getContext('2d');
        if(!ctx)return;
        c.width=384;c.height=144;
        const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
        const m=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
        m.rotation.set(-tilt,-Math.PI/2,0,'YXZ');m.position.set(...position);room.add(m);
        screen={ctx,tex,m};
      }
      const phase=state.complete?'done':(heading.includes('RELAIS')?state.active:state.finished)?'working':'ready';
      screen.m.material.color.setScalar(motion.update(phase).brightness);
      if(label===text)return;
      text=label;
      const {ctx,tex}=screen;
      ctx.fillStyle='#0b1c28';ctx.fillRect(0,0,384,144);
      ctx.fillStyle='#80b6d2';ctx.font='600 22px monospace';ctx.fillText(heading,18,38);
      ctx.fillStyle='#37627b';ctx.fillRect(18,53,348,2);
      ctx.fillStyle=state.finished?'#b8f5d2':'#ede1b7';ctx.font='600 24px sans-serif';ctx.fillText(label,18,96);
      ctx.fillRect(20,114,54,4);tex.needsUpdate=true;
    }
   };
 }
 const relayReadout=mountReadout([rel.x-.432,y+1.075,rel.z],.656,.219,0,'RELAIS / ORDRE',ordreRelayReadout);
 const journalReadout=mountReadout([journal.x+.02-.138*Math.cos(jTilt),y+1.01+.138*Math.sin(jTilt),journal.z],.743,.435,jTilt,'REGISTRE / ORDRE',ordreJournalReadout);
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const activate=()=>{
  if(portrait)return;
  portrait=createOrdreProjection(T,{low,opticalUrl:new URL('./textures/m19-ordre-optical.webp',import.meta.url).href});
  portrait.root.position.set(projection.x,projection.y,projection.z);
  portrait.root.scale.set(...projection.scale);portrait.root.rotation.y=projection.yaw;room.add(portrait.root);
 };
 return {update(t,state,{near,cutaway=false}={}){
  room.visible=near;if(!near)return;
  fitInteriorNormals();activate();relayReadout.update(state);journalReadout.update(state);roof.visible=!cutaway;gate.position.y=y+state.gateLift;
  portrait.update(t,state.cue,{near,reduced:!!reduced?.matches});
  sight.intensity=state.cue?.speaking?326:265;
 },stats:()=>({canonicalFace:true,finish,interiorRelief:reliefReady,relayText:relayReadout.text(),journalText:journalReadout.text(),projection:portrait?.stats()??null,batches:base.meshes.length+top.meshes.length+door.meshes.length})};
}
