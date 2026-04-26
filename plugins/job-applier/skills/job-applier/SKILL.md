---
name: job-applier
description: Fill Gem-hosted job applications from a saved resume and known candidate answers, then pause for confirmation before each final submission.
---

# Job Applier

Use this skill when the user wants Codex to prepare one or more Gem job applications from pasted job URLs and a resume file.

## Workflow

1. Gather the job URLs and the resume path from the user.
2. Read the resume and extract candidate details that can be reused safely.
3. Inspect each job page and tailor the free-text answers before running the script.
4. Write a local config file at the repo root named `gem-application.local.json`.
5. Run `npm run apply:gem` to fill the applications in a normal Playwright browser.
6. If the user wants submission, run `npm run apply:gem -- --submit` and require action-time confirmation for each final apply click.

## Config shape

Use `docs/gem-application.example.json` as the template. The config may include:

- `jobUrl` for a single application
- `jobUrls` for multiple applications
- `resumePath`
- Candidate identity and answer fields used by `scripts/gem-apply.ts`

## Safety rules

- Do not submit a job application without confirmation immediately before the final click.
- Treat each final application submit as a separate confirmation point.
- Do not guess answers for sponsorship, work authorization, location, or legal questions.
- If a field asks for information not supported by the resume or prior user responses, ask the user.

## Implementation notes

- The automation script lives at `scripts/gem-apply.ts`.
- The package entry point is `npm run apply:gem`.
- The local config file is gitignored and should not be committed.
