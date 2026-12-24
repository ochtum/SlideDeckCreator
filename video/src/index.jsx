import React, {memo, useMemo} from 'react';
import {AbsoluteFill, Composition, Html5Audio, Img, Sequence, interpolate, registerRoot,
  staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {assignGuides,guideSvg} from './guide.js';
import {hasSisters,sistersSvg} from './sisters.js';
import {cast,namedSisters} from './nekomiya.js';
import {Opening, Emblem} from './opening.jsx';
import {group, sizeFor, slidePath, verify} from './timeline.js';

const mint = '#6ceada';
const clamp = {extrapolateLeft:'clamp', extrapolateRight:'clamp'};
const two = n => String(n).padStart(2,'0');
const box = (left,top,width,height) => ({position:'absolute',left,top,width,height});

const Rail = memo(function Rail({index,count,chapters,chapterIndex,page,series}) {
  return <div style={{...box(1650,18,270,915),textAlign:'center',color:'#f6fbff',fontWeight:700}}>
    <div style={{...box(28,19,214,58),fontSize:sizeFor(series,26,172),borderBottom:'2px solid #26516a'}}>
      <span style={{display:'inline-flex',alignItems:'center',gap:4,marginRight:15}}>
        {[12,25,18].map(h => <span key={h} style={{background:mint,borderRadius:4,width:5,height:h}}/>)}
      </span>{series}
    </div>
    <div style={{...box(0,132,270,42),fontSize:27,color:mint}}>第 {chapterIndex+1} 章</div>
    <div style={{...box(34,196,202,6),display:'flex',gap:4}}>
      {chapters.map((x,i) => <div key={x.from} style={{flex:1, borderRadius:4,
        background:i===chapterIndex ? mint : i<chapterIndex ? '#2b8287' : '#26506c'}}/>)}
    </div>
    <div style={{...box(0,224,270,58),fontSize:sizeFor(page.chapter,35,235),lineHeight:'58px'}}>{page.chapter}</div>
    <div style={{...box(0,285,270,44),fontSize:sizeFor(page.title,25,230),color:'#c3dbef',lineHeight:'44px'}}>{page.title}</div>
    <div style={{...box(134,382,2,58),background:'#33738b'}}/>
    <div style={{...box(131,378,8,8),borderRadius:8,background:mint}}/>
    <div style={{...box(0,476,270,46),fontSize:23,color:'#afcde1',fontVariantNumeric:'tabular-nums'}}>
      {two(index+1)}　/　{two(count)}
    </div>
  </div>;
});

const portraitStage = {...box(1656,665,258,258),transform:'scale(0.5375)'};
const stages = {
  cat: {...box(1666,566,248,372),transform:'scale(0.516667)'},
  girl: {...box(1656,553,258,387),transform:'scale(0.5375)'},
  ruby: portraitStage,
  kohaku: portraitStage,
  'kohaku-long': portraitStage,
};

function Guide({name, t, cue, together}) {
  const f=useCurrentFrame()+cue.from;
  if(together) return <div style={box(1650,354,270,580)}
    dangerouslySetInnerHTML={{__html:sistersSvg(t,cue,f)}}/>;
  const svg=guideSvg(name,t,cue,f);
  // The SVG is drawn entirely by the bundled guide, with no script text inserted.
  return <div style={{...stages[name ?? 'cat'],transformOrigin:'top left'}}
    dangerouslySetInnerHTML={{__html:svg}}/>;
}

function Focus({rect}) {
  const f=useCurrentFrame();
  const {fps}=useVideoConfig();
  if(!rect) return null;
  const [x,y,w,h]=rect;
  const rise=interpolate(f,[0,Math.max(1,Math.round(fps*.22))],[.34,1],clamp);
  return <div style={{...box(x+15,y+15,w+6,h+6),borderRadius:8,border:'3px solid #e9910a',
    background:'rgba(255,205,52,.115)',opacity:rise}}>
    {x>25 && <div style={{...box(-23,h/2-10,0,0),borderTop:'10px solid transparent',
      borderBottom:'10px solid transparent',borderLeft:'13px solid #e9910a'}}/>}
  </div>;
}
function Caption({text,who}) {
  if(who && text) return <div style={{...box(38,955,1844,112),display:'flex',alignItems:'center',
    justifyContent:'center',gap:28,fontWeight:700,whiteSpace:'nowrap'}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,
      width:148,height:62,background:who.color,borderRadius:31,fontSize:34,color:'#081d35'}}>
      <Emblem who={who} size={35} color="#081d35"/>{who.name}
    </div>
    <div style={{fontSize:sizeFor(text,45,1610)}}>{text}</div>
  </div>;
  return <div style={{...box(44,955,1832,112),fontWeight:700,fontSize:sizeFor(text,45,1770),
    whiteSpace:'nowrap',display:'flex',alignItems:'center',justifyContent:'center'}}>{text}</div>;
}
function Progress({frames}) {
  const f=useCurrentFrame();
  return <div style={{...box(0,1074,1920,6),background:'#44dfcd',transformOrigin:'left',
    transform:'scaleX('+ (f+1)/frames +')'}}/>;
}
function Lesson({timeline, series, guide, guideOverride}) {
  const t=useMemo(()=>assignGuides(timeline,guideOverride,guide),[timeline,guideOverride,guide]);
  const together=useMemo(()=>hasSisters(t),[t]);
  const named=together && namedSisters(t);
  const pages=useMemo(()=>group(t.items,'page'),[t]);
  const chapters=useMemo(()=>group(t.items,'chapter'),[t]);
  return <AbsoluteFill style={{background:'linear-gradient(165deg,#03162f,#0a2949 55%,#03152a 90%)',
    fontFamily:'"Noto Sans JP","Yu Gothic","Meiryo",sans-serif',color:'white',fontKerning:'none'}}>
    <Html5Audio src={staticFile('narration.wav')} />
    <div style={{...box(1666,540,245,382),backgroundImage:'radial-gradient(#154364 1px,transparent 1.3px)',backgroundSize:'24px 24px'}}/>
    <div style={{...box(18,951,1884,2),background:'#1d4760'}}/>
    {pages.map((page,i)=><Sequence key={page.page} name={two(page.page)+' '+page.title}
      from={page.from} durationInFrames={page.to-page.from} layout="none">
      <Img src={staticFile(slidePath(page.page))} style={{...box(18,18,1632,918),borderRadius:12}}/>
      <Rail page={page} index={i} count={pages.length} chapters={chapters}
        chapterIndex={chapters.findIndex(c=>c.from<=page.from && page.from<c.to)} series={series}/>
      {i===pages.length-1 && <div style={{...box(68,850,1532,54),lineHeight:'54px',fontSize:27,
        fontWeight:600,textAlign:'center',color:'#a3f4ee',background:'#051f3f',borderRadius:10}}>{t.credit}</div>}
      {page.cues.map(cue=><Sequence key={cue.id} name={cue.id+' '+cue.text}
        layout="none" from={cue.from-page.from} durationInFrames={cue.to-cue.from}>
        {named && cue.id===cast[cue.guide].intro && <Opening cue={cue}/>}
        <Focus rect={cue.focus}/>
        <Guide name={cue.guide} t={t} cue={cue} together={together}/>
        <Caption text={cue.text} who={named && cast[cue.guide]}/>
      </Sequence>)}
    </Sequence>)}
    <Progress frames={t.frames}/>
  </AbsoluteFill>;
}
const Root=()=> <Composition id="SlideLesson" component={Lesson} width={1920} height={1080}
  fps={24} durationInFrames={24} defaultProps={{timeline:null,series:'スライド解説',guide:'cat'}}
  calculateMetadata={async ({props,abortSignal})=>{
    const timeline=verify(props.timeline ?? await fetch(staticFile('timeline.json'),{signal:abortSignal}).then(r=>r.json()));
    return {durationInFrames:timeline.frames, fps:timeline.fps,props:{...props,timeline,series:timeline.series??props.series}};
  }}/>;
registerRoot(Root);
