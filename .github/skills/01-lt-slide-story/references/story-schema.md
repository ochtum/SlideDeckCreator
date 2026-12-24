# .lt-slide-work/01-story.yaml schema

これは単発デッキ、またはシリーズの各パート用の schema version 1 である。シリーズ全体を判定・分割する場合は、先に `series-schema.md` の schema version 2 マニフェストをルートの `01-story.yaml` に置き、ここで定義する形式を各 `parts/<part-id>/01-story.yaml` に使う。

次のキーをこの順で使う。YAML文字列は必要に応じて引用する。

新規制作、全面改稿、配布時は [story-map.md](story-map.md) に従う。下の既存v2例を使う場合も、同じ場所に `01-story.mmd` を作り、トップレベルへ次の参照を追加する。図の `overall` は `story.core_claim` と同じ一文、`sec_*` は各セクションで伝える一文とし、どちらも `slides` に数えない。末端だけを各 `live` ページの `id` に対応させ、ラベルは `1. セクション名：話す内容` の形式とする。番号は投影順で、セクション名は親と進行表に揃える。表紙、自己紹介、謝辞も含め全 `live` ページの `delivery.estimated_seconds` を設定する。

```yaml
story_map:
  data_file: 01-story.mmd
  content_sha256: "<story_map.py plan で確認した値>"
```

新規制作・全面改稿では `narrative-brief.md` の確認済みブリーフをトップレベルの `narrative_brief: {data_file: ./00-narrative-brief.yaml, content_sha256: <確認済みハッシュ>}` で参照する。シリーズのパートでは相対パスを `../../00-narrative-brief.yaml` とする。旧Storyの局所修正では省略できる。ブリーフをページ原稿の代わりにせず、同意済みの目的・範囲・順序を `narrative` と `slides` へ展開する。

一つのシステムの開発を追う場合は、[開発シナリオ](development-scenario.md)の確定後にページを割り付ける。`narrative.central_example` に同じ利用者・システム・困りごとを維持する。`narrative.flow[].reason` には前段の条件が次の検討を必要にした理由を、`slide_ids` には該当するページを残す。段階ごとのAIの作業、人の判断、成果物は該当ページの本文や図表で示す。

