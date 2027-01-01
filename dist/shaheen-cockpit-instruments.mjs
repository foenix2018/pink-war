/** Décor interactif du jeu : deux écrans reflètent l’état du HUD. Aucune action sur le véhicule. */
export function bindCabinInstruments(T,root){
  const found={};root.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[])){const k=m.name?.slice(0,3);if(['ATT','PRO','NAV'].includes(k)&&m.emissiveMap)found[k]=m;}});
  const entries={},own=[];
  for(const [k,m] of Object.entries(found)){
    const old=m.emissiveMap,canvas=document.createElement('canvas');canvas.width=512;canvas.height=308;
    const c=canvas.getContext('2d',{alpha:false}),t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;m.emissiveMap=t;m.needsUpdate=true;own.push({m,t,old});
    const base=old.image;
    const draw=()=>{c.setTransform(canvas.width/800,0,0,canvas.height/480,0,0);c.drawImage(base,0,0,800,480);};
    draw();entries[k]={c,t,draw};
    if(k==='NAV'){c.fillStyle='#061117';c.fillRect(0,425,800,55);c.font='bold 20px monospace';c.fillStyle='#96acb1';c.fillText('AEGIS  /  SCHEMA DU SECTEUR',24,460);t.needsUpdate=true;}
  }
  let remain=0,last='',stats={};const f=n=>Number.isFinite(n)?n:0;
  function update(dt,e){
    remain-=dt;if(remain>0)return;remain=.22;
    const alt=Math.max(0,Math.round(f(e.y)-f(e.sol))),speed=Math.round(Math.hypot(f(e.vx),f(e.vz))*3.6),cap=(Math.round(-f(e.yaw)*180/Math.PI)%360+360)%360,mask=(e.moteurs||[]).reduce((a,b,i)=>a+(b?1<<i:0),0);
    const door=e.phase==='vol'?'VERROUILLÉS':Object.values(e.ouvrants||{}).some(v=>v>.01)?'OUVERTS':'FERMÉS';const key=[alt,speed,cap,mask,e.phase,door].join(':');if(key===last)return;last=key;stats={alt,speed,cap,motors:mask};
    function text(c,t,x,y,size,color='#d9ebe6',align='left'){c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.font='bold '+size+'px monospace';c.fillText(t,x,y);}
    const A=entries.ATT;if(A){const {c,t}=A;A.draw();c.fillStyle='#061117';c.fillRect(12,172,177,73);c.fillRect(609,172,185,73);c.fillRect(210,393,380,39);text(c,String(alt).padStart(3,'0'),24,210,60);text(c,String(speed).padStart(3,'0'),623,210,60);text(c,'CAP  '+String(cap).padStart(3,'0')+'°',400,417,24,'#d9ebe6','center');
      // horizon neutral here: this display does not pretend to have inertial telemetry.
      c.fillStyle='#152a34';c.fillRect(207,122,381,128);c.fillStyle='#2a2926';c.fillRect(207,250,381,132);c.fillStyle='#55d3d0';c.fillRect(207,248,381,3);
      c.fillStyle='#d9ebe6';for(let j=-3;j<=3;j++)if(j){const w=j%2?34:49;c.fillRect(398-w,248+j*23,w*2,2);}
      c.fillStyle='#e7b263';c.fillRect(280,248,77,5);c.fillRect(442,248,77,5);text(c,e.phase==='vol'?'VOL':'SOL',399,282,19,'#e7b263','center');t.needsUpdate=true;}
    const B=entries.PRO;if(B){const {c,t}=B;B.draw();for(const [i,[x,y]] of [[130,180],[470,180],[130,335],[470,335]].entries()){const on=!!(mask&(1<<i));c.fillStyle='#061117';c.fillRect(x-63,y-63,125,126);c.fillRect(x+69,y+4,124,39);c.beginPath();c.arc(x,y,49,.75*Math.PI,2.25*Math.PI);c.strokeStyle=on?'#55d3d0':'#34474b';c.lineWidth=8;c.stroke();text(c,on?'ON':'OFF',x,y,26,on?'#d9ebe6':'#82949a','center');text(c,on?'ACTIF':'ARRÊT',x+74,y+21,19,on?'#55d3d0':'#82949a');}t.needsUpdate=true;}
    const N=entries.NAV;if(N){const {c,t}=N;N.draw();c.fillStyle='#061117';c.fillRect(0,411,800,69);text(c,'SCHÉMA AEGIS   /   COQUE 100',24,428,20,'#96acb1');text(c,'OUVRANTS '+door,24,459,24);t.needsUpdate=true;}
  }
  return {update,stats:()=>stats,dispose(){for(const {m,old,t}of own){m.emissiveMap=old;t.dispose();}}};
}
