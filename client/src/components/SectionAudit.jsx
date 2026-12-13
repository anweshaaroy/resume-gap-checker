import { AlertTriangle, CheckCircle2, ClipboardList, XCircle } from 'lucide-react';

const STATUS_STYLE = {
  good: {
    label: 'Strong',
    icon: CheckCircle2,
    badge: 'border-[#D7E2C2] bg-[#F3F6EC] text-[#3F6212]',
  },
  needs_improvement: {
    label: 'Needs Improvement',
    icon: AlertTriangle,
    badge: 'border-[#F5DCB0] bg-[#FEF6E6] text-[#B45309]',
  },
  missing: {
    label: 'Missing',
    icon: XCircle,
    badge: 'border-[#F3C8D1] bg-[#FDF2F4] text-[#9F1239]',
  },
};

export default function SectionAudit({ sections = [] }) {
  return (
    <section className="rounded-xl border border-[#E7E1D8] bg-white p-5 shadow-[0_1px_3px_rgba(28,25,23,0.04)] md:p-6">
      <div className="mb-4 flex items-center gap-2">
        <ClipboardList className="h-4 w-4 text-[#C2410C]" />
        <h3 className="text-sm font-semibold text-stone-900">Section-by-Section Audit</h3>
      </div>

      {sections.length === 0 ? (
        <p className="text-xs text-stone-500">No section audit details returned.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {sections.map((item, idx) => {
            const meta = STATUS_STYLE[item.status] || STATUS_STYLE.needs_improvement;
            const StatusIcon = meta.icon;
            return (
              <div
                key={`${item.section}-${idx}`}
                className="rounded-lg border border-[#EFEAE2] bg-[#FAF8F4] p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-stone-900">{item.section}</h4>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badge}`}
                  >
                    <StatusIcon className="h-3 w-3" />
                    {meta.label}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-stone-600">{item.feedback}</p>

                {Array.isArray(item.suggestions) && item.suggestions.length > 0 && (
                  <ul className="mt-2.5 space-y-1 border-t border-[#E7E1D8] pt-2.5">
                    {item.suggestions.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-stone-700">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C2410C]" />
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
