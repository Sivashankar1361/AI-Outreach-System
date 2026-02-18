# Multi-Agent Intelligent Content Generation and Decision System

This system automates the process of extracting leads from PDFs, storing them in a local Excel database, and using a multi-agent pipeline to generate personalized outreach content.

## Workflow

1. **Lead Extraction**: Upload a PDF (standard or scanned).
2. **Parsing**: The system uses Tesseract OCR (if needed) and a local LLM to extract structured data.
3. **Storage**: Leads are saved to `data/leads.xlsx`.
4. **Outreach Generation**:
   - **Classification Agent**: Analyzes business objectives.
   - **ICP Agent**: Matches and ranks leads from the database.
   - **Decision Agent**: Selects the best communication platform (Email, LinkedIn, Call).
   - **Content Agent**: Generates platform-optimized, personalized messages.

## Setup Instructions

### Prerequisites
- [LM Studio](https://lmstudio.ai/) running with `qwen2.5-coder-7b-instruct` or similar.
- Local server enabled in LM Studio (default: http://localhost:1234).

### Backend
1. `cd ai_agent`
2. `npm install`
3. Check `.env` to ensure `LM_STUDIO_URL` is correct.
4. `node server.js`

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## API Reference

### POST /upload-leads
- **Headers**: `x-api-key: secret-key-123`
- **Body**: `leads` (PDF File)

### POST /generate-outreach
- **Headers**: `x-api-key: secret-key-123`
- **Body**: `{"business_context": "..."}`

---

Built with Node.js, Express, React, Vite, and Tesseract.js.
