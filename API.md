# Talent Scouting Agent API Documentation

Base URL: `http://localhost:8000`

## Endpoints

### 1. Parse Job Description

Parse a job description file or text to extract structured information.

```http
POST /parse-jd
Content-Type: multipart/form-data

file: <binary file>
```

**Request:**
- File upload (TXT, PDF, DOC, DOCX)

**Response (200 OK):**
```json
{
  "title": "Senior Python Developer",
  "company": "TechCorp",
  "description": "Full job description text...",
  "required_skills": ["Python", "Django", "PostgreSQL"],
  "required_experience_years": 5,
  "location": "San Francisco, CA",
  "salary_range": "$140k-$180k",
  "job_type": "Full-time"
}
```

**Error Response (400 Bad Request):**
```json
{
  "detail": "Error message"
}
```

---

### 2. Match Candidates

Find candidates that match a job description.

```http
POST /match-candidates
Content-Type: application/json

{
  "title": "Senior Python Developer",
  "company": "TechCorp",
  "description": "Job description text...",
  "required_skills": ["Python", "Django", "PostgreSQL"],
  "required_experience_years": 5,
  "location": "San Francisco, CA",
  "salary_range": "$140k-$180k",
  "job_type": "Full-time"
}
```

**Response (200 OK):**
```json
{
  "matches": [
    {
      "candidate_id": "cand_001",
      "candidate_name": "Alice Johnson",
      "match_score": 92.5,
      "matched_skills": ["Python", "Django", "PostgreSQL"],
      "missing_skills": [],
      "experience_match": true,
      "match_details": "Candidate has 3 of 3 required skills. Meets experience requirement (8 years >= 5 required).",
      "jd": { /* Job Description Object */ }
    },
    {
      "candidate_id": "cand_002",
      "candidate_name": "Bob Chen",
      "match_score": 78.3,
      "matched_skills": ["Python", "PostgreSQL"],
      "missing_skills": ["Django"],
      "experience_match": true,
      "match_details": "Candidate has 2 of 3 required skills. Meets experience requirement (6 years >= 5 required).",
      "jd": { /* Job Description Object */ }
    }
  ]
}
```

---

### 3. Score Matches

Score and rank matched candidates using AI (requires Ollama).

```http
POST /score-matches
Content-Type: application/json

[
  {
    "candidate_id": "cand_001",
    "candidate_name": "Alice Johnson",
    "match_score": 92.5,
    "matched_skills": ["Python", "Django", "PostgreSQL"],
    "missing_skills": [],
    "experience_match": true,
    "match_details": "...",
    "jd": { /* Job Description */ }
  }
]
```

**Response (200 OK):**
```json
{
  "scored_matches": [
    {
      "candidate_id": "cand_001",
      "candidate_name": "Alice Johnson",
      "overall_score": 89.5,
      "match_score": 92.5,
      "culture_fit": 85.0,
      "growth_potential": 82.0,
      "fit_level": "excellent",
      "recommendation": "Highly recommended. Strong match for the role with all key qualifications.",
      "ranked_position": 1
    },
    {
      "candidate_id": "cand_002",
      "candidate_name": "Bob Chen",
      "overall_score": 75.2,
      "match_score": 78.3,
      "culture_fit": 72.0,
      "growth_potential": 75.0,
      "fit_level": "good",
      "recommendation": "Recommended. Good fit for the role with room for growth in specific areas.",
      "ranked_position": 2
    }
  ]
}
```

**Note:** Scoring requires Ollama to be running. If Ollama is unavailable, heuristic scoring is used as fallback.

---

### 4. Get All Candidates

Retrieve all available candidates.

```http
GET /candidates
```

**Response (200 OK):**
```json
{
  "candidates": [
    {
      "id": "cand_001",
      "name": "Alice Johnson",
      "email": "alice.johnson@email.com",
      "phone": "+1-555-0101",
      "location": "San Francisco, CA",
      "current_title": "Senior Full-Stack Engineer",
      "experience_years": 8,
      "skills": ["Python", "JavaScript", "TypeScript", "React", "Node.js", "PostgreSQL", "AWS", "Docker"],
      "summary": "Experienced full-stack engineer with strong background in scalable web applications.",
      "education": ["BS Computer Science, UC Berkeley"],
      "previous_roles": [
        {
          "company": "Tech Startup Inc",
          "title": "Lead Engineer",
          "years": "3"
        }
      ]
    }
  ]
}
```

