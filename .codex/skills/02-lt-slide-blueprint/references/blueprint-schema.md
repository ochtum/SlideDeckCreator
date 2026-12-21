# .lt-slide-work/02-blueprint.yaml schema

座標は1280x720の左上原点。ゾーンは `{x, y, w, h}` で表す。

Storyに `narrative_brief` があれば、同じ確認済みファイルを指す `data_file` と同じ `content_sha256` をトップレベルへ引き継ぐ。相対パスはBlueprintの場所に合わせる。形式・局所修正の旧資料との互換性は `../../01-lt-slide-story/references/narrative-brief.md` を参照する。

StoryとBlueprintは同じ作業ディレクトリで `01-story.mmd` を参照する。`story_map` は `data_file` と `content_sha256` の2項目だけを持つ。スライド上の `roadmap.items` は別に扱う。新規と移行済みのデッキは `story_map` を必須とする。未宣言の旧資料を局所修正する場合だけ移行を後回しにできる。公開時は01で既存の投影順と手編集したラベルの意図を保って旧図を3階層に移行し、02で継承・検証する。

Mermaidの `flowchart LR` では、全体・セクション・ページをそれぞれ独立した行に宣言する。矢印は所属を表す。`overall --> sec_xxx` と `sec_xxx --> s01` の2種類だけを別々の行に書く。

- `overall` は一つで、ラベルは `全体のテーマ：発表全体で伝える一文` とする。一文はその回の `story.core_claim` と一致させる。
- 各 `sec_xxx` は `overall` の子とし、`セクション名：そのセクションで伝える一文` を書く。各セクションに1枚以上の連続したページを割り当てる。
- ページは末端のノードだけを数える。表紙・自己紹介・謝辞を含む `live` の各ページを既存の `slide.id` で一度だけ宣言し、所属する一つのセクションからつなぐ。`物理ページ番号. セクション名：そのページで伝えること` の形式にし、親のセクション名を使う。内部の `role` や `flow_phase` の値に置き換えない。ページの宣言順と物理ページ番号を投影順に合わせる。`appendix` と `reference` は含めない。

Storyの `project.title`、`project.duration_minutes`、設定済みの `project.time_budget` を同じ値で引き継ぐ。全ページの `id`、`delivery_scope`、`title` を維持し、発表の長さを問わず全 `live` ページで `delivery.estimated_seconds` を継承する。次の例は2セクション、投影3ページに相当する。

```mermaid
flowchart LR
    overall["全体のテーマ：AIの質問を顧客との確認に使うと、曖昧な依頼を具体的な要件にできる"]
    sec_issue["問題提起：商談を共有する目的が分からないと、必要な情報を決められない"]
    sec_proposal["提案：質問表とモックを使い、顧客が次に取る行動を確かめる"]
    s01["1. 問題提起：「商談を共有したい」だけでは、担当者が休んだ日に何をすべきか分からない"]
    s02["2. 提案：AIと作った質問表で、誰がどんなときに困ったかを聞く"]
    s03["3. 提案：モックを顧客と試し、返信がなければ金曜に電話すると決める"]
    overall --> sec_issue
    overall --> sec_proposal
    sec_issue --> s01
    sec_proposal --> s02
    sec_proposal --> s03
```

