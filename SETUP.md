# Talent Scouting Agent - Setup Guide

This is an AI-powered talent scouting and engagement agent built with React (frontend) and FastAPI (backend), using local Ollama for AI capabilities.

## Project Structure

```
.
├── app/                          # React/Next.js frontend
│   ├── page.tsx                  # Main page
│   ├── layout.tsx                # Root layout
│   └── globals.css               # Global styles
├── components/                   # React components
│   ├── TalentScoutingApp.tsx      # Main app component
│   ├── Header.tsx                # Header navigation
│   ├── JDUploader.tsx            # Job description upload
│   ├── MatchResults.tsx          # Candidate matching results
│   ├── ScoredResults.tsx         # AI-ranked results
│   └── OutreachSimulator.tsx     # Outreach simulation
├── backend/                      # FastAPI server
│   ├── app/
│   │   ├── main.py               # FastAPI application
│   │   ├── models.py             # Pydantic models
│   │   ├── services/             # Business logic
│   │   │   ├── jd_parser.py      # Job description parsing
│   │   │   ├── candidate_matcher.py  # Matching algorithm
│   │   │   └── scorer.py         # AI scoring with Ollama
│   │   └── data/
│   │       ├── candidates.py     # Data loader
│   │       └── candidates.json   # Sample candidate data
│   ├── requirements.txt          # Python dependencies
│   └── start.sh                  # Startup script
└── public/                       # Static assets
```

## Prerequisites

### Frontend
- Node.js 18+ and npm/pnpm/yarn
- Modern web browser

### Backend
- Python 3.8+
- pip or uv package manager
- Ollama installed and running locally

### Ollama Setup
1. Install Ollama from https://ollama.ai
2. Run Ollama: `ollama serve`
3. In another terminal, pull a model: `ollama pull llama2` (or `ollama pull mistral`)

## Installation

### Frontend Setup

```bash
# Install Node.js dependencies
pnpm install

# Or with npm
npm install

# Or with yarn
yarn install
```

### Backend Setup

```bash
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt
```

## Running the Application

### 1. Start Ollama (Required)
```bash
ollama serve
```
Make sure to pull a model first:
```bash
ollama pull llama2  # or mistral, neural-chat, etc.
```

### 2. Start Backend Server

```bash
cd backend
source venv/bin/activate  # Activate virtual environment
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The backend will be available at `http://localhost:8000`

### 3. Start Frontend Development Server

In another terminal:

```bash
pnpm dev
```

The frontend will be available at `http://localhost:3000`

## Configuration

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```env
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama2
```

Available models to try:
- `llama2` - Best all-around performance
- `mistral` - Faster, good for scoring
- `neural-chat` - Optimized for conversation
- `orca-mini` - Lightweight option

## Usage

1. **Upload Job Description**
   - Upload a job description file (TXT, PDF, DOC, DOCX) or paste content
   - The system will parse the JD and extract key information

2. **View Matching Results**
   - Candidates are automatically matched against the job description
   - See matched and missing skills for each candidate
   - Review match scores (0-100%)

3. **View AI-Ranked Results**
   - Candidates are ranked using AI assessment (requires Ollama)
   - Scores consider: skill match, cultural fit, and growth potential
   - View detailed recommendations for each candidate

4. **Simulate Outreach**
   - Send personalized outreach emails to candidates
   - Simulate responses to track engagement
   - View summary statistics on response rates

## API Endpoints

### Job Description Parsing
```
POST /parse-jd
- Input: File upload (multipart/form-data)
- Output: Parsed JobDescription object
```

### Candidate Matching
```
POST /match-candidates
- Input: JobDescription object
- Output: List of MatchResult objects
```

### Candidate Scoring
```
POST /score-matches
- Input: List of MatchResult objects
- Output: List of ScoreResult objects (requires Ollama)
```

### Get Candidates
```
GET /candidates
- Output: List of all candidates

GET /candidates/{candidate_id}
- Output: Single candidate object
```

## Candidate Data

Sample candidates are loaded from `backend/app/data/candidates.json`. To add more candidates, edit this JSON file with the following schema:

```json
{
  "id": "cand_001",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1-555-0100",
  "location": "San Francisco, CA",
  "current_title": "Senior Software Engineer",
  "experience_years": 8,
  "skills": ["Python", "JavaScript", "React"],
  "summary": "Brief professional summary",
  "education": ["BS Computer Science"],
  "previous_roles": [
    {
      "company": "Company Name",
      "title": "Role",
      "years": "X"
    }
  ]
}
```

## Troubleshooting

### Ollama Connection Error
- Ensure Ollama is running: `ollama serve`
- Check if Ollama is accessible at `http://localhost:11434`
- Update `OLLAMA_BASE_URL` in backend config if running on different machine

### Backend Not Responding
- Check if FastAPI server is running on port 8000
- Look for error messages in the server terminal
- Ensure all Python dependencies are installed

### Frontend Not Connecting to Backend
- Verify backend is running on `http://localhost:8000`
- Check browser console for CORS errors
- Update CORS settings in `backend/app/main.py` if needed

### Slow AI Scoring
- Using a smaller/faster Ollama model (e.g., `mistral`, `orca-mini`)
- Increase Ollama's context size if available
- Consider increasing timeout in scorer.py

## Development

### Adding New Skills to Detection
Edit `backend/app/services/jd_parser.py` in the `common_skills` list.

### Customizing Scoring Algorithm
Modify `backend/app/services/scorer.py` to adjust scoring weights:
- Skill match weight: 50%
- Culture fit weight: 25%
- Growth potential weight: 25%

### Adding More Candidate Data
Add JSON objects to `backend/app/data/candidates.json` following the schema above.

## Performance Notes

- Initial Ollama response may take 10-30 seconds depending on model size
- Subsequent requests are faster due to model caching
- For faster scoring, use lighter models like `mistral` or `orca-mini`
- Consider using CPU optimization if GPU is not available

## License

Built as an assignment demonstration.

## Support

For issues or questions, check the console logs in both frontend and backend terminals.
