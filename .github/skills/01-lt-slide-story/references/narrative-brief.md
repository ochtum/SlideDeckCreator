# 詳細制作前の話の流れ確認

## 最初に一番伝えたいことを確かめる

本人の依頼や回答、使用を指定された結論から、発表の中心になる一文を探す。次の三つを分けて考える。

| 項目 | 意味 | 記入例 |
| --- | --- | --- |
| `intent.topic` | 扱う題材 | AIを使った要件定義と基本設計 |
| `intent.core_claim` | 本人が一番伝えたいこと | AIで下書きにかかる時間を減らし、その時間を顧客との要件の確認に使おう。 |
| `intent.goal` | 聴衆が聞いた後に理解・判断できること | 顧客と確認した条件を基本設計書に反映する手順が分かる。 |

- 一文が明示されているときは、本人の言葉を優先して構成の先頭に示す。同じ質問を繰り返さない。
- 題材や話す順しか分からないときは「今回の発表で、聴衆に一番伝えたいことは何ですか？」と聞く。主張が複数あり優先順位が不明なら、本人の表現で候補を挙げて選べるようにする。回答待ちの間、既存の合意やStoryを置き換えない。
- 本人から提案を求められたら、原稿に基づく一文を構成案と一緒に示す。案をそのまま本人の意見と扱わない。採用された一文の根拠と話す順の指定・採用を `confirmation.evidence` に記録する。確認はまとめて行ってよい。

## 一つのシステムの開発を追う発表

[開発シナリオの決め方](development-scenario.md)に従い、`intent.development_scenario` と既存の `intent.beats` を使って、利用者の困りごとから各判断が必要になる流れを決める。利用範囲などで設計の選択肢が変わる場合は、未決の点だけを先に聞く。本人が指定した順序や回答済みの内容は引き継ぐ。

## いつ止まり、いつ進めるか

新規制作・構成の全面改稿では、記事の棚卸しと候補作りの後、ページ割り・詳細ノート・Blueprint・HTMLを作る**前**に実施する。確認待ちでも素材の読解はできるが、未承認案を完成品へ展開しない。

1. 本人が「この話の流れで進めたい」と明示したアウトラインがあれば、その意図と相対順序を使う。記事の見出しがあるだけでは明示アウトラインとみなさない。一番伝えたいことと順番が明らかで、判断を変える未決の前提もなければ手順4へ進む。順番だけが指定済みなら、先に伝えたいことを聞き、回答を既存の順番に反映する。
2. 流れがなければ、一番伝えたいこと、聴衆のゴール、主題／参照範囲／対象外、説明順、主要な関係、代表例、本編と補足の分け方を簡潔に提示する。profileがあれば適用条件の合う構成パターンを提案に使い、rule IDと採用・調整理由を保存する。なければ目的から組み立てる。
3. 提案した場合は「この内容と順番で進めてよいですか」と確認し、`confirmation.status: pending` で回答を待つ。無回答、修正依頼がないこと、後工程までの一括依頼を承認とみなさない。
4. 明示的な採用・修正回答後に `confirmed` とする。提示済み案への「その内容で進めて」も有効。本人の使用指定済みアウトラインなら `source: user-provided-flow`、提案への同意なら `source: explicit-approval` とし、依頼・回答の短い抜粋か位置を記録する。
5. 主題、結論、主な順序、対象範囲を変えるときはrevisionを上げて再確認する。誤字、見出しの言い換え、意図を変えない分割・図解化・例の短縮では再確認しない。使用指定済みアウトラインへ意味のある新しい主張・例・範囲を補う場合も確認する。

現在の流れ指定 > 現在の希望 > 条件に合うprofile > 一般的な構成案、の順で扱う。プロファイル採用は必須でない。流れ指定は記事順保持とは別であり、それだけで `section-faithful` に変更しない。両指定が衝突する場合は確認する。

## ブリーフ形式

