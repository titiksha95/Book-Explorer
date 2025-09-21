# Book Explorer — Assignment Starter

This archive contains a ready starter project for the **Book Explorer** assignment:
- /scraper  → Scraper script (Node.js + Axios + Cheerio)
- /backend  → Express backend (serves API, can use MongoDB or local books.json)
- /frontend → Vite + React starter (calls backend to show book list)

## Quick start (local)
1. Scraper:
   - `cd scraper`
   - `npm install`
   - create `.env` if you want MongoDB (see .env.example)
   - `node scraper.js` → creates `books.json` in `/scraper` (and upserts to Mongo if MONGO_URI provided)

2. Backend:
   - `cd backend`
   - `npm install`
   - create `.env` (optional - see `.env.example`)
   - `node index.js`
   - Backend will serve API on `http://localhost:5000`

3. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`
   - Open Vite's URL (usually http://localhost:5173)
     
<img width="1888" height="853" alt="image" src="https://github.com/user-attachments/assets/2170b7d4-472c-4de3-a569-6f30c615712d" />

Notes:
- If you don't configure MongoDB, backend will read `scraper/books.json`.
- `POST /api/refresh` triggers the scraper script (only works if Node is available and paths match).
