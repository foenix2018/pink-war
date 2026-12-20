import {FORUM_BRIDGE_DECKS,FORUM_BRIDGE_STAIR,forumBridgeRails,forumStairHeight} from './aegis-forum-bridge.js';
import {UPPER_GALLERY_DECKS,UPPER_GALLERY_FLIGHTS,UPPER_GALLERY_ROOMSHELL,UPPER_GALLERY_POSTS,UPPER_HOUSING_DOORS,UPPER_BAR,BAR_OFFSET,UPPER_ROOFS,UPPER_WORKSHOP_SEATS,upperGalleryRails,upperStairHeight} from './aegis-upper-gallery-layout.js?v=refuge-dortoir-lylu-1-raccords-3';

// Pack the smaller, metric sign faces into one sheet. Each crop uses its
// own physical aspect rather than stretching one 4:1 canvas to all plaques.
export function layoutUpperSignAtlas(labels, low=false){
 const density=low?170:230,gutter=4;
 const minWidth=Math.ceil(Math.max(...labels.map(s=>s.w*density),1)+gutter*2);
 let best=null;
 for(const width of (low?[320,384,448,512]:[448,512,576,640,768])){
  if(width<minWidth)continue;
  let x=gutter,y=gutter,row=0;
  const entries=labels.map(label=>{
   const w=Math.max(2,Math.round(label.w*density)),h=Math.max(2,Math.round(label.h*density));
   if(x+w+gutter>width){x=gutter;y+=row+gutter*2;row=0;}
   const entry={...label,X:x,Y:y,W:w,H:h};
   x+=w+gutter*2;row=Math.max(row,h);
   return entry;
  });
  const height=y+row+gutter;
  if(!best||width*height<best.width*best.height)best={width,height,gutter,entries};
 }
 return best;
}

