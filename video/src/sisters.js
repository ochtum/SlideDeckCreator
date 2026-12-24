import {guideMotion} from './guide.js';
import kohaku from './kohaku.js';
import kohakuLong from './kohaku-long.js';

const older='kohaku-long', younger='kohaku';
const portraits={[older]:kohakuLong, [younger]:kohaku};
const ease=x=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)};
const beat=(time,peak,fall=.24)=>ease((time-peak+.22)/.22)*ease((peak+fall-time)/fall);
const cuesByTimeline=new WeakMap();

export function hasSisters(t) {
  return t.items.some(c=>c.guide===older) && t.items.some(c=>c.guide===younger)
    && t.items.every(c=>Object.hasOwn(portraits,c.guide));
}

// Locate rests in the actual speech. Acknowledgements land on phrase breaks,
// with a longer reaction after a question, rather than following a metronome.
function plan(t) {
  if(cuesByTimeline.has(t))return cuesByTimeline.get(t);
  const fps=t.fps;
  const events=new Map();
  t.items.forEach((cue,index)=>{
    const isQuestion=/[?？]/.test(cue.text);
    const length=(cue.to-cue.from)/fps, rests=[];
    let last=cue.to-1;
    while(last>=cue.from && !t.mouth[last])last--;
    for(let f=cue.from;f<=last;){
      if(t.mouth[f]){f++;continue}
      const start=f;
      while(f<=last&&!t.mouth[f])f++;
      if((f-start)/fps>=.16 && (start-cue.from)/fps>.95 && (last-f)/fps>1.38)
        rests.push((start+Math.min((f-start)*.64,fps*.19)-cue.from)/fps);
    }
    const beats=[];
    if(last>=cue.from && length>1.35){
      const end=Math.min(length-.32,(last-cue.from)/fps+(isQuestion ? .19 : .12));
      if(length>5.15 && rests.length && index%3!==1) {
        const middle=rests.reduce((a,b)=>Math.abs(a-length*.44)<Math.abs(b-length*.44)?a:b);
        if(end-middle>1.75)beats.push([middle,.52,false]);
      }
      if(isQuestion||index%5!==1){
        if(!isQuestion && index%6===3 && end>1.8)beats.push([end-.43,.53,false]);
        beats.push([end,isQuestion ? .96 : .76,(index%3!==0||isQuestion)]);
      }
    }
    events.set(cue.id,{beats,index,isQuestion});
  });
  cuesByTimeline.set(t,events);
  return events;
}

// The upper sister looks down, the lower one looks up. Breathing, ear twitches
// and blinks keep their independent clocks even when the speaker changes.
export function sisterMotion(t,cue,f,name) {
  const long=name===older, speaking=name===cue.guide;
  const clock=guideMotion(t,cue,f);
  const {beats,isQuestion}=plan(t).get(cue.id);
  const elapsed=(f-cue.from)/t.fps, remaining=(cue.to-f)/t.fps;
  const local=f/t.fps;
  const blinkClock=long?(local+.91)%4.87:(local+.16)%4.17;
  const d=Math.min(blinkClock,(long?4.87:4.17)-blinkClock);
  const blink=1-ease((d-.035)/.075);
  const finale=(t.frames-f)/t.fps;
  const shared={
    time:local+(long?1.25:0),
    phase:long?local/3.6+.21:local/3,
    ending:finale<1.38,
    blink
  };
  if(speaking){
    return {...clock,...shared,open:t.mouth[f]/4,remaining:shared.ending?finale:clock.remaining};
  }
  const envelope=ease(elapsed/.38)*ease(remaining/.32)*ease((finale-1.35)/.28);
  const follow=ease(elapsed/.58)*ease(remaining/.5);
  let nod=0,eyes=blink;
  for(const [peak,strength,close] of beats) {
    const amount=beat(elapsed,peak,.33)*strength;
    nod=Math.max(nod,amount);
    if(close)eyes=Math.max(eyes,beat(elapsed,peak-.045,.17));
  }
  nod*=envelope;
  const slide=cue.pose==='point' && !isQuestion;
  const lookToSpeaker=slide ? .36+.64*ease((1.22-remaining)/.72) : 1;
  const tiltSign=long?-1:1;
  return {
    ...shared,pose:'rest',open:0,blink:eyes,age:elapsed,remaining:shared.ending?finale:remaining,
    attention:follow*(slide?-.88:-.23),
    reaction:nod,gazeY:follow*lookToSpeaker*(long?16:-17)+5*nod,
    incline:tiltSign*envelope*((isQuestion?3.15:1.3)*Math.sin(Math.min(elapsed*1.6,1.7))+.95*nod),
    level:.85+.15*ease((1.55-finale)/.2)
  };
}

