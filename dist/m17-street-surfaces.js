export const STREET_PAVE_CHARTS=Object.freeze({
 'Pavés continus Vesper nord':Object.freeze({key:'nord',x1:-156,x2:-134,z1:-25,z2:148}),
 'Pavés continus Vesper est':Object.freeze({key:'est',x1:-145,x2:-47,z1:20,z2:70}),
});
export function streetPaveUV(chart,x,z){
 return [(x-chart.x1)/(chart.x2-chart.x1),(z-chart.z1)/(chart.z2-chart.z1)];
}
export function mapM17StreetPaving(T,g,chart){
 const a=g.attributes.position;const uv=new Float32Array(a.count*2);
 for(let i=0;i<a.count;i++)uv.set(streetPaveUV(chart,a.getX(i),a.getZ(i)),i*2);
 g.setAttribute('uv',new T.BufferAttribute(uv,2));
 return g;
}
