---
name: job-applier
description: Fill supported job applications from a saved resume profile and question bank, then pause for confirmation before each final submission.
---

# Job Applier

Use this skill when the user wants Codex to prepare one or more supported job applications from pasted job URLs and a saved resume profile.

## Workflow

1. Gather the job URLs and the resume profile path from the user.
2. Reuse the saved candidate profile in `plugins/job-applier/profiles/*.profile.local.json` instead of reparsing the resume.
3. Use `plugins/job-applier/docs/question-bank.json` to map prompt variants to canonical answers.
4. Tailor free-text answers from the job description and saved profile.
5. Run `npm run apply:job -- --profile <profile> --job-url <url>` to fill the applications in the reusable Playwright browser session.
6. If the user wants submission, add `--submit` and require action-time confirmation for each final apply click.

## Config shape

Use a local profile JSON in `plugins/job-applier/profiles/` as the template. Keep personal data and defaults there, and keep question variants in `plugins/job-applier/docs/question-bank.json`.

## Safety rules

- Do not submit a job application without confirmation immediately before the final click.
- Treat each final application submit as a separate confirmation point.
- Do not guess answers for sponsorship, work authorization, location, or legal questions.
- If a field asks for information not supported by the resume or prior user responses, ask the user.

## Implementation notes

- The shared automation entry point lives at `plugins/job-applier/scripts/apply.ts`.
- The package entry point is `npm run apply:job`.
- The reusable Playwright session is launched once and reused when possible.
- Local profile files should live in `plugins/job-applier/profiles/*.profile.local.json` and should not be committed.
