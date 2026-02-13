# Project Plan: Web Scraper Platform

## Project Overview

**Project Name:** Web Scraper Platform  
**Purpose:** Lead generation and data extraction tool for scraping e-commerce sites, business directories, and any website  
**Target Users:** Marketers, sales teams, researchers needing bulk data extraction

---

## Executive Summary

A full-stack web scraping platform that enables users to configure scrape jobs with custom selectors, extract structured data from any website, and export results for lead generation.

**Current Status:** MVP Skeleton - Basic structure in place, core functionality needs development

---

## Completed Features (Achieved)

### ✅ Backend
| Feature | Status | Notes |
|---------|--------|-------|
| FastAPI setup | ✅ Complete | Basic API server running |
| Database models | ✅ Complete | SQLAlchemy with SQLite |
| Project model | ✅ Complete | Name, description, timestamps |
| Template model | ✅ Complete | Stores selectors, site_type |
| ScrapeJob model | ✅ Complete | Status, URL, records count |
| Record model | ✅ Complete | JSON data storage |
| API routes | ⚠️ Basic | CRUD endpoints exist (incomplete) |
| Scraping engine | ⚠️ Basic | cloudscraper + BeautifulSoup |

### ✅ Frontend
| Feature | Status | Notes |
|---------|--------|-------|
| Next.js setup | ✅ Complete | App router structure |
| Dashboard page | ✅ Complete | Stats + charts |
| Jobs tab | ⚠️ Basic | Create + run, no edit/delete |
| Templates tab | ⚠️ Basic | Create only |
| API client | ✅ Complete | TypeScript wrapper |
| Charts | ✅ Complete | Pie chart, stats cards |
| Tailwind styling | ✅ Complete | UI components |

### ✅ Infrastructure
| Feature | Status | Notes |
|---------|--------|-------|
| Docker Compose | ✅ Complete | Both services defined |
| Backend Dockerfile | ✅ Complete | |
| Frontend Dockerfile | ✅ Complete | |
| Project structure | ✅ Complete | Clean separation |

---

## Missing / Incomplete Features

### Critical Gaps (Phase 1-2)

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 1 | Job Configuration UI | **HIGH** | Cannot define WHAT to scrape (selectors) when creating job |
| 2 | Template Selection | **HIGH** | Cannot assign template to job |
| 3 | Edit Job | **HIGH** | Cannot modify job after creation |
| 4 | Delete Job | **HIGH** | Delete button not working |
| 5 | Error Display | **HIGH** | Job failures show no details |
| 6 | CSV Export | **HIGH** | Cannot export scraped data |
| 7 | Proper Selectors Input | **HIGH** | No UI to input CSS selectors |
| 8 | Job Execution Pipeline | **HIGH** | No connection between job → queue → worker → DB |
| 9 | Retry Failed Jobs | MEDIUM | No retry mechanism |
| 10 | Cancel Jobs | MEDIUM | No cancellation support |

### Important Features (Phase 3)

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 11 | Batch URL Input | MEDIUM | Scrape multiple URLs at once |
| 12 | Job Logs | MEDIUM | Detailed execution logs |
| 13 | Template Library | MEDIUM | Pre-built templates for common sites |
| 14 | Data Preview Table | MEDIUM | View records in table format |
| 15 | Search/Filter Records | LOW | Filter scraped data |

### Advanced Features (Phase 4+)

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 16 | Scheduler | LOW | Cron-based recurring jobs |
| 17 | Playwright | LOW | Browser automation for JS sites |
| 18 | Proxy Support | LOW | Rotate proxies |
| 19 | Multi-User | LOW | Access control |
| 20 | Rate Limiting | LOW | Throttle requests |

---

## Implementation Plan

### Phase 1: Core Execution Pipeline (Week 1)
**Goal:** Wire job → worker → scraper → DB

- [ ] 1.1 Create job config schema (URL, selectors, pagination, headers)
- [ ] 1.2 Add Celery task queue with Redis
- [ ] 1.3 Create async worker that:
  - Consumes job from queue
  - Executes scraper
  - Persists results to DB
  - Updates job status
