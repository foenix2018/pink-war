export function m01bisStorage(backend){
  const prefix='pink-wars-edition-1bis:';
  const storage=()=>backend||globalThis.localStorage;
  return {getItem:key=>storage().getItem(prefix+key),setItem:(key,value)=>storage().setItem(prefix+key,value),
    removeItem:key=>storage().removeItem(prefix+key)};
}