// Outline numerals keep the page count independent of installed fonts.
const numerals=[
 'M5 0 C-1.6 0 -1.6 16 5 16 S11.6 0 5 0Z','M2 3 L5 0 V16 M1 16 H9',
 'M.5 3 Q2 -.1 5 0 C10 0 11 5 7.7 8.5 L.5 16 H10',
 'M.6 2.2 Q2.3 0 5 0 C11 0 11 7.5 5 7.5 H3.5 M5 7.5 C12 7.5 11 16 5 16 Q2 16 .5 14',
 'M8 16 V0 L0 11 H10','M9 0 H1 L.7 7.4 C13 3.4 12 16 4.7 16 Q2 16 0 14',
 'M9 1.5 C3 -3 0 3.7 0 10.3 C0 18.5 10 17.5 10 11.4 C10 5.8 3.4 4.6 0 9.8',
 'M0 0 H10 L3 16','M5 7.5 C-1 6.6 -1 0 5 0 S11 6.6 5 7.5 C-2 8.7 -1 16 5 16 S12 8.7 5 7.5Z',
 'M1 14.5 C7 19 10 12.3 10 5.7 C10 -2.5 0 -1.5 0 4.6 C0 10.2 6.6 11.4 10 6.2'
];
const number=(n,x)=>Array.from(String(n).padStart(2,'0'),(digit,i)=>
  '<path transform="translate('+(x+i*15)+' 16)" d="'+numerals[Number(digit)]+'"/>').join('');
const backdrop='<defs><linearGradient id="rail" x1="0" y1="0" x2="0" y2="1">'+
  '<stop stop-color="#0a2949"/><stop offset="1" stop-color="#04162a"/></linearGradient></defs>'+
  '<rect width="270" height="580" fill="url(#rail)"/>'+
  '<path d="M29 24 H75 M195 24 H241 M32 310 H238" stroke="#31506a" stroke-width="1.4"/>';

function seat(t,cue,f,name,y) {
  const long=name===older, active=cue.guide===name;
  const accent=long?'#d2b2ff':'#65efd4';
  const opts=sisterMotion(t,cue,f,name);
  const svg=portraits[name](opts);
  const art=svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'));
  const color=active?(long?'#36365e':'#0d4854'):'#102e49';
  const circle='<circle r="111" fill="'+color+'" stroke="'+(active?accent:'#2b4c65')+'" stroke-width="'+(active?3:1.5)+'"/>';
  const bars=[.55,1,.7].map((factor,i)=>{
    const h=4+factor*(6+14*opts.open);
    return '<path d="M'+((i-1)*7)+' '+(-h/2)+'v'+h+'" stroke="#09273f" stroke-width="4.2" stroke-linecap="round"/>';
  }).join('');
  const badge=active?'<g transform="translate(83 79)"><circle r="20" stroke="#082440" stroke-width="3" fill="'+accent+'"/>'+bars+'</g>':'';
  return '<g transform="translate(135 '+y+')">'+circle+
    '<g transform="scale(.213) translate(-512 -512)">'+art+'</g>'+badge+'</g>';
}

export function sistersSvg(t,cue,f) {
  const pages=t.items.at(-1).page;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="270" height="580" viewBox="0 0 270 580">'+backdrop+
    '<g fill="none" stroke="#aecbe0" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round">'+
    number(cue.page,94)+'<path d="M138 15 L132 33"/>'+number(pages,151)+'</g>'+
    seat(t,cue,f,older,179)+seat(t,cue,f,younger,441)+'</svg>';
}
