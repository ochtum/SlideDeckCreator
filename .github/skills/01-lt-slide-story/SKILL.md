---
name: 01-lt-slide-story
description: 日本語の記事、メモ、URL、トピックから、発表者の伝えたいことと話す順を確認し、3階層のMermaidと発表者ノートを作る。開発の過程を見せる発表では一つのシステムの開発シナリオをページ割りより先に決める。記事順保持指定時だけsection-faithfulを使う。01-story.mmdと01-story.yamlを後工程に渡す。
---

# 01 LT Slide Story

LTの素材を整理し、**全体のテーマ → セクションのテーマ → ページのテーマ** の3階層をMermaidで示す。各ページの説明がどのセクションを支え、そのセクションが発表全体で何を伝えるために必要なのかをたどれるようにする。開発の過程を見せるときは、まず利用者の困りごとから一つの開発シナリオを固める。その後に図を作り、ページ番号順に本文と発表者ノートを作る。HTML、レイアウト、画像はまだ作らない。単発は `01-story.mmd` と `01-story.yaml` を組にし、シリーズは各パートでこの組を作る。

## 発表者の言葉

制作対象の `config/presentation-language.md` があれば最初に読み、過去の観測傾向より現在の希望を優先する。新しく書く見出し・説明・ノートには「正本」「地図」「道具」のような抽象的な比喩を足さず、指すファイル・機能・操作を具体的に書く。引用・正式名称・コードの意味は変えない。

## Workspace Contract

中間成果物は、制作対象プロジェクトのルート直下にある `.lt-slide-work/` へ必ず出力する。別の場所へ散在させない。

```text
<project-root>/
├─ config/
│  ├─ presenter.json
│  └─ slide-style-profile.md
├─ .lt-slide-work/
│  ├─ 00-narrative-brief.yaml         # 詳細制作前に確認する話の流れ
│  ├─ source-sections.yaml            # section-faithful時の見出し台帳
│  ├─ 01-story.mmd                   # 全体・セクション・各ページのテーマと投影順
│  ├─ 01-story.yaml                  # 単発ストーリー、またはシリーズマニフェスト
│  └─ parts/                         # シリーズ時のみ
│     └─ <part-id>/
│        ├─ 01-story.mmd
│        └─ 01-story.yaml
└─ output/
```

`.lt-slide-work/` がなければ作成する。このフォルダは一時的な制作データであり、Git管理対象にしない。

## Required Reads

- `references/story-schema.md`
- `references/story-map.md`（ページごとのMermaid、修正手順、進行表と配布）
- 新規制作・構成の全面改稿では最初に `references/narrative-brief.md`
- 一つのシステムができるまでを説明する発表では、構成案を作る前に [開発シナリオの決め方](references/development-scenario.md) を読む。
- 記事またはURL入力では `references/knowledge-structure.md`
- 完成記事、または見出し・記事順・記事内容を保つ依頼では `references/section-faithful.md`
- SpeakerDeck、YouTube、静的PDF、または後日閲覧を想定する場合は `references/dual-use-publication.md`
- シリーズを検討する場合は `references/series-schema.md`
- 20分以上では `references/explanation-depth.md` と `references/talkability.md`
- ユーザーが「全内容」「入力と同等」を求める場合は `references/content-equivalence.md`
- 初見者向けの説明を設計するときは `references/presentation-quality.md`
- 提案・実装例・まとめの改稿や「分かりづらい」への対応では、同資料の「全体像・関係・主題の境界」「具体物・図・注釈の選び方」「修正後の接続・まとめの再確認」を使い、語句だけでなく目的・粒度・前後関係を見直す。
- 常に `references/semantic-clarity.md`

## Workflow

