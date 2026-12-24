import {group,join,xy,rot} from './ruby-svg.js';
import {face} from './ruby-face.js';
import {locks} from './ruby-hair.js';
import {sailor} from './ruby-body.js';

const clamp = x=>Math.min(1,Math.max(0,x));
const ease = x=>clamp(x)**2*(3-2*clamp(x));
const pulse = (a,b,d)=>Math.exp(-(((a-b)/d)**2));

// The shoulders provide a fixed base for the neck. Keep the quiet pose at
// phase zero available for a still or for the two ends of a seamless loop.
export function portraitMotion({
  phase=0,time=phase*3,pose='rest',open=0,blink=0,age=1,remaining=1,ending=false,
  level=1, attention=0, reaction=0, gazeY=0, incline=0
}={}){
  const t=phase*2*Math.PI;
  const a=ease(age/.48)*(ending ? 1 : ease(remaining/.48))*level;
  const think=pose==='think'?a:0, point=pose==='point'?a:0, greet=pose==='wave'?a:0;
  // Let the question build before tilting, then look back to the listener.
  const accent=Math.min(1.45,.39*(age+remaining));
  const glance=think*ease((age-accent+.18)/.44)*ease((remaining-.12)/.44);
  const bow=ending?level*ease((1.35-remaining)/.44)*ease((remaining-.1)/.53):0;
  const nod=bow+.52*point*pulse(age,.60,.21)+.48*greet*pulse(age,.57,.19)+clamp(reaction);
  const twitch=level*(1.14*pulse(time%4.7,1.45,.105)+.57*pulse(time%4.7,1.68,.096))+
    .58*greet*pulse(age,.65,.16)+.93*think*pulse(age,accent+.07,.11);
  const breath=level*Math.sin(t), sway=level*(.95*Math.sin(t)+.42*Math.sin(1.67*t))+.74*glance-.48*point;
  const tilt=.7*level*Math.sin(t*.65)+2.4*think+3.45*glance-3.35*point-2.65*greet+incline;
  // The listener can turn toward a second speaker without moving the mouth.
  const look=level*2.6*Math.sin(.62*t)-14.5*point+9*think-7*glance+16*Math.max(-1,Math.min(1,attention));
  const up=-5.5*think-3.6*point+1.4*breath+gazeY;
  const dy=4.7*breath+5.3*greet*Math.sin(1.7*t)+22*nod-4.5*think+16*clamp(reaction);
  const neck=xy(-3*point,dy)+rot(tilt,470,681);
  return {
    neck, sway, twitch, tilt, nod, breath, dy,
    expression:{
      open:clamp(open), blink:ending&&remaining<1.35?ease((bow-.42)/.5):clamp(blink),
      look, up, brow:9*think+3*greet+3*point+2*twitch
    }
  };
}

export default function ruby(options){
  const {neck,sway,twitch,tilt,nod,breath,dy,expression}=portraitMotion(options);
  const {back,top}=locks({sway,twitch});
  const portrait=join(
    group(xy(0,dy*.46)+rot(tilt*.44,511,576),back),
    group(xy(0,2*breath+4*nod),sailor({sway})),
    group(neck,top+face(expression))
  );
  return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="-25 -25 1074 1074">'+
    '<g fill="none" stroke-linejoin="round" stroke-linecap="round">'+portrait+'</g></svg>';
}
