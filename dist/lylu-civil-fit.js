// LYLU civil (MakeHuman): the clothes are the body surface, no skin exists under them.
// The authored "oversized" tee is a straight 42 × 31 cm tube with 9–10 cm sleeves around
// a 4 cm arm, which reads as a box on stick limbs, and a radial muscle offset inflated it.
// This module refits the garments, in the bind frame, to a 1.83 m athletic man and drives
// the gym progression with anatomical volumes: deltoids, chest, lats, traps, arms,
// forearms, neck, quadriceps, glutes and calves; the waist barely changes (V-taper).
// Bones, hands, feet, face, hair and animation tracks keep their authored data.
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
const bell=(a,peak,b,x)=>smooth(a,peak,x)*(1-smooth(peak,b,x));
function table(xs,...rows){
 return x=>{
  if(x<=xs[0])return rows.map(r=>r[0]);
  for(let k=1;k<xs.length;k++)if(x<=xs[k]){
   const u=smooth(xs[k-1],xs[k],x);return rows.map(r=>r[k-1]+(r[k]-r[k-1])*u);
  }
  return rows.map(r=>r[r.length-1]);
 };
}
// Tee cross-section targets (bind frame, metres, front +Z): half-width, front, back.
// Level 0: muscled, toned man (deep chest, narrow waist). The increments are the gym progression.
const TORSO_Y=[.84,.90,.96,1.02,1.08,1.14,1.20,1.26,1.32,1.38,1.44,1.50];
const TORSO=table(TORSO_Y,
 [.182,.181,.179,.174,.170,.170,.176,.184,.190,.194,.196,.196],
 [.126,.126,.124,.121,.119,.121,.129,.140,.147,.148,.146,.143],
 [-.122,-.122,-.116,-.105,-.097,-.098,-.108,-.121,-.130,-.133,-.131,-.128],
 [.003,.003,.003,.003,.003,.005,.009,.012,.013,.012,.008,.002],
 [.002,.002,.002,.002,.002,.003,.006,.009,.009,.006,.002,0],
 [-.004,-.004,-.003,-.001,-.001,-.002,-.005,-.006,-.006,-.005,-.004,-.002]);
// Muscled, fit build under a regular tee (creator's request, 22/12/2026): pectorals, sternum line,
// latissimus and spine groove read through the cloth; metres, added to the outline above.
const relief=(x,y,front)=>{const a=Math.abs(x);
 return front? .010*smooth(1.225,1.285,y)*(1-smooth(1.33,1.46,y))*smooth(0,.05,a)*(1-smooth(.11,.175,a))
             :-.010*bell(1.12,1.30,1.47,y)*bell(.02,.095,.19,a)+.004*bell(1.05,1.24,1.45,y)*(1-smooth(0,.045,a));};
// Sleeve outer radius along the upper arm (0 = shoulder joint, 1 = elbow).
const SLEEVE=table([-.2,0,.2,.4,.6,.8],[.069,.072,.070,.067,.065,.064],[.007,.010,.010,.008,.007,.006]);
// Loose cloth below the chest: shallow slanted folds gathering toward the hem.
const drape=(x,y)=>.0016*bell(.80,.95,1.20,y)*(Math.cos(39*x+21*y)+.6*Math.sin(71*x-33*y+1.3))+.0016*bell(1.10,1.22,1.33,y)*Math.sin(70*(y+.55*Math.abs(x)))*smooth(.05,.13,Math.abs(x));
const FIT_TOP=[1.38,1.46];
const CLEARANCE=.012;
const CLASS={none:0,tee:1,pants:2,skin:3};
const classOf=name=>/^(Oversized tee|Tee rib)$/.test(name)?CLASS.tee:/^(Cargo joggers|Jogger rib|Techwear pants|Straps)$/.test(name)?CLASS.pants:name==='Skin'?CLASS.skin:CLASS.none;