0. 新規制作・構成の全面改稿では、まず「今回、聴衆に一番伝えたいこと」を確認する。本人の依頼・回答・指定した結論に明示されていれば、その一文を示して使う。題材や目次しかない場合、複数の主張の優先順位が不明な場合は、`Ask Only What Is Missing` の質問を最初に行う。話す順番が指定済みでも、伝えたいことは別に確認する。素材の読解は進めてよいが、本人の意図が分かるまで構成を確定しない。
0a. 一つのシステムの開発を追う発表の新規制作・全面改稿では、作るシステム、利用者と困りごと、利用範囲、中心機能、解決を確かめる場面を先に整理する。設計を左右する前提が曖昧なら、選択による違いを示して聞く。相談から解決までの流れを短い物語と表で示し、`intent.development_scenario` と `intent.beats` に記録する。既存ページを並べ替えたり追加したりするのはシナリオが固まってからにする。
0b. `references/narrative-brief.md` に従い、一番伝えたいことを `intent.core_claim` に記録する。ページ割りの前に、個々のTipsをいったん省き、冒頭から結論までを短いあらすじで説明する。開発シナリオがあればその物語を使う。流れが未指定なら、主張とあらすじを構成案に添えて提示し、回答を待つ。確認前にMermaidのページ割り、詳細原稿、ノート、後工程へ進まない。既存資料の局所修正で意図を変えない場合は聞き直さない。
1. 入力を Markdown、URL、Markdown+URL、トピックのみのいずれかに分類する。記事またはURLでは `knowledge-structure.md` を参考に `source.document_types`、`narrative.archetype`、`narrative.phase_order` を決める。archetypeは候補であり、本人が使用指定した話の流れを置換しない。
1a. 新規作成は完成記事でも `project.authoring_mode: narrative-recompose` を基本にし、聴衆に伝える目的から説明順を決める。見出し・記事順・各セクションの保持をユーザーが指定した場合は `section-faithful` とする。内容を保持することと、記事順・全文章を口頭で再現することを区別する。既存Storyの保持指定は引き継ぎ、無断で変更しない。
1b. `section-faithful` では `references/section-faithful.md` を読み、コードフェンス内の見出しを除外して `scripts/validate_section_fidelity.py --source <article.md> --manifest-out .lt-slide-work/source-sections.yaml` を実行する。見出し台帳を作る前に、phaseや代表例へ記事を再編成してはならない。
2. URLがある場合は取得可能なものを並列で読み、主題、根拠、数値、出典だけを抽出する。取得不能なURLは記録して残りで進める。
3. 不足情報だけを質問する。質問は一度に最大3件にまとめ、ソースから分かることは聞かない(`Ask Only What Is Missing`を参照)。公開先、must-keep、out-of-scope、fact-check方針を `request` に保存し、合理的に補完した値は `request.assumptions` に値・理由を残す。
4. 発表者プロフィールを確認する。
4a. `config/slide-style-profile.md` がある場合は読み、`python .github/skills/00-lt-slide-style-extraction/scripts/validate_style_profile.py config/slide-style-profile.md` を実行する。発表者の姿勢、ストーリー、失敗・成功、具体性、話者ノートのルールだけを利用し、`style_profile` に参照パスと採用したrule IDを残す。プロファイルを理由に、入力にない失敗、実験、感情、具体物を追加してはならない。本文総数の下限・目標・固定値はstyle profileから採用せず、見つけた場合は00へ戻して修正する。存在しない場合は `style_profile.status: absent` を残して通常のストーリー設計を続ける。
4b. `config/design-systems/registry.yaml` がある場合は一覧を読み、ユーザーがIDを指定していればそのversionとpathを確認する。未指定なら既存の内蔵fallbackを使い、新しいデザインシステムを勝手に選択しない。選択時は `design_system` をルートStoryと全パートへ保存する。新規追加・変更・削除は `07-lt-design-system-manager` に戻す。
5. `references/presentation-quality.md` を読み、初見者の既知語・未知語・誤解しやすい前提を `audience` に残す。用語の初出、平易な定義、具体例を決める。
5a. 新規作成は時間にかかわらず `project.talkability_version: 3` とし、`references/talkability.md` の短い要点メモを基本にする。発表時間が20分以上なら `references/explanation-depth.md` と `references/talkability.md` を読み、`project.time_budget`、各liveスライドの `delivery`（mode、estimated_seconds、talking_points、visible_anchors）を先に設計する。time budgetにはQ&Aとbufferを独立して置き、appendix/referenceを登壇時間へ加算しない。短時間LTの枚数・余白・一枚一言を引き延ばしてはならない。
6. 単発では確認した `intent.core_claim` をそのまま `story.core_claim` に引き継ぐ。シリーズは全体の主張を支える各回の一文を決める。聴衆が聞いた後に理解・判断できることは `narrative.goal` に分ける。行動提案は本人の希望または発表の目的に合う場合だけ追加する。
7. 入力から `content_inventory` を作り、事実、主張、手順、デモ候補、注意点に加え、表・フロー・設定例・コマンド・ファイル構成・変更パターンを `evidence_artifacts` として素材化する。記事の順番に依存せず、出典と再利用できる最小データを残す。ユーザーが「全内容」「入力と同等」「シリーズですべて」と指定した場合は `project.content_fidelity: full-equivalence` とし、`references/content-equivalence.md` に従って `scripts/audit_content_equivalence.py --source ... --inventory-out .lt-slide-work/source-inventory.yaml` を先に実行する。
7a. **Source Asset Audit**を行う。Markdown画像、添付画像、表、Mermaid、コードブロック、設定例を列挙し、`source_asset_inventory` にパスまたは行範囲、意味、再利用候補のスライド、採否を残す。元資料に意味を担う画像・表・コードがある場合、抽象的なカードだけで置き換えない。`usage_rights` が明示されない素材は `unknown` とし、直接コピーを選ばない。`provided-for-reuse` だけを提供画像として再利用し、`reference-only` と `unknown` は意味を保ったSVG・HTML・生成画像へ再構成する。
7b. 記事またはURL入力では `knowledge-structure.md` に従い `knowledge_units` を作る。主張、定義、根拠、因果、比較、手順、例、注意、判断、参考情報を分類し、重要度、前提、アーティファクト、出典、割当スライドを残す。`full-equivalence` または `dual-use` では5〜10件の `comprehension_checks` を作り、スライド本文だけで回答できることを完成条件にする。
7c. 数値、引用、製品仕様、更新され得る情報、外部調査で補った主張を `citations` と `fact_ledger` へ置く。一次資料で更新した内容、未検証事項、記事の主張と追加調査を区別する。dual-useでは可視出典ラベルとreferenceスライドを計画する。
8. **Source Scope Audit**を行う。見出し（H1-H3）、表、フロー、設定例、変更パターン、完了条件を「学習単位」として列挙し、各単位に `intro`、`representative example`、`full coverage` のいずれが必要かを決める。複数の独立した実装ループ（例: 最初の変更、知識基盤、大規模探索、UI・運用）があるかを明示する。
9. `coverage_matrix` を作る。各学習単位について、割当パート、スライドID、表示／口頭の伝達面、構造の保存方法、代表アーティファクト、最初の作業、完了条件を記録する。`full-equivalence` ではsource inventoryの全unitを一対一でcoverageへ置き、表・コード・設定・Mermaid・画像・チェックリストをテーマ名だけのカードへ縮約しない。入力が実装ガイドで、ユーザーが要約・入門と明示していない場合は、全ての主要見出しを `full coverage` と仮定する。
10. `Series Analysis And Split` に従い、単発かシリーズか、必要なら話数と各回の境界を判定する。dual-useではsupporting/reference知識をappendix/referenceへ移してlive時間を守れるか先に確認し、essentialな学習ループ自体が収まらない場合だけシリーズを優先する。
10a. 開発シナリオがある場合は、冒頭に利用者の困りごとと作りたいものを置き、技術構成は条件が判明してから扱う。前の段階で分かった条件を使い、なぜ次の判断が必要になったかが分かる順に、既存ページや新しい説明を割り付ける。補足に回す話題と本編で使う前提を区別する。
11. 詳細なページ原稿より先に、`references/story-map.md` の手順で `01-story.mmd` を書く。全体のテーマはその回の `story.core_claim` と同じ一文にする。本人の章立てに沿ってセクションごとに「全体の主張を伝えるために、ここで何を伝えるか」を決め、その下で各ページが担う具体例、根拠、判断を一つずつ決める。矢印は全体からセクション、セクションからページに引く。表紙から謝辞までの表示順は末端のページ番号と宣言順で示す。
11-0. `references/story-map.md` の「全体の流れを確かめる」に従い、セクションのテーマだけであらすじを再現する。次に各ページから親のテーマをたどり、Tipsの挿入で話が途切れる箇所、重複、前提の後出しを直す。ページごとの見積もりに質疑と予備を加え、枠内に収める。`scripts/story_map.py plan --map <01-story.mmd>` を実行する。
11-1. 確認済みの題材を `narrative.central_example` に保ち、図に沿って `narrative.flow` と `question_spine` を作る。`narrative.phase_order` の各phaseについて聴衆の問い、一文の答え、次の話題に移る一言、時間を記録する。これらは説明やノートを考える材料とし、図に問答や台詞の型を求めない。
11a. Demo phaseを採用した場合は `demo_runbook` に開始状態、3つ以上の操作と観測結果、終了状態、失敗時のfallbackを置く。Takeawayは発表内容の要点・結論を基本とし、phase名だけを理由に行動課題を追加しない。行動提案を採用する場合だけ `tomorrow_action` に時間枠、最初の操作、残る成果物、完了条件を置く。入力にないDemoを捏造しない。
11b. 30分以上または本編20枚超では、全スライドの順序と `flow_phase` を確定した後に `roadmap` を生成する。可視ラベルは内部のphase名をそのまま出さず、実際のページ群が答える具体的な節目にする。各項目へ連続した `slide_ids`、物理 `page_start` / `page_end`、`start_title` / `end_title` を保存し、道筋スライドの `content_model.data.steps` と一致させる。
11c. `section-faithful` ではスライド本文より先に `section_coverage.points` と各節スライドの `talk_track.beats` を作る。各beatへsource point、`delivery: spoken | visual` と投影面へ残す `visible_text` を置き、spokenのbeatだけに要点または台詞の `spoken_text` を置く。画面で伝わる情報に台詞を追加しない。補足・参照は `delivery_scope` で分ける。通常は一節一枚とし、複数節を一枚へ統合しない。長い一節だけ `split_reason` 付きで複数枚へ分けられる。記事順を保ち、時間内に収める短縮は `coverage: abridged` と `abridgement_note` に明示する。
12. `narrative-recompose` では `question_spine` と `narrative.flow` をスライドへ割り付ける。`section-faithful` では `talk_track` の後に、同じ節の `visible_text` とartifactだけからtitle、message、support、表示要素を作る。どちらのモードでも各ページに `speaker_cue` を置き、表示前後の聴衆状態、今回追加する説明の要点、見る対象を決める。接続が必要なページだけbridge・transitionを置く。v3は `speaker_notes.py` の `render_note` でノートを生成し、spokenのbeatだけをcuesまたはscriptへ対応させる。旧v2は従来の4行と全beatの台詞を保持する。表紙、自己紹介、Thanksを除く各スライドに `reader_context` と `connection_from_previous` を置く。
12a. `references/semantic-clarity.md` に従い `project.semantic_clarity_version: 1` と各ページの `semantic_clarity` を作る。タイトル、message、動作・判断・変更を述べる本文を原子節へ分け、文法上の主語、実際の行為者、変更・確認対象、述語を可視文へ明記する。「対象を確認する」「最初に作る」のように前ページや暗黙の「私たち」へ依存する文は、話者ノートで補わず投影面を直す。
13. `scripts/validate_knowledge_contract.py --story <01-story.yaml>`、`scripts/validate_semantic_clarity.py --story <01-story.yaml>`、`scripts/validate_talkability.py --story <01-story.yaml>`、`scripts/validate_spoken_notes.py --story <01-story.yaml>`、`scripts/validate_duration_floor.py --story <01-story.yaml>`、`scripts/validate_explanation_depth.py --story <01-story.yaml>`、`scripts/validate_roadmap.py --story <01-story.yaml>` を実行する。`section-faithful` ではさらに `scripts/validate_section_fidelity.py --manifest .lt-slide-work/source-sections.yaml --story <01-story.yaml>`、`full-equivalence` では `scripts/audit_content_equivalence.py --inventory .lt-slide-work/source-inventory.yaml --story .lt-slide-work/01-story.yaml --require-full-equivalence` を実行する。失敗時は成果物を次工程へ渡さず、未割当の節・source point・話す内容・可視要素、知識、出典、主語・行為者・変更対象、接続、時間、道筋を修正する。複数節の統合や枚数だけの追加で解決しない。
13a. 図の末端のページIDだけを `slides[].id` と合わせ、各ページの説明・ノート・時間を照合する。全体とセクションのノードは枚数にも時間にも加えない。図の参照とハッシュを `story_map` に保存し、単発・各パートで `scripts/story_map.py check --story <01-story.yaml> --require-contract` を実行する。旧資料の移行と図の手直しは `references/story-map.md` に従う。
14. 単発は `references/story-schema.md`、シリーズは `references/series-schema.md` に従って成果物を出力する。
15. 「一番伝えたいこと」を一文で示してから構成を提示する。シリーズなら分割理由・各回のゴール・話数も示す。確認済みブリーフの意図を維持していれば依頼済みの次工程へ進める。主題・結論・主要な順序・範囲を変更した場合はブリーフを更新して再確認を待つ。新規制作・全面改稿では `scripts/validate_narrative_brief.py --story <01-story.yaml> --require-contract --require-core-claim` を実行する。開発シナリオを扱う場合は `--require-development-scenario` を追加する。

