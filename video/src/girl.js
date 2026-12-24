import {group, join, xy, rot} from './sakura-svg.js';
import {face} from './sakura-face.js';
import {locks} from './sakura-hair.js';
import {costume} from './sakura-body.js';
import {legs} from './sakura-legs.js';

const clamp = x => Math.max(0,Math.min(x,1));
function ease(x) {
  const n = clamp(x);
  return n*n*(3-2*n);
}

// The legs anchor the pose. The neck, wrists and elbows pivot independently.
// All motion depends on the frame clock so that scrubbing and export agree.
export default function girl({
  open=0, blink=0, pose='rest', phase=0, age=1, remaining=1, ending=false, time=phase*3
}={}){
  const t = phase*2*Math.PI;
  const active = ease(age/.42) * (ending ? 1 : ease(remaining/.35));
  const point = pose==='point' ? active : 0;
  const wave = pose==='wave' ? active : 0;
  const think = pose==='think' ? active : 0;
  const bow = ending ? ease((1.36-remaining)/.45)*ease((remaining-.14)/.6) : 0;
  const tilt = .85*Math.sin(t*.72) - 1.45*point + 3.6*think + 1.5*wave - 3.8*bow;
  const torso = xy(-6*bow, 3.1*Math.sin(t) + 5*bow) + rot(-1.15*bow,561,1000);
  const neck = xy(-1.8*point, 2.2*Math.sin(t-.4)+13*bow) + rot(tilt,470,509);
  const {back,top} = locks(t);
  const {body,front} = costume({point,wave,think,t});
  const head = face({
    open:clamp(open), blink:ending && remaining<1.28 ? 1 : blink, think,
    look: 4.5*point - 2*think + .85*Math.sin(t*.54),
  });
  const art=join(
    group(torso, group(neck,back)),
    legs(),
    group(torso,join(body,group(neck,top+head),front))
  );
  return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="720" viewBox="22 26 990 1485">'+
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+art+'</g></svg>';
}
