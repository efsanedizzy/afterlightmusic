# Afterlight Music — Vercel Edition

Independent music upload and listening platform built with Next.js.

## Required Vercel services

1. **Vercel Blob** (public store) for audio files.
2. **Neon Postgres** from Vercel Marketplace for track metadata.

Connecting them to the Vercel project creates `BLOB_READ_WRITE_TOKEN` and
`DATABASE_URL`. Redeploy after both variables are available. The `tracks` table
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
and Neon, then redeploy.
