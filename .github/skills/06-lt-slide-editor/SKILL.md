---
name: 06-lt-slide-editor
description: 04-lt-slide-build によって生成された HTML ライトニングトークデッキに、ブラウザ内エディタを追加する。Codex が output/index.html を変更し、スライドをインタラクティブに編集できるようにする必要がある場合に使用する。具体的には、配置済み要素の移動、テキスト編集、spoken_note編集、テキスト・画像・吹き出しの追加、基本的なスタイルの適用、エディタパネルがスライドを邪魔する場合の移動、キーボードショートカットによるエディタモードと表示モードの切り替え、スライドの複製、空白スライドの追加、Save HTML による元HTMLの上書き、Export PDF による同名PDF出力を行う。その際、プレゼン表示、発表者ビュー、印刷、レビューの挙動は維持すること。
---

# 06 LT Slide Editor

`04-lt-slide-build` が生成したHTMLデッキに、ブラウザ内エディターを追加する。単発は `output/index.html`、シリーズは対象パートの `output/<part-id>/index.html` を明示する。通常の発表モードは変えず、`?edit=1` のときだけ編集UIを表示する。

## 発表者の言葉

制作対象の `config/presentation-language.md` があれば最初に読み、過去の観測傾向より現在の希望を優先する。新しく書く見出し・説明・ノートには「正本」「地図」「道具」のような抽象的な比喩を足さず、指すファイル・機能・操作を具体的に書く。引用・正式名称・コードの意味は変えない。

## Required Reads

- `references/editor-contract.md`
- 一つのシステムの開発過程を見せる発表の内容を編集する場合は `../01-lt-slide-story/references/development-scenario.md`
- 公開・再配布時は `../04-lt-slide-build/references/04c-runtime.md` の「ストーリーの公開とZIP作成」
- スクリプトを調整する場合のみ `scripts/inject_editor.js` と `scripts/serve_editor.js`

## Workflow

