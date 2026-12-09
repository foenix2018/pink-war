import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const orderPlacements=Object.freeze({
  notices:[
    {id:'Avenue',at:[10.08,3.32,-6.72],yaw:-Math.PI/2,lines:['AVIS AUX SURVIVANTS','COUVRE-FEU EN VIGUEUR','Pour le ravitaillement : relais A3.'],code:'VESPER / SECTEUR 03'},
    {id:'A3',at:[8.78,4.84,-82.33],yaw:-Math.PI/2,lines:['AVIS AUX SURVIVANTS','PASSAGE SOUS CONTRÔLE','Présentez-vous au poste A3.'],code:'ANNEAU LOGISTIQUE / BARRAGE 03'}
  ],
  racks:[[-25.16,.135,-92.46],[-26.40,.135,-92.46]],
});
export const orderRackObstacles=()=>orderPlacements.racks.map(([x,y,z])=>({
  x,y,z:z+.04,hx:.43,hz:.35,height:2.07,kind:'Baie de données ORDRE',blocksInteraction:true
}));
export const orderLightSpill=[
  {id:'ORDRE / diffusion avenue',position:[9.82,3.23,-6.72],watts:36,color:[.19,.47,1]},
  {id:'ORDRE / diffusion A3',position:[8.40,4.78,-82.33],watts:36,color:[.19,.47,1]},
  {id:'Usine / ORDRE baies',position:[-25.75,2.38,-91.81],watts:42,color:[.13,.37,1]}
];

function noticeTexture(T,spec){
  if(typeof document==='undefined')return null; // geometry tests do not require a canvas
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=384;
  const g=canvas.getContext('2d');
  if(!g)return null;
  const bg=g.createLinearGradient(0,0,768,384);
  bg.addColorStop(0,'#0b2637');bg.addColorStop(1,'#07131d');g.fillStyle=bg;g.fillRect(0,0,768,384);
  g.strokeStyle='#1b3e50';g.lineWidth=2;g.strokeRect(25,20,718,344);
  g.fillStyle='#17516e';g.fillRect(26,22,6,340);
  g.fillStyle='#78d1f6';g.font='600 25px monospace';g.fillText(spec.code,56,66);
  g.strokeStyle='#53a9cc';g.beginPath();g.moveTo(56,88);g.lineTo(710,88);g.stroke();
  g.fillStyle='#d5efff';g.font='700 51px sans-serif';g.fillText('ORDRE',56,157);
  g.fillStyle='#71c8ea';g.font='600 26px monospace';g.fillText(spec.lines[0],56,210);
  g.fillStyle='#f6d2a3';g.font='700 37px sans-serif';g.fillText(spec.lines[1],56,267);
  g.fillStyle='#d1e4eb';g.font='500 26px sans-serif';g.fillText(spec.lines[2],56,317);
  for(let y=23;y<363;y+=5){g.fillStyle='#04080b18';g.fillRect(33,y,709,1);}
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;return tex;
}

