# 04c Internal Stage: Runtime And QA

04a・04b内部工程で完成したスライドDOMへ、固定ランタイムを適用して配布物を完成させる。ショートカット、一覧表示、発表者ビュー、同期、PDF CSSは毎回新規実装せず、`../assets/deck-shell.html` の契約を基準にする。

## Required Reads

- `build-contract.md`
- `../assets/deck-shell.html`
- `../scripts/validate_deck.py`
- `../scripts/validate_presenter_runtime.js`
- `../scripts/validate_pdf.py`

## Inputs

- `.lt-slide-work/01-story.yaml`、`.lt-slide-work/01-story.mmd`、`.lt-slide-work/02-blueprint.yaml`
- `output/index.html` または `.lt-slide-work/04b-animated.html`
- `output/assets/*`

シリーズでは、`../../01-lt-slide-story/references/series-schema.md` の各パートを独立して処理し、各パートの `story_file`、同じ場所の `01-story.mmd`、`blueprint_file`、`<part-output>/index.html`、`<part-output>/assets/*` を入力とする。出力は各 `<part-output>/` とし、パート間でHTML、assets、PDF、`story.md`、ZIPを共有しない。

## Outputs

- `output/index.html`
- `output/index.pdf`
- `output/story.md`
- `output/index_html.zip`
- 必要に応じて `.lt-slide-work/` 以下の検証スクリーンショットやPDFレンダリング画像

シリーズの出力は各 `<part-output>/index.html`、`index.pdf`、`story.md`、`index_html.zip` とする。

## Runtime Contract

最終HTMLは次を満たす。

- Right Arrow, Space, PageDown: 次stepまたは次スライド
- Left Arrow, PageUp: 前stepまたは前スライド
- Home: 最初のliveスライド。End: liveのThanks。appendix/referenceはoverviewまたは直リンクから開ける
- F: fullscreen
- R: 現在スライドをリプレイ
- P: pager and overview mode
- S: 同じHTMLの発表者ビューを別ウィンドウで開く
- A: 現在スライドの全アニメーションstepを即座に最終状態まで表示する
- Hash links: `#1`, `#2`, ...
- `?audit=1`: レイアウト監査を実行する
- 発表者ビューには、これらの埋め込みショートカット一覧を常時表示する
- dual-useでは通常の次ページ操作をliveのThanksで停止し、明示的にappendixを開いた場合だけ補足内を移動する。overviewとPDFには全ページを表示する

## Presenter View Contract

- 元ウィンドウを投影用、`?presenter=1` の別ウィンドウを手元用とする。
- 「次のスライド」プレビュー付近の空き領域に、キーボードショートカット一覧を表示する。
- 同期は `index` と `step` だけでなく、投影側の現在スライドDOMスナップショットを含める。
- 発表者ビューの「現在のスライド」は、投影側DOMの現在状態をそのまま複製する。
- `data-step` から現在プレビューを再計算しない。
- 要素のクラス、属性、インラインスタイル、SVG状態、デッキ固有の表示クラスを保持する。
- 発表者ビューから操作した場合は、投影側が操作を適用してから新しいDOMスナップショットを返す。
- 「次のスライド」だけは全アニメーション完了後の最終状態で表示する。
- 現在プレビューと次プレビューのレンダリング処理を共用しない。
- 片方のウィンドウを閉じても、残ったウィンドウの通常操作を壊さない。
- 現在スライドの `data-reader-context` と `data-story-bridge` を、ノートの近くに表示する。話者が後から開いても、前ページからの接続を再構成できるようにする。
- talkability v2では `data-phase-question` と `data-speaker-purpose` をノートの近くに表示し、`data-spoken-note` の四行を橋渡し・話す内容・指差し・次の一言の区画へ分ける。長い一段落として表示しない。
- v3は要点を主表示し、hybridの話す内容は閉じた発話例として開閉できるようにする。空の接続欄を埋めない。旧v2は `話す内容` を主表示領域にし、`橋渡し`・`指差し`・`次の一言` は下段の補助領域へ置く。長い橋渡しが主台本の高さを奪うレイアウトは禁止する。
- phaseの問いは独立した行として表示し、目的・文脈・接続と同じ72px程度の細い一段へ押し込まない。問いを先頭に置き、文脈領域をスクロールしても見つけやすくする。
- 1秒ごとのタイマー更新は時刻テキストだけを更新する。ノートまたは文脈DOMを毎秒 `replaceChildren()` してはならない。
- 同一スライド・同一ノートの間は 主表示のDOM、発話例の開閉状態、`scrollTop` を保持する。step変更、投影側DOM同期、タイマー更新で先頭へ戻さない。

