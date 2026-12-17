// The entire AEGIS grounds remain peaceful; the fight begins beyond the east access.
export const STATION_EXIT_X=16.2;
export const STREET_ENEMY_MIN_X=16.67;
export function isM01StationSafe({x,z}={}){
 return Number.isFinite(x)&&Number.isFinite(z)&&x>=-18.5&&z>=-45.65&&z<=26.1&&x<=(z>=-34.7?18.5:STATION_EXIT_X);
}
