# Project Knowledge Base - Quick Reference

## What This Project Is

A **full-stack web scraping platform** for lead generation. Users can:
1. Create scrape templates with CSS selectors
2. Run jobs to extract data from any website
3. Export data to CSV/JSON for leads

## Current State

### Working
- Backend API (FastAPI) with basic CRUD
- Frontend (Next.js) with dashboard, jobs, templates tabs
- Database models (SQLAlchemy)
- Basic scraping engine (cloudscraper + BeautifulSoup)
- Docker setup

### NOT Working
- Job execution pipeline (job → worker → scraper → DB)
- Edit/delete jobs
- CSV export
- Selector testing
- Proper job configuration

### Missing Critical Pieces
1. **Celery + Redis** - Async job execution
2. **Worker service** - Consumes jobs, runs scraper, stores results
3. **Job lifecycle** - Edit, delete, retry, cancel
4. **Export** - CSV/JSON download

---

## Key Files

| File | Purpose |
|------|---------|
| `backend/app/main.py` | FastAPI app entry |
| `backend/app/api/routes.py` | API endpoints |
| `backend/app/models/models.py` | DB tables |
| `backend/app/scraper/engine.py` | Scraping logic |
| `frontend/src/app/page.tsx` | Dashboard UI |
| `frontend/src/lib/api.ts` | API client |

---

## Database Schema

```
projects → templates → jobs → records
                    ↓
                 job_logs
```

- **projects**: Campaign/organization
- **templates**: Reusable scrape configs (selectors, site_type)
- **jobs**: Individual scrape runs (status: pending/running/completed/failed)
- **records**: Extracted data (JSON)
- **job_logs**: Execution logs

---

## API Flow (What Should Happen)

```
1. POST /api/jobs          # Create job
2. POST /api/jobs/{id}/run # Queue job for execution
3. Worker picks up job     # Celery task
4. Scraper executes        # Uses template selectors
5. Records saved to DB     # Data stored
6. Job status updated      # completed/failed
7. GET /api/jobs/{id}/records # Fetch results
8. Export CSV              # Download
```

---

## Tech Stack

- **Frontend**: Next.js 14, Tailwind, Recharts
- **Backend**: FastAPI, Python 3.11
- **DB**: SQLite (dev) / PostgreSQL (prod)
- **Scraping**: cloudscraper, BeautifulSoup, Playwright (future)
- **Queue**: Celery + Redis (needed)

---

## How to Run

```bash
cd webscraper-app

# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

---

## What Needs to Be Built

### Priority 1 (Must Fix)
1. Add Celery + Redis for async jobs
2. Create worker that runs scraper
3. Wire job execution: API → Queue → Worker → DB
4. Add edit/delete/retry for jobs
5. Add CSV export

### Priority 2 (Should Have)
- Selector testing tool
- Pre-built templates
- Job logs viewer
- Scheduler (cron)

### Priority 3 (Nice to Have)
- Playwright for JS sites
- Proxy rotation
- Multi-user support

---

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Jobs fail silently | Add job_logs table, show errors in UI |
| Can't configure selectors | Add template selector form in frontend |
| Can't export | Add CSV export endpoint |
| Site blocks requests | Add cloudscraper/Playwright, then proxies |

---

## For AI Agents

When working on this project:

1. **Start with the API** - Check `backend/app/api/routes.py`
2. **Understand the data flow** - See "API Flow" above
3. **The main gap** is job execution - no worker/queue connected
4. **Frontend needs work** - Jobs tab lacks edit/delete/export
5. **Database is ready** - Models exist, just need to use them

---

*Last Updated: 2026-02-12*
*Maintainer: Human user*
