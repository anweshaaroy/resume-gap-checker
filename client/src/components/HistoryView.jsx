import { ArrowUpRight, Clock, FileText, Plus, Trash2 } from 'lucide-react';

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
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function HistoryView({
  history,
  activeId,
  onSelect,
  onDelete,
  onNewAnalysis,
}) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-stone-900">
            Saved Evaluations
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Revisit previous ATS scores, compare target roles, or remove old reports.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewAnalysis}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-white shadow-[0_1px_2px_rgba(28,25,23,0.12)] transition hover:bg-[#C2410C]"
        >
          <Plus className="h-4 w-4" />
          New Analysis
        </button>
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D6CEC2] bg-white px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF8F4] text-stone-400 ring-1 ring-[#E7E1D8]">
            <Clock className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-stone-800">No evaluations saved yet</p>
          <p className="mt-1 text-xs text-stone-500">
            Run your first resume analysis to start building history.
          </p>
          <button
            type="button"
            onClick={onNewAnalysis}
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-[#E6B8A2] bg-[#FFF8F5] px-3.5 py-2 text-xs font-semibold text-[#C2410C] transition hover:bg-[#FFF1EB]"
          >
            Start an Analysis
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {history.map((item) => {
            const isActive = String(item.id) === String(activeId);
            return (
              <div
                key={item.id}
                onClick={() => onSelect(item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(item.id);
                  }
                }}
                className={`group flex cursor-pointer flex-col justify-between rounded-2xl border bg-white p-5 transition ${
                  isActive
                    ? 'border-[#E6B8A2] bg-[#FFF8F5] shadow-[0_2px_8px_rgba(194,65,12,0.08)]'
                    : 'border-[#E7E1D8] shadow-[0_1px_3px_rgba(28,25,23,0.04)] hover:border-[#D6CEC2] hover:shadow-[0_4px_12px_rgba(28,25,23,0.06)]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-semibold text-stone-900 group-hover:text-[#C2410C]">
                      {item.job_role}
                    </h3>
                    <span
                      className={`shrink-0 rounded-lg border px-2 py-0.5 text-sm font-bold tabular-nums ${scoreBadgeClasses(
                        item.ats_score
                      )}`}
                    >
                      {item.ats_score}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-1.5 text-xs text-stone-500">
                    <FileText className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                    <span className="truncate">{item.file_name}</span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#EFEAE2] pt-3">
                  <div className="flex items-center gap-2 text-[11px] text-stone-500">
                    <span>{formatDate(item.created_at)}</span>
                    <span className="text-stone-300">·</span>
                    <span className="capitalize">{item.provider_used}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.id);
                      }}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-stone-400 transition hover:bg-[#FDF2F4] hover:text-[#9F1239]"
                      aria-label={`Delete ${item.job_role} analysis`}
                      title="Delete analysis"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-stone-400 transition group-hover:bg-[#FAF8F4] group-hover:text-[#C2410C]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