const tmp={t:0,x:0,z:0};
// Polar occupancy map around an axis: `inner` vertices are kept outside (or inside) the
// `wall` layer by `gap`, per height and angle cell, with a one-cell safety margin.
function pushOut(Q,count,{wall,inner,frame,apply,t0,dt,nt,gap,outside,na=36}){
 const map=new Float32Array(nt*na).fill(NaN),o={t:0,x:0,z:0};
 const cell=()=>{const a=Math.floor((Math.atan2(o.z,o.x)+Math.PI)/(2*Math.PI)*na)%na,k=Math.floor((o.t-t0)/dt);return k<0||k>=nt?-1:k*na+a;};
 for(let i=0;i<count;i++){
  if(!wall(i))continue;frame(i,o);const c=cell();if(c<0)continue;
  const r=Math.hypot(o.x,o.z),m=map[c];map[c]=m!==m?r:outside?Math.max(m,r):Math.min(m,r);
 }
 const grown=new Float32Array(map.length).fill(NaN);
 for(let k=0;k<nt;k++)for(let a=0;a<na;a++){
  let v=NaN;
  for(let dk=-1;dk<=1;dk++)for(let da=-1;da<=1;da++){
   const kk=k+dk;if(kk<0||kk>=nt)continue;const m=map[kk*na+(a+da+na)%na];if(m!==m)continue;
   v=v!==v?m:outside?Math.max(v,m):Math.min(v,m);
  }
  grown[k*na+a]=v;
 }
 for(let i=0;i<count;i++){
  if(!inner(i))continue;frame(i,o);const c=cell();if(c<0)continue;const R=grown[c];if(R!==R)continue;
  const r=Math.hypot(o.x,o.z);if(r<1e-5)continue;
  if(outside&&r<R+gap)apply(i,(R+gap)/r);
  else if(!outside&&r>R-gap)apply(i,Math.max(.3,(R-gap)/r));
 }
}

export function hasLyluCivilGarments(root){
 let found=false;root.traverse(o=>{if(o.isSkinnedMesh&&o.material?.name==='Oversized tee')found=true;});return found;
}

function joints(T,mesh){
 const out=new Map(),{bones,boneInverses}=mesh.skeleton;
 bones.forEach((b,i)=>{if(!out.has(b.name))out.set(b.name,{index:i,at:new T.Vector3().setFromMatrixPosition(boneInverses[i].clone().invert())});});
 return out;
}

