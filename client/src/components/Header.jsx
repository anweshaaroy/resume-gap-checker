import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Clock,
  Download,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Printer,
  Radio,
  Sparkles,
} from 'lucide-react';

export default function Header({
  activeTab,
  historyCount,
  hasReport,
  apiMode,
  onNavigate,
  onExportMarkdown,
  onPrintReport,
}) {
  const [exportOpen, setExportOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setExportOpen(false);
      }
    }
    if (exportOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [exportOpen]);

  const navPills = (
    <nav
      aria-label="Primary navigation"
      className="flex w-full items-center justify-center rounded-full border border-[#E7E1D8] bg-[#F6F3EE] p-1 md:w-auto"
    >
      <button
        type="button"
        onClick={() => onNavigate('analyze')}
        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition md:flex-none md:px-4 md:text-sm ${
          activeTab === 'analyze'
            ? 'bg-white text-stone-900 shadow-[0_1px_2px_rgba(28,25,23,0.08)]'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4" />
        Analyze
      </button>

      {hasReport && (
        <button
          type="button"
          onClick={() => onNavigate('report')}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition md:flex-none md:px-4 md:text-sm ${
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
        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition md:flex-none md:px-4 md:text-sm ${
          activeTab === 'history'
            ? 'bg-white text-stone-900 shadow-[0_1px_2px_rgba(28,25,23,0.08)]'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        <Clock className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4" />
        History
        <span
          className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none ${
            activeTab === 'history'
              ? 'bg-[#FFF1EB] text-[#C2410C]'
              : 'bg-[#E7E1D8] text-stone-600'
          }`}
        >
          {historyCount}
        </span>
      </button>
    </nav>
  );

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E7E1D8] bg-[#FFFEFC]/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar Row */}
        <div className="flex h-14 items-center justify-between gap-3 md:h-16">
          {/* Brand — Always visible on mobile & desktop */}
          <button
            type="button"
            onClick={() => onNavigate('analyze')}
            className="flex min-w-0 items-center gap-2.5 text-left transition hover:opacity-85"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF1EB] text-[#C2410C] ring-1 ring-[#F6C8B6] md:h-10 md:w-10">
              <FileSearch className="h-4.5 w-4.5 md:h-5 md:w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-stone-900 sm:text-xl">
                Resume Gap Checker
              </h1>
              <p className="hidden text-xs font-medium text-stone-500 sm:block">AI ATS Matcher</p>
            </div>
          </button>

          {/* Desktop Centered Segmented Navigation */}
          <div className="hidden md:block">{navPills}</div>

          {/* Right Status & Export */}
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium sm:px-2.5 sm:text-xs ${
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
                  <Radio className="h-3 w-3 shrink-0" />
                  <span>Live</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span>Demo</span>
                </>
              )}
            </span>

            {hasReport && activeTab === 'report' && (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setExportOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D8D0C4] bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800 shadow-[0_1px_2px_rgba(28,25,23,0.04)] transition hover:border-stone-400 hover:bg-[#FAF8F4] sm:px-3"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Export</span>
                  <ChevronDown className="h-3 w-3 text-stone-500" />
                </button>

                {exportOpen && (
                  <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-[#E7E1D8] bg-white py-1 shadow-[0_8px_24px_rgba(28,25,23,0.08)]">
                    <button
                      type="button"
                      onClick={() => {
                        setExportOpen(false);
                        onExportMarkdown();
                      }}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-stone-700 transition hover:bg-[#FAF8F4] hover:text-stone-900"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#C2410C]" />
                      Export Markdown (.md)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportOpen(false);
                        onPrintReport();
                      }}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-stone-700 transition hover:bg-[#FAF8F4] hover:text-stone-900"
                    >
                      <Printer className="h-3.5 w-3.5 text-[#C2410C]" />
                      Print / Save PDF
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Segmented Navigation Row */}
        <div className="pb-2.5 md:hidden">{navPills}</div>
      </div>
    </header>
  );
}
