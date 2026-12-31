# MAMLA 2027 — Storefront Starter

A Next.js storefront starter designed for GitHub → Vercel deployment.

## Run locally
1. Install Node.js 20.9+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Run `npm run dev` and open http://localhost:3000.

The landing page works without Supabase credentials. Product tiles are demo placeholders, not purchasable inventory.

## GitHub → Vercel
Import this repository at https://vercel.com/new. Select Next.js and deploy.

## Supabase
Create a Supabase project, open SQL Editor, and run `supabase/schema.sql`. Add the project URL and anon key as Vercel environment variables and to local `.env.local`.

## Before launch
- Replace demo product tiles with real inventory and product photography.
- Implement secure server-side checkout/order creation, authentication, admin roles, validation, rate limiting, and payment integration before accepting real orders.
- Set `NEXT_PUBLIC_YOUTUBE_CHANNEL_URL` to the official MAMLA channel.
- A 10,000-visitor target requires load testing and suitable hosting/database plans; this starter does not claim a tested concurrency guarantee.