```yaml
schema_version: 1
project:
  title: "発表タイトル"
  subtitle: "任意"
  language: ja
  duration_minutes: 30
  delivery_profile: dual-use # live-only, dual-use
  publication_channels: [youtube, speakerdeck]
  authoring_mode: section-faithful # section-faithful, narrative-recompose
  content_fidelity: full-equivalence # overview, representative, full-equivalence
  knowledge_contract_version: 1 # 記事・URL入力では必須
  semantic_clarity_version: 1 # 可視文の主語・行為者・変更対象契約
  talkability_version: 2 # 以下は既存v2の完全例。新規作成はtalkability.mdのv3へ差し替える
  target_slide_count: 3
  appendix_slide_count: 1
  time_budget: # 20分以上で必須
    content_seconds: 1260
    demo_seconds: 300
    interaction_seconds: 120
    q_and_a_seconds: 0
    buffer_seconds: 120
  work_dir: "../.lt-slide-work"
  output_dir: "../output"
source:
  mode: markdown
  title: "元資料タイトル"
  document_types: [design, comparison]
  refs:
    - url: "https://example.com"
      checked_at: "YYYY-MM-DD"
      purpose: "数値の根拠"
request:
  must_keep: ["記事の主要な判断基準"]
  out_of_scope: []
  fact_check_policy: primary-sources # primary-sources, source-only, none
  assumptions:
    - field: prior_knowledge
      value: "一般的なWeb開発の基礎"
      reason: "対象読者の記述から補完"
source_section_manifest: "./source-sections.yaml" # section-faithful時に必須
section_scope: [] # シリーズの各パートでは、このパートが担当するsection idを順序どおり置く
section_coverage:
  - section_id: "article-a1b2c3-section-001"
    slide_ids: ["s04"]
    coverage: abridged # full, abridged, appendix, reference
    abridgement_note: "30分枠のため類似例を一つにまとめるが、判断と手順は残す"
    split_reason: "" # 一節を複数枚に分ける場合だけ具体的に書く
    points:
      - id: "section-001-p01"
        text: "節から抽出した、話すべき主張・手順・注意点"
        importance: essential # essential, supporting, reference
source_inventory: "./source-inventory.yaml"
coverage_matrix:
  - unit_id: "implementation-section-001"
    parts: ["part-01"]
    slide_ids: ["s04", "s05"]
    delivery_surfaces: [visible, spoken]
    preservation: explain # explain, example-preserved, structure-preserved, exact, reconstructed
    artifact_ids: []
    status: covered
approved_omissions: [] # ユーザーが範囲縮小を明示承認した場合だけ使用する
knowledge_units:
  - id: ku-001
    source_unit_ids: ["implementation-section-001"]
    type: claim # claim, definition, evidence, causal, comparison, procedure, example, caution, decision, reference
    statement: "入力から抽出した主張"
    importance: essential # essential, supporting, reference
    prerequisites: []
    artifact_ids: [artifact-1]
    citation_ids: [ref-01]
    slide_ids: [s01, s04, a01]
comprehension_checks:
  - id: check-01
    kind: explain # explain, distinguish, choose, apply, qualify
    prompt: "この主張が必要な理由を説明できるか"
    knowledge_unit_ids: [ku-001]
    slide_ids: [s01, s04, a01]
  - id: check-02
    kind: distinguish
    prompt: "似た概念との違いを説明できるか"
    knowledge_unit_ids: [ku-001]
    slide_ids: [s01, s04]
  - id: check-03
    kind: choose
    prompt: "この判断基準を使う場面を選べるか"
    knowledge_unit_ids: [ku-001]
    slide_ids: [s01, s04]
  - id: check-04
    kind: apply
    prompt: "自分の題材へ当てはめられるか"
    knowledge_unit_ids: [ku-001]
    slide_ids: [s01, s04]
  - id: check-05
    kind: qualify
    prompt: "適用条件と例外を言えるか"
    knowledge_unit_ids: [ku-001]
    slide_ids: [s01, s04]
citations:
  - id: ref-01
    label: "[1]"
    title: "一次資料名"
    publisher: "発行元"
    url: "https://example.com"
    checked_at: "YYYY-MM-DD"
fact_ledger:
  - knowledge_unit_id: ku-001
    status: verified # source-stated, verified, updated, unverified
    citation_ids: [ref-01]
    note: "記事の主張を一次資料で確認"
source_asset_inventory:
  - asset_id: source-fig-01
    kind: provided-image # provided-image, table, code, config, flow
    source_ref: "input/diagram.png"
    meaning: "変更範囲の関係"
    usage_rights: reference-only # provided-for-reuse, reference-only, unknown
    decision: adopt # adopt, replace, omit
    decision_reason: "関係性を説明する主役なのでSVGへ再構成する"
visual_plan:
  - plan_id: plan-s04-impact
    slide_id: s04
    need: required # required, optional, none
    purpose: "変更範囲の関係を一目で示す"
    source_asset_ids: [source-fig-01]
    implementation: inline-svg # provided-image, inline-svg, html-table, html-code, generated-image, none
    decision_reason: "文字と矢印の正確さを保つため"
    status: planned # planned, resolved, blocked
roadmap: # 30分以上または本編20枚超で必須。slides確定後に生成する
  source: generated-from-slides
  slide_id: s04
  items:
    - phase: why # 内部分類。これだけを可視ラベルにしない
      label: "判断できない理由"
      summary: "コード外の知識と人・AIの境界"
      slide_ids: [s05, s06, s07, s08]
      page_start: 5
      page_end: 8
      start_title: "コードだけでは変更可否が分からない"
      end_title: "人とAIの担当境界を決める"
content_inventory:
  evidence_artifacts:
    - id: artifact-1
      type: table # table, flow, checklist, code, config, comparison, file-map
      title: "設定キー対応表"
      source_items: [fact-1, step-1]
      evidence_refs: []
      payload:
        columns: ["設定キー", "使用箇所", "変更条件"]
        rows:
          - ["App.DefaultPageSize", "ProductService", "影響確認後に変更"]
  facts:
    - id: fact-1
      text: "入力から抽出した事実"
      evidence_refs: []
  claims:
    - id: claim-1
      text: "入力から抽出した主張"
      evidence_refs: []
  procedures:
    - id: step-1
      text: "入力から抽出した手順"
      evidence_refs: []
  demo_candidates:
    - id: demo-1
      text: "実演できる内容"
      evidence_refs: []
  cautions:
    - id: caution-1
      text: "注意点や制約"
      evidence_refs: []
audience:
  profile: "想定聴衆"
  prior_knowledge: "前提知識"
  first_time_listener: "初見者が置かれた具体的な状況"
  known_terms: ["既知としてよい用語"]
  terms_to_define:
    - term: "初出の用語"
      plain_definition: "平易な一言の定義"
      example: "身近な具体例"
  misconceptions: ["避けるべき誤解"]
  desired_action: "発表後の最初の一手"
story:
  core_claim: "確認したintent.core_claimと同じ一文。シリーズではその回で伝える一文"
  tension: "聴衆が抱える問題"
  resolution: "発表が示す解決"
  tone: business-tech
narrative:
  goal: "聴衆が何を理解し、何を試せる状態になるか"
  archetype: problem-explanation-application
  phase_order: [why, what, how, demo, takeaway]
  central_example: "最初から最後まで追う一つの具体例"
  opening_problem: "冒頭で聴衆が自分事として認識する困りごと"
  final_change: "終了時に聴衆ができるようになる変化"
  framing_seconds: 120
  omitted_phases: []
  question_spine:
    - phase: why
      audience_question: "なぜ必要なのか？"
      answer: "Whyを聞き終えた時の一文回答"
      transition_to_next: "では、解決策の正体を見ます。"
      time_seconds: 240
      source_items: [fact-1]
    - phase: what
      audience_question: "解決策は何なのか？"
      answer: "Whatを聞き終えた時の一文回答"
      transition_to_next: "正体が分かったので、使い方へ進みます。"
      time_seconds: 300
      source_items: [claim-1]
    - phase: how
      audience_question: "どう使い始めるのか？"
      answer: "Howを聞き終えた時の一文回答"
      transition_to_next: "手順が本当に動くか、同じ例で実演します。"
      time_seconds: 480
      source_items: [step-1]
    - phase: demo
      audience_question: "実際に何が起きるのか？"
      answer: "観測できる結果を含む一文回答"
      transition_to_next: "実演で見えた変化を含めて、今日の要点を振り返ります。"
      time_seconds: 360
      source_items: [demo-1]
    - phase: takeaway
      audience_question: "今日の説明から何が分かったのか？"
      answer: "本文で説明した要点と結論を結び直す一文回答"
      transition_to_next: "最後に、発表全体で伝えたかった結論へ戻ります。"
      time_seconds: 180
      source_items: [caution-1]
  flow:
    - phase: why
      purpose: "なぜこの話を聞く必要があるか"
      key_message: "Whyの中心メッセージ"
      source_items:
        - fact-1
      reason: ""
    - phase: what
      purpose: "それは何か"
      key_message: "Whatの中心メッセージ"
      source_items:
        - claim-1
      reason: ""
    - phase: how
      purpose: "どう使うか"
      key_message: "Howの中心メッセージ"
      source_items:
        - step-1
      reason: ""
    - phase: demo
      purpose: "実際に見せる"
      key_message: "Demoの中心メッセージ"
      source_items:
        - demo-1
      reason: ""
    - phase: takeaway
      purpose: "発表した内容の要点と結論を振り返る"
      key_message: "Takeawayの中心メッセージ"
      source_items:
        - caution-1
      reason: ""
demo_runbook:
  starting_state: "対象ファイルと実行前の値が画面に見えている"
  steps:
    - action: "対象ファイルの設定値を一つ変更する"
      visible_result: "差分表示に変更前後の値が一行ずつ現れる"
      talk_line: "変更は一か所だけです。まず差分を見てください。"
    - action: "検証コマンドを実行する"
      visible_result: "対象テスト名と成功件数が端末に表示される"
      talk_line: "次に、この変更へ直接関係する検証だけを実行します。"
    - action: "完了条件と実行結果を照合する"
      visible_result: "チェック項目が未完了から完了へ変わる"
      talk_line: "出力があるだけでなく、最初に決めた完了条件へ戻ります。"
  end_state: "差分、検証結果、完了条件の三つが同じ画面で追える"
  fallback: "同じ操作の差分画像と実行ログを順に表示する"
  source_items: [demo-1]
tomorrow_action: # 任意。行動提案を採用する場合の例であり、通常のまとめでは省略する
  timebox: "15分"
  action: "自分の題材で最小の変更候補を一件書き出す"
  artifact: "変更候補、確認方法、完了条件を持つ一枚のメモ"
  done_when: "別の人がメモだけで実行前の判断を説明できる"
  first_step: "作業中のリポジトリで最近触ったファイルを一つ開く"
presenter:
  include: true
  data_file: "../config/presenter.json"
design_system:
  id: trustworthy-blue
  version: 1.0.0
  registry: "../config/design-systems/registry.yaml"
style_profile:
  data_file: "../config/slide-style-profile.md"
  status: applied # applied, absent
  applied_rule_ids: [experiment-turn]
slides:
  - id: s01
    role: cover
    delivery_scope: live # live, appendix, reference
    flow_phase: ""
    title: "短いタイトル"
    message: "この1枚で伝える唯一のこと"
    support:
      - "補助点は最大3つ"
    evidence_refs: []
    evidence_artifact_ids: [artifact-1]
    source_unit_ids: ["implementation-section-001"]
    knowledge_unit_ids: [ku-001]
    comprehension_check_ids: [check-01, check-02, check-03, check-04, check-05]
    citation_ids: [ref-01]
    information_layers:
      glance: "登壇中に短時間で把握する主張"
      explanation: ["主張を理解するための理由または具体例"]
      reader_support: ["適用条件と出典 [1]"]
    reader_context: "このページだけを読む人のための前提"
    connection_from_previous:
      prior_state: "直前までに分かっていること"
      bridge: "このページが次に必要になる理由"
    delivery: # 20分以上で必須
      mode: explain # explain, demo, interaction, transition, recap
      estimated_seconds: 60
      talking_points:
        - "画面には収めないが、このページで必ず説明する仕組み"
        - "代表例のどこを見て何を判断するか"
      visible_anchors:
        - "App.DefaultPageSize"
        - "影響確認後に変更"
    speaker_cue:
      purpose: "このページが発表全体で果たす役割"
      audience_state_before: "表示前に聴衆が分からないこと"
      audience_state_after: "説明後に聴衆が言えること"
      script: "そのまま話せる自然な複数文の説明。理由、具体例、判断を含める。"
      point_at: ["App.DefaultPageSize", "影響確認後に変更"]
      transition: "このページの最後に言って次へ渡す一文"
    spoken_note: |-
      橋渡し: このページが次に必要になる理由
      話す内容: そのまま話せる自然な複数文の説明。理由、具体例、判断を含める。
      指差し: App.DefaultPageSize / 影響確認後に変更
      次の一言: このページの最後に言って次へ渡す一文
  - id: s02
    role: profile
    delivery_scope: live
    flow_phase: ""
    title: "自己紹介"
    message: "presenter.jsonのbioと同じ文字列"
    support: ["presenter.jsonのdisplay_name", "presenter.jsonの任意name_note", "presenter.jsonのbio", "presenter.jsonのlinks"]
    evidence_refs: []
    spoken_note: ""
  - id: s03
    role: goal
    delivery_scope: live
    flow_phase: ""
    title: "今日のゴール"
    message: "聴衆が最初の変更候補を説明できる"
    support: []
    evidence_refs: []
    semantic_clarity:
      status: required
      claims:
        - surface: message
          surface_text: "聴衆が最初の変更候補を説明できる"
          clause: "聴衆が最初の変更候補を説明できる"
          kind: action
          subject: "聴衆"
          actor: "聴衆"
          actor_kind: human
          target: "最初の変更候補"
          predicate: "説明できる"
          not_applicable: []
      labels:
        - surface: title
          surface_text: "今日のゴール"
          reason: "ページの役割を示す章ラベルで、行為や状態を主張しないため"
    spoken_note: ""
  - id: s04
    role: problem
    delivery_scope: live
    flow_phase: why
    title: "変更担当者が判断根拠を確認する"
    message: "変更担当者が一次資料の判断条件を確認する"
    support: ["変更担当者が判断条件を一次資料で確認する [1]"]
    evidence_refs: []
    source_section_ids: ["article-a1b2c3-section-001"] # section-faithfulでは一つだけ
    source_unit_ids: ["implementation-section-001"]
    knowledge_unit_ids: [ku-001]
    comprehension_check_ids: [check-01, check-02, check-03, check-04, check-05]
    citation_ids: [ref-01]
    information_layers:
      glance: "このページの中心主張"
      explanation: ["理由と具体例"]
      reader_support: ["適用条件と出典 [1]"]
    semantic_clarity:
      status: required
      claims:
        - surface: title
          surface_text: "変更担当者が判断根拠を確認する"
          clause: "変更担当者が判断根拠を確認する"
          kind: action # action, change, decision, definition, state
          subject: "変更担当者"
          actor: "変更担当者"
          actor_kind: human # human, ai, tool, process, organization, system, not-applicable
          target: "判断根拠"
          predicate: "確認する"
          not_applicable: []
        - surface: message
          surface_text: "変更担当者が一次資料の判断条件を確認する"
          clause: "変更担当者が一次資料の判断条件を確認する"
          kind: action
          subject: "変更担当者"
          actor: "変更担当者"
          actor_kind: human
          target: "一次資料の判断条件"
          predicate: "確認する"
          not_applicable: []
        - surface: body
          surface_text: "変更担当者が判断条件を一次資料で確認する [1]"
          clause: "変更担当者が判断条件を一次資料で確認する"
          kind: action
          subject: "変更担当者"
          actor: "変更担当者"
          actor_kind: human
          target: "判断条件"
          predicate: "確認する"
          not_applicable: []
      labels: []
    talk_track: # section-faithfulではスライド本文より先に作る
      source_section_id: "article-a1b2c3-section-001"
      beats:
        - point_id: "section-001-p01"
          spoken_text: "変更担当者は、一次資料にある判断条件を実装前に確認します。"
          visible_text: "変更担当者が一次資料の判断条件を確認する"
    spoken_note: ""
  - id: s99
    role: recap
    delivery_scope: live
    flow_phase: takeaway
    title: "まとめ"
    message: "変更担当者が最初の変更候補を選べる"
    support:
      - "要点1"
      - "要点2"
      - "要点3"
    evidence_refs: []
    semantic_clarity:
      status: required
      claims:
        - surface: message
          surface_text: "変更担当者が最初の変更候補を選べる"
          clause: "変更担当者が最初の変更候補を選べる"
          kind: decision
          subject: "変更担当者"
          actor: "変更担当者"
          actor_kind: human
          target: "最初の変更候補"
          predicate: "選べる"
          not_applicable: []
      labels:
        - surface: title
          surface_text: "まとめ"
          reason: "ページの役割を示す章ラベルで、行為や状態を主張しないため"
    spoken_note: ""
  - id: s100
    role: thanks
    delivery_scope: live
    flow_phase: ""
    title: "Thank you"
    message: "終了"
    support: []
    evidence_refs: []
    spoken_note: ""
  - id: a01
    role: evidence
    delivery_scope: appendix
    flow_phase: ""
    title: "補足: 完全な比較条件"
    message: "後読者が完全な比較条件を確認できる"
    support: ["完全条件の出典 [1]"]
    evidence_refs: []
    knowledge_unit_ids: [ku-001]
    comprehension_check_ids: [check-01]
    citation_ids: [ref-01]
    reader_context: "本編の主張を詳しく確認する補足"
    connection_from_previous:
      prior_state: "本編は終了している"
      bridge: "後読用の詳細へ進む"
    semantic_clarity:
      status: required
      claims:
        - surface: message
          surface_text: "後読者が完全な比較条件を確認できる"
          clause: "後読者が完全な比較条件を確認できる"
          kind: action
          subject: "後読者"
          actor: "後読者"
          actor_kind: human
          target: "完全な比較条件"
          predicate: "確認できる"
          not_applicable: []
      labels:
        - surface: title
          surface_text: "補足: 完全な比較条件"
          reason: "補足資料の名称を示すラベルで、行為や状態を主張しないため"
    speaker_cue:
      purpose: "質疑または後読時に比較条件を確認できるようにする"
      audience_state_before: "本編の主張は分かるが詳細条件は見えていない"
      audience_state_after: "必要な条件と出典を自分で確認できる"
      script: "本編で省略した条件を、この比較表から確認できます。必要な項目だけ参照してください。"
      point_at: ["完全な比較条件"]
      transition: "必要な項目だけ参照してください。"
    spoken_note: |-
      橋渡し: 質疑または後読時だけ開く補足です。
      話す内容: 本編で省略した条件を、この比較表から確認できます。
      指差し: 完全な比較条件
      次の一言: 必要な項目だけ参照してください。
open_questions: []
```

