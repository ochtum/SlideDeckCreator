---
name: 05-lt-slide-review
description: Playwrightを使ってLT用HTMLスライドの視覚表示と内容忠実性をレビューする。Use when Codex needs to inspect a 16:9 HTML slide deck for animation-complete states, overlapping or clipped content, presenter notes that explain each page, and complete traceable coverage of the input including tables, code blocks, diagrams, and configuration examples.
---

# 05 LT Slide Review

PlaywrightでHTMLスライドを実ブラウザ表示し、各ページをアニメーション完了後の状態にして視覚崩れを検査する。あわせて、ストーリー・設計図・元入力と照合し、各ページのspoken-noteがページの主張と具体例を説明していること、元資料の内容（表・コード・設定例・図を含む）が端折られず追跡可能であることを検査する。`04-lt-slide-build` 後の最終QA、またはユーザーから「見切れ」「重なり」「余白」「内容確認」を求められたときに使う。

## 発表者の言葉

制作対象の `config/presentation-language.md` があれば最初に読み、過去の観測傾向より現在の希望を優先する。新しく書く見出し・説明・ノートには「正本」「地図」「道具」のような抽象的な比喩を足さず、指すファイル・機能・操作を具体的に書く。引用・正式名称・コードの意味は変えない。

## 必ず読むもの

- 必要に応じて `references/review-criteria.md`
- 内容・ノート・入力カバレッジを確認する場合は必ず `references/content-coverage.md`
- 一つのシステムの開発過程を見せる発表では `../01-lt-slide-story/references/development-scenario.md` を読み、`references/content-coverage.md` の「開発シナリオの確認」に従う。`00-narrative-brief.yaml` に記録した `intent.development_scenario` と `intent.beats` があれば照合する。
- 初見者理解、ページ間接続、後読性を確認する場合は `../01-lt-slide-story/references/presentation-quality.md`
- 常に `../01-lt-slide-story/references/semantic-clarity.md`
- Storyの `knowledge_contract_version` が1以上なら `../01-lt-slide-story/references/knowledge-structure.md`
- Storyの `delivery_profile` が `dual-use` なら `../01-lt-slide-story/references/dual-use-publication.md`
- 20分以上では `../01-lt-slide-story/references/explanation-depth.md`
- Storyの `style_profile.status` が `applied` の場合は `config/slide-style-profile.md`
- 実行スクリプトを調整する場合のみ `scripts/review_deck.js`

## ワークフロー

意味のレビューでは `../01-lt-slide-story/references/presentation-quality.md` のレビュー質問も使う。特に、提案で何が楽になるか、実装例が登場する理由、図の双方向の意味、注意喚起ページの主張、冒頭の課題へのまとめの回答を確認する。意味の確認は文字列一致や要素数だけで合格にしない。本人の避けたい語、強調語の係り先、不要な注釈・補足の重複、URL/QRの用途ラベルと参照先も変更範囲に応じて点検する。

