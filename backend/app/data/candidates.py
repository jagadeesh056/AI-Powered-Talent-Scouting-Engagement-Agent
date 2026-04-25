import json
import os
from typing import List
from app.models import Candidate


CANDIDATES_FILE = os.path.join(
    os.path.dirname(__file__),
    "candidates.json"
)


def load_candidates() -> List[Candidate]:
    """Load candidates from candidates.json"""

    if not os.path.exists(CANDIDATES_FILE):
        return []

    with open(CANDIDATES_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)

    return [Candidate(**candidate) for candidate in data]


def save_candidates(candidates: List[Candidate]) -> None:
    """Save candidates to candidates.json"""

    data = [candidate.model_dump() for candidate in candidates]

    with open(CANDIDATES_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


def add_candidate(candidate: Candidate) -> Candidate:
    """Add one candidate to candidates.json"""

    candidates = load_candidates()
    candidates.append(candidate)
    save_candidates(candidates)

    return candidate