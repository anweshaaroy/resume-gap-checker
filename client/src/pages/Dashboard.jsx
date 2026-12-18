import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ClipboardList,
  LayoutGrid,
  PenLine,
  Tags,
  X,
} from 'lucide-react';
import {
  analyzeResume,
  deleteHistory,
  formatReportAsMarkdown,
  getHistory,
  getHistoryById,
} from '../services/api.js';
import Header from '../components/Header.jsx';
import HistoryView from '../components/HistoryView.jsx';
import AnalysisLoader from '../components/AnalysisLoader.jsx';
import ResumeUploader from '../components/ResumeUploader.jsx';
import ScoreGauge from '../components/ScoreGauge.jsx';
import SkillGapCard from '../components/SkillGapCard.jsx';
import SectionAudit from '../components/SectionAudit.jsx';
import BulletRewriter from '../components/BulletRewriter.jsx';

const REPORT_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'skills', label: 'Skill Gaps', icon: Tags },
  { id: 'audit', label: 'Section Audit', icon: ClipboardList },
  { id: 'rewrites', label: 'Bullet Rewrites', icon: PenLine },
];

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [view, setView] = useState('analyze'); // 'analyze' | 'loading' | 'report' | 'history'
  const [reportTab, setReportTab] = useState('overview');
  const [report, setReport] = useState(null);
  const [apiMode, setApiMode] = useState('demo'); // 'live' | 'demo'
  const [error, setError] = useState(null);
  const [checkedKeywords, setCheckedKeywords] = useState(() => new Set());
  const [highlightTarget, setHighlightTarget] = useState(null);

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
      setCheckedKeywords(new Set());
      setReportTab('overview');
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
      setView('analyze');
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
      setCheckedKeywords(new Set());
      setReportTab('overview');
      setView('report');
    } catch (err) {
      setError(err.message || 'Could not open this report.');
      setView(report ? 'report' : 'history');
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
      }
    } catch (err) {
      setError(err.message || 'Could not delete this report.');
    }
  }

  function handleNavigate(tab) {
    setError(null);
    if (tab === 'analyze') {
      setView('analyze');
    } else if (tab === 'history') {
      setView('history');
    } else if (tab === 'report' && report) {
      setView('report');
    }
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

  function handleToggleKeyword(keyword) {
    setCheckedKeywords((prev) => {
      const next = new Set(prev);
      if (next.has(keyword)) {
        next.delete(keyword);
      } else {
        next.add(keyword);
      }
      return next;
    });
  }

  function handleJumpToTarget(target) {
    setReportTab('overview');
    setHighlightTarget(target);
    const idMap = {
      skills: 'skill-gap-section',
      audit: 'section-audit-card',
      rewrites: 'bullet-rewriter-section',
    };
    setTimeout(() => {
      const el = document.getElementById(idMap[target]);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    setTimeout(() => setHighlightTarget(null), 1500);
  }

  const simulatedBoost = Math.min(18, checkedKeywords.size * 2);

  function handlePrintReport() {
    if (!report) return;
    setReportTab('overview');
    setTimeout(() => {
      window.print();
    }, 80);
  }

  const navTab = view === 'loading' ? 'analyze' : view;

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F3EE] text-stone-900">
      <Header
        activeTab={navTab}
        historyCount={history.length}
        hasReport={Boolean(report)}
        apiMode={apiMode}
        onNavigate={handleNavigate}
        onExportMarkdown={handleExportMarkdown}
        onPrintReport={handlePrintReport}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {error && (
          <div className="mx-auto mb-6 flex max-w-6xl items-center justify-between gap-3 rounded-xl border border-[#F3C8D1] bg-[#FDF2F4] px-4 py-3 text-sm text-[#9F1239]">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="rounded-md p-1 hover:bg-white/70"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {view === 'analyze' && (
          <div className="animate-fade-up">
            <ResumeUploader
              onAnalyze={handleAnalyze}
              isSubmitting={view === 'loading'}
            />
          </div>
        )}

        {view === 'loading' && (
          <div className="animate-fade-up">
            <AnalysisLoader />
          </div>
        )}

        {view === 'history' && (
          <div className="animate-fade-up">
            <HistoryView
              history={history}
              activeId={activeId}
              onSelect={handleSelectHistory}
              onDelete={handleDeleteHistory}
              onNewAnalysis={() => handleNavigate('analyze')}
            />
          </div>
        )}

        {view === 'report' && report && (
          <div className="animate-fade-up mx-auto max-w-6xl space-y-6">
            <ScoreGauge
              report={report}
              simulatedBoost={simulatedBoost}
              onResetSimulation={() => setCheckedKeywords(new Set())}
            />

            {/* Clean Report Section Tabs (2x2 symmetrical grid on mobile, inline row on sm+) */}
            <div className="no-print grid grid-cols-2 gap-2 border-b border-[#E7E1D8] pb-3 sm:flex sm:flex-wrap sm:items-center">
              {REPORT_TABS.map(({ id, label, icon: TabIcon }) => {
                const isActive = reportTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setReportTab(id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition sm:justify-start sm:px-3.5 ${
                      isActive
                        ? 'bg-[#1C1917] text-white shadow-[0_1px_2px_rgba(28,25,23,0.12)]'
                        : 'border border-[#E7E1D8] bg-white text-stone-600 hover:border-[#D6CEC2] hover:text-stone-900'
                    }`}
                  >
                    <TabIcon className="h-3.5 w-3.5 shrink-0" />
                    {label}
                  </button>
                );
              })}
            </div>

            {(reportTab === 'overview' || reportTab === 'skills') && (
              <SkillGapCard
                matchedSkills={report.matched_skills}
                missingKeywords={report.missing_keywords}
                analysisMode={report.analysis_mode}
                checkedKeywords={checkedKeywords}
                onToggleKeyword={handleToggleKeyword}
                highlighted={highlightTarget === 'skills'}
              />
            )}

            {(reportTab === 'overview' || reportTab === 'audit') && (
              <SectionAudit
                sections={report.section_audit}
                missingKeywords={report.missing_keywords}
                analysisMode={report.analysis_mode}
                highlighted={highlightTarget === 'audit'}
                onJumpToTarget={handleJumpToTarget}
              />
            )}

            {(reportTab === 'overview' || reportTab === 'rewrites') && (
              <BulletRewriter
                rewrites={report.bullet_rewrites}
                highlighted={highlightTarget === 'rewrites'}
              />
            )}
          </div>
        )}
      </main>

      <footer className="no-print border-t border-[#E7E1D8] bg-[#FFFEFC]/80 py-4">
        <p className="mx-auto max-w-7xl px-4 text-center text-xs text-stone-500 sm:px-6 lg:px-8">
          Resume Gap Checker · Private In-Memory PDF Analysis
        </p>
      </footer>
    </div>
  );
}
