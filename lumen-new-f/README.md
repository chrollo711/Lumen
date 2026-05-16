# Lumen — Finance Analyzer

Production-ready React + Vite frontend (JSX, dark mode) for the Lumen finance analyzer. Backend-ready for FastAPI.

## Stack
- Vite + React 18 (JSX, no TypeScript)
- React Router v6
- Tailwind CSS (dark mode only)
- Recharts for graphs
- Lucide icons

## Pages
- `/login`, `/signup` — local auth (mock; swap for FastAPI later)
- `/` — Home: total spending, savings, top category, trend & category graphs
- `/analytics` — trend, category, AI insights, recent transactions
- `/upload` — CSV upload card + Analyze button → POSTs to FastAPI

## Setup
```bash
npm install
npm run dev      # http://localhost:8080
npm run build    # outputs dist/
npm run preview
```

## FastAPI integration
Set `VITE_API_URL` (see `.env.example`). The upload page POSTs the file as `multipart/form-data` to `${VITE_API_URL}/analyze`.

Example FastAPI endpoint:
```python
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    contents = await file.read()
    # parse CSV, run analysis...
    return {"rows": 0, "summary": {}}
```

## Deploy
- **Netlify**: connect the repo — `netlify.toml` already configured.
- **Vercel**: import the repo — `vercel.json` already configured.

Both serve the SPA from `dist/` with proper rewrites.
