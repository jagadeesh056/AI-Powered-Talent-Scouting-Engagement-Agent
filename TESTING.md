# Testing Checklist

## Pre-Flight Checks

### System Requirements
- [ ] Node.js 18+ installed (`node --version`)
- [ ] Python 3.8+ installed (`python3 --version`)
- [ ] Ollama installed and functional
- [ ] 4GB+ RAM available
- [ ] Port 3000 available (frontend)
- [ ] Port 8000 available (backend)
- [ ] Port 11434 available (Ollama)

### Installation Verification
- [ ] Frontend dependencies installed (`node_modules` exists)
- [ ] Backend virtual environment created
- [ ] Python dependencies installed (`pip list | grep fastapi`)
- [ ] Ollama model pulled (`ollama list`)

## Backend Testing

### API Connectivity
```bash
# Test Ollama is running
curl http://localhost:11434/api/tags

# Test FastAPI is running
curl http://localhost:8000/

# Should return: {"message": "Talent Scouting Agent API", "version": "1.0"}
```

### Endpoint Tests

#### 1. Test GET /candidates
```bash
curl http://localhost:8000/candidates

# Expected: List of 12 candidates
```

#### 2. Test GET /candidates/{id}
```bash
curl http://localhost:8000/candidates/cand_001

# Expected: Single candidate Alice Johnson
```

#### 3. Test JD Parser (Manual)
Create a test file `test_jd.txt`:
```
Position: Senior Python Developer
Company: TestCorp
Required Skills: Python, Django, PostgreSQL
Experience: 5 years
```

Then test:
```bash
curl -X POST -F "file=@test_jd.txt" http://localhost:8000/parse-jd

# Expected: Parsed JobDescription with extracted fields
```

#### 4. Test Candidate Matching
```bash
curl -X POST http://localhost:8000/match-candidates \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Senior Python Developer",
    "company": "TestCorp",
    "description": "Looking for experienced Python dev",
    "required_skills": ["Python", "Django"],
    "required_experience_years": 5
  }'

# Expected: List of matches sorted by score
```

#### 5. Test Scoring (Requires Ollama)
```bash
# First get some match results
curl -X POST http://localhost:8000/match-candidates \
  -H "Content-Type: application/json" \
  -d '{...}' > matches.json

# Then score them
curl -X POST http://localhost:8000/score-matches \
  -H "Content-Type: application/json" \
  -d @matches.json

# Expected: Scored and ranked candidates
# Note: First request will be slow (model loading), subsequent requests faster
```

## Frontend Testing

### Page Load Tests

- [ ] Homepage loads without errors
- [ ] No 404 errors in console
- [ ] No CORS errors in console
- [ ] Header displays correctly
- [ ] "Start Over" button visible

### JD Upload Component

- [ ] File drag-and-drop zone renders
- [ ] File input works for selecting files
- [ ] Text area accepts input
- [ ] "Parse Job Description" button appears
- [ ] Upload with valid file works
- [ ] Error message displays for invalid file type
- [ ] Error message displays for empty text input

### Test with Sample JD

Use this sample job description:
```
Position: Senior Backend Developer
Company: TechInnovation Inc
Location: San Francisco, CA
Job Type: Full-time

Description:
We're seeking an experienced backend engineer to lead our infrastructure team.

Required Technical Skills:
- Python (expert level)
- FastAPI
- PostgreSQL
- Docker and Kubernetes
- AWS

Required Experience:
5+ years of backend development

Salary Range: $150,000 - $190,000
```

Steps:
1. [ ] Paste the sample JD into text area
2. [ ] Click "Parse Job Description"
3. [ ] Verify loading spinner appears
4. [ ] Wait for results (should auto-trigger matching)
5. [ ] Page transitions to matching results

### Matching Results Component

- [ ] JD details display (title, company, skills, experience)
- [ ] List of matches appears
- [ ] Candidates sorted by match score (highest first)
- [ ] Match score displays with color coding
  - [ ] 80%+ is green
  - [ ] 60-80% is yellow
  - [ ] 40-60% is orange
  - [ ] <40% is red
- [ ] Matched skills show in green
- [ ] Missing skills show in orange
- [ ] Experience status shows checkmark or warning
- [ ] "Proceed to AI Scoring" button visible
- [ ] At least 5 candidates in results

### Scoring Results Component

1. [ ] Click "Proceed to AI Scoring & Ranking"
2. [ ] Loading message appears
3. [ ] Wait 5-30 seconds (Ollama processing)
4. [ ] Results appear with:
   - [ ] Ranking numbers (1, 2, 3...)
   - [ ] Candidate names
   - [ ] Overall scores
   - [ ] Fit levels (Excellent, Good, Fair, Poor)
   - [ ] Recommendations (human-readable text)
   - [ ] Score components (Match, Culture, Growth)
5. [ ] Results are ranked (top scored first)
6. [ ] Click on candidate to expand:
   - [ ] Score breakdown appears
   - [ ] Progress bars show for each metric
   - [ ] Expand/collapse works smoothly
7. [ ] "Proceed to Outreach Simulation" button visible

### Outreach Simulator Component

1. [ ] Click "Proceed to Outreach Simulation"
2. [ ] Dashboard stats display:
   - [ ] Total Candidates
   - [ ] Outreach Sent
   - [ ] Responded
   - [ ] Rejected
3. [ ] For each candidate:
   - [ ] "Preview Email" button works
   - [ ] Email preview displays in right panel
   - [ ] "Send Outreach" button works
   - [ ] Status changes from Pending → Sent
4. [ ] After sending, "Simulate Response" button appears
5. [ ] Click "Simulate Response":
   - [ ] Status randomly changes to "Responded" or "Rejected"
   - [ ] Statistics update
