# Realtime Chat App

A real-time chat application built with **React (Vite)** on the frontend and
**Node.js + Express + Socket.io** on the backend, with **SQLite** for message
persistence.

```
chat-app/
├── backend/     Node.js + Express + Socket.io API and websocket server
└── frontend/    React (Vite) single-page chat client
```

## Features

- Send and instantly receive messages via **Socket.io** (no polling, no refresh needed)
- Chat history persists in **SQLite** and reloads on page refresh
- REST APIs to send a message and fetch chat history
- Message timestamps, formatted per the viewer's local time
- **Bonus features implemented:**
  - Dummy username-based login (no password, just a display name)
  - Typing indicator ("X is typing…")
  - Online/offline presence list
  - Message delivered status (single ✓ = sent, double ✓✓ = delivered)
  - SQLite storage via `better-sqlite3`

---

## 1. Prerequisites

- **Node.js 18+** (developed and tested on Node 22)
- npm (comes with Node)

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env   # adjust values if needed
npm run dev             # starts on http://localhost:5000 with auto-reload
# or: npm start          # plain node, no auto-reload
```

On first run, `better-sqlite3` creates a local database file at
`backend/data/chat.db` automatically — no manual DB setup required.

### Backend environment variables

| Variable        | Description                                              | Default                 |
|------------------|-----------------------------------------------------------|--------------------------|
| `PORT`           | Port the Express + Socket.io server listens on            | `5000`                   |
| `CLIENT_ORIGIN`  | Allowed CORS / Socket.io origin (your frontend's URL)      | `http://localhost:5173`  |

## 3. Frontend setup

In a **second terminal**:

```bash
cd frontend
npm install
cp .env.example .env   # adjust VITE_SERVER_URL if your backend isn't on :5000
npm run dev              # starts on http://localhost:5173
```

Open the printed URL, pick a username, and start chatting. Open the same URL
in a second browser tab/window (or another browser) with a different
username to see real-time delivery, typing indicators, and presence updates
between two "users."

### Frontend environment variables

| Variable          | Description                                  | Default                 |
|--------------------|-----------------------------------------------|---------------------------|
| `VITE_SERVER_URL`  | Base URL of the backend (REST + Socket.io)     | `http://localhost:5000`   |

### Production build

```bash
cd frontend
npm run build      # outputs static files to frontend/dist
npm run preview    # serve the production build locally
```

`frontend/dist` can be deployed to any static host (Netlify, Vercel, GitHub
Pages, S3, etc.) — just make sure `VITE_SERVER_URL` points at your deployed
backend.

---

## 4. API Reference

### REST

| Method | Endpoint              | Description                                  |
|--------|------------------------|-----------------------------------------------|
| GET    | `/api/health`           | Health check                                  |
| GET    | `/api/messages`         | Fetch chat history (`?limit=&offset=`)        |
| POST   | `/api/messages`         | Send a message (`{ username, text }`)         |
| POST   | `/api/auth/login`       | Dummy login (`{ username }`)                  |

### Socket.io events

| Event (client → server) | Payload                     | Description                          |
|--------------------------|------------------------------|----------------------------------------|
| `join`                    | `username`                   | Join the chat, register presence       |
| `send-message`            | `{ text }`                   | Send a new message                     |
| `typing`                  | `boolean`                    | Notify others of typing state          |

| Event (server → client) | Payload                                | Description                        |
|---------------------------|------------------------------------------|---------------------------------------|
| `receive-message`          | message object                           | New message broadcast                 |
| `message-delivered`        | `{ id }`                                 | Marks a message as delivered          |
| `presence-update`          | `string[]` of online usernames           | Full online user list                 |
| `user-online` / `user-offline` | `username`                          | A specific user connected/disconnected|
| `user-typing`              | `{ username, isTyping }`                 | Someone's typing state changed        |

---

## 5. Design decisions

- **Socket.io for the real-time layer, REST for the durable layer.** The
  primary send path is `send-message` over the socket, which persists to
  SQLite and broadcasts to everyone (including the sender) so the UI stays a
  single source of truth. The REST `POST /api/messages` endpoint exists
  independently (per the assignment's requirement) and also broadcasts over
  `io.emit`, so both paths stay consistent.
- **SQLite via `better-sqlite3`** was chosen over MongoDB for a
  self-contained, zero-config setup — no external database server to install
  or connect to. The synchronous API keeps the message-handling code simple
  and avoids callback/promise overhead for what are very fast local queries.
- **In-memory presence tracking.** Online users are tracked in a `Map` of
  `socket.id -> username` in `backend/src/sockets/chatSocket.js`, not in the
  database, since presence is inherently ephemeral and tied to live
  connections. This keeps a single restart from leaving "ghost" online users.
- **Delivered status is broadcast-based**, not per-recipient. Since every
  connected client receives a message near-instantly via `io.emit`, the app
  marks a message `delivered` shortly after broadcast rather than building a
  full per-user read-receipt system, which would need a users/conversations
  schema beyond this assignment's scope.
- **Dummy auth via username only.** No passwords, sessions, or JWTs — the
  username is validated for shape (`2–20` chars, alphanumeric/space/underscore)
  server-side and then used as the socket identity. This satisfies the
  "username-based login (dummy authentication)" bonus without a full auth
  system.
- **Frontend architecture:** a single `useChatSocket` hook owns all
  socket/connection state; components (`ChatHeader`, `MessageList`,
  `MessageBubble`, `TypingIndicator`, `MessageInput`) are presentational and
  receive data via props. `src/api/` holds the REST client and the socket
  singleton, keeping networking code out of components.

## 6. Assumptions

- This is a **single global chat room** — there are no private DMs or
  multiple channels/rooms, matching the assignment's scope.
- "Username-based login" means a display name, not a real account system;
  the same username can be reused by anyone (no uniqueness enforcement),
  since there's no password to protect it.
- Message history is capped to the most recent 100 messages on load
  (`GET /api/messages?limit=100`) to keep the initial payload small; older
  messages remain in the database and are reachable via `offset` if pagination
  UI were added later.
- "Delivered" is treated as "the server broadcast it to all currently
  connected clients," not "every user has opened/viewed the app," since the
  latter would need read receipts per user, which is out of scope.
- CORS is configured for local development (`http://localhost:5173`) by
  default; deploying frontend and backend to different origins just requires
  updating `CLIENT_ORIGIN` (backend) and `VITE_SERVER_URL` (frontend).

## 7. Deploying (optional / bonus)

**Backend** (Render / Railway, etc.):
1. Push this repo (or just the `backend/` folder) to GitHub.
2. Create a new Web Service pointing at it, build command `npm install`,
   start command `npm start`.
3. Set the `CLIENT_ORIGIN` env var to your deployed frontend's URL.
4. Note: `better-sqlite3` is a native module — most Node buildpacks
   (including Render's and Railway's) compile it automatically on install.
   The SQLite file will live on the service's local disk; use a platform
   with a persistent disk/volume if you need data to survive redeploys,
   otherwise it resets on each deploy.

**Frontend** (Netlify / Vercel / GitHub Pages):
1. Build with `npm run build` (output in `frontend/dist`).
2. Set `VITE_SERVER_URL` to your deployed backend's URL as a build-time
   environment variable.
3. Deploy the `dist` folder as a static site.
