import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSrt} from '@remotion/captions';
import {describe} from './export.mjs';
import {group, verify, sizeFor, slidePath} from './src/timeline.js';
import cat from './src/cat.js';
import girl from './src/girl.js';
import ruby, {portraitMotion} from './src/ruby.js';
import {face} from './src/ruby-face.js';
import kohaku from './src/kohaku.js';
import kohakuLong from './src/kohaku-long.js';
import {assignGuides, guideMotion, guideSvg, selectGuide} from './src/guide.js';
import {hasSisters, sisterMotion, sistersSvg} from './src/sisters.js';
import {namedSisters} from './src/nekomiya.js';

const title='次の対応を決める';
const sample=()=>({
  frames:96, fps:24, credit:'VOICEVOX:四国めたん',mouth:Array.from({length:96},(_,i)=>i%5),
  items:[
    {page:1,title,id:'opening',chapter:'相談',from:0,to:25,text:'共有したい。'},
    {page:1,title,id:'question',chapter:'相談',from:25,to:47,text:'何に困りますか？',focus:[250,33,300,55]},
    {page:2,title,id:'pause',chapter:'要件を確認',from:47,to:59,text:''},
    {page:2,title,id:'answer',chapter:'要件を確認',from:59,to:77,text:'担当者が不在です。'},
    {page:3,title,id:'close',chapter:'相談',from:77,to:96,text:'以上です。'},
  ]
});
test('sister dialogue keeps turn labels in the transcript only',()=>{
  const t=sample();
  t.voices=[{speaker:58},{speaker:8}];
  for(const cue of t.items) cue.guide=cue.page===1?'kohaku':'kohaku-long';
  const {guide,srt}=describe(t,{},'demo.mp4','hash');
  assert.ok(guide.includes('**妹**　共有したい。何に困りますか？'));
  assert.ok(guide.includes('**姉**　担当者が不在です。'));
  assert.doesNotMatch(srt,/姉|妹/);
});
test('the paired introductions identify the sisters and keep names out of spoken subtitles',()=>{
  const t=sample();
  t.voices=[{speaker:58,name:'猫使ビィ'},{speaker:8,name:'春日部つむぎ'}];
  t.items[0].id='intro-tsukino';
  t.items[1].id='intro-hoshino';
  for(const [i,c] of t.items.entries()) {
    c.guide=i%2 ? 'kohaku':'kohaku-long';
    c.speaker=i%2 ? 58:8;
  }
  assert.ok(namedSisters(t));
  assert.ok(!namedSisters(assignGuides(t,'kohaku')));
  const {guide,srt}=describe(t,{},'demo.mp4','hash');
  assert.match(guide,/月乃.*つきの.*春日部つむぎ/);
  assert.match(guide,/星乃.*ほしの.*猫使ビィ/);
  assert.ok(guide.includes('**月乃**　共有したい。'));
  assert.ok(guide.includes('**星乃**　何に困りますか？'));
  assert.doesNotMatch(srt,/月乃|星乃/);
});
test('frame intervals and chapter boundaries are half-open and preserve order',()=>{
  const t=verify(sample());
  assert.deepEqual(group(t.items,'page').map(p=>[p.from,p.to]),[[0,47],[47,77],[77,96]]);
  assert.deepEqual(group(t.items,'chapter').map(p=>p.chapter),['相談','要件を確認','相談']);
  assert.equal(slidePath(6),'slides/06.png');
  assert.ok(sizeFor('あ'.repeat(64),45,1770)*64<=1770);
});
test('fail early when script cannot match the timeline',()=>{
  for (const change of [t=>t.items[1].from++,t=>t.items[0].to--,t=>t.items[3].page=1,t=>t.frames++,
    t=>t.items[2].id='question',t=>t.mouth[0]=5,t=>t.items[1].focus=[400,800,120,120]]){
    const t=sample();
    change(t);
    assert.throws(()=>verify(t));
  }
});
test('export rounds endpoints once, skips silent holds and credits the speaker',()=>{
  const t=verify(sample());
  const result=describe(t,{title:'相談 #1'},'営業の相談.mp4','0123');
  assert.equal(result.subtitleName,'営業の相談.ja.srt');
  assert.ok(result.guide.includes(t.credit));
  assert.ok(result.guide.includes('](./editing/'));
  assert.ok(result.metadata.includes('comment=timeline-sha256=0123'));
  assert.equal(result.metadata.split('[CHAPTER]').length-1,3);
  const {captions}=parseSrt({input:result.srt,strict:true});
  assert.deepEqual(captions.map(c=>[c.startMs,c.endMs]),[[0,1042],[1042,1958],[2458,3208],[3208,4000]]);
  assert.deepEqual(captions.map(c=>c.text),t.items.filter(c=>c.text).map(c=>c.text));
});
test('guide responds to pose and voice, and renders deterministically when seeking',()=>{
  const a=cat({phase:0.8,open:0,pose:'wave'});
  assert.notEqual(a,cat({phase:.8,open:1,pose:'wave'}));
  assert.notEqual(a,cat({phase:.8,open:0,pose:'point'}));
  assert.equal(a,cat({phase:.8,open:0,pose:'wave'}));
});
test('CLI guide takes precedence over script and defaults to the existing cat',()=>{
  assert.equal(selectGuide(),'cat');
  assert.equal(selectGuide(undefined,'girl'),'girl');
  assert.equal(selectGuide('cat','girl'),'cat');
  assert.equal(selectGuide('girl','cat'),'girl');
  assert.equal(selectGuide(undefined,'ruby'),'ruby');
  assert.equal(selectGuide('ruby','girl'),'ruby');
  assert.equal(selectGuide('girl','ruby'),'girl');
  assert.equal(selectGuide(undefined,'kohaku'),'kohaku');
  assert.equal(selectGuide('kohaku','ruby'),'kohaku');
  assert.equal(selectGuide('ruby','kohaku'),'ruby');
  assert.equal(selectGuide(undefined,'kohaku-long'),'kohaku-long');
  assert.equal(selectGuide('kohaku-long','kohaku'),'kohaku-long');
  assert.equal(selectGuide('kohaku','kohaku-long'),'kohaku');
  assert.throws(()=>selectGuide('constructor'),/--guide/);
  assert.throws(()=>selectGuide(['ruby']),/--guide/);
  assert.throws(()=>selectGuide('other'),/--guide/);
  assert.throws(()=>selectGuide(undefined,'other'),/--guide/);
});
test('sister changes reset gestures but CLI appearance overrides every cue',()=>{
  const t=verify(sample());
  t.items[1].guide='kohaku-long';
  const duo=assignGuides(t,undefined,'kohaku');
  assert.deepEqual(duo.items.map(c=>c.guide),['kohaku','kohaku-long','kohaku','kohaku','kohaku']);
  assert.equal(guideMotion(duo,duo.items[1],25).age,0);
  assert.equal(guideMotion(duo,duo.items[1],25).remaining,22/24);
  const solo=assignGuides(t,'kohaku','kohaku');
  assert.ok(solo.items.every(c=>c.guide==='kohaku'));
  assert.equal(guideMotion(solo,solo.items[1],25).age,25/24);
  assert.equal(t.items[1].guide,'kohaku-long');
  assert.deepEqual(t.mouth,duo.mouth);
  t.items[1].guide='constructor';
  assert.throws(()=>assignGuides(t,undefined,'kohaku'),/--guide/);
});
test('dialogue shows both portraits, with fixed positions and distinct SVG resources',()=>{
  const t=sample();
  t.items[0].guide='kohaku';
  const duo=assignGuides(t,undefined,'kohaku-long');
  assert.equal(hasSisters(duo),true);
  assert.equal(hasSisters(assignGuides(duo,'kohaku')),false);
  assert.equal(hasSisters(assignGuides(t,undefined,'cat')),false);
  for(const c of duo.items){
    const svg=sistersSvg(duo,c,c.from);
    assert.match(svg,/width="270" height="580"/);
    assert.ok(svg.indexOf('kohaku-long-moon')>=0);
    assert.ok(svg.indexOf('kohaku-long-moon')<svg.indexOf('kohaku-bob'));
    assert.equal(svg.match(/translate\(83 79\)/g).length,1);
    assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
    const ids=Array.from(svg.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
    assert.equal(ids.length,new Set(ids).size);
    for(const ref of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(ref[1]));
  }
});
test('the listener follows the speaker and nods at a pause without lip syncing',()=>{
  const t={fps:24,frames:288,mouth:Array.from({length:288},(_,i)=>i%144<128?3:0),items:[
    {guide:'kohaku',from:0,to:144,id:'q',text:'電話するの？'},
    {guide:'kohaku-long',from:144,to:288,id:'a',text:'今日は待つよ。'}
  ]};
  for(const c of t.items){
    const older=c.guide==='kohaku';
    let peak=0;
    for(let f=c.from;f<c.to;f++){
      const mute=sisterMotion(t,c,f,older?'kohaku-long':'kohaku');
      assert.equal(mute.open,0);
      assert.equal(sisterMotion(t,c,f,c.guide).open,t.mouth[f]/4);
      if(f===c.from+40)assert.ok(older?mute.gazeY>0:mute.gazeY<0);
      peak=Math.max(peak,mute.reaction);
    }
    if(older) assert.ok(peak>.85);
  }
});
test('gesture time spans adjacent captions with the same pose, including page changes',()=>{
  const t=verify(sample());
  for (const cue of t.items.slice(1,4)) cue.pose='wave';
  assert.deepEqual(guideMotion(t,t.items[2],54),{
    phase:54/72,open:1,pose:'wave',blink:1,
    time:54/24,age:29/24,remaining:23/24,ending:false
  });
  assert.equal(guideMotion(t,t.items[1],25).age,0);
  assert.equal(guideMotion(t,t.items[3],76).remaining,1/24);
  assert.throws(()=>guideMotion(t,t.items[3],77),/outside/);
  assert.equal(guideMotion(t,t.items[4],77).ending,true);
  assert.equal(guideMotion(t,t.items[4],95).blink,1);
});
test('switching guides preserves cat frames and drives the girl from the same narration',()=>{
  const t=verify(sample()),cue=t.items[2],f=54;
  assert.equal(guideSvg('cat',t,cue,f),cat({phase:54/72,open:1,pose:'rest',blink:1}));
  const svg=guideSvg('girl',t,cue,f);
  assert.equal(svg,girl(guideMotion(t,cue,f)));
  assert.notEqual(svg,guideSvg('cat',t,cue,f));
  guideSvg('girl',t,t.items[4],95);
  assert.equal(svg,guideSvg('girl',t,cue,f));
});

test('long-haired guide keeps the pout and brows through speech and swaps the costume',()=>{
  for(const open of [0,.5,1]){
    const options={open,phase:.4,pose:'think'};
    const svg=kohakuLong(options).replaceAll('kohaku-long-','ruby-');
    assert.ok(svg.includes(face(portraitMotion(options).expression)));
    for(const layer of ['innerEar','silk','pin','lining','moon']) assert.ok(svg.includes('url(#ruby-'+layer+')'));
    assert.doesNotMatch(svg,/url\(#ruby-(cap|ribbon|ring)/);
  }
});

test('the sisters share the timing but wear different clips and hoods',()=>{
  const short=kohaku({level:0}),long=kohakuLong({level:0});
  assert.match(short,/#63e4c9/);
  assert.doesNotMatch(short,/kohaku-moon/);
  assert.match(long,/#c4a3fa/);
  assert.match(long,/kohaku-long-moon/);
  for(const draw of [kohaku,kohakuLong]){
    const idle=draw({level:0});
    assert.notEqual(draw({level:0,attention:1}),idle);
    assert.notEqual(draw({level:0,reaction:.7}),idle);
  }
});

const portraits={ruby,kohaku,'kohaku-long':kohakuLong};
for(const [name,draw] of Object.entries(portraits)) test(name+' uses the same frame and mouth clock',()=>{
  const t=verify(sample()),cue=t.items[0],f=14;
  const svg=guideSvg(name,t,cue,f);
  assert.equal(svg,draw(guideMotion(t,cue,f)));
  assert.match(svg,/<svg\b[^>]*\bwidth="480"[^>]*\bheight="480"/);
  assert.notEqual(svg,guideSvg('girl',t,cue,f));
  for(const other of Object.keys(portraits)) if(other!==name) assert.notEqual(svg,guideSvg(other,t,cue,f));
  t.mouth[f]=0;
  assert.notEqual(svg,guideSvg(name,t,cue,f));
});

for(const draw of [girl,...Object.values(portraits)]) test(draw.name+' keeps separate palettes for skin, hair and clothes in every pose',()=>{
  for (const pose of ['rest','think','point','wave']) {
    const options={phase:.4,open:1,blink:0,pose};
    const svg=draw(options);
    const ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    const refs=[...svg.matchAll(/url\(#([^)]+)\)/g)].map(m=>m[1]);
    assert.ok(refs.length>0);
    assert.equal(ids.length,new Set(ids).size,'a reused SVG id changes layer colors');
    for(const ref of refs) assert.ok(ids.includes(ref),'missing SVG definition '+ref);
    assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
    assert.notEqual(svg,draw({...options,open:0}));
    assert.notEqual(svg,draw({...options,blink:1}));
    assert.equal(svg,draw(options));
  }
});
