Resume Server

This small Express server accepts resume XML and stores it in a MySQL database. It's intended as an example for coursework: HTML/CSS/JS/XML/MySQL.

Quick start

1. Copy `.env.example` to `.env` and fill in your MySQL credentials.
2. Create the database and table:
   - Using the `schema.sql` file: `mysql -u root -p < schema.sql` (or run the statements in a client).
   - Or run the included Node helper (reads `.env`) from this folder:
     ```powershell
     npm run init-db
     ```
3. Install dependencies and start server:

```powershell
cd IWP\resume-builder\server
npm install
npm run start
```

API

POST /api/resume
- Content-Type: `application/xml` or `application/json`
- Body: XML produced by the frontend `Export XML` button (or JSON with same fields)

Response: JSON {ok: true, id: <inserted id>} on success.

GET /api/resumes
- Query params: `page` (default 1), `limit` (default 20, max 100)
- Returns a JSON list of saved resumes (id, created_at, name, email, phone, location, summary)

GET /api/resume/:id
- Returns the full saved resume including `raw_xml` and parsed fields.

Validation & Sanitization
- The server strips HTML tags from uploaded fields and performs basic validation:
  - At least `name` or `email` required
  - Basic email format and phone format checked
  - Very long fields truncated

If validation fails the server returns HTTP 400 with an `errors` array.

ANALYZE

POST /api/analyze
- Accepts JSON resume in request body. Expected fields: `summary`, `education`, `skills`, `experience`, `projects` (all optional but recommended).
- Response: JSON with `atsScore`, `breakdown` (sections, keywords, metrics, format, length), `recommendations` (top role matches), and `improvements` (array of suggested fixes).

Example request (JSON):
```
POST /api/analyze
Content-Type: application/json

{ "summary":"...", "education":"...", "skills":"JavaScript, React, CSS", "experience":"..." }
```

The server uses `roles.json` (in the same folder) to compute role match percentages. You can edit `roles.json` to add roles and keyword lists for coursework.
