# 本番に出す

`develop` に溜まった変更を `main` にマージし、GitHub Pages に公開する手順です。管理者が行います。

- **実例**：PR #95・#89・#82（`develop` → `main` のマージ PR）
- 公開の仕組みは[環境と自動処理](../reference/environments.md)

## 流れ

```mermaid
sequenceDiagram
    participant 管理者
    participant GitHub
    participant Actions as GitHub Actions
    participant Pages as GitHub Pages
    管理者->>GitHub: develop → main の PR を作る
    GitHub->>Actions: CI（validate-and-test）
    Actions-->>GitHub: 緑
    管理者->>GitHub: マージ
    GitHub->>Actions: Deploy to GitHub Pages
    Actions->>Actions: validate → build
    Actions->>Pages: dist/ を公開
    管理者->>Pages: 表示を確かめる
```

## 手順

1. `develop` の CI が緑であることを確かめる
2. develop プレビュー https://develop.pets-usecase-catalog.pages.dev で、追加・変更した事例の表示を確かめる（本番に出す前のテスト環境）
2. `develop` → `main` の PR を作る。タイトルは「develop を main にマージ」など。本文に、含まれる PR の一覧を書く
4. CI（`validate-and-test`）が緑になるのを待つ
5. マージする（マージコミットで）
6. GitHub の「Actions」で「Deploy to GitHub Pages」が成功したことを確かめる
7. 手元の `main` を最新にして、公開サイトを確認するスクリプトを流す。追加・変更した事例の ID と、新しく足した参考資料の種類があれば渡す
   ```bash
   git checkout main && git pull
   npx tsx scripts/check-published-site.ts --case <事例ID> [--case <事例ID>] [--resource-kind <種類>]
   ```
   確かめること：`cases/index.json`・`resources/index.json` の件数が手元の `public/` と一致する／一覧・統計・参考資料のページが開く／指定した事例の詳細にタイトルが出る／ページのエラーが0件
8. 目でも1回開く。スクリプトは文字があるかを見るだけで、崩れた表示は見分けられない

## チェックリスト

- [ ] `develop` の CI が緑
- [ ] develop プレビューで表示を確かめた
- [ ] PR 本文に含まれる変更を書いた
- [ ] デプロイが成功した
- [ ] `scripts/check-published-site.ts` が通った
- [ ] 公開後の画面を目でも確かめた

## 困ったとき

| 症状 | よくある原因 | 対処 |
|---|---|---|
| デプロイが「Validate case.json files」で落ちる | 不正な case.json が混ざった | `npx tsx scripts/validate-cases.ts` で該当事例を見つけ、`develop` で直してから出し直す |
| 公開されたのに古い表示のまま | ブラウザのキャッシュ | 強制再読み込み（Ctrl+Shift+R） |
| 確認スクリプトで件数が合わない | デプロイがまだ終わっていない／手元が `main` の最新でない | Actions の完了を待つ。`git pull` してから流し直す |
| 確認スクリプトが `Executable doesn't exist` で落ちる | 入っているブラウザと `@playwright/test` の版が違う | `CHROMIUM_PATH=<chromium の場所>` を付けて流す |
| `main` と `develop` がずれた | `main` に直接変更が入った | `main` を `develop` にマージしてそろえる（過去の実例：2026-03-25 のマージ） |
