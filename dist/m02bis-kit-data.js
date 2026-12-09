// Lightweight snapshot validation before the combat engine streams in.
const heroes=['ghju','lylu'];
const number=(n,lo,hi)=>Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):undefined;
const ints=(v,hero)=>[...new Set((Array.isArray(v)?v.slice(0,128):[]).filter(i=>Number.isInteger(i)&&i>=0&&i<11&&(i!==7||hero==='ghju')))];
export function m02bisKit(value,hero){
 if(!value||!heroes.includes(hero)||(value.hero??value.characterId)!==hero)return null;
 const numbers={health:number(value.health,1,100),shield:number(value.shield,0,1000),charges:number(value.charges,0,4)};
 const owned=ints(value.owned,hero);
 const slots=ints(value.slots,hero);
 const weaponIndex=ints([value.weaponIndex],hero)[0];
 const ammo=Array.isArray(value.ammo)?value.ammo.slice(0,11).map(n=>number(n,0,999)):undefined;
 const dualAmmo=['left','right'].every(k=>Number.isInteger(value.dualAmmo?.[k])&&value.dualAmmo[k]>=0&&value.dualAmmo[k]<=12)?{left:value.dualAmmo.left,right:value.dualAmmo.right}:undefined;
 const armorLevel=Number.isInteger(value.armorLevel)?number(value.armorLevel,1,6):undefined;
 if(!Object.values(numbers).some(n=>n!==undefined)&&!owned.length&&!slots.length&&weaponIndex===undefined&&!ammo&&!dualAmmo&&armorLevel===undefined)return null;
 return {hero,...numbers,owned,slots,weaponIndex,ammo,dualAmmo,armorLevel};
}