function build(T,meshes){
 const mesh=meshes[0],{position,skinIndex,skinWeight}=mesh.geometry.attributes,count=position.count;
 const J=joints(T,mesh),need=['Pelvis','Chest','Neck','Head',...['L','R'].flatMap(s=>['UpperArm_','ForeArm_','Hand_','Thigh_','Shin_','Foot_'].map(n=>n+s))];
 if(need.some(n=>!J.has(n)))return null;
 const kind=new Uint8Array(count);
 for(const m of meshes){
  const c=classOf(m.material.name),index=m.geometry.index;if(!c)continue;
  if(index)for(let n=0;n<index.count;n++)kind[index.getX(n)]=c;else kind.fill(c);
 }
 const bindMatrix=mesh.bindMatrix,inverse=mesh.bindMatrixInverse.clone();
 const P=new Float32Array(count*3),v=new T.Vector3();
 for(let i=0;i<count;i++){v.fromBufferAttribute(position,i).applyMatrix4(bindMatrix);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;}
 // Bone family of each skin slot.
 const family=new Map();
 const tag=(name,f)=>{const j=J.get(name);if(j)family.set(j.index,f);};
 for(const s of ['L','R']){tag('UpperArm_'+s,'arm'+s);tag('ForeArm_'+s,'fore'+s);tag('Thigh_'+s,'thigh'+s);tag('Shin_'+s,'shin'+s);}
 tag('Neck','neck');
 const share=(i,f)=>{let w=0;for(let k=0;k<4;k++)if(family.get(skinIndex.getComponent(i,k))===f)w+=skinWeight.getComponent(i,k);return w;};
 const limb=(a,b)=>{const A=J.get(a).at,B=J.get(b).at,u=B.clone().sub(A),L=u.length();return {A,u:u.divideScalar(L),L};};
 const axes={};
 for(const s of ['L','R'])Object.assign(axes,{['arm'+s]:limb('UpperArm_'+s,'ForeArm_'+s),['fore'+s]:limb('ForeArm_'+s,'Hand_'+s),['thigh'+s]:limb('Thigh_'+s,'Shin_'+s),['shin'+s]:limb('Shin_'+s,'Foot_'+s)});
 axes.neck=limb('Neck','Head');
 const radial=(ax,i,out)=>{const x=P[i*3]-ax.A.x,y=P[i*3+1]-ax.A.y,z=P[i*3+2]-ax.A.z,along=x*ax.u.x+y*ax.u.y+z*ax.u.z;out.set(x-along*ax.u.x,y-along*ax.u.y,z-along*ax.u.z);return along/ax.L;};
 const r=new T.Vector3();
 // Current garment outlines, measured on the authored mesh.
 const BIN=.02,Y0=.78,NB=44,tee={a:new Float32Array(NB),f:new Float32Array(NB).fill(-9),b:new Float32Array(NB).fill(9),n:new Uint16Array(NB)};
 const pants={a:new Float32Array(NB),f:new Float32Array(NB).fill(-9),b:new Float32Array(NB).fill(9),n:new Uint16Array(NB)};
 const shares=new Float32Array(count*8);// armL armR foreL foreR thighL thighR shinL shinR
 const neckShare=new Float32Array(count);
 const fams=['armL','armR','foreL','foreR','thighL','thighR','shinL','shinR'];
 for(let i=0;i<count;i++){
  if(!kind[i])continue;
  for(let f=0;f<8;f++)shares[i*8+f]=share(i,fams[f]);
  neckShare[i]=share(i,'neck');
  const limbShare=shares[i*8]+shares[i*8+1]+shares[i*8+2]+shares[i*8+3];
  const bin=Math.floor((P[i*3+1]-Y0)/BIN);if(bin<0||bin>=NB)continue;
  const o=kind[i]===CLASS.tee&&limbShare<.15&&neckShare[i]<.15?tee:kind[i]===CLASS.pants?pants:null;if(!o)continue;
  o.a[bin]=Math.max(o.a[bin],Math.abs(P[i*3]));o.f[bin]=Math.max(o.f[bin],P[i*3+2]);o.b[bin]=Math.min(o.b[bin],P[i*3+2]);o.n[bin]++;
 }
 for(const o of [tee,pants]){
  for(const key of ['a','f','b']){
   const src=o[key],filled=Float32Array.from(src);
   for(let k=0;k<NB;k++)if(!o.n[k]){let best=-1;for(let d=1;d<NB&&best<0;d++)best=o.n[k-d]?k-d:o.n[k+d]?k+d:-1;filled[k]=best<0?src[k]:src[best];}
   for(let pass=0;pass<2;pass++){const c=Float32Array.from(filled);for(let k=1;k<NB-1;k++)filled[k]=(c[k-1]+2*c[k]+c[k+1])/4;}
   o[key]=filled;
  }
 }
 const sample=(o,y)=>{const x=(y-Y0)/BIN-.5,k=Math.max(0,Math.min(NB-2,Math.floor(x))),u=Math.max(0,Math.min(1,x-k));return [o.a[k]+(o.a[k+1]-o.a[k])*u,o.f[k]+(o.f[k+1]-o.f[k])*u,o.b[k]+(o.b[k+1]-o.b[k])*u,o.n[k]+o.n[k+1]];};
 const sleeveR={};
 for(const s of ['L','R']){
  const ax=axes['arm'+s],bins=Array.from({length:14},()=>[]);
  for(let i=0;i<count;i++){if(kind[i]!==CLASS.tee||shares[i*8+(s==='L'?0:1)]<.7)continue;const t=radial(ax,i,r),k=Math.floor((t+.3)/.1);if(k>=0&&k<14)bins[k].push(r.length());}
  const prof=bins.map(b=>b.length?b.sort((x,y)=>x-y)[Math.floor(b.length*.9)]:0);
  for(let k=0;k<14;k++)if(!prof[k]){let n=k;while(n>0&&!prof[n])n--;if(!prof[n])while(n<13&&!prof[n])n++;prof[k]=prof[n]||.09;}
  sleeveR[s]=t=>{const x=(t+.3)/.1-.5,k=Math.max(0,Math.min(12,Math.floor(x))),u=Math.max(0,Math.min(1,x-k));return prof[k]+(prof[k+1]-prof[k])*u;};
 }
 // Two displacement sets in the bind frame: refit (constant) and training (× progress).
 const fit=new Float32Array(count*3),grow=new Float32Array(count*3);
 const add=(buf,i,x,y,z,w)=>{buf[i*3]+=x*w;buf[i*3+1]+=y*w;buf[i*3+2]+=z*w;};
 // The waistband under the tee follows the narrow waist instead of pushing a belly through the cloth.
 const slimPants=y=>{const [a,f,b]=TORSO(y),[pa,pf,pb,n]=sample(pants,y),w=smooth(.84,1.02,y),under=CLEARANCE+.004;
  return [pa+Math.min(0,a-under-pa)*w,pf+Math.min(0,f-under-pf)*w,pb+Math.max(0,b+under-pb)*w,n,pa,pf,pb];};
 const torsoTarget=y=>{
  const [a,f,b,da,df,db]=TORSO(y),[ca,cf,cb,n]=sample(tee,y),[pa,pf,pb,pn]=slimPants(y),open=1-smooth(FIT_TOP[0],FIT_TOP[1],y);
  let ta=a,tf=f,tb=b;
  if(pn){ta=Math.max(ta,pa+CLEARANCE);tf=Math.max(tf,pf+CLEARANCE);tb=Math.min(tb,pb-CLEARANCE);}
  // Above the armpits the authored shoulder line is kept; only training volumes are added there.
  return {ca,cf,cb,a:ca+(ta-ca)*open,f:cf+(tf-cf)*open,b:cb+(tb-cb)*open,da,df,db,ok:n>0};
 };
 for(let i=0;i<count;i++){
  const c=kind[i];if(!c)continue;
  const x=P[i*3],y=P[i*3+1],z=P[i*3+2];
  const s8=i*8,armL=shares[s8],armR=shares[s8+1],foreL=shares[s8+2],foreR=shares[s8+3];
  const neck=neckShare[i];
  if(c===CLASS.tee){
   const torso=Math.max(0,1-armL-armR-foreL-foreR-neck);
   if(torso>0){
    const t=torsoTarget(y);
    if(t.ok){
     const cz=(t.cf+t.cb)/2,front=z>=cz;
     // Outline change spread over the section; zero where the target equals the authored
     // outline. Above the shoulders the measured outline only holds the back of the collar,
     // so a ratio would crush the neckline: the reach is clamped instead.
     const ux=Math.max(-1.25,Math.min(1.25,x/Math.max(.05,t.ca)));
     const uz=Math.min(1.25,front?(z-cz)/Math.max(.03,t.cf-cz):(cz-z)/Math.max(.03,cz-t.cb));
     const nx=x+ux*(t.a-t.ca),nz=z+uz*(front?t.f-t.cf:t.b-t.cb)+(relief(x,y,front)+(front?1:-1)*drape(x,y))*Math.max(0,Math.min(1,uz));
     add(fit,i,nx-x,0,nz-z,torso);
     const gx=Math.sign(x)*t.da*Math.min(1,Math.abs(nx)/Math.max(.05,t.a)),gz=front?t.df*Math.min(1,(nz-cz)/Math.max(.03,t.f-cz)):t.db*Math.min(1,(cz-nz)/Math.max(.03,cz-t.b));
     // Trapezius: the line from the neck to the shoulder rises with training.
     const traps=.010*bell(.05,.11,.19,Math.abs(x))*bell(1.43,1.50,1.57,y);
     add(grow,i,gx,traps,gz,torso);
    }
   }
   for(let [s,w] of [['L',armL+foreL],['R',armR+foreR]]){
    if(w<=0)continue;
    const ax=axes['arm'+s],t=radial(ax,i,r),R=sleeveR[s](t),[target,extra]=SLEEVE(t),len=r.length();
    if(len<1e-5)continue;
    // Only the sleeve tube: collar and shoulder-top vertices with a little arm weight sit
    // far from the arm axis and keep the torso fit.
    w*=(1-smooth(1.15*R,1.55*R,len))*smooth(-.4,-.12,t);if(w<=0)continue;
    const hem=smooth(.45,.62,t),k=Math.max(.45,Math.min(1.3,target/R))*(1-hem)+Math.max(target/R,(target-.004)/len)*hem;
    add(fit,i,r.x*(k-1),r.y*(k-1),r.z*(k-1),w);
    const g=extra/Math.max(.02,target);add(grow,i,r.x*k*g,r.y*k*g,r.z*k*g,w);
   }
  }
  if(c===CLASS.skin){
   for(const [s,w] of [['L',armL],['R',armR]]){
    if(w<=0)continue;const t=radial(axes['arm'+s],i,r),elbow=1-.6*smooth(.55,1,t);
    // Under and below the sleeve: a 35 cm arm, 39 cm once trained; the elbow stays bony.
    add(fit,i,r.x*.34*elbow,r.y*.34*elbow,r.z*.34*elbow,w);add(grow,i,r.x*.13*elbow,r.y*.13*elbow,r.z*.13*elbow,w);
   }
   for(const [s,w] of [['L',foreL],['R',foreR]]){
    if(w<=0)continue;const t=radial(axes['fore'+s],i,r),belly=bell(-.05,.28,.92,t);
    add(fit,i,r.x*.26*belly,r.y*.26*belly,r.z*.26*belly,w);add(grow,i,r.x*.10*belly,r.y*.10*belly,r.z*.10*belly,w);
   }
  }
  if(neck>0&&c!==CLASS.pants){
   // Collar and neck share one factor so the rib never cuts into the skin.
   // Fades out under the hairline: the nape never pushes through the hair.
   const t=radial(axes.neck,i,r),low=1-smooth(.05,.5,t);
   add(fit,i,r.x*.06*low,r.y*.06*low,r.z*.06*low,neck);add(grow,i,r.x*.11*low,r.y*.11*low,r.z*.11*low,neck);
  }
  if(c===CLASS.pants){
   for(const s of ['L','R']){
    const side=s==='L'?1:-1;
    const wt=shares[s8+(s==='L'?4:5)];
    if(wt>0){
     const t=radial(axes['thigh'+s],i,r),len=r.length()||1;
     // Quadriceps and hamstrings; the inner thigh grows less to keep the gap.
     const inner=Math.max(0,-side*r.x/len),k=.11*bell(-.08,.32,.92,t)*(1-.5*inner);
     add(fit,i,r.x*k*.7,r.y*k*.7,r.z*k*.7,wt);add(grow,i,r.x*k*.5,r.y*k*.5,r.z*k*.5,wt);
    }
    const ws=shares[s8+(s==='L'?6:7)];
    if(ws>0){
     const t=radial(axes['shin'+s],i,r),len=r.length()||1;
     const back=Math.max(0,-r.z/len),k=.085*bell(-.02,.22,.62,t)*(.45+.55*back);
     add(fit,i,r.x*k*.7,r.y*k*.7,r.z*k*.7,ws);add(grow,i,r.x*k*.5,r.y*k*.5,r.z*k*.5,ws);
    }
   }
   if(y>.87){
    const [a,f,b,n,pa,pf,pb]=slimPants(y);
    if(n){const cz=(pf+pb)/2,w=Math.max(0,1-shares[s8+6]-shares[s8+7]);
     add(fit,i,x*(a/Math.max(.05,pa)-1),0,z>=cz?(z-cz)*((f-cz)/Math.max(.03,pf-cz)-1):(cz-z)*(1-(cz-b)/Math.max(.03,cz-pb)),w);}
   }
   // Glutes.
   const legs=shares[s8+4]+shares[s8+5]+shares[s8+6]+shares[s8+7],hip=Math.max(0,1-legs);
   if(hip>0&&z<0)add(grow,i,0,0,-.009*bell(.84,.94,1.04,y)*Math.min(1,-z/.08),hip);
  }
 }
 // Garment layers keep their order at rest and fully trained: tee over trousers,
 // arm skin inside the sleeve, collar over the neck.
 const levels=[new Float32Array(count*3),new Float32Array(count*3)];
 for(let i=0;i<count*3;i++){levels[0][i]=P[i]+fit[i];levels[1][i]=P[i]+fit[i]+grow[i];}
 const torsoShare=i=>Math.max(0,1-shares[i*8]-shares[i*8+1]-shares[i*8+2]-shares[i*8+3]-neckShare[i]);
 const czOf=y=>{const [,f,b]=sample(tee,y);return (f+b)/2;};
 for(const Q of levels){
  pushOut(Q,count,{
   wall:i=>kind[i]===CLASS.pants&&Q[i*3+1]<1.2,inner:i=>kind[i]===CLASS.tee&&Q[i*3+1]<1.2&&torsoShare(i)>.5,
   frame:(i,o)=>{const y=Q[i*3+1];o.t=y;o.x=Q[i*3];o.z=Q[i*3+2]-czOf(y);},
   apply:(i,k)=>{const cz=czOf(Q[i*3+1]);Q[i*3]*=k;Q[i*3+2]=cz+(Q[i*3+2]-cz)*k;},
   t0:.78,dt:.015,nt:30,gap:.008,outside:true});
  for(const s of ['L','R']){
   const ax=axes['arm'+s],e1=new T.Vector3(0,0,1).cross(ax.u).normalize(),e2=new T.Vector3().crossVectors(ax.u,e1),q=new T.Vector3();
   const local=(i,o)=>{q.set(Q[i*3]-ax.A.x,Q[i*3+1]-ax.A.y,Q[i*3+2]-ax.A.z);const along=q.dot(ax.u);q.addScaledVector(ax.u,-along);o.t=along/ax.L;o.x=q.dot(e1);o.z=q.dot(e2);};
   const arm=s==='L'?0:1;
   pushOut(Q,count,{
    wall:i=>kind[i]===CLASS.tee&&shares[i*8+arm]+shares[i*8+arm+2]>.5,inner:i=>kind[i]===CLASS.skin&&shares[i*8+arm]>.05,
    frame:local,
    apply:(i,k)=>{q.set(Q[i*3]-ax.A.x,Q[i*3+1]-ax.A.y,Q[i*3+2]-ax.A.z);const along=q.dot(ax.u);q.addScaledVector(ax.u,-along).multiplyScalar(k-1);Q[i*3]+=q.x;Q[i*3+1]+=q.y;Q[i*3+2]+=q.z;},
    t0:-.4,dt:.05,nt:30,gap:.006,outside:false});
  }
  {
   const ax=axes.neck,e1=new T.Vector3(1,0,0),e2=new T.Vector3().crossVectors(ax.u,e1).normalize(),q=new T.Vector3();
   const local=(i,o)=>{q.set(Q[i*3]-ax.A.x,Q[i*3+1]-ax.A.y,Q[i*3+2]-ax.A.z);const along=q.dot(ax.u);q.addScaledVector(ax.u,-along);o.t=along/ax.L;o.x=q.dot(e1);o.z=q.dot(e2);};
   const near=i=>{local(i,tmp);return tmp.t>-.9&&tmp.t<.5&&Math.hypot(tmp.x,tmp.z)<.15;};
   pushOut(Q,count,{
    wall:i=>kind[i]===CLASS.skin&&near(i),inner:i=>kind[i]===CLASS.tee&&near(i),
    frame:local,
    apply:(i,k)=>{q.set(Q[i*3]-ax.A.x,Q[i*3+1]-ax.A.y,Q[i*3+2]-ax.A.z);const along=q.dot(ax.u);q.addScaledVector(ax.u,-along).multiplyScalar(k-1);Q[i*3]+=q.x;Q[i*3+1]+=q.y;Q[i*3+2]+=q.z;},
    t0:-.9,dt:.05,nt:28,gap:.003,outside:true});
  }
 }
 for(let i=0;i<count*3;i++){fit[i]=levels[0][i]-P[i];grow[i]=levels[1][i]-levels[0][i];}
 // Back to the mesh frame (directions only).
 const L=new T.Matrix3().setFromMatrix4(inverse),d=new T.Vector3(),indices=[],D0=[],D1=[];
 for(let i=0;i<count;i++){
  if(!kind[i])continue;
  const a=d.set(fit[i*3],fit[i*3+1],fit[i*3+2]).applyMatrix3(L).toArray(),b=d.set(grow[i*3],grow[i*3+1],grow[i*3+2]).applyMatrix3(L).toArray();
  if(Math.abs(a[0])+Math.abs(a[1])+Math.abs(a[2])+Math.abs(b[0])+Math.abs(b[1])+Math.abs(b[2])<1e-7)continue;
  indices.push(i);D0.push(...a);D1.push(...b);
 }
 // Back surface at the rack saddle (shoulder-blade height), for the stowed rifle.
 const blade=torsoTarget(1.32);
 return {base:position,indices:Uint32Array.from(indices),fit:Float32Array.from(D0),grow:Float32Array.from(D1),back:{authored:blade.cb,fitted:blade.b,training:blade.db}};
}

