# Actore Admin Dashboard

Admin dashboard for the Actore e-commerce platform — originally my graduation project, where I built the frontend. The original backend (dozens of microservices) went offline, so the project was revived end-to-end on a modern, fully free stack without changing the frontend's API, auth, or services code.

**Live demo:** https://actore-store.vercel.app/
**Backend API:** https://cella-admin-api.sharabasy.workers.dev

### Try it

The demo login is shown on the login page — just click "Fill demo login", then LOG IN. Or use it directly:

| Email | Password |
|---|---|
| boodysharabas+demo@gmail.com | Demo@12345 |

This is a shared demo admin account with sample data — feel free to explore and edit. Please don't change its password; password-reset codes are sent to the owner's inbox.

## What it does

- Secure admin login with a full auth cycle: login, token refresh, forgot/change password with email OTP (sent via Brevo)
- No public signup — new admins are added from inside the dashboard and receive a temporary password by email
- Product, category, order, customer, store, and driver management (full CRUD), including image uploads
- Realtime online/offline presence over WebSocket — admin status updates live without refreshing
- Notifications center with per-admin read state and unread badge; state changes (driver, customer, product, store, payment method) notify the other admins
- Browser push notifications via the standard Web Push protocol (VAPID) — no Firebase; notifications arrive even when the dashboard tab is closed
- Reviews, payments, applications, and activity logs

## Tech stack

**Frontend (this repo)**
- React, Redux Toolkit, React Router
- Axios with interceptors (token attach + refresh flow)
- Bootstrap / SCSS
- Native WebSocket presence client with the original socket interface (`src/Socket.js`)
- Web Push service worker (`public/push-sw.js`) + subscription flow (`src/PushNotification.js`)
- Deployed on Vercel

**Backend (separate repo: [actore-admin-api](https://github.com/sharabasy/actore-admin-api))**
- Cloudflare Workers with Hono + TypeScript
- Cloudflare D1 (SQLite) database; realtime presence on a Durable Object
- JWT access tokens (15 min) + hashed refresh tokens (30 days)
- Passwords hashed with PBKDF2 (WebCrypto); OTP codes hashed with expiry and attempt limits, emailed via Brevo
- Image uploads stored in a D1 `files` table (5MB cap), served through the original file-manager contract
- CORS locked to the dashboard origin (plus localhost for development)
- 141 endpoints matching the original API contract (same routes, response envelope, and pagination), so the original frontend code works unchanged
- Contract-tested: 90/90 tests passing

## How the revival worked

The original system was ~41 Node.js microservices, each with its own MongoDB, connected by a NATS Streaming event bus and deployed on Kubernetes. Recreating that exactly was neither practical nor necessary. Instead, the original API contract was extracted from the frontend's service layer and the old backend code, then reimplemented as one modern backend behind the same endpoints and response shapes. The only frontend changes were pointing the API base URL at the new backend, replacing the socket module with a native-WebSocket presence client, replacing the Firebase push module with standard Web Push (VAPID), and adding Vercel routing config.

## Running locally

```bash
npm install --legacy-peer-deps
npm start
```

The API base URL is set in `src/apis/AxiosInstance.js`.

## Roadmap

- Image uploads to object storage (Cloudflare R2) instead of the D1 files table
- Periodic cleanup of expired refresh tokens

## Author

Abdelrahman Ibrahim El Sharabasy — Frontend Engineer
GitHub: https://github.com/sharabasy
