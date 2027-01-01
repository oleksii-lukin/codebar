# CodeBar — Product & Technical Specification (`spec.md`)

> **One-line pitch:** Evidence-based candidate screening & engineering calibration. CodeBar extracts your team's real coding standards directly from your codebase (Zero-Config) and audits candidates' public GitHub repositories and live deployments against your actual bar—replacing AI-generated resume noise with verifiable proof of work.

---

## 1. Strategic Architecture & Zero-Budget Philosophy

To operate with **\$0 infrastructure overhead** while guaranteeing **maximum B2B code privacy**, CodeBar is designed as a **Dual-Mode Hybrid Architecture** sharing a unified data contract (`baseline.json` + `report.json`):

1. **Mode A: Business-Side Agent Skill & Local CLI (`@codebar/skill` / `SKILL.md`)**
   * **Execution:** Runs 100% locally inside the company's repository via AI coding agents (Claude Code, Cursor, OpenCode, Gemini CLI) or local Node.js CLI.
   * **Cost & Privacy:** Uses the company's existing LLM tokens and local machine. **Private company source code never leaves the developer's machine.**
   * **Output:** Generates an anonymized `baseline.json` (team's Engineering DNA) and runs local candidate audits producing Markdown/JSON reports.
2. **Mode B: CodeBar Web Platform (`codebar.dev`)**
   * **Execution:** Lightweight, serverless web app (Next.js on Vercel/Cloudflare free tiers) serving three roles:
     1. **Landing & Docs:** Distribution hub and one-command installer for the Agent Skill.
     2. **Interactive Sandbox:** Public demo allowing anyone to paste a GitHub repo + Live URL to generate a sample Proof Card.
     3. **Recruiter / Team Workspace:** Non-technical UI where HR uploads resumes + the Tech Lead's anonymized `baseline.json` to filter candidates and share visual reports.

---

## 2. Core Data Contracts (Shared Between Skill & Web)

Both the local Agent Skill and the Web App communicate strictly through two deterministic schemas.

### 2.1. `codebar.baseline.json` (Anonymized Engineering DNA)

Generated automatically by scanning the company's repo. Must **strip all proprietary business logic, secrets, internal domains, and variable names**, preserving only technical rules, metrics, and architectural patterns.

```json
{
  "$schema": "https://codebar.dev/schemas/baseline-v1.json",
  "version": "1.0.0",
  "generatedAt": "2027-01-01T12:00:00Z",
  "stack": {
    "primaryLanguage": "TypeScript",
    "frameworks": ["Next.js 15", "React 19", "Tailwind CSS"],
    "testing": ["Vitest", "Playwright"],
    "stateManagement": ["Zustand", "TanStack Query"]
  },
  "explicitRules": {
    "sources": [".cursorrules", "CLAUDE.md", "tsconfig.json", "biome.json"],
    "strictTypeScript": true,
    "maxAnyTolerance": 0,
    "requiredPatterns": [
      "Zod schema validation on all API boundaries",
      "Explicit loading and error states for async UI",
      "Separation of business logic into custom hooks/services"
    ],
    "forbiddenPatterns": [
      "Mutating state directly",
      "Using useEffect for derived state or data fetching",
      "Suppressing linter/TS errors without explanation comments"
    ]
  },
  "implicitMetrics": {
    "avgComponentLines": 110,
    "testCoverageTarget": "critical-paths",
    "errorHandlingStyle": "Result<T, E> or typed boundary catches",
    "gitDiscipline": "Atomic conventional commits, PRs < 400 LOC"
  },
  "productionBar": {
    "minLighthousePerformance": 85,
    "minLighthouseAccessibility": 90,
    "requiresResponsiveMobile": true,
    "requiresCleanSeoMeta": true
  },
  "customReviewerPrompt": "Candidate code must demonstrate clean separation of concerns, strict type safety without 'any' shortcuts, and production awareness (error boundaries, loading states, responsive layout)."
}
```

### 2.2. `codebar.report.json` (Candidate Audit Result)

```json
{
  "candidate": {
    "name": "Alex Kovalenko",
    "sourceFile": "alex_kovalenko_cv.pdf",
    "extractedLinks": {
      "github": "https://github.com/alexdev",
      "portfolio": "https://alexdev.io",
      "deployments": ["https://pulse-board.vercel.app"]
    }
  },
  "verdict": {
    "status": "STRONG_HIRE", // STRONG_HIRE | MEETS_BAR | BELOW_BAR | INSUFFICIENT_EVIDENCE
    "overallScore": 86,
    "barDelta": "+8% above team baseline",
    "summary": "Real production Next.js + TS project matches team architecture. Zero 'any' abuse, clean custom hooks, Lighthouse 94."
  },
  "codeAudit": {
    "analyzedRepos": [
      {
        "name": "pulse-board",
        "url": "https://github.com/alexdev/pulse-board",
        "isTutorialClone": false,
        "lastCommitDaysAgo": 6,
        "metrics": {
          "tsStrictnessMatch": true,
          "anyCount": 1,
          "hasTests": true,
          "architectureAlignment": "High — mirrors FSD/modular hook separation"
        },
        "proofSnippets": [
          {
            "file": "src/hooks/useRealtimeSync.ts",
            "note": "Clean WebSocket reconnection + Zod payload validation matching our team standard."
          }
        ],
        "redFlags": []
      }
    ]
  },
  "liveAudit": [
    {
      "url": "https://pulse-board.vercel.app",
      "httpStatus": 200,
      "lighthouse": {
        "performance": 94,
        "accessibility": 92,
        "bestPractices": 96,
        "seo": 91
      },
      "consoleErrors": 0,
      "visualAssessment": "Clean, non-template UI; mobile viewport renders without overflow."
    }
  ],
  "interviewQuestions": [
    "In `useRealtimeSync.ts`, how would you handle message ordering if two patches arrive within the same millisecond?",
    "Your Lighthouse performance is 94, but bundle size on the dashboard route is 210KB—what would you code-split first?"
  ]
}
```

---

## 3. Part 1: Agent Skill & Local CLI Specification (`@codebar/skill`)

This module is built first. It works standalone inside Claude Code / Cursor / OpenCode or via `npx codebar`.

### 3.1. Directory Structure

```text
codebar-skill/
├── SKILL.md                  # Master instructions for Claude Code / OpenCode / Cursor
├── package.json              # CLI entrypoints (`codebar baseline`, `codebar audit`)
├── scripts/
│   ├── extract-baseline.ts   # Zero-config scanner for company repo rules & patterns
│   ├── parse-resumes.ts      # PDF/MD/TXT link & handle extractor
│   ├── fetch-artifacts.ts    # GitHub API / git shallow-clone & live URL discovery
│   ├── run-live-audit.ts     # Headless Playwright + Lighthouse runner
│   └── render-report.ts      # Generates Markdown leaderboard & JSON reports
└── schemas/
    ├── baseline.schema.json
    └── report.schema.json
```

### 3.2. Zero-Config Workflow (`SKILL.md` Behavioral Contract)

When a user invokes `/codebar` or asks the agent to *"screen these candidates against our repo"*:

1. **Step 1 — Auto-Calibration (Zero Input):**
   * Check if `./.codebar/baseline.json` exists. If not, automatically inspect:
     * AI rule files: `.cursorrules`, `CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md`.
     * Configs: `package.json`, `tsconfig.json`, `.eslintrc*`, `biome.json`, `.github/workflows/*`.
     * Sample 5–10 recent non-trivial source files and `git log -n 20 --stat` to infer real coding style.
   * Synthesize `./.codebar/baseline.json` and `./.codebar/RUBRIC.md`. **Never include secrets or proprietary domain logic.**
2. **Step 2 — Artifact Discovery & Anti-Noise Filtering:**
   * Parse candidate PDFs/CSVs/URLs provided by the user.
   * Extract GitHub profile, personal website, and deployed app links.
   * Query GitHub API (using local `gh auth token` if available to avoid rate limits).
   * **Filter out:** forked repos without original commits, empty repos, and tutorial clones (`todo-app`, `weather-app`, unmodified `create-next-app`). Select top 1–2 substantive, recent repositories.
3. **Step 3 — Dual Audit (Code + Live Production):**
   * **Static & Semantic Code Review:** Shallow-clone (`--depth 1`) selected candidate repos into `/tmp/codebar-audit/`. Evaluate code structure, type safety, error handling, and tests directly against `baseline.json`.
   * **Company Pipeline Hook (Optional):** If the company repo has local review scripts or custom agent rules, apply those exact checks to the candidate's code.
   * **Live Deployment Audit:** For every live URL found in the resume or repo README/homepage, run Playwright + Lighthouse CLI to capture Performance, Accessibility, SEO, HTTP health, runtime console errors, and desktop/mobile screenshots.
4. **Step 4 — Bar-Raiser Comparison & Output:**
   * Compute `barDelta` (is candidate's real code $\ge$ company's baseline?).
   * Output `./.codebar/results/LEADERBOARD.md` (ranked comparison table) and individual `./.codebar/results/<candidate>.md` reports with code citations and tailored interview questions.

### 3.3. Security Guardrails (Mandatory)

* **NEVER** run `npm install`, `yarn`, `pnpm`, or execute arbitrary scripts/tests inside a cloned candidate repository. Analysis is strictly static (AST/regex/LLM file reading) + external headless browser inspection of already-deployed URLs.
* Strip `.env` and credentials before writing `baseline.json`.

---

## 4. Part 2: Web Platform Specification (`codebar-web`)

The web application acts as the marketing storefront, interactive demo, and recruiter collaboration layer.

### 4.1. Tech Stack (Free-Tier Friendly)

* **Framework:** Next.js 15 (App Router) + TypeScript
* **Styling:** Tailwind CSS + shadcn/ui (clean developer-centric aesthetic: monospace accents, crisp borders, dark/light mode)
* **Database & Auth:** Supabase or Neon Postgres (Free tier) + Auth.js / GitHub OAuth
* **Background Jobs (for Live Audits):** Trigger.dev / Inngest or lightweight Docker worker running Playwright + Lighthouse
* **AI Layer:** BYOK (Bring Your Own Key — OpenAI / Anthropic / Gemini) or free-tier Flash models for fast triage

### 4.2. Sitemap & Key Pages

#### 1. `/` — Landing Page & Interactive Sandbox

* **Hero Section:**
  * Headline: *"Stop screening AI-generated resumes. Audit real code against your team's bar."*
  * Subheadline: *"CodeBar extracts your engineering standards in 10 seconds and verifies candidates' GitHub repos and live deployments automatically."*
  * Primary CTA: Copy-paste install command (`npx skills add codebar/skill` or `npx codebar init`) + **"Try Live Sandbox"** button.
* **Interactive Sandbox Widget (Above the Fold / Instant Value):**
  * Inputs: `Candidate GitHub URL` + `Live Project URL (optional)` + `Target Bar Preset` (*Strict TypeScript Fullstack*, *High-Performance Frontend*, *Indie Product Builder*, or upload custom `baseline.json`).
  * Output: Generates a live, shareable **Candidate Evidence Card** in \~20 seconds with real Lighthouse gauges, repo health checks, and verdict.
* **How It Works (3-Step Visual):**
  1. *Extract DNA:* Run local agent skill in your repo $\rightarrow$ get `baseline.json`.
  2. *Drop Resumes:* Upload 100 PDFs or Djinni/LinkedIn links.
  3. *Review the Top 5:* Only interview engineers whose actual shipped work meets your bar.

#### 2. `/docs` — Agent Skill & CLI Documentation

* Setup guides for **Claude Code**, **Cursor**, **OpenCode**, and **GitHub Actions**.
* Schema reference for `codebar.baseline.json` and privacy guarantees.

#### 3. `/workspace` — Recruiter & Team Dashboard

* **Baseline Manager:** Upload `codebar.baseline.json` generated by the Tech Lead (or connect a public/read-only GitHub repo to auto-generate one).
* **Batch Audit Dropzone:** Drag-and-drop multiple PDF resumes or paste a list of URLs.
* **Candidate Leaderboard Table:**
  * Columns: `Candidate`, `Verdict Badge`, `Bar Delta`, `Best Repo (Stars/Activity)`, `Live Lighthouse (Perf/SEO)`, `Red Flags`.
  * Filters: *Hide Tutorial Clones*, *Live Demo Working*, *Meets/Exceeds Bar Only*.

#### 4. `/report/[id]` — Shareable Candidate Evidence Card

* Public/unlisted URL that a recruiter sends to a Hiring Manager or CTO (or a candidate attaches to their CV as a **"Verified by CodeBar"** badge).
* Displays:
  * Overall Verdict & Bar Comparison Radar/Bars.
  * Live Deployment Preview (Desktop/Mobile screenshot + Lighthouse scores + SEO/SSL status).
  * Code Proof Snippets (highlighted lines from candidate's repo explaining *why* it matches or fails the standard).
  * Auto-generated **Technical Interview Questions** tailored to their specific codebase.

---

## 5. Implementation Roadmap for Claude Code

When feeding this specification into Claude Code, execute in the following phased order:

### Phase 1: Build the Local Agent Skill & CLI (`codebar-skill`)

1. Initialize TypeScript project with `SKILL.md`, JSON schemas (`baseline`, `report`), and CLI entrypoint.
2. Implement `extract-baseline.ts` to auto-detect repo rules, TS strictness, linters, and architecture without user input.
3. Implement `parse-resumes.ts` (using `pdf-parse` + regex/LLM extraction) and `fetch-artifacts.ts` (GitHub API + shallow clone + tutorial filter).
4. Implement `run-live-audit.ts` using Playwright + Lighthouse CLI to extract performance, SEO, accessibility, and console errors.
5. Test end-to-end on the current repository with 2–3 sample candidate profiles.

### Phase 2: Build the Web Storefront & Sandbox (`codebar-web`)

1. Scaffold Next.js 15 + Tailwind + shadcn/ui app.
2. Build the `/` Landing Page showcasing the dual workflow (Local Skill vs Web Workspace) and copyable CLI snippets.
3. Build the Interactive Sandbox API (`/api/sandbox-audit`) powered by GitHub REST API + PageSpeed Insights API (free, zero headless-browser server cost for MVP!).
4. Build `/report/[id]` to render `codebar.report.json` cleanly with shareable OG meta tags.

### Phase 3: Recruiter Batch Workspace

1. Add batch PDF upload + `baseline.json` upload in `/workspace`.
2. Connect background queue for multi-candidate processing and comparative Leaderboard view.