## Print And PDF Contract

- `@page { size: 13.333333in 7.5in; margin: 0; }` を使う。
- 印刷時の `.slide` は `width: 13.333333in; height: 7.5in` とする。
- 1スライドをPDFの1ページへ等倍配置する。
- `print-color-adjust: exact` と `-webkit-print-color-adjust: exact` を指定する。
- 印刷時は全アニメーション内容を最終状態で表示する。
- 発表者ビュー、操作UI、ノートは印刷に出さない。
- ブラウザのヘッダーとフッターは無効にする。

## Viewport Fit Contract

- `.slide` は1280x720固定。
- 通常表示ではdeck全体を `scale()` して収める。
- `fit()` は上下左右に最低32px、推奨48pxの表示余白を差し引いてscaleを計算する。
- 16:9ではないモニタやブラウザツールバー付き表示で、スライドが上端または左端に吸着して見える状態を合格にしない。
- 表示余白はPDF印刷には持ち込まない。

## Runtime Layout Audit

`?audit=1` で全要素を表示し、次をコンソールエラーとして検出するコードを入れる。

- `.zone` がスライド境界を越える
- `[data-zone]` 同士が8pxを超えて交差する
- `scrollWidth > clientWidth` または `scrollHeight > clientHeight`
- 画像のnaturalWidthまたはnaturalHeightが0

背景装飾、コネクタ、明示的に `data-overlap-ok` を付けた要素は交差検査から除外する。

## Workflow

1. `deck-shell.html` のCSS/JS契約を基準に、完成済み `.slide` 群を組み込む。
2. 固定ランタイムのショートカット、overview、reveal all、scale、presenter、audit、print CSSを保持する。
3. `scripts/validate_deck.py <deck-output>/index.html` を実行する。単発の `<deck-output>` は `output`、シリーズでは各パートの `output_dir` とする。
4. ブラウザで通常表示を開き、全スライドの初期状態、すべての途中step、前後移動、`A` 全表示、`P` overviewを確認する。
5. `S` で発表者ビューを開き、現在・次スライド、phaseの問い、ページの目的、選択形式のノート、reader context、bridge、タイマー、ショートカット一覧、双方向同期を確認する。長い `話す内容` を途中までスクロールし、タイマーが2秒以上進んでも位置が保持されることを確認する。
6. 各stepで投影側と発表者ビューの現在プレビューが一致することを確認する。
7. `scripts/validate_animation_runtime.js <deck-output>/index.html` を実行し、初期状態で後続要素が隠れ、各stepで対象だけが順に表示され、タイトルが常に先に読め、プロフィールを除くページでは結論が最後に表示されることを検証する。プロフィールは `presenter.json` にない結論を生成しない。
8. `scripts/validate_presenter_runtime.js <deck-output>/index.html --width 1280 --height 720` と `--height 860` を実行し、主台本・問いの可読領域とスクロール保持を検証する。
9. 印刷プレビューで用紙サイズ、余白0、全step表示を確認し、`<deck-output>/index.pdf` を生成する。
10. `scripts/validate_pdf.py <deck-output>/index.pdf <deck-output>/index.html` を実行する。
11. PDFをPNGへレンダリングし、全ページの見切れ、余白、背景、画像切れを確認する。
12. 次の手順で最終HTMLに対応する `story.md` を生成・検証し、HTML配布用ZIPを作る。

## ストーリーの公開とZIP作成

プロジェクトのルートから実行する。単発では次のパスを使う。シリーズでは `--story` に各パートの `story_file`、`--blueprint` に `blueprint_file` を指定し、`output/` をそのパートの `output_dir` に置き換える。ルートのシリーズマニフェストを一回分のStoryとして渡さない。

```text
python .github/skills/01-lt-slide-story/scripts/story_map.py export --story .lt-slide-work/01-story.yaml --blueprint .lt-slide-work/02-blueprint.yaml --html output/index.html --out output/story.md
python .github/skills/01-lt-slide-story/scripts/story_map.py check --story .lt-slide-work/01-story.yaml --blueprint .lt-slide-work/02-blueprint.yaml --html output/index.html --published output/story.md --require-contract
```

