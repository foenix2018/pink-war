// Le décor extérieur historique du jeu a été conçu avant l'aile B03.
// Ne pas superposer son antre et sa façade à la nouvelle baie du chasseur.
export function sortieVisibilite({genre,dedans,oeilDedans,ouvert,p}){
 const protectionB03=genre==='chasse'&&(dedans||oeilDedans);
 return {
  vallee:!dedans||ouvert>.001||(genre!=='chasse'&&!oeilDedans),
  refuge:dedans||oeilDedans||ouvert>.001,
  antre:!oeilDedans&&!protectionB03&&p.z<60&&p.z>-40&&Math.abs(p.x)<90,
  entree:!protectionB03,
 };
}
