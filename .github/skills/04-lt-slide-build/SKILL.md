---
name: 04-lt-slide-build
description: .lt-slide-work の成果物をもとに、最終的なライトニングトーク用スライドデッキのビルド全体を統括する。ページ構築、アニメーション、実行時コントロール、発表者ビュー、PDFとストーリーの出力、パッケージング、ビジュアル検証を、内蔵の04a / 04b / 04c工程で順に実行する。
---

# 04 LT Slide Build

Story、Mermaid、Blueprint、画像マニフェストから、配布可能な `output/index.html`、`output/index.pdf`、`output/story.md`、`output/index_html.zip` を完成させる統合スキル。シリーズマニフェストの場合は、各パートを独立した配布物として完成させる。

このスキルは細部を一手に実装しない。成果の安定性を上げるため、必ず次の内部工程へ段階的に分けて作業する。内部工程は利用者が直接呼び出すスキルではない。

1. `references/04a-pages.md` - 静的スライドページ作成
2. `references/04b-animation.md` - アニメーション付与とstep整理
3. `references/04c-runtime.md` - ランタイム、発表者ビュー、PDF、`story.md`、ZIP、検証

## 発表者の言葉

制作対象の `config/presentation-language.md` があれば最初に読み、過去の観測傾向より現在の希望を優先する。新しく書く見出し・説明・ノートには「正本」「地図」「道具」のような抽象的な比喩を足さず、指すファイル・機能・操作を具体的に書く。引用・正式名称・コードの意味は変えない。

## Workspace Contract

```text
<project-root>/
├─ config/
│  ├─ presenter.json
│  └─ slide-style-profile.md
├─ .lt-slide-work/
│  ├─ 01-story.yaml
│  ├─ 01-story.mmd
│  ├─ 02-blueprint.yaml
│  ├─ visuals-manifest.yaml
│  └─ visuals/
└─ output/
   ├─ index.html
   ├─ index.pdf
   ├─ story.md
   ├─ index_html.zip
   └─ assets/
```

発表者情報は `config/presenter.json` を唯一の参照元として参照する。`presenter.include: true` の場合、自己紹介スライドはこのJSONの表示名、任意の `name_note`、自己紹介文、全リンク、QRラベル、`use: true` の画像だけを可視内容として反映する。登壇テーマから推測した補足・結論・実績・意気込みを追加しない。削除対象フォルダへ移動または複製しない。ビルド中の一時ファイルは `.lt-slide-work/` に置き、`output/` には利用者へ渡す完成品だけを残す。

## Series Mode

ルートの `01-story.yaml` が `kind: lt-slide-series` なら、`../01-lt-slide-story/references/series-schema.md` を読み、各 `parts` を `order` 順に完全にビルドする。各パートは一つの独立したデッキであり、全パートを連結した巨大な `output/index.html` を作らない。

```text
output/
├─ part-01-start-safe/
│  ├─ index.html
│  ├─ index.pdf
│  ├─ story.md
│  ├─ index_html.zip
│  └─ assets/
├─ part-02-knowledge-map/
│  └─ ...
└─ part-03-operate-improve/
   └─ ...
```

- 各パートの `story_file`、その隣の `01-story.mmd`、`blueprint_file`、`visuals_manifest_file`、`output_dir` を使う。`story.md` は各 `output_dir` に置く。
- `04a`、`04b`、`04c` をパートごとに順番に完了させる。あるパートのHTML、PDF、`story.md`、ZIP、assetsを他パートと共有しない。
- 検証、目視確認、発表者ビュー確認、PDF検証、ZIP化は各 `output_dir` ごとに完了させる。
- 最終報告では全パートのタイトル、物理枚数、HTML、PDF、`story.md`、ZIPへのリンク、検証結果を列挙する。

## Required Reads

