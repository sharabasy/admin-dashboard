# Actore Admin Dashboard

Admin dashboard for the Actore e-commerce platform — originally my graduation project, where I built the frontend. The original backend (dozens of microservices) went offline, so the project was revived end-to-end on a modern, fully free stack without changing the frontend's API, auth, or services code.

**Live demo:** https://actore-store.vercel.app/
**Backend API:** https://cella-admin-api.sharabasy.workers.dev

### Try it

| Email | Password |
|---|---|
| boodysharabas+demo@gmail.com | Demo@12345 |

This is a shared demo admin account with sample data — feel free to explore and edit. Please don't change its password; password-reset codes are sent to the owner's inbox.

## What it does

- Secure admin login with a full auth cycle: login, token refresh, forgot/change password with email OTP
- No public signup — new admins are added from inside the dashboard
- Product, category, order, customer, store, and driver management (full CRUD)
- In-app notifications stored in the database (list, unread count, mark as read)
- Reviews, payments, applications, and activity logs

## Tech stack

**Frontend (this repo)**
- React, Redux Toolkit, React Router
- Axios with interceptors (token attach + refresh flow)
- Bootstrap / custom CSS
- Deployed on Vercel

**Backend (separate repo)**
- Cloudflare Workers with Hono + TypeScript
- Cloudflare D1 (SQLite) database
- JWT access tokens (15 min) + rotating hashed refresh tokens (30 days)
- Passwords hashed with PBKDF2 (WebCrypto); OTP codes hashed with expiry and attempt limits
- 141 endpoints matching the original API contract (same routes, response envelope, and pagination), so the original frontend code works unchanged
- Contract-tested: 46/46 tests passing

## How the revival worked

The original system was ~41 Node.js microservices, each with its own MongoDB, connected by a NATS Streaming event bus and deployed on Kubernetes. Recreating that exactly was neither practical nor necessary. Instead, the original API contract was extracted from the frontend's service layer and the old backend code, then reimplemented as one modern backend behind the same endpoints and response shapes. The only frontend changes were pointing the API base URL at the new backend, stubbing the socket presence and push-notification modules (phase 2), and adding Vercel routing config.

## Running locally

```bash
npm install --legacy-peer-deps
npm start
```

The API base URL is set in `src/apis/AxiosInstance.js`.

## Roadmap

- Real-time presence (socket) and browser push notifications (FCM) with my own Firebase project
- Image uploads to object storage (Cloudflare R2)
- Transactional email for OTP and new-admin invites

## Author

Abdelrahman Ibrahim El Sharabasy — Frontend Engineer
GitHub: https://github.com/sharabasy
