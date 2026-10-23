# 詳細制作前の話の流れ確認

## いつ止まり、いつ進めるか

新規制作・構成の全面改稿では、記事の棚卸しと候補作りの後、ページ割り・詳細ノート・Blueprint・HTMLを作る**前**に実施する。確認待ちでも素材の読解はできるが、未承認案を完成品へ展開しない。

1. 本人が「この話の流れで進めたい」と明示したアウトラインがあれば、その意図と相対順序を使う。記事の見出しがあるだけでは明示アウトラインとみなさない。現在の依頼で使用が指定されていれば二重確認は不要。
2. 流れがなければ、目的、主題／参照範囲／対象外、説明順、主要な関係、代表例、本編と補足の分け方を簡潔に提示する。profileがあれば適用条件の合う構成パターンを提案に使い、rule IDと採用・調整理由を保存する。なければ目的から組み立てる。
3. 「この流れで進めてよいですか」と確認し、`confirmation.status: pending` でこのターンを終える。無回答、修正依頼がないこと、後工程までの一括依頼を承認とみなさない。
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
  evidence: null # 本人の使用指定・採用回答の位置または短い抜粋
  content_sha256: null
```

必須のbeat数や章名をテンプレートに固定しない。`supporting` / `out_of_scope` / `pattern_uses` / `examples` は必要なければ空配列でよい。

## 検証と引き継ぎ

`scripts/validate_narrative_brief.py --brief <brief.yaml>` は提案の形式を検証する。確認済みとして先へ進む前は `--require-confirmed` を付ける。

本人の承認後、`--print-digest` で内容のSHA256を取得し、`confirmation.content_sha256` に保存する。この値は承認後の内容変更検出用であり、本人承認の証明ではない。承認の実在と意味は会話から別途確認する。ハッシュを得ただけで自動承認してはならない。

新規StoryとBlueprintのトップレベルに同じ参照を持たせる（パスは各ファイルからの相対パス）。

```yaml
narrative_brief:
  data_file: ./00-narrative-brief.yaml
  content_sha256: 確認済みの内容ハッシュ
```

01では `--story <story.yaml> --require-contract`、02ではさらに `--blueprint <blueprint.yaml>` を実行する。シリーズではルートと各パートが同じ確認済みブリーフを参照し、各パートからのパスは `../../00-narrative-brief.yaml` とする。パートごとの説明順は合意済みの分割に対応させる。

既存資料の誤字・デザインなど局所修正は新契約へ強制移行しない。05の既存資料レビューでは契約がないことを `SKIPPED` として明示し、承認済みと偽らない。新規制作は `--require-contract` を省略して回避しない。機械検査は確認状態と参照の一致までであり、実際のページ順・主題・関係の忠実性は05で意味を確認する。