`.lt-slide-work/00-narrative-brief.yaml` を制作開始時の合意として保存する。確認前に既存Storyを上書きしない。確認後のページ内容の参照元は引き続きStoryであり、このファイルを第二のスライド原稿にしない。

```yaml
schema_version: 1
revision: 1
intent:
  topic: 扱う題材
  core_claim: 本人がこの発表で一番伝えたいことを一文で
  audience: 想定聴衆と既知の範囲
  goal: 聴衆が持ち帰る理解・判断
  scope:
    main: [主に説明すること]
    supporting: [判断材料として参照すること]
    out_of_scope: [今回は説明しないこと]
  beats:
    - id: context
      purpose: 聴衆の困りごとを共有する
      message: この発表で解く問題
    - id: proposal
      purpose: 問題への答えを示す
      message: 提案の目的と関係
    - id: recap
      purpose: 発表した内容と結論を回収する
      message: 冒頭の問題に対する理解
  relationships:
    - from: 参照資料
      to: 判断する担当者
      label: 判断材料を提供する
  relationship_note: "" # 関係の図示が不要ならrelationshipsを[]にし理由を記録
  abstraction: "目的と全体像→関係→代表例。詳細実装は補足"
  examples: [入力にある代表例] # なければ[]。事実・経験を捏造しない
  detail_placement: "理解に必須の例は本編、コマンド詳細は補足に保存"
  pattern_uses:
    - id: profileのルールID
      reason: 今回合う理由と変更する部分
confirmation:
  status: pending # pending, confirmed
  source: null # user-provided-flow, explicit-approval
  evidence: null # 中心の一文と順序について、本人の指定・回答の位置または短い抜粋
  content_sha256: null
```

必須のbeat数や章名をテンプレートに固定しない。`supporting` / `out_of_scope` / `pattern_uses` / `examples` は必要なければ空配列でよい。
開発シナリオでは該当する段階に `trigger`・`output` と、AIを使う段階の `ai_role` を追記する。題材、利用範囲と各段階は `intent` に含まれ、既存の確認記録と同じハッシュで引き継ぐ。

## 検証と引き継ぎ

`scripts/validate_narrative_brief.py --brief <brief.yaml> --require-core-claim` は提案の形式と中心の一文の有無を検証する。確認済みとして先へ進む前は `--require-confirmed` を付ける。
開発シナリオの新規制作・全面改稿では、ブリーフ・Story・Blueprintの検証時に `--require-development-scenario` を付けて記載漏れを確認する。指定がなくても記録済みのシナリオは検証対象になる。

本人の承認後、`--print-digest` で内容のSHA256を取得し、`confirmation.content_sha256` に保存する。この値は承認後の内容変更検出用であり、本人承認の証明ではない。承認の実在と意味は会話から別途確認する。ハッシュを得ただけで自動承認してはならない。

新規StoryとBlueprintのトップレベルに同じ参照を持たせる（パスは各ファイルからの相対パス）。

```yaml
narrative_brief:
  data_file: ./00-narrative-brief.yaml
  content_sha256: 確認済みの内容ハッシュ
```

新規制作・全面改稿の01では `--story <story.yaml> --require-contract --require-core-claim`、02ではさらに `--blueprint <blueprint.yaml>` を実行する。単発は `intent.core_claim` と `story.core_claim` を同じ一文にする。シリーズではルートと各パートが同じ確認済みブリーフを参照し、各パートからのパスは `../../00-narrative-brief.yaml` とする。各パートには全体の主張を支える、その回で伝える一文を `story.core_claim` に記入する。

既存資料の誤字・デザインなど局所修正は新契約へ強制移行しない。05の既存資料レビューでは契約がないことを `SKIPPED` として明示し、承認済みと偽らない。新規制作は `--require-contract` を省略して回避しない。機械検査は確認状態と参照の一致までであり、実際のページ順・主題・関係の忠実性は05で意味を確認する。
