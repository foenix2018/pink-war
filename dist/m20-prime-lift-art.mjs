/** Authored Pink Wars lift, rendered from the campaign's only movement state. */
export const PRIME_LIFT_ART_LAYOUT=Object.freeze({
 x:145,z:-51.2,top:12,bottom:-19,upperZ:-48.3,lowerZ:-54.15,
 shaftWidth:4.8,platformWidth:3.78,openingWidth:3.14,doorHeight:2.98
});
const ratio=n=>Number.isFinite(n)?Math.min(1,Math.max(0,n)):0;
export function makePrimeLiftArt(T,scene,layout={},options={}){
 const L={...PRIME_LIFT_ART_LAYOUT,...layout};
 if(!(L.top>L.bottom&&L.upperZ>L.z&&L.lowerZ<L.z&&L.shaftWidth>L.platformWidth&&L.platformWidth>L.openingWidth))throw Error('Géométrie du monte-charge incohérente');
 const root=new T.Group();root.name='N20 · Monte-charge des profondeurs';root.position.set(L.x,0,L.z);scene.add(root);
 const grp=(parent,name)=>{const g=new T.Group();g.name=name;parent.add(g);return g;};
 const metal=(color,roughness=.55,metalness=.5)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const matte=metal(0x171c28,.68,.21),steel=metal(0x36434f,.45,.58),dark=metal(0x232b34,.78,.28),rubber=metal(0x151b21,.95,.03),trim=metal(0x83939f,.39,.69);
 const red=new T.MeshBasicMaterial({color:0xfd507f,toneMapped:false}),blue=new T.MeshBasicMaterial({color:0x83deff,toneMapped:false}),yellow=new T.MeshBasicMaterial({color:0xffae5f,toneMapped:false});
 const box=(parent,name,x,y,z,w,h,d,m=steel)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);parent.add(o);return o;};
 const loZ=L.lowerZ-L.z,hiZ=L.upperZ-L.z,depth=hiZ-loZ,midZ=(loZ+hiZ)/2;
 const lowPort=L.bottom,highPort=L.top,H=highPort-lowPort,side=L.shaftWidth*.5;
 const shaft=grp(root,'Gaine · parois structurelles');
 const lowerWallH=H-2.95;
 // Through-cab: the north wall has only the upper door; the south wall has only the lower door.
 box(shaft,'Masque sous le palier haut',0,lowPort+(H-.20)*.5-.20,hiZ+.12,L.shaftWidth,H-.20,.23,matte);
 box(shaft,'Masque au-dessus du palier bas',0,lowPort+3.1+(lowerWallH+4.1)*.5,loZ-.12,L.shaftWidth,lowerWallH+4.1,.23,matte);
 for(const sign of [-1,1]){
  box(shaft,'Flanc de gaine',sign*(side+.125),lowPort+H*.5+1.50,midZ,.25,H+5.0,depth+.46,matte);
  for(const z of [loZ+.70,hiZ-.70]){
   box(shaft,'Guide vertical',sign*(side-.105),lowPort+H*.5+1.22,z,.112,H+3.3,.142,trim);
   for(let y=lowPort+.25;y<=highPort+2;y+=3.0)box(shaft,'Bride rivetée',sign*(side-.16),y,z,.31,.16,.29,dark);
   for(const off of [-.26,.24])box(shaft,'Ligne de maintien',sign*(side-.06),lowPort+H*.5+1.5,z+off,.044,H+4.1,.059,rubber);
  }
  for(let y=lowPort+2;y<highPort+4;y+=3.5)box(shaft,'Traverse de raidissement',sign*(side-.02),y,midZ,.13,.23,depth+.18,dark);
 }
 box(shaft,'Plafond aveugle',0,highPort+4.12,midZ,L.shaftWidth+.38,.25,depth+.65,matte);
 const cabin=grp(root,'Plateforme mobile de Prime');cabin.position.z=midZ;
 const cabinFallback=grp(cabin,'Cabine de secours');
 box(cabinFallback,'Plancher antidérapant',0,-.16,0,L.platformWidth,.32,depth+.025,steel);
 for(let i=0;i<12;i++)box(cabinFallback,'Lame de plancher',0,.007,-depth*.47+i*depth*.085,L.platformWidth-.10,.017,.024,rubber);
 for(const s of [-1,1]){
  const x=s*(L.platformWidth*.5-.13);
  for(const y of [.42,1.10])box(cabinFallback,'Main courante embarquée',x,y,0,.066,.059,depth-.7,trim);
  for(const z of [-depth*.35,0,depth*.35])box(cabinFallback,'Montant embarqué',x,.55,z,.057,1.10,.055,steel);
 }
 const cabinLight=new T.PointLight(0xa6c8fe,8,7.5,2);cabinLight.position.set(0,2.4,0);cabin.add(cabinLight);
 const cabinLine=box(cabin,'Voyant de position',0,.011,midZ,L.platformWidth-.18,.018,.047,blue);
 function gate(name,y,z,sign){
  const g=grp(root,name);g.position.set(0,y,z);if(sign===-1)g.rotation.y=Math.PI;
  const frame=grp(g,name+' · cadre fixe');
  const frameFallback=grp(frame,name+' · cadre de secours');
  const pocket=(L.shaftWidth-L.openingWidth)*.50;
  for(const s of [-1,1]){
   box(g,'Paroi porteuse du seuil',s*(L.openingWidth*.50+pocket*.50),1.57,-.15,pocket,3.14,.29,matte);
   box(frameFallback,'Jambage',s*(L.openingWidth*.5+.09),1.58,.12,.17,3.16,.33,trim);
   box(frameFallback,'Habillage de poche',s*(L.openingWidth*.5+pocket*.55),1.52,.04,pocket*.75,2.9,.26,dark);
   box(frameFallback,'Bande lumineuse',s*(L.openingWidth*.5+.22),2.16,.22,.036,.85,.042,blue);
  }
  box(g,'Dalle affleurante',0,-.065,.36,L.openingWidth+.12,.13,.75,steel);
  box(g,'Traverse de linteau',0,L.doorHeight+.31,.04,L.shaftWidth,.54,.39,dark);
  box(frameFallback,'Bandeau public',0,L.doorHeight+.43,.29,2.50,.068,.07,yellow);
  const indicator=box(g,'État d’arrêt',0,L.doorHeight+.085,.28,1.16,.055,.12,red);
  const doorW=L.openingWidth*.50+.028;
  const leaves=[-1,1].map(side=>{
   const pivot=grp(g,'Vantail '+(side<0?'gauche':'droit'));
   const fallback=grp(pivot,'Vantail de secours');
   box(fallback,'Peau de vantail',0,1.495,0,doorW,L.doorHeight-.024,.244,steel);
   box(fallback,'Blindage rapporté',0,1.75,.147,doorW-.16,1.83,.078,dark);
   box(fallback,'Protection basse',0,.40,.148,doorW-.12,.30,.083,rubber);
   for(let i=0;i<5;i++){
    const mark=box(fallback,'Marquage ambre',-.50+i*.245,.39,.203,.093,.255,.016,yellow);
    mark.rotation.z=.36;
   }
   return {pivot,side,fallback};
  });
  return {g,frame,frameFallback,indicator,leaves};
 }
 const up=gate('Palier +12 m · porte haute',highPort,hiZ,1);
 const down=gate('Palier −19 m · porte basse',lowPort,loZ,-1);
 function drawGate(g,a){
  g.indicator.material=a>.975?blue:a>.02?yellow:red;
  for(const {pivot,side} of g.leaves)pivot.position.x=side*(L.openingWidth*.25+L.openingWidth*.5*a);
 }
 let current={y:L.top,upperOpen:0,lowerOpen:0};
 function sync({y,upperOpen=0,lowerOpen=0}={}){
  const floor=Math.min(L.top,Math.max(L.bottom,Number.isFinite(y)?y:current.y));
  // Door artwork is guarded by the actual floor docking position even if state is stale.
  current={y:floor,upperOpen:Math.abs(floor-L.top)<.045?ratio(upperOpen):0,lowerOpen:Math.abs(floor-L.bottom)<.045?ratio(lowerOpen):0};
  cabin.position.y=floor;
  drawGate(up,current.upperOpen);drawGate(down,current.lowerOpen);
  cabinLine.material=current.upperOpen>.975||current.lowerOpen>.975?blue:yellow;
 }
 sync();
 const ready=options.loadModel?Promise.resolve().then(()=>options.loadModel()).then(model=>{
  const assets=model?.scene??model;
  const use=['PW_Cabin','PW_Portal','PW_DoorLeft','PW_DoorRight'].map(x=>assets?.getObjectByName(x));
  if(use.some(x=>!x))return false;
  const [base,portal,left,right]=use;
  const car=base.clone(true);car.name='Plateforme Blender d’origine';
  car.scale.set(L.platformWidth/3.78,1,(depth+.025)/5.22);
  cabin.add(car);cabinFallback.visible=false;
  for(const g of [up,down]){
   const f=portal.clone(true);f.name='Habillage de seuil Blender d’origine';f.scale.x=L.openingWidth/3.14;
   g.frame.add(f);g.frameFallback.visible=false;
   for(const l of g.leaves){
    const leaf=(l.side<0?left:right).clone(true);leaf.scale.x=L.openingWidth/3.14;
    l.pivot.add(leaf);l.fallback.visible=false;
   }
  }
  return true;
 }).catch(()=>false):Promise.resolve(false);
 return {root,cabin,up,down,sync,ready,layout:Object.freeze(L)};
}
