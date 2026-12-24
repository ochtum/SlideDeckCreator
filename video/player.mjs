import {win32} from 'node:path';
import {cast, namedSisters} from './src/nekomiya.js';

const html=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
// User text in a script element must never create HTML end tags.
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c');

export function playerHtml(t,script,movie) {
  if(!namedSisters(t)) throw Error('Expected the paired 猫宮姉妹 introductions.');
  // win32.basename handles both Windows and POSIX paths, even on other hosts.
  const filename=win32.basename(movie);
  const href='./'+encodeURIComponent(filename);
  const title=html(script.title || script.theme || filename.replace(/\.mp4$/i,''));
  const series=html(script.series || 'スライド解説');
  const speakers=Object.entries(cast).map(([guide,who])=>{
    const id=t.items.find(c=>c.guide===guide && c.text)?.speaker;
    const voice=t.voices?.find(v=>v.speaker===id)?.name;
    if(!voice) throw Error('Missing VOICEVOX credit for '+who.name);
    return {...who,guide,id,voice};
  });
  const credits=speakers.map(({role,name,reading,voice},i)=>
    '<span><b'+(i?' class="little"':'')+'>'+html(role+'　'+name+'（'+reading+'）')+
    '</b> VOICEVOX:'+html(voice)+'</span>').join('');
  let number=0,chapter;
  const items=t.items.map((cue,index)=>{
    if(chapter!==cue.chapter){number++;chapter=cue.chapter}
    const presenter=speakers.findIndex(s=>s.guide===cue.guide);
    if(presenter<0 || (cue.text && cue.speaker!==speakers[presenter].id))
      throw Error('Presenter mismatch: '+cue.id);
    return {index,start:cue.from/t.fps,chapter,number,page:cue.page,title:cue.title,
      text:cue.text,presenter};
  });
  return String.raw`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}｜猫宮姉妹の掛け合い</title>
<style>
*{box-sizing:border-box}
body{overflow-wrap:anywhere;margin:0;background:#f1f5f8;color:#122d49;font:15px/1.66 "Yu Gothic UI","Meiryo",sans-serif}
button,input{font:inherit;color:inherit}
button{cursor:pointer;border:0;background:none}
button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #23b9b0;outline-offset:-3px}
header{background:#071f39;color:white}
header>div{display:flex;align-items:center;gap:16px;max-width:1710px;margin:auto;padding:17px 3vw}
header strong{letter-spacing:.035em}
header strong:before{content:"";display:inline-block;vertical-align:middle;width:5px;height:20px;margin-right:12px;background:#5fe5cf}
a{color:inherit}
header a{white-space:nowrap;margin-left:auto;font-size:13px;text-underline-offset:4px}
main{max-width:1710px;margin:auto;padding:2.1vw 3vw;display:grid;grid-template-columns:minmax(0,1fr) clamp(330px,27vw,425px);gap:1.8vw}
article{min-width:0;container-type:inline-size}
video{display:block;width:100%;aspect-ratio:16/9;height:calc(56.25cqw + 76px);object-fit:contain;object-position:50% 0;background:#061c33;border-radius:10px;box-shadow:0 7px 20px #142f4b15}
h1{font-size:clamp(18px,1.8vw,30px);line-height:1.45;margin:6px 0 14px}
#position{color:#076c72;font-weight:700;margin-top:18px;font-size:14px}
.credits{display:flex;gap:10px 22px;flex-wrap:wrap;padding:11px 0;border-top:1px solid #d3dee7;font-size:14px}
.credits span{display:inline-flex;align-items:center;flex-wrap:wrap;gap:5px 9px}
.credits b,.turn b{color:#553691;background:#eee6fc;border-radius:5px;padding:2px 8px}
.credits .little,.turn .little{background:#cef4eb;color:#07645a}
aside{display:flex;flex-direction:column;background:white;border:1px solid #dbe5ec;overflow:hidden;border-radius:12px;height:clamp(460px,calc(100vh - 117px),calc(37.5vw + 170px))}
nav{display:flex;border-bottom:1px solid #d3dee7}
nav button{width:50%;font-weight:700;padding:15px 0;color:#637588;border-bottom:3px solid transparent}
nav [aria-pressed=true]{color:#045e69;border-color:#139a9b}
#tools{padding:12px 14px 8px}
input{width:100%;background:#f4f7fa;border:1px solid #dde6ee;border-radius:6px;padding:7px 11px;font-size:14px}
#list{overflow:auto;overscroll-behavior:contain;flex:1;padding:0 10px 14px;scrollbar-width:thin}
h2{font-size:14px;margin:0 0 2px;padding:13px 10px 7px;color:#42627d;border-bottom:1px solid #e6edf2}
h2 span{font-size:12px;color:#087472;margin-right:10px}
.row,.turn{width:100%;display:grid;text-align:left;align-items:center;font-size:14px;gap:10px;border-radius:6px;padding:10px}
.row{grid-template-columns:minmax(24px,max-content) minmax(0,1fr) max-content}
.idx,time{font:13px/1.4 Consolas,monospace;color:#596f85}
.row[aria-current],.turn[aria-current]{background:#e5f7f5;box-shadow:inset 3px 0 #119c96;color:#02595e}
.row:hover,.turn:hover{background:#eef4f8}
.turn{grid-template-columns:minmax(0,1fr) max-content;gap:3px 10px}
.turn span{grid-column:1/-1}
.turn b{justify-self:start;font-size:12px}
#list p{margin:20px 10px;color:#637588}
#problem{color:#833d22;overflow-wrap:anywhere}
.brand{font-weight:700;color:#b9f8f3;letter-spacing:.08em;white-space:nowrap}
rt{font-size:.51em;letter-spacing:0}
.turn.elder[aria-current]{background:#f6f2ff;color:#382562;box-shadow:inset 3px 0 #9c7ad2}
.credits b{white-space:nowrap}
@media(max-width:520px){header>div{flex-wrap:wrap;gap:4px 10px}
header strong{width:100%}
header .brand{margin-left:18px;font-size:13px}
#search{font-size:16px}
.credits span{font-size:12px}
.credits b{padding-inline:5px}
.row,.turn{padding:9px 8px}
.row{column-gap:6px}
video{height:calc(56.25cqw + 62px)}
}
@media(max-width:910px){main{display:block;padding:16px}
aside{height:58vh;margin-top:14px}
header>div{padding:12px 16px}
header strong{font-size:14px}
.credits{font-size:13px}
#position{margin-top:10px}
h1{margin-bottom:10px}
header a{white-space:nowrap}
}
video:fullscreen{height:100%;object-position:center}</style></head>
<body><header><div><strong>${series}</strong><span class="brand"><ruby>猫宮<rt>ねこみや</rt></ruby>姉妹</span><a href="${href}">MP4を開く ↗</a></div></header>
<main>
<article><video id="movie" aria-label="${title}" controls playsinline preload="auto" src="${href}"></video>
<p id="problem" hidden>動画を読み込めません。HTMLと同じフォルダーに ${html(filename)} を置いてください。</p>
<div id="position"></div><h1>${title}</h1>
<div class="credits" aria-label="出演と音声">${credits}</div></article>
<aside><nav aria-label="表示切り替え"><button aria-pressed="true" id="pages">目次</button><button aria-pressed="false" id="cues">掛け合い台本</button></nav>
<div id="tools"><input type="search" id="search" aria-label="ページ・名前・セリフを検索" placeholder="ページ・名前・セリフを検索"></div>
<div id="list" aria-label="再生位置を選択"></div></aside>
</main>
<script>
(()=>{
const items=${json(items)};
const speakers=${json(speakers)};
const $=sel=>document.querySelector(sel), movie=$('#movie'),list=$('#list'),filter=$('#search');
const pad=x=>String(x).padStart(2,'0'), stamp=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60));
const pages=items.filter((c,i)=>!i||items[i-1].page!==c.page);
let byLine=false,active=null,hold=0;
function add(parent,tag,text,cls=''){const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el}
function findCurrent(){
 const time=movie.currentTime+.0005;
 return items.findLast(c=>c.start<=time)||items[0];
}
function highlight(force=false){
 const current=findCurrent();
 const title='第'+current.number+'章　'+current.chapter+'　／　'+pad(current.page)+'　'+current.title;
 if($('#position').textContent!==title)$('#position').textContent=title;
 const next=document.getElementById(byLine?'c'+current.index:'p'+current.page);
 if(!force&&active===next)return;
 if(active)active.removeAttribute('aria-current');active=next;
 if(!active)return;
 active.setAttribute('aria-current','true');
 if(!force&&(filter.value||Date.now()<hold))return;
 const a=active.getBoundingClientRect(),b=list.getBoundingClientRect();
 if(a.bottom>b.bottom-4||a.top<b.top+4)list.scrollTop+=a.top-b.top-75;
}
function normalize(s){
 return s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s、。？!?！]/g,'');
}
function dialogue(c,q){
 if(!c.text)return false;
 const {role,name,reading,voice}=speakers[c.presenter];
 return [c.text,role,name,reading,voice].some(s=>normalize(s).includes(q));
}
function draw(){
 const q=normalize(filter.value);list.replaceChildren();let chapter=0,last=0;
 for(const c of (byLine?items:pages)){
  if(byLine&&!c.text)continue;
  const pageMatch=!q||normalize(pad(c.page)+c.chapter+c.title).includes(q);
  const found=!pageMatch&&!byLine?items.find(x=>x.page===c.page&&dialogue(x,q)):null;
  if(!pageMatch&&!found&&!(byLine&&dialogue(c,q)))continue;
  if(byLine?last!==c.page:chapter!==c.number){
    const h=add(list,'h2','');add(h,'span',byLine?pad(c.page):'第'+c.number+'章');h.append(byLine?c.title:c.chapter);
    chapter=c.number;last=c.page;
  }
  const b=add(list,'button','',byLine?'turn '+(c.presenter?'younger':'elder'):'row');
  b.id=byLine?'c'+c.index:'p'+c.page;
  if(byLine){
    const {role,name}=speakers[c.presenter];
    add(b,'b',name+'（'+role+'）',c.presenter?'little':'');
    add(b,'time',stamp(c.start));
    add(b,'span',c.text);
  }
  else{add(b,'span',pad(c.page),'idx');add(b,'span',c.title);add(b,'time',stamp((found||c).start))}
  b.onclick=()=>{movie.currentTime=(found||c).start+.003;highlight();movie.play().catch(()=>{})};
 }
 if(!list.children.length)add(list,'p','一致するページやセリフがありません。');
 list.scrollTop=0;highlight(!q);
}
for(const id of ['pages','cues'])$('#'+id).onclick=()=>{byLine=id==='cues';$('#pages').setAttribute('aria-pressed',String(!byLine));$('#cues').setAttribute('aria-pressed',String(byLine));draw()};
for(const ev of ['wheel','touchstart','pointerdown'])list.addEventListener(ev,()=>{hold=Date.now()+4500},{passive:true});
filter.oninput=draw;
movie.ontimeupdate=()=>highlight();movie.onseeked=()=>highlight();movie.onerror=()=>{$('#problem').hidden=false};if(movie.error)movie.onerror();draw();
})();
</script></body></html>
`;
}