`roadmap.items` は後続のphase付きスライドを順序どおり、重複も欠落もなく覆う。各項目の `slide_ids` は連続していなければならず、`page_start` / `page_end` は `slides` の物理位置、`start_title` / `end_title` は範囲の実タイトルと一致させる。道筋スライド自身の `content_model.data.steps` には同じitemsをそのまま置く。ページ追加・削除・並べ替え後は手修正ではなく `slides` から再生成する。

`demo_runbook` と `tomorrow_action` を使う場合は `narrative` の直後に置く。形式と記述基準は `talkability.md` を参照元とする。`phase_order` にDemoがある場合だけ `demo_runbook` を必須にする。`tomorrow_action` は行動提案を採用する場合だけ設定し、通常のまとめには要求しない。

`role` は `cover`, `profile`, `goal`, `conclusion`, `problem`, `comparison`, `list`, `flow`, `matrix`, `evidence`, `action`, `demo`, `recap`, `thanks` から選ぶ。自己紹介なしの場合は `profile` を省く。

`role: profile` の投影面は `presenter.data_file` の `display_name`、ユーザーが明示した任意の `name_note`、`bio`、全 `links`、QRラベル、使用を許可された画像だけを表示する。発表テーマに合わせた結論帯、補足コピー、実績、意気込みをStoryから追加しない。テーマへの橋渡しは `speaker_cue.script` と `spoken_note` にだけ置く。

