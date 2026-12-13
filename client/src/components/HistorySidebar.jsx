import { Clock, FileText, Plus, Trash2, X } from 'lucide-react';

function scoreBadgeClasses(score) {
  if (score >= 75) {
    return 'bg-[#F3F6EC] text-[#3F6212] border-[#D7E2C2]';
  }
  if (score >= 50) {
    return 'bg-[#FEF6E6] text-[#B45309] border-[#F5DCB0]';
  }
  return 'bg-[#FDF2F4] text-[#9F1239] border-[#F3C8D1]';
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function HistorySidebar({
  history,
  activeId,
  isOpen,
  onClose,
  onNewAnalysis,
  onSelect,
  onDelete,
}) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-stone-900/40 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-[#E7E1D8] bg-[#FFFEFC] transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E7E1D8] px-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
            <Clock className="h-3.5 w-3.5 text-[#C2410C]" />
            Analysis History
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-500 hover:bg-[#F6F3EE] hover:text-stone-900 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={() => {
              onNewAnalysis();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1C1917] px-3.5 py-2.5 text-sm font-medium text-white shadow-[0_1px_2px_rgba(28,25,23,0.12)] transition hover:bg-[#292524] active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            New Analysis
          </button>
        </div>

        <div className="flex-1 space-y-1.5 overflow-y-auto px-3 pb-4">
          {history.length === 0 ? (
            <div className="mt-8 rounded-lg border border-dashed border-[#DDD5C9] bg-[#FAF8F4] p-4 text-center">
              <p className="text-xs font-medium text-stone-600">No saved evaluations yet.</p>
              <p className="mt-1 text-[11px] text-stone-500">
                Upload a resume or load the sample to begin.
              </p>
            </div>
          ) : (
            history.map((item) => {
              const isActive = String(item.id) === String(activeId);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelect(item.id);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(item.id);
                      onClose();
                    }
                  }}
                  className={`group relative cursor-pointer rounded-lg border p-3 transition ${
                    isActive
                      ? 'border-[#E6B8A2] bg-[#FFF8F5] shadow-[0_1px_2px_rgba(194,65,12,0.06)]'
                      : 'border-[#E7E1D8] bg-white hover:border-[#D6CEC2] hover:bg-[#FAF8F4]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-stone-900">
                        {item.job_role}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                        <FileText className="h-3 w-3 shrink-0 text-stone-400" />
                        <span className="truncate">{item.file_name}</span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-md border px-1.5 py-0.5 text-xs font-semibold tabular-nums ${scoreBadgeClasses(
                        item.ats_score
                      )}`}
                    >
                      {item.ats_score}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-stone-400">
                    <span>{formatDate(item.created_at)}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.id);
                      }}
                      className="inline-flex h-6 w-6 items-center justify-center rounded text-stone-400 opacity-0 transition hover:bg-[#FDF2F4] hover:text-[#9F1239] group-hover:opacity-100 focus:opacity-100"
                      aria-label={`Delete ${item.job_role} analysis`}
                      title="Delete analysis"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
