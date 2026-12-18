export const SAMPLE_JOB_ROLE = 'Backend Engineer';

export const SAMPLE_RESUME_TEXT = `Summary: Backend Software Engineer with 2+ years of experience building scalable REST APIs in Python and FastAPI.
Experience:
Software Engineer, Acme Systems (2024 - 2026)
- Developed asynchronous REST APIs using FastAPI and PostgreSQL.
- Optimized SQL queries and containerized services with Docker.
Projects:
TaskFlow API - Built a task management service with FastAPI, SQLAlchemy, and Git.
Skills: Python, FastAPI, PostgreSQL, Docker, REST APIs, Git.
Education: B.Tech in Computer Science, 2024.`;

export const INTERN_TRACK_PRESETS = [
  'Summer Research Intern',
  'SWE / Tech Intern',
  'Data / ML Intern',
  'General ATS Check',
];

export const SAMPLE_JOB_DESCRIPTION = `We are seeking a Backend Engineer to design and scale high-throughput REST APIs using Python and FastAPI.

Key Responsibilities:
- Architect and maintain asynchronous microservices backed by PostgreSQL.
- Optimize SQL queries, indexing, and caching strategies with Redis.
- Containerize services with Docker and deploy reliably using Kubernetes and CI/CD pipelines.
- Write automated unit and integration tests using Pytest.
- Instrument services with structured logging and OpenTelemetry tracing.

Required Skills:
- Strong proficiency in Python, FastAPI, PostgreSQL, REST APIs, and Git.
- Experience with Docker, Kubernetes, Redis, CI/CD, and automated testing.
- Solid understanding of system design, API security, and performance tuning.`;

