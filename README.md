# Web Scraper Platform

A comprehensive full-stack web scraping platform for lead generation and data extraction from any website (e-commerce, Google Maps, business directories).

## Overview

This platform enables users to:
- Configure and run web scraping jobs with custom CSS selectors
- Extract structured data from any website
- Save reusable templates for different website types
- View analytics and job history
- Export scraped data to CSV/JSON
- Scale with distributed workers and proxy rotation

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                │
│    Next.js Dashboard - Configure jobs, view results             │
└───────────────────────────┬─────────────────────────────────────┘
                            │ REST API
┌───────────────────────────▼─────────────────────────────────────┐
│                         BACKEND                                 │
│    FastAPI (Python) - Job management, scheduling, API           │
└───────────────────────────┬─────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│   Workers     │   │   Database    │   │   Storage     │
│  (Playwright) │   │  (PostgreSQL) │   │  (S3/Files)   │
│  Scrapy       │   │               │   │               │
└───────────────┘   └───────────────┘   └───────────────┘
```

## Tech Stack

| Layer | Technology | Reason |
|-------|------------|--------|
| Frontend | Next.js 14 + Tailwind CSS + Recharts | Modern, SSR, great charting |
| Backend | FastAPI + Python | Excellent scraping ecosystem, async |
| Database | PostgreSQL + SQLAlchemy | Structured data, relationships |
| Task Queue | Celery + Redis | Background scraping jobs |
| Scraping | Playwright, Scrapy, cloudscraper | Browser automation + HTTP |
| Infrastructure | Docker + Docker Compose | Easy deployment |

## Project Structure

```
webscraper-app/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── api/routes.py       # REST API endpoints
│   │   ├── core/               # Config & database
│   │   ├── models/             # SQLAlchemy models
│   │   ├── services/           # Business logic
│   │   └── scraper/            # Scraping engine
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                   # Next.js frontend
│   ├── src/
│   │   ├── app/                # Pages & components
│   │   ├── lib/                # API client
│   │   └── types/              # TypeScript types
│   └── package.json
│
├── knowledge-base/              # Project documentation & artifacts
│   ├── Plan_01.md             # Original project plan
│   ├── scraping-technicalities.md  # Technical deep-dive
│   └── additional-suggestion-&-info.md  # Gaps & improvements
│
├── docker-compose.yml          # Container orchestration
├── README.md                  # This file
└── PROJECT_PLAN.md            # Detailed project plan
```

---

## Types of Web Scraping Supported

| Type | Description | Tools Used |
|------|-------------|------------|
| Static | Server-rendered HTML | requests + BeautifulSoup |
| Dynamic | JavaScript-rendered content | Playwright |
| API-Based | Extract from JSON endpoints | httpx |
| DOM-Based | CSS/XPath selectors | BeautifulSoup, lxml |
| Headless Browser | Full browser automation | Playwright, Puppeteer |
| Distributed | Multi-machine crawling | Celery workers |

---

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- Docker & Docker Compose (optional)
- Redis (for task queue)

### Installation

#### Option 1: Docker Compose (Recommended)

```bash
# Navigate to project
cd webscraper-app

