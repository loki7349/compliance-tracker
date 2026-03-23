# LedgersCFO — Compliance Tracker

A clean, dark-themed web app for tracking compliance tasks across multiple clients. Built as a mini assignment for LedgersCFO.

## Live Demo

> **Deployed link:** _[Add your deployed URL here after deploying]_

---

## Features

- **Client list** with live overdue/task badge counts
- **Task list** per client with real-time status updates
- **Overdue highlighting** — amber border + label on any pending task past its due date
- **Summary stats bar** — Total / Pending / In Progress / Completed / Overdue per client
- **Filters** — by status, category, free-text search
- **Sorting** — by due date, priority, created date, or title (asc/desc)
- **Add task modal** — with validation, all fields, keyboard-friendly
- **Inline status updates** — change status directly on each card via dropdown
- **Seed data** — 5 realistic clients with ~25 tasks pre-loaded

---

## Tech Stack

| Layer    | Tech                                  |
|----------|---------------------------------------|
| Frontend | React 18, Vite, custom CSS (no UI lib)|
| Backend  | Node.js, Express                      |
| Database | SQLite via `better-sqlite3`           |
| Styling  | Tailwind CSS + CSS variables          |
| Docker   | Multi-stage builds, nginx for SPA     |

---

## Local Setup

### Prerequisites
- Node.js 18+ and npm

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/compliance-tracker.git
cd compliance-tracker
npm run install:all
```

### 2. Run backend (port 3001)

```bash
cd backend
npm run dev
```

The server auto-seeds the database on first boot.

### 3. Run frontend (port 5173)

```bash
# In a new terminal
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Docker Setup (Optional)

```bash
docker-compose up --build
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend API: [http://localhost:3001/api](http://localhost:3001/api)

---

## API Reference

| Method | Endpoint                                      | Description              |
|--------|-----------------------------------------------|--------------------------|
| GET    | `/api/clients`                                | List all clients + stats |
| GET    | `/api/clients/:id`                            | Get single client        |
| POST   | `/api/clients`                                | Create client            |
| GET    | `/api/clients/:id/tasks`                      | List tasks (filterable)  |
| POST   | `/api/clients/:id/tasks`                      | Create task              |
| PATCH  | `/api/clients/:id/tasks/:taskId/status`       | Update task status       |

### Query params for GET /tasks

| Param      | Example            | Description          |
|------------|--------------------|----------------------|
| `status`   | `Pending`          | Filter by status     |
| `category` | `Tax Filing`       | Filter by category   |
| `search`   | `GST`              | Free-text search     |
| `sort`     | `due_date`         | Sort field           |
| `dir`      | `asc` or `desc`    | Sort direction       |

---

## Deployment Guide

### Option A — Railway (recommended, free tier)

1. Push repo to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add **backend** service: set root to `/backend`, start command `node src/index.js`
4. Add **frontend** service: set root to `/frontend`, set `VITE_API_URL` to backend's Railway URL
5. Done — Railway gives you HTTPS URLs for both

### Option B — Render

1. Create two Web Services on [render.com](https://render.com): one for backend, one for frontend
2. Backend: build `npm install`, start `node src/index.js`, set `PORT=3001`
3. Frontend: build `npm run build`, publish directory `dist`, set `VITE_API_URL` to backend URL


```bash
# Backend
cd backend && fly launch && fly deploy

# Frontend
cd frontend && fly launch && fly deploy
```

---