- [ ] 1.4 Add job status state machine
- [ ] 1.5 Wire frontend "Run" button to execute job

### Phase 2: Job Management (Week 2)
**Goal:** Full CRUD on jobs

- [ ] 2.1 Add edit job modal (modify URL, config)
- [ ] 2.2 Implement delete job with confirmation
- [ ] 2.3 Add retry failed job functionality
- [ ] 2.4 Add cancel running job
- [ ] 2.5 Add duplicate job button
- [ ] 2.6 Display detailed error messages

### Phase 3: Data Export (Week 3)
**Goal:** Get data out in usable formats

- [ ] 3.1 Add CSV export button
- [ ] 3.2 Add JSON export
- [ ] 3.3 Improve records table view
- [ ] 3.4 Add column selection for export
- [ ] 3.5 Add search/filter for records

### Phase 4: Template System (Week 4)
**Goal:** Reusable, shareable configurations

- [ ] 4.1 Create pre-built template library:
  - Generic e-commerce
  - Google Maps
  - Business directory
- [ ] 4.2 Visual selector helper
- [ ] 4.3 Import/Export templates
- [ ] 4.4 Template versioning

### Phase 5: Advanced Features (Week 5+)
**Goal:** Production-ready features

- [ ] 5.1 Job scheduler (cron)
- [ ] 5.2 Playwright integration
- [ ] 5.3 Proxy rotation
- [ ] 5.4 Rate limiting
- [ ] 5.5 Multi-user support
- [ ] 5.6 Access control

---

## Technical Components Required

### Current Architecture Gap

```
User → Dashboard → API → [MISSING: Queue → Worker → Scraper → DB]
```

### Required Components

1. **Task Queue (Celery + Redis)**
   - Job serialization
   - Worker consumption
   - Retry policies
   - Dead letter queue

2. **Scraper Service Layer**
   ```python
   class ScraperService:
       def execute(job_config) -> List[Record]:
           # 1. Fetch page (static/dynamic)
           # 2. Parse with selectors
           # 3. Validate data
           # 4. Deduplicate
           # 5. Store in DB
   ```

3. **Crawl Strategy Abstraction**
   - Single page scraping
   - Pagination (offset, cursor, page number)
   - List → detail pattern
   - Category traversal

4. **Selector Testing Tool**
   - Input URL → render → preview
   - Highlight selected elements
   - Validate before saving

---

## Technical Debt

1. **No input validation** - API accepts anything
2. **No authentication** - Open to anyone
3. **Sync scraping blocks API** - Should use Celery/background tasks
4. **No pagination** - Records not paginated
5. **Limited error handling** - Generic exceptions only
6. **No job logs table** - Cannot debug failures
7. **No state persistence** - Long crawls not resumable

---

## Dependencies

### Current (Installed)
- fastapi
- uvicorn
- sqlalchemy
- beautifulsoup4
- cloudscraper
- next.js
- recharts
- tailwindcss

### Required for Full Functionality
- celery (background tasks)
- redis (task queue)
- playwright (browser automation)
- psycopg2 (PostgreSQL)
- python-json-logger (structured logs)

---

## Success Metrics

- [ ] Can create a job with custom selectors
- [ ] Job extracts correct data from target site
- [ ] Can export data to CSV
- [ ] Can view/edit/delete jobs
- [ ] Templates are reusable
- [ ] Job execution doesn't block API

---

## Project Files Reference

| File | Description |
|------|-------------|
| `README.md` | Project overview and setup |
| `PROJECT_PLAN.md` | This file - implementation roadmap |
| `knowledge-base/Plan_01.md` | Original architecture design |
| `knowledge-base/scraping-technicalities.md` | Technical deep-dive on scraping |
| `knowledge-base/additional-suggestion-&-info.md` | Gaps and improvement suggestions |

---

## Next Steps

**Immediate Priority:**
1. Add Celery + Redis for async job execution
2. Wire job → scraper → DB pipeline
3. Add edit/delete functionality
4. Add CSV export

**User Action Required:**
- Define first use case (which sites to scrape)
- Test with specific URLs to refine selectors

---

*Last Updated: 2026-02-12*
*Status: Planning complete, implementation pending*