---

### 5. Get Specific Candidate

Retrieve a specific candidate by ID.

```http
GET /candidates/{candidate_id}
```

**Response (200 OK):**
```json
{
  "id": "cand_001",
  "name": "Alice Johnson",
  "email": "alice.johnson@email.com",
  "phone": "+1-555-0101",
  "location": "San Francisco, CA",
  "current_title": "Senior Full-Stack Engineer",
  "experience_years": 8,
  "skills": ["Python", "JavaScript", "TypeScript", "React"],
  "summary": "Experienced full-stack engineer...",
  "education": ["BS Computer Science, UC Berkeley"],
  "previous_roles": [
    {
      "company": "Tech Startup Inc",
      "title": "Lead Engineer",
      "years": "3"
    }
  ]
}
```

**Error Response (404 Not Found):**
```json
{
  "detail": "Candidate not found"
}
```

---

## Data Models

### JobDescription
```typescript
{
  title: string                    // Job title
  company: string                  // Company name
  description: string              // Full job description text
  required_skills: string[]        // List of required technical skills
  required_experience_years: number // Years of experience needed
  location?: string                // Job location
  salary_range?: string            // Salary range (e.g., "$140k-$180k")
  job_type?: string                // Employment type (Full-time, Part-time, Contract)
}
```

### Candidate
```typescript
{
  id: string                       // Unique candidate ID
  name: string                     // Full name
  email: string                    // Email address
  phone: string                    // Phone number
  location: string                 // Current location
  current_title: string            // Current job title
  experience_years: number         // Years of total experience
  skills: string[]                 // List of skills
  summary: string                  // Professional summary
  education: string[]              // List of educational qualifications
  previous_roles: {
    company: string
    title: string
    years: string
  }[]
}
```

### MatchResult
```typescript
{
  candidate_id: string
  candidate_name: string
  match_score: number              // 0-100 score
  matched_skills: string[]         // Skills matching the JD
  missing_skills: string[]         // Skills needed but missing
  experience_match: boolean        // Does experience meet requirement?
  match_details: string            // Human-readable match explanation
  jd: JobDescription               // The job description object
}
```

### ScoreResult
```typescript
{
  candidate_id: string
  candidate_name: string
  overall_score: number            // 0-100, final ranking score
  match_score: number              // Skill matching component
  culture_fit: number              // Cultural alignment score (0-100)
  growth_potential: number         // Potential for growth (0-100)
  fit_level: 'excellent' | 'good' | 'fair' | 'poor'
  recommendation: string           // AI-generated recommendation
  ranked_position: number          // Final ranking position (1 = best)
}
```

## Error Handling

All errors return appropriate HTTP status codes with JSON error messages:

```json
{
  "detail": "Error description"
}
```

### Status Codes
- **200 OK** - Request successful
- **400 Bad Request** - Invalid input or parsing error
- **404 Not Found** - Resource not found (e.g., candidate ID)
- **500 Internal Server Error** - Server error (check logs)

## Usage Example

### Complete Workflow

```javascript
// 1. Parse Job Description
const jdFormData = new FormData();
jdFormData.append('file', jobDescriptionFile);

const jdResponse = await fetch('http://localhost:8000/parse-jd', {
  method: 'POST',
  body: jdFormData,
});
const parsedJD = await jdResponse.json();

// 2. Match Candidates
const matchResponse = await fetch('http://localhost:8000/match-candidates', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(parsedJD),
});
const { matches } = await matchResponse.json();

// 3. Score Matches
const scoreResponse = await fetch('http://localhost:8000/score-matches', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(matches),
});
const { scored_matches } = await scoreResponse.json();

// Results are now ranked and ready for review!
console.log(scored_matches);
```

## Performance Notes

- Job parsing is typically very fast (<1 second)
- Matching is O(n) in number of candidates
- AI scoring requires Ollama and may take 5-30 seconds depending on model
- Fallback heuristic scoring is instant if Ollama unavailable
- Consider caching results for frequently used JDs

## CORS Configuration

The API allows all origins by default. For production, update the CORS middleware in `backend/app/main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com"],  # Specify your domain
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
```
