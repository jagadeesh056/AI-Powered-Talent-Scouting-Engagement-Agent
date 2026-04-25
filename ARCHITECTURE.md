# System Architecture

## Overview

The Talent Scouting Agent is a full-stack application for AI-powered candidate matching and ranking. It consists of:

- **Frontend**: React (Next.js) with TypeScript and Tailwind CSS
- **Backend**: FastAPI with Python
- **AI Engine**: Local Ollama for LLM-based scoring
- **Data**: Static JSON candidate database

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ JDUploader   │  │ MatchResults │  │ ScoredResults    │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  OutreachSimulator (Engagement Tracking)             │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────┬─────────────────────────────────────┘
                         │ HTTP/JSON
                    Port 3000
                         │
┌────────────────────────▼─────────────────────────────────────┐
│                    FastAPI Backend                           │
│ ┌────────────────────────────────────────────────────────┐  │
│ │  Routes & API Endpoints                               │  │
│ │  ├─ POST /parse-jd                                    │  │
│ │  ├─ POST /match-candidates                            │  │
│ │  ├─ POST /score-matches                               │  │
│ │  ├─ GET /candidates                                   │  │
│ │  └─ GET /candidates/{id}                              │  │
│ └────────────────────────────────────────────────────────┘  │
│ ┌────────────────────────────────────────────────────────┐  │
│ │  Services (Business Logic)                            │  │
│ │  ├─ JD Parser      (Text → Structured Data)           │  │
│ │  ├─ Matcher        (Skills & Experience Matching)     │  │
│ │  └─ Scorer         (AI-powered with Ollama)           │  │
│ └────────────────────────────────────────────────────────┘  │
│ ┌────────────────────────────────────────────────────────┐  │
│ │  Data Layer                                           │  │
│ │  └─ candidates.json (Static Candidate Database)       │  │
│ └────────────────────────────────────────────────────────┘  │
└────────────────────────┬──────────────────────────────────────┘
                         │ HTTP/JSON
                    Port 8000
                         │
        Port 11434       │
┌────────────────────────▼─────────────────────────────────────┐
│                  Ollama (LLM Server)                         │
│  ├─ llama2 (Default)                                        │
│  ├─ mistral (Alternative)                                   │
│  ├─ neural-chat (Alternative)                               │
│  └─ ... (Other models available)                            │
└────────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### Frontend Components

#### TalentScoutingApp
- **Purpose**: Main container managing application state and workflow
- **State**:
  - `currentStep`: Tracks which stage user is in (upload → matching → scoring → outreach)
  - `parsedJD`: Stores parsed job description
  - `matchResults`: Stores initial candidate matches
  - `scoredResults`: Stores AI-ranked results
  - `isLoading`: Loading state for API calls
  - `error`: Error message state

#### JDUploader
- **Purpose**: File upload and job description input
- **Features**:
  - Drag-and-drop file upload
  - Manual text input
  - File type validation
  - Sends parsed JD to backend

#### MatchResults
- **Purpose**: Display initial candidate matching results
- **Shows**:
  - Match score (0-100%)
  - Matched skills (green badges)
  - Missing skills (orange badges)
  - Experience match status
  - Ranked by initial match score

#### ScoredResults
- **Purpose**: Display AI-ranked candidates
- **Shows**:
  - Overall score
  - Component scores (skills, culture fit, growth)
  - Fit level (excellent/good/fair/poor)
  - AI recommendations
  - Expandable detailed breakdowns

#### OutreachSimulator
- **Purpose**: Simulate candidate outreach campaigns
- **Features**:
  - Send outreach emails (simulated)
  - Track response status
  - Email preview
  - Engagement statistics

### Backend Services

#### JD Parser (`jd_parser.py`)
**Algorithm**: Regex pattern matching
**Process**:
1. Extract structured fields from job description text
   - Title, company, location
   - Required experience (years)
   - Job type, salary range
2. Match skills against comprehensive skill database
3. Return structured `JobDescription` object

**Skills Detection**:
- Uses regex word boundary matching
- Case-insensitive matching
- Covers 100+ common tech skills and competencies

#### Candidate Matcher (`candidate_matcher.py`)
**Algorithm**: Multi-factor matching
**Scoring Formula**:
```
match_score = (skill_match_percentage × 0.6) + (experience_percentage × 0.4)
```

**Process**:
1. For each candidate:
   - Calculate skill overlap with required skills
   - Check if experience meets minimum years
   - Generate match details explanation
2. Sort candidates by match score (highest first)
3. Return ranked `MatchResult` objects

#### Scorer (`scorer.py`)
**AI Integration**: Ollama LLM
**Scoring Formula**:
```
overall_score = (match_score × 0.5) + (culture_fit × 0.25) + (growth_potential × 0.25)
```

