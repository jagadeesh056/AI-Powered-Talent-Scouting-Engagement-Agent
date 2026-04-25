import re
import uuid
from typing import List
from app.models import Candidate


def parse_candidate_resume(text: str) -> Candidate:
    """
    Parse uploaded resume text and convert it into Candidate format.
    Works for TXT, PDF, and DOCX after text extraction.
    """

    name = extract_name(text)
    email = extract_email(text)
    phone = extract_phone(text)
    location = extract_location(text)
    skills = extract_skills(text)
    experience_years = extract_experience(text)
    current_title = extract_current_title(text)
    education = extract_education(text)
    summary = extract_summary(text)

    return Candidate(
        id=f"cand_{uuid.uuid4().hex[:8]}",
        name=name,
        email=email,
        phone=phone,
        location=location,
        current_title=current_title,
        experience_years=experience_years,
        skills=skills,
        summary=summary,
        education=education,
        previous_roles=[],
    )


def extract_name(text: str) -> str:
    lines = [line.strip() for line in text.splitlines() if line.strip()]

    for line in lines[:5]:
        if (
            len(line.split()) <= 4
            and not "@" in line
            and not re.search(r"\d", line)
            and len(line) > 2
        ):
            return line

    return "Unknown Candidate"


def extract_email(text: str) -> str:
    match = re.search(r"[\w\.-]+@[\w\.-]+\.\w+", text)
    return match.group(0) if match else "unknown@email.com"


def extract_phone(text: str) -> str:
    match = re.search(r"(\+?\d[\d\s\-()]{8,}\d)", text)
    return match.group(0).strip() if match else "N/A"


def extract_location(text: str) -> str:
    location_patterns = [
        r"Location:\s*(.+)",
        r"Address:\s*(.+)",
        r"Based in\s*(.+)",
    ]

    for pattern in location_patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return match.group(1).strip()

    common_locations = [
        "Hyderabad",
        "Bangalore",
        "Bengaluru",
        "Chennai",
        "Pune",
        "Mumbai",
        "Delhi",
        "Noida",
        "Gurgaon",
        "Remote",
    ]

    for location in common_locations:
        if re.search(r"\b" + re.escape(location) + r"\b", text, re.IGNORECASE):
            return location

    return "Remote"


def extract_current_title(text: str) -> str:
    titles = [
        "AI Engineer",
        "Machine Learning Engineer",
        "Data Scientist",
        "Full Stack Developer",
        "Frontend Developer",
        "Backend Developer",
        "Software Engineer",
        "Python Developer",
        "React Developer",
        "Node.js Developer",
        "DevOps Engineer",
        "Cloud Engineer",
        "QA Engineer",
        "Data Engineer",
    ]

    for title in titles:
        if re.search(r"\b" + re.escape(title) + r"\b", text, re.IGNORECASE):
            return title

    return "Software Developer"


def extract_experience(text: str) -> int:
    patterns = [
        r"(\d+)\+?\s*(?:years|yrs)\s+(?:of\s+)?(?:experience|exp)",
        r"experience\s*[:\-]?\s*(\d+)\+?\s*(?:years|yrs)",
        r"(\d+)\+?\s*(?:years|yrs)",
    ]

    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return int(match.group(1))

    return 1


def extract_skills(text: str) -> List[str]:
    common_skills = [
        "Python",
        "JavaScript",
        "TypeScript",
        "Java",
        "C++",
        "C#",
        "React",
        "Next.js",
        "Node.js",
        "Express",
        "FastAPI",
        "Django",
        "Flask",
        "MongoDB",
        "PostgreSQL",
        "MySQL",
        "SQL",
        "Redis",
        "HTML",
        "CSS",
        "Tailwind",
        "Bootstrap",
        "Git",
        "Docker",
        "Kubernetes",
        "AWS",
        "Azure",
        "GCP",
        "Machine Learning",
        "Deep Learning",
        "NLP",
        "LLM",
        "AI",
        "Pandas",
        "NumPy",
        "Scikit-learn",
        "TensorFlow",
        "PyTorch",
        "LangChain",
        "REST",
        "GraphQL",
    ]

    found_skills = []

    for skill in common_skills:
        if re.search(r"\b" + re.escape(skill) + r"\b", text, re.IGNORECASE):
            found_skills.append(skill)

    return found_skills if found_skills else ["Python"]


def extract_education(text: str) -> List[str]:
    education_keywords = [
        "B.Tech",
        "B.E",
        "Bachelor",
        "M.Tech",
        "M.E",
        "Master",
        "BSc",
        "MSc",
        "Computer Science",
        "Engineering",
        "MBA",
    ]

    education = []

    for line in text.splitlines():
        for keyword in education_keywords:
            if keyword.lower() in line.lower():
                education.append(line.strip())
                break

    return education[:3] if education else ["Not specified"]


def extract_summary(text: str) -> str:
    clean_text = " ".join(text.split())

    if len(clean_text) <= 250:
        return clean_text

    return clean_text[:250] + "..."