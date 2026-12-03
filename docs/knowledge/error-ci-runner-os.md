# CI のランナー OS 更新で全 PR が落ちた

キーワード：CI, GitHub Actions, ubuntu-latest, Ubuntu 26.04, Playwright, 失敗

## 2026-11 CI が全 PR で落ちた（Ubuntu 26.04）

- **起きたこと**：GitHub の `ubuntu-latest` が Ubuntu 26.04 を指すようになり、Playwright 1.58.2 がブラウザを入れられず、`develop` を含むすべての PR で CI が赤くなった
- **なぜ**：ランナーの OS を `ubuntu-latest` で指定していたため、GitHub 側の更新がそのまま影響した
- **どうした**：事例追加の PR（#233）には混ぜず、別の PR（#242）で `runs-on: ubuntu-24.04` に固定して先にマージした。#233 には `develop` を取り込んだ
- **今の決まり**：[CI が落ちたとき](../howto/fix-ci.md)。Playwright が対応したら上げて `ubuntu-latest` に戻す
