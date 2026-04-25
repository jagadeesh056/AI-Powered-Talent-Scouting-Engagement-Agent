from pydantic import BaseModel
from typing import List, Optional, Dict
from enum import Enum

class MatchScore(str, Enum):
    POOR = "poor"
    FAIR = "fair"
    GOOD = "good"
    EXCELLENT = "excellent"

class Candidate(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    location: str
    current_title: str
    experience_years: int
    skills: List[str]
    summary: str
    education: List[str]
    previous_roles: List[Dict[str, str]]
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "cand_001",
                "name": "John Doe",
                "email": "john@example.com",
                "phone": "+1-555-0100",
                "location": "San Francisco, CA",
                "current_title": "Senior Software Engineer",
                "experience_years": 8,
                "skills": ["Python", "JavaScript", "React", "AWS"],
                "summary": "Experienced full-stack developer",
                "education": ["BS Computer Science"],
                "previous_roles": []
            }
        }

class JobDescription(BaseModel):
    title: str
    company: str
    description: str
    required_skills: List[str]
    required_experience_years: int
    location: Optional[str] = None
    salary_range: Optional[str] = None
    job_type: Optional[str] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "title": "Senior Python Developer",
                "company": "TechCorp",
                "description": "Looking for an experienced Python developer...",
                "required_skills": ["Python", "Django", "PostgreSQL"],
                "required_experience_years": 5,
                "location": "Remote",
                "salary_range": "$120k-$160k",
                "job_type": "Full-time"
            }
        }

class MatchResult(BaseModel):
    candidate_id: str
    candidate_name: str
    match_score: float  # 0-100
    matched_skills: List[str]
    missing_skills: List[str]
    experience_match: bool
    match_details: str
    jd: JobDescription

class ScoreResult(BaseModel):
    candidate_id: str
    candidate_name: str
    overall_score: float  # 0-100
    match_score: float
    culture_fit: float
    growth_potential: float
    fit_level: MatchScore
    recommendation: str
    ranked_position: int
