from app.models import Candidate, JobDescription, MatchResult
from typing import List

def match_candidates(jd: JobDescription, candidates: List[Candidate]) -> List[MatchResult]:
    """
    Match candidates against a job description.
    Returns a list of match results sorted by match score (highest first).
    """
    matches = []
    
    for candidate in candidates:
        match = calculate_match(candidate, jd)
        matches.append(match)
    
    # Sort by match score (highest first)
    matches.sort(key=lambda x: x.match_score, reverse=True)
    
    return matches

def calculate_match(candidate: Candidate, jd: JobDescription) -> MatchResult:
    """Calculate match score between a candidate and job description"""
    
    # Normalize skills to lowercase for comparison
    candidate_skills = [skill.lower() for skill in candidate.skills]
    required_skills = [skill.lower() for skill in jd.required_skills]
    
    # Calculate matched and missing skills
    matched_skills = [skill for skill in candidate.skills if skill.lower() in required_skills]
    missing_skills = [skill for skill in jd.required_skills if skill.lower() not in candidate_skills]
    
    # Calculate skill match percentage
    if len(jd.required_skills) > 0:
        skill_match_percentage = (len(matched_skills) / len(jd.required_skills)) * 100
    else:
        skill_match_percentage = 50
    
    # Check experience match
    experience_match = candidate.experience_years >= jd.required_experience_years
    
    # Calculate overall match score (0-100)
    # 60% skills, 40% experience
    experience_percentage = 100 if experience_match else (candidate.experience_years / max(jd.required_experience_years, 1)) * 100
    
    match_score = (skill_match_percentage * 0.6) + (experience_percentage * 0.4)
    match_score = min(100, max(0, match_score))  # Clamp to 0-100
    
    # Create match details
    match_details = f"Candidate has {len(matched_skills)} of {len(jd.required_skills)} required skills. "
    if experience_match:
        match_details += f"Meets experience requirement ({candidate.experience_years} years >= {jd.required_experience_years} required)."
    else:
        match_details += f"Below experience requirement ({candidate.experience_years} years < {jd.required_experience_years} required)."
    
    return MatchResult(
        candidate_id=candidate.id,
        candidate_name=candidate.name,
        match_score=round(match_score, 2),
        matched_skills=matched_skills,
        missing_skills=missing_skills,
        experience_match=experience_match,
        match_details=match_details,
        jd=jd
    )
