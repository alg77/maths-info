// Registre des mécaniques d'énigmes (composants réutilisables). Un nouveau scénario peut en ajouter :
//   import { registerMechanic } from './index.js'; registerMechanic('monType', (ctx) => element);
import { opsMachine, translateLock, stepAssembly, garland, simplify, equalityTest, quickChallenges, recipe, triangleBeams } from './numeric.js';
import { fractionMatch, fractionOrder, fractionCalc } from './fractions.js';
import { symRecognize, stainedGlass, seal, geoTask } from './geometry.js';
import { solidInspect, netChoice, customWrap, cavalier } from './solids.js';

export const MECHANICS = {
  opsMachine, translateLock, stepAssembly, garland, simplify, equalityTest, quickChallenges, recipe, triangleBeams,
  fractionMatch, fractionOrder, fractionCalc,
  symRecognize, stainedGlass, seal, geoTask,
  solidInspect, netChoice, customWrap, cavalier,
};
export function registerMechanic(name, fn) { MECHANICS[name] = fn; }
