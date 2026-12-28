import {applyExteriorAtmosphere} from './campaign-exterior-profiles.js?v=1';
import {ROOMS,WATER} from './ligne9-layout.js';

const profiles=Object.freeze({
 'cerbere-arena':{mode:'service',step:6,ribY:5.35},
 'cerbere-corridor':{mode:'service',step:3.4,ribY:2.81},
 escalier:{mode:'forage',step:4,ribY:5.2},hall:{mode:'civic',step:5,ribY:3.85},local:{mode:'service',step:3.8,ribY:2.55},
 couloir1:{mode:'civic',step:6,ribY:2.58},secours:{mode:'clean',step:4,ribY:2.53},couloir2:{mode:'civic',step:6,ribY:2.58},
 halles:{mode:'forage',step:6,ribY:5.45},couloirE:{mode:'civic',step:5,ribY:2.58},abri:{mode:'salvage',step:4,ribY:2.31},
 quai:{mode:'civic',step:6,ribY:4.7},tunnel:{mode:'service',step:5,ribY:2.52},ventilation:{mode:'service',step:4,ribY:3.01},
 pompes:{mode:'forage',step:6.4,ribY:6.9},couloirEcluse:{mode:'service',step:5,ribY:2.57},sas:{mode:'forage',step:5,ribY:5.35},
 voie:{mode:'service',step:5,ribY:3.7},chambre:{mode:'forage',step:6,ribY:5.45},orme:{mode:'clean',step:4.5,ribY:2.63},
 cabine:{mode:'service',step:4,ribY:2.53},
});
export function ligne9DepthPlan(obstacles,{low=false}={}){
 const wallBays=[],waterlines=[];
 for(const r of ROOMS){
  const cfg=profiles[r.id];if(!cfg)continue;
  for(const w of obstacles.filter(o=>o.kind==='wall'&&(o.y||0)===0)){
   const wide=w.hx>w.hz,a=wide?'x':'z',n=wide?'z':'x',ha=wide?'hx':'hz',hn=wide?'hz':'hx';
   const lo=wide?r.x1:r.z1,hi=wide?r.x2:r.z2,front=wide?r.z1:r.x1,back=wide?r.z2:r.x2;
   let side=0;
   if(Math.abs(w[n]-front)<.04)side=1;
   if(Math.abs(w[n]-back)<.04)side=-1;
   if(!side)continue;
   const start=Math.max(lo+.42,w[a]-w[ha]+.16),end=Math.min(hi-.42,w[a]+w[ha]-.16);
   if(end-start<2.35||cfg.ribY+.15>=w.height)continue;
   const fixed=w[n]+w[hn]*side,nBays=Math.max(1,Math.floor((end-start)/(cfg.step*(low?1.32:1))));
   for(let j=0;j<nBays;j++){
    const width=(end-start)/nBays;
    wallBays.push({id:r.id,wide,side,fixed,u:start+width*(j+.5),w:width-.23,top:r.ceiling,...cfg});
   }
   const water=WATER.find(v=>v.id===r.id&&v.drainable);
   if(!water)continue;
   const near=wide?water.z1:water.x1,far=wide?water.z2:water.x2;
   if(fixed<near-.16||fixed>far+.16)continue;
   const wa=wide?water.x1:water.z1,wb=wide?water.x2:water.z2;
   const a0=Math.max(start,wa+.14),b0=Math.min(end,wb-.14);
   if(b0-a0<1.6)continue;
   waterlines.push({id:r.id,wide,side,fixed,a:a0,b:b0,level:water.level});
  }
 }
 return {wallBays,waterlines};
}

