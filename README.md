# JobTrackr

A MERN stack job application tracker. Register, log in, and track the jobs you have applied to, with status updates and stats.

## Tech Stack
- **Frontend:** React 18, Vite, React Router, Axios
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Auth:** JWT + bcrypt
- **Validation:** express-validator
- **Testing:** Jest, Supertest, mongodb-memory-server

## Project Structure
```
jobtrackr/
├── client/   # React (Vite) frontend
└── server/   # Express REST API
```

## Setup

### 1. Server
```bash
cd server
npm install
cp .env.example .env      # then edit values
npm run dev
```
Runs on http://localhost:5000

### 2. Client
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Runs on http://localhost:5173

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Current user (protected) |
| GET | /api/applications | List applications (protected) |
| POST | /api/applications | Create application (protected) |
| GET | /api/applications/stats | Application stats (protected) |
| GET | /api/applications/:id | Get one application (protected) |
| PUT | /api/applications/:id | Update application (protected) |
| DELETE | /api/applications/:id | Delete application (protected) |

## Tests
```bash
cd server
npm test
```

## Known Issues
- None at the moment. Tested locally: register, login, and full CRUD for applications.
