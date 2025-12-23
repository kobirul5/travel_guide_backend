# Travel Guide App – Backend

Backend for a travel/porjoton guide platform: manages destinations, restaurants, hotels/posadas, tourist spots, beaches, bars, services, sponsors/ads, reviews, chat, and media uploads. Provides REST APIs, WebSocket messaging, file uploads (DigitalOcean Spaces/Cloudinary), email + OTP flows, and Stripe-ready hooks on MongoDB (Prisma).

Base URL for all REST routes: `/api/v1`

## Stack
- Node.js, Express, TypeScript
- Prisma ORM with MongoDB
- JWT auth, bcrypt password hashing
- WebSockets (`ws`) for chat + audio/video call signaling
- File uploads via DigitalOcean Spaces + Cloudinary
- Stripe SDK ready for payments/webhooks
- Nodemailer for OTP/reset flows

## Features
- Auth: login/logout, password change, forgot/reset via OTP, email verification, account delete.
- Users: register, profile fetch/update, profile picture upload, admin delete.
- Travel content: restaurants (`/restourants`), hotels/posadas, tourist spots, beaches, bars, fashions, services, articles, sponsors, advertisements, banners.
- Reviews: create/list/approve/delete across entities.
- Chat: REST for persistence + WebSocket realtime messaging, unread counts, message list, audio/video call signaling.
- File uploads: single/multiple uploads, delete single/multiple objects.
- Dashboard/global: visitor stats, global settings fetch.

## Project structure
- `src/server.ts` – bootstraps HTTP + WebSocket server.
- `src/app.ts` – Express app, global middlewares, route mounting.
- `src/app/routes` – API route wiring (per-module routers).
- `src/app/modules/**` – domain modules (controllers, services, validation).
- `src/helpars` – shared helpers (file upload, JWT, websocket setup, etc.).
- `src/shared` – Prisma client, Stripe wrapper, utilities.
- `prisma/schema.prisma` – MongoDB data models.

## Getting started
1) Install deps  
```bash
npm install
# or bun install
```

2) Copy env template and fill real values (do NOT commit secrets)  
```bash
cp env.example .env
```

3) Generate Prisma client  
```bash
npm run postinstall  # or: npx prisma generate
```

4) Run dev server  
```bash
npm run dev
# API: http://localhost:5000/api/v1
# WS : ws://localhost:5000
```

5) Build & start (production)  
```bash
npm run build
npm start
```

## Environment variables
See `env.example` for the full list. Key values:
- `DATABASE_URL` – MongoDB connection string.
- `PORT`, `NODE_ENV`.
- `BCRYPT_SALT_ROUNDS`, `JWT_SECRET`, `EXPIRES_IN`, refresh + reset secrets.
- `EMAIL`, `APP_PASS` – SMTP/app password for OTP/reset.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`.
- `DO_SPACE_*` – DigitalOcean Spaces endpoint/keys/bucket.
- `CLOUDINARY_*` – Cloudinary credentials.
- `RESET_PASS_LINK` – frontend reset URL.

## Routes overview
All routes are under `/api/v1`.
- `/auth` – login, logout, change-password, forgot-password, resend-otp, verify-otp, reset-password, delete-account, email-verification-otp, verify-email.
- `/users` – register, get-me, update-profile, profile-picture, all-users, delete/:id (admin).
- `/restourants` – create/update/delete/list/detail.
- `/hotels` – list all/posadas/hotels, create/update/delete, single.
- `/touristSpots` – create/update/delete, list, detail.
- `/services` – create/update/delete, list, by-category, detail.
- `/reviews` – create, list, by reviewer type/id, approve (admin), delete.
- `/sponsors`, `/advertisements`, `/fashions`, `/beaches`, `/bars`, `/article`, `/banner` – CRUD per module.
- `/file-uploads` – upload single/multiple, delete single/multiple.
- `/chat` – CRUD for messages + image upload.
- `/dashboard` – stats, visitor track.
- `/global` – fetch global settings, get single.

See `postman_collection.json` for ready-to-import requests.

## WebSocket events (high level)
- `authenticate` with JWT -> sets user online.
- `message`, `fetchChats`, `unReadMessages`, `messageList` for messaging.
- Call signaling: `callUser`, `answerCall`, `iceCandidate`, `disconnectCall`.

## Deployment tips (public repo)
- Keep `.env` private; `.gitignore` already excludes it. Use secrets in your hosting platform (Vercel/Render/Fly/Heroku).
- Rotate any keys that may have been used locally before making the repo public.
- Configure CORS/allowed origins at the proxy/load balancer if needed.
- For Vercel, `vercel.json` is present; use `npm run build` + serverless adapter if required.

## Testing
No automated tests provided. Basic smoke check:
- Run `npm run dev` and hit `GET /api/v1/` -> should return “The server is running!”.
- Import `postman_collection.json` and exercise auth + CRUD flows.

## Postman
Import `postman_collection.json`, set `baseUrl` and `token` variables, and start hitting endpoints.
