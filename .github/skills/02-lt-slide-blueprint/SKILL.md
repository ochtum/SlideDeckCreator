---
name: 02-lt-slide-blueprint
description: .lt-slide-work/01-story.yaml を .lt-slide-work/02-blueprint.yaml に変換し、洗練された 1280x720 の HTML スライド用に整える。話者ノートは保持すること。レイアウト、タイポグラフィ、図解、アニメーション手順、空間ゾーン、発表者ノート、テキスト量の設計を行う際に使用する。また、テキスト・図・バッジ・結論が重ならないようにすること。
---

# 02 LT Slide Blueprint

`.lt-slide-work/01-story.yaml` を、実装可能なスライド設計図 `.lt-slide-work/02-blueprint.yaml` に変換する。シリーズマニフェストの場合は、各パートのストーリーを個別の設計図へ変換する。HTMLや画像は作らない。図版と文字の領域を先に分け、重なりを設計段階で禁止する。

## 発表者の言葉

制作対象の `config/presentation-language.md` があれば最初に読み、過去の観測傾向より現在の希望を優先する。新しく書く見出し・説明・ノートには「正本」「地図」「道具」のような抽象的な比喩を足さず、指すファイル・機能・操作を具体的に書く。引用・正式名称・コードの意味は変えない。

## Workspace Contract

入力と出力はプロジェクトルート直下の `.lt-slide-work/` に固定する。

```text
.lt-slide-work/
├─ 01-story.yaml
├─ 01-story.mmd
└─ 02-blueprint.yaml

config/
├─ presenter.json
└─ slide-style-profile.md
```

設計図や検証用ファイルをプロジェクトルート、`output/`、スキル本体のフォルダへ出力しない。発表者情報は `config/presenter.json` から読み、`.lt-slide-work/` へコピーしない。

## Series Mode

ルートの `01-story.yaml` が `kind: lt-slide-series` なら、`../01-lt-slide-story/references/series-schema.md` を読み、`parts` を `order` 順に処理する。各パートの `story_file` と同じディレクトリの `01-story.mmd` を読み、対応する `blueprint_file` を作る。単発用のルート `02-blueprint.yaml` を流用したり、複数パートを一つの設計図へ連結したりしない。

- 各設計図は、そのパートの `duration_minutes`、`target_slide_count`、`learning_goal` だけを対象にする。
- 各パートに表紙、今日のゴール、具体的なHowまたはDemo、Takeaway、recap、thanksを残す。
- パート境界をまたぐ前提は、次パートの序盤で1枚以内に再導入する。前パートのスライド番号を参照して理解を要求しない。
- 検証は各 `blueprint_file` に対して実行する。各パートの枚数は時間配分と説明内容から判断し、枚数の目安だけでは不合格にしない。

## Required Reads

- `references/blueprint-schema.md`
- `references/layout-rules.md`
- `references/motion-choreography.md`
- `../01-lt-slide-story/references/presentation-quality.md`
- `../01-lt-slide-story/references/semantic-clarity.md`
- Storyの `project.authoring_mode` が `section-faithful` なら `../01-lt-slide-story/references/section-faithful.md`
- Storyの `knowledge_contract_version` が1以上なら `../01-lt-slide-story/references/knowledge-structure.md`
- Storyの `delivery_profile` が `dual-use` なら `../01-lt-slide-story/references/dual-use-publication.md`
- 20分以上では `../01-lt-slide-story/references/explanation-depth.md`
- 20分以上では `../01-lt-slide-story/references/talkability.md`
- 図版を選ぶときは `references/figure-patterns.md`
- `config/slide-style-profile.md` があり、Storyの `style_profile.status` が `applied` の場合は、その見出し、感情の転換、視覚構成、Application Limits を読む。

## Workflow

提案・実装例・構成図の表現は `../01-lt-slide-story/references/presentation-quality.md` の「具体物・図・注釈の選び方」に従う。提案の効果説明を細かい構成図へ置換せず、実画面・依頼文・責任を分けた構成図から、ページの問いに合う具体物を選ぶ。図の矢印には呼び出し・応答・画面更新など方向ごとの意味を持たせる。

進行表示を依頼された場合は、承認された章構成を使い、現在位置を区別する。章数・文言・フッター位置を固定のテンプレートにしない。コミュニティ紹介などの追加ページは指定位置へ置き、既存の自己紹介設定を保ち、紹介時間・ページ番号・後続の接続を調整する。

