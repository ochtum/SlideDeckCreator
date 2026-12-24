---
name: 09-lt-video-voicevox
description: VOICEVOXでLT解説動画の読み方と話速を調整する。猫宮姉妹の月乃と星乃の声を発話ごとに切り替え、音声に字幕と口の動きを合わせる。修正したセリフだけ再合成する。
---

# LT動画のVOICEVOX音声生成

ユーザーがVOICEVOXの利用を指定したときに使う。話者の指定があれば尊重する。スライド本文やキャラクターの姿と声の設定は個別に扱う。

## 音声を作る

1. [08の台本](../08-lt-video-script/SKILL.md)で作った作業フォルダーの `script.json` を開く。表示する文章は各セリフの `text`、発音用の文章は `reading` に分ける。無指定なら `text` を読む。空の `text` に正の `holdSec` を指定すると無音で表示を保つ。
2. [VOICEVOX Engine](https://github.com/VOICEVOX/voicevox_engine)の `/speakers` で希望する話者とスタイルのIDを確認する。Windowsにエンジンが1件入っていれば次の例で自動起動し、今回起動したプロセスだけ終了する。別の場所にある実行ファイルは `--engine <パス>` で指定する。起動済みのエンジンに接続するには `--port 50021` を指定する。接続先はローカルに限る。
3. リポジトリのルートから実行する。Python 3.12とFFmpegを使う。作業フォルダーと話者IDは案件に合わせる。例は四国めたんのノーマル。

```powershell
py -3.12 -B -X utf8 .github/skills/09-lt-video-voicevox/scripts/synthesize.py .lt-slide-work/video02 --speaker 2
```

必要なら `--speed 1.05` などで話速を調整する。作業フォルダー直下の `pronunciation.json` で各セリフの `id`、音声合成時の `kana`、長さ、キャッシュキーを照合する。特に固有名・数字・略語と、文脈で変わる「方」「開く」「値」などの読みを確認する。`voice-cache/<key>.wav` を試聴し、誤りは `reading` を直して同じコマンドを再実行する。読み・話者・エンジンの解析結果・話速が変わらない音声は再利用する。

## 姉妹の声を使う

猫宮姉妹の台本は[08の設定](../08-lt-video-script/references/nekomiya.md)を引き継ぐ。姉の月乃は `kohaku-long` で春日部つむぎ、妹の星乃は `kohaku` で猫使ビィ。声を全編で一人に固定する `--speaker` は付けない。自己紹介から本編の最初のやり取りまで通して聞く。

- 字幕は「猫宮」「月乃」「星乃」「つき姉」のままにする。自己紹介の2件がそろった台本で `reading` がない場合は「ネコミヤ」「ツキノ」「ホシノ」「つきねえ」と読む。明示した `reading` は全文が優先されるため、名前の読みも含める。
- 星乃の「ねえ、つき姉」は `ねえ、つきねえ` と区切る。呼びかけの「ねえ」の後は短く間を取り、「つ」の出だしと語尾の「ねえ」が聞こえるかを試聴する。読点の間が長すぎる場合は、その箇所の `pause_mora.vowel_length` を0.13秒前後から調整する。月乃が呼びかける「星乃、」は `ほしの、` を出発点にする。「例（れい）」のような短い語も語尾まで聞こえるかを確かめる。
- 質問に答える前の間は `pauseSec` で調整する。ひな形には二人の声の高さと抑揚も入っている。質問時の設定例は `speedFactor: 0.96`、`intonationScale: 1.17`、`pauseSec: 0.21`。説明を分けたときは、同じ人の次の発話との間を短めにする。

台本直下の `guide` が `kohaku` または `kohaku-long` の場合、`--speaker` を省くと案内役の声を選ぶ。ショートヘアは VOICEVOX:猫使ビィ（ノーマル、58）、ロングヘアは VOICEVOX:春日部つむぎ（ノーマル、8）。エンジンで名前とスタイルが一致することを確認する。

```powershell
py -3.12 -B -X utf8 .github/skills/09-lt-video-voicevox/scripts/synthesize.py $work
```

発話の `guide` で交代する。タイムラインに各発話の `guide` と音声の `speaker` を記録し、使用した話者をクレジットに載せる。全編の音声を一人に固定する場合は `--speaker` を指定する。姉妹以外の案内役には従来どおり話者IDを指定する。

## 声と話し方を合わせる

同じセリフで話者・スタイルを聞き比べ、話者を変えたら音声に合わせて時刻と口の動きを作り直す。元の動画を残す場合は作業先と出力名を分ける。声の試聴素材にも話者名とVOICEVOXのクレジットを添える。

`script.json` 直下の `delivery` は全体に適用し、各発話の `delivery` で指定した項目を上書きする。次は問いかけを少しゆっくり読み、答えを考える間を取る発話の例。

```json
{
  "id": "p25-02",
  "text": "さて、商談は何件でしょう？",
  "reading": "さて、商談は、なんけんでしょう？",
  "pose": "think",
  "delivery": {"speedFactor": 0.96, "pitchScale": 0.016, "intonationScale": 1.17},
  "pauseSec": 0.56
}
```

`speedFactor` は `--speed` に掛ける倍率、`pitchScale` は音高の変化、`intonationScale` は抑揚の強さ。合成音の前後の余白は `prePhonemeLength` と `postPhonemeLength` で秒数を指定する。`pauseSec` はその発話の後に置く無音の秒数で、既定の発話間隔を置き換える。間だけを直した場合は音声キャッシュを再利用し、字幕と次の発話の開始時刻を更新する。

## 動画へ渡す

- `public/narration.wav` は48 kHz、モノラル16ビット。冒頭、技術用語、ページの切り替え、末尾の間を聞き、音割れ・音切れ・読み間違いがないか確かめる。
- `public/timeline.json` は台本のハッシュ、話者、クレジット、フレーム単位の `items` と口の開き `mouth`（0〜4）を持つ。各区間は `from` から `to` の直前まで。音声と同時に[10の動画制作](../10-lt-video-remotion/SKILL.md)に渡す。台本を編集したら時刻も作り直す。
- [VOICEVOXの規約](https://voicevox.hiroshiba.jp/term/)と選んだ音源の利用条件を確認する。[四国めたんの例](https://zunko.jp/con_ongen_kiyaku.html)では `VOICEVOX:四国めたん` を動画または説明欄に明記する。キャッシュや個別の読みの記録は制作側で保管する。
