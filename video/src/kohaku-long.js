import {portraitMotion} from './ruby.js';
import {group,join,xy,rot} from './ruby-svg.js';
import {face} from './ruby-face.js';
import {locks} from './ruby-hair.js';
import {moonColors,moonPin} from './kohaku-hair.js';
import {hoodie} from './kohaku-body.js';

// Keep the original ears, angled brows and pout, including the speaking shapes.
export default function kohakuLong(options={}){
  const {neck,sway,twitch,tilt,nod,breath,dy,expression}=portraitMotion(options);
  const {back,top}=locks({sway,twitch,adorned:false});
  const portrait=join(
    moonColors,
    group(xy(0,dy*.46)+rot(tilt*.44,511,576),back),
    group(xy(0,2*breath+4*nod),hoodie(sway,'lavender')),
    group(neck,top+face(expression)+group(xy(8,6),moonPin(twitch)))
  );
  return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="-25 -25 1074 1074">'+
    '<g fill="none" stroke-linejoin="round" stroke-linecap="round">'+portrait.replaceAll('ruby-','kohaku-long-')+'</g></svg>';
}
