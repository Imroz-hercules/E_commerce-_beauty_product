# Payload (built artifacts)

This folder is filled by `..\prepare-payload.ps1`. Do not commit large binaries.

Expected layout after prepare:

```text
payload/
  python/           # embeddable Python + site-packages
  postgres/         # PostgreSQL Windows binaries (bin/, lib/, share/, ...)
  backend/          # BeautyStore FastAPI app + .env
  scripts/          # start / stop / first-run helpers
  launch.bat        # double-click entrypoint
  stop.bat
```

Runtime data (created on first launch, not part of the git payload):

```text
data/postgres/      # PostgreSQL data directory
data/uploads/       # media uploads
logs/
data/.initialized   # marker after successful first-run setup
```
