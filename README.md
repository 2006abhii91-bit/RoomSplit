# RoomSplit

1. Start MongoDB as a replica set (or use Atlas).
2. `cp backend/.env.example backend/.env` and set `MONGO_URI`, `JWT_SECRET`.
3. `cp frontend/.env.example frontend/.env`
4. `npm run install:all`, then `npm run dev`
5. Open http://localhost:5173

The frontend calls `VITE_API_URL`; the backend allows the origin in `CLIENT_URL`.
API details are in `backend/README.md`.

## Manual check
Register two users (use a private window for the second), create a group, join with the code,
add an expense, settle part of it, then the rest, and check balances and history.