export function createM03OrderProps(T,scene,{street=true,factory=true}={}){
  const root=new T.Group();root.name='Vesper / réseau ORDRE';
  const standard=(color,roughness,metalness=0,emissive=0,emissiveIntensity=0)=>
    new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity});
  const graphite=standard(0x263139,.78,.28),alloy=standard(0x47535d,.46,.54),
    matte=standard(0x121921,.82),rubber=standard(0x141c21,.95),
    shield=standard(0x34506b,.70,.18),rust=standard(0x6a4943,.85,.10),
    signal=standard(0x235f8f,.42,.12,0x1d7ec2,1.22),
    led=standard(0x36688b,.4,.06,0x477fbe,1.35),
    amber=standard(0x573a28,.45,.04,0xc57836,.77);
  const screens=[],cabinets=[];
  const loc=(g,x,y,z)=>g.translate(x,y,z);
  const box=(w,h,d,x=0,y=0,z=0)=>loc(new T.BoxGeometry(w,h,d),x,y,z);
  function cased(w,h,d,z){
    const x=w/2,y=h/2,k=.036;
    const s=new T.Shape();
    s.moveTo(-x+k,-y);
    for(const [a,b] of [[x-k,-y],[x,-y+k],[x,y-k],[x-k,y],[-x+k,y],[-x,y-k],[-x,-y+k],[-x+k,-y]])s.lineTo(a,b);
    return loc(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:1,bevelThickness:.012,bevelSize:.014,steps:1}),0,0,z);
  }
  function compile(parent,entries){
    for(const [mat,parts] of entries){
      if(!parts.length)continue;
      const clean=parts.map(g=>g.index?g.toNonIndexed():g);
      parent.add(new T.Mesh(mergeGeometries(clean),mat));
      for(const g of new Set([...parts,...clean]))g.dispose();
    }
  }
  function hex(x,y,z,s=.018){
    return loc(new T.CylinderGeometry(s,s,.024,6).rotateX(Math.PI/2),x,y,z);
  }
  function flex(points,thickness=.026){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal');
    return new T.TubeGeometry(path,Math.max(14,points.length*5),thickness,6,false);
  }
  if(street)for(const spec of orderPlacements.notices){
    const screen=new T.Group();screen.name='ORDRE / avis public / '+spec.id;
    screen.position.set(...spec.at);screen.rotation.y=spec.yaw;
    const caseParts=[cased(2.07,1.08,.16,-.16),box(1.33,.16,.37,0,.33,-.24),box(1.33,.16,.37,0,-.33,-.24)];
    const frame=[box(2.01,.055,.26,0,.50,.032),box(1.96,.043,.095,0,-.50,.017),
      ...[-1,1].map(s=>box(.045,.97,.105,s*1.004,0,.022))];
    for(const x of [-.93,.93])for(const y of [-.43,.43])frame.push(hex(x,y,.04));
    compile(screen,[[graphite,caseParts],[alloy,frame],[shield,[box(.19,.035,.017,-.86,-.46,.06)]],
      [signal,[box(.028,.69,.018,1.032,0,.035)]],[rubber,[flex([[.68,-.46,-.085],[.72,-.68,-.15],[.86,-.76,-.28],[1.10,-.77,-.32]],.024)]]]);
    const texture=noticeTexture(T,spec);
    const panel=new T.Mesh(new T.PlaneGeometry(1.91,.956),
      new T.MeshBasicMaterial({map:texture,color:texture?0xe4eff7:0x173040}));
    panel.position.z=.044;panel.name='Écran / '+spec.code;screen.add(panel);root.add(screen);screens.push(screen);
  }

  if(factory){
    for(const [i,p] of orderPlacements.racks.entries()){
      const rack=new T.Group();rack.position.set(...p);rack.name='ORDRE / baie de données '+(i+1);
      const shell=[box(.82,1.98,.12,0,1.045,-.265),box(.84,.12,.70,0,2.02,.04),box(.86,.114,.74,0,.082,.035)];
      const rail=[],vents=[],chips=[],status=[];
      for(const s of [-1,1]){
        shell.push(box(.085,1.91,.66,s*.394,1.06,.02));
        rail.push(box(.044,1.80,.045,s*.315,1.055,.398),box(.12,.077,.47,s*.32,.055,.07));
        for(let j=0;j<9;j++)rail.push(hex(s*.318,.25+j*.193,.43,.009));
      }
      for(let j=0;j<8;j++){
        const y=.31+j*.195;
        shell.push(box(.581,.141,.125,0,y,.287));
        vents.push(box(.444,.063,.029,-.021,y,.359));
        for(let k=0;k<8;k++)rail.push(box(.010,.060,.012,-.207+k*.048,y,.379));
        rail.push(box(.041,.114,.071,-.272,y,.395),box(.041,.114,.071,.272,y,.395));
        chips.push(box(.020,.016,.018,.203,y,.378));
        if((j+i)%3===0)status.push(box(.025,.013,.017,.155,y,.378));
      }
      rail.push(box(.51,.095,.044,0,1.94,.39),box(.12,.15,.143,.32,2.055,.14));
      chips.push(box(.242,.038,.020,-.10,1.945,.424));
      compile(rack,[[graphite,shell],[alloy,rail],[matte,vents],[led,chips],[amber,status]]);
      root.add(rack);cabinets.push(rack);
    }
    const route=new T.Group();route.name='ORDRE / alimentation et faisceaux de données';
    const conduit=[],connectors=[],clamps=[];
    for(const [i,[x,y,z]] of orderPlacements.racks.entries()){
      for(let j=0;j<3;j++){
        const d=(j-1)*.056;
        conduit.push(flex([[x+.30+d,y+2.10,z+.14],[x+.30+d,y+2.38,z+.11],[x+.30+d,y+2.61,z-.22],
          [x+.52+d,y+2.77,z-.32],[-24.37+d,y+2.77+i*.09,z-.32],[-23.08+d,y+2.77+i*.09,z-.32]],.021));
        connectors.push(loc(new T.CylinderGeometry(.036,.041,.09,8),x+.30+d,y+2.126,z+.14));
      }
    }
    for(const x of [-25.97,-25.03,-24.12,-23.25]){
      clamps.push(box(.052,.23,.09,x,2.95,-92.82),box(.13,.04,.16,x,2.922,-92.77));
    }
    clamps.push(box(.28,.29,.145,-23.03,2.95,-92.85),box(1.15,.048,.083,-25.80,2.58,-92.62));
    compile(route,[[rubber,conduit.filter((_,i)=>i%3===0)],[shield,conduit.filter((_,i)=>i%3===1)],[rust,conduit.filter((_,i)=>i%3===2)],[alloy,clamps.concat(connectors)],
      [led,[box(1.08,.025,.048,-25.80,2.56,-92.58)]]]);root.add(route);
  }
  if(root.children.length)scene.add(root);
  return {setPower(on){led.emissiveIntensity=on?1.35:0;amber.emissiveIntensity=on?.77:0;},
    stats:()=>({screens:screens.length,racks:cabinets.length,powered:led.emissiveIntensity>0})};
}