`project.target_slide_count` は `delivery_scope: live` の本編だけを数える。`cover`、`profile`、`thanks` は除き、`recap` は含める。`appendix_slide_count` はappendixとreferenceの物理枚数を表す。時間別枚数は警告用の安全目安であり、秒数、説明密度、具体例、実演、完了条件から必要枚数を決める。`scripts/validate_duration_floor.py --story <01-story.yaml>` はtargetとの一致を検証し、目安未満だけを理由に内容のないページを足さない。

20分以上では `project.time_budget` と各live本編スライドの `delivery` を必須とする。time budgetはQ&Aとbufferを含めて発表枠と一致し、liveスライドの `estimated_seconds` 合計はQ&Aとbufferを除いた秒数と一致させる。appendix/referenceは時間合計から除外する。通常ページは具体的な `talking_points` と、最終HTMLで読める `visible_anchors` を各2件以上持つ。詳細は `explanation-depth.md` に従い、`scripts/validate_explanation_depth.py --story <01-story.yaml>` が成功するまで次工程へ渡さない。

新規作成は `project.talkability_version: 3` とし、`talkability.md` のcue/script/hybrid形式を使う。上のv2例は互換性の参照用であり、新規ノートへ四行・文字数条件を持ち込まない。20分以上は `narrative.question_spine` も必須とする。`question_spine` は `narrative.phase_order` と一致させる。Demo phaseを含む場合だけ `demo_runbook` を必須にし、記事種別にない実演を捏造しない。Takeawayは発表内容の要点・結論を基本とし、任意の行動提案を採用した場合だけ `tomorrow_action` を設定する。詳細は `talkability.md` に従い、`scripts/validate_talkability.py --story <01-story.yaml>` が成功するまで次工程へ渡さない。

