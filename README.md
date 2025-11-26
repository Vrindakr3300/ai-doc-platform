## AI-Assisted Document Authoring & Generation Platform

An end-to-end FastAPI + React platform for generating, refining, and exporting Word and PowerPoint deliverables with the help of Gemini or OpenAI models.

### Features
- JWT authentication with hashed credentials and protected project routes.
- Project workflow: configure sections/slides, auto-generate AI content, run iterative refinements with full history.
- Word (`.docx`) and PowerPoint (`.pptx`) exports built via `python-docx` and `python-pptx`.
- React + Vite frontend with Zustand real-time updates, Tailwind UI, refinement controls, like/dislike feedback, and editor/export flows.

### Folder Layout
```
root/
├─ backend/app/... (FastAPI service, AI, exports)
├─ backend/alembic/... (migrations)
├─ frontend/... (Vite + React client)
├─ README.md
└─ .env.example
```

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 14+

### Environment Variables
Copy `.env.example` to `.env` (backend root). Key variables:
- `DATABASE_URL` (SQLAlchemy URL)
- `JWT_SECRET_KEY`, `JWT_ALGORITHM`
- `OPENAI_API_KEY` or `GEMINI_API_KEY`
- `AI_PROVIDER` (`openai` or `gemini`)
- `BACKEND_CORS_ORIGINS`

### Backend Setup
```bash
cd backend
python -m venv .venv && .venv\\Scripts\\activate  # PowerShell
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Vite serves at `http://localhost:5173`, proxying API calls to the FastAPI backend.

### Sample API Calls
```bash
# register
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada","email":"ada@example.com","password":"Secret123"}'

# login and capture token
TOKEN=$(curl -s http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"Secret123"}' | jq -r .access_token)

# create project
curl -X POST http://localhost:8000/projects/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Market Report","topic":"EV adoption","document_type":"docx","outline":["Intro","Analysis"]}'

# refine section
curl -X POST http://localhost:8000/projects/1/refine \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"section_id":"<uuid>","refinement_prompt":"Shorten to 100 words"}'
```

### Sample Export Screenshot
![Export Workflow](docs/screenshots/sample-export.png)

### Health & Testing
- `GET /health` (service) and `GET /auth/health` (auth module) confirm readiness.
- JWT middleware protects project/export routes; include `Authorization: Bearer <token>`.
- CORS enabled for configured origins.

### Notes
- Generator and refinement helpers call Gemini or OpenAI based on `AI_PROVIDER`. Ensure the corresponding API key is present.
- Exports stream generated files immediately; no temp files are persisted.


