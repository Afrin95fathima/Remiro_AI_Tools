"""
Cover Letter Builder Router - Cover letter creation and management API endpoints
"""

from fastapi import APIRouter, HTTPException
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
import uuid


router = APIRouter()


# ============= Models =============

class CoverLetterCreate(BaseModel):
    """Cover letter creation request"""
    title: str
    job_title: str
    company_name: str
    template: str = "professional"


class CoverLetter(BaseModel):
    """Complete cover letter model"""
    id: Optional[str] = None
    title: str
    job_title: str
    company_name: str
    template: str = "professional"
    content: Optional[str] = None
    hiring_manager: Optional[str] = None
    your_name: str = ""
    your_email: str = ""
    your_phone: str = ""
    opening_paragraph: Optional[str] = None
    body_paragraphs: List[str] = []
    closing_paragraph: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


# ============= In-memory storage =============
covers_db: dict = {}


# ============= Routes =============

@router.get("/templates")
async def get_cover_templates():
    """Get available cover letter templates"""
    return [
        {
            "id": "professional",
            "name": "Professional",
            "description": "Traditional business format",
            "preview": "/templates/cover-professional.png"
        },
        {
            "id": "modern",
            "name": "Modern",
            "description": "Contemporary and clean design",
            "preview": "/templates/cover-modern.png"
        },
        {
            "id": "creative",
            "name": "Creative",
            "description": "Unique and eye-catching",
            "preview": "/templates/cover-creative.png"
        }
    ]


@router.post("/create")
async def create_cover_letter(cover_data: CoverLetterCreate):
    """Create a new cover letter"""
    cover_id = str(uuid.uuid4())
    now = datetime.now()
    
    new_cover = {
        "id": cover_id,
        "title": cover_data.title,
        "job_title": cover_data.job_title,
        "company_name": cover_data.company_name,
        "template": cover_data.template,
        "content": None,
        "hiring_manager": None,
        "your_name": "",
        "your_email": "",
        "your_phone": "",
        "opening_paragraph": None,
        "body_paragraphs": [],
        "closing_paragraph": None,
        "created_at": now.isoformat(),
        "updated_at": now.isoformat()
    }
    
    covers_db[cover_id] = new_cover
    return new_cover


@router.get("/list")
async def list_cover_letters():
    """List all cover letters"""
    return list(covers_db.values())


@router.get("/{cover_id}")
async def get_cover_letter(cover_id: str):
    """Get a specific cover letter"""
    if cover_id not in covers_db:
        raise HTTPException(status_code=404, detail="Cover letter not found")
    return covers_db[cover_id]


@router.put("/{cover_id}")
async def update_cover_letter(cover_id: str, cover: CoverLetter):
    """Update a cover letter"""
    if cover_id not in covers_db:
        raise HTTPException(status_code=404, detail="Cover letter not found")
    
    cover.id = cover_id
    cover.updated_at = datetime.now()
    covers_db[cover_id] = cover.dict()
    return covers_db[cover_id]


@router.delete("/{cover_id}")
async def delete_cover_letter(cover_id: str):
    """Delete a cover letter"""
    if cover_id not in covers_db:
        raise HTTPException(status_code=404, detail="Cover letter not found")
    
    del covers_db[cover_id]
    return {"message": "Cover letter deleted successfully"}


@router.post("/{cover_id}/ai-generate")
async def ai_generate_cover(cover_id: str, resume_id: Optional[str] = None, job_description: Optional[str] = None):
    """AI-powered cover letter generation (placeholder for agent integration)"""
    if cover_id not in covers_db:
        raise HTTPException(status_code=404, detail="Cover letter not found")
    
    # This will be connected to AI agents later
    return {
        "message": "AI-generated cover letter content",
        "generated_content": {
            "opening_paragraph": "I am writing to express my strong interest in the [Position] role at [Company]...",
            "body_paragraphs": [
                "With my background in...",
                "In my previous role..."
            ],
            "closing_paragraph": "I am excited about the opportunity to contribute to..."
        }
    }


@router.post("/{cover_id}/export")
async def export_cover_letter(cover_id: str, format: str = "pdf"):
    """Export cover letter to different formats"""
    if cover_id not in covers_db:
        raise HTTPException(status_code=404, detail="Cover letter not found")
    
    return {
        "message": f"Cover letter exported as {format}",
        "download_url": f"/downloads/cover_{cover_id}.{format}"
    }
