// The paired introductions opt this edition into named speaker labels.
// Unnamed dialogue and single-host recordings keep their original layout.
export const cast = {
  'kohaku-long': {name:'月乃', reading:'つきの', role:'姉', job:'解説', color:'#d7baff', intro:'intro-tsukino'},
  kohaku: {name:'星乃', reading:'ほしの', role:'妹', job:'質問', color:'#71f2d9', intro:'intro-hoshino'}
};
export const namedSisters = t => Object.entries(cast).every(([guide, who], i) =>
  t.items[i]?.id === who.intro && t.items[i].guide === guide);
