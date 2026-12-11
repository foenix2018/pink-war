// Fixed panels only. Portable props, annex thresholds and routes do not need
// duplicate labels; interaction text remains on the local devices.
export const M20_GATE_SIGNS=Object.freeze({
 'gate-refuge':'SORTIE DU REFUGE',
 'gate-exit':'SAS DE SORTIE',
});
export const M20_GATE_PLATE=Object.freeze({x:0,y:4.56,z:.448,width:1.75,height:.24});
export const M20_MEMORIAL_TEXT='GABRIELLE  ·  CARLA';
export const M20_MEMORIAL_PLATE=Object.freeze({x:0,y:2.707,z:.406,width:2.50,height:.15});

export function mountM20Sign(T,support,title,{x,y,z,width,height}){
 const c=document.createElement('canvas');c.width=512;c.height=64;
 const ctx=c.getContext('2d');ctx.fillStyle='#182127';ctx.fillRect(0,0,c.width,c.height);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 36px system-ui, sans-serif';
 ctx.fillStyle=title===M20_MEMORIAL_TEXT?'#dbcddd':'#e0e9ed';
 ctx.fillText(title,256,33,476);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 const mat=new T.MeshBasicMaterial({map,toneMapped:false});
 const sign=new T.Mesh(new T.PlaneGeometry(width,height),mat);
 sign.name='M20 / repère essentiel / '+title;
 sign.userData.m20Sign=title;sign.position.set(x,y,z);support.add(sign);
 return sign;
}