```yaml
schema_version: 1
source_story: "./01-story.yaml"
story_map: # 01-story.yamlから同じ値を継承
  data_file: 01-story.mmd
  content_sha256: "<01で記録したSHA-256>"
design_system:
  id: trustworthy-blue
  version: 1.0.0
  registry: "../config/design-systems/registry.yaml"
roadmap: # Storyから変更せず引き継ぐ
  source: generated-from-slides
  slide_id: s04
  items:
    - phase: why
      label: "判断できない理由"
      summary: "コード外の知識と人・AIの境界"
      slide_ids: [s05, s06, s07, s08]
      page_start: 5
      page_end: 8
      start_title: "コードだけでは変更可否が分からない"
      end_title: "人とAIの担当境界を決める"
canvas:
  width: 1280
  height: 720
  safe_margin: 48
theme:
  style: business-tech
  colors:
    navy: "#001B4D"
    green: "#00A83B"
    blue: "#1D74E8"
    cyan: "#17B8C8"
    background: "#FFFFFF"
  typography:
    family: "system-ui, -apple-system, Segoe UI, Noto Sans JP, sans-serif"
    title_px: 66
    body_px: 30
slides:
  - id: s03
    source_unit_ids: ["implementation-section-001"]
    knowledge_unit_ids: [ku-001]
    comprehension_check_ids: [check-01]
    citation_ids: [ref-01]
    delivery_scope: live # live, appendix, reference
    role: conclusion
    reader_context: "このページだけを読む人のための前提"
    narrative_continuity:
      prior_state: "直前までに分かっていること"
      bridge: "このページが必要になる理由"
      next_question: "次ページが答える問い"
    phase_context:
      audience_question: "このphaseで聴衆が抱く問い"
      answer: "このphaseの一文回答"
      transition_to_next: "次phaseへ渡す一言"
    speaker_cue:
      purpose: "このページが発表全体で果たす役割"
      audience_state_before: "表示前の聴衆の理解・疑問"
      audience_state_after: "説明後に聴衆が言えること"
      script: "Storyから変更せず引き継ぐ台本"
      point_at: ["App.DefaultPageSize", "ProductService"]
      transition: "Storyから変更せず引き継ぐ次の一言"
    spoken_note: |-
      橋渡し: Storyから変更せず引き継ぐ
      話す内容: Storyから変更せず引き継ぐ
      指差し: App.DefaultPageSize / ProductService
      次の一言: Storyから変更せず引き継ぐ
    source_section_ids: ["article-a1b2c3-section-001"] # section-faithfulではStoryから変更せず一つだけ引き継ぐ
    talk_track: # section-faithfulではStoryから変更せず引き継ぐ
      source_section_id: "article-a1b2c3-section-001"
      beats:
        - point_id: "section-001-p01"
          spoken_text: "記事の節から作った、実際に話す一文です。"
          visible_text: "投影面へ残す同じ節の要点"
    delivery:
      mode: explain
      estimated_seconds: 75
      talking_points: ["設定値の読み取り経路", "変更前に確認する条件"]
      visible_anchors: ["App.DefaultPageSize", "ProductService"]
    layout: visual-right
    title: "今日の結論"
    message: "短い主張"
    representation_reason: "因果関係を文章より短時間で正確に読めるため"
    accuracy_constraints: ["矢印の向き", "ラベル", "出典 [1]"]
    text:
      bullets: []
      source_note: ""
    zones:
      title_zone: {x: 64, y: 78, w: 1152, h: 96}
      text_zone: {x: 64, y: 202, w: 500, h: 340}
      visual_zone: {x: 620, y: 190, w: 560, h: 350}
      conclusion_zone: {x: 160, y: 558, w: 960, h: 54}
      citation_zone: {x: 64, y: 624, w: 900, h: 24}
      footer_zone: {x: 48, y: 660, w: 1184, h: 44}
    typography:
      title_px: 66
      message_px: 44
      body_px: 30
      source_px: 18
    visual:
      kind: generated-image
      pattern: transformation
      asset_id: visual-s03
      visual_plan_id: plan-s04-impact
      source_asset_ids: [source-fig-01]
      aspect_ratio: "8:5"
      transparent_background: true
      embedded_text: false
      alt: "変化を示す抽象的な図解"
    animation:
      intent: "構造を先に見せ、最後に判断へ注目させる"
      family: structure # quiet-reveal, direction, structure, focus, decision
      selection:
        rule_id: content:implementation-playbook
        role: conclusion
        content_type: implementation-playbook
        phase_entry: false
        rationale: "作業対象を順に切り替え、最後の行動へ焦点を移す"
      entrance:
        - target: title
          preset: rise
          reason: "本文より先にタイトルを表示する"
          delay_ms: 0
      steps:
        - step: 1
          targets: [visual]
          preset: pop
          reason: "主役の具体物へ焦点を移す"
          target_presets: {visual: pop}
          target_reasons: {visual: "主役の具体物"}
        - step: 2
          targets: [conclusion]
          preset: stomp
          reason: "最終行動を確定する"
          target_presets: {conclusion: stomp}
          target_reasons: {conclusion: "最終行動"}
      sequence:
        mode: staged
        initial_targets: [title, message]
        ordered_targets: [visual, conclusion]
        completion_targets: [conclusion]
        order_basis: narrative
        spatial_fallback: z-flow
        coverage: all-meaningful-siblings
        max_steps: 2
    text_budget:
      title_max_chars: 24
      message_max_chars: 42
      bullets_max: 3
      bullet_max_chars: 24
    information_layers:
      glance: "短い主張"
      explanation: ["設定値の読み取り経路", "変更前に確認する条件"]
      reader_support: ["適用条件", "[1]"]
    notes: "実装上の注意"
    content_model:
      type: implementation-playbook # table, flow, implementation-playbook, checklist, code, config, comparison, file-map, hierarchy, timeline, chart, case-study
      variant: process # flow: process/causal/sequence/decision, comparison: split/table/matrix
      source_artifacts: [artifact-1]
      focus: "App.DefaultPageSize がどこで読まれるか"
      highlight: ["App.DefaultPageSize", "ProductService"]
      data:
        steps:
          - label: "題材選定"
            artifact: "変更候補リスト"
            owner: "人"
            done_when: "影響範囲を限定できる"
visual_assets:
  - asset_id: visual-s03
    slide_id: s03
    required: true
    output: "visuals/visual-s03.png"
```