1. 対象HTMLを確認する。単発だけ指定がなければ `output/index.html` を使う。シリーズでは対象パートの `output/<part-id>/index.html` を必ず指定する。
1a. 単発では `.lt-slide-work/01-story.yaml`、`.lt-slide-work/01-story.mmd`、`.lt-slide-work/02-blueprint.yaml`、シリーズでは対象パートの `story_file` と同じ場所の `01-story.mmd`、`blueprint_file` を読む。Mermaidの `flowchart LR` で、全体のテーマ（`story.core_claim`）からセクションと編集するページをたどる。既存の `slide.id` に一致する末端のノードを見つけ、そのページの説明が所属セクションのテーマを、各セクションが全体の主張をどう支えるかを確認する。前後のページは物理ページ番号と宣言順で確かめる。移行前の旧HTMLへの編集機能追加はそのまま行ってよい。
1b. 一つのシステムの開発過程を見せる発表を全面改稿する場合は、既存ページを並べ替える前に01で利用範囲と開発シナリオを確定し、各場面に既存ページを割り当てる。本人の指定・合意は引き継ぎ、構成を左右する未決事項や変更点だけを確認する。意図を保つ局所修正では再確認や旧資料のシナリオ形式への移行を求めず、変更箇所の前後で次の判断が必要になる理由と、冒頭の困りごとに対する結論が残るかを確かめる。
1c. 「一つ一つのTipsは分かるが、全体の流れが読みにくい」という指摘には、[全体の流れを確かめる手順](../01-lt-slide-story/references/story-map.md)を使う。冒頭から結論までのあらすじを投影順と比べ、話が途切れる位置を特定する。改稿時は例の配置と扱う範囲を先に見直し、つなぎの台詞だけで済ませない。
2. 対象が `04-lt-slide-build` 系の構造を持つことを確認する。最低限 `.deck` と `.slide` が必要。
3. `scripts/inject_editor.js` を実行して編集ランタイムを注入する。
4. `scripts/serve_editor.js` で対象HTMLをローカル配信し、表示された `http://127.0.0.1:<port>/?edit=1` を開く。
5. 編集画面が発表者ビュー風の固定ワークスペースになり、左上に保存対象の実スライド、左下に編集パネル、右側にSpoken Noteと出力操作が表示されることを確認する。左下は「選択要素」「追加」「表示・移動」の3タブへ分け、同時に全操作を詰め込まず、選択中の作業だけをパネル全面へ表示する。要素選択、ドラッグ移動、テキスト編集、spoken_note編集、テキスト追加、画像追加、尻尾付き吹き出し追加、吹き出し選択時の頂点ハンドル移動、アニメーションstep指定と最終step移動、フォントサイズを含むスタイル変更、ページ追加、ページ複製、`P` キーによるページ一覧からの移動、`E` キーによる通常URL/編集URLの切り替え、`V` キーによる編集UI表示/非表示切り替え、`Save HTML` による対象HTMLの上書き保存を確認する。Spoken Note欄ではv3の要点・任意の台詞、または旧v2の4行形式の不足が分かることを確認する。形式確認と本人の話しやすさの確認を区別する。
6. `Export PDF` で対象HTMLを先に上書きし、同じディレクトリに同名PDF（既定は `output/index.pdf`）が生成されることを確認する。
7. `file://` で開いた場合、`Save HTML` はブラウザのファイル保存ピッカーまたはダウンロードへフォールバックし、`Export PDF` は印刷ダイアログを開くことを確認する。
8. `scripts/validate_editor_workspace.js <index.html> --width 1280 --height 720` と1920x980相当を実行し、実スライドが左上のstage内に収まること、編集パネルがその下へドックされること、右側の台本欄が十分な高さを持つこと、フロート／再ドック、`V` 切替を確認する。その後、`?edit=1` なしの通常表示で、キーボード操作、発表者ビュー、印刷表示が壊れていないことを確認する。
9. 20分以上のデッキでページ追加、複製、本文・図表・ノート変更を行った場合は、`data-delivery-mode`、`data-estimated-seconds`、`data-content-model-type`、`data-evidence-artifact-ids`、`data-source-unit-ids`、`data-flow-phase`、`data-phase-question`、`data-speaker-purpose` を保持または更新する。deck rootの `data-design-system-id` / `data-design-system-version` も保持する。空白ページと複製ページは説明契約未完了のdraftとして扱う。
9a. 編集後は「話の流れと配布物の同期」に従う。内容・順序・時間を確定し、公開時は `story.md` とZIPまで再出力してからレビューする。
10. 内容を変更した場合は必ず `05-lt-slide-review` を実行し、`validate_explanation_depth.py` と `validate_talkability.py` を含む契約検証が成功することを確認する。位置・色だけの変更でも、長時間LTのtraceability属性を削除していないことを確認する。

## 話の流れと配布物の同期

- `Save HTML` は対象HTMLを、`Export PDF` は対象HTMLとPDFを更新する。作業用Mermaid、YAML、`story.md`、ZIPの同期は保存後に行う。ブラウザだけで自動更新されたと扱わない。
- 追加・複製・削除・並べ替えでは、保存前後の `data-slide-id` を照合する。新規ページには重複しないIDを割り当て、既存IDは保持する。手直しした名称と意図を保って `01-story.mmd` を更新する。表紙から謝辞まで各 `live` ページを末端に一つずつ置き、`物理ページ番号. セクション名：そのページで伝えること` の番号と宣言順を投影順に合わせる。セクションごとにページを連続させる。`overall --> sec_xxx` と `sec_xxx --> s01` で所属を示し、移動したページは新しい親のセクション名とテーマを確認する。全体とセクションは投影枚数に加えない。時刻だけの変更で図は書き換えない。
- 旧資料の公開時は01で元のページ順とラベルの意図を保ち、3階層の図に移行する。01で図の変更を `content_sha256` に反映する。`story_map` の2項目（`data_file` と `content_sha256`）を02でそのまま継承し、画像や図に影響すれば03も更新する。ページ構成が変わったときは、先に順序・ID・内容の競合を解消し、ノートだけの取り込みで上書きしない。
- 04で必要な再構築を行い、手直しした配置や文言、編集機能を保持する。最終保存したHTMLと同じディレクトリへPDFと `story.md` を再出力する。`04c-runtime.md` の `story_map.py export` と `story_map.py check --story <01-story.yaml> --blueprint <02-blueprint.yaml> --html <index.html> --published <story.md> --require-contract` を使う。全体のテーマ、セクション別のテーマとページ範囲、進行表、図を照合する。本編の各ページを進行表の「ページ」「開始」「終了」「セクション」「話す内容」の5列で確認する。図と進行表で同じセクション名を使い、最終HTMLの投影順に合わせる。補足・参照ページを本編の図や進行表に入れず、末尾のページ番号とタイトルの一覧を更新する。公開用の図と表に発表者ノートやローカルパスを含めない。
- 最新の `index.html` と `story.md` を直下に収めて `index_html.zip` を作り直す。上記の検証コマンドで `--published <story.md> --zip <index_html.zip>` を併記し、単体とZIP内のファイルを照合する。作業用YAML、`01-story.mmd`、保存前のバックアップ、ノート候補は含めない。編集機能の注入のみでも納品HTMLが変わる場合は、配布用ZIPを古い状態で渡さない。

