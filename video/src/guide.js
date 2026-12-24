import cat from './cat.js';
import girl from './girl.js';
import ruby from './ruby.js';
import kohaku from './kohaku.js';
import kohakuLong from './kohaku-long.js';

const guides = {cat, girl, ruby, kohaku, 'kohaku-long':kohakuLong};
export const guideChoices = Object.keys(guides).join('|');

export function selectGuide(override, scriptGuide, cueGuide) {
  const name = override ?? cueGuide ?? scriptGuide ?? 'cat';
  if (typeof name !== 'string' || !Object.hasOwn(guides, name)) {
    throw new Error('Expected --guide '+guideChoices);
  }
  return name;
}

export function assignGuides(t, override, scriptGuide) {
  return {...t, items:t.items.map(cue=>({
    ...cue, guide:selectGuide(override,scriptGuide,cue.guide)
  }))};
}

// All positions are absolute frame numbers, even for a nested Remotion Sequence.
// Keep the gesture continuous when adjacent subtitles use the same pose.
export function guideMotion(t, cue, f) {
  const {items, fps} = t;
  const i = items.findIndex(item => item.id === cue.id);
  if (i < 0 || !Number.isInteger(f) || f < cue.from || f >= cue.to) {
    throw new Error('Frame ' + f + ' outside guide cue ' + cue.id);
  }
  const pose = cue.pose ?? 'rest';
  let first = i, last = i;
  const continues = it => it.guide === cue.guide && (it.pose ?? 'rest') === pose;
  while (first > 0 && continues(items[first-1])) first--;
  while (last+1 < items.length && continues(items[last+1])) last++;
  const b = f % 157;
  const distance = Math.min(Math.abs(b-54), Math.abs(b-142));
  return {
    phase: f/(3*fps), open: t.mouth[f]/4, pose,
    blink: f >= t.frames-5 || distance <= 1 ? 1 : distance === 2 ? .45 : 0,
    time: f/fps,
    age: (f-items[first].from)/fps,
    remaining: (items[last].to-f)/fps,
    ending: cue.page === items.at(-1).page,
  };
}

export function guideSvg(name, t, cue, f) {
  const draw = guides[selectGuide(name)];
  return draw(guideMotion(t, cue, f));
}
