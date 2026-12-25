# ドキュメントの作り方と公開

キーワード：Diátaxis, docs, 閲覧ページ, raw.githack, CLAUDE.md, 食い違い, knowledge, history.md, 競合

## 2026-12 判断と失敗の記録を、1つの history.md から話題ごとのファイル（knowledge/）に分けた

- **起きたこと**：記録を `docs/explanation/history.md` の先頭に足す決まりだったため、PR を2本並べると必ずこのファイルで競合した。2026-12 の数日で4回起きた（#246 と #255、#261 と #262、#257 と #261、#257 と #262）
- **決めたこと**：記録を `docs/knowledge/<接頭語>-<話題>.md` に分けた。1ファイル = 1つの話題で、中に同じ話題の判断を新しい順に積む。接頭語は `error`・`uiux`・`data`・`process`・`scope`・`arch` の6つ
- **なぜ**：
  - 話題が違う PR どうしは、別のファイルを触るので競合しない。同じ話題で競合したなら、同じ判断が同時に2つ動いているので、気づくべき競合である
  - 作業の前に `ls docs/knowledge/data-*` のように、ファイル名だけで関係する記録を探せる
- **どうした**：
  - ファイルの一覧は手で持たない。手で持つと、競合の場所が一覧に移るだけだから。閲覧ページ（`docs/index.html`）は、フォルダの中身を読んで目次を作る
  - ファイル名と書式は `scripts/validate-knowledge.ts` で検査し、CI で動かす
  - 記録に残すのは「後から『なぜこうなっているのか』と聞かれそうなもの」だけにした。単なる不具合直しは PR の説明で足りる
  - `history.md` は、移ったことを伝えるだけのページにした
- **今の決まり**：[判断と失敗の記録（knowledge/）](README.md)、[ドキュメントを書く](../howto/write-docs.md)

## 2026-11 ドキュメントの閲覧ページは raw.githack.com で見ることにした

- **決めたこと**：`docs/index.html`（閲覧ページ）と `docs/slides.html` は、raw.githack.com を通して `develop` のファイルをそのまま表示して読む（https://raw.githack.com/pwscup/pets-usecase-catalog/develop/docs/index.html）
- **なぜ**：GitHub Pages は1リポジトリにつき1サイトで、本番のカタログが使っている。方針でドキュメントは本番に出さない。開発用のリポジトリを別に作って配信する案もあったが、まだ閲覧ページがどう使われるかわからない段階で、リポジトリと鍵の管理を増やすのは早いと判断した。raw.githack.com なら設定もデプロイも要らない
- **割り切り**：外部の無料サービスに頼る（止まることがある、反映に数分かかる）。見られるのはドキュメントだけで、`develop` のアプリの画面は見られない
- **見直す条件**：閲覧ページをチームで日常的に使うようになったら、または `develop` のアプリの画面も確認したくなったら、開発用リポジトリの GitHub Pages に `develop` のビルドと `docs/` を送る仕組みに移す
- **今の決まり**：[ドキュメントを書く](../howto/write-docs.md)の「公開先」、[環境と自動処理](../reference/environments.md)

## 2026-11 開発者ドキュメントを4種類に分けて作り直した

- **決めたこと**：`docs/` を Diátaxis の4種類（チュートリアル・ハウツー・リファレンス・解説）に分け、入口・用語集・スライド・閲覧ページを置いた。`CLAUDE.md` は短くし、`docs/` を指すだけにした
- **なぜ**：それまでの `docs/CONTRIBUTING.md`・`docs/spec.md`・ルートの `README.md` は、コードと食い違っていた。たとえば `README.md` のテンプレートには、今は無い `synthetic_generation_method` が載り、`domain` は4種類（実際は9種類）だった。`spec.md` は LocalStorage とのマージを前提にしていたが、その仕組みはもう無い
- **どうした**：
  - リファレンスをコードから書き起こした。食い違ったらコードが正
  - `docs/spec.md` は、初版の仕様として[カタログの範囲](scope-catalog-coverage.md)の「2026-02」にまとめて消した
  - `docs/prompts/` は `src/constants/prompts.ts` と中身がずれ始めていた（タイトルの「40〜60文字」の目安が Markdown 側に無いなど）。原本を `prompts.ts` の1つにするため消した
  - `docs/REVIEW_WORKFLOW.md` は [事例をレビューする](../howto/review-case.md) に移し、画面からのリンクも直した
  - `/case-create` のスキルが「連番で採番」「`index.json` に手で追加」と書いていたのを、UUID で採番し `index.json` は触らない、に直した（実際の運用に合わせた）
- **見つかったこと（未対応）**：
  - `npm run validate` は `tsx` が依存に無いため動かない。手順はすべて `npx tsx scripts/validate-cases.ts` にした
  - 画面の「GitHubで提出」は `main` を開く。PR の base を `develop` に変えるよう手順に書いた
  - `src/constants/styles.ts` の `TECHNOLOGY_CATEGORY_COLORS` に `distributed_analytics` が無い
  - 画面のリンクの一部が、リポジトリの旧名（`syntheticdata-usecase-catalog`）のまま
- **今の決まり**：[ドキュメントを書く](../howto/write-docs.md)