- `references/design-system.md`
- `references/build-contract.md`
- `references/04a-pages.md`
- `references/04b-animation.md`
- `references/04c-runtime.md`
- `../01-lt-slide-story/references/presentation-quality.md`
- `../01-lt-slide-story/references/semantic-clarity.md`
- Storyの `knowledge_contract_version` が1以上なら `../01-lt-slide-story/references/knowledge-structure.md`
- Storyの `delivery_profile` が `dual-use` なら `../01-lt-slide-story/references/dual-use-publication.md`
- 20分以上では `../01-lt-slide-story/references/explanation-depth.md`
- 20分以上では `../01-lt-slide-story/references/talkability.md`
- 必要に応じて `assets/deck-shell.html`
- Storyの `style_profile.status` が `applied` の場合は `config/slide-style-profile.md` の Application Limits を確認する。

## Workflow

1. ルートの `01-story.yaml` が単発かシリーズかを確認する。単発は `.lt-slide-work/02-blueprint.yaml` と `.lt-slide-work/visuals-manifest.yaml`、シリーズは各パートの指定ファイルを検証する。`presenter.include: true` のパートでは `data_file` の `presenter.json` を読み、表示名、bio、全links、avatar/qrの `use`・`path`、QRラベルを先に検証する。Storyに `design_system` があればregistryから同じID/versionを解決し、見つからなければ内蔵テーマへfallbackせず中止する。必須画像が未解決なら先に解消する。各パートについて、`../01-lt-slide-story/scripts/validate_knowledge_contract.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_semantic_clarity.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_duration_floor.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_explanation_depth.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_talkability.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_roadmap.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../02-lt-slide-blueprint/scripts/validate_visual_plan.py --story <part-01-story.yaml> --blueprint <blueprint_file>` を実行し、知識、理解確認、可視出典、主語・行為者・変更対象、本編／補足、説明時間、台本、道筋、必須ビジュアル計画のいずれかを満たさなければビルドを中止する。
1a. `project.authoring_mode: section-faithful` では、ビルド前に `../01-lt-slide-story/scripts/validate_section_fidelity.py --manifest <source-sections.yaml> --story <part-01-story.yaml> --blueprint <blueprint_file>` を実行する。節の統合、talk trackの改変、rendererが描画しないキーへの `visible_text` 退避があれば中止する。
1b. 単発・各パートとも `story_map.data_file` が指す `01-story.mmd` を開き、全体のテーマ（`story.core_claim`）を支える各セクションと、そのテーマを具体化するページを確認する。末端のノードを既存の `slide.id` で本編の各ページと照合し、物理ページ番号と宣言順が投影順に合い、セクションごとにページが連続することを確かめる。全体とセクションのノードは投影枚数に含めない。`python .github/skills/01-lt-slide-story/scripts/story_map.py check --story <01-story.yaml> --blueprint <02-blueprint.yaml> --require-contract` で設計図への継承を確認する。未移行の旧資料を公開する場合は、既存の投影順と手編集したラベルの意図を保って01で3階層に移行し、02で設計図に反映する。
1c. 開発シナリオでは、`narrative_brief.data_file` が指すブリーフの `intent.development_scenario` と `intent.beats` の内容が投影順でも追えるか確認する。前の章で分かった条件を次の章の判断材料として読めるように表示し、冒頭で困っていた人が何をできるようになるかを本編で確かめる。章を切り替えるために前のページへ戻る操作や、補足を開く操作を必須にしない。
2. `references/04a-pages.md` の指示に従い、設計図から静的な `.slide` 群を作る。選択したdesign-system tokenをCSS custom propertiesへ解決し、HTMLへ `data-design-system-id` と `data-design-system-version` を置く。`full-equivalence` では各slideへ `data-source-unit-ids`、`section-faithful` では各節スライドへ `data-source-section-ids` を置く。ここではページ送り、発表者ビュー、複雑なアニメーション制御を作り込まない。
3. `references/04b-animation.md` の指示に従い、静的スライドへ `data-anim`、`data-motion-reason`、step、意味上の順序、reduced motion、印刷時全表示の契約を付与する。スライドIDではなくBlueprintのselectionとtarget別指定を使い、同一stepでも線・カード・結果の役割に応じてpresetを分ける。`scripts/validate_animation_choreography.py --blueprint <02-blueprint.yaml> --html <index.html>` と `scripts/validate_animation_structure.py --html <index.html>` を実行し、Blueprintのpreset保持、targetとの互換性、選択理由、同じ意味グループへの完全割当、意味順とDOM順、タイトルの初期表示、プロフィールを除くページでの結論の最終表示を確認する。
4. `references/04c-runtime.md` の指示に従い、固定ランタイムを適用してショートカット、一覧表示、ショートカット一覧付き発表者ビュー、同期、PDF CSS、監査を実装する。配布物の作成は最終HTMLの確定後に行う。
5. `scripts/validate_deck.py <part-output>/index.html`、`../01-lt-slide-story/scripts/validate_knowledge_contract.py --story <part-01-story.yaml> --blueprint <blueprint_file> --html <part-output>/index.html`、`../01-lt-slide-story/scripts/validate_semantic_clarity.py --story <part-01-story.yaml> --blueprint <blueprint_file> --html <part-output>/index.html`、`../01-lt-slide-story/scripts/validate_spoken_notes.py --story <part-01-story.yaml> --html <part-output>/index.html`、`../01-lt-slide-story/scripts/validate_duration_floor.py --story <part-01-story.yaml> --html <part-output>/index.html`、`../01-lt-slide-story/scripts/validate_explanation_depth.py --story <part-01-story.yaml> --blueprint <blueprint_file> --html <part-output>/index.html`、`../01-lt-slide-story/scripts/validate_talkability.py --story <part-01-story.yaml> --blueprint <blueprint_file> --html <part-output>/index.html`、`../01-lt-slide-story/scripts/validate_roadmap.py --story <part-01-story.yaml> --blueprint <blueprint_file> --html <part-output>/index.html` を各デッキに実行する。design-system選択時は `../07-lt-design-system-manager/scripts/manage_design_system.py validate-binding --root config/design-systems --story <part-01-story.yaml> --blueprint <blueprint_file> --html <part-output>/index.html` も実行する。自己紹介を含むデッキでは、さらに `python scripts/validate_presenter_binding.py --presenter config/presenter.json <part-output>/index.html` を実行する。単発の `<part-output>` は `output` とする。
5a. `section-faithful` では、最終HTMLに対して `../01-lt-slide-story/scripts/validate_section_fidelity.py --manifest <source-sections.yaml> --story <part-01-story.yaml> --blueprint <blueprint_file> --html <part-output>/index.html` を実行する。data属性だけでなく、全beatの `visible_text` が実DOMの可視文字に存在しなければビルド失敗とする。
6. ブラウザで全ページを1280x720表示し、初期状態、すべての途中step、全step表示状態を確認する。`scripts/validate_animation_runtime.js <part-output>/index.html` を実行し、後続要素の先出し、タイトルの遅延、プロフィールを除くページでの結論の早出しがないことを確認する。通常表示ではスライド外側に上下左右の表示余白があることも確認する。
7. `S` で発表者ビューを開き、現在・次スライド、ノート、タイマー、ショートカット一覧、双方向同期を確認する。各stepで投影側と現在プレビューの一致を確認する。`話す内容` を途中までスクロールし、タイマー更新と同一ページのstep変更で先頭へ戻らないことも確認する。`scripts/validate_presenter_runtime.js` を1280x720と1280x860で実行する。
8. 印刷プレビューでCSS用紙サイズ、余白0、全step表示を確認し、各 `<part-output>/index.pdf` を生成する。
9. `scripts/validate_pdf.py <part-output>/index.pdf <part-output>/index.html` を各デッキに実行し、ページ数と16:9寸法を検証する。
10. PDFをPNGへレンダリングし、全ページの見切れ、余白、背景、画像切れを確認する。
11. `references/04c-runtime.md` の「ストーリーの公開とZIP作成」に従い、`story_map.py export` で `<part-output>/story.md` を必ず新規生成する。全体のテーマ、セクション別のテーマとページ範囲、ページ・開始・終了・セクション・話す内容の5列の進行表、3階層のMermaid図（`flowchart LR`）、末尾の補足・参照ページ一覧を検証する。HTML配布用ZIPの直下にも同じMarkdownを入れる。
12. 必要に応じて `05-lt-slide-review` を使い、Playwrightで視覚レビューする。修正した場合は対象のHTMLとPDF、`story.md`、ZIPを再出力して再検証する。

