# Contributing

Read [AGENTS.md](AGENTS.md) first. Use Python 3.12+ and Node 24. The README contains setup and test commands.

Keep the public demo stateless: no accounts, tokens, saved farm records, or database dependency. Role selection is a presentation preference. Use illustrative sample inputs and label static fixtures clearly.

Update JSON contracts before changing API shapes. Add UI text to French, Arabic and English together, and check Arabic RTL at mobile widths. Keep HTTP calls in `frontend/src/api.js`.

Do not invent agronomic numbers. Missing values stay `null` with a data gap. Scoring changes require team review and an entry in `docs/decisions.md`. Record implementation progress in `docs/progress.md`.

Before proposing a change, run the relevant engine/data/contract tests, Django checks and frontend build. Changes to visitor flows should also pass the browser suite with both servers running. Never include `.env`, databases, generated credentials or personal farmer data in commits.
