const design={
 15:{lab:['optics','samples','samples','optics'],archives:['register','vault','index','vault'],pods:['clinical','clinical'],data:['compute','patch','vault','controlcore'],destruct:['relay','mapping','screening','service'],access:['screening','dispatch'],security:['screening','relay'],arena:['aid','relay'],evac:['service','aid']},
 16:{access:['screening'],archives:['vault','index','register'],medical:['clinical','clinical','clinical'],memory:['register','index'],maintenance:['optics','samples','relay'],security:['service','screening'],arena:['aid'],tunnel:['relay','aid','service'],evac:['service'],'archive-service':['vault'],'medical-service':['samples'],'evac-service':['mapping']},
 17:{'sector-0':['screening'],'sector-1':['optics'],'sector-2':['mapping'],'sector-3':['clinical','clinical'],'sector-4':['patch','compute'],'sector-5':['relay','mapping'],'sector-6':['aid'],'sector-7':['service'],'sector-8':['relay']},
 18:{'sector-0':['screening'],'sector-1':['optics','samples'],'sector-2':['vault','index'],'sector-3':['screening','relay'],'sector-4':['optics','samples'],'sector-5':['optics','samples'],'sector-6':['service','mapping'],'sector-7':['patch','compute'],'sector-8':['relay']},
 19:{'sector-0':['patch'],'sector-1':['patch','compute'],'sector-2':['vault','patch'],'sector-3':['compute','controlcore'],'sector-4':['patch','compute'],'sector-5':['aid','relay'],'sector-6':['service','screening'],'sector-7':['controlcore','compute'],'sector-8':['mapping','service']},
 20:{'sector-0':['screening'],'sector-1':['service','relay'],'sector-2':['clinical','clinical'],'sector-3':['mapping','service'],'sector-4':['register','index'],'sector-5':['relay','aid'],'sector-6':['service'],'sector-7':['mapping']}
};
const localDetails={
 15:{lab:['distillation','microplates','sterile','transillumination'],archives:['binders','seal','index','shipping'],pods:['monitor','sterile'],data:['cooler','optical','banks','patchscreen'],destruct:['thermal','fuses','isolator','spares']},
 16:{archives:['seal','index','binders'],medical:['monitor','oxygen','sterile'],memory:['binders','index'],maintenance:['distillation','fuses','spares'],security:['isolator','badges'],tunnel:['radio','oxygen','filter']},
 17:{'sector-1':['spares'],'sector-3':['monitor','oxygen'],'sector-4':['optical','cooler'],'sector-5':['radio','chart'],'sector-6':['sterile']},
 18:{'sector-1':['distillation','microplates'],'sector-2':['seal','index'],'sector-3':['badges','radio'],'sector-4':['transillumination','sterile'],'sector-5':['thermal','fuses'],'sector-6':['isolator','chart'],'sector-7':['optical','cooler']},
 19:{'sector-0':['optical'],'sector-1':['optical','banks'],'sector-2':['seal','fuses'],'sector-3':['cooler','patchscreen'],'sector-4':['filter','optical'],'sector-6':['isolator','badges'],'sector-7':['patchscreen','cooler'],'sector-8':['chart','spares']},
 20:{'sector-1':['fuses','radio'],'sector-2':['monitor','oxygen'],'sector-3':['chart','spares'],'sector-4':['binders','index'],'sector-5':['radio','sterile'],'sector-7':['chart']}
};
export function planLateRooms(plan,chapter){
 return plan.furniture.map(p=>{
  const parts=p.id.match(/^(.*?)\-suite\-(\d+)\-furn\-(\d+)$/),isShelter=p.id.includes('-shelter-');
  const idx=parts?Number(parts[2]):isShelter?Number(!p.id.includes('--1')):Number(p.id.split('-').at(-2));
  let type=design[chapter]?.[p.room]?.[idx];
  if(!type||p.kind==='cover')return null;
  if(parts&&Number(parts[3])===1){const secondary={register:'vault',vault:'register',index:'register',compute:'patch',patch:'compute',controlcore:'compute',optics:'samples',samples:'optics',relay:'service',mapping:'relay',screening:'mapping',service:'aid'};type=secondary[type]||type;}
  // Use the physical opening, rather than a fixed world orientation.
  const key=parts?p.id.replace(/-furn-\d+$/,''):isShelter?p.id.replace(/-console$/,''):p.id.replace(/-furn$/,'');
  const door=plan.doors.filter(d=>d.room===p.room).sort((a,b)=>(a.id.startsWith(key)?-100:0)-(b.id.startsWith(key)?-100:0)+Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  let face=!door?0:door.axis==='z'?Math.sign(door.x-p.x)*Math.PI/2:door.z<p.z?Math.PI:0;
  let swap=Math.abs(Math.sin(face))>.5;
  // Clinical beds read along their existing long axis; the entrance approaches their side.
  if(type==='clinical'&&(swap?p.w:p.d)<(swap?p.d:p.w)){face+=Math.PI/2;swap=!swap;}
  const tint=chapter===19?(idx%2===0?'violet':'pink'):chapter===17?(idx%2===0?'warm':'green'):chapter===20?'blue':p.room==='pods'?'blue':chapter===18&&idx%2===0?'green':undefined;
  const nominal=type==='dispatch'?1.17:p.h>1.3?p.h:p.h*.93;
  const renderHeight=type==='dispatch'&&p.h<1.8?p.h*.53:nominal;
  const localDetail=localDetails[chapter]?.[p.room]?.[idx];
  const detail=parts&&Number(parts[3])===1?undefined:localDetail;
  return {...p,type,tint,detail,face,renderHeight,door:[door?.x,door?.z],front:swap?p.d:p.w,depth:swap?p.w:p.d,key};
 }).filter(Boolean);
}