6. [ ] Email preview updates when selecting different candidates
7. [ ] Engagement summary shows:
   - [ ] Correct response rate calculation
   - [ ] Correct rejection rate calculation
   - [ ] Correct pending count
8. [ ] "Back to Rankings" button works

## Integration Testing

### Complete Workflow Test

1. [ ] **Start Fresh**
   - [ ] Click "Start Over"
   - [ ] Verify page resets to JD upload

2. [ ] **Full Pipeline**
   - [ ] Upload/parse JD
   - [ ] Wait for automatic matching
   - [ ] Review match results
   - [ ] Proceed to scoring
   - [ ] Wait for AI scoring
   - [ ] Review ranked results
   - [ ] Proceed to outreach
   - [ ] Send outreach to 3 candidates
   - [ ] Simulate responses for 2
   - [ ] Check final statistics

3. [ ] **Error Handling**
   - [ ] Try upload without selecting file → Error message
   - [ ] Try empty text input → Error message
   - [ ] Disconnect backend, try action → Error message
   - [ ] Reconnect backend → System recovers

## Performance Testing

### Load Times
- [ ] JD parsing: <1 second
- [ ] Candidate matching: <2 seconds
- [ ] First AI scoring: 10-30 seconds (model loading)
- [ ] Subsequent AI scoring: 2-10 seconds per request
- [ ] Outreach simulation: <100ms

### UI Responsiveness
- [ ] No lag when typing in text area
- [ ] File upload progress smooth
- [ ] Button clicks respond immediately
- [ ] Expand/collapse animations smooth
- [ ] No freezing during API calls

## Cross-Browser Testing

- [ ] Chrome/Edge (Chromium-based)
- [ ] Firefox
- [ ] Safari (if on macOS)
- [ ] Mobile browser (iOS Safari or Chrome Mobile)

## Accessibility Testing

- [ ] Tab navigation works
- [ ] Form labels associated with inputs
- [ ] Color contrast adequate
- [ ] Error messages clear
- [ ] No keyboard traps

## Data Validation Testing

### Test Invalid Inputs

1. **JD Parser**
   - [ ] Empty file upload
   - [ ] Non-text file (image) upload
   - [ ] Extremely large file (10MB+)
   - [ ] Empty text input
   - [ ] Text with special characters

2. **Matching**
   - [ ] JD with 0 required skills
   - [ ] JD with 50+ required skills
   - [ ] JD with 0 experience years
   - [ ] JD with 100+ years experience

## API Error Scenarios

### Test Backend Error Handling

```bash
# Test invalid JSON
curl -X POST http://localhost:8000/match-candidates \
  -H "Content-Type: application/json" \
  -d 'invalid json'
# Expected: 400 Bad Request

# Test missing required field
curl -X POST http://localhost:8000/match-candidates \
  -H "Content-Type: application/json" \
  -d '{"title": "Test"}'
# Expected: 400 Bad Request (validation error)

# Test invalid candidate ID
curl http://localhost:8000/candidates/invalid_id
# Expected: 404 Not Found
```

## Ollama Fallback Testing

1. [ ] Stop Ollama (`pkill ollama`)
2. [ ] Try to score candidates
3. [ ] Should use heuristic scoring (faster, no AI)
4. [ ] Results still appear, recommendations generic
5. [ ] Restart Ollama, scoring works again with AI

## Documentation Verification

- [ ] QUICKSTART.md instructions work as written
- [ ] SETUP.md covers all installation steps
- [ ] API.md matches actual endpoints
- [ ] ARCHITECTURE.md diagram makes sense
- [ ] All code examples in docs are valid

## Final Sign-Off

### Functionality Checklist
- [ ] JD parsing works
- [ ] Candidate matching works
- [ ] AI scoring works (with fallback)
- [ ] Outreach simulation works
- [ ] Statistics calculation correct
- [ ] UI responsive and usable
- [ ] No console errors
- [ ] All documentation complete

### Quality Checklist
- [ ] Code is clean and commented
- [ ] No hardcoded values (except config)
- [ ] Error handling comprehensive
- [ ] Performance acceptable
- [ ] Memory usage reasonable
- [ ] No memory leaks
- [ ] Follows project conventions

### Deployment Readiness
- [ ] All environment variables documented
- [ ] No sensitive data in code
- [ ] CORS properly configured
- [ ] Error messages user-friendly
- [ ] Documentation complete
- [ ] Ready for production deployment

## Testing Report Template

```
Date: [Date]
Tester: [Name]
Environment: [OS, Browser, Node version, Python version]

Test Results:
- Backend API: [PASS/FAIL]
- Frontend Load: [PASS/FAIL]
- JD Parsing: [PASS/FAIL]
- Candidate Matching: [PASS/FAIL]
- AI Scoring: [PASS/FAIL]
- Outreach Simulation: [PASS/FAIL]
- Error Handling: [PASS/FAIL]
- Performance: [PASS/FAIL]

Issues Found:
1. [Issue description]
2. [Issue description]

Overall Status: [PASS/FAIL]
```

## Quick Smoke Test (5 minutes)

Run this if you only have 5 minutes:

```bash
# 1. Verify services running
curl http://localhost:3000 > /dev/null && echo "Frontend: OK"
curl http://localhost:8000/ > /dev/null && echo "Backend: OK"
curl http://localhost:11434/api/tags > /dev/null && echo "Ollama: OK"

# 2. Test core flow
# - Open http://localhost:3000
# - Paste sample JD
# - Wait for match results
# - Click "Proceed to AI Scoring"
# - Wait for ranked results
# - Click "Proceed to Outreach"
# - Send an outreach
# - Check stats updated

# Done! All systems functional.
```