**Process**:
1. Send candidate profile to Ollama
2. Parse AI response for scores
3. Generate recommendations
4. Fallback to heuristic scoring if Ollama unavailable

**Ollama Prompt**:
- Includes candidate profile
- Includes job requirements
- Requests JSON with scores and recommendation
- Timeout: 30 seconds per candidate

### Data Models

#### JobDescription (Pydantic)
```python
- title: str
- company: str
- description: str
- required_skills: List[str]
- required_experience_years: int
- location: Optional[str]
- salary_range: Optional[str]
- job_type: Optional[str]
```

#### Candidate (Pydantic)
```python
- id: str
- name: str
- email: str
- phone: str
- location: str
- current_title: str
- experience_years: int
- skills: List[str]
- summary: str
- education: List[str]
- previous_roles: List[Dict]
```

#### MatchResult (Pydantic)
```python
- candidate_id: str
- candidate_name: str
- match_score: float (0-100)
- matched_skills: List[str]
- missing_skills: List[str]
- experience_match: bool
- match_details: str
- jd: JobDescription
```

#### ScoreResult (Pydantic)
```python
- candidate_id: str
- candidate_name: str
- overall_score: float (0-100)
- match_score: float
- culture_fit: float
- growth_potential: float
- fit_level: MatchScore (enum)
- recommendation: str
- ranked_position: int
```

## Data Flow

### Complete Workflow

```
1. User Upload JD
   ↓
   [Frontend] JDUploader
   ↓
2. Send File to Backend
   ↓ HTTP POST /parse-jd
   [Backend] JD Parser
   ↓
3. Extract Job Details
   ↓
4. Return Parsed JD
   ↓ JSON Response
   [Frontend] Store & Display
   ↓
5. User Sees Upload Complete
   ↓
6. Auto-trigger Matching
   ↓ HTTP POST /match-candidates
   [Backend] Candidate Matcher
   ↓
7. Load candidates.json
   ↓
8. Score each candidate vs JD
   ↓
9. Sort by initial match score
   ↓
10. Return Matches
    ↓ JSON Response
    [Frontend] Display MatchResults
    ↓
11. User Reviews Matches
    ↓
12. User Clicks "Score Matches"
    ↓ HTTP POST /score-matches
    [Backend] AI Scorer
    ↓
13. Contact Ollama for each candidate
    ↓
14. Parse AI responses
    ↓
15. Calculate overall scores
    ↓
16. Rank candidates
    ↓
17. Return Scored Results
    ↓ JSON Response
    [Frontend] Display ScoredResults
    ↓
18. User Reviews Rankings
    ↓
19. User Initiates Outreach
    ↓
    [Frontend] OutreachSimulator
    ↓
20. Simulate email sends
    ↓
21. Track responses (simulated)
    ↓
22. Display engagement statistics
```

## Performance Characteristics

| Operation | Time | Bottleneck |
|-----------|------|-----------|
| File upload | <100ms | Network |
| JD parsing | <500ms | Regex matching |
| Candidate matching | O(n) | Number of candidates |
| - 12 candidates | ~50ms | Fast |
| - 1000 candidates | ~2-5s | Fast |
| AI scoring (Ollama) | 2-30s per candidate | LLM inference |
| - First inference | 5-15s | Model loading |
| - Subsequent | 2-5s | Faster |

## Scalability Considerations

### Current Limitations
- Static candidate database (JSON file)
- All candidates loaded into memory
- Single Ollama instance
- No caching of AI responses

### Future Improvements
- PostgreSQL database for candidates
- Pagination and filtering
- Response caching
- Batch processing for large candidate pools
- Multiple Ollama workers
- Async processing queue

## Security Notes

### Current Implementation
- CORS enabled for all origins (development only)
- No authentication
- File uploads unvalidated
- No input sanitization

### For Production
- Implement proper authentication
- Restrict CORS origins
- Add file upload validation
- Sanitize all user inputs
- Add rate limiting
- Use HTTPS
- Add logging and monitoring

## Fallback Behavior

### Ollama Unavailable
- JD parsing: Continues normally
- Candidate matching: Continues normally
- AI scoring: Uses heuristic fallback
  - Culture fit: Estimated from match score
  - Growth potential: Estimated from missing skills
  - Recommendation: Generic template

This ensures the system remains functional even if Ollama is not available.

## Error Handling Strategy

1. **Frontend**:
   - Display user-friendly error messages
   - Log detailed errors to console
   - Maintain state for retry

2. **Backend**:
   - Validate all inputs with Pydantic
   - Return appropriate HTTP status codes
   - Log errors server-side
   - Provide helpful error details

3. **Integration Points**:
   - Timeout handling for Ollama (30s)
   - Graceful degradation if Ollama fails
   - File upload size limits
