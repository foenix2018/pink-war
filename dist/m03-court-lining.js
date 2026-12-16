import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

// Flush finishing within the existing shell, never in the door openings.
export function makeM03CourtLining(T,{compact=false}={}) {
  const root=new T.Group();
  root.name='M03 / doublages de cour';
  const bins={},pal={seam:[0x344550,.79,.27],trim:[0x64717a,.63,.54],joint:[0x242c32,.83,.21]};
  const b=(m,x,y,z,w,h,d)=>{(bins[m]??=[]).push(new T.BoxGeometry(w,h,d).translate(x,y,z));};
  // Ceiling cassette separation under the roof, with irregular panel widths.
  for(const x of [34.14,35.17,36.28]){
    b('seam',x,2.733,-23.53,.022,.018,2.71);
    for(const z of [-24.68,-22.39]) b('trim',x,2.721,z,.063,.029,.109);
  }
  for(const z of [-24.78,-22.26])b('trim',35.30,2.728,z,3.98,.039,.061);
  b('seam',35.88,2.737,-23.44,2.79,.019,.016);
  // Wall sheet returns and separation ribs: direction matches folded edges.
  for(const x of [34.19,35.36,36.49]){
    for(const z of [-22.167,-24.926]){
      b('seam',x,1.53,z,.026,2.37,.018);
      if(!compact)for(const y of [.496,2.32])b('trim',x+.033,y,z+(z<-23?.013:-.013),.028,.028,.017);
    }
  }
  for(const z of [-22.68,-23.54,-24.47])
    b('joint',37.283,1.53,z,.024,2.40,.028);
  // Ceiling joints in the two existing modules. No posts, cables or
  // hardware enter their sliding rails or approach lane.
  for(const s of [-1,1]){
    for(const x of [44.8,46.94,48.66])
      b('seam',x,2.978,-19.4+s*3.25,.029,.022,4.24);
    for(const z of [-1.97,1.97])
      b('trim',47.04,2.974,-19.4+s*3.25+z,6.32,.040,.072);
  }
  for(const [id,pieces] of Object.entries(bins)){
    const [color,roughness,metalness]=pal[id],m=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({color,roughness,metalness}));
    m.name='Assemblage de tôle / '+id;m.receiveShadow=true;root.add(m);
    for(const g of pieces)g.dispose();
  }
  return root;
}
