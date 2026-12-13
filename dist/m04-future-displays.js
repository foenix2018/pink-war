const panel=(id,region,x,y,z,yaw,w,h,depth,gap=0)=>Object.freeze({id,region,x,y,z,yaw,w,h,depth,gap});
export const JANUS_DISPLAY_PANELS=Object.freeze([
 panel('archive','archive',0,2.035,-78.744,0,5.08,1.51,.166,.013),
 panel('atelier','atelier',46.45,2.73,25.53,Math.PI,5.16,1.76,.154,.193),
 panel('relais','relais-est',91.56,2.71,24.38,-Math.PI/2,3.83,1.55,.154,.163)
]);
export const JANUS_SLATE=panel('console','archive',.23,1.208,-77.535,0,1.43,.388,.096);

export function janusDisplayMounts(){
 return JANUS_DISPLAY_PANELS.map(p=>({kind:'janus-inset-screen',screen:p.id,x:p.x,z:p.z,y:p.y-p.h*.5,
  hx:p.w/2,hz:p.depth*.5+.016,collisionYaw:p.yaw,height:p.h,surface:'metal'}));
}
// Only existing chapter actions drive the new screens. They never add an objective.
export function janusDisplayState(id,done){
 if(id==='archive'||id==='console')return done.has('console')?'LECTURE EFFECTUÉE':'MÉMOIRE LOCALE';
 if(id==='relais')return done.has('relais-est')?'LIAISON RÉTABLIE':'RELAIS ISOLÉ';
 return [done.has('relais-ouest')?1:0,done.has('relais-est')?1:0].join(':');
}

function drawPanel(ctx,W,H,id,state){
 const k=W/1024;ctx.setTransform(k,0,0,k,0,0);H/=k;W=1024;
 const art=id==='archive'||id==='console',a=art?'#ffa1d4':'#81edf0',b=art?'#69d2ed':'#8cb9f9';
 const line=(x,y,X,Y,color,w=1)=>{ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=w;ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();};
 const text=(s,x,y,px,color='#e8f4ff',weight=500,maxWidth)=>{
  ctx.font=weight+' '+px+'px "Inter",system-ui,sans-serif';ctx.fillStyle=color;maxWidth?ctx.fillText(s,x,y,maxWidth):ctx.fillText(s,x,y);
 };
 const small=(s,x,y,color='#94aabf')=>{ctx.font='600 19px monospace';ctx.fillStyle=color;ctx.fillText(s,x,y);};
 const stroke=(x,y,w,h,color)=>{ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.strokeRect(x,y,w,h);};
 const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,art?'#171a36':'#101d2e');bg.addColorStop(.53,'#0a1422');bg.addColorStop(1,art?'#171a2f':'#0e2930');
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const rg=ctx.createRadialGradient(748,190,20,748,190,465);rg.addColorStop(0,art?'rgba(147,50,151,.21)':'rgba(21,151,154,.25)');rg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);
 ctx.fillStyle=art?'#46416b66':'#44787f66';
 for(let y=13;y<H;y+=22)for(let x=14;x<W;x+=22)ctx.fillRect(x,y,1.5,1.5);
 ctx.fillStyle='#192e43';ctx.fillRect(0,0,W,7);ctx.fillStyle=a;ctx.fillRect(24,7,93,3);
 if(id==='console'){
  small('◆  PINK  /  LECTEUR LOCAL',30,62,a);
  text('REGISTRE DU RÉACTEUR',30,143,54,'#edf5ff',700);
  small(state,30,205,'#adc6de');
  for(let i=0;i<30;i++)ctx.fillStyle=i%3?b:a,ctx.fillRect(31+i*30,240,16,6);
  return;
 }
 small(art?'◆  PINK  //  JANUS EST     04':'◆  JANUS EST  //  SUPERVISION     04',38,55,a);
 const title=id==='archive'?'ARCHIVE PINK':id==='atelier'?'NŒUD DE DONNÉES':'RELAIS EST';
 text(title,36,151,63,'#eafaFF',760,515);
 small(id==='archive'?'REGISTRE DU RÉACTEUR':id==='atelier'?'ATELIER  /  SYNCHRONISATION':'ALIMENTATION  /  CONTRÔLE LOCAL',40,205,b);
 line(39,238,518,238,'#6582a888');line(39,238,156,238,a,2);
 const status=id==='atelier'?'OUEST '+(state[0]==='1'?'ACTIF':'EN ATTENTE')+'  ·  EST '+(state[2]==='1'?'ACTIF':'EN ATTENTE'):state;
 text(status,40,310,id==='atelier'?23:27,'#dae9f4',650,502);
 const cx=764,cy=193;
 if(id==='archive'){
  ctx.strokeStyle='#7dabdc71';ctx.lineWidth=2;
  for(const r of [47,80,113,143]){ctx.beginPath();ctx.ellipse(cx,cy,r,r*.75,0,0,Math.PI*2);ctx.stroke();}
  for(let i=0;i<18;i++){
   const t=i*Math.PI/9,x=cx+144*Math.cos(t),y=cy+109*Math.sin(t);
   line(x,y,cx+151*Math.cos(t),cy+114*Math.sin(t),'#8edbe0',1.8);
  }
  ctx.strokeStyle=a;ctx.lineWidth=2.7;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,cy,81,61,0,i*2.094+.12,i*2.094+1.12);ctx.stroke();}
  line(cx-117,cy,cx+117,cy,'#8dc1df64');line(cx,cy-101,cx,cy+100,'#8dc1df64');
  ctx.beginPath();ctx.moveTo(cx,cy-36);ctx.lineTo(cx+26,cy);ctx.lineTo(cx,cy+36);ctx.lineTo(cx-26,cy);ctx.closePath();
  ctx.fillStyle='#723a7359';ctx.fill();ctx.strokeStyle=a;ctx.stroke();
 }else{
  stroke(cx-173,cy-91,345,181,'#7cbece54');
  for(let i=0;i<7;i++)line(cx-157+i*52,cy-82,cx-157+i*52,cy+81,'#7cbece38');
  for(let i=0;i<4;i++)line(cx-157,cy-79+i*52,cx+157,cy-79+i*52,'#7cbece38');
  const armed=id==='relais'?state==='LIAISON RÉTABLIE':!state.startsWith('0:0');
  ctx.strokeStyle=armed?a:'#f6c391';ctx.lineWidth=3.3;ctx.beginPath();
  for(let i=0;i<40;i++){const X=cx-156+i*8,Y=cy+(Math.sin(i*.65)+Math.sin(i*.267)*1.21)*(armed?26:9);if(i===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y);}ctx.stroke();
 }
 line(36,H-40,986,H-40,'#6b8eb680');line(805,H-40,985,H-40,a,1.8);
}

