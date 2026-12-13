import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import {
  analyzeResume,
  deleteHistory,
  formatReportAsMarkdown,
  getHistory,
  getHistoryById,
} from '../services/api.js';
import Header from '../components/Header.jsx';
import HistorySidebar from '../components/HistorySidebar.jsx';
import ResumeUploader from '../components/ResumeUploader.jsx';
import ScoreGauge from '../components/ScoreGauge.jsx';
import SkillGapCard from '../components/SkillGapCard.jsx';
import SectionAudit from '../components/SectionAudit.jsx';
import BulletRewriter from '../components/BulletRewriter.jsx';

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [view, setView] = useState('upload'); // 'upload' | 'loading' | 'report'
  const [report, setReport] = useState(null);
  const [apiMode, setApiMode] = useState('demo'); // 'live' | 'demo'
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadInitialHistory() {
      try {
        const res = await getHistory();
        if (!mounted) return;
        setApiMode(res.mode);
        setHistory(res.items);
      } catch (err) {
        if (!mounted) return;
        setError(err.message || 'Could not load history.');
      }
    }
    loadInitialHistory();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleAnalyze(payload) {
    setError(null);
    setView('loading');
    try {
      const res = await analyzeResume(payload);
      setApiMode(res.mode);
      setReport(res.report);
      setActiveId(res.report.id);
      setHistory((prev) => {
        const filtered = prev.filter((item) => String(item.id) !== String(res.report.id));
        const summary = {
          id: res.report.id,
          file_name: res.report.file_name,
          job_role: res.report.job_role,
          ats_score: res.report.ats_score,
          provider_used: res.report.provider_used,
          created_at: res.report.created_at,
        };
        return [summary, ...filtered];
      });
      setView('report');
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.');
      setView('upload');
    }
  }

  async function handleSelectHistory(id) {
    setError(null);
    setView('loading');
    try {
      const res = await getHistoryById(id);
      setApiMode(res.mode);
      setReport(res.report);
      setActiveId(res.report.id);
      setView('report');
    } catch (err) {
      setError(err.message || 'Could not open this report.');
      setView(report ? 'report' : 'upload');
    }
  }

  async function handleDeleteHistory(id) {
    setError(null);
    try {
      const res = await deleteHistory(id);
      setApiMode(res.mode);
      setHistory((prev) => prev.filter((item) => String(item.id) !== String(id)));
      if (String(activeId) === String(id)) {
        setActiveId(null);
        setReport(null);
        setView('upload');
      }
    } catch (err) {
      setError(err.message || 'Could not delete this report.');
    }
  }

  function handleNewAnalysis() {
    setError(null);
    setActiveId(null);
    setReport(null);
    setView('upload');
  }

  function handleExportMarkdown() {
    if (!report) return;
    const md = formatReportAsMarkdown(report);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeRole = (report.job_role || 'report')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    a.href = url;
    a.download = `resume-gap-${safeRole || 'report'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      <HistorySidebar
        history={history}
        activeId={activeId}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewAnalysis={handleNewAnalysis}
        onSelect={handleSelectHistory}
        onDelete={handleDeleteHistory}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          apiMode={apiMode}
          report={view === 'report' ? report : null}
          onOpenSidebar={() => setSidebarOpen(true)}
          onExportMarkdown={handleExportMarkdown}
        />

        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8">
          {error && (
            <div className="mx-auto mb-5 flex max-w-5xl items-center justify-between gap-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                className="rounded p-1 text-rose-300 hover:bg-rose-500/20"
                aria-label="Dismiss error"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {view === 'upload' && (
            <ResumeUploader
              onAnalyze={handleAnalyze}
              isSubmitting={view === 'loading'}
            />
          )}

          {view === 'loading' && (
            <div className="mx-auto flex max-w-3xl flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-900 px-6 py-20 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
              <p className="mt-4 text-base font-medium text-slate-100">
                Analyzing Resume &amp; Matching Keywords
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Comparing skills, auditing sections, and crafting stronger bullet points...
              </p>
            </div>
          )}

          {view === 'report' && report && (
            <div className="mx-auto max-w-5xl space-y-5">
              <ScoreGauge report={report} />
              <SkillGapCard
                matchedSkills={report.matched_skills}
                missingKeywords={report.missing_keywords}
              />
              <SectionAudit sections={report.section_audit} />
              <BulletRewriter rewrites={report.bullet_rewrites} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
