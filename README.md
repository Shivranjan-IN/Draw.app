# 🎨 Draw.app

A modern, real-time collaborative whiteboard and drawing application built with **Turborepo**, **Next.js**, **Express**, **WebSockets**, **Prisma**, and **PostgreSQL (Docker)**.

---

## 🏗️ Architecture & Project Structure

The project is structured as a monorepo powered by Turborepo:

```text
Draw.app/
├── apps/
│   ├── draw-frontend/    # Next.js 15 client with interactive canvas, drawing tools & dashboard (Port 3000)
│   ├── web/              # Next.js web application for chat and rooms
│   ├── http-backend/     # Express REST API for authentication, room management & history (Port 3001)
│   └── ws-backend/       # WebSocket server for instant shape syncing & room broadcasts (Port 8000)
│
├── packages/
│   ├── db/               # Prisma schema, migrations, and shared client for PostgreSQL
│   ├── common/           # Zod schemas (CreateUserSchema, SigninSchema, CreateRoomSchema) & types
│   ├── backend-common/   # Shared backend utilities (JWT configuration)
│   ├── ui/               # Shared React UI component library
│   ├── typescript-config/# Shared tsconfig definitions across workspaces
│   └── eslint-config/    # Shared linting rules
│
├── docker-compose.yml    # Docker Compose definition for PostgreSQL, HTTP backend & WS backend
├── .dockerignore         # Docker build ignore rules
├── .env.example          # Template for required environment variables
└── turbo.json            # Turborepo task pipeline configuration
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: `v18+` (v20 or v22 recommended)
- **npm**: `v10+`
- **Docker Desktop**: running and accessible via CLI

### 2. Clone & Install Dependencies
```powershell
npm install
```

### 3. Setup Environment Variables
Create a `.env` file in the project root (see `.env.example`):
```env
DATABASE_URL="postgresql://postgres:mykey@localhost:5434/draw"
JWT_SECRIT="123123"
PORT=3001
WS_PORT=8000
```
Also copy `DATABASE_URL` to `packages/db/.env`:
```env
DATABASE_URL="postgresql://postgres:mykey@localhost:5434/draw"
```

### 4. Start PostgreSQL with Docker
Start the PostgreSQL container:
```powershell
docker compose up -d postgres
```
*(Runs PostgreSQL on host port `5434` with persistent volume `draw_data`)*

### 5. Apply Database Migrations & Generate Prisma Client
```powershell
# Apply database migrations
npm run db:deploy

# Generate Prisma client
npm run db:generate
```

### 6. Run the Development Servers
From the root directory, launch all applications concurrently via Turborepo:
```powershell
npm run dev
```

| Application | Technology | URL / Port |
| :--- | :--- | :--- |
| **Draw Frontend** | Next.js 15 | [http://localhost:3000](http://localhost:3000) |
| **HTTP Backend** | Express + TS | [http://localhost:3001](http://localhost:3001) |
| **WebSocket Backend** | `ws` + TS | `ws://localhost:8000` |
| **Prisma Studio** | Prisma GUI | [http://localhost:5555](http://localhost:5555) (`npm run db:studio`) |

---

## 🐳 Docker Deployment

You can run the entire backend and database stack using Docker Compose:

### Run Full Stack
```powershell
docker compose up --build -d
```

### Stop Containers
```powershell
docker compose down
```

### Build Individual Images Manually
Run from the root of the repository:
```powershell
# Build HTTP Backend
docker build -t http-backend -f apps/http-backend/Dockerfile .

# Build WebSocket Backend
docker build -t ws-backend -f apps/ws-backend/Dockerfile .
```

---

## 🛠️ Database Management (Prisma)

Convenient npm scripts are available from the project root:

| Command | Description |
| :--- | :--- |
| `npm run db:generate` | Generates the Prisma Client into `packages/db/src/generated/prisma` |
| `npm run db:deploy` | Applies all pending migrations to the database |
| `npm run db:migrate` | Runs Prisma interactive migrations in development mode |
| `npm run db:studio` | Launches visual Prisma Studio at `http://localhost:5555` |

---

## 📡 API Reference (HTTP Backend)

Base URL: `http://localhost:3001`

### Authentication
- `POST /signup`: Register a new user (`{ username, password, name, photo? }`)
- `POST /signin`: Authenticate and receive a JWT (`{ username, password }`)
- `GET /me`: Get current authenticated user profile *(Requires `Authorization: Bearer <token>`)*

### Rooms
- `POST /room`: Create a new drawing room (`{ name }`) *(Authenticated)*
- `GET /rooms`: List all rooms created by the current user *(Authenticated)*
- `GET /room/:slug`: Get room information and `roomId` by slug *(Authenticated)*

### Canvas / History
- `GET /chat/:roomId`: Retrieve drawing shapes and message history for a specific room

---

## ⚡ WebSocket Server (Real-Time Canvas)

URL: `ws://localhost:8000?token=<JWT_TOKEN>`

### Supported Message Events

#### 1. Join a Room
```json
{
  "type": "join_room",
  "roomId": 1
}
```

#### 2. Broadcast Drawn Shape
```json
{
  "type": "chat",
  "roomId": 1,
  "message": "{\"tool\":\"rect\",\"x\":100,\"y\":150,\"width\":200,\"height\":100,\"stroke\":\"#ffffff\"}"
}
```

#### 3. Leave a Room
```json
{
  "type": "leave_room",
  "roomId": 1
}
```

---

## 🧪 Building for Production

To build all apps and packages:
```powershell
npm run build
```

To type-check across all workspaces:
```powershell
npm run check-types
```
