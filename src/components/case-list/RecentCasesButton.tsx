interface RecentCasesButtonProps {
  count: number
  active: boolean
  onToggle: () => void
}

/** 直近1週間以内に更新された事例だけを表示する切り替えボタン */
export default function RecentCasesButton({ count, active, onToggle }: RecentCasesButtonProps) {
  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={active}
        title={active ? '新着記事の絞り込みを解除' : '直近1週間以内に更新された事例だけを表示'}
        className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-base font-semibold text-white rounded-lg shadow whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
          active ? 'bg-blue-800 hover:bg-blue-900' : 'bg-blue-600 hover:bg-blue-700'
        }`}
      >
        {active && <span aria-hidden="true">✓</span>}
        <span>新着記事</span>{' '}
        <span className="text-sm bg-white text-blue-700 rounded-full px-2 py-0.5">{count}件</span>
      </button>
    </div>
  )
}
