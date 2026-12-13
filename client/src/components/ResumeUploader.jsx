import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  FileCheck2,
  FlaskConical,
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
    const dropped = e.dataTransfer?.files?.[0];
    validateAndSetFile(dropped);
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
      setValidationError('Please upload a PDF resume or click "Load Sample Resume & JD".');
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
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-stone-900 md:text-2xl">
            Check Your Resume Gap
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Upload your PDF resume and paste a target job description for a structured ATS review.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#E6B8A2] bg-[#FFF8F5] px-3 py-2 text-xs font-medium text-[#C2410C] transition hover:border-[#C2410C]/60 hover:bg-[#FFF1EB]"
        >
          <FlaskConical className="h-3.5 w-3.5" />
          Load Sample Resume &amp; JD
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-[#E7E1D8] bg-white p-5 shadow-[0_1px_3px_rgba(28,25,23,0.04)] md:p-6"
      >
        {/* PDF Dropzone */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone-500">
            Resume PDF (Max 5 MB)
          </label>

          {file ? (
            <div className="flex items-center justify-between rounded-lg border border-[#D7E2C2] bg-[#F3F6EC] px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#3F6212] ring-1 ring-[#D7E2C2]">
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
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-500 transition hover:bg-white hover:text-[#9F1239]"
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
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 py-9 text-center transition ${
                dragActive
                  ? 'border-[#C2410C] bg-[#FFF1EB]/70'
                  : 'border-[#D6CEC2] bg-[#FAF8F4] hover:border-[#C2410C]/50 hover:bg-[#FFF8F5]'
              }`}
            >
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#E7E1D8] bg-white text-[#C2410C] shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
                <UploadCloud className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-stone-800">
                Drag and drop your PDF resume here
              </p>
              <p className="mt-1 text-xs text-stone-500">
                or <span className="font-medium text-[#C2410C]">browse files</span> · PDF only, up to 5 MB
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

        {/* Target Job Role */}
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
            className="w-full rounded-lg border border-[#D8D0C4] bg-[#FFFEFC] px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 outline-none transition focus:border-[#C2410C] focus:ring-2 focus:ring-[#C2410C]/15"
          />
        </div>

        {/* Job Description */}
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
            rows={8}
            maxLength={20000}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description including responsibilities and required skills..."
            className="w-full resize-y rounded-lg border border-[#D8D0C4] bg-[#FFFEFC] px-3.5 py-3 text-sm leading-relaxed text-stone-900 placeholder-stone-400 outline-none transition focus:border-[#C2410C] focus:ring-2 focus:ring-[#C2410C]/15"
          />
        </div>

        {validationError && (
          <div className="flex items-start gap-2 rounded-lg border border-[#F3C8D1] bg-[#FDF2F4] px-3.5 py-2.5 text-xs text-[#9F1239]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-stone-500">
            Files are parsed in memory and never stored publicly.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1C1917] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_1px_2px_rgba(28,25,23,0.12)] transition hover:bg-[#C2410C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Analyzing...' : 'Analyze Resume'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
