# Store Rating Web Application

A full-stack web application that allows users to submit and view ratings (1–5) for stores
registered on the platform, with three roles: **System Administrator**, **Normal User**, and
**Store Owner**.

**Stack:** React (Vite) + Tailwind CSS · Express.js · PostgreSQL · Prisma ORM · JWT Auth · bcrypt

---

## 1. Project Structure

```
store-rating-app/
├── backend/                 Express + Prisma API
│   ├── prisma/
│   │   ├── schema.prisma    Prisma data model
│   │   └── migrations/      SQL migration (init)
│   ├── src/
│   │   ├── config/db.js     Prisma client singleton
│   │   ├── controllers/     Route handlers (business logic)
│   │   ├── middleware/      auth, validation, error handling
│   │   ├── routes/          Express routers per role/resource
│   │   ├── utils/           jwt, validators, response helpers
│   │   ├── seed.js          Dummy data seeder
│   │   └── index.js         App entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/                 React + Vite SPA
│   ├── src/
│   │   ├── api/axios.js      Axios instance with JWT interceptor
│   │   ├── context/AuthContext.jsx
│   │   ├── components/       Navbar, Sidebar, DataTable, Modal, etc.
│   │   ├── pages/             Login, Register, Dashboards, Profile, etc.
│   │   └── App.jsx            Route definitions + role-based guards
│   ├── .env.example
│   └── package.json
│
├── postman_collection.json   Importable Postman collection
├── API_DOCUMENTATION.md      Full REST API reference
└── README.md                  (this file)
```

## 2. Database Design (ER Diagram)

```
┌────────────────────┐        ┌────────────────────┐        ┌────────────────────┐
│        User         │        │        Store         │        │       Rating         │
├────────────────────┤        ├────────────────────┤        ├────────────────────┤
│ id            PK    │1      ∞│ id            PK    │1      ∞│ id            PK    │
│ name                 │◄───────│ ownerId       FK     │◄───────│ storeId       FK     │
│ email        UNIQUE  │        │ name                 │        │ userId        FK     │
│ password             │        │ email        UNIQUE  │        │ rating (1-5)         │
│ address              │        │ address              │        │ createdAt            │
│ role (ENUM)          │        │ createdAt            │        │ updatedAt            │
│ createdAt            │        │ updatedAt            │        └────────────────────┘
│ updatedAt            │        └────────────────────┘        UNIQUE(userId, storeId)
└────────────────────┘                                          ◄── also FK to User (1:∞)
        ▲
        │ 1:∞ (a User submits many Ratings)
        └─────────────────────────────────────────────────────────────┘
```

- `User.role` is an enum: `ADMIN`, `USER`, `STORE_OWNER`.
- `Store.ownerId` is an optional FK to `User` (must reference a `STORE_OWNER`); a store may
  exist with no owner assigned yet.
- `Rating` has a composite unique constraint on `(userId, storeId)` — **one user can rate one
  store only once** (subsequent submissions are updates, not new rows).
- Cascading deletes: deleting a `User` deletes their `Rating`s; deleting a `Store` deletes its
  `Rating`s; deleting a `Store`'s owner sets `ownerId` to `NULL` rather than deleting the store.

## 3. Prerequisites

- Node.js ≥ 18
- PostgreSQL ≥ 13 (running locally or via a managed service)
- npm

## 4. Backend Setup

```bash
cd backend
npm install

# Copy and edit environment variables
cp .env.example .env
# Set DATABASE_URL to your local Postgres connection string, and a strong JWT_SECRET

# Create the database (if it doesn't exist yet)
# e.g. psql -U postgres -c "CREATE DATABASE store_rating_db;"

# Generate Prisma client and apply the schema
npx prisma generate
npx prisma migrate dev --name init

# (Optional) Seed dummy data — admin, store owners, normal users, stores, ratings
npm run seed

# Start the dev server (http://localhost:5000)
npm run dev
```

Seeded login credentials (password for all: `Password@123`):

| Role        | Email                      |
|-------------|-----------------------------|
| Admin       | admin@storerating.com       |
| Store Owner | owner1@storerating.com      |
| Store Owner | owner2@storerating.com      |
| Normal User | user1@storerating.com       |

## 5. Frontend Setup

```bash
cd frontend
npm install

# Copy and edit environment variables
cp .env.example .env
# VITE_API_BASE_URL=http://localhost:5000/api

npm run dev
# App runs at http://localhost:5173
```

The Vite dev server also proxies `/api` to `http://localhost:5000` (see `vite.config.js`), so the
app works even without setting `VITE_API_BASE_URL` explicitly during local development.

## 6. Building for Production

```bash
# Backend
cd backend && npm start

# Frontend
cd frontend && npm run build && npm run preview
```

## 7. Key Design Notes

- **Authentication:** Single `/api/auth/login` endpoint for all roles. JWT is returned and
  stored in `localStorage`; an Axios interceptor attaches it to every request and redirects to
  `/login` on a `401`.
- **Authorization:** `authenticate` middleware verifies the JWT and loads the user;
  `authorize(...roles)` middleware restricts routes by role. Frontend `ProtectedRoute` mirrors
  this for route guarding in the SPA.
- **Validation:** `express-validator` enforces the same rules server-side that are mirrored
  client-side (`utils/passwordRules.js`) for fast feedback: Name 20–60 chars, Address ≤ 400
  chars, Password 8–16 chars with ≥1 uppercase and ≥1 special character, Email format, Rating
  integer 1–5.
- **API responses** follow a consistent envelope: `{ success, message, data?, meta?, errors? }`.
- **Error handling** is centralized in `middleware/errorHandler.js`, including translation of
  Prisma error codes (unique constraint, not found) into clean HTTP responses.
- **Tables** (Users, Stores, Ratings list views) support search/filter, column sorting, and
  pagination via shared `DataTable`, `SearchBar`, and `Pagination` components on the frontend,
  backed by query-param driven `WHERE`/`ORDER BY`/`skip`/`take` logic in the controllers.

## 8. API Documentation & Postman

See [`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md) for the full endpoint reference, and import
[`postman_collection.json`](./postman_collection.json) into Postman (set the `baseUrl` and
`token` collection variables) to try the API directly.