## Integration Rules

- 既存デッキの修正では `../01-lt-slide-story/references/presentation-quality.md` の「修正後の接続・まとめの再確認」を適用する。旧予告・意味対応・章表示・全体の説明順・時間を更新してから、変更に応じてHTML/PDF/ZIPを同期する。新しい意味をHTMLだけへ実装しない。
- 公開用の `story.md` も最終HTMLに合わせて更新し、同じものをZIPに入れる。

- HTML/CSS/Vanilla JavaScriptのみ。
- 外部CDN、外部フォント、外部アイコンライブラリは禁止。
- `output/index.html` は `assets/deck-shell.html` を起点にする。ランタイムの主要機能を毎回書き直さない。
- スライド本文の生成、アニメーション付与、ランタイム適用を同時に進めない。段階ごとに出力を見てから次へ進む。
- スタイルプロファイルを直接解釈して、02-blueprintにない感情表現、記号、顔文字、装飾、短文スライドを追加してはならない。表現上の判断は設計図を正とし、プロファイルは上限の確認だけに使う。
- `.slide` は1280x720固定。画面にはdeck全体を `scale()` して収める。
- スライド識別子は `.slide[data-slide-id]` にだけ保持し、`s01` / `sXX` を投影面へ描画しない。フッターは左の章・セクション名と右のページ番号だけを基本とし、中央へシステムタイトル、原稿名、source noteを常設しない。出典追跡は `data-source-note` / `data-source-unit-ids` に保持する。
- `roadmap-flow` はトップレベル `roadmap.items` をそのまま描画し、各ノードに具体ラベル、要約、ページ範囲、`data-roadmap-slide-ids` を持たせる。phase名だけのノードを生成しない。
- ブラウザ投影時はdeckをビューポート端へ貼り付けない。`fit()` は上下左右に最低32px、推奨48pxの表示余白を差し引いてscaleを計算する。
- ブランドバッジは `.zone.brand-badge` として絶対配置し、スライド内で上下左右16px以上の専用safe areaを確保する。ブランド要素を余白検査から全面除外しない。
- card、flow node、code frame、根拠ラベル、結論帯などの本文surfaceは、親子包含を除き兄弟surface同士を交差させない。枠線が別surfaceのテキストを横切る場合は不合格とする。
- 印刷用紙は `@page { size: 13.333333in 7.5in; margin: 0; }` に固定する。
- liveのまとめとサンクスを連続配置し、live末尾を `data-role="recap"`、`data-role="thanks"` にする。dual-useではその後に `data-delivery-scope="appendix"` / `"reference"` を置いてよい。appendix/referenceの後にliveへ戻らない。
- 各 `.slide` に設計図の `spoken_note` を `data-spoken-note` として埋め込む。HTML属性として正しくエスケープし、投影面には表示しない。talkability v2では四行を発表者ビューで「橋渡し・話す内容・指差し・次の一言」の区画に分けて表示する。
- `presenter.include: true` の自己紹介スライドでは、`config/presenter.json` を実際に読み込む。`display_name`、指定時の `name_note`、`bio`、すべての `links[].platform` と `links[].account`、`qr.use: true` の `qr.label` だけを可視本文として表示する。構造ラベルの「自己紹介」「PROFILE」、章フッター、ページ番号を除き、JSONにない補足・結論・実績・意気込みを追加してはならない。プロフィールページには `conclusion-zone` / `conclusion-bar` を生成しない。
- `avatar.use` または `qr.use` が true の場合は、対応する `path` のファイルを対象デッキの `assets/` にコピーし、HTMLから相対参照する。`use: false` の要素は表示・コピーしない。`visuals-manifest.yaml` は作業用の出力記録に限り、JSONと異なるassetを参照元として採用してはならない。
- 各 `.slide` に `reader_context` と `narrative_continuity.bridge` を `data-reader-context`、`data-story-bridge` として埋め込む。発表者ビューではノートとともに表示し、話者が後からページ間の接続を再現できるようにする。
- talkability v2では各 `.slide` に `flow_phase`、対応phaseの聴衆の問い、`speaker_cue.purpose` を `data-flow-phase`、`data-phase-question`、`data-speaker-purpose` として埋め込む。Storyにない文言へ要約・改変しない。
- 20分以上では、Story/Blueprintの `delivery` を `data-delivery-mode`、`data-estimated-seconds` として各 `.slide` へ埋め込む。`visible_anchors` は投影面の可視テキストとしてすべて残す。
- Story/Blueprintの `delivery_scope`、`knowledge_unit_ids`、`comprehension_check_ids`、`citation_ids` を `data-delivery-scope`、`data-knowledge-unit-ids`、`data-comprehension-check-ids`、`data-citation-ids` として保持する。dual-useでは出典ラベルも投影面とPDFへ可視表示し、referenceスライドに資料名、発行元、URL、確認日を描画する。
- 初見者向けに必要な平易な定義・具体例は、タイトルだけに頼らず本文または `content_model` で可視にする。章の切替、新用語、抽象度の切替では、設計図が指定した文脈ラベルを表示する。
- Storyの `semantic_clarity.claims[].surface_text` は可視文の確定データである。HTML化の際に短縮・言い換え・カード分割を行わず、主語、実際の行為者、変更・確認・判断対象、述語を同じ可視文として残す。改行やインライン装飾でDOMが分かれても、連結した表示文字列は参照元と一致させる。
- `content_model` を持つスライドは、型に対応する専用HTMLコンポーネントとして描画する。`table` は列と行、`flow` はvariantに応じたノード・矢印・判断ゲート、`implementation-playbook` は成果物・担当・完了条件、`code` / `config` は読める最小断片、`hierarchy`、`timeline`、`chart`、`case-study` は設計図の固有データを表示する。
- `content_model` を持つ `.slide` には `data-content-model-type` と `data-evidence-artifact-ids` を埋め込む。HTMLの表示文字はBlueprintの列、行、ノード、項目、コードを忠実に含み、型だけを見て汎用部品へ差し替えない。
- 同じ `content_model.data` を再利用するページは、Blueprintの `focus` と `highlight` を可視の注釈または強調として実装する。focusがない再利用はBlueprintへ戻す。
- 20分以上の説明ページでは、巨大タイトルを既定にしない。44〜56pxのタイトル、24〜30pxの本文、18〜22pxの表・コード・注釈を使い、具体物がsafe areaの60〜85%を有効に使えるようにする。
- `content_model` が空、またはvisualが不要なスライドでは、visual zone・空のcard・枠線だけのコンテナを生成しない。本文／結論をレイアウトに合わせて広げるか、非空の具体的コンテンツを設計図へ戻して追加する。白い空枠は余白ではなく不具合として扱う。
- `KEY VIEW`、`PLAYBOOK`、汎用3カードなどのプレースホルダーだけで、具体的な `content_model` を置き換えてはならない。同じ汎用カード表示を3枚以上連続させない。
- 過去のビルドのページ数を固定値として扱わない。設計図の変更でページを追加・削除した場合は、HTMLの物理スライド数、ページ番号、発表者ビューの総数、PDFページ数、ZIP内のHTMLをすべて現在の構成へ更新する。
- live本編枚数は `target_slide_count` と一致させる。時間別の枚数範囲は警告目安とし、`time_budget`、説明密度、問いへの答え、代表例、必要な実演、完了条件が妥当なら目安未満を許容する。appendix/referenceをlive枚数や登壇時間へ加算しない。
- シリーズでは、各パートのページ数を独立して更新する。シリーズ全体の合計を一つのデッキのページ番号や発表者ビュー総数に使わない。

