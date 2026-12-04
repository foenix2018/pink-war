// The hinged plate on platform B is supported by a low frame and folded on
// grade from the real station floor to the train sill. Rendering and footsteps
// share this one profile. No collision boxes are projected past the taper.
const q=Object.freeze;
export const M03_LOADING_RAMP=q({x1:78,x2:82,trainZ:-94.35,hingeZ:-93.48,footZ:-91.44,head:.42,foot:.028});
const R=M03_LOADING_RAMP;
// Quayside stretcher lift, parked at coach floor height. The working ramp
// remains at platform height; the other half of the head stays walkable.
export const M03_STRETCHER_LIFT=q({
 coachX:76, x:78.96, x1:78.04, x2:79.88, z1:-94.5, z2:-93.16,
 base:.42, sill:1.06, hullTop:2.08
});

export const M03_LOADING_FLOORS=q([
 q({id:'m03-ramp-platform-b',x1:R.x1,x2:R.x2,z1:R.trainZ,z2:R.hingeZ,height:R.head,surface:'metal'}),
 q({id:'m03-ramp-taper-b',x1:R.x1,x2:R.x2,z1:R.hingeZ,z2:R.footZ,ramp:'z',from:R.head,to:R.foot,surface:'metal'})
]);
export function m03LoadingHeight(z){
 if(z<R.trainZ||z>R.footZ)return null;
 if(z<=R.hingeZ)return R.head;
 return R.head+(R.foot-R.head)*(z-R.hingeZ)/(R.footZ-R.hingeZ);
}

export function createM03LoadingRamp(T,root,M,{low=false}={}){
 const group=new T.Group();group.name='M03 / rampe articulée du train sanitaire';root.add(group);
 const P=[],indices=[],uv=[];
 const quad=(...ps)=>{const a=P.length/3;for(const p of ps){P.push(...p);uv.push(p[0]/1.8,p[2]/1.8);}indices.push(a,a+1,a+2,a,a+2,a+3);};
 const sections=[R.trainZ,R.hingeZ,R.footZ];
 for(let i=0;i<sections.length-1;i++){
  const a=sections[i],b=sections[i+1],A=m03LoadingHeight(a),B=m03LoadingHeight(b),x=R.x1,X=R.x2;
  quad([x,B,b],[X,B,b],[X,A,a],[x,A,a]);
  quad([x,.013,b],[x,B,b],[x,A,a],[x,.013,a]);
  quad([X,.013,a],[X,A,a],[X,B,b],[X,.013,b]);
  if(!i)quad([x,.013,a],[x,A,a],[X,A,a],[X,.013,a]);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 const grip=M.galva.clone();grip.name='métal galvanisé antidérapant du quai';grip.metalness=.44;grip.roughness=.78;
 const deck=new T.Mesh(g,grip);deck.receiveShadow=true;group.add(deck);
 // One shared batch for the anti-slip bars bonded to the plate.
 const rods=new T.BoxGeometry(R.x2-R.x1-.44,.008,.040),N=low?10:17;
 const bars=new T.InstancedMesh(rods,M.dark,N);const matrix=new T.Matrix4(),p=new T.Vector3(),quat=new T.Quaternion(),scale=new T.Vector3(1,1,1);
 const angle=Math.atan2(R.head-R.foot,R.footZ-R.hingeZ);
 for(let i=0;i<N;i++){const z=R.trainZ+.10+(R.footZ-R.trainZ-.22)*i/(N-1);
  quat.setFromAxisAngle(new T.Vector3(1,0,0),z>R.hingeZ?angle:0);
  bars.setMatrixAt(i,matrix.compose(p.set((R.x1+R.x2)/2,m03LoadingHeight(z)+.004,z),quat,scale));
 }
 bars.computeBoundingSphere();bars.receiveShadow=true;group.add(bars);
 const hinge=new T.Mesh(new T.CylinderGeometry(.075,.075,R.x2-R.x1+.1,low?7:13),M.dark);
 hinge.rotation.z=Math.PI/2;hinge.position.set((R.x1+R.x2)/2,R.head-.041,R.hingeZ);group.add(hinge);
 const edge=new T.InstancedMesh(new T.CylinderGeometry(.044,.044,.014,low?5:9),M.yellow,12);
 for(let i=0;i<12;i++){
  const z=R.trainZ+.16+.44*Math.floor(i/2),x=i%2?R.x2-.091:R.x1+.091;
  quat.setFromAxisAngle(new T.Vector3(1,0,0),z>R.hingeZ?angle:0);
  edge.setMatrixAt(i,matrix.compose(p.set(x,m03LoadingHeight(z)+.008,z),quat,scale));
 }
 edge.computeBoundingSphere();group.add(edge);
 return group;
}
