# TaskFlow – MERN practice project

Task manager with login, filters, pagination, stats and animations.

## Prerequisites
- Node.js 18+  (check: `node -v`)
- MongoDB running locally (or a free MongoDB Atlas URI)

## 1. Run the backend (terminal 1)
    cd backend
    npm install
    # .env is already created. Edit MONGO_URI / JWT_SECRET if needed
    npm run dev
You should see: "MongoDB connected" and "API running on http://localhost:5000".
Test it: open http://localhost:5000/api/health

## 2. Run the frontend (terminal 2)
    cd frontend
    npm install
    npm run dev
Open http://localhost:5173, sign up, and start adding tasks.

## API summary
POST /api/auth/register | POST /api/auth/login | GET /api/auth/me
GET /api/tasks?status=&priority=&search=&sort=&page=&limit=
POST /api/tasks | PATCH /api/tasks/:id | DELETE /api/tasks/:id
GET /api/tasks/stats

## Troubleshooting
- "ECONNREFUSED 127.0.0.1:27017" -> MongoDB isn't running. Start it, or use an Atlas URI.
- Frontend shows network errors -> backend isn't running on port 5000.
- Port busy -> change PORT in backend/.env AND the proxy target in frontend/vite.config.js.
