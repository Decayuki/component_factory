# AI Component Factory

Full-stack application to search, generate, and store reusable code components using AI (OpenAI/Claude).

## Features

- **Search**: Find existing components by name or keywords.
- **AI Generation**: Generate new components using ChatGPT or Claude if they don't exist.
- **Component Library**: View detailed workflows, code variants (React, Next.js, Express, Supabase), and notes.
- **Admin Dashboard**: Manage components (Create, Delete).

## Tech Stack

- **Frontend**: Next.js (App Router), React, Tailwind CSS, ShadCN UI.
- **Backend**: Next.js API Routes.
- **Database**: Supabase (PostgreSQL).
- **AI**: OpenAI API, Anthropic API.

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Copy `.env.example` to `.env.local` and fill in your keys:
   ```bash
   cp .env.example .env.local
   ```
   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`: From your Supabase project.
   - `SUPABASE_SERVICE_ROLE_KEY`: From Supabase (Project Settings > API). Required for Admin/AI writes.
   - `OPENAI_API_KEY`: Your OpenAI API Key.
   - `ANTHROPIC_API_KEY`: Your Anthropic API Key.

3. **Database Setup**
   - Go to your Supabase SQL Editor.
   - Run the content of `supabase/schema.sql`.

4. **Run Locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Admin Access**
   - Go to `/admin`.
   - Login with password `admin` (or configure in `app/admin/login/page.js`).

## Project Structure

- `app/`: Next.js App Router pages and API routes.
- `components/`: Reusable UI components (ShadCN).
- `lib/`: Utilities (Supabase, AI helpers).
- `supabase/`: Database schema.