export function createLigne9Depth(T){
 const damp=new T.MeshStandardMaterial({name:'Ligne 9 / dépôt humide CC0',color:0x9ca68d,roughness:.88,metalness:.015});
 damp.userData.tile=2.15;
 let sky=null, dampReady=false,facts={wallBays:0,waterlines:0,pieces:0};
 const loader=new T.TextureLoader();
 loader.load('./assets/cc0-m05-env/ligne9-concrete-moss.webp',t=>{
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;damp.map=t;damp.needsUpdate=true;dampReady=true;
 });
 loader.load('./assets/cc0-m03-env/convoi-overcast.webp',t=>{
  t.name='Vesper / couverture de la rue des Tanneurs';t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;sky=t;
 });
 return {
  // The shared horizon restores the ordinary black interior when the player goes below street level.
  sky(scene,outside){
   if(outside&&sky&&scene.background!==sky){
    scene.background=sky;scene.backgroundRotation.y=2.23;applyExteriorAtmosphere(T,scene,5,{photo:true,baseIntensity:.62});scene.backgroundBlurriness=.042;
   }
  },
  build(obstacles,M,box,quad,{low=false}={}){
   const {wallBays,waterlines}=ligne9DepthPlan(obstacles,{low});let pieces=0;
   const B=(m,x,y,z,w,h,d)=>{box(m,x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2,{skip:[]});pieces++;};
   for(const p of wallBays){
    const R=(m,u,y,w,h,t)=>B(m,p.wide?u:p.fixed+p.side*(.018+t/2),y,p.wide?p.fixed+p.side*(.018+t/2):u,p.wide?w:t,h,p.wide?t:w);
    if(p.mode==='forage'){
     const span=Math.min(2.8,p.top-p.ribY-.22);
     for(const side of [-1,1])R(M.concrete,p.u+side*p.w*.42,p.ribY+span/2,.27,span,.13);
     R(M.plate,p.u,p.ribY+.14,p.w*.85,.17,.14);
     R(M.dark,p.u,p.ribY+.59,p.w*.63,.42,.094);
     for(let i=0;i<5;i++)R(M.steel,p.u,p.ribY+.44+i*.073,p.w*.59,.034,.143);
    }else{
     const metal=p.mode==='service'?M.plate:p.mode==='salvage'?M.wood:M.steel;
     R(M.dark,p.u,p.ribY,p.w,.17,.075);
     R(metal,p.u,p.ribY+.04,p.w*.97,.067,.123);
     for(const side of [-1,1])R(M.steel,p.u+side*p.w*.43,p.ribY,.105,.23,.157);
     if(p.mode==='service'){
      R(M.dark,p.u,p.ribY-.16,p.w*.88,.045,.089);
      R(M.plate,p.u,p.ribY-.16,p.w*.84,.024,.123);
     }
    }
   }
   // Layered broken bands follow real source-water heights. They remain after draining.
   for(const p of waterlines){
    const l=p.b-p.a,n=Math.max(1,Math.ceil(l/2.3)),uStep=l/n,face=p.fixed+p.side*.012;
    for(let i=0;i<n;i++){
     const a=p.a+i*uStep+.022,b=a+uStep*.96;
     const rise=p.level+.028+(Math.cos(i*2.7+p.a)*.038);
     const lowEdge=.33+.26*(1+Math.sin(i*2.1+p.a))/2;
     const y=Math.max(.08,rise-lowEdge);
     const reverse=p.wide?p.side<0:p.side>0;
     const i0=reverse?b:a,di=(b-a)*(reverse?-1:1);
     if(p.wide){
      quad(damp,[i0,y,face],[di,0,0],[0,rise-y,0]);
      quad(damp,[i0,rise+.016,face+.002*p.side],[di*.77,0,0],[0,.043,0]);
     }else{
      quad(damp,[face,y,i0],[0,0,di],[0,rise-y,0]);
      quad(damp,[face+.002*p.side,rise+.016,i0],[0,0,di*.77],[0,.043,0]);
     }
     pieces+=2;
    }
   }
   facts={wallBays:wallBays.length,waterlines:waterlines.length,pieces};
  },
  stats:()=>({...facts,photoSky:!!sky,dampReady}),
 };
}