0. 新規Storyの `narrative_brief` を `../01-lt-slide-story/references/narrative-brief.md` に従って検証し、未確認なら01へ戻して回答を待つ。`story.core_claim` を読み、導入で扱う課題、具体例で強調する点、まとめの結論を決める。局所修正の旧Storyは新契約へ強制移行しない。確認済みの参照とハッシュをBlueprintへ引き継ぎ、出力後に `../01-lt-slide-story/scripts/validate_narrative_brief.py --story <story.yaml> --blueprint <blueprint.yaml>` を実行する。新規制作・全面改稿では `--require-contract --require-core-claim` を付ける。
0a. 一つのシステムの開発を追う場合は、ブリーフの `intent.development_scenario` と `intent.beats` を [開発シナリオの手順](../01-lt-slide-story/references/development-scenario.md) に照らし、上記の新規・全面改稿の検証に `--require-development-scenario` を加える。冒頭では利用者の困りごとと作るものを見せ、構成図は選定条件が分かる場面に置く。各章では前段の成果物のどの条件を使うか、AIの案を誰がどう判断するかを具体的な表示項目で示す。題材や前提が変わっていたら割り付け前に01で直す。
1. `.lt-slide-work/01-story.yaml` が単発ストーリーかシリーズマニフェストかを確認する。シリーズなら `Series Mode` に従って各パートを処理する。各スライドの `speaker_cue`、`spoken_note`、`reader_context`、`connection_from_previous`、`delivery`、`delivery_scope`、`knowledge_unit_ids`、`comprehension_check_ids`、`citation_ids` を同じIDの設計図へそのまま引き継ぐ。`section-faithful` では `source_section_ids` と `talk_track` も変更せず引き継ぐ。`semantic_clarity.surface_text` と `talk_track.beats[].visible_text` は可視文の確定データとして、title、message、text、visual.annotations、実際に描画する `content_model.data` / `focus` / `highlight` のいずれかへ文字列を省略せず残す。検証専用の任意キーへ置くだけでは可視実装とみなさない。phaseに属するliveページには `question_spine` の問い・答え・接続を `phase_context` として引き継ぐ。Storyの `roadmap` はトップレベルと道筋スライドの `content_model.data.steps` へ変更せず引き継ぐ。`source_asset_inventory` があれば、対象パートに割り当てられた提供画像・表・コードを先に確認する。Storyの `style_profile.status` が `applied` の場合だけプロファイルを読み、`applied_rule_ids` に対応する表現を設計する。入力に根拠のない感情、失敗、記号、短文スライドを追加してはならない。
1a. Storyに `design_system` があればregistryから同じID/versionのspecを読み、`design_system` を設計図へ変更せず引き継ぐ。theme、component、motionはspec tokenから解決し、別の色へ即興で置換しない。選択済みIDが見つからなければfallbackせず停止する。`full-equivalence` では各スライドの `source_unit_ids` も変更せず引き継ぐ。
1b. 単発または各パートの `story_map.data_file` から `01-story.mmd` を開く。Mermaidの `flowchart LR` を左から「全体のテーマ → セクション → ページ」と読み、`overall` の一文が `story.core_claim` と一致することを確認する。各ページの説明が所属セクションのテーマを、各セクションが発表全体の主張をどう支えるかを確かめて、見出し、図の読解順、最初に見せる情報を決める。投影順はページの宣言順と物理ページ番号で読み取る。表紙・自己紹介・謝辞を含む `live` の各ページを末端のノードと `slide.id` で照合する。全体とセクションのノードを投影枚数に加えない。補足・参照ページは図から外す。問いや補足は `question_spine` と話者ノートで扱う。図を一律に投影用のページへ追加しない。
   本題の見出しと要点を投影順に読み、章の切替や長い例の後で、例から分かったことが次の判断にどう使われるかを画面で追えるようにする。手順の説明だけが続くときは、前の例の結果を次の比較表の条件に使うなど、話のつながりを見せる。
