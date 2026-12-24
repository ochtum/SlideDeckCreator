import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';
import {guideChoices,selectGuide} from './src/guide.js';
import {namedSisters} from './src/nekomiya.js';

const dir = fileURLToPath(new URL('.', import.meta.url));
const extra=process.argv.slice(2);
const {values,tokens}=parseArgs({args:extra,strict:false,allowPositionals:true,tokens:true,
  options:{guide:{type:'string'}}});
// Pass Studio's flags through verbatim, consuming only our guide selector.
for (const token of tokens.reverse()) {
  if (token.kind==='option' && token.name==='guide') {
    if (typeof token.value!=='string') throw new Error('Expected --guide '+guideChoices);
    extra.splice(token.index, token.inlineValue ? 1 : 2);
  }
}
const work=extra.length && !extra[0].startsWith('-') ? resolve(extra.shift()) : resolve(dir,'../.lt-slide-work/video02');
const pub=resolve(work,'public');
if (!existsSync(resolve(pub,'timeline.json'))) throw new Error('Run step 09 first: '+pub);
const script=readFileSync(resolve(work,'script.json'));
const timeline=JSON.parse(readFileSync(resolve(pub,'timeline.json'),'utf8'));
if(namedSisters(timeline) && values.guide) throw new Error('猫宮姉妹の掛け合いでは --guide を省いてください。');
if(timeline.scriptSha256 && createHash('sha256').update(script).digest('hex')!==timeline.scriptSha256) {
  throw new Error('Script changed. Re-run step 09.');
}
const {series='スライド解説',guide:scriptGuide}=JSON.parse(script.toString('utf8').replace(/^\uFEFF/,''));
const guide=selectGuide(values.guide,scriptGuide);
const studio = spawnSync(process.execPath, [
  'node_modules/@remotion/cli/remotion-cli.js','studio','src/index.jsx',
  '--public-dir='+pub,'--props='+JSON.stringify({series,guide,guideOverride:values.guide}),...extra,
], {cwd:dir,stdio:'inherit'});
if (studio.error) throw studio.error;
process.exitCode=studio.status ?? 1;
