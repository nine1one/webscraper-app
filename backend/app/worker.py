import os
import time
from celery import Celery
from app.core.config import get_settings

settings = get_settings()
from app.core.database import SessionLocal
from app.models import models
from app.scraper.engine import ScraperEngine
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Celery
# Note: In docker-compose, redis service name is 'redis', so url is redis://redis:6379/0
# The settings.redis_url defaults to localhost but can be overridden by env var REDIS_URL
celery_app = Celery(
    "worker",
    broker=settings.redis_url,
    backend=settings.redis_url
)

@celery_app.task(bind=True, max_retries=3)
def scrape_task(self, job_id: int):
    logger.info(f"Starting scrape task for job {job_id}")
    db = SessionLocal()
    job = None
    try:
        job = db.query(models.ScrapeJob).filter(models.ScrapeJob.id == job_id).first()
        if not job:
            logger.error(f"Job {job_id} not found")
            return "Job not found"

        # Update status to RUNNING
        job.status = models.JobStatus.RUNNING
        job.started_at = datetime.utcnow()
        db.commit()

        # Get template selectors or default
        selectors = {}
        if job.template_id:
            template = db.query(models.Template).filter(models.Template.id == job.template_id).first()
            if template and template.selectors:
                selectors = dict(template.selectors)
        
        # Fallback to defaults
        if not selectors:
            selectors = {
                "_container": "body",
                "title": "h1",
                "description": "meta[name='description']",
            }
        
        logger.info(f"Scraping {job.url} with selectors: {selectors}")

        # Perform scraping
        scraper = ScraperEngine(use_browser=True)
        results = scraper.scrape(job.url, selectors)
        
        logger.info(f"Scraped {len(results)} records")

        # Save records
        for data in results:
            record = models.Record(job_id=job.id, data=data)
            db.add(record)

        # Update job status to COMPLETED
        job.status = models.JobStatus.COMPLETED
        job.total_records = len(results)
        job.completed_at = datetime.utcnow()
        db.commit()
        
        return f"Completed with {len(results)} records"

    except Exception as e:
        logger.error(f"Task failed: {str(e)}")
        if job:
            job.status = models.JobStatus.FAILED
            job.error_message = str(e)
            job.completed_at = datetime.utcnow()
            db.commit()
        # You might want to retry here depending on the error type
        # raise self.retry(exc=e, countdown=60)
        return str(e)
    
    finally:
        db.close()