export function createJanusDisplays(T,region,{low=false}={}){
 const mounted=new Map(),done=new Set();
 const glass=new T.MeshStandardMaterial({color:0x151f2f,roughness:.36,metalness:.25});
 const alloy=new T.MeshStandardMaterial({color:0x465b6b,roughness:.51,metalness:.56});
 const led=new T.MeshBasicMaterial({color:0x67bfe0,toneMapped:false});
 for(const p of [...JANUS_DISPLAY_PANELS,JANUS_SLATE]){
  const g=new T.Group();g.name='JANUS · écran '+p.id;g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;
  if(p.id==='console')g.rotation.x=-.58;
  const root=region(p.region).group;root.add(g);let foot=null;
  if(p.id==='console'){
   foot=new T.Group();foot.name='JANUS · pattes de la tablette';root.add(foot);
   for(const u of [-.47,.47]){
    const bolt=new T.Mesh(new T.BoxGeometry(.115,.065,.185),alloy);
    bolt.position.set(p.x+u,1.0,p.z+.105);foot.add(bolt);
   }
  }
  const piece=(material,x,y,z,w,h,d)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);g.add(mesh);return mesh;};
  piece(glass,0,0,0,p.w,p.h,p.depth);
  if(p.gap)for(const u of [-.34,.34])for(const v of [-.32,.32]){
   piece(alloy,u*p.w,v*p.h,-p.depth*.5-p.gap*.5,.162,.129,p.gap+.018);
  }
  const r=p.id==='console'?.026:.049;
  for(const s of [-1,1]){
   piece(alloy,0,s*(p.h*.5-r*.5),p.depth*.5+.011,p.w,r,.025);
   piece(alloy,s*(p.w*.5-r*.5),0,p.depth*.5+.010,r,p.h-2*r,.025);
   if(p.id!=='console'){
    piece(led,s*(p.w*.5-r*1.35),p.h*.5-.026,p.depth*.5+.028,.08,.019,.012);
    for(const dy of [-.30,-.20,-.10,.10,.20,.30])piece(alloy,s*(p.w*.5+.007),dy*p.h,-.019,.025,.024,.094);
   }
  }
  const canvas=document.createElement('canvas'),pw=low?640:1024;
  canvas.width=pw;canvas.height=p.id==='console'?Math.round(pw*.29):Math.round(pw*.405);
  const ctx=canvas.getContext('2d');
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=low?2:4;tex.generateMipmaps=true;
  const screenMat=new T.MeshBasicMaterial({map:tex,toneMapped:false});
  const screen=new T.Mesh(new T.PlaneGeometry(p.w-2*r-.013,p.h-2*r-.013),screenMat);screen.position.z=p.depth*.5+.013;g.add(screen);
  mounted.set(p.id,{g,foot,canvas,ctx,tex,last:''});
 }
 const update=()=>{for(const [id,d] of mounted){const code=janusDisplayState(id,done);if(code===d.last)continue;d.last=code;drawPanel(d.ctx,d.canvas.width,d.canvas.height,id,code);d.tex.needsUpdate=true;}};
 update();
 return {remember(id,value){if(!['console','relais-est','relais-ouest'].includes(id)||done.has(id)===Boolean(value))return;value?done.add(id):done.delete(id);update();},
  stats:()=>Object.fromEntries([...mounted].map(([id,d])=>[id,d.last])),
  dispose(){for(const {g,foot,tex} of mounted.values()){tex.dispose();if(foot){foot.removeFromParent();foot.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}g.removeFromParent();g.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(![glass,alloy,led].includes(o.material))o.material.dispose();}});}glass.dispose();alloy.dispose();led.dispose();}
 };
}
