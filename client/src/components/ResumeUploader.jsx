import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FlaskConical,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  SAMPLE_JOB_DESCRIPTION,
  SAMPLE_JOB_ROLE,
  createSamplePdfFile,
} from '../data/sampleData.js';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MIN_JD_LENGTH = 30;

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumeUploader({ onAnalyze, isSubmitting }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [jobRole, setJobRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState('');

  const step1Done = Boolean(file);
  const jdLen = jobDescription.trim().length;
  const step2Done = jdLen >= MIN_JD_LENGTH;
  const jdQuality =
    jdLen === 0
      ? null
      : jdLen < 150
      ? {
          label: 'Short — add responsibilities & required skills for better accuracy',
          color: 'text-[#B45309]',
          bar: 'bg-[#B45309]',
          pct: Math.min(35, Math.round((jdLen / 150) * 35)),
        }
      : jdLen < 400
      ? {
          label: 'Good length',
          color: 'text-[#C2410C]',
          bar: 'bg-[#C2410C]',
          pct: 68,
        }
      : {
          label: 'Detailed — optimal for ATS matching',
          color: 'text-[#3F6212]',
          bar: 'bg-[#4D7C0F]',
          pct: 100,
        };

  function validateAndSetFile(candidate) {
    if (!candidate) return;
    const isPdf =
      candidate.type === 'application/pdf' ||
      candidate.name.toLowerCase().endsWith('.pdf');

    if (!isPdf) {
      setValidationError('Please upload a valid PDF file (.pdf).');
      return;
    }
    if (candidate.size > MAX_FILE_BYTES) {
      setValidationError('File exceeds the 5 MB limit. Please upload a smaller PDF.');
      return;
    }
    setValidationError('');
    setFile(candidate);
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    validateAndSetFile(e.dataTransfer?.files?.[0]);
  }

  function handleLoadSample() {
    setFile(createSamplePdfFile());
    setJobRole(SAMPLE_JOB_ROLE);
    setJobDescription(SAMPLE_JOB_DESCRIPTION);
    setValidationError('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!file) {
      setValidationError('Please upload a PDF resume or click "Load Sample".');
      return;
    }
    if (jobDescription.trim().length < MIN_JD_LENGTH) {
      setValidationError(`Please paste a Job Description (at least ${MIN_JD_LENGTH} characters).`);
      return;
    }
    setValidationError('');
    onAnalyze({ file, jobRole, jobDescription });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10"
    >
      {/* Left Column — Editorial Intro + Steps + PDF Dropzone */}
      <div className="space-y-6 lg:col-span-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6C8B6] bg-[#FFF1EB] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#C2410C]">
            ATS Studio
          </span>
          <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-stone-900 md:text-[2.15rem]">
            Measure your resume against any role.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
            Get an honest ATS compatibility score, uncover missing keywords, audit every section, and rewrite weak bullets in seconds.
          </p>
        </div>

        {/* 3-Step Indicator */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
              step1Done
                ? 'border-[#D7E2C2] bg-[#F3F6EC] text-[#3F6212]'
                : 'border-[#E7E1D8] bg-white text-stone-700'
            }`}
          >
            {step1Done ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <span className="text-[10px] font-bold text-[#C2410C]">1</span>
            )}
            Upload PDF
          </span>
          <span className="text-stone-400">→</span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
              step2Done
                ? 'border-[#D7E2C2] bg-[#F3F6EC] text-[#3F6212]'
                : 'border-[#E7E1D8] bg-white text-stone-700'
            }`}
          >
            {step2Done ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <span className="text-[10px] font-bold text-[#C2410C]">2</span>
            )}
            Paste JD
          </span>
          <span className="text-stone-400">→</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E1D8] bg-white px-2.5 py-1 font-medium text-stone-500">
            <span className="text-[10px] font-bold text-[#C2410C]">3</span>
            ATS Plan
          </span>
        </div>

        {/* PDF Dropzone Card */}
        <div className="rounded-2xl border border-[#E7E1D8] bg-white p-4 shadow-[0_2px_8px_rgba(28,25,23,0.04)]">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Resume PDF
            </span>
            <span className="text-[11px] text-stone-400">Max 5 MB</span>
          </div>

          {file ? (
            <div className="flex items-center justify-between rounded-xl border border-[#D7E2C2] bg-[#F3F6EC] px-4 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#3F6212] ring-1 ring-[#D7E2C2]">
                  <FileCheck2 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-stone-900">
                    {file.name}
                  </p>
                  <p className="text-xs text-stone-600">
                    {formatFileSize(file.size)} · Ready to analyze
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  if (inputRef.current) inputRef.current.value = '';
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 transition hover:bg-white hover:text-[#9F1239]"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition ${
                dragActive
                  ? 'border-[#C2410C] bg-[#FFF1EB]/70'
                  : 'border-[#D6CEC2] bg-[#FAF8F4] hover:border-[#C2410C]/55 hover:bg-[#FFF8F5]'
              }`}
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E7E1D8] bg-white text-[#C2410C] shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
                <UploadCloud className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-stone-800">
                Drop your PDF resume here
              </p>
              <p className="mt-1 text-xs text-stone-500">
                or <span className="font-medium text-[#C2410C]">browse from computer</span>
              </p>
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => validateAndSetFile(e.target.files?.[0])}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E6B8A2] bg-[#FFF8F5] px-4 py-2.5 text-xs font-semibold text-[#C2410C] transition hover:border-[#C2410C]/60 hover:bg-[#FFF1EB] sm:w-auto"
        >
          <FlaskConical className="h-3.5 w-3.5" />
          Load Sample Resume &amp; JD
        </button>
      </div>

      {/* Right Column — Role & Job Description Studio Card */}
      <div className="rounded-2xl border border-[#E7E1D8] bg-white p-5 shadow-[0_4px_16px_rgba(28,25,23,0.04)] md:p-7 lg:col-span-7">
        <div className="space-y-5">
          <div>
            <label
              htmlFor="job-role"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500"
            >
              Target Job Role
            </label>
            <input
              id="job-role"
              type="text"
              maxLength={150}
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              placeholder="e.g., Backend Engineer, Full-Stack Developer"
              className="w-full rounded-xl border border-[#D8D0C4] bg-[#FFFEFC] px-4 py-3 text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-[#C2410C] focus:ring-2 focus:ring-[#C2410C]/15"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="job-description"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Job Description
              </label>
              <span className="text-[11px] tabular-nums text-stone-400">
                {jobDescription.trim().length} / 20,000
              </span>
            </div>
            <textarea
              id="job-description"
              rows={11}
              maxLength={20000}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description including responsibilities, qualifications, and required skills..."
              className="w-full resize-y rounded-xl border border-[#D8D0C4] bg-[#FFFEFC] px-4 py-3.5 text-sm leading-relaxed text-stone-900 placeholder-stone-400 outline-none transition focus:border-[#C2410C] focus:ring-2 focus:ring-[#C2410C]/15"
            />
            {jdQuality && (
              <div className="mt-2 space-y-1">
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#EFEAE2]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${jdQuality.bar}`}
                    style={{ width: `${jdQuality.pct}%` }}
                  />
                </div>
                <p className={`text-[11px] font-medium ${jdQuality.color}`}>
                  JD Quality: {jdQuality.label}
                </p>
              </div>
            )}
          </div>

          {validationError && (
            <div className="flex items-start gap-2 rounded-xl border border-[#F3C8D1] bg-[#FDF2F4] px-3.5 py-2.5 text-xs text-[#9F1239]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-[#EFEAE2] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#4D7C0F]" />
              <span>Parsed in memory — never exposed publicly.</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1C1917] px-6 py-3 text-sm font-semibold text-white shadow-[0_2px_6px_rgba(28,25,23,0.16)] transition hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Analyzing...' : 'Analyze Resume'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
