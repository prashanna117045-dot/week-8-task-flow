# Task Manager (Express + MongoDB + JWT)

## Structure
- `backend/`  API, database models, JWT middleware
- `frontend/` React app (Vite)

## Database initialization
1. Install MongoDB Community Server and MongoDB Compass.
2. In Compass, connect to `mongodb://127.0.0.1:27017`.
3. The `taskmanager` database and its `users` and `tasks` collections are created automatically.

(MongoDB Atlas also works: use its connection string, with `/taskmanager` before the `?`.)

## Environment variables (`backend/.env`, copy from `.env.example`)
| Name | Meaning |
|---|---|
| PORT | Server port (5000) |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret used to sign and verify tokens |

Generate a secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

## Run
    cd backend
    npm install
    npm start
Then start the frontend in a second terminal (see frontend/README.md) and open http://localhost:5173.

## API
| Method | URL | Body |
|---|---|---|
| POST | /api/auth/signup | email, password |
| POST | /api/auth/login | email, password |
| GET | /api/tasks | none |
| POST | /api/tasks | title, description, dueDate |
| PUT | /api/tasks/:id | any of title, description, dueDate, isCompleted |
| DELETE | /api/tasks/:id | none |

Task routes need `Authorization: Bearer <token>`. Tokens expire after 1 hour.

## Connection proof (add your screenshots here)
1. Terminal showing `MongoDB connected: taskmanager`
2. Compass showing the `users` and `tasks` collections
3. Postman showing a successful request
# week-8-task-flow
