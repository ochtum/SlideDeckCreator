import {portraitMotion} from './ruby.js';
import {group,join,xy,rot,p,flat,N} from './ruby-svg.js';
import {face} from './ruby-face.js';
import {hair,shadow} from './kohaku-hair.js';
import {hoodie} from './kohaku-body.js';

function eyebrows(brow){
 return group(xy(0,-brow),p('M531 439 Q565 427 588 447','none',7));
}
function smile(open){
 if(open<.075) return p('M392 687 Q405 708 421 690 Q438 710 452 687','none',7.4,'#702229');
 const height=N(704+open*29), width=N(20+open*16);
 const d='M'+(422-width)+' 686 Q421 696 '+(422+width)+' 686 C'+(424+width)+' '+height+' '+(422-width)+' '+height+' '+(422-width)+' 686Z';
 return join(flat(d,'@open'),
    open>.4?'<clipPath id="kohaku-smile"><path d="'+d+'"/></clipPath><g clip-path="url(#kohaku-smile)">'+
      flat('M391 732 Q414 '+N(671+open*26)+' 456 720 L456 740 H391Z','#ffa59c')+'</g>':'',
    p(d,'none',6,'#641e23'));
}

// Use the existing speech and gesture clock with independent hair, suit and face layers.
export default function kohaku(options={}){
 const {neck,sway,twitch,breath,nod,expression}=portraitMotion(options);
 const {back,fringe}=hair({sway,twitch});
 const portrait=join(
   group(neck,back),
   group(xy(0,2*breath+4*nod),hoodie(sway)),
   group(neck,face(expression,{fringe,shadow,eyebrows,mouth:options.pose==='think'?undefined:smile}))
 );
 return '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="-25 -25 1074 1074">'+
   '<g fill="none" stroke-linejoin="round" stroke-linecap="round">'+portrait.replaceAll('ruby-','kohaku-')+'</g></svg>';
}
