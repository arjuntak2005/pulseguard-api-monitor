# PulseGuard: API Uptime and Latency Monitor

## Live Demo

- **Frontend (Netlify):** [https://pulseguard-api-monitor.netlify.app/](https://pulseguard-api-monitor.netlify.app/)
- **Backend Health Check (Render):** [https://pulseguard-api-monitor.onrender.com/api/health](https://pulseguard-api-monitor.onrender.com/api/health)

*(Note: The backend is hosted on a free tier, the first request may take 30 to 50 seconds while the server wakes up.)*

---

## 1. Project Name and Description

**PulseGuard** is a small, self-hosted web app built with the MERN stack to monitor API uptime and response latency.

Developers and small teams often need a simple way to check if their APIs are online, without paying for large monitoring platforms or setting up complex tools. PulseGuard lets you add HTTP or HTTPS endpoints, run automatic checks in the background, track response times, and log downtime incidents in one place.

---

## 2. Features and Functionality

- **Manage Monitors:** Add, edit, pause, resume, search, filter, and delete API monitors (`GET` or `HEAD`).
- **Automatic Background Checks:** A scheduler runs every 30 seconds and pings active monitors when their check interval (`30s`, `60s`, or `300s`) is due.
- **Manual Ping:** Run an instant check on any monitor from the dashboard, monitor list, or detail page.
- **2-Failure Debounce:** A monitor is marked `down` and an incident is opened only after 2 failed checks in a row. This reduces false alarms from one-off network blips.
- **Auto-Resolved Incidents:** When a monitor responds normally again, its open incident is closed and the total downtime duration is saved.
- **Charts and History:**
  - Dashboard bar chart for quick latency overview across monitors.
  - Monitor detail area chart showing response times, green dots for `UP`, red dots for `DOWN`, red highlight bands for failed checks, and hover tooltips.
  - System Status page with a compact 30-check history strip and hover tooltips.
- **Live Updates and Pagination:** Pages refresh every 15 seconds. Long history lists show 10 rows first with a `Show all` button to expand.
- **Light and Dark Mode:** Switch between Light and Dark themes. The selected theme is saved in the browser.
- **Export Snapshot:** Download a JSON file of your current monitors and incidents from the dashboard.
- **Automatic Log Cleanup:** Check logs older than 14 days are removed automatically using a MongoDB TTL index.

---

## 3. Technologies Used

- **Frontend:** React 18, Vite, React Router DOM, Recharts, Axios, Lucide React, CSS variables
- **Backend:** Node.js, Express.js, Axios, `node-cron`, CORS, `dotenv`
- **Database:** MongoDB with Mongoose

---

## 4. Application Architecture

The app is split into a React frontend, an Express REST API backend, and a MongoDB database.

```mermaid
flowchart TD
    A["React Frontend (Vite)"] -->|"Axios REST requests"| B["Express API Server (backend/server.js)"]
    B --> C["Validation and Error Middleware"]
    C --> D["Monitor Controller"]
    D --> E["Ping Service"]
    F["node-cron Scheduler (runs every 30s)"] --> E
    E -->|"HTTP GET / HEAD"| G["External Monitored APIs"]
    D --> H[("MongoDB: Monitor, Check, Incident")]
    E --> H
```

### Folder Structure

```text
pulseguard-api-monitor/
├── backend/
│   ├── config/db.js                  # MongoDB connection
│   ├── models/
│   │   ├── Monitor.js                # Saved endpoint settings and status
│   │   ├── Check.js                  # Ping results (14-day TTL index)
│   │   └── Incident.js               # Outage start, end, and reason
│   ├── middleware/
│   │   ├── validateMonitor.js        # Input and URL validation
│   │   └── errorHandler.js           # Common error handling
│   ├── services/pingService.js       # HTTP ping and 2-failure logic
│   ├── workers/scheduler.js          # Background check scheduler
│   ├── controllers/monitorController.js
│   ├── routes/monitorRoutes.js
│   ├── scripts/seed.js               # Optional sample data script
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/_redirects             # SPA routing fallback for Netlify
│   ├── src/
│   │   ├── api/client.js             # Shared Axios client
│   │   ├── context/ThemeContext.jsx  # Light/Dark theme state
│   │   ├── components/               # Navbar, rail, charts, modal, dropdown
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

### API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check if the backend is running |
| `POST` | `/api/monitors` | Create a new monitor |
| `GET` | `/api/monitors` | List monitors with 24h uptime and average latency |
| `GET` | `/api/monitors/:id` | Get one monitor, its latest 50 checks, and incidents |
| `PATCH` | `/api/monitors/:id` | Update settings or pause/resume a monitor |
| `DELETE` | `/api/monitors/:id` | Delete a monitor and its checks and incidents |
| `POST` | `/api/monitors/:id/ping` | Run a manual ping right now |
| `GET` | `/api/incidents` | List incidents (supports `?status=open` or `resolved`) |
| `GET` | `/api/status` | System status summary with the last 30 checks per service |

---

## 5. Setup and Installation Instructions

### Requirements

- Node.js (LTS) and npm
- MongoDB (local or cloud database)

### Steps

1. Clone this repository and move into the project folder:
   ```bash
   git clone https://github.com/arjuntak2005/pulseguard-api-monitor.git
   cd pulseguard-api-monitor
   ```

2. Install backend packages:
   ```bash
   cd backend
   npm install
   ```
   Copy `.env.example` inside `backend/` to a new file named `.env` and fill in your own database and server values.

3. Install frontend packages:
   ```bash
   cd ../frontend
   npm install
   ```
   Copy `.env.example` inside `frontend/` to a new file named `.env` and fill in your backend API address.

4. *(Optional)* Add sample data:
   Run this inside `backend/`:
   ```bash
   npm run seed
   ```
   Only run this on a dedicated database for this project, because it clears existing monitor, check, and incident collections in that database.

---

## 6. Instructions to Run the Application

Open two terminals and run both servers:

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

Open the local URL shown by Vite in your browser.

---

## 7. Screenshots

### Dashboard (Light Mode)
![Dashboard Light Mode](docs/screenshots/dashboard-light.png)

### Dashboard (Dark Mode)
![Dashboard Dark Mode](docs/screenshots/dashboard-dark.png)

### Monitor Detail Page
![Monitor Detail Page](docs/screenshots/monitor-detail.png)

### System Status Page
![System Status Page](docs/screenshots/system-status.png)

---

## 8. AI Development Experience (Code0)

I built PulseGuard step by step, starting with the folder structure, then the database models, backend API and scheduler, frontend shell, dashboard pages, and finally deployment and cleanup.

I used the **Code0 VS Code extension (`frigga.code0`)** during development to understand how files connected to each other, trace API and scheduler flows, spot schema issues, and review changes before committing them. I also tested the main flows myself both locally and after deploying.

---

## 9. Specific Tasks Where I Used Code0

1. **Tracing the Backend Ping Flow**
   - *How it helped:* Code0 helped map the path from `monitorRoutes.js` to `monitorController.js`, `pingService.js`, and the `Monitor`, `Check`, and `Incident` models.
   - *What I verified:* I tested invalid URLs to confirm they return `400`, and ran manual pings to confirm checks were saved to MongoDB.
   - *Outcome:* The route, controller, service, and database logic stayed clearly separated and easy to follow.

2. **Checking the Background Scheduler**
   - *How it helped:* I used Code0 to inspect how `server.js` starts `scheduler.js` and calls `pingService.js`.
   - *What I verified:* I checked that `isCycleRunning` stops overlapping runs and `Promise.allSettled` keeps other monitors running if one request fails.
   - *Outcome:* Background checks run every 30 seconds and respect each monitor's chosen interval.

3. **Finding a Duplicate Index Warning**
   - *How it helped:* Reviewing the Mongoose schemas helped spot that `checkedAt` was indexed twice in `Check.js` (once on the field and once in `schema.index()`).
   - *What I verified:* I removed the extra field index and restarted the backend to confirm the warning disappeared while keeping the 14-day TTL rule.
   - *Outcome:* Clean server startup with no Mongoose duplicate index warnings.

4. **Reviewing Frontend API Calls**
   - *How it helped:* Code0 helped trace how all 6 React pages share `frontend/src/api/client.js`.
   - *What I verified:* I tested adding, editing, pausing, deleting, and viewing monitors across all pages, including after deploying the frontend and backend separately.
   - *Outcome:* All API requests go through one shared client, and I updated the request timeout so free-tier backend cold starts do not fail too early.

5. **Checking Diffs Before Commits**
   - *How it helped:* I used the repository tree and diffs to inspect edits stage by stage before committing.
   - *What I verified:* I ran `git status` before pushing to make sure local config files, dependencies, and personal notes were not staged.
   - *Outcome:* Clean commit history containing only the project code and final documentation.

---

## Known Limitations

- **No Login or User Accounts:** Built as a single-workspace app to keep the scope simple.
- **No External Alerts:** Incidents are shown inside the app only (no email, Slack, or webhook alerts yet).
- **Single-Region Checks:** All pings run from the single server hosting the backend.
- **15-Second Polling:** Live updates use periodic requests instead of WebSockets.
- **Local Theme Storage:** Light/Dark mode is saved in the browser, not in the database.
- **Free-Tier Cold Start:** On free hosting, the backend sleeps after inactivity and may take a short time to wake up.
