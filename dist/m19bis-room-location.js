export function citadelleZoneAt(x,z){
 if(x>353.4)return 'ordre';if(x>294)return 'hall';if(x>199.6)return 'seuil';if(x>136)return 'usine';if(x>67)return 'cathedrale';if(x>37.4&&z<-320)return 'ascension';
 return z>-243.6?'forge':z>-305.2?'bassin':'galeries';
}
