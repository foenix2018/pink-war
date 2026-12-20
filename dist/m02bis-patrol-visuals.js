import {configureUnit} from './ligne9-mission.js';

const key=e=>[e.form,!!e.elite,!!e.ranged].join(':');

// Stage only the authored street patrol's models. This never touches Arena state.
export function makeStreetPatrolVisuals(forms,create){
 const pending=forms.map(form=>configureUnit({},{form},2));
 const ready=new Map();
 return {
  warmOne(){
   if(!pending.length)return false;
   const e=pending[0],id=key(e);
   const model=create(e.elite,e.ranged,e.form);
   const stack=ready.get(id)||[];stack.push(model);ready.set(id,stack);
   pending.shift();
   return true;
  },
  take(e){return ready.get(key(e))?.pop()??create(e.elite,e.ranged,e.form);}
 };
}
