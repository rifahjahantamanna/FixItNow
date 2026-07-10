# FixItNow 🔧
**A Home Service Marketplace Backend API**

FixItNow is a backend API for a home services marketplace where customers can browse services, book qualified technicians, and leave reviews — while technicians manage their profiles, availability, and job bookings, and admins oversee the platform.

---

## 🚀 Live Links

| Item | Link |
|------|------|
| **Live API** | https://fixitnow-mcum.onrender.com |
| **API Documentation (Postman)** | https://documenter.getpostman.com/view/55440205/2sBY4LR2RJ |
| **GitHub Repository** | https://github.com/rifahjahantamanna/FixItNow.git |
| **Demo Video** | https://www.loom.com/share/1fbd165a998b49bfa230c022f70e561f |

> ⚠️ **Note:** This is deployed on Render's free tier, which spins down after ~15 minutes of inactivity. The first request after idle time may take 30–60 seconds to respond while the server wakes up.

---

## 🔑 Admin Credentials

```
Email    : admin@fixitnow.com
Password : Admin@123
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js + Express | REST API framework |
| TypeScript | Type safety |
| PostgreSQL (Neon) | Database |
| Prisma ORM | Database access layer |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| SSLCommerz | Payment gateway integration |
| Render | Deployment |

---

## 👥 Roles & Permissions

| Role | Key Permissions |
|------|------------------|
| **Customer** | Browse services, book technicians, make payments, track bookings, leave reviews |
| **Technician** | Manage profile & availability, accept/decline bookings, update job status |
| **Admin** | Manage users (ban/unban), view all bookings, manage service categories |

Users select their role during registration (`CUSTOMER` or `TECHNICIAN` only — admin accounts are provisioned separately, not self-registered).

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register a new customer or technician |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | Authenticated | Get current logged-in user |

### Services & Technicians (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/services` | Browse services (filter by category, price, search; paginated) |
| GET | `/api/technicians` | Browse technicians (filter by skill; paginated) |
| GET | `/api/technicians/:id` | Get a technician's profile, services, and reviews |
| GET | `/api/categories` | Get all service categories |

### Bookings (Customer / Technician)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/bookings` | Customer | Create a new booking |
| GET | `/api/bookings` | Customer / Technician | Get your own bookings |
| GET | `/api/bookings/:id` | Owner only | Get booking details |

### Technician Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | `/api/technician/profile` | Update bio, skills, experience, hourly rate |
| POST | `/api/technician/availability` | Add an availability time slot |
| GET | `/api/technician/availability` | Get your own availability slots |
| PATCH | `/api/technician/bookings/:id` | Update booking status (accept/decline/progress/complete) |

### Payments (SSLCommerz)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create` | Create a payment session for an accepted booking |
| POST | `/api/payments/confirm` | Manually confirm/validate a transaction by `val_id` |
| POST | `/api/payments/success` `/fail` `/cancel` | SSLCommerz redirect callbacks |
| POST | `/api/payments/ipn` | SSLCommerz server-to-server payment notification |
| GET | `/api/payments` | Get your own payment history |
| GET | `/api/payments/:id` | Get payment details |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/reviews` | Leave a review on a **completed** booking (one per booking) |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | View all users |
| PATCH | `/api/admin/users/:id` | Ban/unban a user |
| GET | `/api/admin/bookings` | View all bookings on the platform |
| GET | `/api/admin/categories` | View all categories |
| POST | `/api/admin/categories` | Create a new service category |

---

## 🔄 Booking Status Flow

Booking status transitions are enforced server-side via a state machine — a booking can only move to specific next statuses depending on its current one:

```
REQUESTED → ACCEPTED → PAID → IN_PROGRESS → COMPLETED
     ↓
  DECLINED
```

- Only the **assigned technician** can move a booking from `REQUESTED` to `ACCEPTED`/`DECLINED`.
- A booking **cannot** move to `IN_PROGRESS` until payment is confirmed (`PAID`) — this is enforced even if requested directly via the API.
- Only a **completed** booking can be reviewed, and only once.

---

## ⚙️ Local Setup

1. Clone the repo and install dependencies:
   ```bash
   git clone <your-repo-url>
   cd fixitnow-backend
   npm install
   ```

2. Create a `.env` file in the project root:
   ```env
   DATABASE_URL="your-postgres-pooled-connection-string"
   DIRECT_URL="your-postgres-direct-connection-string"
   PORT=5000
   JWT_SECRET="your-random-secret"
   SSLCZ_STORE_ID="your-sslcommerz-sandbox-store-id"
   SSLCZ_STORE_PASSWORD="your-sslcommerz-sandbox-store-password"
   SSLCZ_IS_LIVE=false
   BACKEND_URL="http://localhost:5000"
   ```

3. Run migrations and seed the database:
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

4. Start the dev server:
   ```bash
   npm run dev
   ```

5. Server runs at `http://localhost:5000` — confirm with `GET /health`.

---

## 🧱 Error Response Format

All errors follow a consistent structure across the entire API:
```json
{
  "success": false,
  "message": "Human-readable error message",
  "errorDetails": null
}
```

Validation errors include field-level detail:
```json
{
  "success": false,
  "message": "Validation failed",
  "errorDetails": [
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

All successful responses follow:
```json
{
  "success": true,
  "message": "Human-readable success message",
  "data": { }
}
```

---

## 💳 Payment Integration Notes

- Payments are processed via **SSLCommerz's sandbox environment** — no real transactions occur.
- A payment can only be created for a booking with status `ACCEPTED`.
- On completion, the server independently **re-verifies the transaction with SSLCommerz's validation API** (rather than trusting the client/redirect), then atomically updates both the `Payment` and `Booking` records in a single database transaction.

---

## 📋 Seed Data (for testing)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@fixitnow.com | Admin@123 |
| Technician | tech1@fixitnow.com | Tech@123 |

Categories (Plumbing, Electrical, Cleaning, Painting) and a sample service ("Leak Repair") are seeded automatically.
