// The PINK fracture is a split in the air with branches and drifting sparks.
// This spectacle keeps the original story location and remains walk-through.
export function createM03Fracture(T, low) {
  const root = new T.Group();
  root.name = 'M03 / fracture PINK · déchirure et filaments';
  const contour = [[1,-10],[2.5,-7],[-.8,-4],[1.6,-1],[-2.2,3],[-1.2,5.4],[-3.4,8],[-1,11]];
  const branches = [
    [[-.8,-4],[-4.7,-5.7],[-5.8,-4.9],[-7.6,-6.8]],
    [[1.6,-1],[5,1.3],[5.7,3.8],[8.2,4.2]],
    [[-2.2,3],[-5.5,4.4],[-6.3,6.7],[-8.5,7.2]],
    [[-3.4,8],[.8,9.3],[2.1,11.3]],
    [[2.5,-7],[5.7,-8.5],[7,-9.6]],
  ];
  const additive = (color, opacity) => new T.MeshBasicMaterial({color,toneMapped:false,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
  const bleed = additive(0xff1795,.29), edge=additive(0xff82ce,.76), core=additive(0xffd0ed,.86);
  function seam(points,thickness,material,phase) {
    const path = new T.CatmullRomCurve3(points.map(([x,y],i)=>new T.Vector3(x,y,.4*Math.sin(i+phase))),false,'catmullrom',.16);
    const segments = low ? points.length*3 : points.length*6;
    root.add(new T.Mesh(new T.TubeGeometry(path,segments,thickness,low?4:6,false),material));
    return path;
  }
  seam(contour,.55,bleed,0);
  const spine=seam(contour,.18,edge,.24);
  seam(contour,.061,core,.44);
  const positions=[],indices=[];
  for(const [i,[x,y]]of contour.entries()){
    const width=[.07,.6,1.55,2.4,1.5,1.85,.72,.07][i];
    positions.push(x-width,y, .18*Math.sin(i), x+width*.48,y+.38,-.16*Math.sin(i));
    if(i>0){const k=i*2;indices.push(k-2,k-1,k,k-1,k+1,k);}
  }
  const membrane = new T.BufferGeometry();
  membrane.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  membrane.setIndex(indices);membrane.computeVertexNormals();root.add(new T.Mesh(membrane,bleed));
  branches.slice(0,low?3:branches.length).forEach((list,i)=>seam(list,.083-i*.009,edge,i));
  const dust = new T.BufferGeometry(), particles = new Float32Array((low?29:61)*3);
  const attribute=new T.BufferAttribute(particles,3);attribute.setUsage(T.DynamicDrawUsage);dust.setAttribute('position',attribute);
  const sparks=new T.Points(dust,new T.PointsMaterial({color:0xff9ecb,size:.19,transparent:true,opacity:.67,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));
  sparks.frustumCulled=false;root.add(sparks);
  const p=new T.Vector3();
  return {root,update(t){
    root.rotation.y=.14+Math.sin(t*.19)*.12;
    bleed.opacity=.24+.075*Math.sin(t*1.9);
    edge.opacity=.70+.14*Math.sin(t*4.3);
    for(let i=0;i<particles.length/3;i++){
      const at=(i*.618+t*.035)%1;
      spine.getPoint(at,p);
      particles[i*3]=p.x+Math.sin(i*12.7+t*.62)*(1+i%4);
      particles[i*3+1]=p.y+Math.cos(i*7.9)*.85;
      particles[i*3+2]=p.z+Math.sin(i*5.2+t)*(1+i%3)*.65;
    }
    attribute.needsUpdate=true;
  }};
}
