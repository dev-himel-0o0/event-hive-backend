# EventHive Backend

> **Event & Ticket Booking Platform** — a scalable, modular REST API for managing community events, seat-based ticket reservations, and role-based event organization.

![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pg%20Pool-4169E1?logo=postgresql&logoColor=white)

[![Live API](https://img.shields.io/badge/Live%20API-eventhive--api--indol.vercel.app-success?logo=vercel&logoColor=white)](https://eventhive-api-indol.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-devh--himel--0o0%2Feventhive--api-181717?logo=github&logoColor=white)](https://github.com/dev-himel-0o0/eventhive-api)

## Table of Contents

- [Project Overview](#project-overview)
- [Roles & Permissions](#roles--permissions)
- [Live Deployment](#live-deployment)
- [Tech Stack](#tech-stack)
- [Database Schema](#database-schema)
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

EventHive Backend is a RESTful API for an event and ticket booking platform. Users can register as either an **attendee** or an **organizer** and authenticate using JWT. The platform is built with a feature-based, layered architecture:

```text
route → controller → service → repository
```

### Implemented

- **Authentication** — user registration and login with JWT issuance
- **Password security** — hashing with **bcrypt** (10 salt rounds); passwords are never returned
- **JWT authentication middleware** — accepts both `Authorization: Bearer <JWT_TOKEN>` and `Authorization: <JWT_TOKEN>`, verifies the token, and attaches `req.user`
- **Role-based authorization** — organizer-only event creation and ownership checks for event updates and deletion
- **Events module** — create, list/search, get by id, update, and delete events
- **Bookings module** — book tickets, list own bookings, and cancel bookings
- **Seat inventory** — automatic `available_seats` updates, sold-ticket validation, and seat reservation/restoration
- **Business rules** — organizers cannot book their own events; past events cannot be booked or cancelled; events with confirmed bookings cannot be deleted
- **Request validation** — Zod schemas for request bodies, query parameters, and path parameters
- **Centralized error handling** — custom `AppError` class and global error middleware
- **PostgreSQL schema initialization** — `CHECK`, `UNIQUE`, `NOT NULL`, and foreign key constraints
- **Parameterized SQL queries** — native `pg` `Pool` driver, no ORM

## Roles & Permissions

| Role          | Allowed actions                                                                                                                                         |
| :------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **attendee**  | Register and log in · browse/search events · book tickets · view own booking history · cancel own bookings                                              |
| **organizer** | All attendee permissions, **except** booking tickets for their own events (rejected with `403`) · create, update, and delete their own organized events |

> Organizers can book tickets for events they do not own. All events are publicly visible; there is no draft/published state.

## Live Deployment

The API is deployed on **Vercel**, with its PostgreSQL database hosted on **NeonDB**.

| Resource              | URL                                             |
| :-------------------- | :---------------------------------------------- |
| **Live API**          | https://eventhive-api-indol.vercel.app/         |
| **API base URL**      | `https://eventhive-api-indol.vercel.app/api/v1` |
| **GitHub repository** | https://github.com/dev-himel-0o0/eventhive-api  |

The root route returns the API name, so you can verify the deployment quickly:

```bash
curl https://eventhive-api-indol.vercel.app/
# EventHive API
```

## Tech Stack

| Technology       | Purpose                                                   |
| :--------------- | :-------------------------------------------------------- |
| **Node.js 24.x** | JavaScript runtime (LTS)                                  |
| **TypeScript**   | Type safety with `strict: true`                           |
| **Express 5.x**  | HTTP server and routing                                   |
| **PostgreSQL**   | Relational database                                       |
| **NeonDB**       | Hosted PostgreSQL database for the deployed API           |
| **pg (`Pool`)**  | Native PostgreSQL driver with connection pooling — no ORM |
| **bcrypt**       | Password hashing (10 salt rounds)                         |
| **jsonwebtoken** | JWT generation and verification                           |
| **Zod**          | Request body, query, and path parameter validation        |
| **tsx**          | Development server with watch mode                        |
| **tsup**         | Production bundling                                       |

## Database Schema

The application connects to PostgreSQL and creates the following tables with `CREATE TABLE IF NOT EXISTS` on startup. The database itself must already exist.

### `users`

| Column       | Type / Constraints                                                                      | Description                      |
| :----------- | :-------------------------------------------------------------------------------------- | :------------------------------- |
| `id`         | `SERIAL PRIMARY KEY`                                                                    | Unique user identifier           |
| `name`       | `VARCHAR(255) NOT NULL`                                                                 | Full display name                |
| `email`      | `VARCHAR(255) UNIQUE NOT NULL`                                                          | Unique login email               |
| `password`   | `VARCHAR(255) NOT NULL`                                                                 | Hashed password (never returned) |
| `role`       | `VARCHAR(30) NOT NULL DEFAULT 'attendee'` + `CHECK (role IN ('attendee', 'organizer'))` | Access-control role              |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT NOW()`                                                    | Account creation timestamp       |
| `updated_at` | `TIMESTAMPTZ NOT NULL DEFAULT NOW()`                                                    | Last update timestamp            |

### `events`

| Column            | Type / Constraints                                                             | Description                                            |
| :---------------- | :----------------------------------------------------------------------------- | :----------------------------------------------------- |
| `id`              | `SERIAL PRIMARY KEY`                                                           | Unique event identifier                                |
| `title`           | `VARCHAR(255) NOT NULL`                                                        | Event title                                            |
| `description`     | `TEXT NOT NULL`                                                                | Event description                                      |
| `category`        | `VARCHAR(100) NOT NULL`                                                        | Category tag (for example `tech`, `music`, `workshop`) |
| `date`            | `TIMESTAMPTZ NOT NULL`                                                         | Scheduled date and time                                |
| `location`        | `TEXT NOT NULL`                                                                | Venue or online link                                   |
| `total_seats`     | `INT NOT NULL CHECK (total_seats > 0)`                                         | Maximum ticket capacity                                |
| `available_seats` | `INT NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats)` | Current available seats                                |
| `price`           | `NUMERIC(10, 2) NOT NULL CHECK (price >= 0)`                                   | Price per ticket                                       |
| `organizer_id`    | `INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT`                         | Organizing user                                        |
| `created_at`      | `TIMESTAMPTZ NOT NULL DEFAULT NOW()`                                           | Creation timestamp                                     |
| `updated_at`      | `TIMESTAMPTZ NOT NULL DEFAULT NOW()`                                           | Last update timestamp                                  |

### `bookings`

| Column           | Type / Constraints                                                                          | Description                    |
| :--------------- | :------------------------------------------------------------------------------------------ | :----------------------------- |
| `id`             | `SERIAL PRIMARY KEY`                                                                        | Unique booking identifier      |
| `event_id`       | `INT NOT NULL REFERENCES events(id) ON DELETE CASCADE`                                      | Booked event                   |
| `attendee_id`    | `INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT`                                      | User who booked                |
| `tickets_booked` | `INT NOT NULL CHECK (tickets_booked > 0)`                                                   | Number of reserved seats       |
| `total_price`    | `NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0)`                                          | `tickets_booked × event.price` |
| `status`         | `VARCHAR(30) NOT NULL DEFAULT 'confirmed'` + `CHECK (status IN ('confirmed', 'cancelled'))` | Booking state                  |
| `created_at`     | `TIMESTAMPTZ NOT NULL DEFAULT NOW()`                                                        | Creation timestamp             |
| `updated_at`     | `TIMESTAMPTZ NOT NULL DEFAULT NOW()`                                                        | Last update timestamp          |

> 📌 `available_seats` is initialized to `total_seats` when an event is created. It is adjusted when tickets are booked or cancelled, and recalculated when `total_seats` is updated.
>
> 📌 `bookings.event_id` uses `ON DELETE CASCADE`, so any remaining cancelled bookings are removed with their event. The API blocks deletion of events that still have confirmed bookings.
>
> 📌 Monetary columns use `NUMERIC(10, 2)` and are serialized as strings with two decimal places, for example `"1500.00"`.
>
> 📌 `updated_at` is refreshed by the API whenever a record is modified, including event updates, seat changes, and booking cancellation.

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
│   │   └── index.ts                   # Shared constants (roles, booking statuses, auth messages)
│   ├── middleware/
│   │   ├── auth.middleware.ts         # JWT authentication (Bearer or raw token)
│   │   ├── error.middleware.ts        # Centralized error handler
│   │   ├── not-found.middleware.ts    # 404 handler
│   │   ├── role.middleware.ts         # Role-based authorization
│   │   └── validate.middleware.ts     # Zod validation middleware
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.interface.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.validation.ts
│   │   ├── booking/
│   │   │   ├── booking.controller.ts
│   │   │   ├── booking.interface.ts
│   │   │   ├── booking.repository.ts
│   │   │   ├── booking.route.ts
│   │   │   ├── booking.service.ts
│   │   │   └── booking.validation.ts
│   │   └── event/
│   │       ├── event.controller.ts
│   │       ├── event.interface.ts
│   │       ├── event.repository.ts
│   │       ├── event.route.ts
│   │       ├── event.service.ts
│   │       └── event.validation.ts
│   ├── types/
│   │   ├── express.d.ts               # Express Request augmentation for req.user
│   │   └── index.ts                   # Shared TypeScript types
│   └── utils/
│       ├── app-error.ts               # Custom AppError class
│       └── response-handler.ts        # Standard success response helper
├── .env.example
├── .nvmrc
├── LICENSE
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
git clone https://github.com/dev-himel-0o0/eventhive-api.git
cd eventhive-api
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

With the example `.env`, the API will be available at `http://localhost:5000` (or the `PORT` you configure). The root route `GET /` returns `EventHive API`.

On startup, the application connects to PostgreSQL and creates the `users`, `events`, and `bookings` tables if they do not already exist. The database itself must already be created.

### 5. Build and run for production

```bash
npm run build
npm start
```

## Environment Variables

| Variable         | Required | Default   | Description                            |
| :--------------- | :------: | :-------- | :------------------------------------- |
| `PORT`           |    No    | `3000`    | Port the HTTP server listens on        |
| `API_VERSION`    |    No    | `/api/v1` | Base path for all API routes           |
| `DATABASE_URL`   | **Yes**  | —         | PostgreSQL connection string           |
| `JWT_SECRET`     | **Yes**  | —         | Secret used to sign and verify JWTs    |
| `JWT_EXPIRES_IN` | **Yes**  | —         | JWT lifetime, for example `7d` or `1h` |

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

- **Base URL (production):** `https://eventhive-api-indol.vercel.app/api/v1`
- **Base URL (local):** `http://localhost:5000/api/v1`
- **Content-Type:** `application/json`
- **Authentication header:** protected endpoints accept either form:

  ```http
  Authorization: Bearer <JWT_TOKEN>
  ```

  ```http
  Authorization: <JWT_TOKEN>
  ```

- **JWT payload:** `{ "id": <user id>, "role": "<role>" }`
- **Authorization failures:** missing, malformed, expired, or invalid tokens return `401`; valid tokens with insufficient role or ownership return `403`.
- **Request/response field names:** exactly as specified in the assignment (`snake_case` where applicable)
- **Monetary values:** `price` and `total_price` are returned as strings with two decimal places, for example `"1500.00"`
- **Timestamps:** returned as ISO 8601 UTC strings, for example `"2026-11-15T09:00:00.000Z"`
- **Empty collections:** returned as `200` with `"data": []`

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

All 10 endpoints are implemented. Protected examples use `$TOKEN`; set it to the JWT returned by the login endpoint:

```bash
TOKEN="<JWT_TOKEN>"
```

> 🌐 The examples below use the local base URL. To test the live deployment, replace `http://localhost:5000` with `https://eventhive-api-indol.vercel.app`.

### Endpoint status

|  #  | Method   | Endpoint                      | Access             | Status         |
| :-: | :------- | :---------------------------- | :----------------- | :------------- |
|  1  | `POST`   | `/api/v1/auth/signup`         | Public             | ✅ Implemented |
|  2  | `POST`   | `/api/v1/auth/login`          | Public             | ✅ Implemented |
|  3  | `POST`   | `/api/v1/events`              | Organizer          | ✅ Implemented |
|  4  | `GET`    | `/api/v1/events`              | Public             | ✅ Implemented |
|  5  | `GET`    | `/api/v1/events/:id`          | Public             | ✅ Implemented |
|  6  | `PATCH`  | `/api/v1/events/:id`          | Organizer (owner)  | ✅ Implemented |
|  7  | `DELETE` | `/api/v1/events/:id`          | Organizer (owner)  | ✅ Implemented |
|  8  | `POST`   | `/api/v1/bookings`            | Authenticated user | ✅ Implemented |
|  9  | `GET`    | `/api/v1/bookings`            | Authenticated user | ✅ Implemented |
| 10  | `PATCH`  | `/api/v1/bookings/:id/cancel` | Booking owner      | ✅ Implemented |

### Authentication Module

#### 1. User Registration

Creates a new user account. The password is hashed with bcrypt before storage and is never returned in any response.

- **Method:** `POST`
- **Path:** `/api/v1/auth/signup`
- **Access:** Public
- **Headers:** `Content-Type: application/json`

**Request body**

| Field      | Type   | Required | Rules                                             |
| :--------- | :----- | :------: | :------------------------------------------------ |
| `name`     | string |   Yes    | Non-empty display name                            |
| `email`    | string |   Yes    | Valid email address; must be unique               |
| `password` | string |   Yes    | Non-empty password                                |
| `role`     | string |    No    | `attendee` or `organizer`; defaults to `attendee` |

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

| Status | Condition                   | Example message                                |
| :----- | :-------------------------- | :--------------------------------------------- |
| `400`  | Validation failure          | `"Validation Error"` with field-level `errors` |
| `409`  | Email is already registered | `"Email already registered"`                   |

#### 2. User Login

Authenticates a user and returns a signed JWT along with the public user profile.

- **Method:** `POST`
- **Path:** `/api/v1/auth/login`
- **Access:** Public
- **Headers:** `Content-Type: application/json`

**Request body**

| Field      | Type   | Required | Rules               |
| :--------- | :----- | :------: | :------------------ |
| `email`    | string |   Yes    | Valid email address |
| `password` | string |   Yes    | Non-empty password  |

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

| Status | Condition                           | Example message                                |
| :----- | :---------------------------------- | :--------------------------------------------- |
| `400`  | Validation failure                  | `"Validation Error"` with field-level `errors` |
| `401`  | Unknown email **or** wrong password | `"Invalid email or password"`                  |

> 🔒 The same `401` message is used for both invalid-email and invalid-password cases to avoid revealing whether an account exists.

### Events Module

#### 3. Create Event

Creates an event owned by the authenticated organizer. `organizer_id` is taken from the JWT (`req.user.id`), never from the request body, and `available_seats` is initialized to `total_seats`.

- **Method:** `POST`
- **Path:** `/api/v1/events`
- **Access:** Protected — `organizer` role only
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`), `Content-Type: application/json`

**Request body**

| Field         | Type    | Required | Rules                                    |
| :------------ | :------ | :------: | :--------------------------------------- |
| `title`       | string  |   Yes    | Non-empty; at most 255 characters        |
| `description` | string  |   Yes    | Non-empty                                |
| `category`    | string  |   Yes    | Non-empty; at most 100 characters        |
| `date`        | string  |   Yes    | Valid ISO 8601 date or date-time         |
| `location`    | string  |   Yes    | Non-empty                                |
| `total_seats` | integer |   Yes    | Greater than `0`                         |
| `price`       | number  |   Yes    | `0` or greater; at most 2 decimal places |

**Example request**

```bash
curl -X POST http://localhost:5000/api/v1/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500.0
  }'
```

**Success response — `201 Created`**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error responses**

| Status | Condition                                     | Example message                                |
| :----- | :-------------------------------------------- | :--------------------------------------------- |
| `400`  | Validation failure                            | `"Validation Error"` with field-level `errors` |
| `401`  | Missing, malformed, expired, or invalid token | `"Missing/invalid token"` or `"Token expired"` |
| `403`  | Caller is not an organizer                    | `"Caller is not an organizer"`                 |

#### 4. Get All Events (With Optional Search Query)

Returns all events, optionally filtered by a case-insensitive partial match on `title` or `description`. Results are ordered newest first (`created_at` descending), whether or not `search` is provided.

- **Method:** `GET`
- **Path:** `/api/v1/events` or `/api/v1/events?search=TypeScript`
- **Access:** Public

**Query parameters**

| Parameter | Type   | Required | Rules                                                      |
| :-------- | :----- | :------: | :--------------------------------------------------------- |
| `search`  | string |    No    | Case-insensitive partial match on `title` or `description` |

**Example request**

```bash
curl "http://localhost:5000/api/v1/events?search=TypeScript"
```

**Success response — `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200` with `"data": []`.

**Error responses**

| Status | Condition                        | Example message                                |
| :----- | :------------------------------- | :--------------------------------------------- |
| `400`  | Invalid `search` query parameter | `"Validation Error"` with field-level `errors` |

#### 5. Get Single Event by ID

Returns a single event together with its organizer's public profile.

- **Method:** `GET`
- **Path:** `/api/v1/events/:id`
- **Access:** Public

**Path parameters**

| Parameter | Type    | Required | Rules            |
| :-------- | :------ | :------: | :--------------- |
| `id`      | integer |   Yes    | Positive integer |

**Example request**

```bash
curl http://localhost:5000/api/v1/events/1
```

**Success response — `200 OK`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error responses**

| Status | Condition            | Example message                                |
| :----- | :------------------- | :--------------------------------------------- |
| `400`  | Invalid event id     | `"Validation Error"` with field-level `errors` |
| `404`  | Event does not exist | `"Event not found"`                            |

#### 6. Update Event

Updates an event owned by the authenticated organizer. Only the fields present in the request body are changed; at least one updatable field is required.

- **Method:** `PATCH`
- **Path:** `/api/v1/events/:id`
- **Access:** Protected — `organizer` role and event owner only
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`), `Content-Type: application/json`

**Updatable fields**

| Field         | Type    | Required | Rules                                    |
| :------------ | :------ | :------: | :--------------------------------------- |
| `title`       | string  |    No    | Non-empty; at most 255 characters        |
| `description` | string  |    No    | Non-empty                                |
| `category`    | string  |    No    | Non-empty; at most 100 characters        |
| `date`        | string  |    No    | Valid ISO 8601 date or date-time         |
| `location`    | string  |    No    | Non-empty                                |
| `total_seats` | integer |    No    | Greater than `0`                         |
| `price`       | number  |    No    | `0` or greater; at most 2 decimal places |

At least one field must be provided.

**Seat adjustment rule**

When `total_seats` is updated, the API counts confirmed tickets already sold for the event and sets:

```text
available_seats = new_total_seats - sold_tickets
```

For example, if 10 confirmed tickets have been sold and `total_seats` is changed to 60, `available_seats` becomes 50. If the new value would be negative (the new total is lower than the tickets already sold), the request is rejected with `400`. If `total_seats` is not part of the request, `available_seats` stays unchanged. Changing `price` affects only future bookings; existing bookings keep their original `total_price`.

**Example request**

```bash
curl -X PATCH http://localhost:5000/api/v1/events/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "TypeScript Masterclass",
    "total_seats": 60
  }'
```

**Success response — `200 OK`** _(the example assumes no tickets have been sold yet)_

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Error responses**

| Status | Condition                                        | Example message                                                        |
| :----- | :----------------------------------------------- | :--------------------------------------------------------------------- |
| `400`  | Validation failure or empty body                 | `"Validation Error"` with field-level `errors`                         |
| `400`  | `total_seats` is lower than tickets already sold | `"Total seats cannot be less than the number of tickets already sold"` |
| `401`  | Missing, malformed, expired, or invalid token    | `"Missing/invalid token"` or `"Token expired"`                         |
| `403`  | Caller is not the event owner                    | `"You are not allowed to update this event"`                           |
| `404`  | Event does not exist                             | `"Event not found"`                                                    |

#### 7. Delete Event

Deletes an event owned by the authenticated organizer.

- **Method:** `DELETE`
- **Path:** `/api/v1/events/:id`
- **Access:** Protected — `organizer` role and event owner only
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

**Business rule**

Before deleting, the API checks whether the event has any bookings with status `confirmed`. If confirmed bookings exist, deletion is blocked with `400` to preserve booking history. Otherwise, the event is deleted; any remaining `cancelled` bookings are removed with it via `ON DELETE CASCADE`.

**Example request**

```bash
curl -X DELETE http://localhost:5000/api/v1/events/1 \
  -H "Authorization: Bearer $TOKEN"
```

**Success response — `200 OK`**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Error responses**

| Status | Condition                                     | Example message                                               |
| :----- | :-------------------------------------------- | :------------------------------------------------------------ |
| `400`  | Event has confirmed bookings                  | `"Event cannot be deleted because it has confirmed bookings"` |
| `401`  | Missing, malformed, expired, or invalid token | `"Missing/invalid token"` or `"Token expired"`                |
| `403`  | Caller is not the event owner                 | `"You are not allowed to delete this event"`                  |
| `404`  | Event does not exist                          | `"Event not found"`                                           |

### Bookings Module

#### 8. Book Event Tickets

Books one or more tickets for an event. The booking is created with status `confirmed`, the event's `available_seats` is decremented, and `total_price` is calculated automatically as `event.price × tickets_booked`.

- **Method:** `POST`
- **Path:** `/api/v1/bookings`
- **Access:** Protected — any authenticated user (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`), `Content-Type: application/json`

**Request body**

| Field            | Type    | Required | Rules                              |
| :--------------- | :------ | :------: | :--------------------------------- |
| `event_id`       | integer |   Yes    | Positive integer; event must exist |
| `tickets_booked` | integer |   Yes    | At least `1`                       |

**Business rules**

1. If the event does not exist, return `404`.
2. If the event's `organizer_id` equals `req.user.id`, return `403` — organizers cannot book their own events.
3. If the event `date` has already passed, return `400`.
4. If `available_seats < tickets_booked`, return `400` with `"Insufficient available seats for this event"`.
5. Calculate `total_price = event.price × tickets_booked`. If the total would exceed the `NUMERIC(10, 2)` maximum (`99,999,999.99`), return `400` with `"Total price is too large"`.
6. Decrement `available_seats` and insert the booking record.

**Example request**

```bash
curl -X POST http://localhost:5000/api/v1/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "event_id": 1,
    "tickets_booked": 2
  }'
```

**Success response — `201 Created`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Error responses**

| Status | Condition                                     | Example message                                 |
| :----- | :-------------------------------------------- | :---------------------------------------------- |
| `400`  | Validation failure                            | `"Validation Error"` with field-level `errors`  |
| `400`  | Not enough available seats                    | `"Insufficient available seats for this event"` |
| `400`  | Event date has already passed                 | `"Event has already passed"`                    |
| `400`  | Total price exceeds the storage limit         | `"Total price is too large"`                    |
| `401`  | Missing, malformed, expired, or invalid token | `"Missing/invalid token"` or `"Token expired"`  |
| `403`  | Organizer is booking their own event          | `"Organizers cannot book their own events"`     |
| `404`  | Event does not exist                          | `"Event not found"`                             |

#### 9. Get User Bookings

Returns the authenticated user's bookings, newest first, with a nested summary of each booked event.

- **Method:** `GET`
- **Path:** `/api/v1/bookings`
- **Access:** Protected — any authenticated user; only the caller's own bookings are returned
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

**Example request**

```bash
curl http://localhost:5000/api/v1/bookings \
  -H "Authorization: Bearer $TOKEN"
```

**Success response — `200 OK`**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty list returns `200` with `"data": []`.

**Error responses**

| Status | Condition                                     | Example message                                |
| :----- | :-------------------------------------------- | :--------------------------------------------- |
| `401`  | Missing, malformed, expired, or invalid token | `"Missing/invalid token"` or `"Token expired"` |

#### 10. Cancel Booking

Cancels a booking owned by the authenticated user and restores the reserved seats to the event.

- **Method:** `PATCH`
- **Path:** `/api/v1/bookings/:id/cancel`
- **Access:** Protected — any authenticated user who owns the booking
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)

**Business rules**

1. If the booking does not exist, return `404`.
2. If the booking's `attendee_id` is not `req.user.id`, return `403`.
3. If the booking status is already `cancelled`, return `409`.
4. If the event `date` has already passed, return `400` — a booking cannot be cancelled after the event has started.
5. Set the booking status to `cancelled` and add `tickets_booked` back to the event's `available_seats`.

**Example request**

```bash
curl -X PATCH http://localhost:5000/api/v1/bookings/1/cancel \
  -H "Authorization: Bearer $TOKEN"
```

**Success response — `200 OK`**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Error responses**

| Status | Condition                                     | Example message                                |
| :----- | :-------------------------------------------- | :--------------------------------------------- |
| `400`  | Invalid booking id                            | `"Validation Error"` with field-level `errors` |
| `400`  | Event date has already passed                 | `"Event has already passed"`                   |
| `401`  | Missing, malformed, expired, or invalid token | `"Missing/invalid token"` or `"Token expired"` |
| `403`  | Booking belongs to another user               | `"You are not allowed to cancel this booking"` |
| `404`  | Booking does not exist                        | `"Booking not found"`                          |
| `409`  | Booking is already cancelled                  | `"Booking is already cancelled"`               |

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

| Status | Meaning                                                                                                                                                             |
| :----- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `400`  | Validation failure, invalid input, malformed JSON, insufficient seats, past event date, `total_seats` below tickets sold, or deletion blocked by confirmed bookings |
| `401`  | Invalid email/password, or missing/malformed/expired/invalid token on protected endpoints                                                                           |
| `403`  | Valid token but insufficient role, not the resource owner, or organizer booking their own event                                                                     |
| `404`  | Route, event, or booking not found                                                                                                                                  |
| `409`  | Duplicate email or conflicting state such as cancelling an already cancelled booking                                                                                |
| `500`  | Unexpected server or database failure                                                                                                                               |

Additional behavior:

- Malformed JSON bodies return `400` with a clear validation message.
- Duplicate email violations from PostgreSQL are mapped to `409`.
- Unknown routes return `404` with `{ "success": false, "message": "Route not found" }`.
- PostgreSQL constraint violations are mapped to safe `400` or `409` responses.
- Unexpected errors return `500` without exposing stack traces or SQL details.
- Authentication failures use `"Missing/invalid token"` or `"Token expired"`.
- Business-rule failures return clear messages such as `"Insufficient available seats for this event"` or `"Event cannot be deleted because it has confirmed bookings"`.

## Available Scripts

| Command         | Description                                           |
| :-------------- | :---------------------------------------------------- |
| `npm run dev`   | Start the development server with `tsx watch`         |
| `npm run build` | Bundle the TypeScript source into `dist/` with `tsup` |
| `npm start`     | Run the built server from `dist/server.js`            |

## Roadmap

- [x] Express 5 + TypeScript strict project setup
- [x] Environment configuration and validation
- [x] PostgreSQL connection pooling and schema initialization
- [x] Custom `AppError` and centralized error handling
- [x] Zod request validation middleware
- [x] Authentication — user registration
- [x] Authentication — user login with JWT
- [x] Authentication middleware (Bearer and raw token support)
- [x] Role-based authorization middleware
- [x] Events module — create, list/search, get by id, update, delete
- [x] Bookings module — book tickets, list own bookings, cancel booking
- [x] Seat reservation and restoration
- [x] Final API documentation for all 10 endpoints
- [x] Deployment to Vercel
- [x] PostgreSQL hosted on NeonDB

## License

This project is licensed under the [MIT License](./LICENSE).

**Author:** Shahadat Himel · [GitHub](https://github.com/dev-himel-0o0)
