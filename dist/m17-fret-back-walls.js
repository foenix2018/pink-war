// Exposed rear returns of the authored Galerie-Gare to Carrefour block.
// The existing collision hulls already occupy these exact, unplayable footprints.
const rows=[
 {face:-122,rear:-128,out:-1,spans:[[32,47.9375,5],[47.9375,60.6875,4],[60.6875,76.625,5],[76.625,83,2]]},
 {face:-108,rear:-102,out:1,spans:[[32,41.5625,3],[41.5625,54.3125,4],[54.3125,67.0625,4],[67.0625,79.8125,4],[79.8125,83,1]]}
];
export const FREIGHT_REAR_WALLS=Object.freeze(rows.map(r=>Object.freeze(r)));
const EAVE=13.45, RIDGE=16.85, STORY=3.05;
export function freightRearGeometry(){
 const out={stone:[],reveal:[],glass:[]};
 const q=(m,a,b,c,d)=>out[m].push(...a,...b,...c,...a,...c,...d);
 for(const {face,rear,out:side,spans} of rows){
  const put=(mat,a,b,lo,hi,z=rear)=>q(mat,[a,lo,z],[b,lo,z],[b,hi,z],[a,hi,z]);
  const turn=(m,x,lo,hi,z1,z2)=>q(m,[x,lo,z1],[x,lo,z2],[x,hi,z2],[x,hi,z1]);
  for(const [a,b,n] of spans){
   put('stone',a,b,0,4.3);
   put('stone',a,b,EAVE,RIDGE);
   for(let f=0;f<3;f++){
    const y=4.3+f*STORY,lo=y+.78,hi=y+2.32;
    put('stone',a,b,y,lo);put('stone',a,b,hi,y+STORY);
    for(let i=0;i<n;i++){
     const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n;
     const c=(l+r)/2,fat=.57+((i+f)%3)*.10;
     const x=c-fat,xx=c+fat,inner=rear-side*.13;
     put('stone',l,x,lo,hi);put('stone',xx,r,lo,hi);
     put('glass',x,xx,lo,hi,inner);
     turn('reveal',x,lo,hi,rear,inner);turn('reveal',xx,lo,hi,rear,inner);
     q('stone',[x,lo,rear],[xx,lo,rear],[xx,lo,inner],[x,lo,inner]);
     q('reveal',[x,hi,rear],[xx,hi,rear],[xx,hi,inner],[x,hi,inner]);
    }
   }
  }
  for(const x of [32,83]){
   const e=face-side*.20,k=face+side*1.7,y=EAVE+.30,sign=x===32?-1:1;
   let a=Math.min(face,rear),b=Math.max(face,rear);
   const inner=x-sign*.15;
   turn('reveal',x,0,.58,a,b);
   turn('stone',x,.58,4.3,a,b);
   for(let f=0;f<3;f++){
    const g=4.3+f*STORY,lo=g+.87,hi=g+2.35;
    turn('stone',x,g,lo,a,b);turn('stone',x,hi,g+STORY,a,b);
    let at=a;
    for(const offset of [1.73,4.22]){
     const z=a+offset,fat=.50+(f%2)*.08;
     const l=z-fat,r=z+fat;
     turn('stone',x,lo,hi,at,l);
     turn('glass',inner,lo,hi,l,r);
     q('reveal',[x,lo,l],[inner,lo,l],[inner,hi,l],[x,hi,l]);
     q('reveal',[x,lo,r],[inner,lo,r],[inner,hi,r],[x,hi,r]);
     q('stone',[x,lo,l],[x,lo,r],[inner,lo,r],[inner,lo,l]);
     q('reveal',[x,hi,l],[x,hi,r],[inner,hi,r],[inner,hi,l]);
     q('stone',[x,g+.76,l-.10],[x+sign*.16,g+.76,l-.10],
        [x+sign*.16,g+.76,r+.10],[x,g+.76,r+.10]);
     at=r;
    }
    turn('stone',x,lo,hi,at,b);
    const cornice=g+STORY-.065;
    q('stone',[x,cornice,a],[x+sign*.084,cornice,a],
       [x+sign*.084,cornice,b],[x,cornice,b]);
   }
   turn('stone',x,EAVE,RIDGE,k,rear);
   q('stone',[x,EAVE,e],[x,EAVE,k],[x,RIDGE,k],[x,y,e]);
  }

 }
 return out;
}
export function attachFreightRearWalls(T,group){
 const geometry=freightRearGeometry();
 for(const [name,data] of Object.entries(geometry)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.computeVertexNormals();
  // Broad, site-specific patina; there is no repeated wall image on these returns.
  const c=[];
  for(let i=0;i<data.length;i+=3){
   const [x,y,z]=data.slice(i,i+3);
   const v=.88+.093*Math.sin(x*.408+z*.156+y*.68)+.047*Math.sin(y*.98+x*.77)-.15*Math.exp(-y*.76);
   c.push(v,v*.986,v*.965);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  const m=new T.MeshStandardMaterial({name:'Fret · '+name,vertexColors:true,
    color:name==='glass'?0x394358:name==='reveal'?0x81796a:0xb1a695,side:T.DoubleSide,
    roughness:name==='glass'?.42:.95,metalness:name==='glass'?.14:0});
  const o=new T.Mesh(g,m);o.name='Retours construits / gare de fret / '+name;
  o.receiveShadow=true;o.castShadow=true;o.userData.ownsFreightRearWall=true;group.add(o);
  group.userData.triangles=(group.userData.triangles||0)+data.length/9;
 }
}
