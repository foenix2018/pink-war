// Adaptateur exclusivement visuel. Le moteur résout le coup comme auparavant;
// la sortie est consommée par les deux couches d'impacts de balle existantes.
const finite = o => !!o && [o.x,o.y,o.z].every(Number.isFinite);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function meleeBodyContact(target,player,kind,{spheres=[],finisher=false,shielded=false,contactPoint=null,forward={x:0,z:-1}}={}){
 if(!target||target.dummy||target.defenceTurret||shielded||!(target.hp>0)||
    !Number.isFinite(target.x)||!Number.isFinite(target.z)||!Number.isFinite(player?.x)||!Number.isFinite(player?.z))return null;
 const elevation=target.elevation||0, playerY=player.elevation||0;
 const desired=finite(contactPoint)?contactPoint.y:playerY+(kind==='kick'?(player.crouched?.65:.90):kind==='butt'?(player.crouched?1.0:1.41):(player.crouched?.98:1.32));
 // L'apparence du contact vient des volumes de collision utilisés par les tirs.
 // Pour un humain extérieur aux acteurs ArenaGame, une approximation du torse
 // remplace les volumes indisponibles. Le choix n'influence pas les dégâts.
 const valid=spheres.filter(s=>finite(s)&&Number.isFinite(s.r)&&s.r>0&&s.zone!=='rotor');
 let sphere=null,score=Infinity,projectedY=desired;
 for(const s of valid){
   const y=clamp(desired,s.y-s.r*.78,s.y+s.r*.78);
   const distance=finite(contactPoint)?Math.hypot(s.x-contactPoint.x,s.z-contactPoint.z):Math.hypot(s.x-player.x,s.z-player.z);
   const weight=Math.abs(desired-y)*3+Math.max(0,distance-s.r)*.21+(s.zone==='head'?.16:0);
   if(weight<score){score=weight;sphere=s;projectedY=y;}
 }
 if(!sphere){
   const human=target.guard||target.form==='trooper';
   const radius=human?clamp((target.radius||.35)*.72,.19,.32):clamp(target.hitRadius||target.radius||.45,.16,2.1);
   const y=elevation+(target.aimHeight||1.15);
   sphere={x:target.x,y,z:target.z,r:radius,zone:'torso'};
   projectedY=clamp(desired,y-radius*.65,y+radius*.65);
 }
 let nx=player.x-sphere.x,nz=player.z-sphere.z;
 if(finite(contactPoint)){
   const dx=contactPoint.x-sphere.x,dz=contactPoint.z-sphere.z;
   if(dx*nx+dz*nz>0&&Math.hypot(dx,dz)>.02){nx=dx;nz=dz;}
 }
 let n=Math.hypot(nx,nz);
 if(n<.001){nx=-forward.x;nz=-forward.z;n=Math.hypot(nx,nz)||1;if(!nx&&!nz)nz=1;}
 nx/=n;nz/=n;
 const ny=clamp((projectedY-sphere.y)/sphere.r,-.78,.78),horizontal=Math.sqrt(1-ny*ny);
 nx*=horizontal;nz*=horizontal;
 const normal={x:nx,y:ny,z:nz},direction={x:-nx,y:-ny,z:-nz};
 // Profil visuel M12 (impact court existant), et aucune origine de tir:
 // les traits laser, projectiles, scores, sons et consommation restent intacts.
 return {type:'impact',meleeVisual:true,noDecal:true,kind,weapon:'m12',enemy:true,hostile:false,
   surface:'robot',targetId:target.id,targetForm:target.guard?'trooper':target.form||'machine',
   targetScale:target.roomScale??1,zone:sphere.zone||'torso',
   x:sphere.x+nx*sphere.r,y:sphere.y+ny*sphere.r,z:sphere.z+nz*sphere.r,
   normal,direction,power:finisher?1:.72,splash:0};
}
export function readMeleeBodyImpact(event){
 const e=event?.type==='melee'&&event.hit===true?event.bodyImpact:null;
 return e?.meleeVisual===true&&e.type==='impact'&&finite(e)?e:null;
}

// Presentation-only state for the exterior Convergence adapter. Never
// changes the engine's own combo counters, cooldowns or damage.
export function presentationMeleeBlow(game){
 const b=game?.presentationMelee,t=game?.time-(b?.at??-99);
 return game?.state==='playing'&&b?.kind==='butt'&&t>0&&t<.42
   ?{kind:'butt',t,variant:b.id||0,id:'valley-'+(b.id||0),step:0,chain:0,delay:.19,turn:0}:null;
}
