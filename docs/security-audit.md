# Public demo audit — 2026-12-07

Scope: local repository at the demo conversion, including tracked/unignored source,
configuration, documentation, bundled data fixtures and reachable Git history.

- Gitleaks 8.30.1, default rules, redacted output: **no credential leaks detected** in the working tree snapshot or Git history (`git --log-opts='--all'`; scanner reported 33 commits scanned).
- Additional credential-pattern review found no hardcoded password, API-key or token assignments in the current maintained source. The environment example contains configuration only.
- No tracked `.env`, private keys, SQLite files, database dumps or real farmer account exports were identified. Local `backend/.env` and `backend/db.sqlite3` were absent at audit time.
- Removed the farms models/migrations/API, JWT and PostgreSQL runtime dependencies, login UI, token handling and account-save calls. Removed the unused remote speech request path and runtime OpenAI dependency. The optional offline audio-generation script still reads a key from the environment when explicitly run by a developer.
- Database configuration uses Django's dummy backend; the browser keeps farm inputs in memory. Automated checks confirm the retired account/admin endpoints return 404 without database access.
- Removed a development-account name from the current progress log. Historical commit metadata and earlier operational notes were not rewritten.
- Docker ignores private environment files and database/key artifacts. Git ignores local environment files, databases and generated caches.
- `npm ci` reported zero known dependency vulnerabilities at installation. This is not a complete dependency or penetration audit.

Reproduce with a separately installed Gitleaks binary:

```bash
gitleaks git . --log-opts='--all' --redact
# Run `gitleaks dir` against an export containing only tracked/unignored project files.
# Avoid including local virtualenvs, node_modules or private .env files in shared reports.
```

The added CI scans history and runs demo checks on pushes and pull requests.
No credential scanner can prove that every sensitive value is absent. This audit
does not inspect GitHub Actions secrets, hosting environment variables, hosted
database contents, other clones, or unreachable Git objects. The repository was private during the conversion audit; the owner subsequently
authorised a public portfolio release and another pre-publication scan. The
conversion does not revoke old credentials or delete hosted data. Remove obsolete hosting secrets and retire old services separately
before publishing the updated deployment.
