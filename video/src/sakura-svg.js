// Local coordinates match the proportions of the original 1024 × 1536 standing pose.
export const ink = '#402e2c';
export const N = x => Math.round(x * 100) / 100;
const color = c => c.startsWith('@') ? 'url(#sakura-'+c.slice(1)+')' : c;
export const p = (d,c='none',w=4,s=ink) => `<path d="${d}" fill="${color(c)}" stroke="${w?color(s):'none'}" stroke-width="${w}"/>`;
export const flat = (d,c) => p(d,c,0);
export const oval = (x,y,rx,ry,c,w=0,s=ink) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color(c)}" stroke="${w?color(s):'none'}" stroke-width="${w}"/>`;
export const group = (trans,inner,opacity=1) => `<g transform="${trans}" opacity="${opacity}">${inner}</g>`;
export const xy = (x,y) => 'translate('+N(x)+' '+N(y)+')';
export const rot = (a,x=0,y=0) => 'rotate('+N(a)+' '+x+' '+y+')';
export const join = (...paths)=>paths.join('');
export function grad(id,colors,radial=false){
  const name=radial?'radialGradient':'linearGradient';
  const dir=radial?'cx="50%" cy="50%" r="50%"':'x1="0" y1="0" x2="0.13" y2="1"';
  return `<${name} id="sakura-${id}" ${dir}>`+colors.map((c,i)=>
    `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')+`</${name}>`;
}
