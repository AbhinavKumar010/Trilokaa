# Trilokaa

Trilokaa is a React/Vite video-sharing app backed by an Express, MongoDB, and Mongoose API.

## Requirements

- Node.js 20.19 or newer (or Node.js 22.12 or newer)
- MongoDB (local or hosted)

## Run locally

1. Copy `Trilokaa_Backend/.env.example` to `Trilokaa_Backend/.env` and set `MONGO_URI` and a private `JWT_SECRET`.
2. In a terminal:

   ```powershell
   Set-Location Trilokaa_Backend
   npm install
   npm run dev
   ```

3. In a second terminal:

   ```powershell
   Set-Location Trilokaa
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

The local Vite proxy forwards `/api` and `/uploads` to `http://localhost:5000`. To use another API host, set `VITE_API_URL` to its origin without a trailing slash.

## Verify

Run `npm run lint` and `npm run build` in `Trilokaa`. Run `npm test` in `Trilokaa_Backend` for API health and unknown-route smoke checks. The backend exposes `GET /api/health`; it returns `503` until MongoDB is connected.

## Production configuration

Configure these values in the hosting providers rather than committing `.env` files:

- Backend: `NODE_ENV=production`, `MONGO_URI`, a long random `JWT_SECRET`, `CLIENT_URL`, `S3_BUCKET`, `S3_PUBLIC_URL`, `S3_REGION`, and `PORT` if required by the host.
- Frontend: `VITE_API_URL` set to the backend origin. Rebuild the frontend after changing it.

Production video uploads require an S3-compatible bucket so files survive app restarts and redeploys. Use `S3_ENDPOINT` for providers such as Cloudflare R2 and configure `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` or a host IAM role. Set the bucket's public/CDN URL as `S3_PUBLIC_URL` and configure its read-access and CORS policy. Local development continues to store uploads under `Trilokaa_Backend/uploads`.

## Current scope

The API supports accounts, public video and channel search, channel management, subscriptions, video uploads and reactions, comments and replies, playlists, watch history, Watch later, and basic channel analytics. Revenue and audience-demographic analytics are not available because the app does not collect those data.

## API routes

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/videos`, `GET /api/videos/:id`, `POST /api/videos`, `POST /api/videos/:id/like`, `POST /api/videos/:id/dislike`
- `GET /api/channels/search`, `GET|POST /api/channels`, `GET /api/channels/:id/analytics`, `PUT|DELETE /api/channels/:id`
- `GET /api/users/:id`, `GET /api/users/:id/videos`, `PUT /api/users/profile`, `GET /api/users/library`, `GET /api/users/subscriptions`, `POST|DELETE /api/users/watch-later/:videoId`
- `GET /api/subscriptions/feed`, `GET /api/subscriptions/check/:id`, `POST /api/subscriptions/:id`
- `GET /api/comments/video/:videoId`, `POST /api/comments`, `POST /api/comments/:id/replies`, `POST /api/comments/:id/like`
- `GET|POST /api/playlists`, `POST /api/playlists/:id/videos`, `DELETE /api/playlists/:id`
