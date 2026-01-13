"""
Skill Gap Analyzer Router - Skill analysis and gap identification API endpoints
"""

from fastapi import APIRouter, HTTPException, File, UploadFile, Form
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from datetime import datetime
import uuid
import io
import PyPDF2
import json
from app.config import settings
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, SystemMessage

router = APIRouter()


# ============= Constants =============

SKILL_GAP_PROMPT_TEMPLATE = """
Analyze skill gaps between the candidate's resume and the job requirements. 

Extract skills from both documents, compare proficiency levels (rate 0-10), calculate gaps, assess role readiness (0-100%), and provide specific learning recommendations.

Return ONLY valid JSON:
{{
  "role": "<role_name>",
  "overall_readiness_score": <number>,
  "skill_coverage_percentage": <number>,
  "summary": {{
    "strengths": [ ... ],
    "critical_gaps": [ ... ],
    "quick_wins": [ ... ]
  }},
  "skill_gap_analysis": [
    {{
      "skill": "<canonical_skill_name>",
      "required_level": <number or label>,
      "current_level": <number or label>,
      "gap": <number>,
      "gap_severity": "<No | Minor | Moderate | Critical>",
      "importance": "<Critical | Important | Optional>",
      "confidence": "<High | Medium | Low>",
      "evidence_sources": [ ... ]
    }}
  ],
  "recommendations": [
    {{
      "skill": "<skill_name>",
      "priority": "<High | Medium | Low>",
      "recommended_actions": [
        {{
          "type": "<Course | Project | Practice | Mentorship>",
          "description": "<clear action>",
          "estimated_effort": "<hours/weeks>"
        }}
      ]
    }}
  ],
  "explainability_notes": {{
    "assumptions": [ ... ],
    "data_gaps": [ ... ],
    "agent_contributions": {{
      "role_requirements_agent": "...",
      "skill_profile_agent": "...",
      "text_analysis_agent": "...",
      "assessment_agent": "N/A"
    }}
  }}
}}

RESUME:
{resume_text}

JOB DESCRIPTION:
{job_description_text}
"""


# ============= Helpers =============

def extract_text_from_pdf(file_content: bytes) -> str:
    """Extract text from PDF content"""
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_content))
        text = ""
        for page in reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        print(f"Error extracting PDF text: {e}")
        return ""


# ============= Models =============

class UserSkill(BaseModel):
    """User's current skill"""
    name: str
    level: str  # beginner, intermediate, advanced, expert
    years_experience: Optional[float] = None


class TargetRole(BaseModel):
    """Target role for skill gap analysis"""
    title: str
    industry: Optional[str] = None
    company_type: Optional[str] = None  # startup, enterprise, etc.


class SkillGapAnalysisRequest(BaseModel):
    """Request for skill gap analysis"""
    current_skills: List[UserSkill]
    target_role: TargetRole
    resume_id: Optional[str] = None


class LearningResource(BaseModel):
    """Learning resource recommendation"""
    name: str
    type: str  # course, book, tutorial, certification
    url: Optional[str] = None
    provider: Optional[str] = None
    duration: Optional[str] = None
    cost: Optional[str] = None


class SkillGap(BaseModel):
    """Identified skill gap"""
    skill_name: str
    required_level: str
    current_level: Optional[str] = None
    gap_severity: str  # low, medium, high, critical
    learning_resources: List[LearningResource] = []
    estimated_time_to_close: Optional[str] = None


class SkillGapAnalysis(BaseModel):
    """Complete skill gap analysis result"""
    id: Optional[str] = None
    target_role: TargetRole
    skill_gaps: List[SkillGap] = []
    matching_skills: List[str] = []
    match_percentage: float = 0.0
    recommendations: List[str] = []
    learning_path: List[str] = []
    created_at: Optional[datetime] = None


# ============= In-memory storage =============
analyses_db: dict = {}


# ============= Routes =============

