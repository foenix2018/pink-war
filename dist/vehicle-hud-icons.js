// Original line pictograms for the vehicle HUDs; no font dependency, no icon downloads.
export const vehicleIconPaths=Object.freeze({
 pause:'<path d="M9 5v14M15 5v14"/>',
 view:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.4"/>',
 enter:'<path d="M4 20h8V4H4zM8 11h.2M21 12h-7m3-3-3 3 3 3"/>',
 exit:'<path d="M4 20h8V4H4zM8 11h.2M14 12h7m-3-3 3 3-3 3"/>',
 steering:'<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="2"/><path d="M3.6 11h6.6M13.8 11h6.6M12 14v6.4"/>',
 station:'<path d="M5 18h11l2 2H3zM7 18v-4h7v4M14 15.4h7.5M14 16.6h7.5M8.6 14l1-3h3"/>',
 esp:'<path d="M7 5c4 3-4 6 0 9s-2 4-1 5M16 5c4 3-4 6 0 9s-2 4-1 5"/>',
 accel:'<rect x="7" y="3" width="10" height="18" rx="3"/><path d="m9.5 10 2.5-2.5 2.5 2.5m-5 5 2.5-2.5 2.5 2.5"/>',
 brake:'<rect x="4" y="6" width="16" height="12" rx="3"/><path d="M8 12h8m-6-3h4m-4 6h4"/>',
 handbrake:'<circle cx="12" cy="12" r="6"/><path d="M4 7a9.6 9.6 0 000 10M20 7a9.6 9.6 0 010 10M12 8.6v4M12 15.2v.2"/>',
 aim:'<circle cx="12" cy="12" r="6.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1.2"/>',
 zoom:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>',
 up:'<path d="M12 20V4m-6 6 6-6 6 6M5 21h14"/>',
 down:'<path d="M12 4v15m-6-6 6 6 6-6M5 21h14"/>',
 land:'<path d="M12 3v10m-5-5 5 5 5-5M4 17h16M6 17v4m12-4v4"/>',
 jump:'<path d="M12 20V4M6 10l6-6 6 6M5 20h14"/>',
 crouch:'<circle cx="14" cy="6" r="2"/><path d="M13 8l-5 5h8l2 5h4M8 13l-2 5H2"/>',
 cockpit:'<path d="M3 16V9l4-4h10l4 4v7H3zM8 16v-5m8 5v-5M6 20h12M12 12v4"/>',
 doors:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M9 12H7m8 0h2"/>',
 wait:'<circle cx="12" cy="12" r="8"/><path d="M12 5v7l4 2"/>',
 motors:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 9l6 6M15 9l-6 6"/>',
 fan:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.8"/><path d="M12 10l1-6c4 1 4 5 1 7m0 1 6 1c-1 4-5 4-7 1m-1 0-1 6c-4-1-4-5-1-7m0-1-6-1c1-4 5-4 7-1"/>',
 ramp:'<path d="M4 5h16v10H4zM4 15l-2 6h20l-2-6M7 18h10"/>',
 doubleDoor:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18M9 11v2m6-2v2"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>'
});
export const vehicleIcon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(vehicleIconPaths[name]||'')+'</svg>';
// Side-specific panel icons depict a top-down cabin with the highlighted opening.
export function vehicleDoorIcon(id){
 if(id==='rampe')return vehicleIcon('ramp');if(id==='cabine')return vehicleIcon('doubleDoor');
 const left=id.endsWith('G'),rear=id.startsWith('trappe'),x=left?4:20,y=rear?17:10;
 return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="7" y="3" width="10" height="18" rx="3"/><path d="M9 7h6M9 16h6M'+x+' '+(y-3)+'v6" stroke-width="2.8"/><path d="M'+(left?4:20)+' '+y+'h'+(left?3:-3)+'"/></svg>';
}