`role: profile` は `zones` に `conclusion_zone` を持たず、`text.conclusion`、`text.bullets`、`text.details`、`text.anchor_labels` を空にする。可視本文は `config/presenter.json` をビルド時に直接描画し、Blueprintでテーマ固有メッセージを補わない。アニメーション対象は `title`、`avatar`、`profile`、`qr` と、JSONに任意の `name_note` がある場合の `name-note` だけとし、`conclusion` を含めない。

`visual.kind` は `none`, `css-component`, `inline-svg`, `generated-image`, `provided-image` から選ぶ。`generated-image` と `provided-image` は必ず `visual_assets` に列挙する。

全スライドに `speaker_cue` と `spoken_note` を置き、`01-story.yaml` の同じIDから内容を変更せず引き継ぐ。talkability v2では空文字を許可しない。

`flow_phase` を持つページは、`narrative.question_spine` の同じphaseから `audience_question`、`answer`、`transition_to_next` を `phase_context` へ変更せず引き継ぐ。

`delivery_scope`、`knowledge_unit_ids`、`comprehension_check_ids`、`citation_ids` はStoryから変更せず引き継ぐ。最終HTMLでは同じ値を `data-delivery-scope`、`data-knowledge-unit-ids`、`data-comprehension-check-ids`、`data-citation-ids` へ置く。dual-useの各 `citation_ids` は対応する可視ラベルを `text`、`content_model`、`visual.annotations`、`citation_zone` のいずれかへ持つ。

20分以上では `delivery` も同じIDのStoryから変更せず引き継ぐ。`visible_anchors` は `text`、`content_model`、`visual.annotations` のいずれかへ実際に配置する。同一の `content_model.data` を再利用するときは、ページごとに異なる `focus` と `highlight` を持たせる。

`reader_context` と `narrative_continuity` は `01-story.yaml` の同じIDから引き継ぐ。初見者に必要な定義・具体例は、`text` または非空の `content_model` に置く。`bridge` は投影面に常設する必要はないが、発表者ノートと発表者ビューで失われないようにする。

`speaker_cue.point_at` は `delivery.visible_anchors`、`text`、`content_model`、`visual.annotations` のいずれかに読める文字列として存在させる。生成画像内の不確かな文字、座標だけの「ここ」、実装されていないラベルは不可。

`project.authoring_mode: section-faithful` のStoryでは、各節スライドの `source_section_ids` と `talk_track` を同じIDのBlueprintへ変更せず引き継ぐ。`talk_track.beats[].visible_text` はtitle、message、`text`、`visual.annotations`、またはrendererが実際に描画する `content_model.data` / `focus` / `highlight` に存在させる。未知の補助キー、metadata、data属性だけに存在する文字列は投影面へ実装したものとみなさない。

`animation` の参照元は `motion-choreography.md` とする。最終HTMLへ `preset` を同名の `data-anim` として引き継ぎ、一律 `rise` へ正規化しない。本編20枚以上ではデッキ全体のpreset、family、step数、連続signatureの分布を検査する。
