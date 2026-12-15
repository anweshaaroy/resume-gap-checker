import { useState } from 'react';
import { Check, CheckCircle2, Copy, XCircle } from 'lucide-react';

export default function SkillGapCard({
  matchedSkills = [],
  missingKeywords = [],
  analysisMode = 'jd_match',
}) {
  const isGeneral = analysisMode === 'general_audit';
  const leftTitle = isGeneral ? 'Detected Strengths' : 'Matched Skills';
  const rightTitle = isGeneral ? 'Recommended Additions' : 'Missing Keywords';
  const [copiedKey, setCopiedKey] = useState(null);

  async function handleCopy(text, key) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Matched Skills */}
      <div className="rounded-xl border border-[#E7E1D8] bg-white p-5 shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#4D7C0F]" />
            <h3 className="text-sm font-semibold text-stone-900">{leftTitle}</h3>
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
                className="inline-flex items-center rounded-md border border-[#D7E2C2] bg-[#F3F6EC] px-2.5 py-1 text-xs font-medium text-[#3F6212]"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Missing Keywords */}
      <div className="rounded-xl border border-[#E7E1D8] bg-white p-5 shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4 text-[#9F1239]" />
            <h3 className="text-sm font-semibold text-stone-900">{rightTitle}</h3>
            <span className="rounded-md border border-[#F3C8D1] bg-[#FDF2F4] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#9F1239]">
              {missingKeywords.length}
            </span>
          </div>

          {missingKeywords.length > 0 && (
            <button
              type="button"
              onClick={() => handleCopy(missingKeywords.join(', '), '__all__')}
              className="inline-flex items-center gap-1 rounded-md border border-[#D8D0C4] bg-[#FAF8F4] px-2 py-1 text-[11px] font-medium text-stone-700 transition hover:border-stone-400 hover:bg-white"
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

        {missingKeywords.length === 0 ? (
          <p className="text-xs font-medium text-[#3F6212]">
            Great coverage — no critical JD keywords are missing.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {missingKeywords.map((keyword) => {
              const isCopied = copiedKey === keyword;
              return (
                <button
                  key={keyword}
                  type="button"
                  onClick={() => handleCopy(keyword, keyword)}
                  title="Click to copy keyword"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#F3C8D1] bg-[#FDF2F4] px-2.5 py-1 text-xs font-medium text-[#9F1239] transition hover:border-[#9F1239]/50 hover:bg-[#FCE7EB]"
                >
                  <span>{keyword}</span>
                  {isCopied ? (
                    <Check className="h-3 w-3 text-[#4D7C0F]" />
                  ) : (
                    <Copy className="h-3 w-3 opacity-60" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
