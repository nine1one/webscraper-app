from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models import models, schemas
from app.scraper.engine import ScraperEngine
from datetime import datetime

router = APIRouter()


@router.post("/projects", response_model=schemas.ProjectResponse)
def create_project(project: schemas.ProjectCreate, db: Session = Depends(get_db)):
    db_project = models.Project(**project.model_dump())
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    return db_project


@router.get("/projects", response_model=List[schemas.ProjectResponse])
def list_projects(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Project).offset(skip).limit(limit).all()


@router.get("/projects/{project_id}", response_model=schemas.ProjectResponse)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.delete("/projects/{project_id}")
def delete_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(project)
    db.commit()
    return {"message": "Project deleted"}


@router.post("/templates", response_model=schemas.TemplateResponse)
def create_template(template: schemas.TemplateCreate, db: Session = Depends(get_db)):
    db_template = models.Template(**template.model_dump())
    db.add(db_template)
    db.commit()
    db.refresh(db_template)
    return db_template


@router.get("/templates", response_model=List[schemas.TemplateResponse])
def list_templates(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Template).offset(skip).limit(limit).all()


@router.get("/templates/{template_id}", response_model=schemas.TemplateResponse)
def get_template(template_id: int, db: Session = Depends(get_db)):
    template = db.query(models.Template).filter(models.Template.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    return template


@router.delete("/templates/{template_id}")
def delete_template(template_id: int, db: Session = Depends(get_db)):
    template = db.query(models.Template).filter(models.Template.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    db.delete(template)
    db.commit()
    return {"message": "Template deleted"}


@router.post("/jobs", response_model=schemas.ScrapeJobResponse)
def create_job(job: schemas.ScrapeJobCreate, db: Session = Depends(get_db)):
    db_job = models.ScrapeJob(
        url=job.url,
        template_id=job.template_id,
        project_id=job.project_id,
        status=models.JobStatus.PENDING
    )
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return db_job


@router.get("/jobs", response_model=List[schemas.ScrapeJobResponse])
def list_jobs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.ScrapeJob).order_by(models.ScrapeJob.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/jobs/{job_id}", response_model=schemas.ScrapeJobResponse)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.ScrapeJob).filter(models.ScrapeJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.get("/jobs/{job_id}/records", response_model=List[schemas.RecordResponse])
def get_job_records(job_id: int, db: Session = Depends(get_db)):
    return db.query(models.Record).filter(models.Record.job_id == job_id).all()


@router.post("/jobs/{job_id}/run")
def run_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.ScrapeJob).filter(models.ScrapeJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job.status = models.JobStatus.RUNNING
    job.started_at = datetime.utcnow()
    db.commit()
    
    try:
        template = None
        selectors = {}
        
        if job.template_id:
            template = db.query(models.Template).filter(models.Template.id == job.template_id).first()
            if template:
                selectors = template.selectors
        
        if not selectors:
            selectors = {
                "_container": "body",
                "title": "title",
                "price": "[automation-id='productPriceOutput']",
            }
        
        scraper = ScraperEngine()
        results = scraper.scrape(job.url, selectors)
        
        for data in results:
            record = models.Record(job_id=job.id, data=data)
            db.add(record)
        
        job.status = models.JobStatus.COMPLETED
        job.total_records = len(results)
        job.completed_at = datetime.utcnow()
        db.commit()
        
        return {"message": "Job completed", "records": len(results)}
    
    except Exception as e:
        job.status = models.JobStatus.FAILED
        job.error_message = str(e)
        job.completed_at = datetime.utcnow()
        db.commit()
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/jobs/{job_id}")
def delete_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.ScrapeJob).filter(models.ScrapeJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    db.delete(job)
    db.commit()
    return {"message": "Job deleted"}


@router.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    total_jobs = db.query(models.ScrapeJob).count()
    completed_jobs = db.query(models.ScrapeJob).filter(models.ScrapeJob.status == models.JobStatus.COMPLETED).count()
    failed_jobs = db.query(models.ScrapeJob).filter(models.ScrapeJob.status == models.JobStatus.FAILED).count()
    total_records = db.query(models.Record).count()
    
    recent_jobs = db.query(models.ScrapeJob).order_by(models.ScrapeJob.created_at.desc()).limit(10).all()
    
    return {
        "total_jobs": total_jobs,
        "completed_jobs": completed_jobs,
        "failed_jobs": failed_jobs,
        "total_records": total_records,
        "recent_jobs": [
            {"id": j.id, "url": j.url, "status": j.status.value, "total_records": j.total_records, "created_at": j.created_at}
            for j in recent_jobs
        ]
    }
