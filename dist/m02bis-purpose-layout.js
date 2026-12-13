const spot=(id,x,z,hx,hz,height)=>Object.freeze({id,x,z,hx,hz,height,kind:'cover'});
export const M02_PURPOSE_LAYOUT=Object.freeze({
 market:Object.freeze([
  spot('weigh',-9.16,84.72,1.016,.512,1.34),
  spot('water',8.52,95.74,.911,.531,1.31)
 ]),
 street:Object.freeze([
  spot('triage',-6.73,50.08,.981,.563,1.34),
  spot('waiting',-10.11,53.01,1.081,.341,.97)
 ]),
 vault:Object.freeze([
  spot('repair',-20.92,-94.37,1.142,.497,1.40)
 ]),
 dock:Object.freeze([
  spot('freight',18.24,-83.66,1.16,.63,1.45),
  spot('pallet',25.85,-84.40,1.091,.649,1.23)
 ])
});
