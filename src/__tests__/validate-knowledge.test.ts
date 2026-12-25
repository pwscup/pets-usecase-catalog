import { describe, it, expect } from 'vitest'
import { validateKnowledgeFile } from '../../scripts/validate-knowledge'

const ok = `# 話題

キーワード：CI, 失敗

## 2026-12 新しい記録

- **決めたこと**：…

## 2026-11 古い記録

- **決めたこと**：…
`

describe('validateKnowledgeFile', () => {
  it('決まりどおりのファイルは問題なし', () => {
    expect(validateKnowledgeFile('error-ci-runner-os.md', ok)).toEqual([])
  })

  it('知らない接頭語や日本語のファイル名を弾く', () => {
    expect(validateKnowledgeFile('misc-foo.md', ok)).toHaveLength(1)
    expect(validateKnowledgeFile('error-CI.md', ok)).toHaveLength(1)
    expect(validateKnowledgeFile('error-失敗.md', ok)).toHaveLength(1)
  })

  it('キーワードの行がなければ弾く', () => {
    expect(validateKnowledgeFile('data-x.md', ok.replace('キーワード：CI, 失敗\n', ''))).toEqual([
      '「キーワード：」の行がありません',
    ])
  })

  it('見出しの形と並び順を確かめる', () => {
    const bad = ok.replace('## 2026-11 古い記録', '## 2027-01 もっと新しい記録')
    expect(validateKnowledgeFile('data-x.md', bad)[0]).toMatch(/新しい順/)
    expect(validateKnowledgeFile('data-x.md', ok.replace('## 2026-12 ', '## 12月 '))[0]).toMatch(/YYYY-MM/)
  })
})
