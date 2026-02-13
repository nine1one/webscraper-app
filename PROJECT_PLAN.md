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
| API routes | ✅ Complete | Full CRUD + export endpoints |
| Scraping engine | ⚠️ Basic | cloudscraper + BeautifulSoup |

### ✅ Frontend
| Feature | Status | Notes |
|---------|--------|-------|
| Next.js setup | ✅ Complete | App router structure |
| Dashboard page | ✅ Complete | Stats + charts |
| Jobs tab | ✅ Complete | Full CRUD, run, retry, cancel |
| Templates tab | ✅ Complete | Create templates with selectors |
| API client | ✅ Complete | Full TypeScript wrapper |
| Charts | ✅ Complete | Pie chart, stats cards |
| Export buttons | ✅ Complete | CSV & JSON download |
| Modal forms | ✅ Complete | Job create/edit/delete |
| Error display | ✅ Complete | Error messages shown |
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

### Critical Gaps (Phase 1-2) - MOSTLY DONE

| # | Feature | Priority | Status |
|---|---------|----------|--------|
| 1 | Job Configuration UI | **HIGH** | ✅ Done |
| 2 | Template Selection | **HIGH** | ✅ Done |
| 3 | Edit Job | **HIGH** | ✅ Done |
| 4 | Delete Job | **HIGH** | ✅ Done |
| 5 | Error Display | **HIGH** | ✅ Done |
| 6 | CSV Export | **HIGH** | ✅ Done |
| 7 | Proper Selectors Input | **HIGH** | ✅ Done |
| 8 | Job Execution Pipeline | **HIGH** | ✅ Done |
| 9 | Retry Failed Jobs | **HIGH** | ✅ Done |
| 10 | Cancel Jobs | **HIGH** | ✅ Done |

### Important Features (Phase 3)

| # | Feature | Priority | Status |
|---|---------|----------|--------|
| 11 | Batch URL Input | MEDIUM | Pending |
| 12 | Job Logs | MEDIUM | Pending |
| 13 | Template Library | MEDIUM | Pending |
| 14 | Data Preview Table | MEDIUM | ✅ Done |
| 15 | Search/Filter Records | LOW | Pending |

### Advanced Features (Phase 4+)

| # | Feature | Priority | Status |
|---|---------|----------|--------|
| 16 | Scheduler | LOW | Pending |
| 17 | Playwright | LOW | Pending |
| 18 | Proxy Support | LOW | Pending |
| 19 | Multi-User | LOW | Pending |
| 20 | Rate Limiting | LOW | Pending |

---

## Implementation Plan

### Phase 1: Core Execution Pipeline ✅ DONE
**Status:** Mostly complete - Jobs can be created, run, and data is stored

- [x] 1.1 Create job config schema (URL, selectors, pagination, headers)
- [x] 1.2 Job execution connected to scraper
- [x] 1.3 Scraper executes and stores results
- [x] 1.4 Job status state machine (pending, running, completed, failed, cancelled)
- [x] 1.5 Frontend "Run" button executes job

### Phase 2: Job Management ✅ DONE
**Status:** Complete - Full CRUD on jobs

- [x] 2.1 Add edit job modal (modify URL, config)
- [x] 2.2 Implement delete job with confirmation
- [x] 2.3 Add retry failed job functionality
- [x] 2.4 Add cancel running job
- [x] 2.5 Display detailed error messages

### Phase 3: Data Export ✅ DONE
**Status:** Complete - Export functionality working

- [x] 3.1 Add CSV export button
- [x] 3.2 Add JSON export
- [x] 3.3 Records table view with scrolling
- [ ] 3.4 Add column selection for export
- [ ] 3.5 Add search/filter for records

### Phase 4: Template System (Next)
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
