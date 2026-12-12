export const CONCEPT_SECTORS=Object.freeze(['access','archives','medical','memory','maintenance','security','arena','tunnel','evac']);
const b=(id,x,z,w,d,h,y=12)=>Object.freeze({id,x,z,w,d,h,y});
export const CONCEPT_SOLIDS=Object.freeze([
 b('arena-mur-ouest',94.0,-85.11,18.3,.82,5.75),
 b('arena-mur-est',117.57,-85.11,25.72,.82,5.36),
 b('arena-tour-aegis',125.76,-82.89,3.8,4.0,7.81),
 ...[-1,1].flatMap(side=>[6.8,13.7,20.6,27.5,34.4].flatMap((z,i)=>[b('tunnel-pied-'+side+'-'+i,105+side*6.86,z,.71,.87,.48),b('tunnel-pilier-'+side+'-'+i,105+side*6.86,z,.156,.156,3.18,12.25)])),
 b('evac-hangar-rive-nord',159.75,103.14,11.50,.79,6.42),
 b('evac-hangar-rive-sud',159.75,114.33,11.50,.79,6.42),
 b('evac-hangar-fond',165.51,108.70,.81,11.98,6.42),
 b('evac-hangar-dalle',159.75,108.70,12.33,11.95,.33,18.40),
]);
export const conceptColliders=()=>CONCEPT_SOLIDS.map(({id,x,y,z,w,d,h})=>({id,kind:'m16-concept-architecture',x,y,z,hx:w*.5,hz:d*.5,height:h,navPad:.08}));
export const CONCEPT_VIEWS=Object.freeze([
 ['Ancien sas PINK',[-149,14.12,105.5],[-146.35,15.52,79.7]],
 ['Archives familiales',[-109.1,14.04,70.2],[-117.2,15.03,59.2]],
 ['Quartiers médicaux',[-48.00,14.22,72.0],[-56.80,13.87,59.6]],
 ['Salle des mémoires',[-44.75,14.35,5.94],[-44.95,15.25,-8.50]],
 ['Galerie de maintenance',[29.55,14.31,2.38],[36.90,15.25,-11.2]],
 ['Sas de sécurité',[39.24,14.15,-61.1],[39.42,14.78,-50.4]],
 ['Assaut ORDRE',[104.2,14.12,-67.61],[116.5,16.35,-84.4]],
 ['Tunnels de secours',[105.9,14.14,36.69],[104.42,15.57,6.6]],
 ['Extraction AEGIS',[135.9,15.46,111.90],[153.9,15.35,115.9]],
]);
