import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CaseListPage from '../pages/CaseListPage'
import { useCases } from '../context/CaseContext'
import type { Case } from '../types'

const mockCases: Case[] = [
  {
    id: 'case-001',
    title: 'テストケース1',
    region: '国内',
    domain: '医療',
    organization: 'テスト組織A',
    usecase_category: ['プライバシー保護'],
    technology_category: ['synthetic_data'],
    review_status: 'ai_generated',
    summary: '概要1',
    value_proposition: '成果1',
    privacy_enhancement_method: '方法1',
    safety_assurance_method: '安全性1',
    utility_evaluation_method: '有用性1',
    tags: [],
    sources: [],
    figures: [],
    status: 'seed',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'case-002',
    title: 'テストケース2',
    region: '国外',
    domain: '金融',
    organization: 'テスト組織B',
    usecase_category: ['データ拡張'],
    technology_category: ['differential_privacy'],
    review_status: 'human_reviewed',
    summary: '概要2',
    value_proposition: '成果2',
    privacy_enhancement_method: '方法2',
    safety_assurance_method: '安全性2',
    utility_evaluation_method: '有用性2',
    tags: [],
    sources: [],
    figures: [],
    status: 'seed',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  },
]

// Mock CaseContext by providing a wrapper with test data
vi.mock('../context/CaseContext', async () => {
  const actual = await vi.importActual<typeof import('../context/CaseContext')>('../context/CaseContext')
  return {
    ...actual,
    useCases: vi.fn(),
  }
})

const mockedUseCases = vi.mocked(useCases)

describe('CaseListPage', () => {
  it('「新着記事」を押すと新着だけになり、もう一度押すと全件に戻る', () => {
    mockedUseCases.mockReturnValue({
      cases: [{ ...mockCases[0], updated_at: new Date().toISOString() }, mockCases[1]],
      loading: false,
      error: null,
    })

    render(
      <MemoryRouter>
        <CaseListPage />
      </MemoryRouter>,
    )

    const button = screen.getByRole('button', { name: '新着記事 1件' })
    expect(button).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('テストケース1')).toBeInTheDocument()
    expect(screen.queryByText('テストケース2')).not.toBeInTheDocument()

    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('テストケース2')).toBeInTheDocument()
  })

  it('新着が0件でもボタンが出て、?recent=1 で開くと絞り込まれている', () => {
    mockedUseCases.mockReturnValue({
      cases: mockCases.map((c) => ({ ...c, updated_at: '2020-01-01T00:00:00Z' })),
      loading: false,
      error: null,
    })

    render(
      <MemoryRouter initialEntries={['/?recent=1']}>
        <CaseListPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: /新着記事 0件/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('条件に一致するユースケースがありません。')).toBeInTheDocument()
  })

  it('ローディング中に「読み込み中」が表示される', () => {
    mockedUseCases.mockReturnValue({
      cases: [],
      loading: true,
      error: null,
    })

    render(
      <MemoryRouter>
        <CaseListPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('読み込み中...')).toBeInTheDocument()
  })

  it('データロード後にカードが表示される', () => {
    mockedUseCases.mockReturnValue({
      cases: mockCases,
      loading: false,
      error: null,
    })

    render(
      <MemoryRouter>
        <CaseListPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('テストケース1')).toBeInTheDocument()
    expect(screen.getByText('テストケース2')).toBeInTheDocument()
  })

  it('エラー時にエラーメッセージが表示される', () => {
    mockedUseCases.mockReturnValue({
      cases: [],
      loading: false,
      error: 'テストエラー',
    })

    render(
      <MemoryRouter>
        <CaseListPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('エラー: テストエラー')).toBeInTheDocument()
  })

  it('ツールバーに件数表示がある', () => {
    mockedUseCases.mockReturnValue({
      cases: mockCases,
      loading: false,
      error: null,
    })

    render(
      <MemoryRouter>
        <CaseListPage />
      </MemoryRouter>,
    )

    expect(screen.getByText('2件の事例')).toBeInTheDocument()
  })
})
