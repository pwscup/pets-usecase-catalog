import { describe, it, expect } from 'vitest'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { extractQuotes, quotesInCell, toPlainText, verifyQuotes } from '../../scripts/verify-review-quotes'
import { countIndex } from '../../scripts/check-published-site'

const REVIEW = `## レビュー結果: x

### 主張ごとの根拠（引用）
| 項目 | 主張 | 出典の引用（原文のまま） | 結果 |
|---|---|---|---|
| summary | a | "Only aggregated results are accessible" / "two  parts" | 裏付けあり |
| value | b | 「当社が開発中の「IMAgent」のテストデータ」（2025年） | 裏付けあり |

### ペルソナ別判定
| x | "not a quote column" |
`

describe('verify-review-quotes', () => {
  it('引用の列だけから "…" と入れ子の 「…」 を取り出す', () => {
    expect(extractQuotes(REVIEW)).toEqual([
      'Only aggregated results are accessible',
      'two  parts',
      '当社が開発中の「IMAgent」のテストデータ',
    ])
  })

  it('閉じていない括弧は取り出さない', () => {
    expect(quotesInCell('「閉じていない')).toEqual([])
  })

  it('HTML のタグと文字参照を外す', () => {
    expect(toPlainText('<html><body><p>It&#8217;s <b>fine</b> &amp; ok</p><script>x="y"</script></body></html>')).toContain(
      'It’s  fine  & ok',
    )
  })

  it('空白・改行・引用符の違いを無視して突き合わせる', () => {
    const source = '<html><body><p>Only aggregated\n results are   accessible.</p><p>当社が開発中の“IMAgent”</p></body></html>'
    const r = verifyQuotes(['Only aggregated results are accessible', 'not in source'], [source])
    expect(r.map((x) => x.found)).toEqual([true, false])
    expect(r[0].foundIn).toEqual([0])
  })
})

describe('check-published-site', () => {
  it('index.json の件数を数える', () => {
    expect(countIndex({ cases: ['a', 'b'] }, 'cases')).toBe(2)
    expect(countIndex(['a'], 'resources')).toBe(1)
    expect(countIndex({ other: ['a', 'b', 'c'] }, 'resources')).toBe(3)
    expect(countIndex({}, 'cases')).toBe(-1)
  })
})

describe('guard-human-reviewed フック', () => {
  const hook = resolve('.claude/hooks/guard-human-reviewed.mjs')
  const run = (input: object) => spawnSync('node', [hook], { input: JSON.stringify(input) }).status
  const caseFile = resolve('public/cases/sc-0005/case.json')
  const HUMAN = '"review_status": "human_reviewed"'
  const AI = '"review_status": "ai_reviewed"'

  it('Edit で human_reviewed にするのを止める', () => {
    expect(run({ tool_name: 'Edit', tool_input: { file_path: caseFile, old_string: AI, new_string: HUMAN } })).toBe(2)
  })

  it('human_reviewed から下げるのは止めない', () => {
    expect(run({ tool_name: 'Edit', tool_input: { file_path: caseFile, old_string: HUMAN, new_string: AI } })).toBe(0)
  })

  it('対象外のファイルは止めない', () => {
    expect(run({ tool_name: 'Edit', tool_input: { file_path: resolve('docs/a.md'), old_string: 'a', new_string: HUMAN } })).toBe(0)
  })

  it('新しい参考資料を human_reviewed で書くのを止める', () => {
    const file = resolve('public/resources/__not_exist__.json')
    expect(run({ tool_name: 'Write', tool_input: { file_path: file, content: `{${HUMAN}}` } })).toBe(2)
  })

  it('Bash で書き込むのは止め、読むだけなら止めない', () => {
    expect(run({ tool_name: 'Bash', tool_input: { command: "sed -i 's/ai_reviewed/human_reviewed/' public/cases/a/case.json" } })).toBe(2)
    expect(run({ tool_name: 'Bash', tool_input: { command: `grep -l '${HUMAN}' public/cases/*/case.json | wc -l` } })).toBe(0)
  })
})