// Smooth normals of the refitted garments and arms: the authored normals only knew the straight tube.
// The change of the welded face normal is added to the authored one, so seams and hems keep their shading.
function normalUpdater(list,source,indices){
 const normal=list[0].geometry.attributes.normal;if(!normal)return null;
 const count=source.count,moved=new Uint8Array(count);for(const i of indices)moved[i]=1;
 const weld=new Uint32Array(count),seen=new Map();
 for(let i=0;i<count;i++){const k=Math.round(source.getX(i)*2e4)+','+Math.round(source.getY(i)*2e4)+','+Math.round(source.getZ(i)*2e4),o=seen.get(k);if(o===undefined){seen.set(k,i);weld[i]=i;}else weld[i]=o;}
 const faces=[];
 for(const m of list){if(!classOf(m.material.name))continue;const x=m.geometry.index;if(!x)continue;for(let n=0;n<x.count;n+=3){const a=x.getX(n),b=x.getX(n+1),c=x.getX(n+2);if(moved[a]||moved[b]||moved[c])faces.push(a,b,c);}}
 const sum=P=>{
  const N=new Float32Array(count*3);
  for(let n=0;n<faces.length;n+=3){
   const [a,b,c]=[faces[n],faces[n+1],faces[n+2]],ax=P.getX(a),ay=P.getY(a),az=P.getZ(a),ux=P.getX(b)-ax,uy=P.getY(b)-ay,uz=P.getZ(b)-az,vx=P.getX(c)-ax,vy=P.getY(c)-ay,vz=P.getZ(c)-az;
   const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
   for(const v of [a,b,c]){const w=weld[v]*3;N[w]+=nx;N[w+1]+=ny;N[w+2]+=nz;}
  }
  for(let i=0;i<count;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l;}
  return N;
 };
 const before=sum(source),authored=normal.clone(),live=normal.clone();
 for(const m of list)m.geometry.setAttribute('normal',live);
 return position=>{
  const now=sum(position);
  for(const i of indices){const w=weld[i]*3,x=authored.getX(i)+now[w]-before[w],y=authored.getY(i)+now[w+1]-before[w+1],z=authored.getZ(i)+now[w+2]-before[w+2],l=Math.hypot(x,y,z)||1;live.setXYZ(i,x/l,y/l,z/l);}
  live.needsUpdate=true;
 };
}

