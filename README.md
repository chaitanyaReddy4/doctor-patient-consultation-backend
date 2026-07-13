# 🏥 Doctor–Patient Consultation API

A production-quality REST API backend for a healthcare consultation platform, built with **Node.js**, **Express**, **MySQL**, **Prisma ORM**, and **JWT authentication**.

---

## 📋 Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (LTS ≥ 18) |
| Framework | Express.js |
| Database | MySQL 8 (local, port 3306) |
| ORM | Prisma (provider: mysql) |
| Auth | JWT (jsonwebtoken) + bcrypt |
| Validation | express-validator |
| Security | helmet, cors |
| Logging | morgan |
| Dev | nodemon, dotenv |

---

## 🗂️ Project Structure

```
src/
├── controllers/
│   ├── auth.controller.js         # register, login, getProfile
│   ├── doctor.controller.js       # listDoctors, getDoctorById
│   ├── consultation.controller.js # CRUD + status transitions
│   └── message.controller.js      # sendMessage, getMessages
├── routes/
│   ├── auth.routes.js
│   ├── doctor.routes.js
│   └── consultation.routes.js     # includes nested /messages routes
├── services/                      # (reserved for future service layer)
├── middleware/
│   ├── auth.middleware.js         # JWT verification → req.user
│   ├── role.middleware.js         # requireRole('PATIENT'|'DOCTOR')
│   ├── error.middleware.js        # centralized error handler
│   └── validate.middleware.js     # express-validator result handler
├── validators/
│   ├── auth.validators.js
│   ├── consultation.validators.js
│   └── message.validators.js
├── utils/
│   ├── ApiError.js                # custom error class
│   ├── ApiResponse.js             # sendSuccess / sendError helpers
│   └── asyncHandler.js            # wraps async controllers
├── config/
│   └── db.js                      # Prisma singleton + connectDB()
├── app.js                         # Express app setup
└── server.js                      # entry point + graceful shutdown
prisma/
├── schema.prisma                  # DB schema (MySQL)
└── seed.js                        # sample data
.env.example                       # environment variable template
postman_collection.json            # Postman collection (all endpoints)
```

---

## ⚙️ Setup Instructions

### 1. Prerequisites

- Node.js ≥ 18 installed (`node -v`)
- MySQL 8 running locally on port 3306 (`mysql --version`)
- Git installed

### 2. Clone & Install Dependencies

```bash
# Navigate to the project directory
cd "Backened intern pro"

# Install all dependencies
npm install

# Generate Prisma client
npx prisma generate
```

### 3. Create the MySQL Database

Prisma does **not** auto-create the database in MySQL (it creates tables only). You must create it first:

```bash
# Open MySQL CLI
mysql -u root -p

# Inside MySQL shell:
CREATE DATABASE consultation_db;
SHOW DATABASES;  -- verify it appears
EXIT;
```

### 4. Configure Environment Variables

```bash
# Copy the example file
copy .env.example .env      # Windows
# cp .env.example .env      # macOS/Linux

# Edit .env with your actual MySQL credentials
```

`.env` should look like:
```env
DATABASE_URL="mysql://root:yourpassword@localhost:3306/consultation_db"
JWT_SECRET="replace-with-a-long-random-secret-string"
PORT=5000
```

> ⚠️ **Never commit `.env` to version control.**

### 5. Run Database Migration

This creates all the tables in MySQL:

```bash
npm run db:migrate
# Or: npx prisma migrate dev --name init
```

Expected output: `✔ Generated Prisma Client` and migration applied successfully.

### 6. Seed Sample Data

```bash
npm run db:seed
# Or: npx prisma db seed
```

This creates **5 accounts** (see credentials below).

### 7. Start the Development Server

```bash
npm run dev
```

Server starts at: **http://localhost:5000**

---

## 🔐 Seed Credentials

> All seed accounts use password: **`Password123!`**

| Name | Email | Role | Specialization |
|---|---|---|---|
| Dr. Alice Smith | dr.smith@example.com | DOCTOR | Cardiology |
| Dr. Bob Jones | dr.jones@example.com | DOCTOR | Neurology |
| Dr. Priya Patel | dr.patel@example.com | DOCTOR | General Practice |
| Alice Patient | alice@example.com | PATIENT | — |
| Bob Patient | bob@example.com | PATIENT | — |

---

## 🗄️ ER Diagram

