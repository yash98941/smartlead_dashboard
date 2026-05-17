# SmartLeads Dashboard

A full-stack Lead Management Dashboard built with the MERN stack, TypeScript, and TailwindCSS.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, TailwindCSS, Zustand, React Router v6 |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Containerization | Docker + Docker Compose |

---

## Features

- **JWT Authentication** — Register, login, protected routes, auth middleware
- **Lead CRUD** — Create, read, update, delete leads
- **Advanced Filtering** — Filter by status, source, combined multi-filter support
- **Debounced Search** — Search by name or email (400ms debounce)
- **Sort** — Latest / Oldest
- **Backend Pagination** — 10 records/page with full metadata
- **CSV Export** — Export filtered leads as CSV
- **Role-Based Access Control** — Admin & Sales roles with permission enforcement
- **Dark Mode** — System-aware, toggle-able, persisted to localStorage
- **Responsive UI** — Works on all screen sizes

---

## Project Structure

```
smart-leads-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment config
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Auth, error handler, validator
│   │   ├── models/          # Mongoose models (User, Lead)
│   │   ├── routes/          # Express routers
│   │   ├── types/           # TypeScript interfaces
│   │   └── index.ts         # App entry point
│   ├── Dockerfile
│   ├── tsconfig.json
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/        # ProtectedRoute
│   │   │   ├── layout/      # Sidebar, DashboardLayout
│   │   │   ├── leads/       # LeadsTable, LeadForm, FiltersBar, Pagination, LeadDetail
│   │   │   └── ui/          # Badge, Button, Input, Select, Modal, Card, Spinner, EmptyState
│   │   ├── hooks/           # useLeads, useDebounce, useDarkMode
│   │   ├── pages/           # LoginPage, RegisterPage, DashboardPage, LeadsPage
│   │   ├── services/        # api.ts, authService, leadsService
│   │   ├── store/           # Zustand authStore
│   │   ├── types/           # TypeScript interfaces
│   │   └── utils/           # STATUS_COLORS, SOURCE_COLORS, formatDate
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## Setup Instructions

### Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- npm or yarn

---

### Option 1: Local Development

#### 1. Clone the repo

```bash
git clone <your-repo-url>
cd smart-leads-dashboard
```

#### 2. Backend setup

```bash
cd backend
cp .env.example .env
# Edit .env with your values
npm install
npm run dev
```

Backend runs on `http://localhost:5000`

#### 3. Frontend setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

---

### Option 2: Docker Compose (recommended)

```bash
# From the project root
cp backend/.env.example backend/.env
# Edit backend/.env — set a strong JWT_SECRET

docker-compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- MongoDB: `localhost:27017`

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/smart-leads` |
| `JWT_SECRET` | JWT signing secret | *(change this!)* |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `NODE_ENV` | Environment | `development` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `/api` (proxied via Vite) |

---

## API Documentation

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login |
| GET | `/api/auth/me` | ✅ | Get current user |

#### POST `/api/auth/register`
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "sales"
}
```

#### POST `/api/auth/login`
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGci...",
    "user": { "id": "...", "name": "John Doe", "email": "...", "role": "sales" }
  }
}
```

---

### Leads

All lead endpoints require `Authorization: Bearer <token>` header.

| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/leads` | All | List leads (paginated + filtered) |
| GET | `/api/leads/:id` | All | Get single lead |
| POST | `/api/leads` | All | Create lead |
| PATCH | `/api/leads/:id` | All* | Update lead |
| DELETE | `/api/leads/:id` | All* | Delete lead |
| GET | `/api/leads/export` | All | Export CSV |
| GET | `/api/leads/stats` | Admin | Aggregated stats |

*Sales users can only modify their own leads.

#### GET `/api/leads` — Query Parameters

| Param | Type | Description |
|---|---|---|
| `status` | `New \| Contacted \| Qualified \| Lost` | Filter by status |
| `source` | `Website \| Instagram \| Referral` | Filter by source |
| `search` | `string` | Search name or email |
| `sort` | `latest \| oldest` | Sort order |
| `page` | `number` | Page number (default: 1) |
| `limit` | `number` | Records per page (default: 10) |

**Example:** `GET /api/leads?status=Qualified&source=Instagram&search=rahul&page=1`

**Response:**
```json
{
  "success": true,
  "message": "Leads retrieved successfully",
  "data": [...],
  "meta": {
    "total": 42,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

#### POST `/api/leads`
```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "status": "New",
  "source": "Instagram",
  "notes": "Interested in premium plan"
}
```

---

## Role-Based Access Control

| Action | Admin | Sales |
|---|---|---|
| View all leads | ✅ | ✅ |
| Create lead | ✅ | ✅ |
| Edit own lead | ✅ | ✅ |
| Edit any lead | ✅ | ❌ |
| Delete own lead | ✅ | ✅ |
| Delete any lead | ✅ | ❌ |
| View stats dashboard | ✅ | ❌ |
| Export CSV | ✅ | ✅ |

---

## Git Commit Convention

```
feat: add CSV export functionality
fix: pagination meta not updating on filter change
chore: add docker setup
refactor: extract LeadForm into reusable component
```

---

## Evaluation Checklist

- [x] TypeScript throughout (no `any` abuse)
- [x] Proper interfaces/types defined
- [x] JWT auth with bcrypt password hashing
- [x] Protected routes (frontend + backend)
- [x] Full CRUD for leads
- [x] Multi-filter support (status + source + search combined)
- [x] Debounced search (400ms)
- [x] Backend pagination with metadata
- [x] CSV export
- [x] Role-based access control (Admin / Sales)
- [x] Docker + Docker Compose
- [x] Dark mode
- [x] Loading states
- [x] Empty states
- [x] Error handling (UI + API)
- [x] Form validation (frontend + backend)
- [x] RESTful API with proper status codes
- [x] Centralized error handling
- [x] Reusable components
- [x] Clean folder structure
- [x] No hardcoded URLs
- [x] `.env.example` provided
- [x] README with setup instructions
- [x] API documentation