export function createSamplePdfFile() {
  // Minimal valid PDF payload for local Demo Mode preview only (zero personal data).
  const minimalPdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >> endobj
xref
0 4
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000117 00000 n 
trailer << /Size 4 /Root 1 0 R >>
startxref
190
%%EOF`;
  return new File([minimalPdf], 'sample_backend_resume.pdf', {
    type: 'application/pdf',
  });
}

export const INITIAL_DEMO_REPORTS = [
  {
    id: 101,
    file_name: 'sample_backend_resume.pdf',
    job_role: 'Backend Engineer',
    input_hash: 'demo_a3f9c012e84b7d21',
    ats_score: 76,
    score_breakdown: {
      keyword_alignment: 78,
      skill_relevance: 82,
      experience_fit: 70,
      formatting_clarity: 74,
    },
    matched_skills: ['Python', 'FastAPI', 'PostgreSQL', 'REST APIs', 'Docker', 'Git'],
    missing_keywords: ['Kubernetes', 'Redis', 'CI/CD', 'Pytest', 'OpenTelemetry'],
    section_audit: [
      {
        section: 'Summary',
        status: 'needs_improvement',
        feedback: 'Opening summary is generic and does not highlight backend scale or target stack.',
        suggestions: [
          'Mention years of Python/FastAPI experience and API reliability metrics.',
        ],
      },
      {
        section: 'Experience',
        status: 'good',
        feedback: 'Clear reverse-chronological roles with relevant API development work.',
        suggestions: [
          'Add latency, throughput, or uptime numbers to at least 2 bullet points.',
        ],
      },
      {
        section: 'Projects',
        status: 'needs_improvement',
        feedback: 'Projects list technologies but omit the problem solved and measurable outcome.',
        suggestions: [
          'Include one live architecture link and quantify performance or user impact.',
        ],
      },
      {
        section: 'Skills',
        status: 'good',
        feedback: 'Core backend technologies are grouped cleanly for ATS parsing.',
        suggestions: [
          'Add caching and testing tools (Redis, Pytest) where you have hands-on experience.',
        ],
      },
      {
        section: 'Education',
        status: 'good',
        feedback: 'Degree, institution, and graduation year are clearly formatted.',
        suggestions: [],
      },
    ],
    bullet_rewrites: [
      {
        before: 'Worked on backend APIs for the user dashboard.',
        after: 'Engineered 12 asynchronous FastAPI endpoints powering the user dashboard, cutting p95 response latency by 35%.',
        reason: 'Replaces passive phrasing with a strong action verb, concrete stack, and measurable impact.',
      },
      {
        before: 'Responsible for database queries and bug fixes.',
        after: 'Optimized PostgreSQL queries with composite indexing and eliminated N+1 ORM lookups, reducing DB CPU usage by 28%.',
        reason: 'Shows ownership, specific PostgreSQL depth, and quantified performance improvement.',
      },
    ],
    provider_used: 'demo',
    cached_from: null,
    cache_hit: false,
    created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: 102,
    file_name: 'sample_fullstack_resume.pdf',
    job_role: 'Full-Stack Developer',
    input_hash: 'demo_7c1d88a2b10e4f90',
    ats_score: 84,
    score_breakdown: {
      keyword_alignment: 86,
      skill_relevance: 85,
      experience_fit: 80,
      formatting_clarity: 85,
    },
    matched_skills: ['React', 'JavaScript', 'Tailwind CSS', 'FastAPI', 'PostgreSQL', 'REST APIs', 'Git'],
    missing_keywords: ['TypeScript', 'Playwright', 'CI/CD'],
    section_audit: [
      {
        section: 'Summary',
        status: 'good',
        feedback: 'Concise summary clearly connects frontend delivery with backend API ownership.',
        suggestions: [],
      },
      {
        section: 'Experience',
        status: 'good',
        feedback: 'Bullets demonstrate end-to-end feature delivery with clear outcomes.',
        suggestions: ['Highlight automated testing practices if applicable.'],
      },
      {
        section: 'Projects',
        status: 'good',
        feedback: 'Strong project descriptions covering architecture and deployment.',
        suggestions: [],
      },
      {
        section: 'Skills',
        status: 'needs_improvement',
        feedback: 'Testing frameworks and TypeScript are not mentioned.',
        suggestions: ['Add frontend testing or static typing tools you have practiced.'],
      },
      {
        section: 'Education',
        status: 'good',
        feedback: 'Clean formatting with consistent dates.',
        suggestions: [],
      },
    ],
    bullet_rewrites: [
      {
        before: 'Made a responsive dashboard using React and Tailwind.',
        after: 'Built a responsive React and Tailwind analytics dashboard across 6 reusable components, improving mobile task completion by 22%.',
        reason: 'Quantifies component scope and ties UI work to a user outcome.',
      },
    ],
    provider_used: 'demo',
    cached_from: null,
    cache_hit: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
  },
];

const KNOWN_SKILLS = [
  'Python',
  'FastAPI',
  'Django',
  'Flask',
  'JavaScript',
  'TypeScript',
  'React',
  'Next.js',
  'Node.js',
  'Tailwind CSS',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Redis',
  'REST APIs',
  'GraphQL',
  'Docker',
  'Kubernetes',
  'CI/CD',
  'Git',
  'AWS',
  'Linux',
  'Pytest',
  'Playwright',
  'SQLAlchemy',
  'OpenTelemetry',
  'Microservices',
  'System Design',
];

export function buildDemoReport({ fileName, jobRole, jobDescription, mode = 'jd_match', track = '' }) {
  if (mode === 'general_audit') {
    const selectedTrack = track || jobRole?.trim() || 'Summer Research Intern';
    return {
      id: Date.now(),
      file_name: fileName || 'resume.pdf',
      job_role: selectedTrack,
      analysis_mode: 'general_audit',
      input_hash: `demo_${Math.random().toString(16).slice(2, 18)}`,
      ats_score: 79,
      score_breakdown: {
        keyword_alignment: 80,
        skill_relevance: 84,
        experience_fit: 74,
        formatting_clarity: 78,
      },
      matched_skills: ['Python', 'Research Projects', 'Git', 'Algorithms', 'Technical Writing'],
      missing_keywords: [
        'Quantified Results',
        'GitHub / Live Links',
        'Research Methodology',
        'Relevant Coursework',
      ],
      section_audit: [
        {
          section: 'Summary',
          status: 'needs_improvement',
          feedback: `Add a 2-3 line academic/career objective tailored to ${selectedTrack}.`,
          suggestions: ['State your degree, graduation year, and core research or engineering focus.'],
        },
        {
          section: 'Experience',
          status: 'good',
          feedback: 'Relevant technical experience with clear structure.',
          suggestions: ['Add measurable benchmarks, latency, or dataset scale to key bullets.'],
        },
        {
          section: 'Projects',
          status: 'needs_improvement',
          feedback: 'Projects describe tools used but can better highlight methodology and outcomes.',
          suggestions: ['Include GitHub repository links and evaluation metrics for each project.'],
        },
        {
          section: 'Skills',
          status: 'good',
          feedback: 'Skills are easy for ATS parsers and reviewers to scan.',
          suggestions: ['Group into Languages, Frameworks, Research/ML Tools, and Databases.'],
        },
        {
          section: 'Education',
          status: 'good',
          feedback: 'Degree and timeline are clearly formatted.',
          suggestions: ['Include GPA (if strong) and 3-4 relevant upper-level courses.'],
        },
      ],
      bullet_rewrites: [
        {
          before: 'Built a machine learning model for text classification.',
          after: 'Trained and evaluated a transformer-based text classifier in PyTorch across 25k samples, improving F1 score by 11% over baseline.',
          reason: 'Highlights methodology, dataset scale, and measurable evaluation metric.',
        },
        {
          before: 'Worked on backend project with team.',
          after: 'Designed modular REST APIs in FastAPI and PostgreSQL, automating unit tests and cutting setup time by 40%.',
          reason: 'Shows individual technical ownership and concrete engineering outcome.',
        },
      ],
      provider_used: 'demo',
      cached_from: null,
      cache_hit: false,
      created_at: new Date().toISOString(),
    };
  }

  const jdLower = (jobDescription || '').toLowerCase();
  const detected = KNOWN_SKILLS.filter((skill) =>
    jdLower.includes(skill.toLowerCase())
  );
  const pool = detected.length >= 4
    ? detected
    : ['Python', 'FastAPI', 'PostgreSQL', 'REST APIs', 'Docker', 'Redis', 'Kubernetes', 'CI/CD'];

  const splitIndex = Math.max(2, Math.ceil(pool.length * 0.6));
  const matched = pool.slice(0, splitIndex);
  const missing = pool.slice(splitIndex);

  const keywordScore = Math.min(92, Math.max(52, Math.round((matched.length / pool.length) * 100)));
  const skillScore = Math.min(95, keywordScore + 5);
  const expScore = Math.max(55, keywordScore - 6);
  const fmtScore = 80;
  const atsScore = Math.round(
    keywordScore * 0.35 + skillScore * 0.3 + expScore * 0.2 + fmtScore * 0.15
  );

  return {
    id: Date.now(),
    file_name: fileName || 'resume.pdf',
    job_role: jobRole?.trim() || 'Target Role',
    analysis_mode: 'jd_match',
    input_hash: `demo_${Math.random().toString(16).slice(2, 18)}`,
    ats_score: atsScore,
    score_breakdown: {
      keyword_alignment: keywordScore,
      skill_relevance: skillScore,
      experience_fit: expScore,
      formatting_clarity: fmtScore,
    },
    matched_skills: matched,
    missing_keywords: missing.length > 0 ? missing : ['CI/CD', 'Unit Testing'],
    section_audit: [
      {
        section: 'Summary',
        status: atsScore >= 75 ? 'good' : 'needs_improvement',
        feedback:
          atsScore >= 75
            ? 'Summary communicates target role direction clearly.'
            : 'Summary should better mirror the target role keywords and measurable outcomes.',
        suggestions: [
          `Tailor your opening line specifically to ${jobRole?.trim() || 'the target role'}.`,
        ],
      },
      {
        section: 'Experience',
        status: 'needs_improvement',
        feedback: 'Several bullets focus on duties instead of quantified engineering impact.',
        suggestions: [
          'Use Action Verb + Tech Stack + Metric format on your top 3 bullets.',
        ],
      },
      {
        section: 'Projects',
        status: 'good',
        feedback: 'Relevant projects strengthen technical credibility for ATS ranking.',
        suggestions: ['Add brief architecture notes and deployment metrics where possible.'],
      },
      {
        section: 'Skills',
        status: missing.length <= 2 ? 'good' : 'needs_improvement',
        feedback:
          missing.length <= 2
            ? 'Skills section closely aligns with core JD requirements.'
            : `Missing ${missing.length} JD keywords that may affect automated screening.`,
        suggestions:
          missing.length > 0
            ? [`Only add skills you actually know, prioritizing: ${missing.slice(0, 3).join(', ')}.`]
            : [],
      },
      {
        section: 'Education',
        status: 'good',
        feedback: 'Education section is structured cleanly for ATS extraction.',
        suggestions: [],
      },
    ],
    bullet_rewrites: [
      {
        before: 'Worked on backend APIs and helped improve application performance.',
        after: `Built and tuned ${matched[0] || 'Python'} REST APIs backed by ${matched[2] || 'PostgreSQL'}, reducing average endpoint latency by 32%.`,
        reason: 'Replaces vague duty language with specific stack ownership and a concrete metric.',
      },
      {
        before: 'Assisted with deployment and bug fixing in team projects.',
        after: 'Streamlined container builds with Docker and automated regression checks, cutting release turnaround time by 40%.',
        reason: 'Demonstrates initiative, modern delivery tooling, and measurable speed gains.',
      },
    ],
    provider_used: 'demo',
    cached_from: null,
    cache_hit: false,
    created_at: new Date().toISOString(),
  };
}