1. 対象HTMLと対応する `01-story.yaml`、`02-blueprint.yaml`、元入力を確認する。指定がなければ `output/index.html` を対象にする。シリーズでは各パートを独立して確認する。
2. Playwright実行環境を確認する。通常は同梱Node.jsと `NODE_PATH` を使う。
3. 対応するストーリーの `visual_plan` と設計図を読み、`review_deck.js` に `--story <01-story.yaml> --blueprint <02-blueprint.yaml>` を渡す。スクリプトは `validate_narrative_brief.py`、`story_map.py check`、`validate_knowledge_contract.py`、`validate_semantic_clarity.py`、`validate_spoken_notes.py`、`validate_talkability.py`、`validate_visual_plan.py`、`validate_explanation_depth.py`、`validate_roadmap.py`、`section-faithful` では `validate_section_fidelity.py`、自己紹介ありでは `validate_presenter_binding.py` を実行し、いずれかが失敗したら視覚findingがなくても不合格としてレポートに残す。シリーズの標準的な出力パスでは対応するファイルを自動検出できるが、明示指定を優先する。
3a. ページ別の採点に入る前に、`references/content-coverage.md` の「全体の流れを先に確認する」を実施する。投影面で追える流れと設計した流れを照合し、個々のTipsが明快でも、全体を説明できない場合はその箇所を指摘する。
4. `references/content-coverage.md`、`presentation-quality.md`、`semantic-clarity.md` に従って、全スライドについて次を確認する。talkability v2の `spoken_note` は `橋渡し`、`話す内容`、`指差し`、`次の一言` の四区画を持つ。v3では短い要点と任意の発話例を使う。スライドとノートを一緒に確認して、冒頭の問題、`narrative.phase_order` の各問いと答え、次への接続、採用したDemoまたは根拠、最後の判断を再現できるか確認する。ストーリーとHTMLの文字列一致だけで合格にしてはならない。`section-faithful` では各source sectionが順序どおり一枚以上へ対応し、複数節が一枚へ統合されていないこと、話すbeatの `spoken_text` がSpoken Noteへ、`visible_text` が実DOMへ現れることを照合する。初見者に必要な定義・具体例、前ページからの接続、後読時の主語と結論も確認する。各タイトル、message、動作を述べる本文では、文法上の主語、実際の行為者、変更・確認・判断対象、述語を投影面だけから指せるかを確認する。入力から採用した表、コード、設定例、図、フローは、要約の過程で消さず、HTMLのtable/pre/code/SVGまたは提供画像に追跡可能に解決する。スタイルプロファイルが適用されている場合は、入力にある検証過程や失敗が成功結果だけへ圧縮されていないこと、発表者の疑問・判断・気づきが残ること、具体物が口調だけで置換されていないことを確認する。
4b. `knowledge_contract_version: 1` では、各 `knowledge_units` を最終HTMLから逆引きし、5〜10件の `comprehension_checks` へスライド本文だけで回答できるか確認する。dual-useではessential知識がspoken-noteだけにないこと、live末尾がrecap/thanksであること、appendix/referenceがその後にまとまり、各 `citation_ids` のlabelとreference一覧がPDF上で可視であることを確認する。
4a. `full-equivalence` ではルートStoryに対して `audit_content_equivalence.py --inventory <source-inventory.yaml> --story <root-story.yaml> --html <all-part-index.html> --require-full-equivalence --report <review>/content-equivalence.md` を実行する。シリーズ概要のtopic coverageや文字列一致だけで合格にしない。design-system選択時はStory、Blueprint、HTMLのID/versionとregistryを `manage_design_system.py validate-binding` で照合する。
5. `scripts/review_deck.js` を実行し、通常表示と発表者ビューの両方を全スライドのアニメーション完了状態で撮影・検査する。通常表示では `.zone` だけでなく、card、flow node、code frame、根拠ラベル、結論帯などの本文surface同士の交差と、各surfaceの `scrollWidth` / `scrollHeight` を検査する。ブランドバッジは余白検査から全面除外せず、既定16pxの専用safe areaで上下左右を検査する。発表者ビューでは `話す内容` の主領域、phaseの問いの独立領域、タイマー更新中のスクロール保持も検査する。同スクリプトから `validate_animation_choreography.py` を実行し、BlueprintからHTMLへのpreset消失、同じsignatureの3ページ連続、step数の均一化、一種類への偏りも不合格にする。代表的な定義、比較、フロー、Demo、Takeawayは初期状態と各stepも実ブラウザで確認する。
6. `.lt-slide-work/review/` の `review-report.md`、`review-report.json`、`slide-XX.png`、`presenter-slide-XX.png` に加え、内容カバレッジの照合結果を確認する。
7. findingが出た場合は、通常表示・発表者ビューそれぞれのスクリーンショット、DOM上の要素名・座標、対応する入力行またはsource assetを根拠に修正箇所を特定する。内容不足は、抽象的なカードを足すだけで済ませず、欠落した表・コード・設定・図・完了条件を戻す。
8. 修正後に視覚レビューと内容カバレッジ照合を再実行し、findingが解消したことを確認する。
9. 最終回答では、検査対象、ページ数、視覚finding数、内容／ノート／入力カバレッジfinding数、主要な問題、レポートの場所を簡潔に示す。

## 標準実行