## Series Analysis And Split

分割は「ページが多いから」ではなく、一回で目的の理解・判断に到達できるかで判定する。実行方法が目的の場合は独力で試せるかも確認する。まず単発を仮置きし、全体像・関係・代表例を本編に、必要な詳細を補足に残せるか確認する。本人の単発指定を勝手にシリーズへ変更しない。

- 次のいずれかが成立する場合は `decision: series` にする。複数の独立した実装ループがあり、一回に入れると各ループの具体例または完了条件を省く／複数の学習ゴールを一つの「明日からの一手」に絞れない／必要な説明とデモの見積りが指定時間を超える。
- `Source Scope Audit` で複数の独立した実装ループがあっても、それらが本編で実行方法まで教える必要のある内容かを先に確認する。主題の理解に必要なループが収まらない場合は分割を提案する。参照資料や補足の量だけで分割を強制しない。
- 単発を選ぶ前に、`coverage_matrix` の全ての `full coverage` 単位について、代表アーティファクト、最初の作業、完了条件がliveまたはappendixに残ることを確認する。dual-useではsupporting/referenceをappendixへ移せるが、essentialを概要だけに薄めない。
- `full-equivalence` ではsource inventoryの節、表、コード、設定、図、チェックリストごとに、liveで説明する時間と後読だけでよい項目を分ける。essentialなlive内容が指定時間に収まらない場合はシリーズ回数を増やす。省略は `approved_omissions` にユーザー承認と理由がある場合だけ許す。
- 分割数は、独立して完結する学習ゴールの最小数で決める。章数、入力ファイル数、既存スライド数を等分するための分割は禁止する。
- 各パートには、固有の今日のゴール、対象範囲、関係を理解できる説明と代表例、まとめを置く。実行方法が目的の回だけ最初の作業と完了条件を必須にする。前提がある場合は前回の要点を1枚以内で再導入する。
- 全ての `content_inventory` ID は `coverage` で少なくとも一つのパートに割り当てる。扱わない素材は理由を残す。
- 指定時間は各パートの上限である。予定時間は質疑と切替の余白を残し、抽象説明で時間を埋めてはならない。
- 同じ発表時間を指定しても、シリーズの各パートを同じ枚数にそろえてはならない。`target_slide_count` は、各回の学習ゴールを達成するために必要な代表サンプル、デモ、最初の作業、完了条件、まとめから個別に見積もる。同じ枚数になる場合も、内容量から独立して妥当と説明できる場合に限る。時間からの枚数目安は、枚数合わせや抽象説明の水増しに使わない。
- 各パートについて、phaseごとに必要な「問い／仕組み／代表例／読み解き／判断・制約／最初の作業／まとめ」を先に列挙し、その実在ブロック数からスライド列を作る。全パート共通の `PHASE_LENGTHS`、役割列、ページ別秒数列を先に作り、素材をそこへ埋め込んではならない。
- `target_slide_count` はスライド列が完成した後で実際のlive本編枚数から設定する。先に全パート同じtargetを置き、追加・削除・分割で合わせてはならない。
- 全パートでtarget、live本文のrole列、phase別枚数、ページ別秒数が同一なのに、割り当てたsource unit数またはevidence量が大きく異なる場合は機械的均等化とみなし、`validate_duration_floor.py` が失敗する。ユーザーが統一構成を明示した場合だけ、ルートの `series_analysis.uniform_structure_request.requested_by_user: true` と理由を残して例外にできる。
- 単発と判定した場合も、その理由と `part_count: 1` を `series_analysis` に残してよい。ただし既存互換の schema version 1 の単発ストーリーを壊さない。

