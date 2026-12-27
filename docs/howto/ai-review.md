# AI でレビューする

人の目で全件を見きれない事例と参考資料を、AI が出典の本文と照合して「AIレビュー済み」（`review_status: "ai_reviewed"`）にする手順です。人は月1回の抜き取りで、AI レビューの精度を確かめます（[AIレビューを抜き取りで確かめる](audit-ai-reviews.md)）。

- 状態の意味と、なぜこの仕組みなのかは[事例の作り方とレビューの仕組み](../explanation/review-lifecycle.md)
- 人がレビューするときは[事例をレビューする](review-case.md)

## AIレビュー済みにしてよい条件

次の3つをすべて満たしたときだけ `ai_reviewed` にします。1つでも欠けたら `flagged` にして、人に渡します。

| 条件 | なぜ |
|---|---|
| 出典の**本文**を読めた（検索結果の要約や解説記事ではない） | 要約を一次資料と取り違えた失敗があった（[事例集からの取り込み](../knowledge/data-import-from-repositories.md)） |
| 主な主張ごとに、出典の該当箇所を**原文のまま引用**して記録した | 人が全文を読み直さず、引用と記載を見比べるだけで確かめられるようにする |
| 引用で裏付けられない主張が残っていない（削るか、引用の強さまで弱めた） | 裏付けのない文が残ると、AIレビュー済みの印が意味を失う |

AI のレビューで `human_reviewed` にしてはいけません。

## 手順（事例）

```mermaid
flowchart TD
    A["/case-review &lt;事例ID&gt;"] --> B["出典の本文を取得<br>WebFetch、だめなら curl と pdftotext"]
    B --> C["主張ごとに引用を記録"]
    C --> D{"すべて引用で裏付けられた？"}
    D -->|"はい"| E["ai_reviewed"]
    D -->|"直せば裏付けられる"| F["修正してから ai_reviewed"]
    D -->|"本文が読めない・裏付けがない"| G["flagged（人に渡す）"]
    E --> H["記録を reviews/cases/&lt;id&gt;.md に保存"]
    F --> H
    G --> H
```

1. Claude Code で `/case-review <事例ID>` を実行する（`case-reviewer` エージェントが5つの観点で照合する）
2. 出典の本文が WebFetch で読めないときは、`curl -sSL` で取得し、PDF は `pdftotext` で読む。ブラウザを装う・ボット対策を回避する操作はしない
3. 指摘を反映する
4. 結果に応じて `review_status` を `ai_reviewed` か `flagged` にし、`updated_at` を更新する
5. レビュー結果を `reviews/cases/<事例ID>.md` に保存する（形は下）
6. 記録した引用が出典の本文にそのまま含まれるかを、スクリプトで確かめる。出典の本文は手順2で保存したファイル（HTML かテキスト。PDF は `pdftotext -layout` したもの）を渡す。見つからない引用は本文を開いて直す。PDF の段組みで行が割れた箇所は目で照合し、記録にそう書く
   ```bash
   npx tsx scripts/verify-review-quotes.ts reviews/cases/<事例ID>.md --source <保存した本文> [--source <別の出典>]
   ```
   出典ごとの一致件数も出る。0件の出典は、エラーページを保存していないか確かめる
7. `npx tsx scripts/validate-cases.ts` を通し、`develop` 向けに PR を出す。束の Issue（#247 のサブ Issue）があれば番号を書く

## 手順（参考資料）

参考資料には専用のスキルはまだありません。同じ条件で、AI に次を頼みます。

- `public/resources/<id>.json` の `description`・`recommended_for`・`published_at` を、資料の本文と照合する
- 主張ごとに引用を記録し、`reviews/resources/<id>.md` に保存する
- 事例と同じく `scripts/verify-review-quotes.ts` で引用を照合する
- 条件を満たせば `review_status` を `ai_reviewed`、満たせなければ `flagged` にする

## 記録の形（reviews/）

記録は `reviews/cases/<事例ID>.md`・`reviews/resources/<id>.md` に置きます。リポジトリには残しますが、本番には出ません（本番に出るのは `dist/` だけ）。

```markdown
## レビュー結果: <ID>

- レビュー日時: 2026-12-02T06:00:00Z
- レビュー: case-reviewer（AI）

### source確認結果
| URL | 参照可否 | 主な用途 | 備考 |
|---|---|---|---|
| https://… | 本文を確認 | 背景・数値 | PDF を pdftotext で読んだ |

### 主張ごとの根拠（引用）
| 項目 | 主張（case.json の記載） | 出典の引用（原文のまま） | 出典URL | 結果 |
|---|---|---|---|---|
| value_proposition | 基準群比で利用率が90%超向上 | "model selected customers had >90% relative increase to the baseline conversion rate" | https://… | 裏付けあり |
```

`/case-review` の出力（総合判定・項目別レビュー・ペルソナ別判定など）も、そのまま同じファイルに残します。

## チェックリスト

- [ ] 出典の本文を読んだ（読めなかった出典はそう書いた）
- [ ] 主張ごとの引用を記録した
- [ ] `scripts/verify-review-quotes.ts` で引用が本文に見つかった（見つからないものは目で照合した）
- [ ] 引用で裏付けられない主張を削るか弱めた
- [ ] `review_status` を `ai_reviewed` か `flagged` にした（`human_reviewed` にしていない）
- [ ] `reviews/` に記録を保存した

## 困ったとき

| 症状 | よくある原因 | 対処 |
|---|---|---|
| 出典が開けない | ホストの制限・ボット対策 | `curl` を試す。だめなら別の一次資料を探す。見つからなければ `flagged` |
| 検索結果には書いてあるのに本文に見つからない | 検索の要約が別の資料の内容を混ぜている | 本文にないものは裏付けなしとして扱う |
| 出典の表現が弱い（「目指す」「検討」） | 記載が言い過ぎ | 記載を出典の強さまで弱める |
| 照合スクリプトで、ある出典の一致が0件 | 取得に失敗し、エラーページ（503 など）を保存した | `curl -w "%{http_code}"` で状態を見て取り直す。取れなければ、その出典は読めなかったものとして扱う |
| `human_reviewed` にしようとして止められた | `.claude/hooks/guard-human-reviewed.mjs` が止めた | 正しい動き。AI は `ai_reviewed` まで。人が照合したら、人が書き換える（[事例をレビューする](review-case.md)） |
