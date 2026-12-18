import { useState } from 'react';
import { Check, CheckCircle2, Copy, TrendingUp, XCircle } from 'lucide-react';

export default function SkillGapCard({
  matchedSkills = [],
  missingKeywords = [],
  analysisMode = 'jd_match',
  checkedKeywords = new Set(),
  onToggleKeyword,
  highlighted = false,
}) {
  const [copiedKey, setCopiedKey] = useState(null);

  const isGeneral = analysisMode === 'general_audit';
  const leftTitle = isGeneral ? 'Detected Strengths' : 'Matched Skills';
  const rightTitle = isGeneral ? 'Recommended Additions' : 'Missing Keywords';

  async function handleCopy(text, key) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  const checkedCount = checkedKeywords.size;
  const projectedBoost = Math.min(18, checkedCount * 2);

  return (
    <section id="skill-gap-section" className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Matched Skills / Strengths */}
      <div className="rounded-xl border border-[#E7E1D8] bg-white p-5 shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#4D7C0F] sm:h-5 sm:w-5" />
            <h3 className="text-base font-semibold text-stone-900">{leftTitle}</h3>
          </div>
          <span className="rounded-md border border-[#D7E2C2] bg-[#F3F6EC] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#3F6212]">
            {matchedSkills.length}
          </span>
        </div>

        {matchedSkills.length === 0 ? (
          <p className="text-xs text-stone-500">No direct keyword matches detected.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {matchedSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center rounded-md border border-[#D7E2C2] bg-[#F3F6EC] px-2.5 py-1 text-xs font-medium text-[#3F6212] sm:text-[13px]"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Missing Keywords / Recommended Additions (Interactive Checklist) */}
      <div
        className={`rounded-xl border bg-white p-5 shadow-[0_1px_3px_rgba(28,25,23,0.04)] transition duration-300 ${
          highlighted
            ? 'border-[#C2410C] ring-2 ring-[#C2410C]/30'
            : 'border-[#E7E1D8]'
        }`}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4 text-[#9F1239] sm:h-5 sm:w-5" />
            <h3 className="text-base font-semibold text-stone-900">{rightTitle}</h3>
            <span className="rounded-md border border-[#F3C8D1] bg-[#FDF2F4] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#9F1239]">
              {missingKeywords.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {checkedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#D7E2C2] bg-[#F3F6EC] px-2 py-0.5 text-[11px] font-semibold text-[#3F6212]">
                <TrendingUp className="h-3 w-3" />
                +{projectedBoost} pts est.
              </span>
            )}

            {missingKeywords.length > 0 && (
              <button
                type="button"
                onClick={() => handleCopy(missingKeywords.join(', '), '__all__')}
                className="no-print inline-flex items-center gap-1 rounded-md border border-[#D8D0C4] bg-[#FAF8F4] px-2 py-1 text-[11px] font-medium text-stone-700 transition hover:border-stone-400 hover:bg-white"
              >
                {copiedKey === '__all__' ? (
                  <>
                    <Check className="h-3 w-3 text-[#4D7C0F]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy All
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {missingKeywords.length === 0 ? (
          <p className="text-xs font-medium text-[#3F6212]">
            Great coverage — no critical JD keywords are missing.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {missingKeywords.map((keyword) => {
                const isChecked = checkedKeywords.has(keyword);
                const isCopied = copiedKey === keyword;
                return (
                  <div
                    key={keyword}
                    className={`inline-flex max-w-full items-center rounded-md border text-xs font-medium transition active:scale-95 sm:text-[13px] ${
                      isChecked
                        ? 'border-[#D7E2C2] bg-[#F3F6EC] text-[#3F6212]'
                        : 'border-[#F3C8D1] bg-[#FDF2F4] text-[#9F1239]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleKeyword?.(keyword)}
                      title="Mark as planned / added to simulate ATS score"
                      className="inline-flex min-w-0 items-center gap-1.5 py-1 pl-2.5 pr-1.5 text-left"
                    >
                      <span
                        className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border text-[9px] ${
                          isChecked
                            ? 'border-[#4D7C0F] bg-[#4D7C0F] text-white'
                            : 'border-[#F3C8D1] bg-white'
                        }`}
                      >
                        {isChecked && <Check className="h-2.5 w-2.5" />}
                      </span>
                      <span className={`break-words ${isChecked ? 'line-through opacity-80' : ''}`}>
                        {keyword}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(keyword, keyword)}
                      title="Copy keyword"
                      className="no-print border-l border-current/15 py-1 pl-1.5 pr-2 opacity-65 transition hover:opacity-100"
                    >
                      {isCopied ? (
                        <Check className="h-3 w-3 text-[#4D7C0F]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="no-print mt-3 text-[11px] text-stone-400">
              Click a pill to simulate your ATS score boost as you update your resume.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