```mermaid
erDiagram
    User {
        int id PK
        string name
        string email UK
        string password
        enum role "PATIENT | DOCTOR"
        datetime createdAt
        datetime updatedAt
    }
    DoctorProfile {
        int id PK
        int userId UK, FK
        string specialization
        int yearsOfExperience
    }
    Consultation {
        int id PK
        int patientId FK
        int doctorId FK
        enum status "PENDING | ACTIVE | COMPLETED"
        datetime createdAt
        datetime updatedAt
    }
    Message {
        int id PK
        int consultationId FK
        int senderId FK
        text message
        datetime createdAt
    }

    User ||--o| DoctorProfile : "has (DOCTOR only)"
    User ||--o{ Consultation : "creates as patient"
    User ||--o{ Consultation : "receives as doctor"
    Consultation ||--o{ Message : "contains"
    User ||--o{ Message : "sends"
```

---

## 📡 API Documentation

### Response Format

**Success:**
```json
{
  "success": true,
  "message": "Human-readable message",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description",
  "errors": [{ "field": "email", "message": "Invalid email" }]
}
```

---

### Auth Endpoints

#### `POST /auth/register`
Register a new user account.

| Property | Value |
|---|---|
| Auth | ❌ Public |
| Role | Any |

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "role": "PATIENT",
  "specialization": "Cardiology",
  "yearsOfExperience": 5
}
```
> `specialization` and `yearsOfExperience` are optional, only used when `role=DOCTOR`.

**Responses:**
| Code | Meaning |
|---|---|
| 201 | Account created |
| 400 | Validation error (missing/invalid fields) |
| 409 | Email already registered |

---

#### `POST /auth/login`
Authenticate and receive a JWT token.

| Property | Value |
|---|---|
| Auth | ❌ Public |

**Request Body:**
```json
{ "email": "alice@example.com", "password": "Password123!" }
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGci...",
    "user": { "id": 4, "name": "Alice Patient", "email": "alice@example.com", "role": "PATIENT" }
  }
}
```

| Code | Meaning |
|---|---|
| 200 | Login successful, token returned |
| 400 | Validation error |
| 401 | Invalid email or password |

---

#### `GET /profile`
Get the logged-in user's own profile.

| Property | Value |
|---|---|
| Auth | ✅ Bearer token |

**Success Response (200) — DOCTOR:**
```json
{
  "success": true,
  "data": {
    "id": 1, "name": "Dr. Alice Smith", "role": "DOCTOR",
    "doctorProfile": { "specialization": "Cardiology", "yearsOfExperience": 12 }
  }
}
```

| Code | Meaning |
|---|---|
| 200 | Profile returned |
| 401 | Missing/invalid token |

---

### Doctors Endpoints

#### `GET /doctors`
List all doctors with their profiles.

| Property | Value |
|---|---|
| Auth | ❌ Public |

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    { "id": 1, "name": "Dr. Alice Smith", "doctorProfile": { "specialization": "Cardiology", "yearsOfExperience": 12 } }
  ]
}
```

---

#### `GET /doctors/:id`
Get a single doctor by ID.

| Property | Value |
|---|---|
| Auth | ❌ Public |

| Code | Meaning |
|---|---|
| 200 | Doctor found |
| 404 | Doctor not found or user is not a doctor |

---

### Consultations Endpoints

#### `POST /consultations`
Create a consultation request.

| Property | Value |
|---|---|
| Auth | ✅ Bearer token |
| Role | **PATIENT only** |

**Request Body:**
```json
{ "doctorId": 1 }
```

| Code | Meaning |
|---|---|
| 201 | Consultation created (status=PENDING) |
| 400 | Validation error |
| 403 | Caller is a DOCTOR (forbidden) |
| 404 | Doctor with given ID not found |

---

#### `GET /consultations`
List consultations for the logged-in user (paginated).

| Property | Value |
|---|---|
| Auth | ✅ Bearer token |
| Role | PATIENT or DOCTOR |

**Query Params:** `?page=1&limit=10`

| Code | Meaning |
|---|---|
| 200 | Paginated list returned |

---

#### `GET /consultations/:id`
Get a single consultation.

| Property | Value |
|---|---|
| Auth | ✅ Bearer token |
| Role | Assigned patient or doctor only |

| Code | Meaning |
|---|---|
| 200 | Consultation returned |
| 403 | Not assigned to this consultation |
| 404 | Consultation not found |

---

#### `PATCH /consultations/:id/status`
Update consultation status.

| Property | Value |
|---|---|
| Auth | ✅ Bearer token |
| Role | **DOCTOR only** (must be the assigned doctor) |

**Request Body:**
```json
{ "status": "ACTIVE" }
```

**Valid Transitions:**
```
PENDING → ACTIVE → COMPLETED
```
No skipping, no reverting, no changes after COMPLETED.

