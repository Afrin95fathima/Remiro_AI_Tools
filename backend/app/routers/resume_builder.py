"""
Resume Builder Router - Resume creation and management API endpoints
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
import uuid
import os
from pathlib import Path
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER


import json
from html import escape

router = APIRouter()


# ============= Persistence Helpers =============
DB_FILE = Path("resumes.json")

def load_db():
    if DB_FILE.exists():
        try:
            with open(DB_FILE, "r") as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading database: {e}")
            return {}
    return {}

def save_db(db):
    try:
        with open(DB_FILE, "w") as f:
            json.dump(db, f, indent=4, default=str)
    except Exception as e:
        print(f"Error saving database: {e}")

# Persistence storage
resumes_db: dict = load_db()


# ============= Models =============

class PersonalInfo(BaseModel):
    """Personal information section"""
    full_name: str
    email: str
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    website: Optional[str] = None
    summary: Optional[str] = None


class Experience(BaseModel):
    """Work experience entry"""
    id: Optional[str] = None
    company: str
    position: str
    start_date: str
    end_date: Optional[str] = None
    current: bool = False
    description: str
    highlights: List[str] = []


class Education(BaseModel):
    """Education entry"""
    id: Optional[str] = None
    institution: str
    degree: str
    field_of_study: str
    start_date: str
    end_date: Optional[str] = None
    gpa: Optional[str] = None
    highlights: List[str] = []


class Skill(BaseModel):
    """Skill entry"""
    name: str
    level: Optional[str] = None  # beginner, intermediate, advanced, expert


class Project(BaseModel):
    """Project entry"""
    id: Optional[str] = None
    name: str
    description: str
    technologies: List[str] = []
    url: Optional[str] = None


class Resume(BaseModel):
    """Complete resume model"""
    id: Optional[str] = None
    title: str
    template: str = "modern"
    personal_info: Optional[PersonalInfo] = None
    experiences: List[Experience] = []
    education: List[Education] = []
    skills: List[Skill] = []
    projects: List[Project] = []
    certifications: List[str] = []
    languages: List[str] = []
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class ResumeCreate(BaseModel):
    """Resume creation request"""
    title: str
    template: str = "modern"


# ============= Routes =============

@router.get("/templates")
async def get_templates():
    """Get available resume templates"""
    return [
        {
            "id": "modern",
            "name": "Modern",
            "description": "Clean and contemporary design",
            "preview": "/templates/modern.png"
        },
        {
            "id": "professional",
            "name": "Professional",
            "description": "Traditional business format",
            "preview": "/templates/professional.png"
        },
        {
            "id": "creative",
            "name": "Creative",
            "description": "Bold and unique design",
            "preview": "/templates/creative.png"
        },
        {
            "id": "minimal",
            "name": "Minimal",
            "description": "Simple and elegant",
            "preview": "/templates/minimal.png"
        },
        {
            "id": "executive",
            "name": "Executive",
            "description": "Senior-level professional format",
            "preview": "/templates/executive.png"
        }
    ]


@router.post("/create")
async def create_resume(resume_data: ResumeCreate):
    """Create a new resume"""
    resume_id = str(uuid.uuid4())
    now = datetime.now()
    
    new_resume = {
        "id": resume_id,
        "title": resume_data.title,
        "template": resume_data.template,
        "personal_info": None,
        "experiences": [],
        "education": [],
        "skills": [],
        "projects": [],
        "certifications": [],
        "languages": [],
        "created_at": now.isoformat(),
        "updated_at": now.isoformat()
    }
    
    resumes_db[resume_id] = new_resume
    save_db(resumes_db)
    return new_resume


@router.get("/list")
async def list_resumes():
    """List all resumes"""
    return list(resumes_db.values())


@router.get("/{resume_id}")
async def get_resume(resume_id: str):
    """Get a specific resume"""
    if resume_id not in resumes_db:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resumes_db[resume_id]


@router.put("/{resume_id}")
async def update_resume(resume_id: str, resume: Resume):
    """Update a resume"""
    if resume_id not in resumes_db:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    resume.id = resume_id
    resume.updated_at = datetime.now()
    resumes_db[resume_id] = resume.dict()
    save_db(resumes_db)
    return resumes_db[resume_id]


@router.delete("/{resume_id}")
async def delete_resume(resume_id: str):
    """Delete a resume"""
    if resume_id not in resumes_db:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    del resumes_db[resume_id]
    save_db(resumes_db)
    return {"message": "Resume deleted successfully"}


@router.post("/{resume_id}/ai-enhance")
async def ai_enhance_resume(resume_id: str, section: str):
    """AI-powered resume enhancement (placeholder for agent integration)"""
    if resume_id not in resumes_db:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # This will be connected to AI agents later
    return {
        "message": f"AI enhancement for {section} section",
        "suggestions": [
            "Add more quantifiable achievements",
            "Use action verbs to start bullet points",
            "Include relevant keywords for ATS optimization"
        ]
    }


@router.post("/{resume_id}/export")
async def export_resume(resume_id: str, format: str = "pdf"):
    """Export resume to PDF format"""
    if resume_id not in resumes_db:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    if format != "pdf":
        raise HTTPException(status_code=400, detail="Only PDF format is currently supported")
    
    resume = resumes_db[resume_id]
    
    # Create downloads directory if it doesn't exist
    downloads_dir = Path("downloads")
    downloads_dir.mkdir(exist_ok=True)
    
    # Generate PDF filename
    pdf_filename = f"{resume_id}.pdf"
    pdf_path = downloads_dir / pdf_filename
    
    # Create PDF
    doc = SimpleDocTemplate(str(pdf_path), pagesize=letter,
                           rightMargin=72, leftMargin=72,
                           topMargin=72, bottomMargin=18)
    
    # Container for the 'Flowable' objects
    elements = []
    
    # Define styles
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name='CustomTitle', parent=styles['Heading1'],
                             fontSize=24, textColor=colors.HexColor('#1e40af'),
                             spaceAfter=12, alignment=TA_CENTER))
    styles.add(ParagraphStyle(name='CustomHeading', parent=styles['Heading2'],
                             fontSize=16, textColor=colors.HexColor('#4338ca'),
                             spaceAfter=6, spaceBefore=12))
    styles.add(ParagraphStyle(name='CustomBody', parent=styles['BodyText'],
                             fontSize=11, spaceAfter=6))
    styles.add(ParagraphStyle(name='CustomContact', parent=styles['Normal'],
                             fontSize=10, textColor=colors.HexColor('#475569'),
                             alignment=TA_CENTER, spaceAfter=12))
    
    # Add title
    title = Paragraph(escape(resume.get('title', 'Resume')), styles['CustomTitle'])
    elements.append(title)
    elements.append(Spacer(1, 12))
    
    # Add personal information
    personal_info = resume.get('personal_info')
    if personal_info:
        if personal_info.get('full_name'):
            name = Paragraph(f"<b>{escape(personal_info['full_name'])}</b>", styles['CustomTitle'])
            elements.append(name)
        
        contact_parts = []
        if personal_info.get('email'):
            contact_parts.append(escape(personal_info['email']))
        if personal_info.get('phone'):
            contact_parts.append(escape(personal_info['phone']))
        if personal_info.get('location'):
            contact_parts.append(escape(personal_info['location']))
        
        if contact_parts:
            contact = Paragraph(' | '.join(contact_parts), styles['CustomContact'])
            elements.append(contact)
        
        if personal_info.get('linkedin'):
            linkedin = Paragraph(f"LinkedIn: {escape(personal_info['linkedin'])}", styles['CustomContact'])
            elements.append(linkedin)
        
        if personal_info.get('website'):
            website = Paragraph(f"Website: {escape(personal_info['website'])}", styles['CustomContact'])
            elements.append(website)
        
        if personal_info.get('summary'):
            elements.append(Spacer(1, 12))
            summary = Paragraph(escape(personal_info['summary']), styles['CustomBody'])
            elements.append(summary)
        
        elements.append(Spacer(1, 12))
    
    # Add work experience
    experiences = resume.get('experiences', [])
    if experiences:
        exp_heading = Paragraph('<b>WORK EXPERIENCE</b>', styles['CustomHeading'])
        elements.append(exp_heading)
        
        for exp in experiences:
            elements.append(Spacer(1, 6))
            
            # Company and position
            position_text = f"<b>{escape(exp.get('position', ''))}</b> | {escape(exp.get('company', ''))}"
            position = Paragraph(position_text, styles['CustomBody'])
            elements.append(position)
            
            # Dates
            start_date = escape(exp.get('start_date', ''))
            end_date = 'Present' if exp.get('current') else escape(exp.get('end_date', ''))
            dates = Paragraph(f"<i>{start_date} - {end_date}</i>", styles['CustomBody'])
            elements.append(dates)
            
            # Description
            if exp.get('description'):
                desc = Paragraph(escape(exp['description']), styles['CustomBody'])
                elements.append(desc)
            
            # Highlights
            for highlight in exp.get('highlights', []):
                bullet = Paragraph(f"• {escape(highlight)}", styles['CustomBody'])
                elements.append(bullet)
        
        elements.append(Spacer(1, 12))
    
    # Add education
    education = resume.get('education', [])
    if education:
        edu_heading = Paragraph('<b>EDUCATION</b>', styles['CustomHeading'])
        elements.append(edu_heading)
        
        for edu in education:
            elements.append(Spacer(1, 6))
            
            degree_text = f"<b>{escape(edu.get('degree', ''))}</b> in {escape(edu.get('field_of_study', ''))}"
            degree = Paragraph(degree_text, styles['CustomBody'])
            elements.append(degree)
            
            institution = Paragraph(escape(edu.get('institution', '')), styles['CustomBody'])
            elements.append(institution)
            
            dates_parts = []
            if edu.get('start_date'):
                dates_parts.append(escape(edu['start_date']))
            if edu.get('end_date'):
                dates_parts.append(escape(edu['end_date']))
            if dates_parts:
                dates = Paragraph(f"<i>{' - '.join(dates_parts)}</i>", styles['CustomBody'])
                elements.append(dates)
            
            if edu.get('gpa'):
                gpa = Paragraph(f"GPA: {escape(edu['gpa'])}", styles['CustomBody'])
                elements.append(gpa)
        
        elements.append(Spacer(1, 12))
    
    # Add skills
    skills = resume.get('skills', [])
    if skills:
        skills_heading = Paragraph('<b>SKILLS</b>', styles['CustomHeading'])
        elements.append(skills_heading)
        elements.append(Spacer(1, 6))
        
        skills_text = ' • '.join([escape(skill.get('name', '')) for skill in skills])
        skills_para = Paragraph(skills_text, styles['CustomBody'])
        elements.append(skills_para)
        elements.append(Spacer(1, 12))
    
    # Add projects
    projects = resume.get('projects', [])
    if projects:
        projects_heading = Paragraph('<b>PROJECTS</b>', styles['CustomHeading'])
        elements.append(projects_heading)
        
        for project in projects:
            elements.append(Spacer(1, 6))
            
            project_name = f"<b>{escape(project.get('name', ''))}</b>"
            if project.get('url'):
                project_name += f" | {escape(project['url'])}"
            
            name = Paragraph(project_name, styles['CustomBody'])
            elements.append(name)
            
            if project.get('description'):
                desc = Paragraph(escape(project['description']), styles['CustomBody'])
                elements.append(desc)
            
            if project.get('technologies'):
                tech_text = 'Technologies: ' + ', '.join([escape(t) for t in project['technologies']])
                tech = Paragraph(f"<i>{tech_text}</i>", styles['CustomBody'])
                elements.append(tech)
    
    # Build PDF
    doc.build(elements)
    
    # Return the PDF file
    return FileResponse(
        path=str(pdf_path),
        media_type='application/pdf',
        filename=f"{resume.get('title', 'Resume').replace(' ', '_')}.pdf",
        headers={
            "Content-Disposition": f"attachment; filename={resume.get('title', 'Resume').replace(' ', '_')}.pdf"
        }
    )

