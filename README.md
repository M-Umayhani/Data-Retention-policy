# Data Retention and Archival Policy Management System

## 1. Project Overview

A full stack application that manages records according to retention policies and automatically archives expired data.

- An **ADMIN** defines retention policies (a category and a number of days).
- A **USER** creates records. The server looks up the policy for the record's category and calculates `expiresAt` from **server time**.
- A background job (and every read API) marks expired records as `ARCHIVED`.
- **Archived records stay in the database, are read-only, and can never be restored to `ACTIVE`.**

All data (users, policies, records) is stored in MongoDB Atlas. No retention logic is hardcoded or kept in memory.

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT (`jsonwebtoken`), password hashing with `bcryptjs` |
| Frontend | _FRONTEND_STACK_ (React / HTML-CSS-JS) |
| Configuration | `dotenv` (environment variables) |
| Deployment | _BACKEND_HOST_ (backend), _FRONTEND_HOST_ (frontend) |

## 3. User Roles and Permissions

| Action | USER | ADMIN |
|---|:---:|:---:|
| Register and log in | Yes | Yes |
| Create records | Yes | No |
| View own active and archived records | Yes | No |
| Edit own ACTIVE record | Yes | No |
| Edit an ARCHIVED record | **Never** | **Never** |
| View retention policies | Yes | Yes |
| Create and update retention policies | No | Yes |
| View all active / archived / expiring records and summary | No | Yes |

An ADMIN account can only be created by sending the correct `adminSecret` (stored in the `ADMIN_SECRET` environment variable) at registration. Without it, every new account is a USER.

## 4. Retention Rules

1. `expiresAt = server time at creation + policy.retentionDays`. Dates sent by the client are ignored.
2. The record stores its own `retentionDays` and `expiresAt`, so changing a policy later affects **new records only**.
3. Records are archived by:
   - a job that runs when the server starts and then every minute, and
   - a check before every record and report read, so an expired record is never shown as `ACTIVE`, even if the server was asleep.
4. Editing is allowed only while `status = ACTIVE` **and** `expiresAt` is in the future, checked in a single database update (no gap between check and update).
5. There is no API that changes a record back to `ACTIVE`.

## 5. API Endpoints

All endpoints return JSON. Protected endpoints need the header `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint | Access | Body |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `name`, `email`, `password`, optional `adminSecret` |
| POST | `/api/auth/login` | Public | `email`, `password` (returns `token` and `user`) |
| GET | `/api/auth/me` | Logged in | none |

### Retention Policies

| Method | Endpoint | Access | Body |
|---|---|---|---|
| POST | `/api/policies` | ADMIN | `category`, `retentionDays` |
| GET | `/api/policies` | USER, ADMIN | none |
| PUT | `/api/policies/:id` | ADMIN | `retentionDays` |

### Records

| Method | Endpoint | Access | Body |
|---|---|---|---|
| POST | `/api/records` | USER | `title`, `content`, `category` |
| GET | `/api/records` | USER | none (own records) |
| GET | `/api/records?status=ACTIVE` or `ARCHIVED` | USER | none |
| PUT | `/api/records/:id` | USER | `title` and/or `content` (`409` if archived or expired) |

### Reports

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/reports/summary` | ADMIN |
| GET | `/api/reports/active` | ADMIN |
| GET | `/api/reports/archived` | ADMIN |
| GET | `/api/reports/expiring?days=3` | ADMIN |

### Status codes used

`200` OK, `201` Created, `400` invalid input, `401` missing or invalid token, `403` wrong role, `404` not found, `409` conflict (email already registered, policy exists, or archived record edit).

## 6. Database Schema (MongoDB Collections)

### `users`

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String | Required |
| `email` | String | Required, unique, stored lowercase |
| `passwordHash` | String | bcrypt hash, never returned by the API |
| `role` | String | `USER` or `ADMIN` |
| `createdAt`, `updatedAt` | Date | Automatic |

### `retention_policies`

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `category` | String | Required, unique, stored uppercase |
| `retentionDays` | Number | Whole number, 1 to 3650 |
| `createdBy` | ObjectId | Reference to `users._id` (ADMIN) |
| `createdAt`, `updatedAt` | Date | Automatic |

### `records`

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `title`, `content` | String | Required |
| `category` | String | Matches a policy category |
| `policyId` | ObjectId | Reference to `retention_policies._id` |
| `createdBy` | ObjectId | Reference to `users._id` (USER) |
| `status` | String | `ACTIVE` or `ARCHIVED` |
| `retentionDays` | Number | Copied from the policy at creation |
| `expiresAt` | Date | Creation time + `retentionDays` (server time) |
| `archivedAt` | Date | `null` while ACTIVE |
| `createdAt`, `updatedAt` | Date | Automatic |

Index: `{ status: 1, expiresAt: 1 }` for the archive job.

Relationships: one user creates many records, one admin defines many policies, one policy applies to many records.

![Collections Diagram](docs/collections-diagram.svg)

## 7. Folder Structure

```text
Data Retention Policy/
├── Backend/
│   ├── config/        db.js
│   ├── controllers/   request and response handling
│   ├── middleware/    JWT and role checks
│   ├── models/        Mongoose schemas
│   ├── routes/        URL definitions
│   ├── services/      business rules and archive job
│   ├── .env.example
│   └── index.js
├── Frontend/
├── docs/              collections-diagram.svg
└── README.md
```

## 8. Run Locally

**Requirements:** Node.js 18+, a MongoDB Atlas database (or local MongoDB), Git.

```bash
git clone https://github.com/M-Umayhani/Data-Retention-policy.git
cd Data-Retention-policy/Backend
npm install
```

Create `Backend/.env` (copy `.env.example`):

```text
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
ADMIN_SECRET=a_private_code_for_admin_registration
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm start
```

Expected output: `MongoDB Connected: ...` and `Server running on port 5000`.

Frontend: _FRONTEND_RUN_STEPS_

If the database connection fails, add your IP address under **Atlas → Network Access**.

## 9. Live Links

| | URL |
|---|---|
| Frontend | _FRONTEND_URL_ |
| Backend | _BACKEND_URL_ |
| Repository | https://github.com/M-Umayhani/Data-Retention-policy |

## 10. Test Accounts

Register through the app or Postman. To create an admin, include `adminSecret` in the register request.