import {bundle} from '@remotion/bundler';
import {renderMedia,renderStill,selectComposition} from '@remotion/renderer';
import {parseArgs} from 'node:util';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve,join,dirname,basename} from 'node:path';
import {readFileSync,existsSync,mkdirSync,writeFileSync,mkdtempSync,rmSync,renameSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {group,verify,slidePath} from './src/timeline.js';
import {assignGuides,guideChoices,selectGuide} from './src/guide.js';
import {describe} from './export.mjs';
import {namedSisters} from './src/nekomiya.js';
import {playerHtml} from './player.mjs';

const {positionals:args,values:opts}=parseArgs({allowPositionals:true,options:{
  stills:{type:'string'}, concurrency:{type:'string',default:'4'}, replace:{type:'boolean'},
  test:{type:'string'}, reuse:{type:'boolean'}, guide:{type:'string'}
}});
if(args.length!==2 || !args[1].endsWith('.mp4')) throw new Error('Usage: node video/render.mjs WORK OUTPUT.mp4 [--guide '+guideChoices+'] [--stills 1,6,36 | --test 10] [--replace]');
const work=resolve(args[0]), out=resolve(args[1]), folder=dirname(out), pub=join(work,'public');
const videoRoot=fileURLToPath(new URL('.',import.meta.url));
process.chdir(videoRoot);
const file=(p)=>readFileSync(p,'utf8').replace(/^\uFEFF/,'');
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const manifest=join(pub,'timeline.json'), scriptPath=join(work,'script.json');
const timeline=verify(JSON.parse(file(manifest)));
const script=JSON.parse(file(scriptPath));
const named=namedSisters(timeline);
if(named && opts.guide) throw new Error('猫宮姉妹の掛け合いでは --guide を省いてください。');
const character=selectGuide(opts.guide,script.guide);
const sourcePath=join(work,'source.json');
if(!script.title && existsSync(sourcePath)) script.title=JSON.parse(file(sourcePath)).pages?.[0]?.slideTitle;
if(timeline.scriptSha256 && timeline.scriptSha256!==sha(scriptPath)) throw new Error('Script changed. Re-run step 09.');
const pages=group(timeline.items,'page');
const digest=sha(manifest);
const wav=join(pub,'narration.wav');
const base=basename(out,'.mp4');
const report=describe(timeline,script,out,digest);
const srt=join(folder,'editing',report.subtitleName);
const guide=join(folder,base+'.md');
const player=named ? join(folder,base+'.html') : null;
const pageFiles=pages.map(p=>join(pub,slidePath(p.page)));
const rubyLayers=['ruby-svg.js','ruby-face.js','ruby-hair.js','ruby-body.js'];
const kohakuLayers=['ruby.js',...rubyLayers,'kohaku-hair.js','kohaku-body.js'];
const guideLayers={
  cat:[],
  girl:['sakura-svg.js','sakura-face.js','sakura-hair.js','sakura-body.js','sakura-legs.js'],
  ruby:rubyLayers,
  kohaku:kohakuLayers,
  'kohaku-long':kohakuLayers,
};
const cast=[...new Set(assignGuides(timeline,opts.guide,character).items.map(c=>c.guide))];
const layers=cast.flatMap(name=>[name+'.js',...guideLayers[name]]);
const srcFiles=['index.jsx','opening.jsx','nekomiya.js','guide.js','sisters.js','timeline.js',...new Set(layers)].map(n=>join(videoRoot,'src',n));
const series=script.series || 'スライド解説';
const concurrency=Number(opts.concurrency);
if(!Number.isInteger(concurrency)||concurrency<1) throw new Error('Invalid concurrency');
const licenseKey=process.env.REMOTION_LICENSE_KEY || undefined;
const isTest=opts.test!==undefined;
const isStill=opts.stills!==undefined;
const frames=isTest ? Math.min(Math.round(Number(opts.test)*timeline.fps),timeline.frames):timeline.frames;
if(!Number.isSafeInteger(frames)||frames<1) throw new Error('Invalid preview duration');
const cache=join(work,'render',character==='cat'?'':character);
mkdirSync(cache,{recursive:true});
if(!isStill && !isTest) {
  mkdirSync(folder,{recursive:true});
  if(!opts.replace && [out,guide,srt,player].some(p=>p && existsSync(p))) throw new Error('Output exists. Choose another name or pass --replace.');
  if(readdirSync(folder).some(n=>n.toLowerCase().startsWith(base.toLowerCase()) && /\.(srt|ass|vtt|sub|ssa)$/i.test(n))) {
    throw new Error('Move external subtitles away from the output folder before rendering.');
  }
}
const html=player && !isStill && !isTest ? playerHtml(timeline,script,out) : null;
const hashInputs=()=>createHash('sha256').update(JSON.stringify([series,character,cast,...srcFiles.concat(manifest,wav,pageFiles).map(sha)])).digest('hex');
const cacheKey=hashInputs();
const picture=join(cache,isTest?'sample-video.mp4':'picture.mp4');
const stamp=picture+'.sha256';
const videoReady=!isTest && !isStill && opts.reuse && existsSync(picture) && existsSync(stamp) && file(stamp)===cacheKey;
const started=Date.now();
const staged=mkdtempSync(join(cache,'bundle-'));
try{
  if(!videoReady){
    const serveUrl=await bundle({entryPoint:join(videoRoot,'src/index.jsx'),outDir:staged,publicDir:pub});
    const inputProps={timeline,series,guide:character,guideOverride:opts.guide ?? null};
    const composition=await selectComposition({serveUrl,id:'SlideLesson',inputProps});
    if(composition.durationInFrames!==timeline.frames)throw new Error('Frame mismatch');
    if(isStill){
      for(const page of opts.stills.split(',').map(Number)){
        const scene=pages.find(p=>p.page===page);
        if(!scene)throw new Error('Unknown page '+page);
        if(named && page===1){
          for(const intro of scene.cues.slice(0,2)){
            await renderStill({serveUrl,composition,inputProps,frame:Math.floor((intro.from+intro.to-1)/2),
              output:join(cache,intro.id+'.png'),imageFormat:'png',licenseKey,isProduction:false,overwrite:true});
          }
        }
        const content=named && page===1 ? scene.cues.slice(2) : scene.cues;
        const cue=content.find(it=>it.focus) ?? content[0] ?? scene;
        const frame=Math.floor((cue.from+cue.to-1)/2);
        await renderStill({serveUrl,composition,inputProps,frame,output:join(cache,'page-'+page+'.png'),
          imageFormat:'png',licenseKey,isProduction:false,overwrite:true});
        console.log('Rendered page',page,frame);
      }
    } else {
      console.log('Rendering',frames,'frames at',timeline.fps,'fps');
      let last=-1;
      const next=join(cache,'frame-pass-'+process.pid+'.mp4');
      await renderMedia({serveUrl,composition,inputProps,codec:'h264',muted:true,licenseKey,
        ...(isTest?{frameRange:[0,frames-1],isProduction:false}:{}),
        outputLocation:next,concurrency,crf:16,jpegQuality:97,x264Preset:'veryfast',
        pixelFormat:'yuv420p',colorSpace:'bt709',gopSize:timeline.fps*3,timeoutInMilliseconds:90000,
        onProgress:({renderedFrames,progress})=>{
          const elapsed=Math.floor((Date.now()-started)/1000);
          if(elapsed-last>=10 || last<0 || progress===1){
            console.log(elapsed+'s',renderedFrames+'/'+frames,Math.round(100*progress)+'%');
            last=elapsed;
          }
        }});
      renameSync(next,picture);
      writeFileSync(stamp,cacheKey);
    }
  }
} finally {
  // Only this process's newly created bundle directory.
  rmSync(staged,{recursive:true,force:true});
}
if(!isStill) {
  if(hashInputs()!==cacheKey || (timeline.scriptSha256 && sha(scriptPath)!==timeline.scriptSha256)) throw new Error('Source changed while rendering');
  const meta=join(cache,'chapters.ffmeta');
  writeFileSync(meta,report.metadata);
  const output=isTest?join(cache,'sample.mp4'):out;
  const pending=join(dirname(output),'.'+basename(output)+'-'+process.pid+'.mp4');
  execFileSync('ffmpeg',['-nostdin','-v','error','-n','-i',picture,'-i',wav,'-f','ffmetadata','-i',meta,
    '-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters',isTest?'-1':'2','-c:v','copy',
    '-c:a','aac','-b:a','160k','-metadata:s:a:0','language=jpn','-movflags','+faststart',
    '-t',String(frames/timeline.fps),pending],{stdio:'inherit',windowsHide:true});
  const check=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_chapters','-of','json',pending],{encoding:'utf8',windowsHide:true}));
  if(Number(check.streams.find(s=>s.codec_type==='video')?.nb_frames)!==frames ||
    !check.streams.some(s=>s.codec_type==='audio' && Math.abs(s.duration-frames/timeline.fps)<.06) ||
    (!isTest && check.chapters.length!==group(timeline.items,'chapter').length)) throw new Error('Check video, audio and chapters before release');
  if(!isTest){
    mkdirSync(dirname(srt),{recursive:true});
    writeFileSync(srt,'\uFEFF'+report.srt);
    writeFileSync(guide,report.guide);
    if(html) writeFileSync(player,html);
  }
  renameSync(pending,output);
  console.log(output,frames/timeline.fps+' s');
}
