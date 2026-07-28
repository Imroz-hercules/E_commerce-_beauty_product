# BeautyStore — Windows portable installer (Inno Setup)

Ship **portable Python**, **portable PostgreSQL**, and the FastAPI backend as one `BeautyStore-Setup.exe`. Target PCs do not need Python or PostgreSQL installed.

## Layout

```text
packaging/
  BeautyStore.iss          # Inno Setup script → Setup.exe
  prepare-payload.ps1      # Build payload (download Python, copy app, unpack Postgres)
  assets/                  # Source templates copied into payload
    env.portable.example
    launch.bat / stop.bat
    scripts/               # start-db, first-run, launch, stop
  payload/                 # Built tree (large; mostly gitignored)
  output/                  # Inno output (BeautyStore-Setup.exe)
```

## One-time tooling on the build machine

1. **Inno Setup 6** — https://jrsoftware.org/isinfo.php  
2. Internet access (to download embeddable Python / get-pip)  
3. **PostgreSQL Windows x64 binaries zip** from  
   https://www.enterprisedb.com/download-postgresql-binaries  

## Why "Unable to execute launch.bat" / ShellExecuteEx code 2

That error means the installer finished, then tried to run `launch.bat`, but **that file was not inside Setup.exe**.

Usually the payload was incomplete when you compiled (for example only `payload\pgsql` was present). A correct payload must include:

```text
payload\
  python\python.exe
  postgres\bin\pg_ctl.exe   (or pgsql\bin\pg_ctl.exe)
  backend\app\main.py
  launch.bat
  scripts\
```

Always run `prepare-payload.ps1` **before** compiling in Inno Setup. The updated `.iss` refuses to compile if Python/backend/Postgres are missing, and always packs `assets\launch.bat`.

## Build the payload

From PowerShell:

```powershell
cd packaging

# Uses Website\pgsql automatically if present, and downloads portable Python for you
.\prepare-payload.ps1
```

Or explicitly:

```powershell
.\prepare-payload.ps1 -PostgresSourceDir "..\pgsql"
```

**Portable Python:** you do **not** download it manually. `prepare-payload.ps1` downloads the official **Windows embeddable** package from python.org into `payload\python\` and runs `pip install -r requirements.txt` there.

What this does:

| Step | Result |
|------|--------|
| Python embeddable 3.13 | `payload\python\` + `pip install -r backend\requirements.txt` |
| Postgres zip | Flattened into `payload\postgres\` (`bin\pg_ctl.exe` must exist) |
| Backend | Copied to `payload\backend\` with portable `.env` |
| Launchers | `launch.bat`, `stop.bat`, `scripts\*.ps1` |

Re-run tips:

```powershell
.\prepare-payload.ps1 -PostgresZipPath "...\postgresql-....zip" -SkipPython   # refresh app only
.\prepare-payload.ps1 -SkipPostgres -SkipPython                              # refresh backend + scripts only
```

## Compile the installer

1. Open `packaging\BeautyStore.iss` in **Inno Setup Compiler**  
2. **Build → Compile**  
3. Output: `packaging\output\BeautyStore-Setup.exe`

Or CLI (if ISCC is on PATH):

```powershell
& "C:\Program Files (x86)\Inno Setup 6\ISCC.exe" .\BeautyStore.iss
```

## What the customer gets

Install goes to `%LOCALAPPDATA%\BeautyStore` (no admin). Shortcuts run `launch.bat`, which:

1. Starts portable Postgres on **127.0.0.1:55432** (avoids clash with system Postgres on 5432/5435)  
2. On first run: `backend\scripts\setup_database.py` (create DB, Alembic, RBAC, admin)  
3. Starts uvicorn on **http://127.0.0.1:8000** and opens `/api/docs`

Default portable credentials (change in `payload\backend\.env` before shipping, or after install):

| Item | Default |
|------|---------|
| DB password | `BeautyStore_Local_ChangeMe` |
| Admin email | `admin@beautystore.local` |
| Admin password | `Admin@12345` |

Stop DB: run **Stop BeautyStore Database** / `stop.bat`.

## Verify before shipping

On a clean Windows VM (no Python, no Postgres):

1. Install `BeautyStore-Setup.exe`  
2. Launch from Start Menu  
3. Confirm `http://127.0.0.1:8000/health` and `/api/docs`  
4. Confirm `data\postgres\` and `data\.initialized` were created  
5. Uninstall and confirm Postgres stops

## Notes

- Installer is **Windows x64 only**.  
- Payload size is large (Python + wheels + Postgres).  
- Frontend is not bundled yet — prebuild Vite to `dist` and serve from FastAPI if you want a single UI package.  
- Do not commit `payload\python`, `payload\postgres`, or `output\` (see root `.gitignore`).
