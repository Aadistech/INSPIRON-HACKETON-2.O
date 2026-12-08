# CareerConnect — Student Job & Internship Portal

CareerConnect is a full-stack student-focused Job and Internship Portal built for the **INSPIRON Hackathon**, enabling students and graduates to discover opportunities across multiple platforms, search and filter listings, apply via external company portals, and track their applications.

- **GitHub Repository:** `https://github.com/Aadistech/INSPIRON-HACKETON-2.O`
- **Owner:** `Aadistech`
- **Default Branch:** `main`
- **Backend Feature Branch:** `feature/backend`

---

## Architecture Overview

```text
INSPIRON-HACKETON-2.O/
├── src/                    # Existing React + Vite frontend (preserved)
├── index.html
├── package.json            # Frontend dependencies
├── vite.config.js
└── server/                 # Node.js + Express + MongoDB Atlas backend
    ├── config/
    │   ├── db.js           # Mongoose connection helper
    │   └── sources.js      # External source platform registry & attribution rules
    ├── controllers/        # Route handlers (auth, jobs, applications, savedJobs, students)
    ├── middleware/         # JWT auth, Admin role guard, centralized error handling
    ├── models/             # Student, Job, Application, SavedJob Mongoose schemas & indexes
    ├── routes/             # Express REST routers
    ├── seed/               # 12 demonstration opportunities across 4 sources
    ├── tests/              # Automated end-to-end API tests
    ├── utils/              # HTTPS URL validator
    ├── .env.example
    ├── .gitignore
    ├── package.json
    └── server.js
```

---

## Technology Stack

### Frontend
- React.js 18 + Vite
- React Router DOM
- Lucide React
- Axios (`src/services/api.js`)
- CSS3 (Navy Blue, White, Light Blue SaaS UI)

### Backend
- Node.js + Express.js
- MongoDB Atlas + Mongoose ODM
- JWT Authentication (`jsonwebtoken`) & Password Hashing (`bcryptjs`)
- Validation (`express-validator`) & CORS (`cors`)

---

## External Job & Internship Source Integration

CareerConnect tracks opportunities with source attribution across four supported `sourceName` values:

| Source Name | Official Website | Focus | Integration Policy |
| :--- | :--- | :--- | :--- |
| **Prosple** | https://in.prosple.com/ | Graduate jobs, internships, early-career recruitment | Partner-gated GraphQL/RSS feeds; admin-curated / partner-adapter ready (no unauthorized scraping). |
| **Internshala** | https://internshala.com/internships/internship-in-mumbai/ | Mumbai, WFH, and student internships | No open public developer API; curated via administrator entry with original attribution. |
| **MyInternships** | https://myinternships.in/ | Student & graduate internship discovery | No open public developer API; curated via administrator entry with original attribution. |
| **CareerConnect** | Internal Portal | Direct campus & partner postings | Created directly by CareerConnect admins. |

**Data Integrity Rules:**
- No scraping or anti-bot circumvention is used.
- Every listing stores `sourceName`, `sourceWebsite`, `externalJobUrl`, and `applyUrl`.
- Demonstration seed listings are explicitly marked (`isDemo: true`) and use `example.com` placeholder URLs instead of inventing real company vacancies.

---

## Environment & MongoDB Setup

### 1. Create `server/.env`

Copy `server/.env.example` to `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careerconnect?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> Never commit `.env` files, MongoDB connection strings, or JWT secrets to GitHub.

### 2. Install Dependencies

Frontend (from repository root):
```bash
npm install
```

Backend (from `server/`):
```bash
cd server
npm install
```

### 3. Seed Demonstration Opportunities into MongoDB Atlas

```bash
cd server
npm run seed
```

---

## Running Frontend & Backend Locally

Start the backend API server (`http://localhost:5000`):
```bash
cd server
npm run dev
```

Start the React frontend (`http://localhost:5173`) in a separate terminal:
```bash
npm run dev
```

---

## REST API Documentation

Base URL: `http://localhost:5000/api`

### Health & Sources
- `GET /api/health` — Service health check.
- `GET /api/sources` — Supported external job sources and active listing counts.

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register student account (`name`, `email`, `password`, optional `college`, `degree`, `year`, `skills`, `resumeUrl`). Always assigns `student` role.
- `POST /api/auth/login` — Authenticate and receive JWT token + student profile (without password hash).
- `GET /api/auth/me` — Get current authenticated student (`Authorization: Bearer <token>`).

### Jobs (`/api/jobs`)
- `GET /api/jobs` — List active jobs with query filters:
  - `search`, `title`, `company`, `location`, `type` / `jobType`, `workMode`, `skills` (comma-separated), `source` / `sourceName`, `minStipend` / `stipend`, `page`, `limit`, `sort`
  - Examples:
    - `GET /api/jobs?source=Prosple`
    - `GET /api/jobs?source=Internshala&location=Mumbai`
    - `GET /api/jobs?source=MyInternships&type=Internship`
- `GET /api/jobs/:id` — Retrieve full details for a single opportunity.
- `POST /api/jobs` — *(Admin JWT required)* Create a job listing with HTTPS URL validation.
- `PUT /api/jobs/:id` — *(Admin JWT required)* Update an existing job listing.
- `DELETE /api/jobs/:id` — *(Admin JWT required)* Delete a job listing.

### Applications (`/api/applications`) — *(JWT required)*
- `POST /api/applications/apply/:jobId` — Verifies active job, deadline, and duplicate prevention; creates application with `Clicked Apply`; returns authoritative `redirectUrl` from MongoDB.
- `GET /api/applications/my` — Retrieve student's tracked applications with populated job & source platform metadata.
- `PATCH /api/applications/:id/confirm` — Student manually confirms external portal submission (`Submitted (student-confirmed)`).
- `PATCH /api/applications/:id/status` — Update application status (`Clicked Apply`, `Submitted (student-confirmed)`, `Under Review`, `Shortlisted`, `Rejected`, `Selected`).

### Saved Jobs (`/api/saved-jobs`) — *(JWT required)*
- `POST /api/saved-jobs/:jobId` — Bookmark an opportunity (duplicate prevented via unique index).
- `GET /api/saved-jobs` — List all saved opportunities for the authenticated student.
- `DELETE /api/saved-jobs/:jobId` — Remove a saved opportunity.

### Student Profile (`/api/students`) — *(JWT required)*
- `GET /api/students/profile` — Fetch authenticated student profile.
- `PUT /api/students/profile` — Update `name`, `college`, `degree`, `year`, `skills`, and `resumeUrl`.

---

## Testing

The backend includes an end-to-end test suite (`server/tests/api.test.js`) powered by Node's built-in test runner (`node --test`). It runs with an in-memory Mongoose store by default, or against a dedicated MongoDB database when `TEST_MONGO_URI` is provided:

```bash
cd server
npm test
```

This tests registration, duplicate prevention, JWT auth, job search/filtering, source attribution (`Prosple`, `Internshala`, `MyInternships`), external Apply redirect safety, application confirmation/status updates, saved jobs, profile updates, and admin RBAC.

---

## GitHub Workflow (Commit & Push to `feature/backend`)

```bash
git status
git checkout -b feature/backend
git add .
git commit -m "feat(backend): add CareerConnect Express & MongoDB Atlas API"
git push -u origin feature/backend
```
