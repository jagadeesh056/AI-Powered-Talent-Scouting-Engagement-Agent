from app.models import MatchResult, ScoreResult, MatchScore
from typing import List, Dict
import json
import requests
import os

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama2")

def score_matches(matches: List[MatchResult]) -> List[ScoreResult]:
    """
    Score and rank matched candidates using Ollama AI.
    Uses AI to assess cultural fit, growth potential, and overall suitability.
    """
    scores = []
    
    for idx, match in enumerate(matches, 1):
        score = score_candidate(match, idx)
        scores.append(score)
    
    # Sort by overall score (highest first)
    scores.sort(key=lambda x: x.overall_score, reverse=True)
    
    # Update ranked positions
    for idx, score in enumerate(scores, 1):
        score.ranked_position = idx
    
    return scores

def score_candidate(match: MatchResult, position: int) -> ScoreResult:
    """Score a single candidate match using AI analysis"""
    
    # Start with the match score (0-100)
    match_score = match.match_score
    
    # Try to get AI assessment from Ollama
    culture_fit, growth_potential, ai_recommendation = get_ai_assessment(match)
    
    # Calculate overall score
    # 50% match, 25% culture fit, 25% growth potential
    overall_score = (match_score * 0.5) + (culture_fit * 0.25) + (growth_potential * 0.25)
    overall_score = min(100, max(0, overall_score))
    
    # Determine fit level
    if overall_score >= 85:
        fit_level = MatchScore.EXCELLENT
    elif overall_score >= 70:
        fit_level = MatchScore.GOOD
    elif overall_score >= 50:
        fit_level = MatchScore.FAIR
    else:
        fit_level = MatchScore.POOR
    
    # Create recommendation
    recommendation = ai_recommendation or generate_recommendation(match, overall_score)
    
    return ScoreResult(
        candidate_id=match.candidate_id,
        candidate_name=match.candidate_name,
        overall_score=round(overall_score, 2),
        match_score=round(match_score, 2),
        culture_fit=round(culture_fit, 2),
        growth_potential=round(growth_potential, 2),
        fit_level=fit_level,
        recommendation=recommendation,
        ranked_position=position
    )

def get_ai_assessment(match: MatchResult) -> tuple:
    """
    Get AI assessment from Ollama for culture fit and growth potential.
    Returns: (culture_fit_score, growth_potential_score, recommendation)
    """
    try:
        # Build prompt for Ollama
        prompt = build_assessment_prompt(match)
        
        # Call Ollama
        response = requests.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "stream": False,
                "temperature": 0.7,
            },
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            text = result.get("response", "")
            
            # Parse the AI response to extract scores
            culture_fit, growth_potential, recommendation = parse_ai_response(text)
            return culture_fit, growth_potential, recommendation
    except Exception as e:
        print(f"Error calling Ollama: {e}")
    
    # Fallback to heuristic scoring if Ollama is unavailable
    culture_fit = estimate_culture_fit(match)
    growth_potential = estimate_growth_potential(match)
    
    return culture_fit, growth_potential, None

def build_assessment_prompt(match: MatchResult) -> str:
    """Build a prompt for Ollama to assess candidate"""
    
    prompt = f"""Evaluate this job candidate match for the role of {match.jd.title} at {match.jd.company}.

Candidate Profile:
- Name: {match.candidate_name}
- Current Title: {match.candidate_name}
- Experience: {match.jd.required_experience_years} years
- Skills: {', '.join(match.jd.required_skills)}
- Matched Skills: {', '.join(match.matched_skills) if match.matched_skills else 'None'}
- Missing Skills: {', '.join(match.missing_skills) if match.missing_skills else 'None'}
- Match Score: {match.match_score}%

Based on this profile, provide scores (0-100) and brief assessment for:
1. Cultural Fit (how well aligned with company culture)
2. Growth Potential (ability to learn and grow in role)
3. Overall recommendation (1-2 sentences)

Format your response as JSON: {{"culture_fit": X, "growth_potential": Y, "recommendation": "..."}}"""
    
    return prompt

def parse_ai_response(text: str) -> tuple:
    """Parse AI response to extract scores"""
    try:
        # Try to extract JSON from the response
        import re
        json_match = re.search(r'\{.*\}', text, re.DOTALL)
        if json_match:
            data = json.loads(json_match.group())
            culture_fit = data.get("culture_fit", 70)
            growth_potential = data.get("growth_potential", 70)
            recommendation = data.get("recommendation", "")
            return culture_fit, growth_potential, recommendation
    except Exception as e:
        print(f"Error parsing AI response: {e}")
    
    return 70, 70, None

def estimate_culture_fit(match: MatchResult) -> float:
    """Estimate culture fit based on experience and skills match"""
    # Higher match score suggests better fit
    base_score = match.match_score * 0.8
    # Candidates with more experience generally have better cultural integration
    experience_bonus = min(20, match.match_score * 0.1)
    return min(100, base_score + experience_bonus)

def estimate_growth_potential(match: MatchResult) -> float:
    """Estimate growth potential based on missing skills and experience"""
    # Candidates with some matched skills but missing skills have growth potential
    # But don't want too many missing skills
    missing_ratio = 0 if not match.jd.required_skills else len(match.missing_skills) / len(match.jd.required_skills)
    
    if missing_ratio > 0.7:  # Too many missing skills
        growth_score = 40
    elif missing_ratio > 0.4:  # Some room to grow
        growth_score = 75
    else:  # Strong foundation
        growth_score = 65
    
    return min(100, max(30, growth_score))

def generate_recommendation(match: MatchResult, overall_score: float) -> str:
    """Generate a text recommendation based on match details"""
    
    if overall_score >= 85:
        return "Highly recommended. Strong match for the role with all key qualifications."
    elif overall_score >= 70:
        return "Recommended. Good fit for the role with room for growth in specific areas."
    elif overall_score >= 50:
        return "Consider. Candidate has some relevant experience but may need additional training."
    else:
        return "Not recommended at this time. Consider for future opportunities after gaining more experience."