@router.post("/analyze")
async def analyze_skill_gap(
    resume: UploadFile = File(...),
    job_description: Optional[str] = Form(None),
    job_file: Optional[UploadFile] = File(None)
):
    """Analyze skill gaps based on uploaded resume and job description"""
    
    # 1. Extract text from resume
    resume_content = await resume.read()
    resume_text = ""
    if resume.filename.endswith('.pdf'):
        resume_text = extract_text_from_pdf(resume_content)
    else:
        resume_text = resume_content.decode('utf-8', errors='ignore')
    
    # 2. Extract text from job description
    jd_text = job_description or ""
    if job_file:
        job_content = await job_file.read()
        if job_file.filename.endswith('.pdf'):
            jd_text += "\n" + extract_text_from_pdf(job_content)
        else:
            jd_text += "\n" + job_content.decode('utf-8', errors='ignore')
            
    if not resume_text or not jd_text:
        raise HTTPException(status_code=400, detail="Both resume and job description (text or file) are required")

    # 3. AI Analysis
    api_key = settings.GEMINI_API_KEY or settings.OPENAI_API_KEY
    if not api_key:
        # Return fallback if no API key is provided
        return {
            "error": "AI API key not configured",
            "message": "Please add GEMINI_API_KEY to your .env file to enable AI analysis.",
            "role": "Software Engineer",
            "overall_readiness_score": 65,
            "skill_coverage_percentage": 70,
            "summary": {
                "strengths": ["Python", "FastAPI", "React"],
                "critical_gaps": ["Kubernetes", "AWS Solutions Architecture"],
                "quick_wins": ["Docker", "SQL Optimization"]
            },
            "skill_gap_analysis": [
                {
                    "skill": "Cloud Computing (AWS)",
                    "required_level": 8,
                    "current_level": 3,
                    "gap": 5,
                    "gap_severity": "Critical",
                    "importance": "Critical",
                    "confidence": "High",
                    "evidence_sources": ["Resume analysis"]
                }
            ],
            "recommendations": [
                {
                    "skill": "AWS",
                    "priority": "High",
                    "recommended_actions": [
                        {
                            "type": "Course",
                            "description": "AWS Certified Solutions Architect Associate",
                            "estimated_effort": "40 hours"
                        }
                    ]
                }
            ]
        }

    try:
        # Use Gemini if key is provided, else fallback to OpenAI (if logic was there)
        # But we are specifically switching to Gemini as requested
        model_name = settings.GEMINI_MODEL or "gemini-2.5-flash"
        
        llm = ChatGoogleGenerativeAI(
            google_api_key=settings.GEMINI_API_KEY,
            model=model_name,
            temperature=0.2,
            convert_system_message_to_human=True # Required for some Gemini versions in LangChain
        )
        
        prompt = SKILL_GAP_PROMPT_TEMPLATE.format(
            resume_text=resume_text[:5000], # Reduced to 5K for faster processing
            job_description_text=jd_text[:5000]
        )
        
        # Gemini often prefers system instructions as part of the prompt or special config
        response = llm.invoke([
            SystemMessage(content="You are a professional Skill Gap Analysis Engine."),
            HumanMessage(content=prompt)
        ])
        
        # Parse result
        try:
            content = response.content.strip()
            # Remove markdown code blocks if present
            if content.startswith("```json"):
                content = content[7:]
                if content.endswith("```"):
                    content = content[:-3]
            elif content.startswith("```"):
                content = content[3:]
                if content.endswith("```"):
                    content = content[:-3]
            
            content = content.strip()
            result = json.loads(content)
            
            # Store in "database"
            analysis_id = str(uuid.uuid4())
            result["id"] = analysis_id
            result["created_at"] = datetime.now().isoformat()
            analyses_db[analysis_id] = result
            
            return result
        except Exception as e:
            print(f"Error parsing Gemini response: {e}")
            print(f"Raw response: {response.content}")
            raise HTTPException(status_code=500, detail="AI returned invalid JSON")
            
    except Exception as e:
        print(f"Gemini Analysis Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history")
async def get_analysis_history():
    """Get all past skill gap analyses"""
    return list(analyses_db.values())


@router.get("/{analysis_id}")
async def get_analysis(analysis_id: str):
    """Get a specific skill gap analysis"""
    if analysis_id not in analyses_db:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analyses_db[analysis_id]


@router.get("/roles/trending")
async def get_trending_roles():
    """Get trending roles for skill gap analysis"""
    return [
        {"title": "Senior Software Engineer", "demand": "high", "avg_salary": "$150,000"},
        {"title": "Data Scientist", "demand": "high", "avg_salary": "$140,000"},
        {"title": "DevOps Engineer", "demand": "very high", "avg_salary": "$135,000"},
        {"title": "Product Manager", "demand": "high", "avg_salary": "$145,000"},
        {"title": "Machine Learning Engineer", "demand": "very high", "avg_salary": "$160,000"},
        {"title": "Cloud Architect", "demand": "very high", "avg_salary": "$170,000"},
        {"title": "Full Stack Developer", "demand": "high", "avg_salary": "$130,000"},
        {"title": "Cybersecurity Analyst", "demand": "very high", "avg_salary": "$125,000"}
    ]


@router.get("/skills/in-demand")
async def get_in_demand_skills():
    """Get list of in-demand skills"""
    return [
        {"skill": "Python", "category": "Programming", "demand_score": 95},
        {"skill": "AWS", "category": "Cloud", "demand_score": 92},
        {"skill": "Kubernetes", "category": "DevOps", "demand_score": 88},
        {"skill": "React", "category": "Frontend", "demand_score": 90},
        {"skill": "Machine Learning", "category": "AI/ML", "demand_score": 94},
        {"skill": "SQL", "category": "Database", "demand_score": 89},
        {"skill": "Docker", "category": "DevOps", "demand_score": 87},
        {"skill": "TypeScript", "category": "Programming", "demand_score": 86},
        {"skill": "GraphQL", "category": "API", "demand_score": 82},
        {"skill": "Terraform", "category": "Infrastructure", "demand_score": 85}
    ]


@router.post("/{analysis_id}/ai-recommendations")
async def get_ai_recommendations(analysis_id: str):
    """Get AI-powered personalized recommendations (placeholder for agent integration)"""
    if analysis_id not in analyses_db:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    # This will be connected to AI agents later
    return {
        "personalized_learning_path": [
            "Week 1-4: Complete AWS fundamentals",
            "Week 5-8: Deep dive into system design",
            "Week 9-12: Build capstone project",
            "Week 13-16: Interview preparation"
        ],
        "daily_goals": [
            "Study for 2 hours daily",
            "Complete 1 coding challenge",
            "Read 1 technical article"
        ],
        "resources": [
            {"name": "AWS Training", "url": "https://aws.training"},
            {"name": "System Design Primer", "url": "https://github.com/donnemartin/system-design-primer"}
        ]
    }