## Ask Only What Is Missing

新規制作・全面改稿では以下を確認する。すでに本人が明示している項目は聞き直さない。

- **今回の発表で、聴衆に一番伝えたいことは何ですか？** 「一つだけ覚えて帰ってほしいことを、ご自身の言葉で教えてください」。言葉にしづらい場合は入力に即した候補を2〜3個示し、選択・書き換えを受け付ける。タイトル、指定した説明順、原稿の頻出語、過去の発表傾向だけから本人の結論を決めない。
- 発表時間または希望枚数
- 開発シナリオを扱い、設計が変わるほど利用範囲が曖昧なときだけ、例えば「一社の営業チーム向けですか、複数社が利用するサービスですか？」と聞く。確認済みの主張や流れは維持する。

公開先、Q&A、must-keep、out-of-scope、fact-check方針は、ユーザー指定または入力から合理的に判断できる場合は質問せず `request.assumptions` に残す。SpeakerDeck、YouTube、配布PDFが指定された場合は `delivery_profile: dual-use` とする。

次の場合だけ、カバレッジの意図も確認する。

- 入力が複数章の実装ガイド、または独立した実装ループを3つ以上含むのに、ユーザーが「入門」「要約」「全内容」のいずれかを指定していない場合: 「入門として代表例に絞るか、全内容をシリーズで扱うか」を確認する。

