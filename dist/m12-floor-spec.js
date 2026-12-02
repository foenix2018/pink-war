// Dark refuge: each construction has a floor that matches the use, not one road for the whole map.
export const M12_FLOOR_BY_AREA=Object.freeze({
 entree:'wearFloor',civils:'civicFloor',generateurs:'wearFloor',breche:'road',noyau:'serviceFloor',
 resonance:'domeFloor',assaut:'wearFloor',relais:'serviceFloor','civils-extraction':'civicFloor',evacuation:'airFloor',
});
export const M12_FLOOR_METRIC=Object.freeze({
 road:{tile:3.1,sound:'tarmac'},civicFloor:{tile:2.1,sound:'concrete'},
 wearFloor:{tile:3.4,sound:'concrete'},serviceFloor:{tile:1.75,sound:'metal'},
 domeFloor:{tile:2.65,sound:'concrete'},airFloor:{tile:2.8,sound:'concrete'},
});
