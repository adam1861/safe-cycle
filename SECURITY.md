# Security and public-demo data

The current demo has no login, registration, database, account records or paid speech endpoint. Farm inputs and generated plans exist only in browser memory. The backend exposes environmental analysis and optimisation, and may cache public environmental data on disk. Roles do not grant access to protected features.

No API keys are needed to run the demo. Optional Django host/debug settings belong in `backend/.env`, which is ignored by Git and Docker. Never put credentials in `VITE_*` variables: Vite embeds them in the browser build.

Before a release, scan both the tracked working tree and the reachable Git history with Gitleaks. Scanning the latest files alone cannot detect a secret deleted in an older commit. Also review generated reports, screenshots and documentation for personal data. A clean automated scan reduces risk; it cannot prove that every sensitive value has been identified.

If a credential was exposed, revoke or rotate it first. Removing a file or rewriting history does not invalidate a credential. Do not put suspected secrets into public issues. Use GitHub private vulnerability reporting if the repository owner has enabled it; otherwise contact the owner privately through an established channel.

The earlier application used hosted database and speech credentials. Removing those integrations from source does not revoke remote credentials or delete existing hosted data. The owner should remove obsolete hosting environment variables and retire the old services separately when they are no longer needed.

See [docs/security-audit.md](docs/security-audit.md) for the scope and result of the demo conversion audit.