選択肢として提示する[時間から本編枚数を決める目安]:

- 5分: 6から10枚
- 10分: 8から14枚
- 15分: 10から18枚
- 20〜29分: 14から22枚
- 30分: 18から24枚を標準範囲とし、内容に応じて増減する

表紙、任意の自己紹介、サンクスはこの枚数に含めない。まとめは含める。

標準範囲は目標ではなく、話の役割から見積もるための警告目安である。`target_slide_count` はliveの問い、代表例、比較、実演、完了条件から決め、同じ時間だから同じ枚数へそろえない。目安未満でも秒数と説明密度が妥当なら許容し、枚数不足を抽象的な要約や空のスライドで埋めない。appendix/referenceは別に数える。

20分以上では枚数下限だけを満たしても合格にしない。`project.time_budget` の合計、各ページの説明時間、具体的なtalking points、投影面のvisible anchorsを設計し、`validate_explanation_depth.py` を通す。30分を30個の短文で埋める構成は不合格とする。

シリーズでは、この目安を各パートへ機械的に複製しない。各パートの `target_slide_count` と、その見積根拠をマニフェストの `slide_count_rationale` に残す。時間が余る場合は、具体例の比較、演習、質疑の余白に充て、説明のないスライドを足さない。

## Presenter Intake

自己紹介ページを入れるか必ず確認する。既存の `config/presenter.json` があれば「そのまま使う、編集する、自己紹介なし」を確認する。なければ、入れる場合だけ次を聞く。

- 表示名。ユーザーが名前の由来など短い補足を投影面に出したい場合は任意の `name_note`
- 1から2文の自己紹介
- SNSまたはWebサイトを載せるか。載せる場合はURLまたはアカウント
- 顔写真やアバター画像を使うか。使う場合は画像のパス
- QR画像を使うか。使う場合は画像のパスとラベル

必須情報は表示名と自己紹介だけだが、SNSまたはWebサイト、顔写真またはアバター、QR画像についても、使用有無をそれぞれ必ず確認する。ユーザーが初回回答で一部だけを提示した場合、未回答項目を「未指定」として処理せず、最大3件の質問にまとめて追加確認する。

ユーザーが「使わない」と回答した項目だけを不使用として確定する。画像を使わない場合は代替レイアウトを許可する。情報は永続設定として `config/presenter.json` に保存し、`.lt-slide-work/01-story.yaml` から `../config/presenter.json` で参照する。`.lt-slide-work/` や `output/` には保存しない。秘密情報は保存しない。自己紹介スライドの可視本文は `display_name`、ユーザーが明示した任意の `name_note`、`bio`、`links`、QRラベルと有効画像だけに限定し、登壇テーマの補足、意気込み、実績、結論を推測して追加しない。テーマへ戻す一言は `speaker_cue` / `spoken_note` に置き、投影面へ常設しない。

## 説明イメージの確認

構成確認は完成後ではなく詳細制作前に行う。`references/narrative-brief.md` の合意済み内容を、今回の `question_spine` と `narrative.flow` へ展開する。ブリーフは構成の合意、Storyは具体的なページの参照元として役割を分ける。

ユーザー自身のメモ、ブレインマップ、発話記録があれば、説明したい順、強調点、具体例、話さず画面に任せる部分を拾う。記事本文をそのまま台詞にしない。各ページの `speaker_cue.purpose` は「前ページに対して今回何を加えるか」にする。作成時は画面案とメモを一緒に通して読み、重複する定義・長い列挙・機械的な次ページ予告を削る。本人の実演がなければ「本人確認済み」としない。

複数工程の説明や既存資料の改稿では、`references/presentation-quality.md` の「ページの目的・所属工程・追加する説明」「名前より役割と動作を伝える」「修正後の接続・まとめの再確認」を適用する。何をするページか伝わらない指摘は、言い換えだけで済ませず目的と前後関係へ戻して直す。

## Presenter Style Profile

`config/slide-style-profile.md` は、過去資料から抽出した発表者固有の永続設定である。存在する場合だけ読み、内容を今回の事実より優先しない。

- `MUST` / `SHOULD` / `MAY` は、入力資料に対応する出来事または具体物がある場合だけ適用する。
- `MUST NOT` と Application Limits は必ず守る。会話的な見出し、感情ページ、記号を全ページへ広げない。
- `dimension: narrative` は順序・接続の候補として使い、`narrative.adaptation` と `avoid_when` を確認する。単一例の候補は「今回に合いそうな傾向」として提示し、固定テンプレートにしない。現在の希望と流れ指定を優先し、`pattern_uses` に採用・調整理由を残す。
- style profileのdensity、反復、低密度ページ比率は使えるが、本文・本編・各回・デッキ全体の最低枚数、目標枚数、固定枚数は使わない。ページ総数はスタイルではなく現在の学習内容の結果として決める。
- 実験・検証資料では、入力にある失敗、勘違い、途中結果を成功だけに圧縮しない。次の原因、再試行、注意点を追跡できる位置へ置く。
- `style_profile` には `data_file`、`status`（`applied` / `absent`）、`applied_rule_ids` を残す。`status: applied` でも、採用できるルールがない場合は空配列にする。

