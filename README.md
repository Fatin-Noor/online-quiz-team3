# Team 3 Online Quiz Application — Member 1

F1 Registration & login with roles; F2 30-minute session expiry and route protection

This is an independently runnable member package. It has its own React frontend and a function-scoped Express backend. It uses local JSON files (no MongoDB/Atlas).

## Run backend (CMD)
```cmd
cd server
npm install
npm run seed
npm run dev
```
Backend: http://localhost:3001

## Run frontend (new CMD)
```cmd
cd client
npm install
npm run dev
```
Frontend: http://localhost:5171

API scope: Registration, login, seeded teacher accounts, JWT session expiry and role-protected route example.

## Integration note
The three packages are separate development workspaces. When integrating, copy each member's scoped routes/controllers into the shared server, mount routes under `/api`, and keep one shared data store. Member 2 and Member 3 currently use a clearly marked demo role header (`x-user-role`) as the assignment's temporary stub login. Replace that stub with Member 1's real JWT middleware during integration. Do not run the three backends on the same port simultaneously.

## Identical demo seed data (all three packages)
Run `npm run seed` from this package's `server` folder. It creates the same initial local JSON dataset in `server/data/`: `users.json`, `quizzes.json`, and `attempts.json`.

Demo teacher: `teacher@quiz.local` / `QuizDemo123`
Demo students: `student1@quiz.local` and `student2@quiz.local` / `QuizDemo123`
Demo published quiz: `General Knowledge Demo Quiz` (3 MCQs, 10 minutes).

Each package has its own local copy of these JSON files while developing. They start with identical seed records but do not synchronize between different computers or separate package folders. During final integration, use ONE shared server/data folder and mount all members' routes into that server. Never overwrite a populated shared data folder with a fresh seed.
