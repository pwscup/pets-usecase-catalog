# カタログの範囲（何を載せるか）

キーワード：合成データ, PETs 全般, 初版, 仕様, technology_category, サーバーを持たない, 前処理, 匿名化

## 2026-12 前処理で匿名化したデータから合成した事例は、合成データの事例として分類する

- **決めたこと**：インフォマートの事例（PR #269）は、元の取引データを匿名化・統計処理してから合成データを作っている。`technology_category` は `synthetic_data` だけにし、`anonymization` は付けない
- **なぜ**：事例の中心は合成データを作って使うことで、匿名化は入力を用意する前処理にとどまる。前処理まで分類に入れると、技術で絞り込んだときに中心の違う事例が混ざる
- **どうした**：匿名化と合成の二段構えであること、それぞれでどこまでリスクを下げたかが出典に書かれていないことは、事例の `editorial_notes` に書いた
- **今の決まり**：`technology_category` には事例の中心になる技術を入れる。前処理の技術は `editorial_notes` か本文に書く（[case.json の形式](../reference/case-json.md)）

## 2026-03 合成データのカタログから、PETs 全般のカタログに広げた

- **決めたこと**：`technology_category` と `review_status` を加え、合成データ以外の PETs も扱うことにした（2026-03-07、PR #34〜#48）。2026-03-09 には技術詳細の項目名を PETs 全般向けに変え、`distributed_analytics` を足して技術カテゴリを6種類にした（#49・#50）
- **その後**：リポジトリ名が `syntheticdata-usecase-catalog` から `pets-usecase-catalog` に変わった（時期は履歴から特定できていない）
- **なぜ**：合成データだけでは、実際の活用事例の多く（秘密計算・連合学習・差分プライバシー）を拾えなかった
- **今の決まり**：`technology_category` が無い古いデータは、読み込み時に `synthetic_data` として扱う（[全体の構成](../explanation/architecture.md)）

## 2026-02 初版の仕様（合成データ ユースケースカタログ）

- **決めたこと**：GitHub Pages だけで動く、合成データの事例カタログを作る（旧 `docs/spec.md`）
  - サーバー側の DB と認証は持たない
  - 生成手法・安全性評価・有用性評価を分けて書き、出典に無ければ「調査中」を許す
  - 出典は最低1件
- **その後変わったこと**：
  - 当初は、同梱データ（`seed_cases.json`）と、ブラウザに保存したデータ（LocalStorage）をマージする設計だった。今は事例を1件ずつファイルにし、PR で追加する（ブラウザへの保存は無い）
  - 項目名が変わった（`synthetic_generation_method` → `privacy_enhancement_method`、`safety_evaluation_method` → `safety_assurance_method`、`outcomes` → `value_proposition`）
- **今も続いている決まり**：サーバーを持たない、「調査中」を許す、出典は最低1件（[全体の構成](../explanation/architecture.md)）
