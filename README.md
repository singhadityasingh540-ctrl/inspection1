# Inspection Activity Manager

A production-ready Vite + React app for inspections, activities, profile management, photo uploads, and Excel export.

## Quick start

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Environment variables

Create a `.env` file if you want to override the built-in Supabase values:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_publishable_key
```

## Vercel

Use:
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

## Supabase setup

Open the app and copy the SQL from the **Setup** tab into Supabase SQL Editor.
