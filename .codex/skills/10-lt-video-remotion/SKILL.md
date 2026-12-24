---
name: 10-lt-video-remotion
description: Remotionでスライド、ナレーション、案内役の動きと字幕を合わせて解説動画を作る。猫宮姉妹の自己紹介、二人の常時表示と相づち、名前付き字幕、目次と台本を検索できるプレイヤーにも対応する。
---

# 10 スライド解説動画の制作

## 入力を確かめる

[08の台本](../08-lt-video-script/SKILL.md)と、[09の音声と時刻](../09-lt-video-voicevox/SKILL.md)を同じ作業フォルダーに揃える。音声の作成方法は依頼に合わせる。動画化する対象、時間、説明順、話者は元の依頼を優先する。実際の編集用データはリポジトリの `video/` と作業先の両方にある。

- `script.json` の任意の `title` は動画名、`series` は右上の短い表示名。変更後は音声工程で時刻データを更新する。
- `public/` に `slides/01.png` から始まる1632×918の連番、`narration.wav`、`timeline.json` を置く。配布用でない原稿・履歴・鍵をここに置かない。
- `timeline.json` は `fps`、`frames`、`credit`、`scriptSha256` と、口の開きの整数列 `mouth`、発話順の `items` を持つ。各項目はページ情報と発話情報を合わせ、`from` から `to` の直前までのフレームに表示する。章は同じ `chapter` が連続する区間。ナレーションとずれたら台本から作り直す。

## 案内役を選ぶ

- 姉妹の案内役はミント色のフードと星の髪留めのショートヘア `--guide kohaku`、ラベンダー色のフードと三日月の髪留めのロングヘア `--guide kohaku-long` から選ぶ。猫耳と赤い瞳は共通で、短髪の子は笑顔、長髪の子はつり眉とへの字口が特徴。花柄のバッグを持つ女の子の全身は `--guide girl`、赤い瞳と小さな帽子の女の子の上半身は `--guide ruby`、猫は `--guide cat`。
- 外見はコマンドの指定、タイムラインの発話ごとの `guide`、台本全体の `guide`、既定の猫の順に選ぶ。姉妹を常に二人とも表示して話し手を交代する場合は、09で `--speaker` を省いて合成し、Studioと動画の書き出しで `--guide` を省く。外見を一人に固定するときはプレビューから本番まで同じ `--guide` を付ける。
- 既存の動画から女の子に替える例は `node video/render.mjs $work 'output/lesson-girl.mp4' --guide girl`。Studioでは `node video/studio.mjs $work --guide girl` を使う。声は09で選んだまま変わらない。
- `video/src/guide.js` で音声に合わせて口を動かし、発話の `pose` に合わせて仕草を変える。全身は `girl.js` と `sakura-*.js`、上半身は `ruby.js` と `ruby-*.js`、猫宮姉妹は同じ表情と動きの制御を使い `kohaku.js` と `kohaku-*.js`、猫は `cat.js` で描く。上半身の `point` ではスライドに視線を向け、`wave` では会釈する。
- 見本のある案内役を作るときは、基準の1枚を決めて頭身、顔の輪郭、目の形、姿勢、衣装を照合する。全身の静止画と本番サイズの両方で見比べる。ポーズを変えても手と持ち物の位置が合っているか、髪や指先が見切れないかも確認する。

### 姉妹の掛け合い

猫宮姉妹は[08の台本](../08-lt-video-script/references/nekomiya.md)の先頭2件で識別する。`intro-tsukino`（月乃）→ `intro-hoshino`（星乃）の順を保ち、Studio、試作、本番のすべてで `--guide` を省く。名前が表示されない場合は台本と09のタイムラインの両方で先頭のIDと `guide` を確認する。

自己紹介の間だけスライド部分に二人の名前、ふりがな、役割を表示する。本編では字幕の横に月乃の三日月とラベンダー色、星乃の星とミント色の名札が付く。SRTには発話の本文だけを入れる。`--stills 1` で二人の自己紹介と1ページ目の本編を別々に確認できる。試作は星乃の最初の質問と月乃の返答が入る長さにする。

本番の `node video/render.mjs` は、猫宮姉妹の動画と同名のHTMLプレイヤーも出力する。MP4とHTMLを同じフォルダーに置き、目次と台本からセリフを探して再生できるようにする。出力名は元スライドのHTMLや以前の動画と重複しないものを選ぶ。

台本に姉妹の両方が登場する場合は、全編を通して右上に姉、右下に妹を表示する。話し手には色付きの枠と音声マークを付け、音声に合わせて口を動かす。聞き手の口は閉じる。質問や発話中の間に合わせたうなずき、まばたき、相手とスライドへの視線は `video/src/sisters.js` で制御する。発話や字幕の時刻は変えない。最後は二人でお辞儀をする。単独の台本では一人を表示する。

## プレビューと書き出し

リポジトリ直下で実行。初回はNode.js、FFmpeg、ffprobe、日本語フォントを確認し、`npm ci --prefix video` でローカル依存を整える。利用形態に応じ [Remotionのライセンス](https://www.remotion.dev/docs/license) を確認し、鍵を使う場合は環境変数 `REMOTION_LICENSE_KEY` で渡す。

```powershell
$work = '.lt-slide-work/video02'
$movie = 'output/lesson.mp4'
node video/render.mjs $work $movie --stills 1,2
node video/render.mjs $work $movie --test 10
node video/render.mjs $work $movie
```

- `--stills` のページ番号は対象に合わせる。プレビュー画像と `--test` の冒頭数秒の試作は作業先の `render/girl/`（全身）、`render/kohaku/`（短髪・星）、`render/kohaku-long/`（長髪・三日月）、`render/ruby/`（小帽子の女の子）、`render/`（猫）に入る。映像を操作しながら調整する場合は `node video/studio.mjs $work` で `SlideLesson` を開く。タイミングは `script.json` と音声が基準。
- `video/src/index.jsx` は1920×1080の画面にスライド、案内役、章、発話ごとの強調と字幕を配置する。図表、最長の字幕、最後のクレジットをプレビューする。原稿やセリフを変えるときは [12](../12-lt-video-editor/SKILL.md) を使う。
- メモリーに応じて `--concurrency 2` などを指定する。既存の出力は原則別名で残す。利用者が上書きを求めた場合のみ `--replace` を使う。書き出し後の結合をやり直す場合は `--reuse` で素材・台本・描画コードが一致する映像を再利用できる。
- 映像をRemotionで作成し、FFmpegで音声と章を加える。字幕は一度だけ描画する。再生用MP4と同名のMarkdown目次を配置し、編集用字幕は `editing/<動画名>.ja.srt` に分ける。最後に [11のチェック](../11-lt-video-review/SKILL.md) を実行し、納品する動画を視聴する。
