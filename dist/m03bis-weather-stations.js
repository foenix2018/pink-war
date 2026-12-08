import { Assembly, bevelBox, matrix } from './geo.js';

// Exposed positions only. The annex dossier and workshop manifest stay indoors.
// Local +Z is the face seen by the player; the cabinet is entirely behind the use point.
const station = (kind, title, detail, yaw = 0, mount = 'floor') =>
  Object.freeze({ kind, title, detail, yaw, mount, inset: .48,
    width: kind === 'paper' ? .76 : .90, depth: kind === 'paper' ? .32 : .56 });
export const M03_WEATHER_STATIONS = Object.freeze({
  relais: station('screen', 'RELAIS A3', 'ARCHIVES HORS RÉSEAU'),
  regulation: station('screen', 'RÉGULATION FRET', 'REGISTRE DE DÉPART', -Math.PI / 2, 'wall'),
  'doc-couvre-feu': station('paper', 'AVIS DE COUVRE-FEU', 'DIRECTOIRE · SECTEUR 03'),
  'doc-ravel': station('paper', 'MESSAGE DE RAVEL', 'SOUS LE PORTIQUE'),
  'doc-stabilisation': station('paper', 'FICHE DE TRANSFERT', 'ANNEAU LOGISTIQUE', Math.PI / 2),
});

// Keep the installed housing at the old authored anchor. Guidance aims at a
// separate stance on the visible front, with room for the player capsule.
const FRONT_CLEARANCE = .54;
export function m03WeatherStationInteraction(it) {
  const s=M03_WEATHER_STATIONS[it.id];
  if(!s)return it;
  const advance=FRONT_CLEARANCE-(s.inset-s.depth/2);
  return Object.freeze({...it,stationAnchor:Object.freeze({x:it.x,z:it.z}),
    x:it.x+advance*Math.sin(s.yaw),z:it.z+advance*Math.cos(s.yaw)});
}
function cabinetCenter(it,s) {
  const anchor=it.stationAnchor||it;
  return {x:anchor.x-s.inset*Math.sin(s.yaw),z:anchor.z-s.inset*Math.cos(s.yaw)};
}

export function m03WeatherStationHull(it) {
  const s = M03_WEATHER_STATIONS[it.id];
  if (!s) return null;
  const turned = Math.abs(Math.sin(s.yaw)) > .5, center=cabinetCenter(it,s);
  return { kind:'weather-station', device:it.id, extra:true, surface:'metal', blocksInteraction:true,
    ...center,
    hx:(turned?s.depth:s.width)/2, hz:(turned?s.width:s.depth)/2,
    y:(it.y||0)+(s.mount==='wall'?.80:0), height:s.mount==='wall'?.96:1.75 };
}

