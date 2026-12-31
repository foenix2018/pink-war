/** Les Sables muets, la mine : sas d'ORDRE, badge et commandes. Le décor vient de Blender (m21-decor.js), ses collisions de m21-solides.js. */
export const MINE_CARD=Object.freeze({x:10.9,z:9.55});
export const MINE_GATE=Object.freeze({x:0,z:31.18});
// Badge technique : carte aux coins arrondis, fente, clip de métal et cordon, posée à plat sur le registre.
function badgeTechnique(T){
 const g=new T.Group(),c=document.createElement('canvas');c.width=192;c.height=288;const p=c.getContext('2d');
 p.fillStyle='#d9d4c6';p.fillRect(0,0,192,288);p.fillStyle='#b3701f';p.fillRect(0,0,192,58);p.fillStyle='#1b1d20';p.font='bold 26px Arial';p.textAlign='center';p.fillText('MINE DES SABLES',96,39,172);
 p.fillStyle='#77716a';p.fillRect(52,78,88,104);p.fillStyle='#4a4642';p.beginPath();p.arc(96,116,22,0,7);p.fill();p.fillRect(66,144,60,38);p.fillStyle='#1b1d20';p.font='bold 25px Arial';p.fillText('TECHNIQUE',96,216);p.font='19px Arial';p.fillText('PORTE OUEST',96,244);for(let i=0;i<26;i++)p.fillRect(24+i*5.6,256,i%3?2:4,20);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const w=.061,h=.092,r=.009,f=new T.Shape();f.moveTo(-w+r,-h);f.lineTo(w-r,-h);f.quadraticCurveTo(w,-h,w,-h+r);f.lineTo(w,h-r);f.quadraticCurveTo(w,h,w-r,h);f.lineTo(-w+r,h);f.quadraticCurveTo(-w,h,-w,h-r);f.lineTo(-w,-h+r);f.quadraticCurveTo(-w,-h,-w+r,-h);
 const geo=new T.ExtrudeGeometry(f,{depth:.0022,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0008,bevelSegments:2,curveSegments:6}),uv=geo.attributes.uv,q=geo.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(q.getX(i)+w)/(2*w),(q.getY(i)+h)/(2*h));
 const carte=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.38,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.05}));carte.rotation.x=-Math.PI/2;g.add(carte);
 const courbe=new T.CatmullRomCurve3([[0,.004,-.09],[.03,.006,-.13],[.09,.004,-.12],[.12,.004,-.03],[.08,.004,.05],[.105,.004,.12],[.03,.004,.16],[-.05,.004,.13],[-.09,.004,.04],[-.10,.005,-.06],[-.05,.006,-.13],[0,.004,-.09]].map(v=>new T.Vector3(...v)));
 g.add(new T.Mesh(new T.TubeGeometry(courbe,64,.0026,6),new T.MeshStandardMaterial({color:0x7d2a22,roughness:.9})));
 g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-.012,.006,-.078],[-.010,.008,-.098],[.010,.008,-.098],[.012,.006,-.078]].map(v=>new T.Vector3(...v))),12,.0018,6),new T.MeshStandardMaterial({color:0xb9bdc2,roughness:.3,metalness:.9})));
 return g;
}
export function buildMine(T,scene){
 const group=new T.Group(),badge=badgeTechnique(T);group.name='Les Sables muets · Mine';badge.name='Badge technique';badge.position.set(11.49,1.072,9.40);badge.rotation.y=-.19;group.add(badge);scene.add(group);
 // Dormants du sas, de part et d'autre du passage ; les vantaux glissent dedans.
 const solids=[-1,1].map(a=>({x:a*1.76,z:31.52,hx:.38,hz:.29,height:3.2,y:0,surface:'metal',noMantle:true}));
 const gateCollider={x:0,z:31.37,hx:1.074,hz:.23,height:2.91,y:0,surface:'metal',noMantle:true};
 let want=false,opening=0;
 return {group,solids,gateCollider,setGate(on,instant=false){want=!!on;if(instant)opening=Number(want);},
  animate(dt){const d=Number(want)-opening;if(Math.abs(d)<1e-4)return;opening+=Math.sign(d)*Math.min(Math.abs(d),dt*.68);},
  /** Part d'ouverture du sas, de 0 à 1 : les vantaux modelés la suivent. */
  get ouverture(){return opening;},get clear(){return opening>.94;},takeBadge(taken){badge.visible=!taken;},stats:{colliders:solids.length}};
}
