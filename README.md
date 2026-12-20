# PulseGuard — API Uptime & Latency Monitor

A lightweight, self-hosted MERN application for tracking API uptime, response latency, and downtime incidents with a clean Bento-Grid dashboard and global Light/Dark themes.

---

## 1. Project Overview

Small teams and independent developers often need reliable API uptime monitoring without paying for enterprise observability suites or hitting strict free-tier request limits. **PulseGuard** provides a self-hosted dashboard where you can register HTTP/HTTPS endpoints, run automated background health checks, detect sustained outages with 2-failure debouncing, review historical incidents, and share a live status overview.

---

## 2. Features & Functionality

- **Monitor Management (CRUD):** Create, edit, pause/resume, search, filter, and cascade-delete HTTP/HTTPS monitors (`GET` or `HEAD`).
- **Automated Background Scheduler:** Runs every 30 seconds and pings only active monitors whose configured interval (`30s`, `60s`, or `300s`) has elapsed.
- **Manual Health Checks:** Trigger an immediate ping from the dashboard, monitor list, or monitor detail page.
- **2-Failure Downtime Debouncing:** Marks a monitor `DOWN` and opens an incident only after 2 consecutive failures, preventing false alarms from single transient hiccups.
- **Auto-Recovery Tracking:** Automatically resolves open incidents and calculates `durationSeconds` as soon as a monitor returns a healthy response.
- **Interactive Data Visualizations:**
  - Dashboard **Cobalt Blue rounded bar chart** for API latency overview.
  - Individual monitor **smooth blue area chart** with green/red status dots, subtle red vertical failure highlights, and custom hover tooltips.
  - System Status **30-check capsule strip** with custom hover tooltips.
- **Live Polling & Pagination:** Key views refresh automatically every 15 seconds, and long history lists show 10 items by default with `Show all` / `Show less` toggles.
- **Light & Neutral Dark Modes:** Instant global theme switcher persisted in browser storage, preserving vibrant blue charts and electric lime accents in both modes.
- **Data Export:** Download a JSON snapshot of current monitors and incidents directly from the dashboard.
- **Automatic Log Retention:** Raw check logs automatically expire after **14 days** using a MongoDB TTL index.

---

## 3. Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, React Router DOM, Recharts, Axios, Lucide React, CSS Custom Properties |
| **Backend** | Node.js, Express.js, Axios, `node-cron`, CORS, `dotenv` |
| **Database** | MongoDB with Mongoose (indexes + 14-day TTL expiry) |

---

## 4. Application Architecture

```mermaid
flowchart LR
    UI["React Frontend (Vite)"] -->|Axios REST Calls| API["Express API Server"]
    API --> MW["Validation & Error Middleware"]
    MW --> CTRL["Monitor Controller"]
    CTRL --> SVC["Ping Service"]
    CRON["node-cron Scheduler (30s)"] --> SVC
    SVC -->|HTTP GET / HEAD| TARGET["Monitored External APIs"]
    CTRL --> DB[("MongoDB")]
    SVC --> DB
```

### Folder Structure

```text
pulseguard-api-monitor/
├── backend/
│   ├── config/db.js                  # Database connection
│   ├── models/
│   │   ├── Monitor.js                # Endpoint configuration & live state
│   │   ├── Check.js                  # Ping logs (14-day TTL index)
│   │   └── Incident.js               # Outage start/resolution records
│   ├── middleware/
│   │   ├── validateMonitor.js        # Request payload & URL validation
│   │   └── errorHandler.js           # Centralized error responses
│   ├── services/pingService.js       # HTTP ping logic & 2-failure debounce
│   ├── workers/scheduler.js          # Periodic background check runner
│   ├── controllers/monitorController.js
│   ├── routes/monitorRoutes.js
│   ├── scripts/seed.js               # Optional sample data script
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/_redirects             # SPA fallback for static hosting
│   ├── src/
│   │   ├── api/client.js             # Shared Axios HTTP client
│   │   ├── context/ThemeContext.jsx  # Global Light/Dark theme state
│   │   ├── components/               # Reusable shell, charts, modals, dropdowns
│   │   ├── pages/                    # Dashboard, Monitors, Detail, Incidents, Status, Settings
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── docs/screenshots/
├── .gitignore
└── README.md
```

