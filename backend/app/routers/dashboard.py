"""
Dashboard Router - Main dashboard API endpoints
"""

from fastapi import APIRouter
from typing import List
from pydantic import BaseModel


router = APIRouter()


class Tool(BaseModel):
    """Tool model for dashboard"""
    id: str
    name: str
    description: str
    icon: str
    route: str
    color: str
    is_active: bool = True


# Define all tools
TOOLS: List[Tool] = [
    Tool(
        id="resume-builder",
        name="Resume Builder",
        description="Create professional resumes with AI-powered suggestions and multiple templates",
        icon="FileText",
        route="/tools/resume-builder",
        color="#4F46E5",
        is_active=True
    ),
    Tool(
        id="cover-builder",
        name="Cover Letter Builder",
        description="Generate compelling cover letters tailored to your target job",
        icon="Mail",
        route="/tools/cover-builder",
        color="#059669",
        is_active=True
    ),
    Tool(
        id="skill-gap",
        name="Skill Gap Analyzer",
        description="Identify skill gaps and get personalized learning recommendations",
        icon="Target",
        route="/tools/skill-gap",
        color="#DC2626",
        is_active=True
    ),
    Tool(
        id="career-path",
        name="Career Path Generator",
        description="Discover optimal career paths based on your skills and interests",
        icon="TrendingUp",
        route="/tools/career-path",
        color="#7C3AED",
        is_active=True
    ),
    Tool(
        id="mock-interview",
        name="Mock Interview",
        description="Practice interviews with AI-powered feedback and coaching",
        icon="Users",
        route="/tools/mock-interview",
        color="#EA580C",
        is_active=True
    )
]


@router.get("/tools")
async def get_all_tools() -> List[Tool]:
    """Get all available tools for the dashboard"""
    return TOOLS


@router.get("/tools/{tool_id}")
async def get_tool(tool_id: str) -> Tool:
    """Get a specific tool by ID"""
    for tool in TOOLS:
        if tool.id == tool_id:
            return tool
    return None


@router.get("/dashboard/stats")
async def get_dashboard_stats():
    """Get dashboard statistics"""
    return {
        "total_tools": len(TOOLS),
        "active_tools": len([t for t in TOOLS if t.is_active]),
        "user_progress": {
            "resumes_created": 0,
            "covers_created": 0,
            "skills_analyzed": 0,
            "interviews_completed": 0
        }
    }