## Quality Gate

次を満たすまで完了にしない。

- `need: required` の各 `visual_plan` が、対応する `.slide` の `data-visual-plan-id` と、画像・SVG・HTML表・HTMLコードの実装へ解決されている。説明を持たない汎用カードだけでは合格にしない。

- 単発は `output/index.html`、`output/index.pdf`、`output/story.md`、`output/index_html.zip`、シリーズは各 `output/<part-id>/` に同名の4ファイルが存在する
- 各デッキでZIP作成後に `python .github/skills/01-lt-slide-story/scripts/story_map.py check --story <01-story.yaml> --blueprint <02-blueprint.yaml> --html <index.html> --published <story.md> --zip <index_html.zip> --require-contract` が成功し、ZIP直下の `story.md` が単体の納品ファイルと一致する
- 各デッキで `validate_deck.py` が成功する
- 長い発表では各デッキで `validate_roadmap.py --story ... --blueprint ... --html ...` が成功する
- 各デッキで `validate_animation_choreography.py`、`validate_animation_structure.py`、`validate_animation_runtime.js` が成功し、初期状態から最終stepまで意味順と完全割当を確認する
- 各デッキで `validate_spoken_notes.py --story <part-01-story.yaml> --html <part-output>/index.html` が成功し、構造化されたページ固有ノートとHTMLへの正確な反映を確認する
- 自己紹介を含む各デッキで `validate_presenter_binding.py` が成功し、JSONの表示名・bio・全リンク・QRラベルと、`use: true` のassetハッシュが一致し、JSONにない可視メッセージ用の領域が存在しない
- 各デッキで `validate_duration_floor.py --story <part-01-story.yaml> --html <part-output>/index.html` が成功する
- 20分以上の各デッキで `validate_explanation_depth.py --story <part-01-story.yaml> --blueprint <blueprint_file> --html <part-output>/index.html` が成功する
- 20分以上の各デッキで `validate_talkability.py --story <part-01-story.yaml> --blueprint <blueprint_file> --html <part-output>/index.html` が成功する
- `knowledge_contract_version: 1` の各デッキで `validate_knowledge_contract.py --story ... --blueprint ... --html ...` が成功し、意味ID、本編／補足、理解確認、可視出典が一致する
- `semantic_clarity_version: 1` の各デッキで `validate_semantic_clarity.py --story ... --blueprint ... --html ...` が成功し、title、message、動作を述べる本文の主語・行為者・変更対象・述語が可視のまま一致する
- `authoring_mode: section-faithful` の各デッキで `validate_section_fidelity.py --manifest ... --story ... --blueprint ... --html ...` が成功し、一節一枚以上の対応、Spoken Note先行のtalk track、実DOMの `visible_text` を確認する
- 各デッキで `validate_pdf.py` が成功する
- 全スライドの初期状態、すべての途中step、全step表示状態を目視確認済み
- 発表者ビューの現在プレビューが投影側DOM状態と一致する
- 発表者ビューでphaseの問い、ページの目的、`reader_context`、前ページからのbridge、実際に話す内容、指差し、次の一言を区別して確認でき、投影面を見ずに話の接続を再構成できる。
- 発表者ビューで `話す内容` が補助キューより広い主領域を持ち、phaseの問いが独立した可読領域にある。タイマー更新で主台本のスクロール位置がリセットされない。
- 初見者が必要とする定義・具体例が、画面の本文または具体的な `content_model` として存在する。
- 発表者ビューにショートカット一覧が表示される
- PDFレンダリング結果に見切れ、余白欠落、背景欠落、画像切れがない
- How/Demoの各スライドで、設計図の `content_model` に対応する具体的な表・フロー・チェックリスト・設定またはコード断片が可読に描画されている
- 全スライドで、枠線・背景・影だけを持ち、可視テキスト、画像、SVG、table、pre/code、具体的なCSS図解のいずれも持たないvisual zoneまたはcardがない
- 全スライドでブランドバッジが16pxの専用safe areaへ収まり、本文surface同士の矩形交差とsurface内部overflowがない

## Output

- 単発: `output/index.html`、`output/index.pdf`、`output/story.md`、`output/index_html.zip`、`output/assets/*`
- シリーズ: `output/<part-id>/index.html`、`output/<part-id>/index.pdf`、`output/<part-id>/story.md`、`output/<part-id>/index_html.zip`、`output/<part-id>/assets/*`

最終回答ではファイルへのリンク、物理枚数、検証結果だけを簡潔に示す。

## 短いノートの実装

v3の `spoken_note` は要点を主表示し、hybridの話す内容は開閉できる発話例として表示する。空のbridge/transitionのために固定文を生成しない。deck-shell.htmlは旧4行ノートにも対応する。新規生成で編集開始時の `data-original-spoken-note` や `data-note-review` を持ち越さない。意味修正はStory/Blueprintへ戻し、更新後のデータをHTMLへ反映する。