/** Same interface as createAthleticShape: set(progress 0..1), snapshot(), dispose(). */
export function createLyluCivilShape(T,root){
 const meshes=[];root.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.heroAuthoring)meshes.push(o);});
 const groups=new Map();
 for(const m of meshes){const p=m.geometry.attributes.position;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(m);}
 const shapes=[];
 for(const [source,list] of groups){
  if(!list.some(m=>classOf(m.material.name)===CLASS.tee))continue;
  const shape=build(T,list);if(!shape)continue;
  shape.position=source.clone();shape.position.setUsage(T.DynamicDrawUsage);
  for(const m of list){m.geometry.setAttribute('position',shape.position);m.geometry.boundingBox=null;m.geometry.boundingSphere=null;}
  shape.relight=normalUpdater(list,source,shape.indices);shapes.push(shape);
 }
 let progress=-1;
 function set(next){
  const level=Math.min(1,Math.max(0,Number(next)||0));
  if(level===progress)return;progress=level;
  for(const {base,indices,fit,grow,position,relight} of shapes){
   for(let j=0;j<indices.length;j++){
    const i=indices[j],k=j*3;
    position.setXYZ(i,base.getX(i)+fit[k]+grow[k]*level,base.getY(i)+fit[k+1]+grow[k+1]*level,base.getZ(i)+fit[k+2]+grow[k+2]*level);
   }
   position.needsUpdate=true;relight?.(position);
  }
 }
 // Gameplay faces -Z, so the bind-frame back (-Z) is +Z there: a flatter back brings the rack closer.
 const backShift=(level=Math.max(0,progress))=>{const b=shapes[0]?.back;return b?-((b.fitted+b.training*level)-b.authored):0;};
 return {set,backShift,fitted:shapes.length>0,snapshot:()=>({progress:Math.max(0,progress),vertices:shapes.reduce((n,s)=>n+s.indices.length,0),fitted:shapes.length>0}),dispose(){}};
}
