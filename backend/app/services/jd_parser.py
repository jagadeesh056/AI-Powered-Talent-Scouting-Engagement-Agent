from app.models import JobDescription
from typing import List
import re

def parse_job_description(text: str) -> JobDescription:
    """
    Parse a job description text and extract key fields.
    Uses pattern matching to identify common JD sections.
    """
    
    # Extract title (usually in the first line or after "Position:" / "Title:")
    title_match = re.search(r'(?:position|title|role):\s*(.+?)(?:\n|$)', text, re.IGNORECASE)
    title = title_match.group(1).strip() if title_match else "Software Developer"
    
    # Extract company
    company_match = re.search(r'(?:company|employer|organization):\s*(.+?)(?:\n|$)', text, re.IGNORECASE)
    company = company_match.group(1).strip() if company_match else "Unknown Company"
    
    # Extract location
    location_match = re.search(r'(?:location|based in|office):\s*(.+?)(?:\n|$)', text, re.IGNORECASE)
    location = location_match.group(1).strip() if location_match else "Remote"
    
    # Extract job type
    job_type_match = re.search(r'(?:type|employment):\s*(full-?time|part-?time|contract|freelance)', text, re.IGNORECASE)
    job_type = job_type_match.group(1).strip() if job_type_match else "Full-time"
    
    # Extract required experience years
    exp_match = re.search(r'(\d+)\+?\s*years?\s+(?:of\s+)?(?:experience|exp)', text, re.IGNORECASE)
    required_experience_years = int(exp_match.group(1)) if exp_match else 3
    
    # Extract skills from "Required Skills" or "Technical Skills" section
    required_skills = extract_skills(text)
    
    # Extract salary if available
    salary_match = re.search(r'(\$[\d,]+\s*-\s*\$[\d,]+)', text)
    salary_range = salary_match.group(1).strip() if salary_match else None
    
    return JobDescription(
        title=title,
        company=company,
        description=text,
        required_skills=required_skills,
        required_experience_years=required_experience_years,
        location=location,
        salary_range=salary_range,
        job_type=job_type
    )

def extract_skills(text: str) -> List[str]:
    """Extract technical skills from job description"""
    
    # Common skills and technologies
    common_skills = [
        "Python", "JavaScript", "TypeScript", "Java", "C++", "C#", "Go", "Rust",
        "React", "Vue", "Angular", "Svelte", "Next.js", "Django", "FastAPI", "Flask",
        "PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "Elasticsearch",
        "AWS", "Azure", "GCP", "Docker", "Kubernetes", "CI/CD",
        "Git", "Linux", "Unix", "Windows", "macOS",
        "REST", "GraphQL", "API", "Microservices", "Serverless",
        "Machine Learning", "AI", "NLP", "Computer Vision", "Deep Learning",
        "Data Science", "Analytics", "SQL", "Pandas", "NumPy", "Scikit-learn",
        "HTML", "CSS", "SASS", "Tailwind", "Bootstrap",
        "Node.js", "Express", "Spring Boot", "Hibernate",
        "Testing", "Jest", "Pytest", "Unit Testing", "Integration Testing",
        "Agile", "Scrum", "Jira", "Confluence",
        "Communication", "Leadership", "Team Management"
    ]
    
    found_skills = []
    for skill in common_skills:
        if re.search(r'\b' + re.escape(skill) + r'\b', text, re.IGNORECASE):
            found_skills.append(skill)
    
    return found_skills if found_skills else ["Python", "JavaScript", "SQL"]