export function createM03WeatherStation(T, it, { M, signTex }) {
  const s=M03_WEATHER_STATIONS[it.id];
  if (!s) return null;
  const screen=s.kind==='screen', floor=s.mount==='floor';
  const unit=new T.Group();
  unit.name='Poste protégé / '+s.title;
  unit.rotation.y=s.yaw;
  const center=cabinetCenter(it,s);
  unit.position.set(center.x-it.x,0,center.z-it.z);
  const parts=new Assembly(), W=s.width,D=s.depth,y=1.30,F=D/2;
  const b=(m,w,h,d,x,Y,z,r=.003,rx=0)=>parts.add(bevelBox(w,h,d,r,1),m,matrix([x,Y,z],[rx,0,0]),false);
  const paint=(screen?M.galva:M.dark).clone();
  paint.color.setHex(screen?(floor?0x80969a:0x9d8b63):0x635b49);
  paint.emissive.setHex(screen?(floor?0x617b83:0x82734f):0x695a40);
  paint.emissiveIntensity=.33;
  paint.roughness=.76;
  const trim=M.galva.clone();
  trim.emissive.setHex(0x779799);trim.emissiveIntensity=.16;
  const courtesy=new T.MeshBasicMaterial({color:screen?0x94c5bc:0xc9ae75,toneMapped:false});
  if(floor) {
    b(M.dark,W-.04,.075,D-.035,0,.037,0,.012);
    for(const x of [-.23,.23]) {
      b(trim,.12,.92,.16,x,.50,-D*.12,.008);
      for(const z of [-D*.31,D*.27])b(M.white,.042,.016,.042,x,.082,z);
    }
    b(M.dark,W-.27,.095,.15,0,.54,-D*.12,.007);
    if(screen)b(M.dark,.28,.96,.20,0,.61,-D*.21,.014);
  } else {
    // Folded fixing plates continue into the existing wall of the freight booth.
    for(const Y of [.91,1.63])b(trim,W-.20,.092,.35,0,Y,-D/2-.075);
  }
  b(paint,W-.06,.82,D-.14,0,y,-.040,.025);
  b(M.dark,W-.135,.65,.028,0,y,F-.084,.019);
  b(trim,W-.17,.048,.12,0,y-.352,F-.074,.006);
  for(const x of [-(W-.085)/2,(W-.085)/2]) {
    b(paint,.047,.76,.19,x,y,F-.103,.011);
    b(M.dark,.025,.44,.026,x,y+.015,F-.011);
    for(const Y of [y-.28,y+.27])b(M.white,.026,.026,.016,x,Y,F-.007);
  }
  // Folded hood and drip edge shade the gasket / polycarbonate window.
  b(paint,W,.058,D-.016,0,1.717,-.009,.008,.105);
  b(M.dark,W-.015,.035,.038,0,1.682,F-.027,.004);
  b(courtesy,W*.55,.008,.010,0,1.664,F-.035,.001);
  for(const x of [-(W-.05)/2,(W-.05)/2])b(M.dark,.026,.11,.08,x,1.658,F-.052);
  if(screen) {
    b(M.dark,W-.23,.095,.054,0,.979,F-.049,.008);
    for(let i=0;i<6;i++)b(i===5?M.yellow:trim,.040,.026,.027,-.174+i*.068,.984,F-.021);
    for(let i=0;i<4;i++)b(M.dark,.14,.018,.019,W/2-.19,.888+i*.021,-.088);
  } else {
    for(const x of [-.185,.185])b(M.white,.040,.034,.02,x,1.536,F-.022);
    b(M.yellow,.066,.025,.019,W*.35,1.000,F-.018);
  }
  if(it.id==='relais'){
    // Recessed patch bay at knee height, with a conduit terminating in the slab.
    // These parts stay inside the station box, not in the standing area.
    b(M.dark,.36,.19,.09,0,.575,.073,.014);
    b(trim,.298,.128,.03,0,.576,.116,.006);
    for(const x of [-.105,-.04,.04,.105]){
      b(M.dark,.044,.035,.021,x,.582,.137,.004);
      b(paint,.023,.023,.022,x,.579,.149,.003);
    }
    for(const x of [-.128,.128]){
      b(M.dark,.034,.45,.035,x,.309,.092,.008);
      b(trim,.059,.063,.065,x,.212,.088,.006);
    }
    b(trim,.34,.037,.086,0,.114,.09,.007);
  }
  parts.build(unit);
  for(const i of parts.items)i.geometry.dispose();

  const display=new T.Mesh(new T.PlaneGeometry(W-.22,screen?.48:.565),new T.MeshBasicMaterial({
    map:signTex([s.title,s.detail],{w:512,h:screen?320:400,bg:screen?'#102734':'#d5c3a1',fg:screen?'#baeceb':'#231e18'}),
    toneMapped:false,
  }));
  display.name=screen?'Écran intégré derrière le joint':'Papier sous vitrage';
  display.position.set(0,screen?1.352:1.31,F-.069);
  unit.add(display);

  // The slot and seals are real geometry; a restrained clear pane only on the paper carriers.
  if(!screen) {
    const glass=new T.Mesh(new T.PlaneGeometry(W-.215,.57),new T.MeshBasicMaterial({
      color:0xb5cbd6,transparent:true,opacity:.09,depthWrite:false,
    }));
    glass.position.set(0,1.31,F-.062); unit.add(glass);
  }
  return { unit, led:[W*.32,screen?.979:1.000,F-.011] };
}
