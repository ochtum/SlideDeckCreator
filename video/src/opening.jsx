import React from 'react';
import {useCurrentFrame} from 'remotion';
import {cast} from './nekomiya.js';

const spark = 'M0 -14 Q1 -1 11 0 Q1 1 0 14 Q-1 1 -11 0 Q-1 -1 0 -14Z';
export function Emblem({who,size,color=who.color}) {
  return <svg viewBox="0 0 100 100" width={size} height={size} fill={color}>
    {who===cast.kohaku
      ? <path stroke={color} strokeWidth="6" strokeLinejoin="round" d="M50 9 63 36 93 40 71 61 76 90 50 76 24 90 29 61 7 40 37 36Z"/>
      : <><path d="M56 5A45 45 0 1 0 95 62 A37 37 0 0 1 56 5Z"/>
        <path transform="translate(69 30) scale(1.42)" d={spark}/></>}
  </svg>;
}

function Constellations({frame}) {
  return <svg width="1632" height="918" viewBox="0 0 1632 918" style={{position:'absolute',inset:0}}>
    <g stroke="#9ab7fa" fill="none" strokeWidth="1.6" opacity=".24">
      <path d="M-18 261 L101 292 211 128 348 205 430 82 570 53"/>
      <path d="M1680 590 1534 646 1449 799 1320 790 1276 878 1090 930"/>
      <path d="M1160 -20 Q1492 74 1670 388 M-40 540 Q94 824 502 950"/>
      <path d="M-80 728 Q306 1120 832 868 T1710 732" opacity=".58"/>
    </g>
    {[ [101,292],[211,128],[348,205],[430,82],[570,53],[1534,646],[1449,799],[1320,790],[1276,878] ]
      .map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3===1?6:4} fill="#b9e9ff"/>)}
    {Array.from({length:76},(_,i)=><circle key={i} cx={(i*7723+91)%1632} cy={(i*i*377+381)%918}
      r={1.3+i%3*.6} fill="#d7f2ff" opacity={.34+.2*Math.sin(frame*.064+i*5)}/>)}
    {[[138,572,1.7],[304,363,.84],[1415,209,1.5],[1352,337,.86],[347,793,1],[1083,827,1.18],
      [1191,173,.84],[500,218,1],[1426,238,.55],[178,560,.66]].map(([x,y,k],i)=>
      <path key={i} d={spark} transform={'translate('+x+' '+y+') scale('+k*(.96+.13*Math.sin(frame*.08+i))+')'}
        fill={i%2?'#aeffec':'#e3d3ff'}/>)}
  </svg>;
}

function Presenter({who,x,active,pulse}){
  return <div style={{position:'absolute',left:x,top:465,width:480,height:298,
    display:'flex',alignItems:'center',justifyContent:'center',gap:38}}>
    <div style={{transform:'scale('+(1+pulse*.09)+')',filter:active?'drop-shadow(0 0 18px '+who.color+'55)':'none'}}>
      <Emblem who={who} size={118}/>
    </div>
    <div style={{textAlign:'center',paddingBottom:10}}>
      <div style={{fontSize:32,color:who.color,lineHeight:1.6,letterSpacing:7,paddingLeft:7}}>{who.reading}</div>
      <div style={{fontSize:104,lineHeight:1.2,letterSpacing:5,paddingLeft:5}}>{who.name}</div>
      <div style={{fontSize:32,color:who.color,marginTop:18}}>{who.role}　{who.job}担当</div>
    </div>
  </div>;
}

export function Opening({cue}){
  const f=useCurrentFrame();
  const pulse=Math.sin(Math.PI*Math.min(1,f/18));
  return <div style={{position:'absolute',left:18,top:18,width:1632,height:918,overflow:'hidden',borderRadius:12,
    background:'radial-gradient(ellipse at 17% 63%,#44367299,transparent 54%),radial-gradient(ellipse at 84% 70%,#0d687899,transparent 49%),linear-gradient(125deg,#142449,#061b3c 59%,#092947)',
    fontWeight:700,textAlign:'center'}}>
    <Constellations frame={cue.from+f}/>
    <div style={{position:'absolute',left:0,top:133,width:1632}}>
      <div style={{color:'#bae4fa',fontSize:36,paddingLeft:15,letterSpacing:15}}>ねこみや　しまい</div>
      <div style={{fontSize:132,lineHeight:1.32,letterSpacing:12,paddingLeft:12}}>猫宮姉妹</div>
    </div>
    <svg style={{position:'absolute',left:254,top:384}} width={1124} height={102}>
      <g stroke="#9ec4e4" strokeWidth="2" opacity=".65"><path d="M36 46 H494 M630 46 H1088"/></g>
      <g fill="#d6ecff"><path d={spark} transform="translate(36 46)"/><path d={spark} transform="translate(1088 46)"/></g>
      <g transform="translate(562 46)" fill="none" stroke="#d6e7ff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-36 3Q-46 -10 -38 -36L-15 -20Q0 -23 15 -20L38 -36Q46 -10 36 3Q43 30 0 30Q-43 30 -36 3Z"/>
        <path d="M-20 0L-20 5M20 0L20 5M-7 10Q-4 14 0 10Q4 14 7 10M-30 3L-48 -1M30 3L48 -1M-30 12L-48 16M30 12L48 16"/>
      </g>
    </svg>
    <div style={{position:'absolute',left:815,top:528,height:177,width:2,background:'#5b799c'}}/>
    {Object.entries(cast).map(([guide,who],i)=>
      <Presenter key={guide} who={who} x={279+i*594} active={guide===cue.guide} pulse={guide===cue.guide?pulse:0}/>)}
  </div>;
}
