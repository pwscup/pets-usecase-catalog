import { Link } from 'react-router-dom'

export default function Header() {
  return (
    <header className="bg-blue-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-2 min-[860px]:flex-row min-[860px]:items-center min-[860px]:justify-between">
        <Link to="/" className="text-base sm:text-xl font-bold hover:opacity-90">
          プライバシー強化技術 活用事例カタログ
        </Link>
        <nav className="flex flex-wrap justify-between sm:justify-start gap-x-2 sm:gap-x-4 gap-y-1 text-[13px] sm:text-base whitespace-nowrap">
          <Link to="/" className="hover:underline">一覧</Link>
          <Link to="/stats" className="hover:underline">統計</Link>
          <Link to="/resources" className="hover:underline">参考資料</Link>
          <Link to="/cases/new" className="hover:underline">新規作成</Link>
          <Link to="/settings" className="hover:underline">設定</Link>
          <Link to="/about" className="hover:underline">About</Link>
          <a
            href="https://github.com/pwscup/syntheticdata-usecase-catalog"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline flex items-center gap-1"
          >
            <svg className="hidden sm:block w-4 h-4" fill="currentColor" viewBox="0 0 16 16"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
            GitHub
          </a>
        </nav>
      </div>
    </header>
  )
}
