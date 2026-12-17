// Colour of the heroes' lights (glowing lines, helmet trims, lenses) on outfits 1 to 5: blue for LYLU, pink for
// GHJU (art direction, 10 December 2026: « garde bien les lumières bleu pour LYLU et rose pâle pour GHJU »).
// Outfit 6 « Ultimate Carbon » keeps its own colours for now.
export const HERO_LIGHT = Object.freeze({ ghju: 0xff398d, lylu: 0x51b5ff });
export const isBlueHero = profile => !!profile?.masculine || profile?.id === 'lylu';
export const heroLight = profile => isBlueHero(profile) ? HERO_LIGHT.lylu : HERO_LIGHT.ghju;