## Standard Command

PowerShellでは次を使う。

```powershell
$node=Join-Path $env:LOCALAPPDATA ".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if (!(Test-Path $node)) { $node=(Get-Command node -ErrorAction Stop).Source }
& $node .github\skills\06-lt-slide-editor\scripts\inject_editor.js output\index.html
& $node .github\skills\06-lt-slide-editor\scripts\serve_editor.js output\index.html
```

`serve_editor.js` は `Save HTML` 用の `POST /__lt_editor_save` と、`Export PDF` 用の `POST /__lt_editor_export_pdf` を提供する。PDF生成は Playwright を使うため、通常は同梱 Node.js で起動する。

出力先を分ける場合:

```powershell
& $node .github\skills\06-lt-slide-editor\scripts\inject_editor.js output\index.html --out output\index.editable.html
```

## Editor Behavior

- 編集UIは `?edit=1` のときだけ起動する。
- `E` キーで通常URLと `?edit=1` 付き編集URLを切り替える。`?edit=1` がない通常表示では、編集UIを起動せずにこのショートカットだけを登録する。テキスト編集中、フォーム入力中、修飾キー付き入力では切り替えない。
- `V` キーで `?edit=1` 内の編集UI表示/非表示を切り替える。テキスト編集中、フォーム入力中、修飾キー付き入力では切り替えない。
- `P` キーで既存のページ一覧を開き、サムネイルから任意ページへ移動できるようにする。一覧を開く前が編集モードなら、ページ選択または `P` / `Escape` で一覧を閉じた後に編集モードへ戻す。テキスト、Spoken Note、フォームの入力中は `P` をショートカットとして扱わない。
- 閲覧モードでは編集パネル、選択枠、`contenteditable`、要素ドラッグ、編集用キー操作を無効化し、既存のスライド閲覧ショートカットを優先する。
- 通常表示と編集URL内の閲覧モードでは、縮小前の1280x720要素をCSS Gridへ直接中央配置しない。画面中央を基準に `translate: -50% -50%` で固定し、拡大縮小後のスライドが左右・上下それぞれ等しい余白になるようにする。1600x900以下のノートPC相当では `--viewport-gutter` を24pxへ縮め、表示面積を確保する。
- 編集画面は発表者ビュー風の2列構成を標準とする。左上に保存対象の実スライド、左下に要素・追加・移動パネル、右側にSpoken Note・保存・PDF操作を置き、スライドへ編集UIを重ねない。
- 左下の編集パネルは「選択要素」「追加」「表示・移動」の3タブを標準とし、一度に一つの作業面だけを表示する。要素をスライド上で選択したときは「選択要素」タブへ自動的に戻す。フィールドと操作ボタンは横スクロールなしで収め、暗い背景上のラベルに十分なコントラストを持たせる。
- 左下の編集パネルは既定でドックする。ヘッダーのドラッグまたは「フロート」で切り離せ、「ドックへ戻す」で元の領域へ戻せる。フロート位置は同じブラウザの `localStorage` に保存する。
- 対象要素は主に `.zone`。絶対配置の `left`, `top`, `width`, `height` を編集する。
- テキスト編集は選択要素内の文字要素を `contenteditable` にする。
- Spoken Note 欄は現在スライドの `data-spoken-note` を編集する。v3の選択形式、または旧v2の四区画に応じて不足を警告する。スライド移動時は現在スライドのノートを読み直し、保存時はHTML属性として残す。
- 画像追加はローカルファイルをData URLとしてHTMLに埋め込む。配布用に軽く保ちたい場合は、後で `output/assets/` 参照へ差し替える。
- 選択要素のアニメーション順序は `Step` 欄で0以上の整数として変更できるようにする。選択したzone自身に `data-anim` がなく、子孫にアニメーション要素が一つだけある場合は、その子要素を編集対象にする。`最後に表示` は同じスライドの他要素より後へ移し、stepの空番が生じないよう0から連続値へ正規化する。アニメーション未設定の要素へstepを指定した場合は `fade` を既定にする。`アニメ確認` は現在ページをstep 0へ戻して閲覧モードに入り、矢印キーで順番を確認できるようにする。
- `prefers-reduced-motion: reduce` では移動・拡大・トランジションを止めても、未到達stepを最初から表示しない。印刷時だけは従来どおり全要素を表示する。
- 吹き出し追加は `.zone.lt-editor-speech-bubble` を生成し、本文と同じように直接編集・移動・リサイズできるようにする。吹き出しを選択したときは黄色い頂点ハンドルを表示し、ドラッグまたは矢印キーで尻尾の先端を上下左右へ移動できるようにする。先端位置に応じて付け根を本体の最寄りの辺へ自動追従させ、`data-tail-tip-x`、`data-tail-tip-y`、`data-tail-side` とCSS変数へ保存する。尻尾は `::before` で外枠、`::after` で内側を描くCSS疑似要素とし、本体の枠外へ約30px伸びる明確な三角形にする。尻尾の輪郭は吹き出し本体と同程度の約2pxにそろえ、白背景でも消えない範囲で太くしすぎない。内側は吹き出し本体の背景色へ追従させる。共通アニメーションの `clip-path` で枠外の尻尾を切り落とさず、尻尾の先端と指示対象の文字の間に5px以上の空きを残す。追加時は現在ページの最大stepより後の `data-step` を割り当てる。
- 保存は `serve_editor.js` の `POST /__lt_editor_save` へクリーンなHTMLを送信し、対象HTMLを上書きする。ダウンロード保存を標準経路にしない。
- `Save HTML` は成功時にサーバーが返した保存先パスをステータス表示する。失敗時は原因メッセージを表示し、押しても無反応に見える状態にしない。
- `Export PDF` は先に閲覧モードへ切り替え、選択枠、`contenteditable`、編集用ドラッグ状態を解除してから `POST /__lt_editor_export_pdf` へクリーンなHTMLを送信し、HTMLを上書きしてから同名PDFを出力する。`output/index.html` の場合は `output/index.pdf`。
- `file://` で開いた場合、`Save HTML` は File System Access API のファイル保存ピッカーへフォールバックする。利用できない場合は編集済みHTMLをダウンロードする。
- `file://` で開いた場合、`Export PDF` は先に閲覧モードへ切り替え、自動PDF生成の代わりに印刷ダイアログを開き、ユーザーが Save as PDF を選べるようにする。
- 通常の静的サーバーで開いた場合、`Save HTML` と `Export PDF` はローカル編集サーバーが必要である旨を表示する。完全自動の上書き保存や同名PDF出力が必要なときは必ず `serve_editor.js` を使う。
- 保存時は編集UI、選択枠、頂点ハンドル、`contenteditable`、一時クラスを取り除いてからHTML化する。ページ一覧用の `#pagerGrid` は空に戻し、そこへ動的生成されたサムネイル内の `.slide` cloneを保存しない。尻尾の先端座標・接続辺・再描画用CSS変数はスライド内容として保持する。