`flow_phase` は `narrative.phase_order` の値から選ぶ。`phase_order` がない旧Storyだけ `why`, `what`, `how`, `demo`, `takeaway` を使う。表紙、自己紹介、今日のゴール、サンクス、appendix、referenceは空文字にできる。`recap` は新情報を持ち込まない。

`reader_context` は後から一枚だけを読む人に必要な前提または現在地を短く記録する。`connection_from_previous.prior_state` と `bridge` は前ページからの論理的接続を記録する。表紙、自己紹介、Thanksは空文字または省略してよいが、その他のスライドでもv3のbridgeは必要なときだけ指定する。設計用のprior_stateは保持する。

`project.authoring_mode` は、完成記事の節構造を保つ `section-faithful` と、トピック・メモ・複数資料から発表向けの新しい順序を作る `narrative-recompose` のいずれかとする。`section-faithful` では `source_section_manifest`、`section_coverage`、節スライドの `source_section_ids` と `talk_track` を必須とする。通常は一節一枚で、複数節を一枚へ統合しない。一節を複数枚へ分ける場合だけ `split_reason` を使う。v3のbeatはdeliveryでspoken/visualを分け、spoken_textは話すbeatだけをcuesまたはscriptへ含める。旧v2では全spoken_textをscriptとノートに含める。`visible_text` はStory、Blueprint、HTMLの実際の描画面へ残す。詳細は `section-faithful.md` と `scripts/validate_section_fidelity.py` を参照元とする。

