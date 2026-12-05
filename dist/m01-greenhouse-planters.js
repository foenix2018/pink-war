import {Assembly, limb, matrix} from './geo.js';
import {basinPlane,profileStrips} from './m01-greenhouse-basin.js';

// Initial model for the four greenhouse beds: taper, drainage plinth and coping.
export function greenhousePlanterProfile({hx,hz,height:h},corners=.12){
  const ring=(y,δ,c=corners)=>({y,points:[
    [-hx+δ+c,-hz+δ],[hx-δ-c,-hz+δ],[hx-δ,-hz+δ+c],[hx-δ,hz-δ-c],
    [hx-δ-c,hz-δ],[-hx+δ+c,hz-δ],[-hx+δ,hz-δ-c],[-hx+δ,-hz+δ+c]
  ]});
  return {
    shell:[ring(.015,.083),ring(.096,.083),ring(.123,.047),ring(h-.083,.025)],
    rim:[ring(h-.083,.025),ring(h-.056,0),ring(h,0),ring(h,.187),ring(h-.067,.208)],
    soil:ring(h-.19,.222),
  };
}

export function createGreenhousePlanters(T,root,{M,low=false}){
  const a=new Assembly();
  function add(g,m,transform){
    a.add(g,m,transform,!low);
    g.dispose();
  }
  function dress(o){
    const p=greenhousePlanterProfile(o),{x,z,hx,hz,height:h}=o,at=matrix([x,0,z]);
    const rings=list=>list.map(r=>[r.y,r.points]);
    add(profileStrips(T,rings(p.shell),1.25),M.concrete,at);
    add(profileStrips(T,rings(p.rim),.71),M.plate,at);
    add(profileStrips(T,rings([p.rim.at(-1),p.soil]),.69),M.plate,at);
    add(basinPlane(T,p.soil.points,p.soil.y),M.soil,at);
    const pipeL=z-hz+.37,pipeR=z+hz-.37,pipeY=h-.115;
    for(const side of [-1,1]){
      const px=x+side*(hx-.41);
      add(limb([px,pipeY,pipeL],[px,pipeY,pipeR],.020,.020,8),M.dark,null);
      for(const end of [pipeL,pipeR]){
        const d=new T.CylinderGeometry(.032,.032,.060,low?8:12);
        add(d,M.steel,matrix([px,pipeY,end],[Math.PI/2,0,0]));
      }
      for(const offset of [-.42,0,.42]){
        const pz=z+offset*hz;
        add(limb([px,pipeY,pz],[px,pipeY-.055,pz],.013,.011,6),M.steel,null);
      }
    }
    const px=x+(hx-.41)*(x<28?1:-1);
    add(limb([px,pipeY,pipeL+.15],[px,pipeY+.072,pipeL+.15],.024,.020,8),M.steel,null);
    add(new T.BoxGeometry(.152,.028,.041),M.red,matrix([px,pipeY+.074,pipeL+.15],[0,.58,0]));
  }
  function finish(){
    const meshes=a.build(root,{name:'M01 / Bacs de culture : socles, margelles et irrigation'});
    for(const item of a.items)item.geometry.dispose();
    a.items.length=0;
    return meshes;
  }
  return {dress,finish};
}
