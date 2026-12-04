export const CANTEEN_COUNTER=Object.freeze({id:'cuisine-service',x:18.2,z:17.68,w:11.7,d:.98,h:1.04});
export const CANTEEN_SERVICE_ID='canteen-service';
export const CANTEEN_BOARD=Object.freeze({
 quotidien:Object.freeze({tag:'SERVICE DU JOUR',dish:'Soupe de lentilles et pain',drink:'Eau filtrée',note:'Plateaux propres à gauche · retour à droite',tint:'#a9e3ce'}),
 accueil:Object.freeze({tag:'ACCUEIL DES FAMILLES',dish:'Bouillon chaud et pain',drink:'Tisane de la cour',note:'Les nouveaux arrivants sont servis en priorité.',tint:'#f4cba0'}),
 reparation:Object.freeze({tag:'SERVICE RÉDUIT',dish:'Ragoût des réserves',drink:'Eau filtrée',note:'Service simplifié pendant les réparations.',tint:'#e6bc7e'}),
 veille:Object.freeze({tag:'UNE PLACE DE PLUS',dish:'Soupe aux herbes et pain',drink:'Tisane de la cour',note:'La table reste ouverte.',tint:'#b3e8f1'})
});
export const canteenMenu=phase=>CANTEEN_BOARD[phase]||CANTEEN_BOARD.quotidien;
