import { Download, FileSearch, Menu, Radio, Sparkles } from 'lucide-react';

export default function Header({ apiMode, report, onOpenSidebar, onExportMarkdown }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E7E1D8] bg-[#FFFEFC]/90 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E1D8] bg-white text-stone-600 transition hover:bg-[#F6F3EE] hover:text-stone-900 lg:hidden"
          aria-label="Open history sidebar"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF1EB] text-[#C2410C] ring-1 ring-[#F6C8B6]">
            <FileSearch className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-stone-900 md:text-base">
              Resume Gap Checker
            </h1>
            <p className="hidden text-xs text-stone-500 sm:block">
              AI Resume Analyzer &amp; ATS Matcher
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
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
              Live API
            </>
          ) : (
            <>
              <Sparkles className="h-3 w-3" />
              Demo Mode
            </>
          )}
        </span>

        {report && (
          <button
            type="button"
            onClick={onExportMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D0C4] bg-white px-3 py-1.5 text-xs font-medium text-stone-800 shadow-[0_1px_2px_rgba(28,25,23,0.04)] transition hover:border-stone-400 hover:bg-[#FAF8F4]"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export Report</span>
          </button>
        )}
      </div>
    </header>
  );
}