PowerShellでは次を使う。標準では通常表示と `?presenter=1` の発表者ビューを両方レビューする。スクリプトは同梱Node.jsの隣にあるPlaywrightを自動探索するが、見つからない場合は `NODE_PATH` を明示する。

```powershell
$node=Join-Path $env:LOCALAPPDATA ".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if (!(Test-Path $node)) { $node=(Get-Command node -ErrorAction Stop).Source }
& $node .github\skills\05-lt-slide-review\scripts\review_deck.js output\index.html --story .lt-slide-work\01-story.yaml --blueprint .lt-slide-work\02-blueprint.yaml --out .lt-slide-work\review
```

Playwrightの解決に失敗する場合は、次を先に設定する。

```powershell
$env:NODE_PATH="C:\Users\okuto\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules;C:\Users\okuto\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\.pnpm\node_modules"
```

findingを確認しながら途中で止めずにレポートだけ作りたい場合は `--no-fail` を付ける。

```powershell
& $node .github\skills\05-lt-slide-review\scripts\review_deck.js output\index.html --story .lt-slide-work\01-story.yaml --blueprint .lt-slide-work\02-blueprint.yaml --out .lt-slide-work\review --no-fail
```

通常表示だけを確認したい場合は `--skip-presenter`、発表者ビューだけを確認したい場合は `--presenter` を付ける。

## 判定方針

- `presentation-quality.md` のページ目的・所属工程・追加情報、役割と動作の表記、修正後の接続・まとめを意味確認する。各ページが何を作る／理解する工程か、全体図のどこか、前ページに何を加えるかを画面とノートで照合する。正式名・番号だけの説明、同じ操作の再説明、修正前の予告が残る場合は、該当ページと前後の具体的な不一致を示す。まとめの文言変更や統合時は、核となる考え方・名称の回収と時間配分も再確認する。

