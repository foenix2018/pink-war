export const LINK_WAY=Object.freeze([[-150,12,78],[-150,12,70],[-123,12,70],[-105,12,70]].map(Object.freeze));
const body=(id,x,z,w,d,y,h)=>Object.freeze({id,x,z,w,d,y,h});
export const LINK_SHELL=Object.freeze([
 body('ouest',-154.38,72.48,.62,13.41,12,4.59),
 body('est',-145.62,76.85,.62,4.66,12,4.59),
 body('nord',-134.46,74.30,22.94,.62,12,4.59),
 body('sud',-138.84,65.72,31.70,.62,12,4.59),
 body('dalle-sas',-150,76.86,9.42,4.59,16.58,.44),
 body('dalle-couloir',-139.02,70.02,31.39,9.10,16.58,.44),
]);
export const archiveLinkColliders=()=>LINK_SHELL.map(({id,x,y,z,w,d,h})=>({id:'m16-liaison-archives-'+id,kind:'liaison couverte des Archives',x,y,z,hx:w*.5,hz:d*.5,height:h,navPad:.08}));
export const archiveLinkSupersedes=id=>/^m16-gallery-entry-[ab]-/.test(id??'');
export const ARCHIVE_LINK_VIEWS=Object.freeze([
 ['Couloir du sas',[-150.3,14.18,77.18],[-146.1,14.81,69.34]],
 ['Couloir des Archives',[-145.6,14.06,70.12],[-123.5,14.72,69.77]],
 ['Archives · salle de lecture',[-112.9,14.27,70.15],[-117.80,14.26,60.57]],
]);
