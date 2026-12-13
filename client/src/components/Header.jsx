import { Clock, Download, FileSearch, FileSpreadsheet, Radio, Sparkles } from 'lucide-react';

export default function Header({
  activeTab,
  historyCount,
  hasReport,
  apiMode,
  onNavigate,
  onExportMarkdown,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E7E1D8] bg-[#FFFEFC]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('analyze')}
          className="flex items-center gap-2.5 text-left transition hover:opacity-85"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF1EB] text-[#C2410C] ring-1 ring-[#F6C8B6]">
            <FileSearch className="h-4.5 w-4.5" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-semibold tracking-tight text-stone-900">
              Resume Gap Checker
            </h1>
            <p className="text-[11px] text-stone-500">AI ATS Matcher</p>
          </div>
        </button>

        {/* Centered Segmented Pill Navigation */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center rounded-full border border-[#E7E1D8] bg-[#F6F3EE] p-1"
        >
          <button
            type="button"
            onClick={() => onNavigate('analyze')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              activeTab === 'analyze'
                ? 'bg-white text-stone-900 shadow-[0_1px_2px_rgba(28,25,23,0.08)]'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Analyze
          </button>

          {hasReport && (
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === 'report'
                  ? 'bg-white text-[#C2410C] shadow-[0_1px_2px_rgba(28,25,23,0.08)]'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Report
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              activeTab === 'history'
                ? 'bg-white text-stone-900 shadow-[0_1px_2px_rgba(28,25,23,0.08)]'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            History
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums leading-none ${
                activeTab === 'history'
                  ? 'bg-[#FFF1EB] text-[#C2410C]'
                  : 'bg-[#E7E1D8] text-stone-600'
              }`}
            >
              {historyCount}
            </span>
          </button>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
              apiMode === 'live'
                ? 'border-[#D7E2C2] bg-[#F3F6EC] text-[#3F6212]'
                : 'border-[#F6C8B6] bg-[#FFF1EB] text-[#C2410C]'
            }`}
            title={
              apiMode === 'live'
                ? 'Connected to FastAPI backend at /api'
                : 'Backend offline — running interactive local Demo Mode'
            }
          >
            {apiMode === 'live' ? (
              <>
                <Radio className="h-3 w-3" />
                <span className="hidden md:inline">Live API</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3" />
                <span className="hidden md:inline">Demo</span>
              </>
            )}
          </span>

          {hasReport && activeTab === 'report' && (
            <button
              type="button"
              onClick={onExportMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D0C4] bg-white px-3 py-1.5 text-xs font-medium text-stone-800 shadow-[0_1px_2px_rgba(28,25,23,0.04)] transition hover:border-stone-400 hover:bg-[#FAF8F4]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
