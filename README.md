# Afterlight Music — Vercel Edition

Independent music upload and listening platform built with Next.js.

## Required Vercel services

1. **Vercel Blob** (public store) for audio files.
2. **Neon Postgres** from Vercel Marketplace for track metadata.
3. A private `SESSION_SECRET` environment variable for signed wallet sessions.

Connecting them to the Vercel project creates `BLOB_READ_WRITE_TOKEN` and
`DATABASE_URL`. Generate `SESSION_SECRET` with
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
Redeploy after all three variables are available. The `tracks` table
is created automatically on the first request.

## Local development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and add development credentials if you want
uploads and the track list to work locally.

## Deploy

Push this directory to GitHub, import the repository into Vercel, connect Blob
and Neon, add `SESSION_SECRET`, then redeploy.

## Aptos accounts

The app uses the official Aptos Wallet Adapter and Sign in with Aptos (SIWA).
An authenticated Aptos wallet is required before Blob issues an upload token.
Each new track is stored with its verified creator wallet address.