# Start all services
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
```

#### Option 2: Manual Setup

**Backend:**
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

---

## Features

### Dashboard
- [x] Statistics overview (total jobs, completed, failed, records)
- [x] Job status distribution pie chart
- [x] Recent jobs list

### Jobs Management
- [x] Create new scrape job with template selection
- [x] Run job manually
- [x] View job records
- [x] Job status tracking (pending, running, completed, failed, cancelled)
- [x] Edit job configuration
- [x] Delete jobs with confirmation
- [x] Retry failed jobs
- [x] Cancel running jobs
- [x] Error message display

### Templates
- [x] Create scrape templates
- [x] Store CSS selectors configuration
- [x] Support for different site types
- [ ] Pre-built template library
- [ ] Selector testing tool
- [ ] Template versioning

### Data & Export
- [x] CSV export
- [x] JSON export
- [x] Data preview table
- [ ] Field mapping
- [ ] Pre-built template library
- [ ] Selector testing tool
- [ ] Template versioning

### Data & Export
- [ ] CSV export with column selection
- [ ] JSON export
- [ ] Data preview with search/filter
- [ ] Field mapping

### Advanced Features
- [ ] Schedule recurring jobs (cron)
- [ ] Proxy rotation support
- [ ] Rate limiting
- [ ] Browser automation (Playwright)
- [ ] Email/notification alerts
- [ ] Multi-user support

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics` | Get platform statistics |
| GET | `/api/jobs` | List all jobs |
| POST | `/api/jobs` | Create new job |
| GET | `/api/jobs/{id}` | Get job details |
| PUT | `/api/jobs/{id}` | Update job |
| DELETE | `/api/jobs/{id}` | Delete job |
| POST | `/api/jobs/{id}/run` | Run a job |
| POST | `/api/jobs/{id}/cancel` | Cancel running job |
| POST | `/api/jobs/{id}/retry` | Retry failed job |
| GET | `/api/jobs/{id}/records` | Get job records |
| GET | `/api/jobs/{id}/logs` | Get job execution logs |
| GET | `/api/templates` | List templates |
| POST | `/api/templates` | Create template |
| GET | `/api/templates/{id}` | Get template |
| PUT | `/api/templates/{id}` | Update template |
| DELETE | `/api/templates/{id}` | Delete template |
| POST | `/api/templates/test` | Test selector on URL |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project |

---

## Database Schema

```sql
-- Projects (e.g., "Lead Gen Campaign")
projects
  - id (PK)
  - name
  - description
  - created_at
  - updated_at

-- Scrape Templates (reusable configs)
templates
  - id (PK)
  - name
  - project_id (FK)
  - site_type (ecommerce, directory, maps, generic)
  - base_url
  - url_pattern
  - selectors (JSON) -- field mappings
  - pagination_config (JSON)
  - proxy_config (JSON)
  - headers (JSON)
  - created_at
  - updated_at

-- Jobs (individual scrape runs)
jobs
  - id (PK)
  - project_id (FK)
  - template_id (FK)
  - status (pending, queued, running, completed, failed, cancelled)
  - url
  - total_records
  - error_message
  - config (JSON) -- override template settings
  - started_at
  - completed_at
  - created_at

-- Extracted Records
records
  - id (PK)
  - job_id (FK)
  - data (JSON)
  - created_at

-- Job Logs
job_logs
  - id (PK)
  - job_id (FK)
  - level (info, warning, error)
  - message
  - created_at

-- Scheduled Jobs
schedules
  - id (PK)
  - template_id (FK)
  - cron_expression
  - enabled
  - last_run
  - next_run
```

---

## Usage Guide

### Creating Your First Scrape Job

1. Navigate to the **Templates** tab
2. Click **New Template** and configure:
   - Template Name (e.g., "Costco Products")
   - Base URL (e.g., "https://costco.ca")
   - Site Type (e.g., "ecommerce")
   - Selectors (JSON format):
     ```json
     {
       "_container": ".product-item",
       "name": ".product-title",
       "price": "[automation-id='productPriceOutput']",
       "description": ".product-description"
     }
     ```
3. Save the template
4. Go to **Jobs** tab and click **New Job**
5. Enter the target URL and select template
6. Click **Run** to execute

### CSS Selector Guide

- Element: `.classname` or `#idname` or `tagname`
- Attribute: `[attribute='value']`
- Child: `parent > child`
- Text content: Use `regex:` prefix for regex extraction

Example selectors:
```css
.product-name     # Elements with class 'product-name'
#price            # Element with id 'price'
[automation-id]   # Elements with attribute
.product > .title # Title inside product element
```

---

## Known Limitations

- Some sites use advanced bot protection (Cloudflare, Akamai) that may block requests
- JavaScript-rendered content requires Playwright integration
- Rate limiting may be necessary for aggressive scraping
- Always respect website terms of service and robots.txt
- Current implementation lacks: job lifecycle management, selector testing, export features

---

## License

MIT License

## Contributing

Contributions welcome! Please open an issue or submit a PR.

---

## Documentation

- [Project Plan](./PROJECT_PLAN.md) - Detailed implementation plan
- [Scraping Technicalities](./knowledge-base/scraping-technicalities.md) - Deep dive into scraping methods
- [Additional Suggestions](./knowledge-base/additional-suggestion-&-info.md) - Gaps and improvements