### REST API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Backend service health check |
| `POST` | `/api/monitors` | Create a new monitor (validated) |
| `GET` | `/api/monitors` | List monitors with 24h uptime % and avg latency |
| `GET` | `/api/monitors/:id` | Monitor details, latest 50 checks, and incidents |
| `PATCH` | `/api/monitors/:id` | Update settings or pause/resume |
| `DELETE` | `/api/monitors/:id` | Delete monitor and cascade-remove checks/incidents |
| `POST` | `/api/monitors/:id/ping` | Trigger an immediate manual ping |
| `GET` | `/api/incidents` | Global incident log (optional `?status=open` or `resolved`) |
| `GET` | `/api/status` | Public system status summary with last 30 checks |

---

## 5. Setup & Installation Instructions

### Prerequisites

- Node.js (LTS) and npm
- MongoDB (local instance or cloud cluster)

### Steps

1. **Clone the repository and enter the project folder:**
   ```bash
   git clone <repository-url>
   cd pulseguard-api-monitor
   ```

2. **Configure and install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```
   Copy the provided `.env.example` file in `backend/` to a new local `.env` file and fill in your own database and server configuration values.

3. **Configure and install frontend dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```
   Copy the provided `.env.example` file in `frontend/` to a new local `.env` file and fill in your backend API base address.

4. *(Optional)* **Seed sample data:**
   From inside `backend/`, run:
   ```bash
   npm run seed
   ```
   > **Warning:** Run the seed script only against a dedicated empty database for this project, as it clears existing monitor, check, and incident collections in the connected database.

---

## 6. Running the Application

Start the backend and frontend in two separate terminals:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open the local frontend URL printed by Vite in your browser.

---

## 7. Screenshots / Demo

Store Light Mode and Dark Mode captures inside `docs/screenshots/` and update the links below:

- `docs/screenshots/dashboard-light.png` — Dashboard (Light Mode)
- `docs/screenshots/dashboard-dark.png` — Dashboard (Dark Mode)
- `docs/screenshots/monitor-detail.png` — Individual Monitor Detail & Area Chart
- `docs/screenshots/system-status.png` — System Status & 30-Check History Strip

---

## 8. AI Development Experience (CodeZero)

PulseGuard was built incrementally in clear, reviewable stages—scaffolding, database layer, backend API/scheduler, frontend shell/theme, dashboard & sub-pages, and final polish/documentation—using AI-assisted development alongside **CodeZero (`frigga.code0`)** in VS Code to inspect dependencies, map features, and review Git changes before each commit.

---

## 9. Specific CodeZero Tasks

| # | Area | Help Received | Independent Verification | Outcome |
| --- | --- | --- | --- | --- |
| 1 | Backend Request Flow | Mapped `monitorRoutes → monitorController → pingService → Monitor/Check/Incident` in the Code Graph. | Verified invalid URLs return `400` and manual pings write `Check` records properly. | Clean separation between routing, business logic, and persistence. |
| 2 | Background Scheduler | Traced `server.js → scheduler.js → pingService` execution path. | Confirmed overlap guard (`isCycleRunning`) and `Promise.allSettled` prevent one failing API from crashing the cycle. | Stable 30-second scheduler honoring per-monitor intervals. |
| 3 | Database Indexes | Inspected Mongoose schema indexes across `Check` and `Incident`. | Caught and removed a duplicate index warning on `Check.checkedAt` while preserving the 14-day TTL expiry. | Zero Mongoose startup warnings and automatic log cleanup. |
| 4 | Frontend API Integration | Traced shared Axios client usage across all 6 React pages. | Verified live 15-second updates, cascade deletion, and Light/Dark chart visibility. | Consistent API handling across Dashboard, Monitors, Detail, Incidents, Status, and Settings. |
| 5 | Git Tree Reviews | Reviewed staged file diffs before committing each build stage. | Checked `git status` to ensure local configuration and planning files remained untracked. | Clean, sequential commit history with only submittable code. |

---

## Known Limitations

- **No Authentication / Multi-User Accounts:** Designed as a single-workspace self-hosted tool for simplicity.
- **No External Alert Channels:** Incidents are tracked in-app (no email, Slack, or webhook notifications yet).
- **Single-Region Checks:** All HTTP pings originate from the host running the backend server.
- **Polling-Based Live Updates:** Uses 15-second interval polling instead of WebSockets.
- **Browser-Local Theme Preference:** Light/Dark mode is stored in the user's browser rather than a server database.
