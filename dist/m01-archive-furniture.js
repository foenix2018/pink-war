// Archives végétales: public counter and conservator's desk, modelled within
// the existing furniture footprints. Merge by material for WebGPU and WebGL.
import {Assembly, limb, matrix} from './geo.js';

export function createArchiveFurniture(T, root, M, low) {
  const parts = new Assembly();
  function add(g, m, transform) {
    parts.add(g, m, transform, !low);
    g.dispose();
  }
  function slab(m, x, z, y, h, outline) {
    const s = new T.Shape();
    outline.forEach(([u,v],i) => i ? s.lineTo(u,-v) : s.moveTo(u,-v));
    s.closePath();
    add(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}), m,
      matrix([x,y,z],[-Math.PI/2,0,0]));
  }
  function rod(m,a,b,r1,r2=r1) {
    add(limb(a,b,r1,r2,low?6:9),m);
  }
  function softRect(w,d,c) {
    return [[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]];
  }
  function reception({x,z,hx,hz,height:h}) {
    // Faceted bowed public edge, straight staff edge and inset brass toe rail.
    const edge=(w,d)=>[[-w+.12,-d],[w-.12,-d],[w,-d+.12],[w,d-.24],
      [w*.78,d-.085],[w*.43,d],[-w*.43,d],[-w*.78,d-.085],[-w,d-.24],[-w,-d+.12]];
    slab(M.dark,x,z,.025,.13,edge(hx-.10,hz-.09));
    slab(M.woodDark,x,z,.155,h-.255,edge(hx-.046,hz-.046));
    slab(M.wood,x,z,h-.10,.075,edge(hx-.008,hz-.008));
    slab(M.stone,x,z,h-.025,.075,edge(hx,hz));
    const path=edge(hx-.043,hz-.044);
    for(let i=3;i<8;i++){
      const a=path[i],b=path[i+1];
      rod(M.steel,[x+a[0],.22,z+a[1]],[x+b[0],.22,z+b[1]],.011);
      rod(M.cyan,[x+a[0],h-.040,z+a[1]],[x+b[0],h-.040,z+b[1]],.006);
      for(const t of [.18,.52,.86]){
        const u=T.MathUtils.lerp(a[0],b[0],t),v=T.MathUtils.lerp(a[1],b[1],t);
        rod(M.wood,[x+u,.24,z+v],[x+u,.91,z+v],.019,.025);
      }
    }
    // Accessible document tray, supported by the stone worktop.
    slab(M.woodDark,x+hx*.61,z-.10,h+.05,.022,softRect(.29,.176,.045));
    slab(M.paper,x+hx*.61,z-.10,h+.072,.014,softRect(.23,.132,.025));
  }
  function desk({x,z,hx,hz,height:h}) {
    // Open knee bay and swept trestles instead of two full-height planks.
    slab(M.woodDark,x,z,h-.083,.045,softRect(hx-.019,hz-.012,.15));
    slab(M.wood,x,z,h-.038,.038,softRect(hx,hz,.16));
    for(const side of [-1,1]){
      const xx=x+side*(hx-.25), inside=x+side*(hx-.43);
      for(const zz of [z-.38,z+.38]){
        rod(M.steel,[xx,.045,zz],[inside,h-.075,z+(zz-z)*.73],.039,.054);
        rod(M.dark,[xx,.01,zz],[xx,.05,zz],.05);
      }
      rod(M.steel,[xx,.19,z-.36],[xx,.19,z+.36],.021);
    }
    rod(M.steel,[x-hx+.25,.22,z-.38],[x+hx-.25,.22,z-.38],.024);
    const trayX=x+hx*.58;
    slab(M.woodDark,trayX,z,h-.26,.17,softRect(.33,.44,.037));
    rod(M.steel,[trayX-.12,h-.167,z+.427],[trayX+.12,h-.167,z+.427],.012);
    slab(M.fabric,x-.30,z+.07,h,.008,softRect(.42,.27,.055));
    slab(M.paper,x-.37,z+.10,h+.008,.017,softRect(.24,.17,.020));
  }
  function finish() {
    const meshes=parts.build(root,{name:'M01 / Mobilier des Archives · maillages fusionnés'});
    for(const item of parts.items)item.geometry.dispose();
    parts.items.length=0;
    return meshes;
  }
  return {reception,desk,finish};
}