| Code | Meaning |
|---|---|
| 200 | Status updated |
| 400 | Invalid transition or already COMPLETED |
| 403 | Not the assigned doctor |
| 404 | Consultation not found |

---

### Messages Endpoints

#### `POST /consultations/:id/messages`
Send a message in a consultation.

| Property | Value |
|---|---|
| Auth | ✅ Bearer token |
| Role | Assigned patient or doctor only |
| Constraint | Consultation must be **ACTIVE** |

**Request Body:**
```json
{ "message": "I have been experiencing chest pain for 3 days." }
```

| Code | Meaning |
|---|---|
| 201 | Message sent |
| 400 | Consultation is not ACTIVE |
| 403 | Not assigned to this consultation |
| 404 | Consultation not found |

---

#### `GET /consultations/:id/messages`
Get messages for a consultation (chronological, paginated).

| Property | Value |
|---|---|
| Auth | ✅ Bearer token |
| Role | Assigned patient or doctor only |

**Query Params:** `?page=1&limit=10`

**Response includes** sender `name` and `role` in each message.

| Code | Meaning |
|---|---|
| 200 | Paginated messages returned |
| 403 | Not assigned |
| 404 | Consultation not found |

---

## 🧪 Sample cURL Commands

```bash
BASE="http://localhost:5000"

# 1. Register a patient
curl -s -X POST "$BASE/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Password123!","role":"PATIENT"}' | jq .

# 2. Login (save token)
TOKEN=$(curl -s -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"Password123!"}' | jq -r '.data.token')
echo "Patient token: $TOKEN"

# 3. Get profile
curl -s "$BASE/profile" -H "Authorization: Bearer $TOKEN" | jq .

# 4. List doctors
curl -s "$BASE/doctors" | jq .

# 5. Create consultation (as patient — use patient token)
curl -s -X POST "$BASE/consultations" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"doctorId":1}' | jq .

# 6. Login as doctor
DOCTOR_TOKEN=$(curl -s -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"dr.smith@example.com","password":"Password123!"}' | jq -r '.data.token')

# 7. Activate consultation (PENDING → ACTIVE)
curl -s -X PATCH "$BASE/consultations/1/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -d '{"status":"ACTIVE"}' | jq .

# 8. Send a message (as patient)
curl -s -X POST "$BASE/consultations/1/messages" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"message":"Hello doctor, I have chest pain."}' | jq .

# 9. Get messages
curl -s "$BASE/consultations/1/messages?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN" | jq .

# 10. Complete consultation (ACTIVE → COMPLETED)
curl -s -X PATCH "$BASE/consultations/1/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DOCTOR_TOKEN" \
  -d '{"status":"COMPLETED"}' | jq .
```

---

## 🔒 Security Notes

- `helmet` sets security HTTP headers.
- `cors` allows configurable cross-origin access (set `CORS_ORIGIN` in `.env` for production).
- Passwords are hashed with bcrypt (10 salt rounds) and **never** appear in any response.
- JWT payload contains only `{ userId, role }` — roles are never trusted from the client on protected routes.
- Token expiry: **7 days**.

---

## 📌 Assumptions Made

1. **Doctor profile at registration** — `specialization` and `yearsOfExperience` can be optionally provided during DOCTOR registration. Defaults to `"Not specified"` / `0` if omitted, and can be updated later.

2. **Cascade deletes**:
   - Deleting a `User` cascades to `DoctorProfile` and `Message` (as sender).
   - Deleting a `User` (as patient) cascades to their `Consultation` records.
   - Deleting a `User` (as doctor) does **not** cascade to consultations — records are preserved for the patient's medical history.

3. **Doctors endpoint is public** — browsing available doctors doesn't require login (realistic for a healthcare marketplace).

4. **Pagination defaults**: `page=1`, `limit=10`, max `limit=100`.

5. **Single active consultation per patient+doctor pair** — not enforced. Multiple pending consultations with the same doctor are allowed (common in real systems with queues).

6. **Message length** — capped at 5,000 characters per message.

7. **CORS** — defaults to `*` in development. Set `CORS_ORIGIN` in `.env` for production.

---

## 🛠️ Useful Commands

```bash
npm run dev           # Start dev server with nodemon
npm run start         # Start production server
npm run db:migrate    # Run pending migrations
npm run db:seed       # Seed sample data
npm run db:studio     # Open Prisma Studio (visual DB browser)
npm run db:reset      # Reset DB and re-migrate (⚠️ destroys all data)
npx prisma generate   # Regenerate Prisma client after schema changes
```