`semantic_clarity_version: 1` では `semantic-clarity.md` に従い、表紙、自己紹介、Thanksを除く各スライドに `semantic_clarity` を必須とする。`title` と `message` はclaimまたは正当なlabelへ一対一で対応させ、動作・変更・判断を述べる本文もclaimへ含める。`action`、`change`、`decision` は主語、行為者、対象、述語を同じ可視原子節へ明記する。`definition` と `state` で行為者または対象が存在しない場合だけ `not_applicable` を使う。reference専用ページは書誌情報だけを表示し主張を持たない場合に限り `status: exempt` と具体的な理由を使える。`scripts/validate_semantic_clarity.py --story <01-story.yaml>` が成功するまで後工程へ渡さない。

`omitted_phases` は標準phaseを省略した場合だけ `{phase, reason}` で記録する。省略がなければ空配列にする。

`style_profile` は `config/slide-style-profile.md` がある場合だけそのルールを参照したことを記録する。スタイルを理由に入力にない体験を追加しない。ファイルがない場合は `data_file` を残して `status: absent`、`applied_rule_ids: []` とする。

`full-equivalence` では `source_inventory`、`coverage_matrix`、`approved_omissions`、各スライドの `source_unit_ids` が必須である。参照元は `content-equivalence.md` とし、表・コード・設定・図などの構造化unitには `artifact_ids` と構造保存方法を必ず指定する。

`knowledge_contract_version: 1` では `knowledge-structure.md` に従い、`knowledge_units`、`comprehension_checks`、各スライドの意味IDを必須とする。`delivery_profile: dual-use` ではさらに `dual-use-publication.md` に従い、live末尾のrecap/thanks後へappendix/referenceを置ける。可視出典ラベルを `spoken_note` や `data-*` 属性だけへ退避しない。
