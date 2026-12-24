// All timing is in half-open frame intervals. Never add up rounded seconds.
export function group(items, key) {
  const runs = [];
  for (const cue of items) {
    const prior = runs.at(-1);
    if (!prior || prior[key] !== cue[key]) {
      runs.push({...cue, cues: [cue]});
    } else {
      prior.cues.push(cue);
      prior.to = cue.to;
    }
  }
  return runs;
}

export function verify(t) {
  const {fps, frames, mouth, items, credit} = t;
  if (!Number.isInteger(fps) || fps < 1 || !items.length || !credit ||
      mouth.length !== frames || !mouth.every(m => Number.isInteger(m) && m >= 0 && m <= 4)) {
    throw new Error('Invalid audio timeline, mouth data or credit');
  }
  const ids = new Set();
  let next = 0, lastPage = 0;
  for (const it of items) {
    if (next !== it.from || it.to <= next || !Number.isInteger(it.to) ||
        !Number.isInteger(it.page) || it.page < 1 || it.page < lastPage ||
        !it.id || ids.has(it.id) || !it.title || !it.chapter || typeof it.text !== 'string') {
      throw new Error('Bad cue ' + it.id);
    }
    if (it.focus) {
      const [x, y, w, h] = it.focus;
      if (it.focus.length !== 4 || !it.focus.every(Number.isFinite) ||
          x < 0 || y < 0 || w <= 0 || h <= 0 || x+w > 1632 || y+h > 918) {
        throw new Error('Focus outside slide at ' + it.id);
      }
    }
    if (it.text.includes('\n') || Array.from(it.text).length > 64) {
      throw new Error('Split long caption at ' + it.id);
    }
    ids.add(it.id);
    next = it.to;
    lastPage = it.page;
  }
  if (next !== frames) throw new Error('End time mismatch');
  return t;
}
export const slidePath = number => 'slides/' + String(number).padStart(2, '0') + '.png';
export const sizeFor = (text, max, width) => Math.min(max, Math.floor(width / Math.max(1, [...text].length)));
