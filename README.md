# EventHive Backend

> **Event & Ticket Booking Platform** — a scalable, modular REST API for managing community events, seat-based ticket reservations, and role-based event organization.

![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pg%20Pool-4169E1?logo=postgresql&logoColor=white)

> **Project status:** 🚧 In development. The Authentication module is complete. The Events and Bookings modules are still pending.

## Table of Contents

- [Project Overview](#project-overview)
- [Live Deployment](#live-deployment)
- [Interview Video](#interview-video)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Conventions](#api-conventions)
- [API Endpoints](#api-endpoints)
- [Error Handling](#error-handling)
- [Available Scripts](#available-scripts)
- [Roadmap](#roadmap)
- [License](#license)

## Project Overview

EventHive Backend is a RESTful API for an event and ticket booking platform. Users can register as either an **attendee** or an **organizer** and authenticate using JWT. The platform is being built with a feature-based, layered architecture:

```text
route → controller → service → repository
```

### Implemented so far

- User registration with optional `role` (`attendee` by default)
- User login with JWT issuance
- Password hashing with **bcrypt** (10 salt rounds)
- Request validation with **Zod** through custom middleware
- Centralized error handling with a custom `AppError` class
- PostgreSQL schema initialization with `CHECK`, `UNIQUE`, `NOT NULL`, and foreign key constraints
- Parameterized SQL queries via the native `pg` `Pool` driver

## Live Deployment

> 🚧 **Pending.** The backend has not been deployed yet. The public deployment URL will be added here once it is available on Render, Railway, or Vercel.

## Interview Video

> 🚧 **Pending.** The technical interview video has not been recorded yet. The public Google Drive or YouTube link will be added here before final submission.

## Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **Node.js 24.x** | JavaScript runtime (LTS) |
| **TypeScript** | Type safety with `strict: true` |
| **Express 5.x** | HTTP server and routing |
| **PostgreSQL** | Relational database |
| **pg (`Pool`)** | Native PostgreSQL driver with connection pooling — no ORM |
| **bcrypt** | Password hashing (10 salt rounds) |
| **jsonwebtoken** | JWT generation |
| **Zod** | Request body, query, and path parameter validation |
| **tsx** | Development server with watch mode |
| **tsup** | Production bundling |

## Project Structure

```text
.
├── src/
│   ├── app.ts                         # Express app, middleware, route mounting
│   ├── server.ts                      # Server bootstrap and database initialization
│   ├── config/
│   │   ├── db.ts                      # pg Pool and schema initialization
│   │   └── env.ts                     # Environment loading and validation
│   ├── constants/
│   │   └── index.ts                   # Shared constants (roles, booking statuses)
│   ├── middleware/
│   │   ├── auth.middleware.ts         # Reserved for protected routes (pending)
│   │   ├── error.middleware.ts        # Centralized error handler
│   │   ├── not-found.middleware.ts    # 404 handler
│   │   └── validate.middleware.ts     # Zod validation middleware
│   ├── modules/
│   │   └── auth/
│   │       ├── auth.controller.ts
│   │       ├── auth.interface.ts
│   │       ├── auth.repository.ts
│   │       ├── auth.route.ts
│   │       ├── auth.service.ts
│   │       └── auth.validation.ts
│   ├── types/
│   │   └── index.ts                   # Shared TypeScript types
│   └── utils/
│       ├── app-error.ts               # Custom AppError class
│       └── response-handler.ts        # Standard success response helper
├── .env.example
├── package.json
├── tsconfig.json
└── tsup.config.ts
```

## Getting Started

### Prerequisites

- **Node.js 24.x** (the version is pinned in `.nvmrc`)
- **npm**
- A **PostgreSQL** database (NeonDB, Supabase, Aiven, or a local instance)

### 1. Clone the repository

```bash
git clone https://github.com/dev-himel-0o0/event-hive-backend.git
cd event-hive-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Update `.env` with your PostgreSQL connection string and a secure JWT secret.

### 4. Start the development server

```bash
npm run dev
```

With the example `.env`, the API will be available at `http://localhost:5000` (or the `PORT` you configure).

On startup, the application connects to PostgreSQL and creates the `users`, `events`, and `bookings` tables if they do not already exist. The database itself must already be created.

### 5. Build and run for production

```bash
npm run build
npm start
```

## Environment Variables

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `PORT` | No | `3000` | Port the HTTP server listens on |
| `API_VERSION` | No | `/api/v1` | Base path for all API routes |
| `DATABASE_URL` | **Yes** | — | PostgreSQL connection string |
| `JWT_SECRET` | **Yes** | — | Secret used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | **Yes** | — | JWT lifetime, for example `7d` or `1h` |

Example `.env` (see [`.env.example`](./.env.example)):

```env
# Server Configuration
PORT=5000
API_VERSION=/api/v1

# PostgreSQL — Database Connection
DATABASE_URL="postgresql://user:password@host:5432/eventhive?sslmode=require"

# Authentication Configuration
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="7d"
```

> 🔐 Never commit your real `.env` file or JWT secret. `.env` is already excluded by `.gitignore`.

## API Conventions

- **Base URL (local):** `http://localhost:5000/api/v1`
- **Content-Type:** `application/json`
- **Request/response field names:** exactly as specified in the assignment (`snake_case` where applicable)
- **JWT payload:** `{ "id": <user id>, "role": "<role>" }`
- **Protected endpoints:** will accept the token as either `Authorization: Bearer <JWT_TOKEN>` or `Authorization: <JWT_TOKEN>` once the authentication middleware is enabled for the Events and Bookings modules.

### Success response

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

### Error response

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "password",
      "message": "Password is required"
    }
  ]
}
```

The `errors` array is optional for business-rule failures. Stack traces and raw database errors are never exposed.

## API Endpoints

Detailed documentation is provided for implemented endpoints. Planned endpoints will be documented as they are completed.

### Endpoint status

| # | Method | Endpoint | Access | Status |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `POST` | `/api/v1/auth/signup` | Public | ✅ Implemented |
| 2 | `POST` | `/api/v1/auth/login` | Public | ✅ Implemented |
| 3 | `POST` | `/api/v1/events` | Organizer | 🚧 Pending |
| 4 | `GET` | `/api/v1/events` | Public | 🚧 Pending |
| 5 | `GET` | `/api/v1/events/:id` | Public | 🚧 Pending |
| 6 | `PATCH` | `/api/v1/events/:id` | Organizer (owner) | 🚧 Pending |
| 7 | `DELETE` | `/api/v1/events/:id` | Organizer (owner) | 🚧 Pending |
| 8 | `POST` | `/api/v1/bookings` | Authenticated user | 🚧 Pending |
| 9 | `GET` | `/api/v1/bookings` | Authenticated user | 🚧 Pending |
| 10 | `PATCH` | `/api/v1/bookings/:id/cancel` | Booking owner | 🚧 Pending |

### Authentication Module

#### 1. User Registration

Creates a new user account. The password is hashed with bcrypt before storage and is never returned in any response.

- **Method:** `POST`
- **Path:** `/api/v1/auth/signup`
- **Access:** Public
- **Headers:** `Content-Type: application/json`

**Request body**

| Field | Type | Required | Rules |
| :--- | :--- | :---: | :--- |
| `name` | string | Yes | Non-empty display name |
| `email` | string | Yes | Valid email address; must be unique |
| `password` | string | Yes | Non-empty password |
| `role` | string | No | `attendee` or `organizer`; defaults to `attendee` |

**Example request**

```bash
curl -X POST http://localhost:5000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "password": "securePassword123",
    "role": "organizer"
  }'
```

**Success response — `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Error responses**

| Status | Condition | Example message |
| :--- | :--- | :--- |
| `400` | Validation failure | `"Validation Error"` with field-level `errors` |
| `409` | Email is already registered | `"Email already registered"` |

#### 2. User Login

Authenticates a user and returns a signed JWT along with the public user profile.

- **Method:** `POST`
- **Path:** `/api/v1/auth/login`
- **Access:** Public
- **Headers:** `Content-Type: application/json`

**Request body**

| Field | Type | Required | Rules |
| :--- | :--- | :---: | :--- |
| `email` | string | Yes | Valid email address |
| `password` | string | Yes | Non-empty password |

**Example request**

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sarah@eventhive.com",
    "password": "securePassword123"
  }'
```

**Success response — `200 OK`**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

The token payload contains `{ "id": <user id>, "role": "<role>" }` and expires according to `JWT_EXPIRES_IN`.

**Error responses**

| Status | Condition | Example message |
| :--- | :--- | :--- |
| `400` | Validation failure | `"Validation Error"` with field-level `errors` |
| `401` | Unknown email **or** wrong password | `"Invalid email or password"` |

> 🔒 The same `401` message is used for both invalid-email and invalid-password cases to avoid revealing whether an account exists.

## Error Handling

All errors pass through a centralized error-handling middleware. The standard error body is:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "field_name",
      "message": "What went wrong"
    }
  ]
}
```

| Status | Meaning |
| :--- | :--- |
| `400` | Validation failure, invalid input, or malformed JSON |
| `401` | Invalid email/password, or missing/malformed/expired token on protected endpoints *(planned)* |
| `403` | Authenticated but not allowed to perform the action *(planned endpoints)* |
| `404` | Route or resource not found |
| `409` | Conflict, such as a duplicate email |
| `500` | Unexpected server or database failure |

Additional behavior:

- Malformed JSON bodies return `400` with a clear validation message.
- Duplicate email violations from PostgreSQL are mapped to `409`.
- Unknown routes return `404` with `{ "success": false, "message": "Route not found" }`.
- Unexpected errors return `500` without exposing stack traces or SQL details.

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the development server with `tsx watch` |
| `npm run build` | Bundle the TypeScript source into `dist/` with `tsup` |
| `npm start` | Run the built server from `dist/server.js` |

## Roadmap

- [x] Express 5 + TypeScript strict project setup
- [x] Environment configuration and validation
- [x] PostgreSQL connection pooling and schema initialization
- [x] Custom `AppError` and centralized error handling
- [x] Zod request validation middleware
- [x] Authentication — user registration
- [x] Authentication — user login with JWT
- [ ] Authentication middleware (Bearer and raw token support)
- [ ] Role-based authorization middleware
- [ ] Events module — create, list/search, get by id, update, delete
- [ ] Bookings module — book tickets, list own bookings, cancel booking
- [ ] Deployment to Render, Railway, or Vercel
- [ ] PostgreSQL hosted on NeonDB, Supabase, or Aiven
- [ ] Technical interview video
- [ ] Final API documentation for all 10 endpoints

## License

This project is licensed under the [MIT License](./LICENSE).

**Author:** Shahadat Himel · [GitHub](https://github.com/dev-himel-0o0)
