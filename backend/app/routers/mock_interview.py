"""
Mock Interview Router - AI-powered interview practice API endpoints
"""

from fastapi import APIRouter, HTTPException
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from datetime import datetime
import json
import re
import uuid
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings


router = APIRouter()


# ============= AI Interview Prompts =============

QUESTION_GENERATION_PROMPT = """You are an expert technical interviewer for a {company} {role} position.

Generate {num_questions} interview questions based on:
- Interview Type: {interview_type}
- Difficulty Level: {difficulty}
- Duration: {duration} minutes
- Focus Areas: {focus_areas}

Requirements:
1. Questions should be realistic and commonly asked
2. Match the difficulty level appropriately
3. Include a mix of question types
4. Each question should be clear and specific

Return ONLY valid JSON in this exact format:
{{
  "questions": [
    {{
      "question": "Explain the difference between process and thread in operating systems",
      "type": "technical",
      "difficulty": "medium",
      "expected_duration_minutes": 5,
      "key_points": ["Definition of process", "Definition of thread", "Key differences", "Use cases"],
      "hints": ["Think about memory allocation", "Consider context switching"]
    }}
  ]
}}"""

ANSWER_EVALUATION_PROMPT = """You are an expert interviewer evaluating a candidate's response.

QUESTION: {question}
QUESTION TYPE: {question_type}
DIFFICULTY: {difficulty}
KEY POINTS TO COVER: {key_points}

CANDIDATE'S ANSWER: {answer}

Evaluate the answer comprehensively and provide:
1. Score (0-100)
2. What the candidate did well
3. What needs improvement
4. A model answer for comparison
5. Specific actionable feedback

Return ONLY valid JSON in this exact format:
{{
  "score": 85,
  "strengths": [
    "Clearly explained core concepts",
    "Provided relevant examples",
    "Good communication structure"
  ],
  "improvements": [
    "Could mention more edge cases",
    "Add real-world applications"
  ],
  "model_answer": "A comprehensive answer covering...",
  "detailed_feedback": "Your answer demonstrated strong understanding of...",
  "key_points_covered": ["point1", "point2"],
  "key_points_missed": ["point3"]
}}"""

OVERALL_FEEDBACK_PROMPT = """You are a senior interviewer providing final feedback after a complete interview.

INTERVIEW DETAILS:
- Role: {role}
- Interview Type: {interview_type}
- Difficulty: {difficulty}
- Questions Asked: {num_questions}
- Overall Score: {overall_score}/100

QUESTION-BY-QUESTION PERFORMANCE:
{performance_summary}

Provide comprehensive final feedback including:
1. Overall assessment
2. Top 3 strengths across all answers
3. Top 3 areas for improvement
4. Specific recommendations for preparation
5. Likelihood of passing (Low/Medium/High)
6. Next steps

Return ONLY valid JSON in this exact format:
{{
  "overall_assessment": "The candidate showed...",
  "top_strengths": ["Strength 1", "Strength 2", "Strength 3"],
  "top_improvements": ["Area 1", "Area 2", "Area 3"],
  "recommendations": ["Study X topic", "Practice Y skill", "Review Z concept"],
  "passing_likelihood": "High",
  "technical_rating": 8.5,
  "communication_rating": 7.5,
  "problem_solving_rating": 9.0,
  "readiness_level": "Interview Ready",
  "next_steps": ["Apply to companies", "Do mock interviews with peers"]
}}"""


# ============= Models =============

class InterviewSetup(BaseModel):
    """Setup configuration for starting a mock interview"""
    role: str
    interview_type: str  # technical, behavioral, system_design, coding, mixed
    difficulty: str  # entry, mid, senior, expert
    company: str = "General"
    duration_minutes: int = 30
    focus_areas: List[str] = []


class QuestionResponse(BaseModel):
    """User's answer to a specific question"""
    question_index: int
    answer: str
    time_spent_seconds: int


class InterviewSubmission(BaseModel):
    """Complete interview submission for evaluation"""
    session_id: str
    responses: List[QuestionResponse]


# ============= Routes =============

@router.post("/start")
async def start_interview(setup: InterviewSetup):
    """Start a new mock interview session and generate questions"""
    try:
        # Initialize Gemini AI
        if not settings.GEMINI_API_KEY:
            raise HTTPException(status_code=500, detail="Gemini API key not configured")
        
        llm = ChatGoogleGenerativeAI(
            model=settings.GEMINI_MODEL,
            google_api_key=settings.GEMINI_API_KEY,
            temperature=0.8,  # More creative for diverse questions
            max_output_tokens=2000
        )
        
        # Determine number of questions based on duration
        num_questions = max(3, setup.duration_minutes // 10)
        
        # Generate questions using AI
        prompt = QUESTION_GENERATION_PROMPT.format(
            company=setup.company,
            role=setup.role,
            interview_type=setup.interview_type,
            difficulty=setup.difficulty,
            duration=setup.duration_minutes,
            focus_areas=", ".join(setup.focus_areas) if setup.focus_areas else "general topics",
            num_questions=num_questions
        )
        
        response = llm.invoke(prompt)
        response_text = response.content
        
        # Parse JSON response
        response_text = re.sub(r'^```json\s*', '', response_text, flags=re.MULTILINE)
        response_text = re.sub(r'\s*```$', '', response_text, flags=re.MULTILINE)
        response_text = response_text.strip()
        
        questions_data = json.loads(response_text)
        
        # Create session
        session_id = str(uuid.uuid4())
        session = {
            "session_id": session_id,
            "setup": setup.dict(),
            "questions": questions_data["questions"],
            "started_at": datetime.now().isoformat(),
            "status": "in_progress"
        }
        
        return {
            "success": True,
            "session_id": session_id,
            "questions": questions_data["questions"],
            "total_questions": len(questions_data["questions"]),
            "estimated_duration": setup.duration_minutes
        }
        
    except json.JSONDecodeError as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to parse AI response: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Interview generation failed: {str(e)}"
        )


