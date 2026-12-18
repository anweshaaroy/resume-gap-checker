import { INITIAL_DEMO_REPORTS, buildDemoReport } from '../data/sampleData.js';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const DEMO_STORAGE_KEY = 'rgc_demo_history_v1';
const CLIENT_ID_STORAGE_KEY = 'rgc_client_id_v1';

function getClientId() {
  try {
    let id = localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `rgc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(CLIENT_ID_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return 'anonymous_session';
  }
}

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function buildUrl(path) {
  return `${API_BASE}${path}`;
}

function loadDemoReports() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_REPORTS));
      return [...INITIAL_DEMO_REPORTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...INITIAL_DEMO_REPORTS];
  } catch {
    return [...INITIAL_DEMO_REPORTS];
  }
}

function saveDemoReports(reports) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(reports));
  } catch {
    // Ignore storage quota errors in Demo Mode
  }
}

function toSummary(report) {
  return {
    id: report.id,
    file_name: report.file_name,
    job_role: report.job_role,
    ats_score: report.ats_score,
    provider_used: report.provider_used,
    created_at: report.created_at,
  };
}

function isProxyOrNetworkFailure(response) {
  // Vite dev proxy returns 502/504 (or empty 500 text) when localhost:8000 is down.
  return response.status === 502 || response.status === 504;
}

async function parseErrorDetail(response) {
  try {
    const data = await response.json();
    return data?.detail || `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getHistory(limit = 50, offset = 0) {
  try {
    const res = await fetch(buildUrl(`/api/history?limit=${limit}&offset=${offset}`), {
      headers: { 'X-Client-Id': getClientId() },
    });
    if (isProxyOrNetworkFailure(res)) {
      throw new TypeError('Backend offline');
    }
    if (!res.ok) {
      throw new ApiError(await parseErrorDetail(res), res.status);
    }
    const data = await res.json();
    return { mode: 'live', items: data.items || [], total: data.total ?? 0 };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const reports = loadDemoReports();
    return {
      mode: 'demo',
      items: reports.slice(offset, offset + limit).map(toSummary),
      total: reports.length,
    };
  }
}

export async function getHistoryById(id) {
  try {
    const res = await fetch(buildUrl(`/api/history/${id}`), {
      headers: { 'X-Client-Id': getClientId() },
    });
    if (isProxyOrNetworkFailure(res)) {
      throw new TypeError('Backend offline');
    }
    if (!res.ok) {
      throw new ApiError(await parseErrorDetail(res), res.status);
    }
    const data = await res.json();
    return { mode: 'live', report: data };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const reports = loadDemoReports();
    const found = reports.find((item) => String(item.id) === String(id));
    if (!found) {
      throw new ApiError('Analysis report not found.', 404);
    }
    return { mode: 'demo', report: found };
  }
}

export async function deleteHistory(id) {
  try {
    const res = await fetch(buildUrl(`/api/history/${id}`), {
      method: 'DELETE',
      headers: { 'X-Client-Id': getClientId() },
    });
    if (isProxyOrNetworkFailure(res)) {
      throw new TypeError('Backend offline');
    }
    if (!res.ok) {
      throw new ApiError(await parseErrorDetail(res), res.status);
    }
    return { mode: 'live', deleted: true, id };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const reports = loadDemoReports().filter((item) => String(item.id) !== String(id));
    saveDemoReports(reports);
    return { mode: 'demo', deleted: true, id };
  }
}

export async function analyzeResume({
  file = null,
  resumeText = '',
  jobRole = '',
  jobDescription = '',
  mode = 'jd_match',
  track = '',
}) {
  const formData = new FormData();
  if (file) {
    formData.append('file', file);
  } else if (resumeText?.trim()) {
    formData.append('resume_text', resumeText.trim());
  }
  formData.append('mode', mode);
  formData.append('track', track || '');
  formData.append('job_role', jobRole?.trim() || '');
  formData.append('job_description', (jobDescription || '').trim());

  try {
    const res = await fetch(buildUrl('/api/analyze'), {
      method: 'POST',
      headers: { 'X-Client-Id': getClientId() },
      body: formData,
    });
    if (isProxyOrNetworkFailure(res)) {
      throw new TypeError('Backend offline');
    }
    if (!res.ok) {
      throw new ApiError(await parseErrorDetail(res), res.status);
    }
    const data = await res.json();
    return { mode: 'live', report: data };
  } catch (err) {
    if (err instanceof ApiError) throw err;

    // Graceful offline Demo Mode fallback when FastAPI server isn't running yet
    await delay(900);
    const demoReport = buildDemoReport({
      fileName: file?.name || 'pasted_resume.txt',
      jobRole,
      jobDescription,
      mode,
      track,
    });
    const updated = [demoReport, ...loadDemoReports()];
    saveDemoReports(updated);
    return { mode: 'demo', report: demoReport };
  }
}

export function formatReportAsMarkdown(report) {
  const breakdown = report.score_breakdown || {};
  const lines = [
    `# Resume Gap Check — ${report.job_role}`,
    '',
    `- **File:** ${report.file_name}`,
    `- **ATS Score:** ${report.ats_score}/100`,
    `- **Source:** ${report.provider_used}${report.cached_from ? ` (cached from ${report.cached_from})` : ''}`,
    `- **Date:** ${new Date(report.created_at).toLocaleString()}`,
    '',
    '## Score Breakdown',
    `- Keyword Match: ${breakdown.keyword_alignment ?? 0}/100`,
    `- Skills Alignment: ${breakdown.skill_relevance ?? 0}/100`,
    `- Experience Impact: ${breakdown.experience_fit ?? 0}/100`,
    `- Formatting: ${breakdown.formatting_clarity ?? 0}/100`,
    '',
    '## Matched Skills',
    (report.matched_skills || []).map((s) => `- ${s}`).join('\n') || '- None',
    '',
    '## Missing Keywords',
    (report.missing_keywords || []).map((s) => `- ${s}`).join('\n') || '- None',
    '',
    '## Section Audit',
    ...(report.section_audit || []).flatMap((sec) => [
      `### ${sec.section} (${sec.status})`,
      sec.feedback,
      ...(sec.suggestions || []).map((s) => `- ${s}`),
      '',
    ]),
    '## Bullet Rewrites',
    ...(report.bullet_rewrites || []).flatMap((b, i) => [
      `### Rewrite ${i + 1}`,
      `- **Before:** ${b.before}`,
      `- **After:** ${b.after}`,
      `- **Why:** ${b.reason}`,
      '',
    ]),
  ];
  return lines.join('\n');
}
