# SyncSas AI Task & Productivity Manager

A full-stack task management application built for the SyncSaS Technologies assignment.

## Tech stack
- React + Vite
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication + bcrypt password hashing
- Optional Google Gemini API integration, with a documented mock AI fallback

## Features
- Register, login and logout
- User-specific protected tasks
- Create, view, edit and delete tasks
- Priority, status, category and due date
- Search, filter and sort
- Dashboard statistics and progress
- AI task description generation and task breakdown
- Responsive dashboard, loading, empty and error states
- Input validation, Helmet security headers and rate limiting

## Requirements
- Node.js 18+
- MongoDB local instance or MongoDB Atlas connection string

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.
```bash
npm install
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

The frontend proxies `/api` requests to the backend.

## AI configuration
The app works without an external AI key using its clearly documented mock AI service.
To enable Gemini:
1. Add `GEMINI_API_KEY` to `backend/.env`.
2. Set `AI_PROVIDER=gemini`.
3. Restart the backend.

Never commit `.env` or expose API keys in frontend code.

## API overview
Base URL: `/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Login |
| GET | `/auth/me` | Yes | Current user |
| GET | `/tasks` | Yes | List own tasks |
| POST | `/tasks` | Yes | Create task |
| GET | `/tasks/:id` | Yes | Get own task |
| PUT | `/tasks/:id` | Yes | Update own task |
| DELETE | `/tasks/:id` | Yes | Delete own task |
| POST | `/ai/generate` | Yes | Generate task description |
| POST | `/ai/breakdown` | Yes | Break task into steps |

## Data model
A Task belongs to one User through `user` (MongoDB ObjectId). Task fields:
`title`, `description`, `category`, `priority`, `status`, `dueDate`, `steps`, `createdAt`, `updatedAt`.

## Security notes
- Passwords are hashed using bcrypt.
- JWT is required for task and AI routes.
- Every task query is scoped to the authenticated user.
- Request payloads are validated on the server.
- Helmet and API rate limiting are enabled.
- Put real credentials only in `.env`; `.env.example` contains placeholders.

## Project structure
```text
SyncSas_AI_Task_Manager/
  backend/
    src/
      config/
      middleware/
      models/
      routes/
      services/
      utils/
    .env.example
    package.json
  frontend/
    src/
      components/
      context/
      lib/
      App.jsx
      main.jsx
      styles.css
    package.json
  README.md
```

## Before submission
- Run the app and test registration, login, task CRUD, filters and AI actions.
- Add your own screenshots to `docs/screenshots/`.
- Create your own GitHub repository and push meaningful commits.
- Add the SyncSaS Technologies GitHub organization link requested in the assignment to this README after verifying the exact URL with the company. Do not guess the organization URL.
- Be prepared to explain the architecture and the code you submit.