- 新しい構成契約がある場合は `validate_narrative_brief.py` で確認状態とStory／Blueprint参照を検証する。契約のない旧資料は検査対象外と明記し、本人確認済みとは扱わない。確認記録の形式検査とは別に、実際のページ順・主題・結論が合意した流れに対応するか意味を確認する。導入で扱う課題と本文の例をたどり、まとめから本人が一番伝えたい `story.core_claim` を読み取れるか確認する。不一致は `narrative-brief-drift` として該当ページと理由を示す。
- `presentation-quality.md` に従い、全体像→関係→代表例の理解が成り立つか、主題と判断材料・対象外を混同していないか確認する。参照用コードが製造手順の説明に見える等は `topic-boundary-unclear`、関係を知らないまま詳細へ入る場合は `overview-missing` とする。
- 関係図で役割、接続の意味、責任の境界を説明できるか確認する。名前だけのカードや意味不明の矢印は `relationship-unexplained`。意味のある概念図を、コードがないだけで説明不足としない。補足に残した詳細を本編の欠落と誤判定しない。
- 構成パターンが現在の流れ指定を上書きしていないか、単一例やAI生成案を本人の恒常的な習慣へ昇格していないか確認する。不適合な型の強制は `style-over-applied` とし、本人のフィードバックとエージェントの評価を分ける。
- 各スライドは `window.slideDeck.show(index, true, false)` があればそれを使って最終step表示にする。
- 上記APIがない場合は、対象 `.slide` を `active` にし、すべての `[data-anim]` に `shown` を付ける。
- 発表者ビューの検査では、同じブラウザ内で通常表示ページも開き、投影側の現在スライドDOMスナップショットと `#presenterCurrent` のDOMが一致するか確認する。
- 発表者ビューでは、現在プレビュー、次プレビュー、ノート、タイマー、操作ボタン、ショートカット一覧の表示崩れ、ウィンドウ外へのはみ出し、画像破損を検出する。
- `話す内容` が主表示領域として十分な高さを持たない場合は `presenter-primary-script-too-small`、phaseの問いが独立表示されない場合は `presenter-question-missing`、問い・文脈領域が狭すぎる場合は `presenter-context-too-small` とする。
- 長い `話す内容` をスクロールして1秒以上待ち、タイマーが進んだ後に `scrollTop` が変化した場合は `presenter-note-scroll-reset` として不合格にする。
- `.zone[data-zone]` 同士に加え、card、flow node、code frame、根拠ラベル、結論帯など意味のある本文surface同士の交差を検出する。親子包含、`data-overlap-ok`、背景、コネクタ、フッター、ページ番号は重なり検査から除外する。枠線が別surfaceのテキストを横切る状態は、テキスト自体のoverflowがなくても `content-surface-overlap` として不合格にする。
- ブランドバッジは既定16pxの専用safe areaへ完全に収める。装飾扱いで一般40px余白から除外しても、スライド端へ接触または越境した場合は `brand-safe-area` として不合格にする。
- テキスト要素の `scrollWidth > clientWidth` または `scrollHeight > clientHeight` を検出する。
- 可視要素がスライド境界からはみ出した場合は検出する。
- 主要なテキスト・カード・画像がスライド端に近すぎる場合は検出する。デフォルトの内側余白は40px。
- 画像の `naturalWidth` または `naturalHeight` が0の場合は検出する。
- visual zone、card、playbook、table containerについて、可視テキスト、画像、SVG、table、pre/code、または意味のある図解要素を持たない枠線だけの領域を検出する。これは `empty-visual-zone` として不合格にする。意図的な余白は要素そのものを置かず、空のcontainerで表現しない。
- `need: required` の `visual_plan` が、画像・SVG・表・コードのいずれにも解決されていない場合は `unresolved-visual-plan` として不合格にする。汎用カードだけでは解決扱いにしない。
- 各HTMLスライドの `data-spoken-note` を対応するストーリーの同じIDの `spoken_note` と照合する。欠落・空文字・別ページの説明・画面の文字の単純な復唱は `spoken-note-missing`、`spoken-note-mismatch`、`spoken-note-insufficient` として不合格にする。
- `validate_spoken_notes.py` または `validate_talkability.py` の失敗、全ページ共通の仮ノート、同一ノートの完全重複、使用バージョンで必須のノート項目の欠落は `spoken-note-template` として不合格にする。HTMLとストーリーが同じ仮ノートを持つことは、引継ぎ成功ではなく同じ不備の伝播である。
- スタイルプロファイルが適用されている場合、適用ルールとApplication Limitsを照合する。実験・検証資料で成功だけに圧縮された場合は `style-under-applied`、記号・顔文字・感情ページが上限を超える、または無関係なページへ機械的に追加された場合は `style-over-applied`、入力にない体験が追加された場合は `style-fabricated-experience` として不合格にする。
- spoken-noteは、そのページの主張、表示している具体物（表・コード・設定・図・フロー）の読み方、聴衆が取る判断または次の一手のうち必要なものを説明しているか、ページ単位で人間またはレビュー担当エージェントが意味を確認する。機械的な文字列一致だけで合格にしてはならない。
- `narrative.phase_order` と `question_spine` の各phaseで、聴衆の問いに対する答えがページ群と台本から実際に得られ、ページを進める理由が画面または必要な接続文から分かるか確認する。phase名だけの章区切りは `narrative-discontinuity` とする。
- 自己紹介ページの可視本文は `presenter.json` の表示名、指定時の `name_note`、bio、links、QRラベルだけに限定する。構造ラベル・フッター・ページ番号を除き、JSONにない補足や結論帯があれば `contract-presenter-binding-failed` とする。
- 30分以上または本編20枚超の道筋は、内部のphase名だけでなく、実際の後続ページ群を要約したラベル・要約・ページ範囲を表示する。全項目の `data-roadmap-slide-ids` がStory/Blueprintのスライド列を順序どおり過不足なく覆わなければ `contract-roadmap-failed` とする。
- Demo phaseを採用した場合は3つ以上の具体操作と画面で観測できる結果を持ち、fallbackを含む。構成図の説明だけ、または「確認する」だけなら `demo-not-observable` とする。Demo phaseがなければ実演を捏造していないことを確認する。
- まとめは、発表した主要な内容・関係・結論を回収しているか、各要点を本文ページと対応付けて意味を確認する。新しい行動課題だけで要約を置き換えた場合は `recap-not-summary` とする。`tomorrow_action` を設定した行動提案だけに、時間枠・最初の操作・成果物・完了条件を要求する。通常のまとめへ行動提案を強制しない。
- 全本編ページの説明時間が同じ値へ均一化されていないか確認する。定義・比較・手順・Demoの役割差があるのに同一秒数なら `uniform-pacing` とする。
- 初見者が知らない用語・略語・固有工程について、初出の平易な定義、必要性、具体例のいずれかが画面またはノートにあることを確認する。欠落は `first-time-audience-gap` として不合格にする。
- 表紙、自己紹介、Thanks以外の各スライドで、`reader_context` と `connection_from_previous` またはHTMLの `data-reader-context` と `data-story-bridge` を照合する。前ページとの因果が説明できない場合は `narrative-discontinuity`、後から一枚だけを見て主語・根拠・結論を再構成できない場合は `reader-context-missing` として不合格にする。
- `project.semantic_clarity_version: 1`、各ページの `semantic_clarity`、Blueprint、HTMLを照合する。title、message、動作を述べる本文の原子節に、主語、実際の行為者、変更・確認・判断対象、述語が同時に見えない場合は `semantic-clarity-missing` とする。変更対象や情報源へ人・AIの判断動詞を割り当てた場合は `semantic-actor-mismatch`、`これ`、`それ`、`対象` だけで変更対象を特定できない場合は `semantic-target-ambiguous` として不合格にする。spoken-noteや前ページにだけ要素が存在しても合格にしない。
- 新しい章・用語・抽象度の切替で、前提の再導入または次の問いがあることを確認する。単なる章見出しや箇条書きの並びでは接続済みとみなさない。
- `source_scope_audit`、`coverage_matrix`、`content_inventory`、`source_asset_inventory` を元入力と照合する。`full coverage` の学習単位、採用した画像、表、コードブロック、設定例、Mermaid／フローは、少なくとも一つのスライドとHTML実装へ対応付く必要がある。採用しない場合は、理由と同じ意味を保つ代替実装を残す。
- 表・コード・設定例・フローを「要約したカード」だけに置換してはいけない。対応するHTML table、pre/code、config表示、インラインSVGまたは提供画像が存在し、最小の具体データを読めることを確認する。欠落は `source-asset-omitted`、内容が抽象化されすぎて再現不能な場合は `evidence-insufficient` として不合格にする。
- 20分以上では、各ページの `data-estimated-seconds` に見合う `talking_points` と投影面の `visible_anchors` を照合する。60秒以上を割り当てたページが大見出し、一文、汎用チェックだけなら `explanation-thin` として不合格にする。
- 同一の表、フロー、チェックリスト、画像が複数ページで繰り返される場合、ページ固有のfocus、highlight、注釈があることを確認する。異なる主張に無注釈で再利用した場合は `evidence-reused-without-focus` として不合格にする。
- 「対象を確認する」「証拠を残す」「完了条件を確認する」のような汎用チェックが複数ページへ自動挿入されている場合は `generic-explanation` として不合格にする。
- 入力の主張、手順、注意点、デモ候補のすべてがストーリーのカバレッジ先を持つことを確認する。時間短縮のために省略する場合は、ユーザー承認済みの縮小範囲と理由を記録しなければならない。
- dual-useのレビュー報告には、本編／補足枚数、live時間、補足へ移した内容、削除と理由、外部資料で更新した内容、未検証事項、前提、未対応知識、理解確認問題、可視出典の結果を含める。
- 機械判定は誤検出があり得るため、PNGスクリーンショットで目視確認してから修正判断する。

