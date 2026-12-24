import test from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {playerHtml} from './player.mjs';

const sample=()=>({
  fps:30,
  voices:[{speaker:58,name:'猫使ビィ'},{speaker:8,name:'春日部つむぎ'}],
  items:[
    {id:'intro-tsukino',from:0,page:1,chapter:'はじめに',title:'ごあいさつ',text:'月乃です。',guide:'kohaku-long',speaker:8},
    {id:'intro-hoshino',from:85,page:1,chapter:'はじめに',title:'ごあいさつ',text:'星乃だよ！',guide:'kohaku',speaker:58},
    {id:'pause',from:155,page:2,chapter:'実演',title:'表の作り方',text:'',guide:'kohaku'},
    {id:'question',from:165,page:2,chapter:'実演',title:'表の作り方',text:'つき姉、どうするの？',guide:'kohaku',speaker:58},
    {id:'action',from:234,page:3,chapter:'実演',title:'表を開く',text:'開いてみよう。',guide:'kohaku-long',speaker:8}
  ]
});

test('portable player uses the new title, relative MP4, speakers, chapters and frame times',()=>{
  const t=sample();
  const name='計画 & 記録#2.mp4';
  const html=playerHtml(t,{title:'表のデモ',series:'表計算'},'D:\\private\\'+name);
  assert.ok(html.includes('<strong>表計算</strong>'));
  assert.ok(html.includes('<h1>表のデモ</h1>'));
  for(const attr of ['href','src'])assert.ok(html.includes(attr+'="./'+encodeURIComponent(name)+'"'));
  assert.doesNotMatch(html,/private/);
  assert.match(html,/月乃（つきの）<\/b> VOICEVOX:春日部つむぎ/);
  assert.match(html,/星乃（ほしの）<\/b> VOICEVOX:猫使ビィ/);
  const cues=JSON.parse(html.match(/const items=(.*);/)[1]);
  assert.deepEqual(cues.map(c=>c.number),[1,1,2,2,2]);
  assert.deepEqual(cues.map(c=>c.start),t.items.map(c=>c.from/t.fps));
  assert.deepEqual(cues.map(c=>c.presenter),[0,1,1,1,0]);
});

test('title, captions and credit data cannot escape HTML or close the inline script',()=>{
  const t=sample(),danger='</script><script>alert("x")</script><img src=x onerror=alert(1)>';
  t.items[1].text=danger;
  t.voices[1].name=danger;
  const html=playerHtml(t,{title:danger,series:'"Hello" & <demo>'},'/private/test.mp4');
  assert.ok(html.includes('&quot;Hello&quot; &amp; &lt;demo&gt;'));
  assert.ok(!html.includes('<img'));
  assert.equal(html.match(/<\/script>/gi).length,1);
  assert.equal(JSON.parse(html.match(/const items=(.*);/)[1])[1].text,danger);
  assert.doesNotThrow(()=>new Script(html.match(/<script>([\s\S]+)<\/script>/)[1]));
});

test('missing introductions, missing voice credits and swapped speakers fail before publishing',()=>{
  for(const change of [t=>t.items.shift(),t=>t.voices.pop(),t=>t.items[3].speaker=8]){
    const t=sample();
    change(t);
    assert.throws(()=>playerHtml(t,{},'demo.mp4'));
  }
});
