# SlideDeckCreator

## 概要

日本語の記事・メモ・URL・過去の登壇資料から、**伝わるLTスライド**を作るためのCodex Skills集です。完成したスライドと発表者ノートをもとに、**猫宮（ねこみや）姉妹の掛け合いで進む解説動画**も作れます。

ストーリー設計からスライド設計、画像準備、HTML/PDF生成、ブラウザでのレビューと編集までを段階的に進めます。[登壇資料を解説動画にする](#登壇資料を解説動画にする)場合は、妹の星乃（ほしの）が視聴者の疑問を代弁し、姉の月乃（つきの）がスライドを示しながら答えます。

> [!NOTE]
> このリポジトリは個人制作のプロジェクトであり、OpenAI公式プロジェクトではありません。

## 特徴

- 記事入力でも、発表で伝える目的から説明順を組み立てる。記事順の保持指定がある場合は `section-faithful` を使用
- 全体のテーマ、各セクションで伝えること、ページごとの説明をMermaidの3階層で設計し、完成版の図と進行表を `story.md` として配布
- 内容を「話す」「画面で伝える」「補足に残す」に分け、原文との対応を維持
- 短い要点メモを基本にし、必要なページだけ発話例を併記。配置後に画面とノートを一緒に確認して調整
- 1280×720のHTMLスライド、発表者ビュー、PDF、配布ZIPを生成
- 生成後のHTMLをブラウザ上で編集し、HTML/PDFへ再保存できる
- [猫宮姉妹の掛け合い台本](.codex/skills/08-lt-video-script/references/nekomiya.md)に沿って、VOICEVOXで星乃（猫使ビィ）と月乃（春日部つむぎ）の声を切り替える
- Remotionで姉妹を常に画面に表示し、話し手の口の動き、聞き手の相づち、名前付き字幕を音声に合わせる
- MP4とともに、目次や名前・セリフの検索結果から見たい場面を再生できるHTMLプレイヤーを出力
- 単発LTと複数回シリーズの両方に対応できる

作成後は発表者自身の言葉で通し練習を行い、説明が重なる箇所や口に出しづらい表現を調整します。

![alt text](/img/00005.png)

## パイプライン

| Skill                          | 役割                                             | 主な成果物                              |
| ------------------------------ | ------------------------------------------------ | --------------------------------------- |
| `00-lt-slide-style-extraction` | 過去資料から話し方・構成・視覚傾向を抽出（任意） | `config/slide-style-profile.md`         |
| `01-lt-slide-story`            | ページごとに話す内容と順番、時間、ノートを設計   | `.lt-slide-work/01-story.mmd`、`01-story.yaml` |
| `02-lt-slide-blueprint`        | レイアウト、図解、文字量、アニメーションを設計   | `.lt-slide-work/02-blueprint.yaml`      |
| `03-lt-slide-visuals`          | 必要な画像を生成・整理                           | `.lt-slide-work/visuals-manifest.yaml`  |
| `04-lt-slide-build`            | HTML、発表者ビュー、PDF、登壇用の進行表を構築   | `output/index.html`、`index.pdf`、`story.md`、`index_html.zip` |
| `05-lt-slide-review`           | 視覚崩れと内容忠実性を実ブラウザで検証           | `.lt-slide-work/review/`                |
| `06-lt-slide-editor`           | HTMLへブラウザ内エディタを追加                   | 編集可能な `output/index.html`          |
| `07-lt-design-system-manager`  | 複数のデザインシステムを管理（任意）             | `config/design-systems/`                |
| [08-lt-video-script](.codex/skills/08-lt-video-script/SKILL.md) | ストーリー図とノートから本編を撮影し、発話ごとの台本を作る | `source.json`、`script.json`、スライド画像 |
| [09-lt-video-voicevox](.codex/skills/09-lt-video-voicevox/SKILL.md) | VOICEVOXで読みを調整し、実測時間から口の動きと字幕の時刻を決める | ナレーション、`timeline.json` |
| [10-lt-video-remotion](.codex/skills/10-lt-video-remotion/SKILL.md) | 案内役の口の動き、スライド、強調箇所を同期させて動画を出力 | MP4、目次、編集用字幕 |
| [11-lt-video-review](.codex/skills/11-lt-video-review/SKILL.md) | 台本・章・字幕・音声・映像の整合性を確認 | 検査結果、確認用フレーム |
| [12-lt-video-editor](.codex/skills/12-lt-video-editor/SKILL.md) | 発話IDを指定して読みや字幕、ポーズを個別に修正 | 更新済み台本と編集前の履歴 |

通常は `01` から `06` までを順番に実行します。`00` と `07` は、発表者固有のスタイルや再利用可能なデザインシステムが必要な場合に使用します。

## 登壇資料を解説動画にする

スライド完成後に「08〜11を使い、VOICEVOXの四国めたんとRemotionで本編を動画にしてください」と依頼できます。既存の動画を部分修正する場合は「12で6ページ目の『担当者』の読みだけを直し、字幕は維持してください」のように指定します。

動画制作にはPython 3.12、Node.js、Playwright、ChromeまたはChromium、FFmpegとffprobe、日本語フォントを用意します。映像制作の依存関係は `npm ci --prefix video` で導入します。VOICEVOXを指定するときは手元の[VOICEVOX Engine](https://github.com/VOICEVOX/voicevox_engine)を使います。Windowsではインストール済みエンジンを自動検出し、他の環境では09に実行ファイルまたは起動済みのローカルポートを指定できます。

1. 08で `output/story.md` と `output/index.html` を読み、全体・セクション・ページのテーマを確認します。発話を `script.json` に記入します。画面の表記と発音を別に指定できます。
2. 同じ作業先を09〜11に引き継ぎます。次の例は台本と画像を用意した後に、リポジトリ直下から実行します。話者や出力ファイル名は制作する動画に合わせて変更してください。

```powershell
$work = '.lt-slide-work/video02'
$movie = 'output/lesson.mp4'
py -3.12 .codex/skills/08-lt-video-script/scripts/validate_script.py $work
py -3.12 .codex/skills/09-lt-video-voicevox/scripts/synthesize.py $work --speaker 2
node video/render.mjs $work $movie --stills 1
node video/render.mjs $work $movie
py -3.12 .codex/skills/11-lt-video-review/scripts/review.py $work $movie --sample p01-01
```

3. 章を選べるMP4とMarkdown目次が出力されます。MP4に日本語字幕を描画するので、別途編集するためのSRTは `output/editing/` に保存します。納品前に発音、強調位置、結末までの流れを確認します。
4. 12で発話を修正したら、09で変更した音声だけ再合成し、10・11で映像全体を書き出して検証します。再編集時には作業先の台本・画像・音声キャッシュを残してください。動画ごとに作業先を分けます。

案内役だけを替える場合、同じ音声とタイムラインを使えます。オプションを省くと台本の `guide` を使い、台本にも指定がなければ猫を表示します。

| 案内役 | オプション |
| --- | --- |
| ショートヘア（ミント色のフードと星の髪留め、笑顔） | `--guide kohaku` |
| ロングヘア（ラベンダー色のフードと三日月の髪留め、つり眉とへの字口） | `--guide kohaku-long` |
| 花柄のバッグを持つ女の子の全身 | `--guide girl` |
| 小帽子の女の子 | `--guide ruby` |
| 猫 | `--guide cat` |

姉妹が交代で話す動画では、姉を右上、妹を右下に常に表示します。話し手に色付きの枠と音声マークが付き、聞き手は相手を見たり、うなずいたりします。

「このスライドを、いつもの猫宮姉妹の掛け合いで動画にしてください。音声はVOICEVOXでお願いします」と依頼できます。[猫宮姉妹の制作手順](.codex/skills/08-lt-video-script/references/nekomiya.md)の `prepare_script.py --nekomiya` で、次の自己紹介と配役を設定した台本のひな形を作れます。本編では星乃が「つき姉」と質問し、月乃が理由や試し方を説明します。

冒頭に名前と読み方を表示し、字幕の横と台本に話し手の名前を付けます。本番では動画と同名の検索付きHTMLプレイヤーも出力します。以前の台本はそのまま使えます。

| 発話ID | guide | 字幕の例 | 読み上げの例 |
|---|---|---|---|
| `intro-tsukino` | `kohaku-long` | こんにちは。猫宮姉妹の姉、月乃です。 | こんにちは。ネコミヤ姉妹の姉、ツキノです。 |
| `intro-hoshino` | `kohaku` | 妹の星乃だよ！ | 妹のホシノだよ！ |

姉妹の声を使うときは、台本の `guide` にショートヘアの `kohaku`（VOICEVOX:猫使ビィ）かロングヘアの `kohaku-long`（VOICEVOX:春日部つむぎ）を設定します。発話ごとに交代する場合は、もう一人が話す発話にだけ `guide` を指定します。音声合成では `--speaker` を省き、動画の書き出しでは `--guide` を省きます。

```powershell
py -3.12 .codex/skills/09-lt-video-voicevox/scripts/synthesize.py $work
node video/render.mjs $work 'output/sisters.mp4'
```

```powershell
$movie = 'output/lesson-girl.mp4'
node video/render.mjs $work $movie --guide girl --stills 1
node video/render.mjs $work $movie --guide girl
py -3.12 .codex/skills/11-lt-video-review/scripts/review.py $work $movie --sample p01-01
```

[Remotion公式スキル](https://www.remotion.dev/docs/agents/skills)は映像表現を変更するときに利用できます。利用形態に応じて[Remotionのライセンス](https://www.remotion.dev/docs/license)、[VOICEVOXの規約](https://voicevox.hiroshiba.jp/term/)と選択した音源の条件を確認します。動画と目次には話者のクレジットが入ります。

## 必要な環境

- Codex Desktop、Codex CLI、またはCodex IDE extension
- Python 3.11以降
- Node.js 18以降
- ChromeまたはPlaywright Chromium

Codex Desktopの同梱ランタイムを利用できる場合、Node.jsやPlaywrightは自動探索されます。単独のローカル環境で検証スクリプトを動かす場合は、次の依存関係を用意してください。

```bash
python -m pip install pyyaml pypdf
npm install --no-save playwright
npx playwright install chromium
```

画像生成が必要なスライドでは、利用中のCodex環境で画像生成機能が使える必要があります。画像生成を使わず、提供画像やHTML/SVG図解だけで構成することもできます。

## セットアップ

```bash
git clone https://github.com/ochtum/SlideDeckCreator.git
cd SlideDeckCreator
```

このリポジトリでは、開発時のCodex環境に合わせてSkillsを `.codex/skills/` に保存しています。

現在のOpenAI公式ドキュメントでは、リポジトリ固有のSkillsの配置先として `.agents/skills/` が案内されています。Skillsが検出されない環境では、`.codex/skills/` の内容を `.agents/skills/` へコピーまたはリンクしてください。詳しくは[OpenAI公式のBuild skillsドキュメント](https://learn.chatgpt.com/docs/build-skills)を参照してください。

## 入力を準備する

原稿と画像は `input/` 配下へ置きます。`input/` はGit管理対象外です。

```text
input/
├─ article.md
└─ assets/
   ├─ diagram.png
   └─ screenshot.png
```

発表者情報は `config/presenter.json`、話し方や構成の傾向は `config/slide-style-profile.md` で管理します。

```text
config/
├─ presenter.json
└─ slide-style-profile.md
```

`presenter.json` には表示名、自己紹介、SNS、アバター、QR画像を設定できます。クローン後は、作者の情報やローカル絶対パスを自分の環境に合わせて変更してください。

## クイックスタート

Codexでこのリポジトリをワークスペースとして開き、原稿、発表時間、タイトル、一番伝えたいこと、見出しの扱いを指定します。依頼や指定した結論から中心のメッセージが分からない場合は、01で「今回の発表で、聴衆に一番伝えたいことは何ですか？」と確認します。すでに伝えてある内容は聞き直しません。

```text
input/article.mdを使って、30分のLTスライドを作成してください。

タイトル：AIと進める要件定義
一番伝えたいこと：AIで下書きにかかる時間を減らし、その時間を顧客との要件の確認に使おう。
見出し：記事のセクションと順番をそのまま使う
構成：1セクション＝1スライド
出力：01-lt-slide-storyから06-lt-slide-editorまで実行する
```

Skillsを明示的に指定する場合は、次の順番で呼び出します。

```text
$01-lt-slide-story
$02-lt-slide-blueprint
$03-lt-slide-visuals
$04-lt-slide-build
$05-lt-slide-review
$06-lt-slide-editor
```

各Skillは前工程の成果物を `.lt-slide-work/` から読み、同じワークスペースで次工程へ引き継ぎます。

## 原稿の扱い

### section-faithful

見出し構造を持つ完成記事に使用します。

- 原稿のセクションと順番を維持
- 1セクションを原則1スライドへ割り当て
- セクション本文を、そのページで話す内容の根拠として使用
- 長いセクションを短縮する場合は、短縮範囲と理由を記録
- 原稿セクション、Story、Blueprint、HTMLの対応を検証

### narrative-recompose

断片的なメモ、複数資料、トピックだけの入力に使用します。

- 発表の問いと学習ゴールから物語を再構成
- 入力の事実と新しく組み立てた説明を区別
- 根拠のない経験談や成功結果を追加しない

## Spoken Note

各ページの台本は、次の4区画を基本とします。

```text
橋渡し: 前ページからこのページへ進む理由
話す内容: 実際に口にする説明
指差し: スライド上で注目させる場所
次の一言: 次ページへつなぐ発話
```

投影面の文章をそのまま読み上げるのではなく、背景、具体例、読み方、判断理由をSpoken Noteへ分離します。

## 話す順番を確認・修正する

01では、本人が一番伝えたいことから各セクションのテーマを決め、各ページで説明することへ展開します。ページ本文を書く前に `.lt-slide-work/01-story.mmd` を作ります。矢印はテーマの親子関係を表し、登壇順は末端のページ番号で示します。次は商談管理の例です。

```mermaid
flowchart LR
    overall["全体のテーマ：顧客との合意を設計まで引き継ぎ、手戻りを減らす"]
    sec_req["要件定義：担当者が休んでも同僚が動ける条件を顧客と決める"]
    overall --> sec_req
    s01["1. 要件定義：誰と何を共有するかを聞き、電話すべきか迷った場面を特定する"]
    s02["2. 要件定義：モックを試し、木曜までに返信がなければ金曜に電話すると決める"]
    sec_req --> s01
    sec_req --> s02

    sec_design["基本設計：合意した行動を画面から判断できるようにする"]
    overall --> sec_design
    s03["3. 基本設計：次の作業と期日を保存し、同僚が確認できるようにする"]
    sec_design --> s03
```

図を直すときは、元のページIDを保って、話題・物理番号・順番・矢印を更新します。02以降はこの図を使って設計と出力を照合します。[図の書き方と修正手順](.codex/skills/01-lt-slide-story/references/story-map.md) を参照してください。

04では完成したHTMLと照合し、全体のテーマ、各セクションのテーマとページ範囲、各ページの進行表、3階層のMermaid図を `output/story.md` に出力します。補足と参考資料は末尾に別掲します。同じMarkdownをZIPにも含めます。シリーズは各回の出力先にそれぞれ作ります。

## 生成物

```text
.lt-slide-work/
├─ 00-narrative-brief.yaml
├─ source-sections.yaml
├─ 01-story.mmd
├─ 01-story.yaml
├─ 02-blueprint.yaml
├─ visuals-manifest.yaml
├─ visuals/
└─ review/
   ├─ review-report.md
   ├─ review-report.json
   ├─ slide-XX.png
   └─ presenter-slide-XX.png

output/
├─ index.html
├─ index.pdf
├─ story.md
├─ assets/
└─ *.zip
```

`.lt-slide-work/` と `output/` は生成物のため、既定ではGit管理対象外です。

## 操作モード

ここでいう操作モードは、原稿変換時の `section-faithful` / `narrative-recompose` とは別の、生成後のHTMLを表示・操作する状態です。

| モード             | 開き方                                              | 用途と状態                                                                                                        |
| ------------------ | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 通常表示モード     | `index.html`                                        | 投影・発表・後日閲覧用。スライド移動、段階表示、ページ一覧、全画面表示を操作する                                  |
| 発表者ビューモード | `index.html?presenter=1` または通常表示モードで `S` | 現在・次のスライド、Spoken Note、問い、タイマーを手元に表示し、投影側と双方向同期する                             |
| 編集モード         | `index.html?edit=1` または通常表示モードで `E`      | 要素、テキスト、Spoken Note、画像、吹き出し、ページを編集し、HTML/PDFへ保存する。`V` で編集UIだけを一時的に隠せる |

### モード内の一時状態・機能

次の項目は独立した操作モードではなく、上記3モードの中で利用する一時状態、検証オプション、または出力機能です。

| 状態・機能     | 開き方                                      | 所属と用途                                                                                                  |
| -------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| ページ一覧     | 通常表示モードまたは編集モードで `P`        | 全ページのサムネイルを表示し、appendix・referenceを含む任意ページへ移動する。発表者ビューモードでは開かない |
| 全画面表示     | 各モードで `F`                              | 現在のブラウザウィンドウを全画面化する。元のモードと操作方法は維持される                                    |
| 編集UI非表示   | 編集モードで `V`                            | 編集URLを維持したまま編集UIと編集操作を隠し、段階表示やページ送りを確認する。もう一度 `V` で編集UIを戻す    |
| レイアウト監査 | `index.html?audit=1`                        | 通常表示モードの読み込み時にレイアウト検証を実行するQAオプション。専用ショートカットはない                  |
| 印刷・PDF出力  | ブラウザ印刷または編集モードの `Export PDF` | 編集UIを除外し、全アニメーションstepを表示した16:9ページとして出力する。対話操作は行わない                  |

`section-faithful` かつ `dual-use` のデッキでは、通常の「次へ」操作は本編最後のThanksで停止します。appendix・referenceはページ一覧、または `#<ページ番号>` の直接リンクから開きます。

### 編集サーバー

HTMLやPDFを同じファイルへ上書き保存する場合は、ローカル編集サーバーを起動します。

```bash
node .codex/skills/06-lt-slide-editor/scripts/serve_editor.js output/index.html
```

表示された `http://127.0.0.1:4177/?edit=1` を開いて編集します。

## モード別キーボードショートカット

以下は、スライドランタイムとブラウザ内エディタに実装されているすべてのキーボードショートカットです。

### 通常表示モード

![image](/img/00001.png)

| キー       | 動作                                                               |
| ---------- | ------------------------------------------------------------------ |
| `→`        | 次のアニメーションstepへ進み、すべて表示済みなら次のスライドへ進む |
| `Space`    | `→` と同じ                                                         |
| `PageDown` | `→` と同じ                                                         |
| `←`        | 前のアニメーションstepへ戻り、step 0なら前のスライドへ戻る         |
| `PageUp`   | `←` と同じ                                                         |
| `Home`     | 最初の本編（`live`）スライドへ移動する                             |
| `End`      | 本編最後のThanksスライドへ移動し、全stepを表示する                 |
| `R`        | 現在のスライドをstep 0からリプレイする                             |
| `A`        | 現在のスライドの全アニメーションstepを表示する                     |
| `F`        | 全画面表示を開始・終了する                                         |
| `P`        | ページ一覧を開く・閉じる                                           |
| `Escape`   | 開いているページ一覧を閉じる                                       |
| `S`        | 発表者ビューを別ウィンドウで開く                                   |
| `E`        | `?edit=1` を付けた編集モードへ切り替える                           |

### 発表者ビューモード

![image](/img/00002.png)

| キー       | 動作                                                                       |
| ---------- | -------------------------------------------------------------------------- |
| `→`        | 投影側を次のアニメーションstepへ進め、すべて表示済みなら次のスライドへ進む |
| `Space`    | `→` と同じ                                                                 |
| `PageDown` | `→` と同じ                                                                 |
| `←`        | 投影側を前のアニメーションstepへ戻し、step 0なら前のスライドへ戻る         |
| `PageUp`   | `←` と同じ                                                                 |
| `Home`     | 投影側を最初の本編（`live`）スライドへ移動する                             |
| `End`      | 投影側を本編最後のThanksスライドへ移動し、全stepを表示する                 |
| `R`        | 投影側の現在スライドをstep 0からリプレイする                               |
| `A`        | 投影側の現在スライドの全アニメーションstepを表示する                       |
| `F`        | 発表者ビューのウィンドウを全画面表示・解除する                             |

発表者ビューモードでは `P`、`S`、`E` は動作しません。

### 編集モード

![image](/img/00003.png)

| キー                      | 動作                                                         | 条件・移動量                                                                                  |
| ------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `E`                       | `?edit=1` を外して通常表示モードへ切り替える                 | 修飾キーなしで使用                                                                            |
| `V`                       | 編集UIの表示・非表示を切り替える                             | URLと編集モードは維持。修飾キーなしで使用                                                     |
| `P`                       | ページ一覧を開く・閉じる                                     | 閉じると、一覧を開く前の編集UI表示状態へ戻る                                                  |
| `Escape`                  | ページ一覧を閉じる。一覧が閉じている場合は要素選択を解除する | 要素選択解除は編集UI表示中だけ動作                                                            |
| `↑` `↓` `←` `→`           | 選択中の要素を各方向へ移動する                               | 1回につき1px。要素未選択時は `←` / `→` だけがスライドの前後操作になり、`↑` / `↓` は動作しない |
| `Shift` + `↑` `↓` `←` `→` | 選択中の要素を各方向へ大きく移動する                         | 1回につき10px                                                                                 |
| `Delete`                  | 選択中の要素を削除する                                       | 要素選択時だけ動作                                                                            |
| `Backspace`               | 選択中の要素を削除する                                       | `Delete` と同じ                                                                               |
| `↑` `↓` `←` `→`           | 選択した吹き出しの尻尾の頂点を移動する                       | 黄色い尻尾ハンドルにフォーカス中は1回につき1px                                                |
| `Shift` + `↑` `↓` `←` `→` | 吹き出しの尻尾の頂点を大きく移動する                         | 黄色い尻尾ハンドルにフォーカス中は1回につき10px                                               |
| `Space`                   | 次のアニメーションstep、または次のスライドへ進む             | 入力欄や編集パネルにフォーカスがない場合                                                      |
| `PageDown`                | 次のアニメーションstep、または次のスライドへ進む             | 入力欄や編集パネルにフォーカスがない場合                                                      |
| `PageUp`                  | 前のアニメーションstep、または前のスライドへ戻る             | 入力欄や編集パネルにフォーカスがない場合                                                      |
| `Home`                    | 最初の本編（`live`）スライドへ移動する                       | 入力欄や編集パネルにフォーカスがない場合                                                      |
| `End`                     | 本編最後のThanksスライドへ移動し、全stepを表示する           | 入力欄や編集パネルにフォーカスがない場合                                                      |
| `R`                       | 現在のスライドをstep 0からリプレイする                       | 入力欄や編集パネルにフォーカスがない場合                                                      |
| `A`                       | 現在のスライドの全アニメーションstepを表示する               | 入力欄や編集パネルにフォーカスがない場合                                                      |
| `F`                       | 全画面表示を開始・終了する                                   | 入力欄や編集パネルにフォーカスがない場合                                                      |
| `S`                       | 発表者ビューを別ウィンドウで開く                             | 入力欄や編集パネルにフォーカスがない場合                                                      |

#### 一時状態・機能での扱い

- 編集UIを `V` で隠している間も編集モードです。要素移動・削除だけが無効になり、`→`、`←`、`Space`、`PageDown`、`PageUp` などの閲覧操作はそのまま使えます。
- ページ一覧を開いている間は `P` または `Escape` で閉じます。開く前のモードに属する移動・リプレイ・全表示・全画面のショートカットも有効です。
- 全画面表示中は `F` で解除します。それ以外のショートカットは、全画面表示を開始したモードの一覧と同じです。
- `?audit=1` は通常表示モードへレイアウト監査を追加するURLオプションです。読み込み後のショートカットは通常表示モードと同じです。
- 印刷・PDF出力にはキーボードショートカットがありません。

テキスト、Spoken Note、入力欄、セレクトボックス、`contenteditable` 要素へ入力している間は、文字編集を優先するためショートカットを実行しません。`E`、`V`、`P` は `Ctrl`、`Alt`、`Command`、`Shift` などの修飾キーを付けずに押してください。

![image](/img/00004.png)

## 品質検証

パイプラインでは、次の観点を自動または実ブラウザで検証します。

- 原稿セクションとスライドの一対一対応
- 知識単位、出典、表、コード、設定、図の追跡可能性
- 見出し・主張の主語、行為者、変更対象、述語
- Spoken Noteの構造とページ固有性
- 発表時間とページごとの説明量
- Mermaidと本編のページ数・ID・投影順、進行表と配布ZIPの一致
- レイアウトの見切れ、重なり、余白不足
- アニメーション完了状態と段階表示
- 発表者ビューの台本、問い、タイマー、スクロール
- PDFのページ数と16:9サイズ
- 編集UIが通常表示、発表者表示、印刷を壊していないこと

代表的な検証コマンドは次のとおりです。

```bash
python .codex/skills/02-lt-slide-blueprint/scripts/validate_blueprint.py .lt-slide-work/02-blueprint.yaml
python .codex/skills/04-lt-slide-build/scripts/validate_deck.py output/index.html
python .codex/skills/04-lt-slide-build/scripts/validate_pdf.py output/index.pdf output/index.html
python .codex/skills/01-lt-slide-story/scripts/story_map.py check --story .lt-slide-work/01-story.yaml --blueprint .lt-slide-work/02-blueprint.yaml --html output/index.html --published output/story.md --zip output/index_html.zip --require-contract
node .codex/skills/05-lt-slide-review/scripts/review_deck.js output/index.html --story .lt-slide-work/01-story.yaml --blueprint .lt-slide-work/02-blueprint.yaml --out .lt-slide-work/review
```

## リポジトリ構成

```text
.
├─ .codex/skills/       # 00〜07のSkill本体、検証スクリプト、参照資料
├─ config/              # 発表者情報とスライドスタイル
├─ input/               # 原稿と入力アセット（Git管理対象外）
├─ .lt-slide-work/      # 中間成果物（Git管理対象外）
└─ output/              # HTML、PDF、配布物（Git管理対象外）
```

## License

ISC

## 話すためのノートと確認

新規作成は `talkability_version: 3` を使います。`cue` は要点メモ、`script` は台詞、`hybrid` は要点メモと開閉できる発話例です。詳しくは [.codex/skills/01-lt-slide-story/references/talkability.md](.codex/skills/01-lt-slide-story/references/talkability.md) を参照してください。旧v1/v2資料は明示的に移行するまで従来形式で検証できます。

発表者が避けたい言葉や説明の希望は [config/presentation-language.md](config/presentation-language.md) に置きます。全スキルが参照し、過去資料で頻出していた表現より現在の希望を優先します。

エディタのノート修正はHTML保存だけではStory/Blueprintへ戻りません。保存したHTMLから `export_note_revisions.py` で候補を出力し、対応する説明データの修正・検証後に両方へ採用します。詳細は [06の手順](.codex/skills/06-lt-slide-editor/SKILL.md) を参照してください。編集中に元データが変わった場合は競合として検出します。

```powershell
python -X utf8 .codex/skills/05-lt-slide-review/scripts/review_speaking.py --story .lt-slide-work/01-story.yaml --out .lt-slide-work/review/speaking-review.json
```

この結果は語彙・反復・長い発話の確認候補です。AIのチェックだけで「本人が話しやすい」とは判定しません。

## スキル変更時の検証

`.codex/skills` を編集し、`python -X utf8 scripts/sync_skills.py --write` で `.github/skills` へ反映します。スキル参照パスのみを環境に合わせて変換し、Codex専用の `agents` 設定はコピーしません。既存のCopilot側の独立変更がある場合は、先に差分を確認してCodex側へ取り込みます。

- `npm test`: Pythonテストと両環境のスキル差分検査
- `npm run test:browser`: Chrome/Playwrightでノート表示・編集・撮影位置・reduced motion・印刷を確認
- `npm run skills:check`: スキルの同期漏れだけを確認
- `npm --prefix video test` は動画の区間、字幕、章、キャラクターのテストを実行

ブラウザテストにはPlaywrightとChromeが必要です。同梱Nodeを使う場合は `NODE_PATH` に同梱のnode_modulesを指定してください。
