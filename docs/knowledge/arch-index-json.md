# 事例一覧（index.json）の自動生成

キーワード：index.json, Vite プラグイン, ビルド, 追加し忘れ

## 2026-03 index.json を自動で作るようにした

- **起きたこと**：`public/cases/index.json` を手で書いていたため、事例の追加し忘れ・消し忘れが起きうる状態だった
- **どうした**：ビルドのたびにフォルダを数えて作り直す Vite プラグインを入れた（`plugins/generate-case-index.ts`、2026-03-04 のコミット `b2e2669`）。その後、Issue #30 でテストを強化した。`index.json` はコミットしない
- **今の決まり**：[ファイルとフォルダ](../reference/files.md)
