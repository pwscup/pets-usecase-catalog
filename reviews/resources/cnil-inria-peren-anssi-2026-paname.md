## レビュー結果: cnil-inria-peren-anssi-2026-paname

- レビュー日時: 2026-12-24T00:00:00Z
- レビュー: AI（docs/howto/ai-review.md の参考資料の手順）

### 総合判定
ai_reviewed

### source確認結果
| URL | 参照可否 | 備考 |
|---|---|---|
| https://cnil.fr/en/paname | 本文を確認（curl） | 日付「09 December 2026」 |
| https://cnil.fr/fr/paname | 本文を確認（curl） | 英語版と同じ内容 |
| https://arxiv.org/abs/2612.07943 | 要旨ページを確認（curl） | "Submitted on 4 Dec 2026 (v1), last revised 18 Dec 2026 (this version, v2)"。全文 PDF は読んでいない |
| https://github.com/paname-lib | 開けない（403） | 根拠にしていない |

### 主張ごとの根拠（引用）
| 項目 | 主張（resource.json の記載） | 出典の引用（原文のまま） | 結果 |
|---|---|---|---|
| published_at / note | 発表ページは2026年12月9日、公表の場は12月7日の INESIA のイベント | "09 December 2026" / "On the occasion of INESIA’s AI Evaluation and Security Day on December 7, 2026, the CNIL, Inria, PEReN, and ANSSI announce the publication of the first version of PANAME" | 裏付けあり |
| description | 学習データを記憶し個人データを漏らすリスク | "artificial intelligence models can memorize specific examples or pieces of information from their training phase rather than deriving only general rules from them, thereby exposing them to the risk of revealing personal or sensitive data" | 裏付けあり |
| description | Python のライブラリ | "an open-source Python library to evaluate the privacy of AI models" | 裏付けあり |
| description | メンバーシップ推論やデータ再構成などの抽出攻撃を実装 | "Currently, it implements extraction methods such as membership inference and data reconstruction" | 裏付けあり |
| description | 監査の5段階を標準化 | "standardizes the five steps of the audit (connecting to the model, instantiating datasets, executing the extraction method, calculating risk metrics, and generating the evaluation report)" | 裏付けあり |
| description | 約30の企業が試した | "the library was tested by approximately thirty volunteer industry partners" | 裏付けあり |
| description | 漏れが見つからなくてもリスクがないとは言い切れない | "a negative audit result does not definitively rule out any risk of a leak" | 裏付けあり |
| recommended_for | GDPR の適用外と言うには抽出テストを含む分析が要る | "to fall outside of the scope of the GDPR, its developer or data controller must conduct a documented analysis, which in most cases should include data extraction tests" | 裏付けあり |
| links | リポジトリ | "Access the library repository"（リンク先 https://github.com/paname-lib） | 裏付けあり（リンク先の中身は未確認） |

### 懸念
- 依頼時の情報では公開日が「12月8日」だったが、本文では発表ページが12月9日、公表の場が12月7日。8日に当たる記載は見つからなかった
- 試験した約30社の社名は書かれていない。事例として載せる材料はない

### review_status
`ai_reviewed`。人のレビューではないので `human_reviewed` にはしていない。
