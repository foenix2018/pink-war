// Three original fictional archive films, silent, looping through a shared local clock.
// These are 2D screen graphics, not meshes or video downloads.
export const RETRO_PROGRAM=Object.freeze([
 {title:'LE DERNIER TRAM',year:'2136',seconds:24,kind:'tram',captions:['Le dernier tram du soir quitte la place.','Un voyage ordinaire, avant le silence.']},
 {title:'LES JARDINS DU MATIN',year:'2142',seconds:24,kind:'garden',captions:['Au premier soleil, les jardins s’éveillent.','Les habitants se retrouvent sous les verrières.']},
 {title:'UNE VILLE QUI RÊVE',year:'2151',seconds:24,kind:'city',captions:['Vesper au crépuscule.','Demain, les lumières s’allumeront encore.']},
]);
export const RETRO_TOTAL=RETRO_PROGRAM.reduce((n,f)=>n+f.seconds,0);
export function retroFrame(time=0){
 let t=((Number(time)||0)%RETRO_TOTAL+RETRO_TOTAL)%RETRO_TOTAL;
 for(let i=0;i<RETRO_PROGRAM.length;i++){const f=RETRO_PROGRAM[i];if(t<f.seconds)return {...f,index:i,time:t,shot:t<3?0:t<13?1:t<21?2:3};t-=f.seconds;}
 return {...RETRO_PROGRAM[0],index:0,time:0,shot:0};
}
export function paintRetroCinema(ctx,width,height,time){
 const f=retroFrame(time),t=f.time,frame=Math.floor(t*5);
 ctx.setTransform(width/512,0,0,height/288,0,0);
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const path=(p,c)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();};
 const stroke=(p,c,w=1)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
 const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const label=(s,y,size=17,c='#ded6ba')=>{ctx.fillStyle=c;ctx.font='italic '+size+'px Georgia, serif';ctx.textAlign='center';ctx.fillText(s,256,y,466);};
 box(0,0,512,288,'#090a09');
 if(f.shot===0||f.shot===3){
  ctx.strokeStyle='#a8a18b';ctx.lineWidth=1;ctx.strokeRect(19,22,474,244);ctx.strokeRect(24,27,464,234);
  label('ARCHIVES CINÉMATOGRAPHIQUES DE VESPER',77,12);
  label(f.shot===0?f.title:'FIN',141,f.shot===0?31:35);
  label(f.shot===0?f.year:'Une production des archives civiles',179,14);
 }else{
  const sky=ctx.createLinearGradient(0,20,0,220);sky.addColorStop(0,'#b7b2a1');sky.addColorStop(1,'#615f54');ctx.fillStyle=sky;ctx.fillRect(0,22,512,220);
  const pan=f.shot===1?t*2:21+t*3;
  if(f.kind==='garden'){
   box(0,172,512,65,'#4e4e41');
   for(let i=0;i<8;i++){const x=i*84-pan%84;path([[x-12,186],[x+28,49],[x+46,49],[x+88,186]],'#a4a4937a');stroke([[x-12,188],[x+28,49],[x+46,49],[x+88,188]],'#444638',2);}
   for(let i=0;i<13;i++){const x=i*43-pan%43;oval(x,198,29,17,'#34392e');oval(x-8,187,13,16,'#505543');oval(x+11,184,9,13,'#6c7054');}
   const x=88+(t-3)*7;oval(x,165,5,7,'#252721');box(x-5,172,10,19,'#44483b');stroke([[x-4,188],[x-8,200]],'#21231f',3);stroke([[x+4,188],[x+7,200]],'#21231f',3);
  }else{
   const horizon=f.shot===1?150:115;
   for(let layer=0;layer<3;layer++)for(let i=0;i<12;i++){
    const x=i*55-(pan*(layer+1))%55,y=horizon-((i*37+layer*31)%76)-layer*9,w=37+(i*9)%21;
    box(x,y,w,horizon+44-y,['#8d8a7c','#6a695d','#3e403a'][layer]);
    path([[x,y],[x+w*.48,y-9],[x+w,y]],['#979385','#777467','#454740'][layer]);
    for(let j=12;j<horizon+32-y;j+=12)for(let k=6;k<w-3;k+=10)box(x+k,y+j,3,5,(i+j+k)%5?'#bcb7a45e':'#d7cdb5');
   }
   box(0,199,512,43,'#34362f');
   stroke([[0,237],[512,209]],'#a9a28d',1);stroke([[0,222],[512,201]],'#bcb3a0',1);
   if(f.kind==='tram'){
    const x=((t-3)*24)%650-130,y=f.shot===1?166:150;
    oval(x+62,y+48,70,6,'#25251f');box(x,y,126,40,'#4d5045');box(x+4,y+3,118,6,'#b3ab93');
    for(let j=0;j<5;j++){box(x+8+j*23,y+11,19,17,'#aaa692');box(x+12+j*23,y+14,11,11,'#77796c');}
    oval(x+23,y+39,8,7,'#252720');oval(x+102,y+39,8,7,'#252720');stroke([[x+70,y],[x+82,y-34],[x+101,y-34]],'#41443c',2);
   }else{const x=393-(t-3)*11;oval(x,217,23,4,'#272923');box(x-14,205,28,8,'#77776b');oval(x-13,214,3,4,'#20221c');oval(x+13,214,3,4,'#20221c');}
  }
  box(0,0,512,22,'#090a09');box(0,241,512,47,'#090a09');label(f.captions[f.shot-1],268,17);
 }
 // Deterministic film grain, vignette and occasional scratch, rendered only near TV.
 for(let i=0;i<110;i++){const x=(i*97+frame*131)%512,y=(i*71+frame*47)%288;box(x,y,1+(i%3===0),1,i%2?'#ffffff14':'#0000001c');}
 if(frame%17<2)box((frame*47)%493+8,18,1,252,'#e1ddc333');
 const v=ctx.createRadialGradient(256,144,90,256,144,278);v.addColorStop(0,'#00000000');v.addColorStop(1,'#0908068e');ctx.fillStyle=v;ctx.fillRect(0,0,512,288);
 ctx.textAlign='left';
}
