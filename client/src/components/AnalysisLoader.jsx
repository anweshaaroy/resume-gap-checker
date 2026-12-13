import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

const STEPS = [
  { label: 'Parsing PDF text in memory', delayMs: 0 },
  { label: 'Checking SHA-256 cache', delayMs: 650 },
  { label: 'Scoring with AI providers', delayMs: 1350 },
  { label: 'Formatting ATS report', delayMs: 3200 },
];

export default function AnalysisLoader() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timers = STEPS.slice(1).map((step, idx) =>
      setTimeout(() => setActiveIndex(idx + 1), step.delayMs)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-[#E7E1D8] bg-white p-8 shadow-[0_4px_16px_rgba(28,25,23,0.04)] md:p-10">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF1EB] text-[#C2410C] ring-1 ring-[#F6C8B6]">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <h3 className="text-base font-semibold text-stone-900">
          Analyzing Resume &amp; Matching Keywords
        </h3>
        <p className="mt-1 text-xs text-stone-500">
          This usually takes just a moment — cached matches return instantly.
        </p>
      </div>

      <ol className="mt-7 space-y-3 border-t border-[#EFEAE2] pt-6">
        {STEPS.map((step, idx) => {
          const isDone = idx < activeIndex;
          const isCurrent = idx === activeIndex;
          return (
            <li
              key={step.label}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                isCurrent
                  ? 'bg-[#FFF8F5] font-medium text-stone-900 ring-1 ring-[#F6C8B6]'
                  : isDone
                  ? 'text-[#3F6212]'
                  : 'text-stone-400'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4D7C0F]" />
              ) : isCurrent ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#C2410C]" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-stone-300" />
              )}
              <span>{step.label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
