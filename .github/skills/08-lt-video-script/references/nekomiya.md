# 猫宮（ねこみや）姉妹の掛け合い

## 配役と呼び方

| 人物 | 画面と声 | 会話での役割 |
|---|---|---|
| 姉の月乃（つきの） | 右上、ロングヘア、ラベンダー、三日月。`kohaku-long`、VOICEVOX:春日部つむぎ（ノーマル、8） | 「星乃」と呼ぶ。落ち着いて理由を話し、妹に試したり判断したりしてもらう。 |
| 妹の星乃（ほしの） | 右下、ショートヘア、ミント、星。`kohaku`、VOICEVOX:猫使ビィ（ノーマル、58） | 「つき姉」と呼ぶ。疑問やつまずきを口にし、試した結果や気づきを自分の言葉で返す。 |

## 新しい台本の準備

新しい作業先を使う。次の例では `output/story.md` と `output/index.html` が入力になる。入力を変える場合は08の通常手順と同じ引数を使う。

```powershell
$work = '.lt-slide-work/nekomiya-lesson'
$movie = 'output/nekomiya-lesson.mp4'
$tools = '.github/skills/08-lt-video-script/scripts'
py -3.12 -B -X utf8 "$tools/prepare_script.py" $work --nekomiya
node "$tools/capture_slides.cjs" $work
```

この操作で `source.json`、全ページ分の台本のひな形 `script.json`、スライド画像ができる。[自己紹介と話し方の設定](../assets/nekomiya.json) は自動で反映される。台本だけを作るときは撮影を省き、検査時に `--script-only` を追加できる。既存台本を編集する場合はひな形の作成を省き、[12](../../12-lt-video-editor/SKILL.md) を参照する。

1. 動画名を `title`、右上の短い表示名を `series` に設定する。各ページの `title` は右側で読める短さにし、同じ話が続くページには同じ `chapter` を付ける。テーマとページ順は元資料に合わせる。
2. 1ページ目の先頭に月乃の `intro-tsukino`、続いて星乃の `intro-hoshino` を残す。2件で名前と読み方の画面が出る。別のスライドや章を増やさず、発表者本人の紹介も元資料どおり残す。自己紹介では `focus` を空にする。
3. **ここから今回の台本を書く。** 1ページ目の自己紹介の後ろと、続く各ページの `cues` に会話を入れる。台本の既定は月乃。星乃が続けて話す場合も各発話に `"guide": "kohaku"` を指定する。字幕に「月乃：」「星乃：」を足すと名前の表示と重なる。
4. 直前の答えをもとに星乃が試し、困ったところを次の質問にする。月乃は画面を指して理由や判断の違いを示す。「ねえ、つき姉」「星乃、今度は…」は話を切り出す場面や役割を渡す場面で使う。名前の連呼、機械的な一行交代、毎ページの挨拶は避ける。短い相づちは聞き手の動きでも表現できる。最後は冒頭の困りごとに星乃が答え、月乃が要点をまとめる。

### 会話の例

「見積もり前の金額をどう扱うか」を題材にした例。実際の会話と強調位置は、動画にする資料に合わせて決める。

```json
[
  {"id":"p03-01","guide":"kohaku","text":"ねえ、つき姉。見積もり前なら、ひとまず0円でいい？","reading":"ねえ、つきねえ。見積もり前なら、ひとまずゼロえんでいい？","pose":"think","pauseSec":0.21},
  {"id":"p03-02","guide":"kohaku-long","text":"星乃、翌朝この欄を見て、無料と見分けられる？","reading":"ほしの、翌朝このらんを見て、無料と見分けられる？","pose":"point"},
  {"id":"p03-03","guide":"kohaku","text":"そっか。まだ決まっていないなら、空欄で残そう。","pose":"rest"}
]
```

## 検査と書き出し

台本を埋めたら次の検査を実行する。自己紹介の順序と配役に加え、本編でも二人が話しているかを確認する。

```powershell
py -3.12 -B -X utf8 "$tools/validate_script.py" $work --nekomiya
```

VOICEVOXで動画を作る場合は、[09の音声](../../09-lt-video-voicevox/SKILL.md) → [10の映像](../../10-lt-video-remotion/SKILL.md) → [11の検証](../../11-lt-video-review/SKILL.md) と進める。二人の声と外見を使うので `--speaker` と `--guide` は省く。前回の動画、作業先、キャッシュには依存しない。

```powershell
py -3.12 -B -X utf8 .github/skills/09-lt-video-voicevox/scripts/synthesize.py $work
node video/render.mjs $work $movie --test 25
# 自己紹介、最初の質問と返答、音声の切り替えを試聴してから本編を出力
node video/render.mjs $work $movie
py -3.12 -B -X utf8 .github/skills/11-lt-video-review/scripts/review.py $work $movie --sample intro-tsukino --sample intro-hoshino
```

本編の発話IDも `--sample` に追加し、掛け合いと最後のクレジットを確認する。MP4と同名のHTMLは同じフォルダーに置く。Markdownに目次と話者名付き台本、`editing/` に編集用の字幕が出る。