1c. 新規・移行済みのStoryでは `story_map` の2項目（`data_file` と `content_sha256`）を `02-blueprint.yaml` のトップレベルに変更せず継承する。出力後に `python .github/skills/01-lt-slide-story/scripts/story_map.py check --story <01-story.yaml> --blueprint <02-blueprint.yaml> --require-contract` を対象ごとに実行する。図を手で直した形跡や対応のずれがあれば、手で付けたセクション名を保ち、01で話す内容・順番・ページ対応を整え、設計図も更新する。旧資料の扱いは `references/blueprint-schema.md` に従う。
2. 各スライドに1つの `layout` と、実際に描画する1つの `visual_anchor` を割り当てる。`figure-patterns.md` に従い、知識型と読解タスクから表現を選び、`representation_reason` と `accuracy_constraints` を残す。表・フロー・設定・コード・プレイブックを表示する場合だけ、後工程がそのまま描画できる非空の `content_model` を置く。`content_model` には表の列と行、フローのvariant・ノード・矢印、設定・コマンド・チェックリストの実データを置く。`section-faithful` ではレイアウトを先に決めて記事内容を収めるのではなく、`talk_track` の `visible_text` と同じ節のartifactをすべて配置できる表現を選ぶ。
2a. `role: profile` は `profile-three-zone` とし、`presenter.json` の表示名、任意の `name_note`、bio、links、有効画像、QRラベル以外の可視本文を設計しない。`name_note` はユーザーが設定した場合だけ、表示名に関連づく短い注釈として `visual.annotations` とアニメーション対象へ置ける。`conclusion_zone` を作らず、`text.conclusion`、`bullets`、`details`、`anchor_labels` は空にする。テーマへの接続は変更せず引き継いだ `spoken_note` に残す。
2b. `presentation-quality.md` の全体像・関係・境界を図へ反映する。主題と参照先は囲み・見出し・ラベル等で区別し、矢印に参照／入力／判断等の意味を持たせる。既存のflowやhierarchyで表し、対象名だけのカード列にしない。実装例は全体図のどの部分かを示す。Storyの意図を変える図や順序変更が必要なら01へ戻す。
2c. 同参照の「ページの目的・所属工程・追加する説明」「名前より役割と動作を伝える」に従い、制作物や工程の切替と、全体図上の現在位置を画面で識別できるようにする。スキル名や番号だけに説明を任せず、日本語の役割と必要な正式名の優先順位を設計する。図で順序・分岐・AIの作業を伝える場合も、単なる一覧表へ戻さない。
3. 1280x720座標で `title_zone`, `text_zone`, `visual_zone`, `conclusion_zone`, `footer_zone` を定義する。
3a. dual-useではStoryの `information_layers` を `glance`、`explanation`、`reader_support` として実装する。短い条件と可視出典だけを `reader_support` / `citation_zone` に置き、詳細はappendix/referenceへ分割する。essentialな知識をspoken-noteだけへ退避しない。
4. テキスト量、文字サイズ、行数を確定する。収めるために `semantic_clarity.claims[].surface_text` の主語、行為者、変更対象、述語を削らない。長い場合はレイアウト、改行、本文の優先順位を調整し、意味を省略した短文化はStoryへ戻して契約ごと直す。
5. 図版をコンポーネント、インラインSVG、提供画像、生成画像、なしから選ぶ。意味が一致する提供画像は `provided-image` として優先し、`visual_assets` に必ず列挙する。表・コード・設定例は、読める最小データを `content_model` としてHTMLへ再構成する。正確さが必要なフロー・表・コードを、生成画像や汎用カードに置き換えない。
6. `references/motion-choreography.md` に従い、各ページへ `animation.intent`、`animation.family`、`animation.selection`、`animation.sequence` を置く。presetをスライド番号やページ位置へ固定せず、`role -> content_model.type -> targetの意味 -> phase境界` の順で選ぶ。各entrance/stepには選択理由を置き、同一stepで線とノードなど対象の役割が違う場合は `target_presets` と `target_reasons` で分ける。通常はページ内stepを最大6段階にまとめるが、番号付き工程・表の代表行など、話者が一項目ずつ説明する順序列は最大9段階まで許可する。`sequence` には初期表示、全対象、意味上の順序、完了要素を明記し、同じグループの一部だけを段階表示にして残りを初期表示へ漏らさない。全ページへ同じstep数とpreset列を複製しない。演出の種類数は確認用の目安にし、数合わせでpresetやstepを追加しない。話す順序と見る対象を優先する。
6a. v3では配置後に画面とメモを一緒に読み、表・図で伝わる部分を発話から削る。変更したcue/beat/spoken_noteをStoryへ戻して同じIDのBlueprintへ反映し、更新後の一致を検証する。最初のノートを変更不可とは扱わない。
6b. 初見者向けの初出用語は、画面上で平易な定義と具体例を読めるようにする。各スライドについて、`speaker_cue.point_at` の全項目を実在する文字、表セル、コード行、図のHTML/SVGラベルとして配置する。直前からの橋渡しと次の一言は発表者ノートに残し、後読時に必要な `reader_context` を表示用・発表者ビュー用のどちらに置くか決める。
7. 単発は `.lt-slide-work/02-blueprint.yaml`、シリーズは各パートの `blueprint_file` を出力する。
8. 出力した各設計図に `scripts/validate_blueprint.py`、`scripts/validate_visual_plan.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_knowledge_contract.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_semantic_clarity.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_duration_floor.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_explanation_depth.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_talkability.py --story <part-01-story.yaml> --blueprint <blueprint_file>`、`../01-lt-slide-story/scripts/validate_roadmap.py --story <part-01-story.yaml> --blueprint <blueprint_file>` を実行する。`section-faithful` ではさらに `../01-lt-slide-story/scripts/validate_section_fidelity.py --manifest <source-sections.yaml> --story <part-01-story.yaml> --blueprint <blueprint_file>` を実行し、エラーをゼロにする。

