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
| API routes | ✅ Basic | CRUD endpoints exist |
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

### Critical Gaps

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 1 | Job Configuration UI | **HIGH** | Cannot define WHAT to scrape (selectors) when creating job |
| 2 | Template Selection | **HIGH** | Cannot assign template to job |
| 3 | Edit Job | **HIGH** | Cannot modify job after creation |
| 4 | Delete Job | **HIGH** | Delete button not working |
| 5 | Error Display | **HIGH** | Job failures show no details |
| 6 | CSV Export | **HIGH** | Cannot export scraped data |
| 7 | Proper Selectors Input | **HIGH** | No UI to input CSS selectors |

### Important Features

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 8 | Batch URL Input | MEDIUM | Scrape multiple URLs at once |
| 9 | Job Retry | MEDIUM | Retry failed jobs |
| 10 | Job Logs | MEDIUM | Detailed execution logs |
| 11 | Template Library | MEDIUM | Pre-built templates for common sites |
| 12 | Data Preview Table | MEDIUM | View records in table format |
| 13 | Search/Filter | LOW | Filter records |

### Advanced Features (Phase 2+)

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 14 | Scheduler | LOW | Cron-based recurring jobs |
| 15 | Playwright | LOW | Browser automation for JS sites |
| 16 | Proxy Support | LOW | Rotate proxies |
| 17 | Alerts | LOW | Email notifications |

---

## Implementation Plan

### Phase 1: Core Functionality (Week 1)

**Goal:** Make jobs actually work with proper configuration

- [ ] 1.1 Add template selector dropdown to job creation
- [ ] 1.2 Implement edit job functionality
- [ ] 1.3 Implement delete job functionality  
- [ ] 1.4 Show detailed error messages when jobs fail
- [ ] 1.5 Improve selector input UI (JSON editor or form fields)
- [ ] 1.6 Connect job to use template selectors

### Phase 2: Data Export (Week 2)

**Goal:** Get data out in usable formats

- [ ] 2.1 Add CSV export button
- [ ] 2.2 Add JSON export
- [ ] 2.3 Improve records table view
- [ ] 2.4 Add column selection for export

### Phase 3: Template System (Week 3)

**Goal:** Reusable, shareable configurations

- [ ] 3.1 Create pre-built template library
  - Generic e-commerce
  - Google Maps
  - Business directory
- [ ] 3.2 Visual selector helper (input URL, get suggested selectors)
- [ ] 3.3 Import/Export templates

### Phase 4: Advanced (Week 4+)

- [ ] 4.1 Job scheduler
- [ ] 4.2 Playwright integration
- [ ] 4.3 Proxy rotation
- [ ] 4.4 Rate limiting

---

## Technical Debt

1. **No input validation** - API accepts anything
2. **No authentication** - Open to anyone
3. **Sync scraping blocks API** - Should use Celery/background tasks
4. **No pagination** - Records not paginated
5. **Limited error handling** - Generic exceptions only

---

## Dependencies

### Production
- fastapi
- uvicorn
- sqlalchemy
- beautifulsoup4
- cloudscraper
- next.js
- recharts
- tailwindcss

### Recommended Additions
- celery (background tasks)
- playwright (browser automation)
- psycopg2 (PostgreSQL)
- redis (task queue)

---

## Success Metrics

- [ ] Can create a job with custom selectors
- [ ] Job extracts correct data from target site
- [ ] Can export data to CSV
- [ ] Can view/edit/delete jobs
- [ ] Templates are reusable

---

## Next Steps

**Immediate Priority:**
1. Fix job creation to include template/selectors
2. Add edit/delete functionality
3. Add CSV export

**User Action Required:**
- Define first use case (which sites to scrape)
- Test with specific URLs to refine selectors

---

*Last Updated: 2026-02-12*
*Status: Waiting for user feedback on priorities*
