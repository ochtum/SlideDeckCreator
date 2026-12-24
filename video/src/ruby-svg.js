// Portrait coordinates are in the original 1024×1024 frame. Prefix the paint
// servers so that embedding this portrait alongside the standing pose is safe.
export const ink = '#30140f';
export const N = n => Math.round(n*100)/100;
const color = c => c.startsWith('@') ? 'url(#ruby-' + c.slice(1) + ')' : c;
const paint = (fill, w, stroke) =>
  `fill="${color(fill)}" stroke="${w ? color(stroke) : 'none'}" stroke-width="${w}"`;
export const p = (d, fill='none', w=5, stroke=ink) => `<path d="${d}" ${paint(fill,w,stroke)}/>`;
export const flat = (d,fill) => p(d,fill,0);
export const oval = (x,y,rx,ry,fill,w=0,stroke=ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${paint(fill,w,stroke)}/>`;
export const group = (transform,children,opacity=1) =>
  `<g transform="${transform}" opacity="${N(opacity)}">${children}</g>`;
export const xy = (x,y) => `translate(${N(x)} ${N(y)})`;
export const rot = (a,x=0,y=0) => `rotate(${N(a)} ${x} ${y})`;
export const join = (...paths) => paths.join('');
export function grad(id, colors, radial=false) {
  const kind = radial ? 'radialGradient' : 'linearGradient';
  const coords = radial ? 'cx=".5" cy=".5" r=".5"' : 'x1="0" y1="0" x2=".13" y2="1"';
  const stops=colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`);
  return `<${kind} id="ruby-${id}" ${coords}>${stops.join('')}</${kind}>`;
}