// Two reusable metal meshes (folded section and tubular rail) are instanced
// per wing/material. Finishes reuse the refuge's loaded maps at both LODs.
export function makeUpperGallery(T,materials,{low=false}={}){
 const root=new T.Group();root.name='AEGIS / niveaux supérieurs habités';
 const aluminum=materials.get('Métal brossé').clone();
 aluminum.color.setHex(0x8999a5);aluminum.roughness=.34;aluminum.metalness=.76;
 const steel=materials.get('Acier patiné').clone();
 steel.color.setHex(0x565e68);steel.roughness=.43;steel.metalness=.66;
 const deck=materials.get('Sol graphite').clone();
 deck.color.setHex(0x8e9ba8);deck.roughness=.68;deck.metalness=.45;
 // This tiny embossed plate stays readable on compact boot, where the large
 // refuge maps can be deferred. One shared texture, no new request or draw.
 const edge=128,bytes=new Uint8Array(edge*edge*4);
 for(let y=0;y<edge;y++)for(let x=0;x<edge;x++){
  const row=Math.floor(y/16),cx=((x+8*(row%2))%16)-8,cy=y%16-8;
  const grain=(((19*x)^(43*y)^Math.imul(x*y,73))&31)-15;
  const tread=Math.abs(cx*.71+cy*.71)<4.4&&Math.abs(cx*.71-cy*.71)<2.05;
  const rim=tread?(cy<-.5?31:11):0;
  const c=Math.max(0,Math.min(255,131+grain*.51+Math.sin(y*.95)*8+rim+((x===1||y===1)?-19:0)));
  const p=(y*edge+x)*4;bytes[p]=c;bytes[p+1]=c+3;bytes[p+2]=c+6;bytes[p+3]=255;
 }
 const plating=new T.DataTexture(bytes,edge,edge);
 plating.colorSpace=T.SRGBColorSpace;plating.magFilter=T.LinearFilter;
 plating.minFilter=T.LinearMipmapLinearFilter;plating.generateMipmaps=true;plating.anisotropy=low?2:4;plating.needsUpdate=true;
 deck.map=plating;deck.roughnessMap=null;deck.normalMap=null;deck.roughness=.60;
 const glow=new T.MeshBasicMaterial({color:0xcad4c4});
 const glass=new T.MeshStandardMaterial({name:'AEGIS / verre feuilleté',color:0x708c9f,opacity:.22,transparent:true,roughness:.22,depthWrite:false,metalness:.18});
 const wall=materials.get('Béton sombre').clone();
 wall.color.setHex(0x807b78);wall.roughness=.83;
 // A separate mineral fallback has no embossed metal pattern, even on iPhone.
 const grit=new Uint8Array(edge*edge*4);
 for(let y=0;y<edge;y++)for(let x=0;x<edge;x++){
  const n=(((x*151)^(y*307)^Math.imul(x*y,101))&31)-15;
  const g=171+n*.75+Math.sin(y*.19+Math.sin(x*.113)*1.8)*6+Math.sin(x*.061-y*.019)*4;
  grit.set([g,g,g,255],(y*edge+x)*4);
 }
 const mineral=new T.DataTexture(grit,edge,edge);
 mineral.colorSpace=T.SRGBColorSpace;mineral.magFilter=T.LinearFilter;
 mineral.minFilter=T.LinearMipmapLinearFilter;mineral.generateMipmaps=true;mineral.needsUpdate=true;
 wall.map ||= mineral;
 // Refuge finishes, not flat paint: use one fine-grained map shared by the timber,
 // textured door skins and padded fabric. It is generated once, not streamed.
 const fibres=new Uint8Array(edge*edge*4);
 for(let y=0;y<edge;y++)for(let x=0;x<edge;x++){
  const n=((Math.imul(x+41,y+89)^(x*79+y*47))&31)-15;
  const g=149+Math.sin(y*.62+Math.sin(x*.087)*.7)*12+Math.sin(y*.231+x*.042)*13+n*.6;
  fibres.set([g,g,g,255],(y*edge+x)*4);
 }
 const grain=new T.DataTexture(fibres,edge,edge);grain.colorSpace=T.SRGBColorSpace;
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true;
 const wood=new T.MeshStandardMaterial({color:0xab7147,map:grain,roughness:.77});
 const fabric=new T.MeshStandardMaterial({color:0x456983,map:grain,roughness:.93});
 const doors=steel.clone();doors.color.setHex(0x485c68);doors.map=grain;
 const gold=new T.MeshBasicMaterial({color:0xffcd85});
 const amber=new T.MeshStandardMaterial({color:0x503b22,map:grain,roughness:.42,metalness:.15});
 const signs=[];let signAtlas=null;
 const box=new T.BoxGeometry(1,1,1),tube=new T.CylinderGeometry(1,1,1,low?6:9,1,true),roundTop=new T.CylinderGeometry(1,1,1,low?10:16,1);
 // The plate undersides are completely backed by the slab in the two
 // horizontal decks. Omit only their hidden downward-facing triangles.
 const backed=box.clone();
 const faces=Array.from(backed.index.array);faces.splice(18,6);
 backed.setIndex(faces);backed.clearGroups();
 let hiddenFaces=0;
 const tile=(wing,x,y,z,w,h,d)=>{hiddenFaces+=2;piece(wing,'deck',backed,deck,x,y,z,w,h,d);};
 const bins=new Map(),tmp=new T.Object3D(),A=new T.Vector3(),B=new T.Vector3(),axis=new T.Vector3(0,1,0),D=new T.Vector3();
 let pieces=0;
 function piece(wing,key,geom,mat,x,y,z,w,h,d,q=null){
  const tag=wing+'/'+geom.id+'/'+mat.id;if(!bins.has(tag))bins.set(tag,{wing,key,geom,mat,m:[]});
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);if(q)tmp.quaternion.copy(q);else tmp.rotation.set(0,0,0);
  tmp.updateMatrix();bins.get(tag).m.push(tmp.matrix.clone());pieces++;
 }
 const block=(wing,key,mat,x,y,z,w,h,d)=>piece(wing,key,box,mat,x,y,z,w,h,d);
 function rod(wing,key,mat,a,b,r,geometry=tube){
  A.set(...a);B.set(...b);D.subVectors(B,A);const length=D.length();if(length<.002)return;
  tmp.quaternion.setFromUnitVectors(axis,D.divideScalar(length));A.lerp(B,.5);
  piece(wing,key,geometry,mat,A.x,A.y,A.z,geometry===box?r*2:r,length,geometry===box?r*2:r,tmp.quaternion);
 }
 const wings=y=>y===2.475||y===4.95?'home':'archives';
 for(const d of UPPER_GALLERY_DECKS){
  const wing=wings(d.y),w=d.x2-d.x1,l=d.z2-d.z1,x=(d.x1+d.x2)/2,z=(d.z1+d.z2)/2,y=d.y;
  // Tiled floor finish remains the same scale along short and long catwalks.
  const n=Math.max(1,Math.ceil(w/2.6)),k=Math.max(1,Math.ceil(l/2.25));
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){
   const X=d.x1+(i+.5)*w/n,Z=d.z1+(j+.5)*l/k;
   tile(wing,X,y-.033,Z,w/n-.010,.066,l/k-.010);
  }
  block(wing,'beam',steel,x,y-.141,z,w,.16,l);
  // Expansion ribs beneath the plate read as a structure, not a floating slab.
  for(let i=0;i<n;i++)block(wing,'beam',steel,d.x1+(i+.5)*w/n,y-.265,z,.12,.19,l-.06);
 }
 function railing(wing,a,b){
  const span=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.ceil(span/(low?1.42:1.12)));
  const p=(t,h)=>a.map((v,k)=>v+(b[k]-v)*t+(k===1?h:0));
  for(let i=0;i<=n;i++){
   const pos=p(i/n,.05);
   block(wing,'beam',steel,pos[0],pos[1],pos[2],.15,.095,.15);
   rod(wing,'rail',steel,p(i/n,.06),p(i/n,1.10),.032,box);
  }
  rod(wing,'hand',aluminum,p(0,1.10),p(1,1.10),.041);
  rod(wing,'rail',steel,p(0,.63),p(1,.63),.022,box);
  rod(wing,'rail',steel,p(0,.28),p(1,.28),.018,box);
 }
 // Plates bridge the visible joints between touching catwalk decks. The
 // established walking surface stays level on each side of the junction.
 function seamPlates(decks,wingOf){
  for(let i=0;i<decks.length;i++)for(let j=i+1;j<decks.length;j++){
   const a=decks[i],b=decks[j];
   if(a.y!==b.y)continue;
   const overlapX=[Math.max(a.x1,b.x1),Math.min(a.x2,b.x2)],overlapZ=[Math.max(a.z1,b.z1),Math.min(a.z2,b.z2)];
   const across=(Math.abs(a.z2-b.z1)<.001?a.z2:Math.abs(b.z2-a.z1)<.001?b.z2:null);
   const along=(Math.abs(a.x2-b.x1)<.001?a.x2:Math.abs(b.x2-a.x1)<.001?b.x2:null);
   const w=wingOf(a.y),y=a.y;
   if(across!==null&&overlapX[1]-overlapX[0]>.2)
    block(w,'nose',aluminum,(overlapX[0]+overlapX[1])/2,y-.006,across,overlapX[1]-overlapX[0]-.10,.012,.097);
   if(along!==null&&overlapZ[1]-overlapZ[0]>.2)
    block(w,'nose',aluminum,along,y-.006,(overlapZ[0]+overlapZ[1])/2,.097,.012,overlapZ[1]-overlapZ[0]-.10);
  }
 }
 seamPlates(UPPER_GALLERY_DECKS,wings);
 // rail and beam use the same cube; handrail alone uses the shared tube.
 for(const r of upperGalleryRails())railing(wings(r.y),[r.a[0],r.y,r.a[1]],[r.b[0],r.y,r.b[1]]);
 for(const f of UPPER_GALLERY_FLIGHTS){
  const run=(f.x1-f.x0)/f.steps,w=f.width,sgn=Math.sign(run),rise=(f.high-f.low)/f.steps;
  for(let i=0;i<f.steps;i++){
   const x=f.x0+(i+.5)*run,y=upperStairHeight(f,x);
   block(f.wing,'deck',deck,x,y-.054,f.z,Math.abs(run)+.006,.108,w);
   block(f.wing,'nose',aluminum,x-run*.485,y-.028,f.z,.038,.053,w-.105);
   if(i%5===0){
    block(f.wing,'lamp',glow,x-run*.483,y-.055,f.z-w*.35,.011,.033,.24);
    block(f.wing,'lamp',glow,x-run*.483,y-.055,f.z+w*.35,.011,.033,.24);
   }
  }
  // The head of the final riser is seated on the landing beam. Keep the
  // anchoring rail on both sides and leave the middle entirely open.
  block(f.wing,'beam',steel,f.x1,f.high-.192,f.z,.22,.21,w);
  block(f.wing,'nose',aluminum,f.x1,f.high-.006,f.z,.12,.012,w-.105);
  for(const z of [f.z-w/2,f.z+w/2]){
   rod(f.wing,'beam',steel,[f.x0,f.low-.16+rise*.2,z],[f.x1,f.high-.168,z],.086,box);
   railing(f.wing,[f.x0,f.low,z],[f.x1,f.high,z]);
  }
 }
 // The same fabricator also makes the walkable top of the forum, its short
 // span over the joint, and the landing over the existing lounge.
 const forum='forum';
 for(const d of FORUM_BRIDGE_DECKS){
  const w=d.x2-d.x1,l=d.z2-d.z1,cx=(d.x1+d.x2)*.5,cz=(d.z1+d.z2)*.5;
  const nx=Math.ceil(w/2.5),nz=Math.ceil(l/2.15);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)tile(forum,d.x1+(i+.5)*w/nx,-.041,d.z1+(j+.5)*l/nz,w/nx-.013,.082,l/nz-.013);
  block(forum,'beam',steel,cx,-.30,cz,w,.45,l);
  // Girder flanges tie back into the old ceiling/wall rather than hanging
  // under the lamps. The joint retains its own pair of shorter girder rims.
  for(const z of [d.z1+.09,d.z2-.09])block(forum,'nose',aluminum,cx,-.253,z,w,.16,.13);
 }
 seamPlates(FORUM_BRIDGE_DECKS,()=>forum);
 // Bridge the 25 mm visual difference from the legacy boulevard to the
 // zero-height roof. A tapered strip covers the entire exposed joint.
 const roof=FORUM_BRIDGE_DECKS[0],x=(roof.x1+roof.x2)/2,w=roof.x2-roof.x1;
 const thresholdLength=.44,thresholdRise=.025,thresholdAngle=-Math.atan2(thresholdRise,thresholdLength);
 piece(forum,'nose',box,aluminum,x,-.021,roof.z1,w,.017,Math.hypot(thresholdLength,thresholdRise),new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),thresholdAngle));
 for(const r of forumBridgeRails())railing(forum,[r.a[0],0,r.a[1]],[r.b[0],0,r.b[1]]);
 const s=FORUM_BRIDGE_STAIR,run=(s.zTop-s.zBottom)/s.steps,rise=(s.high-s.low)/s.steps;
 for(let i=0;i<s.steps;i++){
  const z=s.zBottom+(i+.5)*run,y=forumStairHeight(z);
  block(forum,'deck',deck,s.x,y-.052,z,s.width,.104,run+.006);
  block(forum,'nose',aluminum,s.x,y-.026,z-run*.485,s.width-.10,.051,.041);
 }
 block(forum,'beam',steel,s.x,s.high-.192,s.zTop,s.width,.21,.23);
 block(forum,'nose',aluminum,s.x,s.high-.006,s.zTop,s.width-.105,.012,.12);
 for(const x of [s.x-s.width/2,s.x+s.width/2]){
  rod(forum,'beam',steel,[x,s.low-.15,s.zBottom],[x,s.high-.17,s.zTop],.087,box);
  railing(forum,[x,s.low,s.zBottom],[x,s.high,s.zTop]);
 }
 // The new joint is exposed: cap each fixing and carry the handrails across it.
 for(const x of [-21.82,-16.18])for(const z of [27.13,28.36])block(forum,'beam',steel,x,-.36,z,.25,.23,.27);
 function sign(wing,label,x,y,z,w,h,back=false){
  signs.push({wing,label,x,y,z,w,h,back});
 }
 function makeSigns(groups){
  if(typeof document==='undefined'||!signs.length)return null;
  const {width,height,gutter,entries}=layoutUpperSignAtlas(signs,low);
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');if(!ctx)return null;
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=low?2:4;texture.minFilter=T.LinearMipmapLinearFilter;
  const material=new T.MeshBasicMaterial({map:texture,color:0xdfdbce,toneMapped:false,name:'Plaques émaillées du refuge'});
  const byWing=new Map();
  for(const s of entries){
   const {X,Y,W,H}=s;
   const numbered=/^\d{2}$/.test(s.label),g=ctx.createLinearGradient(0,Y,0,Y+H);
   g.addColorStop(0,'#2c343a');g.addColorStop(1,'#151c21');
   ctx.fillStyle=g;ctx.fillRect(X-gutter,Y-gutter,W+2*gutter,H+2*gutter);
   const frame=Math.max(1.15,H*.031);
   ctx.strokeStyle='#8c795f';ctx.lineWidth=frame;
   ctx.strokeRect(X+frame*1.9,Y+frame*1.8,W-frame*3.8,H-frame*3.6);
   ctx.fillStyle='#aa9578';
   if(!numbered)for(const u of [.035,.965]){
    ctx.beginPath();ctx.arc(X+W*u,Y+H*.5,Math.min(W,H)*.047,0,Math.PI*2);ctx.fill();
   }
   ctx.fillStyle='#f0e2c9';ctx.textAlign='center';ctx.textBaseline='alphabetic';
   const weight=numbered?600:650,fit=size=>{ctx.font=weight+' '+size+'px Arial, sans-serif';return ctx.measureText(s.label);};
   let size=H*(numbered?.53:.54),metrics=fit(size);
   const xScale=W/s.w,yScale=H/s.h;
   // Work in physical metres: after projection the text aspect is preserved
   // even where pixel dimensions were rounded differently on the two axes.
   const compensation=xScale/yScale,maxWidth=W*(numbered?.69:.79);
   if(metrics.width*compensation>maxWidth){size*=maxWidth/(metrics.width*compensation);metrics=fit(size);}
   const rise=metrics.actualBoundingBoxAscent||size*.70,fall=metrics.actualBoundingBoxDescent||0;
   ctx.save();ctx.translate(X+W*.5,Y+H*.5+(rise-fall)*.5);ctx.scale(compensation,1);ctx.fillText(s.label,0,0);ctx.restore();
   if(!byWing.has(s.wing))byWing.set(s.wing,{p:[],uv:[],ix:[]});
   const batch=byWing.get(s.wing),base=batch.p.length/3,dir=s.back?-1:1;
   batch.p.push(s.x-dir*s.w*.5,s.y-s.h*.5,s.z,s.x+dir*s.w*.5,s.y-s.h*.5,s.z,
    s.x+dir*s.w*.5,s.y+s.h*.5,s.z,s.x-dir*s.w*.5,s.y+s.h*.5,s.z);
   batch.uv.push(X/width,1-(Y+H)/height,(X+W)/width,1-(Y+H)/height,
    (X+W)/width,1-Y/height,X/width,1-Y/height);
   batch.ix.push(base,base+1,base+2,base,base+2,base+3);
  }
  for(const [wing,b] of byWing){
   const mesh=new T.Mesh(new T.BufferGeometry(),material);
   mesh.name='Signalétique métrique / '+wing;
   mesh.geometry.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
   mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
   mesh.geometry.setIndex(b.ix);mesh.geometry.computeBoundingSphere();mesh.matrixAutoUpdate=false;
   groups[wing].add(mesh);
  }
  return {texture,material,texels:width*height,draws:byWing.size,count:entries.length};
 }
 // The added storeys are usable spaces rather than roof slabs alone.
 for(const r of UPPER_GALLERY_ROOMSHELL){
  const {wing,x,z,y,w,d,h,type}=r;
  const span=Math.max(w,d),across=w>d,station=(u,yy)=>[x+(across?u:0),yy,z+(across?0:u)];
  const side=(key,m,h0,height,left,right,thickness=.18)=>{
   const [X,Y,Z]=station((left+right)*.5,h0);
   block(wing,key,m,X,Y,Z,across?right-left:thickness,height,across?thickness:right-left);
  };
  if(type==='wall'){
   side('wall',wall,y+h*.54,h*.91,-span*.5,span*.5);
   side('beam',steel,y+.13,.26,-span*.5,span*.5,.23);
   for(let j=1;j<6;j++)side('beam',steel,y+h*.53,h*.89,-span*.5+j*span/6-.018,-span*.5+j*span/6+.018,.25);
  }else if(type==='archive-rack'){
   for(const X of [x-w*.49,x-w*.168,x+w*.168,x+w*.49]){
    block(wing,'beam',steel,X,y+h*.5,z,.072,h,d-.025);
    block(wing,'nose',aluminum,X,y+h*.48,z-d*.5,.034,h*.912,.022);
   }
   for(const q of [.13,.59,1.04,1.52,1.89]){
    block(wing,'beam',steel,x,y+q,z,w,.071,d);
    block(wing,'nose',aluminum,x,y+q,z-d*.506,w,.037,.036);
   }
   for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    if((i+j*3)%7===0)continue;
    const X=x-w*.425+i*w*.117,H=.21+((i*3+j)%5)*.032;
    const Y=y+[.173,.632,1.082,1.562][j],Z=z+.039+((i+j)%3)*.035;
    const c=j===1?fabric:(i+j)%4===0?wood:doors;
    block(wing,'boite',c,X,Y+H*.5,Z,.28,H,.40);
    block(wing,'beam',steel,X,Y+H-.023,Z,.291,.042,.417);
    block(wing,'lamp',glow,X,Y+H*.58,Z-.207,.112,.021,.014);
    if(!low||i%2===0)block(wing,'nose',aluminum,X,Y+H*.268,Z-.209,.065,.028,.021);
   }
   for(const X of [x-w*.42,x+w*.42])block(wing,'beam',steel,X,y+.075,z,.18,.13,.56);
  }else if(type==='column'){
   block(wing,'beam',steel,x,y+h*.5,z,w,h,d);
  }else if(type==='housing'){
   // Solid backing is intentional: no fake open doorway and no access into flats.
   side('wall',wall,y+1.23,2.46,-5.325,5.325,.19);
   side('beam',steel,y+.13,.26,-5.325,5.325,.24);
   for(const X of [-8.0,-4.66,-1.03,2.41]){
    block(wing,'beam',steel,X,y+1.30,z+.09,.21,2.30,.30);
    block(wing,'nose',aluminum,X,y+1.30,z+.246,.055,2.30,.018);
   }
   for(const [i,X] of UPPER_HOUSING_DOORS.entries()){
    block(wing,'beam',steel,X,y+1.16,z+.135,1.52,2.21,.20);
    block(wing,'door',doors,X,y+1.11,z+.253,1.22,1.97,.055);
    block(wing,'beam',steel,X,y+1.11,z+.289,.018,1.94,.014);
    block(wing,'nose',aluminum,X+.43,y+1.01,z+.306,.046,.30,.043);
    block(wing,'lamp',glow,X+.83,y+1.43,z+.232,.072,.15,.036);
    block(wing,'beam',steel,X,y+2.235,z+.28,2.38,.16,.63);
    block(wing,'nose',aluminum,X,y+2.17,z+.579,2.38,.041,.046);
    for(const dir of [-1,1]){
     rod(wing,'beam',steel,[X+dir*.99,y+2.02,z+.17],[X+dir*.99,y+2.185,z+.545],.042,box);
    }
    block(wing,'lamp',glow,X,y+2.146,z+.39,.26,.026,.067);
    sign(wing,'0'+(i+1),X,y+1.93,z+.292,.193,.139);
   }
   block(wing,'beam',steel,x,y+2.48,z+.288,1.43,.245,.102);
   sign(wing,'Logements',x,y+2.48,z+.341,1.37,.221);
  }else if(type==='window'){
   const n=Math.ceil(span/1.53);
   side('wall',wall,y+.29,.57,-span*.5,span*.5,.175);
   side('beam',steel,y+h-.09,.18,-span*.5,span*.5,.22);
   side('beam',steel,y+.64,.13,-span*.5,span*.5,.24);
   for(let j=0;j<=n;j++){
    const u=(j/n-.5)*span;
    side('beam',steel,y+(.62+h-.14)*.5,h-.76,u-.049,u+.049,.21);
    if(j<n)side('glass',glass,y+(.68+h-.16)*.5,h-.84,u+.05,u+span/n-.05,.022);
   }
  }else{
   const n=Math.max(2,Math.round(span/.74)),pitch=span/n;
   block(wing,'beam',steel,x,y+h*.5,z,w,h,d);
   for(let j=0;j<n;j++){
    const [X,Y,Z]=station(((j+.5)/n-.5)*span,y+h*.51);
    const dir=across?-1:1;
    const px=X+(across?0:dir*(w+.022)/2),pz=Z+(across?dir*(d+.022)/2:0);
    block(wing,'nose',aluminum,px,Y,pz,across?pitch-.065:.035,h*.8,across?.035:pitch-.065);
    block(wing,'lamp',glow,px+(across?0:.021),y+h*.73,pz-(across?.021:0),across?.11:.021,.027,across?.021:.11);
   }
  }
 }
 // The repeated facade section carries the same rhythm around each wing:
 // textured sill, patinated channel and brushed drip edge. The dimensions
 // follow existing outer faces, not a second wall across the circulation.
 for(const [wing,x,z,y,w] of [
  ['home',-2.80,7.36,7.32,10.72],
  ['archives',21.30,24.61,6.42,8.70],
  ['archives',22.46,24.60,6.76,8.08],
  ['forum',-20.45,26.86,-.18,7.85]
 ]){
  block(wing,'beam',steel,x,y,z,w,.16,.17);
  block(wing,'nose',aluminum,x,y-.061,z+.098,w,.028,.052);
  for(const u of [-.42,-.22,0,.22,.42])block(wing,'beam',steel,x+u*w,y-.177,z,.084,.23,.184);
 }
 // The apartment's new enclosed storey has its own steel roof and support against the old building.
 for(const r of UPPER_ROOFS){
  const k=r.wing;
  block(k,'beam',steel,r.x,r.y,r.z,r.w,r.h,r.d);
  for(const z of [r.z-r.d/2,r.z+r.d/2]){
   block(k,'beam',steel,r.x,r.y-.05,z,r.w,.24,.13);
   block(k,'nose',aluminum,r.x,r.y-.142,z,r.w,.038,.16);
  }
  for(const x of [r.x-r.w/2+.116,r.x+r.w/2-.116]){
   block(k,'beam',steel,x,r.y-.018,r.z,.22,.20,r.d);
   block(k,'nose',aluminum,x,r.y-.127,r.z,.115,.032,r.d);
  }
  const n=Math.ceil(r.w/1.76);
  for(let i=0;i<n;i++){
   const x=r.x-r.w/2+(i+.5)*r.w/n;
   block(k,'beam',steel,x,r.y-.175,r.z,.118,.170,r.d-.14);
   block(k,'nose',aluminum,x,r.y+.103,r.z,.082,.054,r.d-.20);
  }
 }
 // Raised middle roof and practical stair-head bracing are seated in the
 // original steelwork; the wide landing and rails stay unobstructed.
 for(const x of [-6.38,-3.04,.39]){
  block('home','wall',wall,x,7.607,4.36,2.66,.22,2.78);
  block('home','beam',steel,x,7.743,4.36,2.82,.11,2.94);
  block('home','nose',aluminum,x,7.704,5.86,2.82,.065,.09);
 }
 for(const z of [13.03,16.17])rod('home','beam',steel,[15.91,.54,z],[15.11,2.23,z],.081,box);
 for(const x of [16.56,18.27])rod('archives','beam',steel,[x,1.28,15.10],[x,3.98,15.77],.09,box);
 // Read the two Archives levels as stacked rooms, not two balustrades.
 for(const x of [19.25,22.58,25.49]){
  block('archives','beam',steel,x,5.50,24.45,.19,2.62,.24);
  block('archives','beam',steel,x,8.17,24.45,.19,2.48,.24);
  block('archives','nose',aluminum,x,8.17,24.581,.046,2.35,.025);
 }
 block('archives','beam',steel,23.05,9.20,21.98,3.26,.24,.28);
 block('archives','nose',aluminum,23.05,9.11,21.80,3.25,.04,.055);
 block('archives','beam',steel,23.05,2.74,24.51,.36,2.41,.37);
 sign('archives','Dépôt',23.05,9.19,21.826,.83,.192,true);
 // The roof is fixed to the bar's back and jambs, leaving an open entrance.
 block('forum','beam',steel,-14.12,2.50,20.13,9.18,.21,.23);
 block('forum','beam',steel,-16.39,2.70,19.82,1.83,.345,.10);
 // Terrace weather protection. Use the existing pavilion batches and
 // anchor every fitting to the real roof, mullions or facade perimeter.
 {
  const k='forum',front=20.13,edge=19.93;
  const B=(mat,key,x,y,z,w,h,d)=>block(k,key,mat,x,y,z,w,h,d);
  // Counterflashing and drip rail; caps meet the glass frames at both ends.
  for(const z of [edge,24.99]){
   B(steel,'beam',-14.12,2.706,z,9.40,.147,.122);
   B(aluminum,'nose',-14.12,2.622,z,9.43,.045,.147);
   B(steel,'nose',-14.12,2.754,z+.014,9.28,.031,.081);
  }
  for(const x of [-18.77,-9.47]){
   B(steel,'beam',x,2.674,22.46,.136,.128,5.13);
   B(aluminum,'nose',x,2.617,22.46,.151,.039,5.09);
  }
  // Two downpipes sit at the rear corners, away from the access and glazing.
  for(const x of [-18.55,-9.66]){
   rod(k,'beam',steel,[x,2.59,24.86],[x,2.39,24.98],.049,box);
   rod(k,'beam',steel,[x,2.39,24.98],[x,.25,24.98],.049,box);
   rod(k,'beam',steel,[x,.25,24.98],[x,.10,25.065],.049,box);
   for(const y of [.42,1.36,2.28])B(aluminum,'nose',x,y,24.960,.119,.047,.128);
   B(steel,'beam',x,.031,25.045,.18,.045,.13);
  }
  // Oak over a steel base reads as a kick plate, not an opaque window.
  B(steel,'beam',-12.40,.168,front-.139,5.72,.274,.057);
  for(let i=0;i<6;i++)B(wood,'nose',-14.784+i*.953,.184,front-.176,.916,.196,.035);
  B(aluminum,'nose',-12.40,.305,front-.197,5.76,.037,.053);
  for(const x of [-15.23,-9.57])B(steel,'beam',x,.207,front-.166,.114,.351,.098);
  // A small hood rests above the existing sign. The amber practical uses
  // the existing bar material and does not add a dynamic light to mobile.
  B(steel,'beam',-16.39,2.405,19.756,4.03,.099,.614);
  B(aluminum,'nose',-16.39,2.383,19.429,4.09,.042,.083);
  B(gold,'warm',-16.39,2.349,19.712,2.53,.022,.071);
  for(const x of [-17.96,-14.87])rod(k,'beam',steel,[x,2.33,19.965],[x,2.40,19.496],.031,box);
  // Threshold follows the real aperture x=-18.38..-15.273, without floor
  // arrows or a lip that can obstruct the passage.
  B(steel,'nose',-16.82,.017,20.11,2.86,.028,.381);
  for(const z of [19.977,20.040,20.104,20.168,20.231])
   B(aluminum,'nose',-16.82,.033,z,2.79,.009,.017);
 }
 sign('forum','Le Ralliement',-16.39,2.70,19.767,1.76,.309,true);
 for(const x of [19.95,21.98,24.25]){
  block('archives','beam',steel,x,5.92,24.38,.54,.48,.29);
  for(const z of [24.19,24.31,24.42])block('archives','nose',aluminum,x,5.65,z,.63,.079,.047);
 }
 block('archives','nose',aluminum,22.81,5.065,24.05,4.70,.052,.65);
 block('archives','beam',steel,22.81,6.17,24.36,5.04,.17,.41);
 block('archives','lamp',glow,22.81,6.068,24.30,4.03,.024,.044);
 for(const x of [19.89,24.45])block('archives','beam',steel,x,6.075,21.95,.36,.25,.16);

 for(const x of [-7.72,1.92])for(const z of [3.03,7.94]){
  block('home','beam',steel,x,4.34,z,.22,1.10,.22);
  block('home','beam',steel,x,3.8,z,.36,.15,.36);
 }
 // Atelier des Archives: inspection and manual repair make use of the
 // existing counter and pass-through, with occupied, built-in stations.
 {
  const k='archives',y=4.15;
  const b=(m,key,x,h,z,w,t,d)=>block(k,key,m,x,y+h,z,w,t,d);
  const c=(m,key,x,h,z,r,t)=>piece(k,key,tube,m,x,y+h,z,r,t,r);
  const work=[21.55,23.36];
  for(const [j,x] of work.entries()){
   b(doors,'mat',x,.951,23.98,1.06,.022,.49);
   b(aluminum,'nose',x-.28,.977,23.91,.54,.037,.31);
   b(steel,'beam',x+.37,1.00,24.075,.26,.12,.19);
   for(const side of [-1,1])b(aluminum,'nose',x+.37+side*.086,1.116,24.075,.037,.193,.18);
   rod(k,'beam',steel,[x+.22,y+1.073,24.075],[x+.51,y+1.073,24.075],.022);
   c(aluminum,'verin',x+.42,1.116,23.94,.027,.275);
   for(let n=0;n<3;n++){
    const Z=23.79+n*.12;
    rod(k,'hand',aluminum,[x-.31,y+.995,Z],[x-.03,y+.995,Z],.015);
    rod(k,'beam',steel,[x-.34,y+.998,Z],[x-.21,y+.998,Z],.029);
   }
   const A=[x-.39,y+1.14,24.29],B=[x-.35,y+1.64,24.19],C=[x-.21,y+1.56,23.93];
   b(steel,'beam',x-.39,.997,24.29,.19,.093,.13);
   rod(k,'beam',steel,A,B,.031,box);rod(k,'beam',steel,B,C,.028,box);
   c(steel,'coil',x-.21,1.56,23.92,.109,.060);
   c(glow,'atelier-lens',x-.21,1.524,23.92,.074,.026);
   for(let n=0;n<3;n++){
    b(j===0?wood:doors,'folio',x-.09+n*.13,.986+n*.011,24.24+n*.02,.158,.037,.192);
   }
  }
  for(const [x,z] of UPPER_WORKSHOP_SEATS){
   piece(k,'seat',roundTop,fabric,x,y+.52,z,.194,.083,.194);
   c(aluminum,'table-leg',x,.247,z,.043,.461);
   piece(k,'round-foot',roundTop,steel,x,y+.035,z,.17,.061,.17);
  }
  b(steel,'beam',22.48,1.53,24.46,3.98,.60,.077);
  for(let n=0;n<(low?12:18);n++){
   const X=20.66+n*(low?.315:.204),H=n%2?.28:.34;
   b(aluminum,'nose',X,1.55,24.398,.028,H,.044);
   b(doors,'grip',X,1.43,24.377,.054,.107,.079);
  }
  b(steel,'beam',24.25,4.036,23.66,2.38,.092,.225);
  b(glow,'atelier-lens',24.25,3.979,23.66,2.28,.026,.13);
 }
 // Domestic corridor: short projecting lintels and brushed sockets serve
 // each private entry. All details remain against the same wall collider.
 for(const x of UPPER_HOUSING_DOORS){
  block('home','beam',steel,x+.85,6.12,7.351,.195,.44,.119);
  block('home','nose',aluminum,x+.85,6.17,7.417,.115,.225,.028);
  block('home','lamp',glow,x+.85,6.227,7.438,.067,.017,.013);
  for(let j=0;j<4;j++)block('home','beam',steel,x+.85,6.04+j*.037,7.431,.082,.013,.022);
  block('home','beam',steel,x,4.961,7.56,1.38,.020,.41);
  block('home','nose',aluminum,x,4.978,7.76,1.40,.028,.032);
 }
 // Le Ralliement: offset the counter to the back so the stair and entrance
 // stay clear. Details share the same per-material batches in compact mode.
 {
  const b=UPPER_BAR,y=b.y,k='forum',X=x=>x+BAR_OFFSET.x,Z=z=>z+BAR_OFFSET.z;
  const put=(mat,key,x,h,z,w,t,d)=>block(k,key,mat,X(x),y+h,Z(z),w,t,d);
  const disc=(mat,key,x,h,z,r,t)=>piece(k,key,tube,mat,X(x),y+h,Z(z),r,t,r);
  const lay=b.counter;
  put(steel,'beam',lay.x,.50,lay.z,lay.w-.08,.93,.58);
  put(wood,'wood',lay.x,1.06,lay.z,lay.w,.14,lay.d);
  put(aluminum,'nose',lay.x,1.05,lay.z-.376,lay.w,.052,.04);
  put(gold,'warm',lay.x,.936,lay.z-.306,lay.w-.16,.024,.021);
  for(let i=0;i<18;i++)put(wood,'wood',lay.x-2.10+i*.247,.49,lay.z-.312,.112,.84,.075);
  rod(k,'hand',aluminum,[X(lay.x-2.11),y+.234,Z(lay.z-.41)],[X(lay.x+2.11),y+.234,Z(lay.z-.41)],.027);
  for(const x of [lay.x-2.04,lay.x+2.04])put(steel,'beam',x,.13,lay.z-.40,.12,.17,.13);
  const rack=b.backbar;
  put(steel,'beam',rack.x,.96,rack.z,rack.w,1.90,.43);
  for(const h of [.37,.87,1.39,1.90])put(wood,'wood',rack.x,h,rack.z-.15,rack.w,.071,.32);
  for(const x of [21.02,22.47,23.93,25.38])put(aluminum,'nose',x,1.14,rack.z-.28,.047,1.53,.057);
  for(let i=0;i<13;i++){
   const h=i%3*.045,z=rack.z-.315,x=21.14+i*.33;
   disc(amber,'bottle',x,.46+h*.5,z,.051,.15+h);
   disc(gold,'warm',x,.56+h,z,.027,.049);
   if(i%2===0)disc(doors,'jar',x,1.00,z,.074,.20);
  }
  for(const x of [22.70,23.10,23.50]){
   disc(aluminum,'tap',x,1.26,23.24,.037,.24);
   put(aluminum,'nose',x,1.39,23.16,.06,.052,.16);
  }
  const long=b.long;
  put(wood,'wood',long.x,.735,long.z,long.w,.09,long.d);
  put(steel,'beam',long.x,.65,long.z,long.w-.16,.10,long.d-.13);
  for(const x of [long.x-.41,long.x+.41])for(const z of [long.z-.84,long.z+.84])put(steel,'beam',x,.34,z,.08,.68,.08);
  const round=b.round;
  // Closed cylinder for tabletops and seats, shared across every repeat.
  piece(k,'round-top',roundTop,wood,X(round.x),y+.71,Z(round.z),.49,.10,.49);
  disc(aluminum,'table-leg',round.x,.34,round.z,.085,.67);
  piece(k,'round-foot',roundTop,steel,X(round.x),y+.049,Z(round.z),.31,.082,.31);
  for(const [x,z,stool] of b.seats){
   if(stool){
    piece(k,'seat',roundTop,fabric,X(x),y+.51,Z(z),.188,.088,.188);
    disc(aluminum,'table-leg',x,.255,z,.041,.44);
    piece(k,'round-foot',roundTop,steel,X(x),y+.042,Z(z),.17,.064,.17);
   }else{
    put(fabric,'fabric',x,.432,z,.39,.09,.38);
    const dx=Math.sign(x-long.x);
    put(fabric,'fabric',x+dx*.17,.642,z,.08,.27,.39);
    for(const sx of [-.135,.135])for(const sz of [-.135,.135])put(steel,'beam',x+sx,.205,z+sz,.048,.41,.048);
   }
  }
  for(const [x,z] of [[long.x,long.z-.66],[long.x,long.z+.62],[round.x,round.z]]){
   disc(amber,'bottle',x,.843,z,.043,.125);
   put(wood,'wood',x+.14,.785,z-.09,.21,.012,.16);
  }
  put(steel,'beam',23.12,2.11,24.381,1.23,.239,.12);
  sign(k,'Comptoir',X(23.12),y+2.11,Z(24.318),1.18,.214,true);
  for(const [i,[x,z]] of [[22.67,23.02],[23.59,22.94],[19.17,23.31],[18.80,22.51],[24.68,20.86]].entries()){
   const h=i<2?1.18:.82;
   put(wood,'wood',x,h-.022,z,.161,.015,.159);
   disc(aluminum,'table-leg',x,h+.068,z,.063,.151);
   disc(doors,'jar',x,h+.145,z,.057,.007);
   put(aluminum,'nose',x+.065,h+.087,z,.036,.036,.034);
   put(aluminum,'nose',x+.09,h+.077,z,.023,.071,.036);
   put(aluminum,'nose',x+.065,h+.052,z,.036,.023,.034);
  }
  // The common table gains a real alcove: upholstered bench on a steel
  // runner and vertically slatted acoustic lining, not more flat signs.
  const ban=b.banquette;
  put(steel,'beam',ban.x,.187,ban.z,ban.w-.095,.37,ban.d-.044);
  put(wood,'wood',ban.x,.341,ban.z+.128,ban.w,.071,.18);
  put(fabric,'fabric',ban.x,.425,ban.z-.013,ban.w-.046,.08,ban.d-.026);
  for(const u of [-.67,0,.67])put(fabric,'fabric',ban.x+u,.698,ban.z+.174,.650,.432,.101);
  put(steel,'beam',ban.x,1.52,24.414,2.38,1.34,.094);
  for(let j=0;j<15;j++){
   const h=1.065+(j%4===0?.09:0);
   put(wood,'wood',ban.x-1.10+j*.156,1.50,24.357,.070,h,.069);
  }
  put(aluminum,'nose',ban.x,1.014,24.344,2.39,.033,.074);
  // Diffusers and shades read as working warm fixtures, not emissive cubes.
  for(const [x,z] of [[19.01,22.63],[23.55,22.98]]){
   disc(steel,'table-leg',x,2.36,z,.019,.212);
   disc(steel,'table-leg',x,2.248,z,.146,.114);
   disc(aluminum,'table-leg',x,2.186,z,.169,.028);
   disc(gold,'warm',x,2.166,z,.132,.029);
  }
  for(const x of [21.62,24.72]){
   put(steel,'beam',x,2.425,22.92,.095,.15,.095);
   put(steel,'beam',x,2.24,22.92,.52,.11,.32);
   put(gold,'warm',x,2.161,22.92,.47,.045,.276);
  }
 }
 // Square-section columns with feet and cap plates under the two main landings.
 for(const [wing,x,z,base,top] of UPPER_GALLERY_POSTS){
  // Feet on the respective existing/new deck and outside the opening.
  block(wing,'beam',steel,x,(base+top)/2-.09,z,.14,top-base-.18,.14);
  for(const y of [base+.04,top-.24])block(wing,'beam',steel,x,y,z,.22,.077,.22);
 }
 // Two perimeter girders connect the new stanchions to the transverse ribs.
 for(const z of [2.72,8.28])block('home','beam',steel,.195,4.615,z,17.33,.16,.17);
 // Alias all tubes of the same material into one bin per wing. Distinct
 // feature names are retained on groups but do not cause duplicate draws.
 const group={home:new T.Group(),archives:new T.Group(),forum:new T.Group()};
 group.home.name='Étage au-dessus de GHJU et LYLU';group.archives.name='Étages des Archives';
 group.forum.name='Forum / plancher et liaison vers la salle de repos';root.add(group.home,group.archives,group.forum);
 let triangles=0;
 for(const {wing,key,geom,mat,m} of bins.values()){
  const mesh=new T.InstancedMesh(geom,mat,m.length);mesh.name='Coursives / '+wing+' / '+key;
  m.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;
  group[wing].add(mesh);triangles+=(geom.index.count/3)*m.length;
 }
 signAtlas=makeSigns(group);
 return {root,stats:()=>({pieces,draws:bins.size+(signAtlas?.draws||0),triangles:triangles+(signAtlas?.count||0)*2,hiddenFaces,standaloneDraws:pieces,signTextures:signAtlas?1:0,signTexels:signAtlas?.texels||0}),dispose(){root.removeFromParent();plating.dispose();grain.dispose();mineral.dispose();for(const g of [box,tube,roundTop,backed])g.dispose();for(const m of [aluminum,steel,deck,glow,glass,wall,wood,fabric,doors,gold,amber])m.dispose();if(signAtlas){for(const layer of Object.values(group))layer.children.find(o=>o.material===signAtlas.material)?.geometry.dispose();signAtlas.material.dispose();signAtlas.texture.dispose();}}};
}
