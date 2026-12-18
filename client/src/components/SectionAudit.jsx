import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Lightbulb,
  XCircle,
} from 'lucide-react';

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

function buildQuickWins(sections = [], missingKeywords = [], analysisMode = 'jd_match') {
  const wins = [];
  const missingSections = sections.filter((s) => s.status === 'missing');
  const weakSections = sections.filter((s) => s.status === 'needs_improvement');
  const isGeneral = analysisMode === 'general_audit';

  if (missingSections.length > 0) {
    wins.push({
      text: `Add a concise ${missingSections.map((s) => s.section).join(' & ')} section tailored to the target role.`,
      target: 'audit',
    });
  }
  if (missingKeywords.length > 0) {
    wins.push({
      text: isGeneral
        ? `Address top recommended additions: ${missingKeywords.slice(0, 3).join(', ')}.`
        : `Weave in top missing keywords you genuinely know: ${missingKeywords.slice(0, 3).join(', ')}.`,
      target: 'skills',
    });
  }
  if (weakSections.length > 0) {
    wins.push({
      text: `Quantify impact in ${weakSections.slice(0, 2).map((s) => s.section).join(' and ')} with real outcomes.`,
      target: 'rewrites',
    });
  }
  if (wins.length === 0) {
    wins.push({
      text: 'Strong alignment overall — review bullet phrasing for role-specific clarity before applying.',
      target: 'rewrites',
    });
  }
  return wins.slice(0, 3);
}

export default function SectionAudit({
  sections = [],
  missingKeywords = [],
  analysisMode = 'jd_match',
  highlighted = false,
  onJumpToTarget,
}) {
  const isOdd = sections.length % 2 === 1;
  const quickWins = buildQuickWins(sections, missingKeywords, analysisMode);

  return (
    <section
      id="section-audit-card"
      className={`rounded-xl border bg-white p-5 shadow-[0_1px_3px_rgba(28,25,23,0.04)] transition duration-300 md:p-6 ${
        highlighted
          ? 'border-[#C2410C] ring-2 ring-[#C2410C]/30'
          : 'border-[#E7E1D8]'
      }`}
    >
      <div className="mb-4 flex items-center gap-2">
        <ClipboardList className="h-4 w-4 text-[#C2410C] sm:h-5 sm:w-5" />
        <h3 className="text-base font-semibold text-stone-900">Section-by-Section Audit</h3>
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
                className="rounded-lg border border-[#EFEAE2] bg-[#FAF8F4] p-4 transition hover:-translate-y-0.5 hover:border-[#DED5C8] hover:shadow-[0_4px_12px_rgba(28,25,23,0.05)]"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="text-[15px] font-semibold text-stone-900">{item.section}</h4>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badge}`}
                  >
                    <StatusIcon className="h-3 w-3" />
                    {meta.label}
                  </span>
                </div>

                <p className="text-[13px] leading-relaxed text-stone-600 sm:text-sm">{item.feedback}</p>

                {Array.isArray(item.suggestions) && item.suggestions.length > 0 && (
                  <ul className="mt-2.5 space-y-1.5 border-t border-[#E7E1D8] pt-2.5">
                    {item.suggestions.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-[13px] text-stone-700 sm:text-sm">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C2410C]" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}

          {isOdd && (
            <div className="rounded-lg border border-[#F6C8B6] bg-[#FFF8F5] p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4 text-[#C2410C]" />
                  <h4 className="text-sm font-semibold text-stone-900">Quick Win Action Plan</h4>
                </div>
                <span className="rounded-full border border-[#F6C8B6] bg-[#FFF1EB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#C2410C]">
                  Top Priority
                </span>
              </div>
              <p className="text-[13px] leading-relaxed text-stone-600 sm:text-sm">
                Focus on these highest-impact edits first to lift your ATS match score:
              </p>
              <ul className="mt-2.5 space-y-1.5 border-t border-[#F6C8B6]/70 pt-2.5">
                {quickWins.map((win, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => onJumpToTarget?.(win.target)}
                      className="group flex w-full items-start justify-between gap-2 rounded-md px-1.5 py-1 text-left text-[13px] font-medium text-stone-800 transition hover:bg-white/80 sm:text-sm"
                    >
                      <span className="flex items-start gap-2">
                        <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FFF1EB] text-[10px] font-bold text-[#C2410C]">
                          {i + 1}
                        </span>
                        <span>{win.text}</span>
                      </span>
                      <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C2410C] opacity-0 transition group-hover:opacity-100" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