## 重要な注意

- このスキルは「視覚レビュー」を目的とする。HTML生成やPDF生成は `04-lt-slide-build` に戻して行う。
- 判定はアニメーション終了後の状態で行う。`04-lt-slide-build/references/04b-animation.md` の工程でstepが正しく付与されていない場合、アニメーションが途中で止まった状態で検査される。
- 完成状態だけが整っていても、途中stepが同じ上昇表示の反復、意味のない順序、結論の先出しになっている場合は `motion-monotony` または `motion-sequence-mismatch` として不合格にする。
- findingがない場合でも、少なくとも数枚のスクリーンショットを目視で確認する。
- 一般40px余白の例外はフッター、ページ番号、背景装飾とする。ブランドバッジには一般余白の代わりに16pxの専用safe areaを必ず適用する。
- `overflow: hidden` で問題が隠れている可能性がある場合は、スクリーンショットとDOM座標の両方を見る。
- 発表者ビューのfindingは、投影側との差分や手元画面の操作性に直結するため、通常表示のfindingがない場合でも確認する。
- 入力資料の完全性が最優先である。読みやすさのための圧縮は許可するが、入力の表、コード、設定、図、フロー、完了条件を無断で削除したり、説明力を失う要約へ置き換えたりしてはならない。
- スタイルレビューの結論は `under-applied`、`balanced`、`over-applied` のいずれかで報告し、各findingには対応する入力またはプロファイルのrule IDを残す。