## Non-Overlap Contract

- 主要ゾーンは互いに交差させない。背景装飾だけは例外。
- `title_zone` はバッジ領域 `x:48..220, y:24..64` と交差させない。
- `footer_zone` は原則 `y:660..704` とし、本文・図版を入れない。
- `conclusion_zone` は図版の上に重ねない。後出しでも専用領域を確保する。
- 画像は `object-fit: contain` 前提で `visual_zone` 内に収める。
- 絶対配置は装飾、ページ番号、明示されたゾーンだけに限定する。
- アニメーションの開始位置と終了位置の両方が担当ゾーンからはみ出さないようにする。
- 中央の矢印やVSは独立した `connector_zone` を持たせる。

## Typography Floor

lt-html-slide-skillの見栄えを維持しつつ、slide-builderの小さな文字を改善する。

- 表紙タイトル: 56から76px
- 通常タイトル: 38から56px
- 強い結論: 28から32px
- カード見出し: 30から38px
- 本文: 24から28px
- 補足: 22から26px
- 出典・ページ番号: 18から22px

5〜15分では本文を28px未満に縮めて収めてはならない。20分以上の技術説明では、通常本文24〜30px、表・コード・注釈18〜22pxを許可し、タイトルを44〜56pxへ抑えて具体物の領域を確保する。小さい文字で長文を詰めるのではなく、代表行、注目箇所、判断条件へ絞る。自動縮小は禁止する。

## Layout Selection

- `hero-split`: 表紙や強い結論。左テキスト、右ビジュアル。
- `profile-three-zone`: 左画像、中央プロフィール、右QR。欠損時は2列へ変更。可視情報はpresenter.jsonだけとし、結論帯やテーマ固有コピーを追加しない。
- `statement`: 1つの主張を大きく見せる。
- `split-compare`: 左右比較と独立コネクタ。
- `cards-3`: 3つの選択肢や理由。
- `cards-4`: 短い項目だけ。各カード本文2行以内。
- `flow-3` / `flow-4`: 手順と矢印。
- `roadmap-flow`: 長い発表用の説明順の一覧。Storyの `roadmap.items` にある具体的な節目、要約、ページ範囲を並べる。内部のphase名だけを可視ノードにせず、各ノードへ対応 `slide_ids` を保持する。
- `implementation-playbook`: 最初の一件を実行するための手順。各工程に「作るもの」「AIまたは人間が行うこと」「完了条件」を並べる。
- `annotated-example`: 画面、コード、設定、表の主役を大きく置き、2〜4個の注釈で読み方を示す。
- `code-walkthrough`: ファイル名、読めるコード断片、注目行、入出力または副作用を分ける。
- `table-focus`: 表の列と代表行を主役にし、今回使う列・判断を強調する。
- `before-after-diff`: 変更前後、差分、変えていない範囲、確認条件を同じ評価軸で示す。
- `case-study`: 状況、操作、観察、判断を一件の具体例として結ぶ。
- `matrix`: 2軸分類。結論は下部専用帯。
- `visual-left` / `visual-right`: 生成画像と本文を分離。
- `recap-split`: 発表した要点と関係・結論をまとめる。行動提案を採用した場合だけ右または下へ分ける。
- `thanks`: 大きな終了メッセージと広い余白。
- `appendix-detail`: 後読用の完全比較、例外、追加例。liveの本文より小さくせず、1ページ1論点を守る。
- `reference-list`: 可視の資料名、発行元、URL、確認日。`data-citation-ids` だけで済ませない。
- 実務資料を説明する場合は、代表例を `matrix`、`flow-3` / `flow-4`、または実物に近いチェックリストとして設計する。汎用的な装飾図だけで置き換えず、表の列、フローの工程、入力と出力、判断ゲートを明示する。
- `cards-3` は本当に並列な3選択肢だけに使う。表、フロー、設定、実装手順を3枚の汎用カードへ還元してはならない。

