from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import os
import sys

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.models import JobDescription, Candidate, MatchResult
from app.services.jd_parser import parse_job_description
from app.services.candidate_parser import parse_candidate_resume
from app.services.candidate_matcher import match_candidates
from app.services.scorer import score_matches
from app.data.candidates import load_candidates, add_candidate
from app.services.file_reader import extract_text_from_file


app = FastAPI(title="Talent Scouting Agent API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


CANDIDATES: List[Candidate] = []


@app.on_event("startup")
async def startup_event():
    global CANDIDATES
    CANDIDATES = load_candidates()
    print(f"Loaded {len(CANDIDATES)} candidates")


@app.get("/")
async def root():
    return {"message": "Talent Scouting Agent API", "version": "1.0"}


def validate_uploaded_file(file: UploadFile):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded")

    filename = file.filename.lower()
    allowed_extensions = [".txt", ".pdf", ".docx"]

    if not any(filename.endswith(ext) for ext in allowed_extensions):
        raise HTTPException(
            status_code=400,
            detail="Only TXT, PDF, and DOCX files are supported",
        )

    return filename


async def read_uploaded_file_text(file: UploadFile) -> str:
    filename = validate_uploaded_file(file)

    contents = await file.read()

    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    text = extract_text_from_file(filename, contents)

    if not text or not text.strip():
        raise HTTPException(
            status_code=400,
            detail="Could not extract text from uploaded file",
        )

    return text


@app.post("/parse-jd")
async def parse_jd(file: UploadFile = File(...)):
    """
    Upload Job Description file.
    This does NOT add anything to candidate pool.
    """

    try:
        text = await read_uploaded_file_text(file)
        parsed_jd = parse_job_description(text)
        return parsed_jd

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to parse job description: {str(e)}",
        )


@app.post("/upload-candidate")
async def upload_candidate(file: UploadFile = File(...)):
    """
    Upload one candidate resume.
    This parses the resume and adds it to candidates.json.
    """

    try:
        global CANDIDATES

        text = await read_uploaded_file_text(file)

        candidate = parse_candidate_resume(text)

        add_candidate(candidate)

        CANDIDATES = load_candidates()

        return {
            "message": "Candidate uploaded successfully",
            "candidate": candidate,
            "total_candidates": len(CANDIDATES),
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to upload candidate: {str(e)}",
        )


@app.post("/upload-candidates")
async def upload_candidates(files: List[UploadFile] = File(...)):
    """
    Upload multiple candidate resumes.
    This adds all parsed candidates to candidates.json.
    """

    try:
        global CANDIDATES

        uploaded_candidates = []

        for file in files:
            text = await read_uploaded_file_text(file)
            candidate = parse_candidate_resume(text)
            add_candidate(candidate)
            uploaded_candidates.append(candidate)

        CANDIDATES = load_candidates()

        return {
            "message": f"{len(uploaded_candidates)} candidates uploaded successfully",
            "uploaded_candidates": uploaded_candidates,
            "total_candidates": len(CANDIDATES),
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to upload candidates: {str(e)}",
        )


@app.post("/match-candidates")
async def match(jd: JobDescription):
    try:
        global CANDIDATES
        CANDIDATES = load_candidates()

        matches = match_candidates(jd, CANDIDATES)
        return {"matches": matches}

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/score-matches")
async def score(matches: List[MatchResult]):
    try:
        scores = score_matches(matches)
        return {"scored_matches": scores}

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/candidates")
async def get_candidates():
    global CANDIDATES
    CANDIDATES = load_candidates()

    return {
        "total_candidates": len(CANDIDATES),
        "candidates": CANDIDATES,
    }


@app.get("/candidates/{candidate_id}")
async def get_candidate(candidate_id: str):
    global CANDIDATES
    CANDIDATES = load_candidates()

    for candidate in CANDIDATES:
        if candidate.id == candidate_id:
            return candidate

    raise HTTPException(status_code=404, detail="Candidate not found")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)