## Story Rules

- 原稿をそのまま貼り付けず、実際に話せる文へ変換する。`section-faithful` では先にsource pointを列挙し、短縮後もessential pointを `talk_track` から削らない。
- 初見者が知らない用語・略語・固有工程は、最初の登場で平易な定義、必要性、具体例をそろえる。聴衆が既知と明示していない知識を前提にしない。
- 表紙、自己紹介、Thanks以外の各スライドに `reader_context` と `connection_from_previous` を残す。タイトルの並びだけで因果を推測させない。
- 画面には文法上の主語、実際の行為者、変更・確認・判断の対象、述語、根拠、結論を残す。`speaker_cue` と `spoken_note` には前ページとの接続、実際に口にする説明、指差す具体物、次ページへ渡す一言を残す。主語や対象を話者ノートだけで補ってはならない。
- タイトルとmessageは `semantic_clarity` で必ず説明する。純粋な章ラベル・資料名・問いだけは `labels` と理由を使えるが、行為や状態を述べる文をラベル扱いにしない。複文は原子節へ分け、各節で「誰が・何を・どうする」を再構成できるようにする。
- ファイル、リポジトリ、仕様書が文法上の主語でも、実際の行為者が人やAIならその行為者を同じ可視文へ出す。「大規模リポジトリは文脈を選別する」のように、変更対象や情報源へ人の判断を割り当てない。
- `narrative-recompose` では記事や入力資料を素材として分解し、聴衆に伝わる順へ再配置する。`section-faithful` ではsource sectionの相対順序を変えず、複数節を一枚へ統合しない。
- `content_inventory` にはスライド化前の材料を残す。最低限、主要な事実、主張、手順、デモ候補、注意点を分類する。
- 技術資料として後から読まれることが想定される場合、`evidence_artifacts` に実在する表の列・代表行、フローの工程・入力・成果物・担当・完了条件、設定例、コマンド、ファイル名、変更パターンを保存する。原稿を貼り付けるのではなく、再現に必要な最小の具体性を残す。
- `evidence_artifacts` には `provided-image`、`table`、`code`、`config` を含められる。画像はパス・alt・意味、表は列と代表行、コードは言語と読める最小断片を持つ。
- 提供画像は、その画像が伝える関係・変化・実例が当該スライドの主張と一致する場合に再利用候補として優先する。採用しない場合は、`source_asset_inventory` に理由（重複、低解像度、比率不適合、正確なSVG/CSSへの置換など）を残す。
- `narrative.question_spine` を話の背骨、`narrative.flow` を素材の割当として使い分ける。各phaseは聴衆の問い、一文の答え、次phaseへの接続、時間、根拠を持つ。`narrative.phase_order` と同じ順序にし、記事種別に不要なphaseを追加しない。
- 記事種別が不明な短いLTだけ、タイトル、自己紹介、今日のゴール、Why、What、How、Demo、Takeaway、まとめ、Thanks をfallbackとして使う。記事入力では `knowledge-structure.md` のarchetypeを優先する。
- 発表時間が30分以上、または本編が20枚を超える場合は、「今日のゴール」の直後に説明順の一覧を必ず1枚置く。`narrative.phase_order` の値は内部分類に留め、可視ラベルは「判断できない理由」「変更箇所の対応表を作る」のように実際の後続ページを要約する。各項目は後続ページの連続範囲へ一対一で対応させ、ページ追加・削除・並べ替えのたびに再生成する。
- 今日のゴールは agenda ではなく、聴衆への約束として書く。「何を理解し、何を試せる状態になるか」を明示する。
- 実務手順、設定、設計資料、運用を扱う発表でも、翌営業日の作業課題を一律に追加しない。行動提案が目的に合う場合だけ、開始できる最小単位を具体化し、内容のまとめとは区別する。
- 複数の部品・領域・概念を扱う場合は、まず目的・全体像・関係・主題の境界を示し、その後に代表例へ進む。概念説明を実装チュートリアルへ変えない。実行方法が主題のHow/Demoでは、一つの代表例を入力・操作・成果物・完了条件まで通す。
- 入力の表、図、コード、設定は素材として追跡し、本編に全て出す義務とは区別する。各phaseの理解に必要な根拠を、関係図・代表例・比較等で示す。細かい実装は補足へ置けるが、内容保持指定に反する削除はしない。
- `support` は話の要約であり、表・フロー・設定例・チェックリストの代替にしてはならない。HowまたはDemoの各スライドには `evidence_artifact_ids` を割り当て、後工程が具体的なHTML要素を作れるようにする。
- 20分以上では、各本編スライドに `delivery` を置く。通常ページは `talking_points` 2件以上と `visible_anchors` 2件以上を持ち、タイトルやmessageの言い換えだけで埋めない。
- 20分以上では、問い／仕組み／代表例／読み解き／判断・制約を3〜6枚の説明ブロックとして組む。問いと短い結論だけを交互に置かない。
- `visible_anchors` は最終投影面に残す契約である。概念説明では具体的な役割・参照関係・判断の境界、実装説明ではファイル名・値・入出力・差分を使う。全ページへ識別子やコードを強制せず、話者ノートだけへ必要な説明を退避しない。
- 同じ証拠を複数ページで使う場合は、各ページで新しく読む `focus` または差分を決める。異なる主張に同一の図・表を無注釈で再掲しない。
- `narrative-recompose` では3秒で要点が読めるタイトルにする。`section-faithful` で見出しをそのまま使う指定がある場合は原見出しをtitleに保持し、3秒で読める中心主張はmessageに置く。
- 今日のゴール（何を伝えたいか）を序盤に出す。
- `narrative.phase_order` を理解順の参照元とする。順序を変更した場合は `narrative.flow` の `reason` に理由を残す。
- `narrative-recompose` の `slides` は `narrative.flow` の結果として作る。`section-faithful` の節スライドは `source-sections.yaml` と `talk_track` の結果として作り、`narrative.flow` は順序を変えずphaseを注釈する。各スライドに対応するphaseを `flow_phase` で示す。
- `target_slide_count` は初回生成時の固定値ではなく、現在のliveストーリーに必要な本編枚数を表す。説明の追加・分割・統合を行ったら、実際のlive本編枚数に必ず更新する。
- `target_slide_count` とlive本編枚数は、表紙、自己紹介、Thanksを除き、まとめを含めて一致させる。`appendix_slide_count` はappendix/referenceの物理枚数と一致させる。枚数目安だけを理由に次工程を止めない。
- dual-useではliveのrecap/thanks後にappendix/referenceを置いてよい。重要な定義、根拠、例外、判断条件をspoken-noteだけへ置かず、各ページに `knowledge_unit_ids`、`comprehension_check_ids`、`citation_ids` を残す。
- シリーズでは、全体の枚数を一つのパートに詰め込まない。各パートの `target_slide_count` はそのパートのlive本編枚数と一致させる。
- シリーズの `target_slide_count` はパートごとの内容量に応じて変えてよい。同じ値を採用する場合は、均等配分ではなく、各パートの `slide_count_rationale` が必要枚数を根拠付けていることを確認する。
- 全スライドに `speaker_cue` と `spoken_note` を付け、画面に載せない説明を分離する。`speaker_cue` は目的、表示前後の聴衆状態、そのまま話せる台本、指差し対象、次の一言を持つ。
- `spoken_note` は各ページ固有の四行形式にする。`橋渡し:`、`話す内容:`、`指差し:`、`次の一言:` を順に書き、`speaker_cue` と接続情報から生成する。「このページでは〜を確認します」のようなメタ説明、仮文言、全ページ共通の文、画面の単純な復唱を使わない。
- `section-faithful` では `talk_track` をSpoken Noteより先に作る。`話す内容:` からスライドを逆算し、スライド完成後に画面の説明としてノートを書き足す順序へ戻さない。
- 数値や最新情報には出典と確認日を残す。
- まとめは、発表した主要な内容・関係・結論を振り返るページにする。各要点を本文の説明へ対応付け、新しい課題・手順・時間枠を持ち込まない。「明日やること」は任意の行動提案として区別し、内容の要約を置き換えない。最後は `recap` と `thanks` を連続させる。