同じレイアウトを3枚以上連続させない。

元のページ数を固定値として保存しない。ストーリーの追加・分割・統合によりページ数が変わったら、live本編、appendix/reference、物理枚数、ページ番号仕様を更新して後工程へ渡す。dual-useではliveのrecap/thanks後にappendix/referenceを置いてよい。

本編枚数が目安未満でも、内容と時間配分が妥当なら出力できる。足りない説明があるときだけ具体例・比較・実演を補い、枚数合わせで追加しない。

## Visual And Animation Rules

- 1枚に視覚的主役を1つ置く。
- 図版に本文と同じ長文を重複させない。
- 生成画像には原則として文字を焼き込まない。
- タイトルと、話の前提になるメッセージ・入力はstep 0までに表示する。タイトルの入場は220ms程度の短い動きか静止表示にし、本文より後へ送らない。
- 順序の優先順位は `番号・因果・依存・話す順 -> 視覚配置と一致するDOM順 -> Z型` とする。Z型は意味順のない独立要素にだけ使う補助規則であり、番号付き工程を並べ替えない。
- 番号付き工程・表・チェックリストは意味上の一項目を一stepで出し、同じ列・行・カード群の意味要素をすべて `animation.sequence.ordered_targets` へ含める。背景線などの補助は対応する項目と同じstepへまとめる。
- 重要な図は話し始めに必要な範囲から見せ、出力・完了条件・結論帯は対象説明の後に出す。結論帯は原則として最後のstepにする。
- 1枚のstep数は通常0から6、説明対象が明示された順序列だけ0から9。10以上になる場合は語句を小分けにせず意味のまとまりへ再設計する。全入場は原則2秒以内。比較、フロー、Demo、結論でmotion familyを切り替え、同じanimation signatureを3ページ連続させない。
- `prefers-reduced-motion` では動きだけを止め、未到達のstepを先に表示しない。印刷では全要素を表示する。
- `speaker_cue` と `spoken_note` は投影面のレイアウトや文字量に含めない。発表者ビュー専用データとして文字列を変更せず保持する。ただし `point_at` は画面に実在するアンカーとして実装する。
- スタイルプロファイルのstatementや会話的な見出しは、実際の転換点・問い・結論があるページに限る。感情中心の短文スライドは本編の20%以下、同種の感嘆符付き見出しは連続禁止、顔文字は全体で最大1回を初期値とする。プロファイルの上限がより厳しい場合はそれを優先する。
- 感情または転換を表すページの前後には、原因、条件、具体物、結果、次に試す操作のいずれかを設計する。見出しの口調で技術情報を置き換えない。
- 画面上の文脈ラベルは、主語・現在地・前提が失われる場合だけ置く。毎ページに冗長な「前回」表示を足すのではなく、章の切替、新用語、抽象度の切替で読者を再同期する。
- `narrative_continuity` に `reader_context`、`prior_state`、`bridge`、`next_question` を残す。v3の `bridge` は必要なページだけ話者ノートに使い、`next_question` は次ページへ進む理由を保つ。
- 「明日から取り組める」ことが目的の発表では、HowまたはDemoに、実在するファイル名・手順・受け入れ条件・検証結果のうち少なくとも2種類を画面上の具体例として置く。長い原文の貼り付けではなく、読める最小表・フロー・チェックリストへ圧縮する。
- How/Demoおよびarchetype上のprocedure/evidence/decisionスライドには `content_model` を必須とする。`type` は `table`、`flow`、`implementation-playbook`、`checklist`、`code`、`config`、`comparison`、`file-map`、`hierarchy`、`timeline`、`chart`、`case-study` のいずれかとし、読後に再現できる固有データを含める。`flow.variant` と `comparison.variant` を優先して型の乱立を避ける。
- `content_model` のないスライドを、`KEY VIEW`、汎用アイコン、同型カードで補って合格にしてはならない。
- 20分以上では、表紙・profile・goal・transition・recap・thanks以外の各ページに、非空の `content_model`、2件以上の `text.details`、または2件以上の `visual.annotations` のいずれかを置く。大見出しと一文だけでは設計完了としない。
- Storyの `delivery.visible_anchors` は、`text`、`content_model`、`visual.annotations` のいずれかに文字列として存在させる。話者ノートだけへ移さない。
- Storyの `speaker_cue.point_at` は `delivery.visible_anchors` と同じ表示要素へ解決する。曖昧な「左の図」「ここ」ではなく、話者とレビュー担当が同じ対象を特定できるラベルを使う。
- 同一の `content_model.data` を複数ページで再利用する場合は、各ページに異なる `content_model.focus` と `highlight` を必須とする。同じ表やフローを異なる主張へ無注釈で割り当てない。
- checklistの各項目は「対象を確認する」のような汎用文ではなく、操作対象、操作、合格条件のうち少なくとも2つを含める。
- 空の `content_model`（`items: []`、`rows: []`、`steps: []`、空のcodeなど）を、見た目だけのカードやvisual zoneの根拠にしてはならない。画面に描画する中身がなければ `visual.kind: none` とし、visual zoneを予約せず、本文または結論のレイアウトを拡張する。
- goal、statement、recapのように視覚要素が任意のスライドでは、空の右カラムを作らない。視覚を置く場合は、ゴールの3段階、結論の式、最初の一手など、画面上で読める具体的内容を `content_model` またはvisual specificationへ必ず与える。
- `source_asset_inventory` で採用された提供画像・表・コードのうち、対象パートへ割り当てられたものを省略してはならない。比率や可読性のために不採用にする場合は、同じ情報を保持するSVG/CSSまたは最小表・コード断片へ置き換え、理由を `notes` に残す。
- 複数の要素を説明するときは、個別例の前に役割・関係・境界を示す。実装方法が主題の部分では代表例を成果物・実行・完了条件まで通す。概念説明にも序盤の実装プレイブックや固定枚数を要求しない。
- `visual_plan.need: required` の各計画は `visual_plan_id` で同じ設計図スライドへ結び、提供画像、SVG、表、コードのいずれかへ解決する。`scripts/validate_visual_plan.py` が失敗する設計図を後工程へ渡さない。
- 描画対象のないvisual zone、空のカード、空のプレイブックを残さない。設計図レビュー時に、各visual zoneが少なくともtable、code、config、flow、comparison、file-map、implementation-playbook、提供画像、または意味のあるSVG/CSS要素のいずれかを持つことを確認する。
- 初見者が理解できる定義・具体例、前後ページの橋渡し、後読時の主語と結論が設計図から追跡できないスライドを後工程へ渡さない。
- Storyの `semantic_clarity` にあるtitle、message、動作を述べる本文を、主語・行為者・変更対象・述語が同時に見える文字列のまま残す。カード見出しへの分割、図のラベル化、短文化によって一要素でも落ちた設計図を後工程へ渡さない。
- `section-faithful` ではStoryの `source_section_ids` と `talk_track` が変更されておらず、全 `visible_text` が実描画フィールドへ存在する。`semantic_support` のようなrendererが消費しないキーだけに文字を置いて合格にしてはならない。
- `knowledge_unit_ids`、`comprehension_check_ids`、`citation_ids`、`delivery_scope` がStoryから変わっていない。dual-useの出典ラベルがタイトル、本文、表、注記、citation zoneのいずれかで可視になっている。

## Output

単発の参照元は `.lt-slide-work/02-blueprint.yaml`。シリーズでは各パートの `blueprint_file` が参照元で、ルートの `01-story.yaml` が処理順と出力先を決める。後工程を同じターンで依頼されている場合は停止せず `03-lt-slide-visuals` へ進む。
