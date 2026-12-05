export function m08QuayFootingProfile(w){
 if(w.kind!=='wall'||(w.y||0)!==0)return null;
 if(w.look==='glass'&&w.hx>w.hz&&Math.abs(w.z-30)<.01&&w.height===12)return 'hall';
 if(w.look==='panel'&&w.hz>w.hx&&Math.abs(w.x+5)<.01&&w.height===10&&w.z+w.hz<=70.01&&w.z-w.hz>=9.99)return 'atelier';
 return null;
}

export function renderM08QuayFooting(w,style,M,quad){
 const hall=style==='hall',a=hall?w.x-w.hx:w.z-w.hz,b=hall?w.x+w.hx:w.z+w.hz;
 const ext=hall?w.z+w.hz:w.x+w.hx;
 const p=(u,d,y)=>hall?[u,y,ext+d]:[ext+d,y,u];
 const d0=-.004,pf=[d0,0],out=hall?[0,0,1]:[1,0,0],end=hall?[1,0,0]:[0,0,1],top=[0,1,0];
 const profiles=hall?[[.146,.09],[.132,.42],[.063,.582],[.033,.720],[.012,.899]]:
  [[.123,.04],[.123,.62],[.118,.686],[.059,.812],[.014,.898]];
 let tris=0;
 function tri(m,a,b,c,n){
  let u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];
  if(x*n[0]+y*n[1]+z*n[2]<0)[u,v]=[v,u];
  quad(M[m],a,u,v,true);tris++;
 }
 const panel=(m,A,B,C,D,n)=>{tri(m,A,B,C,n);tri(m,A,C,D,n);};
 const ptsA=[p(a,...pf),...profiles.map(q=>p(a,...q))],ptsB=[p(b,...pf),...profiles.map(q=>p(b,...q))];
 for(let i=1;i<ptsA.length;i++)panel(i===4?'steel':hall?'graphite':'concreteDark',ptsA[i-1],ptsB[i-1],ptsB[i],ptsA[i],out);
 const cap=[[d0,0],...profiles,[d0,.9]];
 for(const [u,s] of [[a,-1],[b,1]])for(let i=1;i<cap.length-1;i++)tri('dark',p(u,...cap[0]),p(u,...cap[i]),p(u,...cap[i+1]),end.map(x=>s*x));
 panel('steel',p(a,...profiles.at(-1)),p(b,...profiles.at(-1)),p(b,d0,.9),p(a,d0,.9),top);
 // Real panel breaks, marked by shallow steel inserts below the glazing and
 // beyond the edges of the original door cut.
 const count=Math.ceil((b-a)/(hall?4.8:5.8));
 for(let i=1;i<count;i++){
  const u=a+(b-a)*i/count,e=hall ? .14 : .085,[d0,y0]=profiles[0],[d1,y1]=profiles[1];
  const side=i%2?1:-1;
  panel(hall?'plate':'graphite',p(u-e,d0+.003,y0+.001),p(u+e,d0+.003,y0+.001),
   p(u+e+side*.12,d1+.003,y1-.001),p(u-e+side*.12,d1+.003,y1-.001),out);
 }
 return tris;
}