## ストーリーマップと投影順の確認

新規デッキでは、01で作った作業用の `01-story.mmd` と、`01-story.yaml`・`02-blueprint.yaml` の `story_map`、納品する `index.html` と同じディレクトリの `story.md` が必要になる。シリーズは各パートのファイルを使う。同じ場所に `index_html.zip` があれば、`--zip` で中のHTMLとMarkdownも照合する。

`review_deck.js` は `../01-lt-slide-story/scripts/story_map.py check --story <01-story.yaml> --blueprint <02-blueprint.yaml> --html <index.html> --published <story.md>` を実行する。両方のYAMLの `story_map` は `data_file: 01-story.mmd` と `content_sha256` の2項目で作業用の図を参照する。作業用の図、HTMLの投影順、納品用の図と進行表が対応するかを確認する。失敗は `contract-story-map-failed` としてレポートに残す。`story_map` 未宣言の旧デッキで検証がスキップされた場合は対象外と明記する。

`flowchart LR` を左から「全体のテーマ → セクション → ページ」とたどる。`overall` の一文が `story.core_claim` と一致し、各ページが所属セクションを、各セクションが全体のテーマをどう支えるかを確認する。表紙・自己紹介・謝辞を含む `live` の各ページは末端に1回だけ現れる。末端のノードだけを既存の `slide.id` で照合し、物理ページ番号と宣言順が投影順に一致してセクションごとに連続することを確かめる。全体とセクションのノードは投影枚数に含めない。

`story.md` では全体のテーマ、セクション別のテーマとページ範囲、「ページ」「開始」「終了」「セクション」「話す内容」の5列の進行表、3階層の図を確認する。`01-story.mmd` のセクション名と伝える内容が図と表に反映されていることを確かめる。補足・参照ページは本編の進行表と図から外し、末尾にページ番号とタイトルの一覧を別掲する。

`references/content-coverage.md` に従い、前のスライドに戻る操作なしで本編を話せるかを、投影画面と発表者ノートで確認する。問いと答え、次の話題へのつなぎは必要に応じて `question_spine` や発表者ノートで確かめる。図にこれらの記載を求めない。順番や時間配分に問題があれば01で直し、後続の資料を更新して再検証する。

## 発話の通し確認

`scripts/review_speaking.py --story <part-01-story.yaml> --out .lt-slide-work/review/speaking-review.json` を実行する。確認候補は合否ではない。画面を指しながら読む想定で、全ページについて今回追加する情報、前ページとの重複、表の不要な全行読み、長い一文、発表者の語彙、終端・補足への遷移を確認する。意図的な振り返りには役割を記録する。短いメモ、接続文なし、見る時間は設計意図が明確なら許容する。

結果には「自動チェック」「エージェントによる意味確認」「本人の通し練習」の実施状況を別々に書く。本人が実施していなければ未実施とする。修正はStoryとBlueprintへ戻し、HTMLだけを変更して一致チェックを外さない。

## 出力

- `.lt-slide-work/review/review-report.md`
- `.lt-slide-work/review/review-report.json`
- `.lt-slide-work/review/slide-XX.png`
- `.lt-slide-work/review/presenter-slide-XX.png`
- `.lt-slide-work/review/content-coverage.md`（ページ別spoken-note・初見者理解・接続・後読性照合、入力・source asset・HTML実装の対応、未解決項目）