## Output

確認待ちでは質問と、必要な場合は `.lt-slide-work/00-narrative-brief.yaml` の未確定案までに留める。確認後は「一番伝えたいこと」を一文で示し、開発シナリオを扱う場合は作るものと相談から解決までの流れを添える。続いて編集用の `01-story.mmd`、`01-story.yaml`、本編時間、質疑、予備、補足枚数、未解決事項を提示する。シリーズではマニフェストと各回の図を提示する。後工程も依頼されていれば、確認済み範囲で02へ両ファイルを渡す。04で完成版の図と進行表を独立した `output/story.md` に出し、配布ZIPにも入れる。

## Quality Gate

- 3階層の図に全体のテーマが一つあり、各セクションにはその名前と伝える内容がある。表紙・自己紹介・謝辞を含む全本編ページが一つずつ親セクションを持つ。ページ番号・Story・ノートの説明順が一致し、補足を開かずに最後まで話せる。
- 開発シナリオでは工程名を隠して通読する。作るものと利用者の状況、各判断が必要になった理由、人が決めたこととAIに頼んだ作業、成果物の使い道、最初の困りごとが解消するかを確かめる場面が、同一の利用範囲でつながる。
- `story_map.py check --require-contract` に成功し、各ページの持ち時間が分かる。通し練習の実測と見積もりを区別する。

