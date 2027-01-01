# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 15 (App Router) + TypeScript, chosen by the owner.

## Users

Two audiences with equal weight (confirmed):

- Tech leads and CTOs who install the agent skill in their repository and produce `baseline.json`.
- Recruiters and HR who screen candidates with that baseline and share evidence reports.

## Product Purpose

Evidence-based candidate screening: derive a team's real coding bar from its codebase and audit candidates' public
repositories and live deployments against it, instead of trusting resume claims.

## Positioning

The bar comes from the company's own repository, and every verdict cites checkable evidence.

## Operating Context

Skill and CLI run inside the company repository through AI coding agents. The web app serves the landing page,
docs, a public sandbox, shareable reports and a small team workspace.

## Capabilities and Constraints

- A pet project exploring an idea; no monetization is planned. POC. Zero infrastructure budget: PageSpeed Insights and GitHub REST APIs, no headless browser on the web side.
- Candidate code is never executed or installed.
- The web app takes GitHub links or a PDF resume; the resume file is read for links and the name and not stored.
- Sites and skill texts: English primary, Russian and Ukrainian supported (confirmed).
- Undecided: final product name and domain (`codebar` is used by codebar.io, a UK coding non-profit), hosting. License: MIT.

## Evidence on Hand

No customers, testimonials, benchmarks or pricing exist. Do not fabricate them. Sample candidate data must be
labeled synthetic.

## Product Principles

- Evidence over claims: each judgment points to a file, line or measurement.
- Absence of public evidence is not a negative signal.
- A person decides; the tool never rejects a candidate by itself.
- Company source code is never sent to CodeBar.

## Accessibility & Inclusion

WCAG 2.2 AA (assumed default, not confirmed).
