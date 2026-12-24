import {serializeSrt} from '@remotion/captions';
import {group} from './src/timeline.js';
import {cast,namedSisters} from './src/nekomiya.js';
import {basename} from 'node:path';

const two = n => String(n).padStart(2,'0');
const escapeMeta = s => String(s).replace(/[\\=;#]/g, c=>'\\'+c).replace(/[\r\n]+/g,' ');
const mdText = s => String(s).replace(/[<>]/g,c=>c==='<'?'&lt;':'&gt;').replace(/([\\\[\]*_`])/g,'\\$1');

export function describe(t,script,movie,sha) {
  const ms = f => Math.round(f*1000/t.fps);
  const clock=f=>{
    const s=Math.floor(f/t.fps);
    return [Math.floor(s/60),s%60].map(two).join(':');
  };
  const captions = t.items.filter(it=>it.text).map(it=>[{
    startMs:ms(it.from),endMs:ms(it.to),timestampMs:null,confidence:null,text:it.text
  }]);
  const chapters=group(t.items,'chapter');
  const title=script.title || script.theme || basename(movie,'.mp4');
  const meta=[';FFMETADATA1', 'title='+escapeMeta(title),'comment=timeline-sha256='+sha,
    'description='+escapeMeta(t.credit)];
  const name=basename(movie);
  const subtitleName=basename(movie,'.mp4')+'.ja.srt';
  const md=['# '+mdText(title),'',mdText(t.credit),'',
    '[動画を開く](./'+encodeURIComponent(name)+')　[編集用字幕](./editing/'+encodeURIComponent(subtitleName)+')',
    '','動画には日本語字幕が入っています。編集用の字幕は別のフォルダーに保管してください。','','## 目次',''];
  chapters.forEach((c,i)=>{
    meta.push('[CHAPTER]','TIMEBASE=1/1000','START='+ms(c.from),'END='+ms(c.to),'title='+escapeMeta(c.chapter));
    md.push('- '+clock(c.from)+'　第'+(i+1)+'章　'+mdText(c.chapter)+'（'+c.page+'ページから）');
  });
  const roles={'kohaku':'妹','kohaku-long':'姉'};
  const dialogue=t.voices?.length===2 && t.items.every(c=>Object.hasOwn(roles,c.guide));
  if(dialogue && namedSisters(t)) {
    md.push('','## 猫宮（ねこみや）姉妹','');
    for(const [guide,who] of Object.entries(cast)){
      roles[guide]=who.name;
      const voice=t.voices.find(v=>v.speaker===t.items.find(c=>c.guide===guide).speaker);
      md.push('- '+who.role+'の**'+who.name+'**（'+who.reading+'）　'+who.job+'担当　VOICEVOX:'+mdText(voice.name));
    }
  } else if(dialogue) md.push('','妹はショートヘアの猫使ビィ、姉はロングヘアの春日部つむぎの声でお届けします。');
  for(const p of group(t.items,'page')){
    md.push('','## '+clock(p.from)+'　'+p.page+'ページ　'+mdText(p.title));
    if(dialogue){
      for(const turn of group(p.cues,'guide')){
        const text=turn.cues.map(c=>c.text).join('');
        if(text) md.push('','**'+roles[turn.guide]+'**　'+mdText(text));
      }
    }else{
      md.push('',mdText(p.cues.map(c=>c.text).join('')));
    }
  }
  return {srt:serializeSrt({lines:captions})+'\n',subtitleName,metadata:meta.join('\n')+'\n',guide:md.join('\n')+'\n'};
}