- 新規制作・全面改稿は確認済みの `narrative_brief` を持ち、確認済みの流れ・主題・対象範囲に沿っている。未指定時の提案を本人確認なしに採用していない。
- `presentation-quality.md` の全体像・関係・境界を満たし、補助資料が別の主題に見えない。情報保持と本編での詳細説明を混同していない。
- `story.core_claim` が本人の意図に沿う一文であり、何を根拠にしたかを確認記録からたどれる。導入で必要性が分かり、本文の具体例がその一文を支え、まとめで同じ結論に着地する。各ページに同じ一文を繰り返す必要はない。
- スタイルプロファイルがある場合は検証済みであり、`style_profile` に参照と採用ルールが追跡できる。プロファイルを理由に入力にない体験を追加していない。
- `content_inventory` があり、入力資料から抽出した素材と出典が追跡できる。
- 記事またはURL入力では `knowledge_units` が意味分類、重要度、前提、出典、割当スライドを持ち、`validate_knowledge_contract.py` が成功する。
- `full-equivalence` またはdual-useでは5〜10件の `comprehension_checks` があり、スライド本文だけで回答できる。
- dual-useでは可視出典ラベル、referenceスライド、`fact_ledger` があり、外部資料で更新した内容と未検証事項を区別できる。
- `source_asset_inventory` があり、入力の画像・表・コードブロック・設定例ごとに採否と理由が追跡できる。
- `Source Scope Audit` と `coverage_matrix` があり、主要見出し・実装ループごとに、入門要約か全内容か、割当パート、代表アーティファクト、最初の作業、完了条件が追跡できる。
- `narrative.question_spine` が `phase_order` と一致し、各phaseの聴衆の問い、答え、次への接続、時間が分かる。
- 一つの `central_example` が全体を通る。Demoを採用した場合は `demo_runbook`、行動提案を採用した場合だけ `tomorrow_action` が具体化されている。
- `narrative-recompose` では `slides` が `narrative.flow` から割り付けられている。`section-faithful` では全source sectionが順序どおり一枚以上へ割り当てられ、各節の `talk_track` から投影面が作られている。
- 技術・実務テーマのHow/Demoスライドに、少なくとも一つの `evidence_artifact_ids` がある。各アーティファクトは出典と、画面に載せる最小データを持つ。
- 全スライドの `message` が重複していない。
- ページ単位の分かりやすさと発表全体の流れを別々に確認する。各章の要点を順に読むと、冒頭から何が分かり、考え方や判断がどう変わって結論に至るかを説明できる。
- 画面用テキストと口頭説明が分離されている。
- 全スライドに `speaker_cue` と四行の `spoken_note` があり、後工程へ引き継げる。
- `validate_talkability.py --story <01-story.yaml>` と `validate_spoken_notes.py --story <01-story.yaml>` が成功する。ノートだけを順に読んでも、問い、答え、接続、実演、結論を再構成できる。
- `section-faithful` では `source-sections.yaml`、`section_coverage`、各節スライドの単一 `source_section_ids` と `talk_track` があり、`scripts/validate_section_fidelity.py --manifest .lt-slide-work/source-sections.yaml --story <01-story.yaml>` が成功する。
- `audience` に初見者の前提、初出で定義する用語、誤解しやすい前提が残っている。
- 表紙、自己紹介、Thanks以外の各スライドに `reader_context` と `connection_from_previous` があり、前ページからの接続と後読時の主語が追跡できる。
- `project.semantic_clarity_version: 1` があり、表紙・自己紹介・Thanksを除く各スライドのタイトル、message、動作を述べる本文が `semantic_clarity` に対応している。`scripts/validate_semantic_clarity.py --story <01-story.yaml>` が成功し、主語・行為者・変更対象を前ページやspoken-noteへ依存していない。
- 新しい用語・略語・抽象化は、平易な定義、必要性、具体例のいずれかを欠かしていない。
- 各 `spoken_note` が画面の単純な復唱や説明方法の説明ではなく、実際に口にする理由・具体例・判断を含み、画面上の指差し対象と次の一言を特定している。
- 全スライドに `flow_phase` がある。phaseに属さないスライドは空文字でよい。
- 自己紹介の採否が確定している。
- 自己紹介の可視本文が `config/presenter.json` の値だけで構成され、テーマ固有の結論や補足が混入していない。
- SNSまたはWebサイト、顔写真またはアバター、QR画像の使用有無がすべて明示回答で確定している。
- まとめの各要点が発表済みの本文へ対応し、主要な説明と結論を振り返れている。行動提案だけでまとめを代用していない。
- Takeawayは持ち帰る理解・判断を示す。行動提案を別途採用した場合は、具体的な操作・成果物・完了条件と必要な代表サンプルを確認する。
- 複数の構成要素を扱う発表では、主題に対する役割と関係を先に説明する。実装手順を教える場合に限り、代表例を開始から結果まで通すプレイブックと完了条件を確認する。
- 30分以上または本編20枚超の発表では、ゴール直後に説明順の一覧があり、`scripts/validate_roadmap.py --story <01-story.yaml>` が成功する。可視ラベルがphase名だけでなく、全 `slide_ids`・ページ範囲・先頭／末尾タイトルが実際のスライド列と一致している。
- `scripts/validate_duration_floor.py --story <01-story.yaml>` が成功する。シリーズは各パートが個別に成功する。
- 20分以上では `scripts/validate_explanation_depth.py --story <01-story.yaml>` が成功し、時間配分、ページ固有のtalking points、投影面のvisible anchors、低密度ページ比率が妥当である。
- シリーズ判定では、分割理由、分割数、各パートの独立した学習ゴール、入力素材のカバレッジがマニフェストにある。
- 単発判定では、`coverage_matrix` の全 `full coverage` 単位を本編または補足へ追跡できる。本編は指定時間内に目的の理解へ到達し、実行方法を教える部分には具体例と完了条件がある。
- シリーズでは、各パートの `target_slide_count` と `slide_count_rationale` があり、枚数が時間または話数で均等配分されていない。
- シリーズでは、全パート共通のphase長・role列・秒数列へ素材を流し込んでおらず、`scripts/validate_duration_floor.py --story <root-01-story.yaml>` の機械的均等化検査が成功する。
- シリーズの各パートが、単体で表紙、ゴール、関係の説明、代表例、まとめ、Thanksを持つ。最初の作業・完了条件は実行方法が目的の回に要求する。
