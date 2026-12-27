export function createMedicalAccess(enabled=true){
 let cassette='seated',relay=0,active=false,last=0;
 return {reset(done){cassette=done.has('diagnosis')?'inserted':done.has('scan')?'carried':'seated';relay=done.has('relay')?1:0;active=false;last=0;},
  action(it){if(!enabled||!it)return it;if(it.id==='scan'&&cassette==='ready')return {...it,kind:'pweis-cassette',label:'Prendre la cassette du dossier médical'};if(it.id==='diagnosis'&&cassette==='carried')return {...it,kind:'pweis-cassette',label:'Insérer le dossier en lecture seule'};if(it.id==='relay'&&relay<1)return {...it,kind:'pweis-relay',label:'Déployer le relais de secours AEGIS'};return it;},
  finishScan(){if(!enabled||cassette!=='seated')return false;cassette='ready';return true;},take(){if(cassette!=='ready')return false;cassette='carried';return true;},insert(){if(cassette!=='carried')return false;cassette='inserted';return true;},
  startRelay(now){if(!enabled||active||relay>=1)return false;active=true;last=now;return true;},tick(now,near){if(!active)return null;if(!near){active=false;return {paused:true};}relay=Math.min(1,relay+Math.max(0,now-last)/3);last=now;if(relay>=1){active=false;return {complete:true};}return null;},
  get active(){return active;},hold(){return active?{name:'relay-mast',remaining:(1-relay)*3,total:3}:null;},snapshot(){return {enabled,cassette,relay,active};}};
}
