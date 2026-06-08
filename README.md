# The Reset — 30 Day Detox Tracker

A calm, mobile-first web app for tracking a 30-day detox journey. Built with Next.js, Supabase, and Tailwind CSS.

## Features

- **Daily Check-ins** — Track 4 habits: no sugar, no alcohol, moved body, slept well (Yes/Partial/No)
- **30-Day Calendar** — Color-coded grid showing your progress at a glance
- **Journal** — Optional daily reflections tied to each check-in
- **Stats** — Overall score, streak tracking, per-habit breakdowns
- **Email Notifications** — Daily reminders, re-engagement after 2 missed days, Day 30 completion summary
- **Auth** — Email/password via Supabase Auth with RLS-protected data

## Setup

### 1. Supabase

Create a project at [supabase.com](https://supabase.com), then run `supabase/schema.sql` in the SQL Editor.

### 2. Resend

Get an API key at [resend.com](https://resend.com). The free tier works with `onboarding@resend.dev` as sender.

### 3. Environment Variables

```bash
cp .env.local.example .env.local
```

Fill in your Supabase URL, anon key, service role key, Resend API key, and cron secret.

### 4. Run

```bash
npm install
npm run dev
```

### 5. Deploy

Import to [Vercel](https://vercel.com), add environment variables, and deploy. The `vercel.json` configures cron jobs for email notifications.

## Tech Stack

- **Next.js 14** (App Router)
- **Supabase** (Auth + Postgres + RLS)
- **Tailwind CSS** (sage/sand/warm palette)
- **Resend** (transactional email)
- **Vercel** (hosting + cron)