## Implementation Rules

- 既存のSlideDeckランタイムを壊さない。編集機能は後置きの独立ランタイムとして注入する。
- CDN、外部ライブラリ、外部フォントを追加しない。
- 発表者ビュー `?presenter=1` では編集UIを起動しない。
- 印刷CSSに編集UIを出さない。
- 編集URLの切り替えはURLクエリを更新してページ遷移する。閲覧モードの切り替えは `?edit=1` 内だけで完結させる。通常表示URLや発表者ビューへ編集UIを出さない。
- 編集パネルのフロート移動はスライド要素のドラッグ移動と独立させる。ヘッダー内のボタンやフォーム操作ではパネル移動を開始しない。ドック時は発表者ビューの「次のスライド＋ショートカット」に相当する左下領域を使用する。
- 編集対象には発表者ビュー用のcloneを使わず、保存対象の `.deck` 内にある実スライドを縮小配置する。保存時は編集ワークスペース用の `left`、`top`、`transform` をHTMLから除去する。
- スライド本体は1280x720固定を維持する。
- 追加する `.slide` は既存スライドと同じ構造に寄せ、`.page-number` を再採番する。
- `.page-number` は既存デッキの表記を維持する。`1 / 28` 形式なら、追加・複製後も `1 / 30` のように総ページ数まで再計算し、単なる `1` へ変換しない。
- 追加する要素は `.zone` とし、`data-zone` を設定する。吹き出しは `data-zone="callout"` と `data-editor-element="speech-bubble"` を持たせる。
- 既存の `data-spoken-note` を保持し、Spoken Note 欄で編集できるようにする。
- 既存の `data-delivery-mode`、`data-estimated-seconds`、`data-content-model-type`、`data-evidence-artifact-ids`、`data-source-unit-ids`、`data-flow-phase`、`data-phase-question`、`data-speaker-purpose`、deck rootの `data-design-system-id` / `data-design-system-version` を保持する。ページ複製時に同じ時間・証拠・source unit・話者目的をそのまま確定扱いにせず、ユーザーが内容を更新するまでdraft表示またはレビューfindingとして残す。
- エディタの色変更でregistryのdesign-system specを暗黙に上書きしない。デザインシステム自体の追加・変更・削除は `07-lt-design-system-manager` へ戻し、個別ページの局所調整と区別する。
- 空白スライドや複製スライドを追加した後は、タイトル、具体的な投影アンカー、説明時間、spoken noteを埋めないまま完成品として保存・配布しない。
- 空白・複製スライドには `data-editor-draft` を付け、時間・証拠・source unit・問い・話者目的・spoken noteを元ページから確定値として引き継がない。
- 保存前後で対象HTMLの更新時刻が変わること、`Export PDF` 後に同名PDFの更新時刻が変わること、通常表示の初期スライド、次へ/前へ、`P` page overview、`A` reveal、`S` presenterを確認する。追加した吹き出しは尻尾まで表示され、頂点ハンドルのドラッグ後に付け根と二層の疑似要素が追従し、保存・再読込後も同じ形を保ち、指定したstepでだけ現れることを確認する。通常設定とreduced-motion設定の両方で、最終step指定の要素が初期表示されないことも確認する。