1. `story.md` は単独で読めるMarkdownとし、次の内容を順に確認する。
   - 全体のテーマは、その回の `story.core_claim` と同じ一文にする。セクションごとにテーマと該当する連続したページ範囲を示す。
   - 進行表は「ページ」「開始」「終了」「セクション」「話す内容」の5列で、表紙・自己紹介・謝辞を含む `live` の各ページを投影順に1行ずつ記す。時刻は発表開始からの経過時間で示す。
   - Mermaidの `flowchart LR` は左から「全体のテーマ → セクション → ページ」の3階層にする。各ノードを独立した行で宣言し、矢印は `overall --> sec_xxx` と `sec_xxx --> s01` の2種類だけにする。各セクションとページの親は一つずつ。1セクションに複数のページを含めてよい。末端のページだけを既存の `slide.id` で照合し、`物理ページ番号. セクション名：そのページで伝えること` の番号と宣言順を投影順に合わせる。`01-story.mmd` のセクション名と主張を図と表で統一する。
   - `appendix` と `reference` は本編の図・進行表・登壇時間から外し、末尾にページ番号とタイトルの一覧を別掲する。
2. 図と表に発表者ノート、編集メモ、作業ファイルへの参照、絶対パスや `file://` が混入していないか確認する。ずれや公開できない記述があれば、01の編集用MermaidとStoryから修正し、02とHTMLを同期して再出力する。納品する `story.md` だけを書き直さない。発表者ビュー用HTMLには既存契約どおり `data-spoken-note` が残る。HTMLとZIPの配布先も読めるため、非公開のメモは作業用に分けておく。
3. `<deck-output>/index_html.zip` には `index.html`、`story.md`、必要な `assets/` とデッキが参照する配布用ファイルを直下から収める。ファイルを明示的に選び、余分な親フォルダ、作業用YAML、`01-story.mmd`、台本やノートの別ファイル、バックアップ、検証ログを入れない。HTMLの動作にMermaidの外部ライブラリや作業ファイルを要求しない。
   - ブラウザで読める図を添える場合は、Mermaid 11、Playwright、Chromiumが使えるローカル環境で `node .github/skills/04-lt-slide-build/scripts/render_story_map.js output/story.md output/story.svg` を実行する。作業用の `01-story.mmd` も入力できる。SVGは全体のテーマを上端に置き、左のセクションと右のページを縦に並べる。全体が一つ、セクション数が一覧どおり、末端の数が本編枚数と一致することを確認する。所属、番号、文言、文字の欠けも点検する。以前のSVGがある場合は図の変更後に再描画し、同じ出力先とZIPに最新の図を含める。
4. ZIP作成後は `--published` と `--zip` を併記して同梱内容を照合する。展開して直下の `index.html` と `story.md` がそれぞれ単体の納品物とバイト単位で一致し、相対参照が解決することを確かめる。編集中にHTML・順序・時間が変わったら最新の保存結果からやり直す。

```text
python .github/skills/01-lt-slide-story/scripts/story_map.py check --story .lt-slide-work/01-story.yaml --blueprint .lt-slide-work/02-blueprint.yaml --html output/index.html --published output/story.md --zip output/index_html.zip --require-contract
```

## Quality Gate

- `validate_deck.py` 成功
- `validate_pdf.py` 成功
- `story_map.py check` が `--published` と `--zip` の両方を指定して成功。`story.md` の公開内容を確認済み
- 通常表示に上下左右の表示余白がある
- `A` reveal allが現在スライドだけを完成状態にする
- `P` overviewが使える
- `S` presenter viewが開く
- 発表者ビューにショートカット一覧が表示される
- 発表者ビューからの前後操作が投影側へ反映される
- 投影側からの前後操作が発表者ビューへ反映される
- 現在プレビューは投影側DOM状態と一致する
- 次プレビューは常に最終状態で表示される
- 発表者ビューで phaseの問い、ページの目的、選択形式のノート、reader context、bridge が読め、後からページ間の論理と実際の話し方を復元できる
- `話す内容` が主表示領域として確保され、phaseの問いが独立した可読領域にある
- タイマーが進んでも、同一スライドの `話す内容` のスクロール位置が変わらない
- 1280x720と1280x860の両方で `validate_presenter_runtime.js` が成功する
- `validate_animation_runtime.js` が全スライド・全途中stepで成功する
- PDFのページ数がHTMLスライド数と一致する
- PDFページ寸法が960x540pt近似である
- シリーズでは、上記の品質ゲートを各 `output_dir` のデッキに対して満たす

最終回答では、HTML、PDF、`story.md`、ZIP、ページ数、検証結果だけを簡潔に示す。
