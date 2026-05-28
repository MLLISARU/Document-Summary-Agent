# DocuBrief AI — Document Summarization Agent

AI-powered document summarization app with a React frontend and FastAPI backend. Upload PDF, DOCX, TXT, MD, or CSV files (or use built-in examples) and get audience-tailored summaries via Groq (Llama 3.3 70B), with a demo mode when no API key is configured.

## Project structure

```
Document Summary Agent/
├── backend/          # FastAPI + Groq summarization API
│   ├── main.py
│   ├── groq_api.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/         # React + Vite UI
    └── src/
```

## Prerequisites

- Python 3.9+
- Node.js 18+
- [Groq API key](https://console.groq.com/) (optional; demo mode works without it)

## Backend setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux
pip install -r requirements.txt
copy .env.example .env           # Windows
# cp .env.example .env         # macOS/Linux
```

Edit `backend/.env` and set your key:

```
GROQ_API_KEY=your_key_here
```

Start the API:

```bash
python main.py
```

The server runs at `http://127.0.0.1:8000`.

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown in the terminal (typically `http://localhost:5173`).

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/status` | Whether a Groq API key is configured |
| POST | `/api/summarize` | Upload a file and receive a summary |

## License

MIT
