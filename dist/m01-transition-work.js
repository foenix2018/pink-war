const FIELD_ORDER=[8,10,12,15,18,19,20];

// The next arena is prepared while the current area is traversable, without
// moving the mission forward or making the upcoming units visible.
export function nextM01Transition(stage,cleared){
 if(stage<6||stage>=23)return null;
 return FIELD_ORDER.find(n=>n>=stage&&!cleared.has(n))??22;
}
