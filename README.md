# GrowSync — Full-Stack MERN Task Management Application

GrowSync is a full-stack task and deadline workspace built with **MongoDB, Express.js, React, Node.js, Tailwind CSS, Recharts, and Socket.io**.

## Key Features

- **Authentication & Security**: Registration, login, logout, JWT authentication (Bearer token + `httpOnly` cookie), `bcryptjs` password hashing, Forgot/Reset password via Nodemailer, rate-limited auth endpoints, Helmet, CORS, and Mongo sanitization.
- **Complete Task CRUD**: Create, read, update, delete (with confirmation modal), quick status updates, search by title/description/category, filter by status/priority/category/overdue/date range, sort by creation date or deadline, and pagination.
- **Multiple Views**: Grid cards, List table, and Drag-and-Drop Kanban Board.
- **Dashboard & Analytics**: Compact KPI summary cards, completion percentage, 7-day completion velocity area chart, priority breakdown bar chart, ranked category share bars, upcoming deadlines list, recent activity feed, and a built-in Focus Timer.
- **Calendar View**: Monthly calendar plotting task deadlines by date.
- **Real-Time Sync**: Socket.io room-scoped updates across active browser sessions.
- **Light & Dark Themes**: Neutral Graphite text roles paired with Mint Green (`#dbe8d8`) and Teal Blue (`#01949a`) surfaces, buttons, charts, and active selections, `Inter` + `IBM Plex Mono` typography, and persistent theme/layout preferences.

## Project Structure

```text
task-manager/
├── vercel.json
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── tests/             (controllers.test.js)
│   └── src/
│       ├── app.js
│       ├── config/        (db.js, env.js)
│       ├── controllers/   (authController.js, taskController.js, userController.js)
│       ├── middleware/    (authMiddleware.js, errorMiddleware.js, rateLimiter.js, validateMiddleware.js)
│       ├── models/        (User.js, Task.js, Activity.js)
│       ├── routes/        (authRoutes.js, taskRoutes.js, userRoutes.js)
│       ├── services/      (emailService.js, socketService.js)
│       └── utils/         (generateToken.js)
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── .env.example
    └── src/
        ├── assets/        (GrowSyncLogo.jsx)
        ├── components/    (Sidebar, Topbar, KpiCard, TaskCard, TaskForm, FocusTimer, ConfirmModal, ...)
        ├── context/       (AuthContext.jsx, ThemeContext.jsx, SocketContext.jsx)
        ├── hooks/         (useDebounce.js, useKeyboardShortcut.js)
        ├── layouts/       (DashboardLayout.jsx)
        ├── pages/         (Landing, Register, Login, ForgotPassword, ResetPassword, Dashboard, Tasks, CreateTask, EditTask, TaskDetails, Calendar, Analytics, Profile, Settings)
        ├── routes/        (AppRoutes.jsx)
        ├── services/      (api.js, authService.js, taskService.js, userService.js)
        └── utils/         (formatDate.js)
```

## Local Setup & Installation

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and a strong JWT_SECRET
# Note: On macOS, AirPlay Receiver uses port 5000 by default; set PORT=5001 if 5000 is occupied
npm install
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
# Ensure VITE_API_URL and VITE_SOCKET_URL match your backend PORT (e.g. http://localhost:5001)
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### 3. Tests & Checks

```bash
cd backend
npm run lint
npm test

cd ../frontend
npm run build
```

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Authenticate and receive JWT
- `POST /api/auth/logout` — Clear auth cookie
- `GET /api/auth/me` — Get current authenticated user
- `POST /api/auth/forgot-password` — Request password reset email
- `POST /api/auth/reset-password` — Reset password using token

### Tasks (Protected)
- `POST /api/tasks` — Create task
- `GET /api/tasks` — List tasks (`search`, `status`, `priority`, `category`, `overdue`, `startDate`, `endDate`, `sortBy`, `order`, `page`, `limit`)
- `GET /api/tasks/analytics` — Dashboard & analytics aggregations
- `GET /api/tasks/:id` — Get single task
- `PUT /api/tasks/:id` — Update task
- `PATCH /api/tasks/:id/status` — Update task status
- `DELETE /api/tasks/:id` — Delete task

### Users (Protected)
- `GET /api/users/profile` — Get user profile
- `PUT /api/users/profile` — Update profile & preferences
- `PUT /api/users/change-password` — Change password

## Production Deployment (Vercel — `https://taskmanager.devs.surf`)

This repository includes a root [vercel.json](vercel.json) configured with **Vercel Services** (Beta) so the Vite frontend and Express + Socket.io backend deploy together under a single project and domain (`https://taskmanager.devs.surf`):

1. **Database (MongoDB Atlas)**: Create a cluster, add a database user, whitelist network access (`0.0.0.0/0` for Vercel Functions), and copy the connection string into `MONGO_URI`.
2. **Vercel Project**:
   - Import the repository on Vercel with the Root Directory set to the repository root (`.`).
   - Attach custom domain `taskmanager.devs.surf` (and optionally `www.taskmanager.devs.surf`) in **Project Settings → Domains**.
   - Configure environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL=https://taskmanager.devs.surf`, and optional SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`).
   - Leave `VITE_API_URL` and `VITE_SOCKET_URL` unset on Vercel so the frontend automatically uses same-origin `/api` and WebSocket transport over `https://taskmanager.devs.surf`.

## Design Credits

- UI polish and design tokens adapted using [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
