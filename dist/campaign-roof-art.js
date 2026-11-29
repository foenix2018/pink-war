import {ROOF_THICKNESS} from './campaign-roofs.js';

export function buildCampaignRoofs(T, roofs, {mesh,box,beam,tube,roof,steel,glass,accent,compact}) {
  const outside = roof.clone(), inside = steel.clone();
  outside.side = T.DoubleSide;
  inside.side = T.DoubleSide;
  const panel = (a,b,c,d,material,batches) => {
    if (!batches.has(material)) batches.set(material,{vertices:[],uvs:[],indices:[]});
    const {vertices,uvs,indices} = batches.get(material);
    const offset = vertices.length/3;
    const width = Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/3;
    const height = Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])/3;
    vertices.push(...a,...b,...c,...d);
    uvs.push(0,0,width,0,width,height,0,height);
    indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
  };
  for (const {id,x,z,style,halfWidth,halfDepth,eave,spans} of roofs) {
    const front = z-halfDepth, rear = z+halfDepth;
    const batches = new Map();
    for (const {start:[x1,y1],end:[x2,y2],glazed} of spans) {
      panel([x1,y1,front],[x1,y1,rear],[x2,y2,rear],[x2,y2,front],glazed?glass:outside,batches);
      if (!glazed) panel(
        [x2,y2-ROOF_THICKNESS,front],[x2,y2-ROOF_THICKNESS,rear],
        [x1,y1-ROOF_THICKNESS,rear],[x1,y1-ROOF_THICKNESS,front],inside,batches);
      for (const edge of [front,rear]) {
        beam([x1,y1,edge],[x2,y2,edge],.18,'steel');
        if (y1>eave+.2) beam([x1,eave,edge],[x1,y1,edge],.14,'steel');
      }
      beam([x1,y1+.045,front],[x1,y1+.045,rear],.14,'steel');
      const ribStep = Math.max(compact?7:3,2*halfDepth/(compact?4:8));
      for (let zz=front+ribStep;zz<rear;zz+=ribStep) beam([x1,y1+.035,zz],[x2,y2+.035,zz],.13,'steel');
    }
    for (const [material,{vertices,uvs,indices}] of batches) {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      mesh(geometry,material,0,0,0).name = id+' / toiture '+style;
    }
    for (const side of [-1,1]) {
      beam([x+side*halfWidth,eave-.08,front],[x+side*halfWidth,eave-.08,rear],.18,'steel','cyl');
      for (let zz=front+2;zz<rear;zz+=compact?16:8) {
        box(x+side*(halfWidth-.12),eave-.30,zz,.26,.16,.44,'dark');
        tube([x+side*(halfWidth-.24),eave-.48,zz-.72],[x+side*(halfWidth-.24),eave-.48,zz+.72],accent);
      }
    }
  }
}
