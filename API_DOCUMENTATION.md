# API Documentation — Store Rating Web Application

Base URL (local dev): `http://localhost:5000/api`

All responses use the envelope:
```json
{ "success": true, "message": "...", "data": { ... }, "meta": { ... } }
```
Errors:
```json
{ "success": false, "message": "...", "errors": [ { "field": "email", "message": "..." } ] }
```

Authenticated routes require header: `Authorization: Bearer <token>`

---

## Auth (`/api/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register a Normal User. Body: `name, email, address, password` |
| POST | `/login` | Public | Login for any role. Body: `email, password`. Returns `{ user, token }` |
| POST | `/logout` | Authenticated | Stateless logout (client discards token) |
| GET  | `/me` | Authenticated | Get current logged-in user |
| PUT  | `/change-password` | Authenticated | Body: `currentPassword, newPassword` |

## Admin (`/api/admin`) — role: `ADMIN`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | `{ totalUsers, totalStores, totalRatings }` |
| POST | `/users` | Create a user of any role. Body: `name, email, address, password, role` |
| GET | `/users` | List users. Query: `name, email, address, role, sortBy, sortOrder, page, limit` |
| GET | `/users/:id` | User detail (includes `storeRating` if role is `STORE_OWNER`) |
| DELETE | `/users/:id` | Delete a user |
| POST | `/stores` | Create a store. Body: `name, email, address, ownerId?` |
| GET | `/stores` | List stores with `averageRating`. Query: `name, email, address, sortBy, sortOrder, page, limit` |

## Normal User (`/api/user`) — role: `USER`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/stores` | List stores with `averageRating` + `myRating`. Query: `name, address, sortBy, sortOrder, page, limit` |
| POST | `/stores/:storeId/ratings` | Submit a new rating. Body: `rating` (1-5) |
| PUT | `/stores/:storeId/ratings` | Update an existing rating. Body: `rating` (1-5) |

## Store Owner (`/api/store-owner`) — role: `STORE_OWNER`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | `{ store, averageRating, totalRatings, raters: [{ userId, name, email, rating, date }] }` |

## Validation Rules

| Field | Rule |
|---|---|
| Name | 20–60 characters |
| Address | Max 400 characters |
| Email | Standard email format |
| Password | 8–16 characters, ≥1 uppercase letter, ≥1 special character |
| Rating | Integer, 1–5 |

## Sample Requests

**Login**
```http
POST /api/auth/login
Content-Type: application/json

{ "email": "admin@storerating.com", "password": "Password@123" }
```

**Submit a rating**
```http
POST /api/user/stores/1/ratings
Authorization: Bearer <token>
Content-Type: application/json

{ "rating": 5 }
```

**List stores with filters/sort/pagination (Admin)**
```http
GET /api/admin/stores?name=mart&sortBy=name&sortOrder=asc&page=1&limit=10
Authorization: Bearer <token>
```
