// Chapitre 19 : il commence sur l'île (ile.html), avant la citadelle. Script classique, exécuté avant tout chargement.
// Restent dans niveau19.html : casque de réalité virtuelle, outils de création, et partie déjà passée par la porte (étape 3).
(function(g){
 g.pinkWarsPasseParIle=function(q,sauvegarde){
  if(q.get('ile')==='0'||q.get('vr')==='1'||q.get('creator')==='control'||['debug','aerial'].some(k=>q.has(k)))return false;
  if(q.get('resume')==='0')return true;
  try{const s=JSON.parse(sauvegarde||'null');return !(s&&s.version===1&&s.stage>=3);}catch{return true;}
 };
 if(!g.location||!/niveau19\.html$/.test(g.location.pathname))return;
 const q=new URLSearchParams(g.location.search);let s=null;try{s=g.localStorage.getItem('pink-wars-m19-citadel-v1-'+(q.get('character')==='lylu'?'lylu':'ghju'));}catch{}
 if(g.pinkWarsPasseParIle(q,s))g.location.replace('./ile.html'+g.location.search);
})(globalThis);
