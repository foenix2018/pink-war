// Display the exact existing native progress, not a second loading system.
export function mirrorInterludeProgress(root){
 const bar=root?.querySelector('progress'),value=root?.querySelector('[data-interlude-percent]');
 if(!bar||!value)return null;
 const sync=()=>{value.textContent=Math.round(100*bar.position)+' %';};
 sync();const observer=new MutationObserver(sync);observer.observe(bar,{attributes:true,attributeFilter:['value','max']});
 return observer;
}
if(typeof document!=='undefined')mirrorInterludeProgress(document.querySelector('.pw-interlude-cover'));
