# Sport Tracker — Setup & Run Guide

## Project Structure

```
my-react-app/
├── src/
│   ├── App.jsx          ← React frontend
│   └── App.css
├── server/
│   ├── index.js         ← Express backend
│   └── db.json          ← Auto-created when you first add a workout
├── index.html
└── package.json
```

---

## First Time Setup

### 1. Install frontend dependencies
Open a terminal in your project root:
```
cd C:\Users\Anshuman Dixit\my-react-app
npm install
```

### 2. Install backend dependencies
```
cd server
npm init -y
npm install express cors
```

---

## Running the App

You need **two terminals open at the same time**.

### Terminal 1 — Backend (Express)
```
cd C:\Users\Anshuman Dixit\my-react-app\server
node index.js
```
You should see:
```
Server running on port 5000
```

### Terminal 2 — Frontend (Vite)
```
cd C:\Users\Anshuman Dixit\my-react-app
npx vite
```
You should see:
```
VITE v6.x.x  ready in 300 ms

  ➜  Local:   http://localhost:5173/
```

### Then open your browser at:
```
http://localhost:5173
```

---

## Stopping the App

In each terminal press:
```
Ctrl + C
```

---

## Where is data saved?

All workouts are saved in:
```
server/db.json
```
This file is created automatically when you log your first workout.
You can open it in VS Code to view or edit entries directly.

---

## Common Errors

| Error | Fix |
|---|---|
| `Cannot GET /api/workouts` | Backend is not running — start Terminal 1 first |
| `Failed to fetch` | Backend is not running or wrong port |
| `CORS error` | Make sure `origin: 'http://localhost:5173'` is in `server/index.js` |
| `Port 5173 already in use` | Run `npx vite --port 3000` instead |
| `Port 5000 already in use` | Change `app.listen(5000,...)` to `app.listen(5001,...)` in `server/index.js` |

---

## Quick Reference

| Command | What it does |
|---|---|
| `npx vite` | Starts frontend on port 5173 |
| `node index.js` | Starts backend on port 5000 |
| `npm install` | Installs frontend packages |
| `npm init -y && npm install express cors` | Sets up backend packages |