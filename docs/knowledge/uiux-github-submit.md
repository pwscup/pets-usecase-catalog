# 「GitHubで提出」ボタン

キーワード：GitHubで提出, 編集画面, main, develop, PR

## 2026-04 「GitHubで提出」で既存の事例を開くようにした

- **起きたこと**：編集画面の「GitHubで提出」が、既存の事例でも新規作成の画面を開いていた
- **なぜ**：新規作成と編集で、開く URL を分けていなかった
- **どうした**：既存の事例は GitHub の編集画面を開くようにした（PR #97）
- **今の決まり**：どちらも `main` を開くので、PR の base を `develop` に変える（[事例をレビューする](../howto/review-case.md)、[画面と URL](../reference/url.md)）
