# コマンド

## npm スクリプト

`package.json` の `scripts` です。リポジトリの直下で実行します。

| コマンド | すること |
|---|---|
| `npm run dev` | 開発サーバーを起動する（`http://localhost:5173`）。`index.json` も作る |
| `npm run build` | 型チェック（`tsc -b`）と本番ビルド（`dist/`） |
| `npm run preview` | ビルド結果を手元で配信する（`http://localhost:4173`） |
| `npm run test` | 単体テストを1回実行する（Vitest） |
| `npm run test:watch` | 単体テストを変更のたびに実行する |
| `npm run test:coverage` | カバレッジつきで単体テストを実行する |
| `npm run test:e2e` | E2E テストを実行する（Playwright。ビルドしてから確かめる） |
| `npm run test:e2e:ui` | E2E テストを画面つきで実行する |
| `npm run lint` | ESLint |
| `npm run validate` | case.json の検査。**`tsx` が依存に入っていないため、このままでは `tsx: not found` で失敗する**。下の `npx tsx` を使う |

## 直接実行するコマンド

| コマンド | すること |
|---|---|
| `npx tsx scripts/validate-cases.ts` | case.json の検査（CI と同じ） |
| `npx tsx scripts/validate-resources.ts` | 参考資料の検査（CI と同じ） |
| `npx tsx scripts/validate-knowledge.ts` | 判断と失敗の記録（`docs/knowledge/`）の検査（CI と同じ） |
| `npx tsx scripts/verify-review-quotes.ts <reviews/…md> --source <本文>` | レビュー記録の引用が、保存した出典の本文にそのまま含まれるかを確かめる（[AI でレビューする](../howto/ai-review.md)） |
| `npx tsx scripts/check-published-site.ts [--case <ID>] [--resource-kind <種類>]` | 公開サイトの件数と表示を、手元の `public/` と突き合わせる（[本番に出す](../howto/release.md)） |
| `npx tsx scripts/sample-ai-reviewed.ts --month YYYY-MM` | AIレビュー済みから抜き取り確認の対象を10件選ぶ（`--count` で件数を変更） |
| `npx tsc -b --noEmit` | 型チェックだけ |
| `npx playwright install --with-deps chromium` | E2E 用のブラウザを入れる |
| `python3 -c "import uuid; print(uuid.uuid4())"` | 新しい事例 ID を作る |
| `python3 -m http.server 8000` | ドキュメントの閲覧ページを手元で見る（[ドキュメントを書く](../howto/write-docs.md)） |

## PR を出す前に通すもの

```bash
npx tsx scripts/validate-cases.ts
npx tsx scripts/validate-resources.ts
npx tsx scripts/validate-knowledge.ts
npm run test
npm run build
```

画面や操作を変えたときは `npm run test:e2e` も通します。

## Claude Code のスキル

| スキル | すること | 原本 |
|---|---|---|
| `/case-create <URL>` | 文献から新しい case.json を作る | `.claude/skills/case-create/SKILL.md` |
| `/case-enrich <事例ID> <URL>` | 既存の事例を追加の文献で補完する | `.claude/skills/case-enrich/SKILL.md` |
| `/case-review <事例ID>` | `case-reviewer` エージェントが出典と照合する | `.claude/skills/case-review/SKILL.md` |

## Claude Code のフック

`.claude/settings.json` に置いています。Claude Code がツールを使う直前に動き、止めたときは理由を Claude に返します。人が自分で `git commit` するときは動きません。

| フック | いつ | すること | 原本 |
|---|---|---|---|
| human_reviewed の書き込みを止める | Write・Edit・Bash の前 | `public/cases/*/case.json`・`public/resources/*.json` の `review_status` を `human_reviewed` にする書き込みを止める。下げる書き込みと、すでに `human_reviewed` の事例で周りの文を直すのは止めない | `.claude/hooks/guard-human-reviewed.mjs` |
| コミット前の検査 | Bash の `git commit` の前 | `validate-cases`・`validate-resources`・`validate-knowledge` を流し、落ちたらコミットを止める（3つで約3秒）。`test` と `build` は流さない | `.claude/hooks/pre-commit-validate.sh` |

どちらも事故を防ぐ柵で、権限の境界ではありません。Bash の判定は文字の形で見ているので、すり抜ける書き方もあれば、関係のない書き込みを止めることもあります（docs を直すコマンドの文面に `public/cases` と `human_reviewed` が両方あると止まる。そのときは Edit で直す）。最後に止めるのは PR のレビューです。
