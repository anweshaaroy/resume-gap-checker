import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Database,
  PenLine,
  RotateCcw,
  Sparkles,
  TrendingUp,
  XCircle,
  Zap,
} from 'lucide-react';

const PROVIDER_META = {
  groq: {
    label: 'Groq AI',
    icon: Zap,
    classes: 'border-[#D7E2C2] bg-[#F3F6EC] text-[#3F6212]',
  },
  gemini: {
    label: 'Gemini Fallback',
    icon: Sparkles,
    classes: 'border-[#C7DDF0] bg-[#F0F7FC] text-[#1E4E79]',
  },
  openrouter: {
    label: 'OpenRouter Fallback',
    icon: Cpu,
    classes: 'border-[#F5DCB0] bg-[#FEF6E6] text-[#B45309]',
  },
  cache: {
    label: 'Instant Cache',
    icon: Database,
    classes: 'border-[#F6C8B6] bg-[#FFF1EB] text-[#C2410C]',
  },
  demo: {
    label: 'Demo Mode',
    icon: Sparkles,
    classes: 'border-[#F6C8B6] bg-[#FFF1EB] text-[#C2410C]',
  },
};

const BREAKDOWN_LABELS = [
  { key: 'keyword_alignment', label: 'Keyword Match' },
  { key: 'skill_relevance', label: 'Skills Alignment' },
  { key: 'experience_fit', label: 'Experience Impact' },
  { key: 'formatting_clarity', label: 'Formatting' },
];

function getScorePalette(score, isGeneral = false) {
  if (score >= 75) {
    return {
      gradStart: '#C2410C',
      gradEnd: '#EA580C',
      text: 'text-[#C2410C]',
      verdict: isGeneral ? 'Strong Profile' : 'Strong Match',
    };
  }
  if (score >= 50) {
    return {
      gradStart: '#B45309',
      gradEnd: '#D97706',
      text: 'text-[#B45309]',
      verdict: isGeneral ? 'Moderate Profile' : 'Moderate Match',
    };
  }
  return {
    gradStart: '#9F1239',
    gradEnd: '#E11D48',
    text: 'text-[#9F1239]',
    verdict: 'Needs Work',
  };
}

function getBarColor(score) {
  if (score >= 75) return 'bg-[#4D7C0F]';
  if (score >= 50) return 'bg-[#C2410C]';
  return 'bg-[#9F1239]';
}

export default function ScoreGauge({
  report,
  simulatedBoost = 0,
  onResetSimulation,
}) {
  const isGeneral = report.analysis_mode === 'general_audit';
  const baseScore = Math.max(0, Math.min(100, Number(report.ats_score) || 0));
  const targetScore = Math.min(100, baseScore + simulatedBoost);
  const [displayScore, setDisplayScore] = useState(0);

  const palette = getScorePalette(targetScore, isGeneral);
  const breakdown = report.score_breakdown || {};
  const provider = PROVIDER_META[report.provider_used] || PROVIDER_META.demo;
  const ProviderIcon = provider.icon;

  const matchedCount = (report.matched_skills || []).length;
  const gapCount = (report.missing_keywords || []).length;
  const rewriteCount = (report.bullet_rewrites || []).length;

  useEffect(() => {
    let frameId;
    const fromVal = displayScore;
    const duration = 450;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(fromVal + (targetScore - fromVal) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    }

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetScore, report.id]);

  const size = 152;
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayScore / 100) * circumference;
  const gradientId = `score-ring-grad-${report.id || 'active'}`;

  return (
    <section className="rounded-xl border border-[#E7E1D8] bg-white p-5 shadow-[0_2px_10px_rgba(28,25,23,0.04)] md:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEAE2] pb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-stone-900">
            {report.job_role}
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            {report.file_name} · Analyzed{' '}
            {new Date(report.created_at).toLocaleString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {simulatedBoost > 0 && (
            <button
              type="button"
              onClick={onResetSimulation}
              title="Reset simulated checklist"
              className="no-print inline-flex items-center gap-1.5 rounded-full border border-[#D7E2C2] bg-[#F3F6EC] px-2.5 py-1 text-xs font-semibold text-[#3F6212] transition hover:bg-[#E7EED8]"
            >
              <TrendingUp className="h-3.5 w-3.5" />
              Simulated +{targetScore - baseScore}
              <RotateCcw className="h-3 w-3 opacity-75" />
            </button>
          )}

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${provider.classes}`}
            title={
              report.cached_from
                ? `Served from PostgreSQL cache (originally generated by ${report.cached_from})`
                : `Analysis engine: ${provider.label}`
            }
          >
            <ProviderIcon className="h-3.5 w-3.5" />
            {provider.label}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        {/* Circular 2-Stop Gradient Gauge */}
        <div className="flex flex-col items-center justify-center md:col-span-4">
          <div className="relative" style={{ width: size, height: size }}>
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="-rotate-90"
            >
              <defs>
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={palette.gradStart} />
                  <stop offset="100%" stopColor={palette.gradEnd} />
                </linearGradient>
              </defs>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#EFEAE2"
                strokeWidth={strokeWidth}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-4xl font-bold tabular-nums ${palette.text}`}>
                {displayScore}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-wider text-stone-500">
                ATS Score
              </span>
            </div>
          </div>
          <p className={`mt-2 text-xs font-semibold ${palette.text}`}>{palette.verdict}</p>
        </div>

        {/* Category Breakdown Bars */}
        <div className="space-y-4 md:col-span-8">
          {BREAKDOWN_LABELS.map(({ key, label }) => {
            const displayLabel =
              isGeneral && key === 'keyword_alignment' ? 'Keyword Clarity' : label;
            const val = Math.max(0, Math.min(100, Number(breakdown[key]) || 0));
            return (
              <div key={key}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-stone-700">{displayLabel}</span>
                  <span className="font-semibold tabular-nums text-stone-900">{val}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFEAE2]">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${getBarColor(val)}`}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick-Stats Strip */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 border-t border-[#EFEAE2] pt-4 text-[11px] sm:gap-2 sm:text-xs md:justify-start">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#D7E2C2] bg-[#F3F6EC] px-2 py-1 font-medium text-[#3F6212] sm:gap-1.5 sm:px-2.5">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          {matchedCount} {isGeneral ? 'Strengths' : 'Matched'}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#F3C8D1] bg-[#FDF2F4] px-2 py-1 font-medium text-[#9F1239] sm:gap-1.5 sm:px-2.5">
          <XCircle className="h-3.5 w-3.5 shrink-0" />
          {gapCount} {isGeneral ? 'Additions' : 'Gaps'}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E1D8] bg-[#FAF8F4] px-2 py-1 font-medium text-stone-700 sm:gap-1.5 sm:px-2.5">
          <PenLine className="h-3.5 w-3.5 shrink-0 text-[#C2410C]" />
          {rewriteCount} Rewrites
        </span>
      </div>
    </section>
  );
}
