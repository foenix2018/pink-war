// plan du Creuset (dist/m01-creuset-plan.js) → plan.json, lu par les zones Blender : une seule source pour le jeu et le décor
import * as P from '../../../dist/m01-creuset-plan.js';import {writeFileSync} from 'node:fs';
writeFileSync(new URL('./plan.json',import.meta.url),JSON.stringify({portes:P.CREUSET_PORTES,pupitres:P.CREUSET_PUPITRES,reserves:P.CREUSET_RESERVES,arene:P.CREUSET_ARENE,sols:P.CREUSET_SOLS,coulees:P.CREUSET_COULEES,bassins:P.CREUSET_BASSINS,tabliers:P.CREUSET_TABLIERS,ponts:P.CREUSET_PONTS,gorge:P.CREUSET_GORGE}));
