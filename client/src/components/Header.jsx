import { Download, FileSearch, Menu, Radio, Sparkles } from 'lucide-react';

export default function Header({ apiMode, report, onOpenSidebar, onExportMarkdown }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/85 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Open history sidebar"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <FileSearch className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-slate-100 md:text-base">
              Resume Gap Checker
            </h1>
            <p className="hidden text-xs text-slate-400 sm:block">
              AI Resume Analyzer &amp; ATS Matcher
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
            apiMode === 'live'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
              : 'border-amber-400/30 bg-amber-400/10 text-amber-400'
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export Report</span>
          </button>
        )}
      </div>
    </header>
  );
}