## Output

- 編集機能を注入したHTML。既定は `output/index.html`
- エディタから出力したPDF。既定は `output/index.pdf`
- 公開時は `output/story.md`、`output/index_html.zip`。シリーズは対象パートの `output_dir` に同名で置く。
- 注入時に既存HTMLを上書きした場合のバックアップは作業用として保管し、配布対象から外す。

最終回答では、対象HTML、注入結果、確認した編集機能、Save HTML の上書き結果、PDF出力結果、公開時の `story.md` とZIPの同期結果、未確認の項目を簡潔に示す。

## ノートを元データへ反映する

v3は `形式: cue | script | hybrid` と要点・任意の台詞を編集できる。旧v2は従来の4行を扱う。HTML保存だけではStory/Blueprintは更新されない。保存後に `scripts/export_note_revisions.py --story <01-story.yaml> --blueprint <02-blueprint.yaml> --html <saved.html> --out <new-candidate-directory>` を実行する。初回編集時のノートとStoryが違う場合やページ構成が変わった場合は競合として止まる。

候補のノートと実画面を比較し、必要なら対応beat、talking_points、指す対象、接続も修正する。候補を一時コピーで全該当validatorに通した後、同じ作業でStoryとBlueprintの両方へ採用する。HTMLを再構築して編集前ノートの記録をリセットし、「話の流れと配布物の同期」を経て05でレビューする。候補出力や画面上の「形式確認」は意味の確認完了を示さない。元ファイルを直接上書きする取り込みや競合の無視はしない。