@router.post("/evaluate")
async def evaluate_interview(submission: InterviewSubmission):
    """Evaluate all answers and provide comprehensive feedback"""
    try:
        if not settings.GEMINI_API_KEY:
            raise HTTPException(status_code=500, detail="Gemini API key not configured")
        
        llm = ChatGoogleGenerativeAI(
            model=settings.GEMINI_MODEL,
            google_api_key=settings.GEMINI_API_KEY,
            temperature=0.3,  # More consistent for evaluation
            max_output_tokens=3000
        )
        
        # Store all evaluations
        evaluations = []
        total_score = 0
        
        # Evaluate each answer
        for response in submission.responses:
            # Note: In production, you'd retrieve question details from session storage
            # For now, we'll create a simplified evaluation
            
            eval_prompt = ANSWER_EVALUATION_PROMPT.format(
                question=f"Question {response.question_index + 1}",
                question_type="technical",
                difficulty="medium",
                key_points="Core concepts, examples, clarity",
                answer=response.answer[:3000]  # Limit answer length
            )
            
            eval_response = llm.invoke(eval_prompt)
            eval_text = eval_response.content
            
            # Parse evaluation
            eval_text = re.sub(r'^```json\s*', '', eval_text, flags=re.MULTILINE)
            eval_text = re.sub(r'\s*```$', '', eval_text, flags=re.MULTILINE)
            eval_text = eval_text.strip()
            
            evaluation = json.loads(eval_text)
            evaluation["question_index"] = response.question_index
            evaluation["time_spent"] = response.time_spent_seconds
            
            evaluations.append(evaluation)
            total_score += evaluation["score"]
        
        # Calculate overall score
        overall_score = total_score / len(submission.responses) if submission.responses else 0
        
        # Generate overall feedback
        performance_summary = "\n".join([
            f"Q{e['question_index']+1}: Score {e['score']}/100 - {', '.join(e['strengths'][:2])}"
            for e in evaluations
        ])
        
        final_prompt = OVERALL_FEEDBACK_PROMPT.format(
            role="Software Engineer",
            interview_type="Technical",
            difficulty="Medium",
            num_questions=len(submission.responses),
            overall_score=round(overall_score, 1),
            performance_summary=performance_summary
        )
        
        final_response = llm.invoke(final_prompt)
        final_text = final_response.content
        
        # Parse final feedback
        final_text = re.sub(r'^```json\s*', '', final_text, flags=re.MULTILINE)
        final_text = re.sub(r'\s*```$', '', final_text, flags=re.MULTILINE)
        final_text = final_text.strip()
        
        final_feedback = json.loads(final_text)
        
        return {
            "success": True,
            "session_id": submission.session_id,
            "overall_score": round(overall_score, 1),
            "individual_evaluations": evaluations,
            "final_feedback": final_feedback,
            "completed_at": datetime.now().isoformat()
        }
        
    except json.JSONDecodeError as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to parse evaluation: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Evaluation failed: {str(e)}"
        )


@router.get("/roles")
async def get_available_roles():
    """Get list of available job roles"""
    return {
        "roles": [
            "Software Engineer",
            "Frontend Developer",
            "Backend Developer",
            "Full-Stack Developer",
            "Data Scientist",
            "Machine Learning Engineer",
            "DevOps Engineer",
            "Product Manager",
            "UX/UI Designer",
            "QA Engineer",
            "System Architect",
            "Database Administrator",
            "Security Engineer"
        ]
    }


@router.get("/interview-types")
async def get_interview_types():
    """Get list of interview types"""
    return {
        "interview_types": [
            {"value": "technical", "label": "Technical Interview", "description": "Technical knowledge and problem-solving"},
            {"value": "behavioral", "label": "Behavioral Interview", "description": "Past experiences and soft skills"},
            {"value": "system_design", "label": "System Design", "description": "Architecture and scalability"},
            {"value": "coding", "label": "Coding Interview", "description": "Data structures and algorithms"},
            {"value": "mixed", "label": "Mixed Interview", "description": "Combination of multiple types"}
        ]
    }
