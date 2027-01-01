# CodeBar — Product & Technical Specification (`spec.md`)

> **One-line pitch:** Evidence-based candidate screening & engineering calibration. CodeBar extracts your team's real coding standards directly from your codebase (Zero-Config) and audits candidates' public GitHub repositories and live deployments against your actual bar—replacing AI-generated resume noise with verifiable proof of work.

> **Status:** a pet project exploring an idea, with no monetization plans. This document describes the concept; what the
> proof of concept actually does is marked **Built**, and the rest **Not built**. The code is the source of truth for
> data formats.

---

## 1. Strategic Architecture & Zero-Budget Philosophy

To operate with **\$0 infrastructure overhead** while guaranteeing **maximum B2B code privacy**, CodeBar is designed as a **Dual-Mode Hybrid Architecture** sharing a unified data contract (`baseline.json` + `report.json`):

1. **Mode A: Business-Side Agent Skill & Local CLI (`@codebar/skill` / `SKILL.md`)**
   * **Execution:** Runs 100% locally inside the company's repository via AI coding agents (Claude Code, Cursor, OpenCode, Gemini CLI) or local Node.js CLI.
   * **Cost & Privacy:** Uses the company's existing LLM tokens and local machine. **Private company source code is never sent to CodeBar.** With an AI agent, the agent's model provider does see it.
   * **Output:** Generates an anonymized `baseline.json` (team's Engineering DNA) and runs local candidate audits producing Markdown/JSON reports.
2. **Mode B: CodeBar Web Platform (`codebar.dev`)**
   * **Execution:** Lightweight, serverless web app (Next.js; free tiers, Vercel Hobby only for non-commercial use) serving three roles:
     1. **Landing & Docs:** Distribution hub and one-command installer for the Agent Skill.
     2. **Interactive Sandbox:** Public demo: paste a GitHub link or attach a resume and get a report.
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

The format is defined by `codebar-skill/schemas/report.schema.json`; `baseline.json` by `baseline.schema.json`.

| Field | Holds |
|---|---|
| `candidate` | Name and the links found: GitHub profile, particular repositories, portfolio, deployments |
| `verdict` | `STRONG_HIRE`, `MEETS_BAR`, `BELOW_BAR` or `INSUFFICIENT_EVIDENCE`; score, distance from the passing score, summary |
| `checks` | One row per criterion: pass, fail or not observed, with the measured and required values |
| `redFlags` | Text aimed at an AI reviewer, committed secrets |
| `codeAudit` | Every repository examined, with its measurements, and the agent's proof snippets |
| `liveAudit` | Every site examined, where its address was found, and its measurements |
| `interviewQuestions` | Questions drafted from the evidence, or written by the agent |

**Scoring.** Code 70%, live sites 30%, passing score 70. A criterion measured over several repositories or sites
passes when more than half of the weight passes (repositories by source lines, sites equally). A site answering with
an HTTP error counts only for HTTP status. Without enough public code there is no score. `STRONG_HIRE` requires the
agent's semantic review.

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
├── core/                     # Scoring, link and site discovery, resume reading: shared with the web app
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
   * Parse candidate PDFs, Markdown, text files or URLs provided by the user. CSV: **Not built**.
   * Extract GitHub profile, personal website, and deployed app links.
   * Query GitHub API (using local `gh auth token` if available to avoid rate limits).
   * **Filter out:** forked repos without original commits, empty repos, and tutorial clones (`todo-app`, `weather-app`, unmodified `create-next-app`). Select up to 3 repositories: linked ones first, then the best original ones of the profile.
3. **Step 3 — Dual Audit (Code + Live Production):**
   * **Static & Semantic Code Review:** Shallow-clone (`--depth 1`) selected candidate repos into `/tmp/codebar-audit/`. Evaluate code structure, type safety, error handling, and tests directly against `baseline.json`.
   * **Company Pipeline Hook (Optional):** company agent rules may guide the agent's reading; company scripts are never executed against candidate code.
   * **Live Deployment Audit:** Up to 3 sites, found in the resume, repository website fields, the GitHub profile and READMEs (hosting domains only), each recorded with its origin. Run Playwright + Lighthouse CLI to capture Performance, Accessibility, SEO, HTTP health, runtime console errors, and desktop/mobile screenshots.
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

* **Built:** Next.js 15 (App Router) + TypeScript, Tailwind CSS, reports stored on the server's disk, live sites
  measured through PageSpeed Insights. English, Russian and Ukrainian; light and dark themes (system setting plus a
  toggle).
* **Look:** a soft take on a consumer test report; tokens and rules are in `DESIGN.md`.
* **Not built:** shadcn/ui, database and auth, background jobs, a web AI layer (no agent runs on the website).

### 4.2. Sitemap & Key Pages

#### 1. `/` — Landing Page & Interactive Sandbox **(Built)**

In this order:
1. Headline and a link to the form.
2. An example report about an invented candidate, with the two report views.
3. A comparison table of invented candidates.
4. The form: GitHub links **or** a PDF resume, optional extra site addresses, a criteria preset.
5. How it works, the two audiences, what the test cannot tell, what leaves your machine, install command.

**Not built:** uploading a custom `baseline.json` on this page (the workspace accepts it), Lighthouse gauges,
`npx skills add` / `npx codebar init` (the package is not published).

#### 2. `/docs` — Agent Skill & CLI Documentation **(Built, except GitHub Actions)**

* Setup for Claude Code and other agents, commands, the baseline schema.

#### 3. `/workspace` — Recruiter & Team Dashboard **(Built in part)**

* **Built:** `baseline.json` upload or a preset; several PDF resumes and GitHub links, up to 5 candidates a run,
  audited one after another; a ranked table with filters.
* **Not built:** generating a baseline from a connected repository, saved teams and history.

#### 4. `/report/[id]` — Shareable Candidate Evidence Card **(Built in part)**

* Unlisted link, kept out of search results. Two views with their own addresses:
  * **For recruiters (default):** the conclusion in plain words, what was examined, what is confirmed, what to ask,
    what could not be checked.
  * **For tech leads:** score, criteria table, repositories, sites with their origin, interview questions.
* Green marks a match, red a gap; every mark has a word next to it.
* **Not built:** radar chart, code snippets on web reports, "Verified by CodeBar" badge (needs candidate consent).

---

## 5. Implementation Roadmap for Claude Code

The order the proof of concept was built in. Still open: the background queue, and an end-to-end run of the agent's
semantic review.

### Phase 1: Build the Local Agent Skill & CLI (`codebar-skill`)

1. Initialize TypeScript project with `SKILL.md`, JSON schemas (`baseline`, `report`), and CLI entrypoint.
2. Implement `extract-baseline.ts` to auto-detect repo rules, TS strictness, linters, and architecture without user input.
3. Implement `parse-resumes.ts` (using `unpdf` + regex extraction) and `fetch-artifacts.ts` (GitHub API + shallow clone + tutorial filter).
4. Implement `run-live-audit.ts` using Playwright + Lighthouse CLI to extract performance, SEO, accessibility, and console errors.
5. Test end-to-end on the current repository with 2–3 sample candidate profiles.

### Phase 2: Build the Web Storefront & Sandbox (`codebar-web`)

1. Scaffold Next.js 15 + Tailwind app.
2. Build the `/` Landing Page showcasing the dual workflow (Local Skill vs Web Workspace) and copyable CLI snippets.
3. Build the Interactive Sandbox API (`/api/sandbox-audit`) powered by GitHub REST API + PageSpeed Insights API (free, zero headless-browser server cost for MVP!).
4. Build `/report/[id]` to render `codebar.report.json` cleanly with shareable OG meta tags.

### Phase 3: Recruiter Batch Workspace

1. Add batch PDF upload + `baseline.json` upload in `/workspace`.
2. Connect background queue for multi-candidate processing and comparative Leaderboard view.