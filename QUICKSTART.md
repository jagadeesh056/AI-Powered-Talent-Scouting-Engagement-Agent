# Quick Start Guide

## 5-Minute Setup

### Step 1: Install Ollama
```bash
# Visit https://ollama.ai and download Ollama
# Or on macOS with Homebrew:
brew install ollama

# Then start Ollama in a new terminal:
ollama serve

# In another terminal, pull a model (wait for completion):
ollama pull llama2
```

### Step 2: Install Backend Dependencies
```bash
cd backend

# Create Python virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Step 3: Install Frontend Dependencies
```bash
cd ..  # Back to root
pnpm install
# Or: npm install
# Or: yarn install
```

### Step 4: Start Backend
```bash
# From backend directory with venv activated
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Step 5: Start Frontend
```bash
# In another terminal from root directory
pnpm dev
# Or: npm run dev
```

### Step 6: Open in Browser
```
http://localhost:3000
```

## You're Ready!

1. Upload a job description (or paste one)
2. See matching candidates
3. View AI-ranked results
4. Simulate outreach campaigns

## Sample JD to Try

```
Position: Senior Python Developer
Company: TechCorp Inc
Location: San Francisco, CA, Remote

Description:
We're looking for an experienced Python developer with a strong background in backend systems.
The ideal candidate will have 5+ years of experience building scalable web applications.

Required Skills:
- Python (expert level)
- FastAPI or Django
- PostgreSQL
- Docker and Kubernetes
- AWS cloud services
- System design and architecture

Experience Required: 5+ years

Salary Range: $140,000 - $180,000
```

## Troubleshooting

**Backend won't start:**
- Is Ollama running? (`ollama serve`)
- Are all dependencies installed? (`pip install -r requirements.txt`)
- Is port 8000 available?

**Frontend won't connect to backend:**
- Is backend running on port 8000?
- Check browser console for errors
- Refresh page if needed

**Slow AI responses:**
- Normal for first request (model loading)
- Try faster model: `ollama pull mistral`
- Update `OLLAMA_MODEL=mistral` in backend/.env

## Next Steps

- See [SETUP.md](./SETUP.md) for detailed configuration
- Check [API Endpoints](#api-endpoints) for programmatic access
- Customize candidate data in `backend/app/data/candidates.json`
