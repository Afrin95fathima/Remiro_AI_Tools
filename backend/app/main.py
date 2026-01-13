"""
Remiro AI - Career Development Platform
Main FastAPI Application
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import dashboard, resume_builder, cover_builder, skill_gap, career_path, mock_interview

# Initialize FastAPI app
app = FastAPI(
    title="Remiro AI",
    description="Career Development Platform with AI-powered tools",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(dashboard.router, prefix="/api", tags=["Dashboard"])
app.include_router(resume_builder.router, prefix="/api/resume", tags=["Resume Builder"])
app.include_router(cover_builder.router, prefix="/api/cover-builder", tags=["Cover Builder"])
app.include_router(skill_gap.router, prefix="/api/skill-gap", tags=["Skill Gap Analyzer"])
app.include_router(career_path.router, prefix="/api/career-path", tags=["Career Path Generator"])
app.include_router(mock_interview.router, prefix="/api/mock-interview", tags=["Mock Interview"])


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Welcome to Remiro AI - Career Development Platform",
        "version": "1.0.0",
        "tools": [
            "Resume Builder",
            "Cover Builder",
            "Skill Gap Analyzer",
            "Career Path Generator",
            "Mock Interview"
        ]
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}
