import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Mounted on the two ends of each retaining wing and the cheeks of the
// railway portal. Each aim point is inside Vesper, below the fixture.
export const perimeterProjectors=Object.freeze([
  ['Angle sud-ouest',[-54.52,3.54,14.4],[-1,0,0],[-46.5,.04,10.8]],
  ['Angle sud-est',[57.52,3.54,14.4],[1,0,0],[49.5,.04,10.8]],
  ['Angle nord-ouest',[-54.52,3.54,-219],[-1,0,0],[-46.5,.04,-216]],
  ['Angle nord-est',[57.52,3.54,-219],[1,0,0],[49.5,.04,-216]],
  ['Portail ouest',[-15.46,3.9,-226.12],[0,0,-1],[-13.2,.06,-218.2]],
  ['Portail est',[8.76,3.9,-226.12],[0,0,-1],[6.5,.06,-218.2]]
]);

export function createM03PerimeterLights(T,scene){
  const rig=new T.Group();
  rig.name='Vesper / projecteurs de soutènement';
  const housing=new T.MeshStandardMaterial({color:0x3c4748,roughness:.65,metalness:.27});
  const hood=new T.MeshStandardMaterial({color:0x181d22,roughness:.77,metalness:.22});
  const metal=new T.MeshStandardMaterial({color:0x687474,roughness:.46,metalness:.64});
  const lens=new T.MeshStandardMaterial({color:0x9a714c,roughness:.26,emissive:0xffb066,emissiveIntensity:1.75});
  const at=(g,x,y,z)=>g.translate(x,y,z);
  const plate=(w,h,d,x=0,y=0,z=0)=>at(new T.BoxGeometry(w,h,d),x,y,z);
  function bevel(w,h,d,z){
    const x=w/2,y=h/2,c=.032;
    const s=new T.Shape();
    s.moveTo(-x+c,-y);for(const [a,b] of [[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c],[-x+c,-y]])s.lineTo(a,b);
    return at(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.014,bevelSize:.014,bevelSegments:1,steps:1}),0,0,z);
  }
  function batch(pieces){
    const shapes=pieces.map(g=>g.index?g.toNonIndexed():g);
    const geometry=mergeGeometries(shapes);geometry.computeBoundingSphere();
    for(const g of new Set([...pieces,...shapes]))g.dispose();
    return geometry;
  }
  const bolts=(size,z)=>[-1,1].flatMap(x=>[-1,1].map(y=>
    at(new T.CylinderGeometry(size,size,.024,6).rotateX(Math.PI/2),x*.083,y*.108,z)));
  const mountGeo=batch([bevel(.23,.29,.061,0),plate(.105,.102,.58,0,-.013,.27),
    plate(.042,.23,.291,-.235,-.035,.52),plate(.042,.23,.291,.235,-.035,.52), ...bolts(.019,.077)]);
  const caseGeo=batch([bevel(.44,.292,.138,-.114),
    ...Array.from({length:6},(_,i)=>plate(.029,.213,.046,(i-2.5)*.060,0,-.151))]);
  const visorGeo=batch([plate(.445,.041,.134,0,.131,.077),plate(.44,.025,.048,0,-.13,.052),
    ...[-1,1].map(s=>plate(.031,.252,.069,s*.21,0,.065))]);
  const ledGeo=bevel(.358,.206,.014,.025);
  const forward=new T.Vector3(0,0,1);
  const shots=perimeterProjectors.map(([name,xyz,outward,aim])=>{
    const base=new T.Vector3(...xyz);
    const inward=new T.Vector3(...outward).negate();
    const origin=base.clone().addScaledVector(inward,.58);
    const target=new T.Vector3(...aim);
    const anchor=new T.Mesh(mountGeo,metal);
    anchor.name=name+' / platine et étrier';
    anchor.position.copy(base);anchor.quaternion.setFromUnitVectors(forward,inward);
    rig.add(anchor);
    const head=new T.Group();head.name=name+' / projecteur';
    head.position.copy(origin);
    head.quaternion.setFromUnitVectors(forward,target.clone().sub(origin).normalize());
    head.add(new T.Mesh(caseGeo,housing),new T.Mesh(visorGeo,hood),new T.Mesh(ledGeo,lens));rig.add(head);
    return {name,origin:origin.clone().addScaledVector(target.clone().sub(origin).normalize(),.11),target};
  });
  const lamp=new T.SpotLight(0xffc186,0,15,.47,.72,2);
  lamp.name='Vesper / projecteur local';
  lamp.castShadow=false;
  scene.add(rig,lamp,lamp.target);
  let picked=null;
  function update(view){
    let nearest=null,dist=Infinity;
    for(const s of shots){
      const d=(s.origin.x-view.x)**2+(s.origin.z-view.z)**2;
      if(d<dist){dist=d;nearest=s;}
    }
    const intensity=78*(1-T.MathUtils.smoothstep(dist,19**2,27**2));
    lamp.intensity=intensity;
    if(intensity&&picked!==nearest){
      picked=nearest;lamp.position.copy(nearest.origin);lamp.target.position.copy(nearest.target);
    }
  }
  return {update,stats:()=>({count:shots.length,lit:lamp.intensity>0?picked?.name:null})};
}
