// Portal canopies are separate from the moving leaves and share the enclosure's
// indexed batch. Both halves start clear of the full vertical sweep of the gate.
const S=350/1505;
const profiles=[
 {name:'Traverse de descente',reach:1.55,joint:0x8b7f75,body:0x666064},
 {name:'Plafond du sas de sécurité',reach:1.77,joint:0x858897,body:0x67636c},
 {name:'Sortie de l’atelier',reach:1.69,joint:0x879098,body:0x68676e},
 {name:'Déflecteur du réseau thermique',reach:1.95,joint:0x8e8072,body:0x696163},
 {name:'Linteau du puits',reach:1.62,joint:0x808594,body:0x656773},
 {name:'Auvent de l’arène',reach:1.84,joint:0x8d7b85,body:0x695f6a},
 {name:'Auvent du monte-charge',reach:1.54,joint:0x858991,body:0x666871},
];
export function emitCreusetCanopy(gate,i,wh,emit,low){
 const {u,v,w,axis}=gate,P=profiles[i],half=w*S*.5,base=wh(u,v);
 // x is cross-passage and z is along the gate's travel corridor.
 const plan=(x,z)=>axis==='v'?[u+z/S,v-x/S]:[u+x/S,v+z/S];
 const pt=(x,z,h)=>{const a=plan(x,z);return [...a,Math.max(base,wh(...a))+h];};
 const block=(x,z,wide,deep,a,b,cap,side)=>{
  const X=x-wide*.5,U=x+wide*.5,L=z-deep*.5,R=z+deep*.5;
  const p=pt(X,L,a),q=pt(U,L,a),r=pt(U,R,a),s=pt(X,R,a);
  const A=pt(X,L,b),B=pt(U,L,b),C=pt(U,R,b),D=pt(X,R,b);
  emit([p,q,r,s],cap);emit([A,D,C,B],side);
  for(const f of [[p,A,B,q],[q,B,C,r],[r,C,D,s],[s,D,A,p]])emit(f,side);
 };
 // On the workshop-to-foundry canopy the tiny tabs and captive bolt heads
 // are already seated inside the larger soffit panels. Render only their
 // exposed undersides; the neighboring canopies use their original solids.
 const exposed=(x,z,wide,deep,a,b,cap,side)=>{
  if(i!==2){block(x,z,wide,deep,a,b,cap,side);return;}
  const X=x-wide*.5,U=x+wide*.5,L=z-deep*.5,R=z+deep*.5;
  emit([pt(X,L,a),pt(U,L,a),pt(U,R,a),pt(X,R,a)],cap);
 };
 for(const s of [-1,1]){
  const near=.55,far=P.reach;
  // Paired carriers sit at the edge of the opening instead of creating false door jambs.
  for(const x of [-half+.13,half-.13]){
   block(x,s*(near+far)/2,.23,far-near,4.87,5.25,P.joint,P.body);
   block(x,s*(far-.26),.34,.42,4.83,5.12,P.joint,0x535159);
  }
  block(0,s*(near+.075),half*2-.08,.15,4.91,5.23,P.joint,P.body);
  block(0,s*(far-.07),half*2-.08,.14,4.92,5.19,P.joint,P.body);
  const boards=low?3:5;
  for(let k=0;k<boards;k++){
   const width=(2*half-.48)/boards, x=(k+.5)*width-half+.24;
   block(x,s*(near+far)/2,width-.048,far-near-.23,5.01,5.13,k%2?P.body:0x5d5b64,0x55545d);
  }
  // Individually recessed service strips; no extra lights or environment maps.
  for(const k of [-.65,.65]){
   const x=k*half;
   block(x,s*(near+far)/2,.34,far-near-.25,4.97,5.055,0x45454e,P.body);
   for(let j=0;j<(low?3:5);j++){
    const z=s*(near+.22+j*(far-near-.44)/(low?2:4));
    exposed(x,z,.37,.042,4.955,4.992,P.joint,P.body);
   }
  }
  block(0,s*(near+far)/2,.52,.45,4.968,5.055,P.joint,P.body);
  if(!low)for(const x of [-.19,.19])for(const z of [-.15,.15])
   exposed(x,s*(near+far)/2+z,.05,.05,4.953,4.983,0xa39ca0,P.body);
 }
 return {name:P.name,near:.55,reach:P.reach,half};
}
