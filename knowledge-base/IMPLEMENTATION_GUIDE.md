# Implementation Guide for AI Agents

## Current Problem

The web scraper platform **looks complete** but **doesn't work** because:
1. Jobs can't be properly configured (no selector input)
2. Jobs can't be edited/deleted
3. Job execution doesn't actually work (no worker pipeline)
4. No CSV export

---

## Step-by-Step Fix Guide

### Step 1: Fix Job Creation (Frontend + API)

**File:** `frontend/src/app/page.tsx`

Change job creation form to include:
- Template selection dropdown
- URL input
- Optional custom selectors (JSON)

**File:** `backend/app/api/routes.py`

Update `create_job` to accept:
```python
{
    "url": "https://...",
    "template_id": 1,  # Optional
    "config": {  # Override template
        "selectors": {...}
    }
}
```

### Step 2: Add Edit/Delete (Frontend)

**File:** `frontend/src/app/page.tsx`

Add to jobs table:
- Edit button → opens modal with form
- Delete button → confirmation dialog
- Status badges: pending (gray), running (blue), completed (green), failed (red)

### Step 3: Wire Job Execution (Backend)

**New File:** `backend/app/worker.py`

```python
from celery import Celery
from app.scraper.engine import ScraperEngine

celery_app = Celery("webscraper", broker="redis://localhost:6379")

@celery_app.task
def execute_scrape_job(job_id: int):
    # 1. Get job from DB
    # 2. Get template selectors
    # 3. Run scraper
    # 4. Save records
    # 5. Update job status
```

**Update:** `backend/app/api/routes.py`

```python
@router.post("/jobs/{job_id}/run")
def run_job(job_id: int):
    # Queue the job instead of running sync
    execute_scrape_job.delay(job_id)
    return {"message": "Job queued"}
```

### Step 4: Add CSV Export

**File:** `backend/app/api/routes.py`

```python
@router.get("/jobs/{job_id}/export")
def export_csv(job_id: int, db: Session = Depends(get_db)):
    records = db.query(Record).filter(Record.job_id == job_id).all()
    # Convert to CSV
    # Return file
```

---

## Code Locations

| Feature | Files to Modify |
|---------|-----------------|
| Job form | `frontend/src/app/page.tsx` |
| Edit/Delete | `frontend/src/app/page.tsx` |
| API endpoints | `backend/app/api/routes.py` |
| Job execution | `backend/app/worker.py` (new) |
| Scraper | `backend/app/scraper/engine.py` |
| CSV export | `backend/app/api/routes.py` |

---

## Testing Checklist

After implementing:

- [ ] Can create job with template
- [ ] Can edit job
- [ ] Can delete job
- [ ] Can run job (async)
- [ ] Job status updates (pending → running → completed)
- [ ] Can view records
- [ ] Can export CSV

---

## Dependencies to Add

```txt
# backend/requirements.txt
celery==5.3.4
redis==5.0.1
```

---

*AI Agent: Start with Step 1, verify, then proceed to Step 2, etc.*
