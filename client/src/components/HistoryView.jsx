import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Clock,
  FileText,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';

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
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'highest' | 'lowest'
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const stats = useMemo(() => {
    const total = history.length;
    if (total === 0) return { total: 0, avg: 0, best: 0 };
    const scores = history.map((h) => Number(h.ats_score) || 0);
    const sum = scores.reduce((a, b) => a + b, 0);
    return {
      total,
      avg: Math.round(sum / total),
      best: Math.max(...scores),
    };
  }, [history]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? history.filter(
          (item) =>
            (item.job_role || '').toLowerCase().includes(q) ||
            (item.file_name || '').toLowerCase().includes(q)
        )
      : [...history];

    if (sortBy === 'highest') {
      list.sort((a, b) => (b.ats_score ?? 0) - (a.ats_score ?? 0));
    } else if (sortBy === 'lowest') {
      list.sort((a, b) => (a.ats_score ?? 0) - (b.ats_score ?? 0));
    } else {
      list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    return list;
  }, [history, query, sortBy]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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

      {/* Compact KPI Strip */}
      {history.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E7E1D8] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Total Scans
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-stone-900">
              {stats.total}
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E1D8] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Average Score
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#C2410C]">
              {stats.avg}
              <span className="ml-0.5 text-sm font-medium text-stone-400">/100</span>
            </p>
          </div>
          <div className="rounded-xl border border-[#E7E1D8] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Best Score
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#3F6212]">
              {stats.best}
              <span className="ml-0.5 text-sm font-medium text-stone-400">/100</span>
            </p>
          </div>
        </div>
      )}

      {/* Role Score Comparison (when 2+ scans exist) */}
      {history.length >= 2 && (
        <div className="rounded-2xl border border-[#E7E1D8] bg-white p-5 shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#C2410C]" />
              <h3 className="text-sm font-semibold text-stone-900">
                Role Score Comparison
              </h3>
            </div>
            <span className="text-[11px] text-stone-500">
              Click any role to open report
            </span>
          </div>

          <div className="space-y-2.5">
            {history.slice(0, 6).map((item) => {
              const score = Math.max(0, Math.min(100, Number(item.ats_score) || 0));
              const barColor =
                score >= 75
                  ? 'bg-[#4D7C0F]'
                  : score >= 50
                  ? 'bg-[#C2410C]'
                  : 'bg-[#9F1239]';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className="group block w-full rounded-lg px-2 py-1 text-left transition hover:bg-[#FAF8F4]"
                >
                  <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                    <span className="truncate font-medium text-stone-800 group-hover:text-[#C2410C]">
                      {item.job_role}{' '}
                      <span className="font-normal text-stone-400">
                        · {item.file_name}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-stone-900">
                      {score}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFEAE2]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Sort Bar */}
      {history.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by role or file name..."
              className="w-full rounded-xl border border-[#D8D0C4] bg-white py-2 pl-9 pr-3 text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-[#C2410C] focus:ring-2 focus:ring-[#C2410C]/15"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="history-sort" className="text-xs font-medium text-stone-500">
              Sort:
            </label>
            <select
              id="history-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-[#D8D0C4] bg-white px-3 py-2 text-xs font-medium text-stone-800 outline-none transition focus:border-[#C2410C] focus:ring-2 focus:ring-[#C2410C]/15"
            >
              <option value="newest">Newest</option>
              <option value="highest">Highest Score</option>
              <option value="lowest">Lowest Score</option>
            </select>
          </div>
        </div>
      )}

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
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E7E1D8] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-stone-700">No matching evaluations found.</p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-2 text-xs font-medium text-[#C2410C] hover:underline"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isActive = String(item.id) === String(activeId);
            const isConfirming = String(confirmDeleteId) === String(item.id);
            return (
              <div
                key={item.id}
                onClick={() => {
                  if (!isConfirming) onSelect(item.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (!isConfirming && (e.key === 'Enter' || e.key === ' ')) {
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
                  {isConfirming ? (
                    <div
                      className="flex w-full items-center justify-between gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="text-xs font-medium text-[#9F1239]">Delete report?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDelete(item.id);
                          }}
                          className="rounded-md bg-[#9F1239] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#881337]"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md border border-[#D8D0C4] bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 transition hover:bg-[#FAF8F4]"
                        >
                          No
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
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
                            setConfirmDeleteId(item.id);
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
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
