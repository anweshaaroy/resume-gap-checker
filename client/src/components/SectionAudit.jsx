import { AlertTriangle, CheckCircle2, ClipboardList, XCircle } from 'lucide-react';

const STATUS_STYLE = {
  good: {
    label: 'Strong',
    icon: CheckCircle2,
    badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  },
  needs_improvement: {
    label: 'Needs Improvement',
    icon: AlertTriangle,
    badge: 'border-amber-400/30 bg-amber-400/10 text-amber-400',
  },
  missing: {
    label: 'Missing',
    icon: XCircle,
    badge: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
  },
};

export default function SectionAudit({ sections = [] }) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-5 md:p-6">
      <div className="mb-4 flex items-center gap-2">
        <ClipboardList className="h-4 w-4 text-emerald-400" />
        <h3 className="text-sm font-semibold text-slate-100">Section-by-Section Audit</h3>
      </div>

      {sections.length === 0 ? (
        <p className="text-xs text-slate-500">No section audit details returned.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {sections.map((item, idx) => {
            const meta = STATUS_STYLE[item.status] || STATUS_STYLE.needs_improvement;
            const StatusIcon = meta.icon;
            return (
              <div
                key={`${item.section}-${idx}`}
                className="rounded-lg border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="text-sm font-medium text-slate-100">{item.section}</h4>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badge}`}
                  >
                    <StatusIcon className="h-3 w-3" />
                    {meta.label}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-slate-400">{item.feedback}</p>

                {Array.isArray(item.suggestions) && item.suggestions.length > 0 && (
                  <ul className="mt-2.5 space-y-1 border-t border-slate-800/80 pt-2.5">
                    {item.suggestions.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
