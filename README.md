# Web Scraper Platform

A full-stack web scraping platform for lead generation and data extraction from any website.

## Overview

This platform allows users to:
- Configure and run web scraping jobs with custom CSS selectors
- Extract structured data from e-commerce sites, business directories, Google Maps, etc.
- Save reusable templates for different website types
- View analytics and job history
- Export scraped data to CSV/JSON

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, Tailwind CSS, Recharts |
| Backend | FastAPI, Python |
| Database | SQLite (development), PostgreSQL (production) |
| Scraping | BeautifulSoup4, cloudscraper |

## Project Structure

```
webscraper-app/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── api/routes.py       # REST API endpoints
│   │   ├── core/              # Config & database
│   │   ├── models/            # SQLAlchemy models
│   │   └── scraper/           # Scraping engine
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                   # Next.js frontend
│   ├── src/
│   │   ├── app/              # Pages & components
│   │   ├── lib/              # API client
│   │   └── types/            # TypeScript types
│   └── package.json
│
└── docker-compose.yml          # Container orchestration
```

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- Docker & Docker Compose (optional)

### Installation

#### Option 1: Docker Compose (Recommended)

```bash
# Clone and navigate to project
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

## Current Features

### Dashboard
- [x] Statistics overview (total jobs, completed, failed, records)
- [x] Job status distribution pie chart
- [x] Recent jobs list

### Jobs Management
- [x] Create new scrape job
- [x] Run job manually
- [x] View job records
- [x] Job status tracking

### Templates
- [x] Create scrape templates
- [x] Store CSS selectors configuration
- [x] Support for different site types

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics` | Get platform statistics |
| GET | `/api/jobs` | List all jobs |
| POST | `/api/jobs` | Create new job |
| POST | `/api/jobs/{id}/run` | Run a job |
| GET | `/api/jobs/{id}/records` | Get job records |
| GET | `/api/templates` | List templates |
| POST | `/api/templates` | Create template |

## Planned Features

### Phase 1: Job Configuration System
- [ ] Template builder UI with visual selector picker
- [ ] Pre-built templates for common sites
- [ ] Batch URL input (multiple URLs at once)
- [ ] Field type mapping (product, price, email, phone, address)

### Phase 2: Job Management
- [ ] Edit job configuration
- [ ] Delete jobs with confirmation
- [ ] Detailed error messages
- [ ] Retry failed jobs
- [ ] Job logs/history

### Phase 3: Data & Export
- [ ] CSV export with column selection
- [ ] JSON export
- [ ] Data preview with search/filter
- [ ] Field mapping to CSV columns

### Phase 4: Advanced Features
- [ ] Schedule recurring jobs (cron)
- [ ] Proxy rotation support
- [ ] Rate limiting
- [ ] Browser automation (Playwright)
- [ ] Email/notification alerts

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
5. Enter the target URL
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

## Known Limitations

- Some sites use advanced bot protection (Cloudflare, Akamai) that may block requests
- JavaScript-rendered content requires Playwright integration
- Rate limiting may be necessary for aggressive scraping
- Always respect website terms of service and robots.txt

## License

MIT License

## Contributing

Contributions welcome! Please open an issue or submit a PR.
