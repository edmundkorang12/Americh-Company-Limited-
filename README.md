# Americh Co. Ltd — Real Estate Platform

Production-ready full-stack real estate website and administrator dashboard for **Americh Co. Ltd** (Ghana).

## Features

- **Public Website**: Homepage, Filterable Property Catalogue (`/properties`), Dynamic Property Details (`/properties/:slug`), About (`/about`), Services (`/services`), Investments (`/investments`), Inspection Booking (`/inspection`), Contact (`/contact`), Privacy Policy (`/privacy`), and Terms (`/terms`).
- **Administrator Dashboard (`/admin`)**: Password-only server-side authentication with HTTP-only HMAC-signed session cookies, login rate limiting, CSRF protection, overview statistics, full property CRUD, multi-image direct device uploads with previews/reordering/primary selection/cleanup, inquiry pipeline management, inspection scheduling with notes, testimonials management, and dynamic site settings.
- **WhatsApp Integration**: Contextual URL-encoded WhatsApp messages to `+233537301072` after saving inquiries/inspection requests to the server database.
- **SEO & Routes**: Dynamic page titles/descriptions, OpenGraph tags, `RealEstateAgent` JSON-LD, `/robots.txt`, `/sitemap.xml`, and branded 404 state.

## Local Development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

### Administrator Login (`/admin/login`)

- If `ADMIN_PASSWORD_HASH` (or `ADMIN_PASSWORD`) is unset in the environment, the first visit to `/admin/login` displays a one-time setup form where you create your administrator password. It is hashed with `scrypt` on the server and locked after setup.
- To set a fixed password hash in production, configure `ADMIN_PASSWORD_HASH` (format `salt:scrypt_hex`) and `SESSION_SECRET` as server-side environment secrets.

## Supabase PostgreSQL & Vercel Deployment Guide

This repository includes production SQL migrations and seed data for deploying with Supabase + Vercel:

1. **Create a Supabase Project**: Sign in to Supabase and create a new PostgreSQL project.
2. **Execute Database Migrations**: Open the Supabase SQL Editor and run `supabase/migrations/001_initial_schema.sql` to create all 8 tables, constraints, indexes, triggers, and Row Level Security (RLS) policies.
3. **Seed Initial Data**: Run `supabase/seed.sql` to populate the 7 Americh services, initial site settings (`0537301072` / `+233537301072`), and sample properties flagged `is_sample = true`.
4. **Create Storage Bucket**: In Supabase Storage, create a public bucket named `property-images`. Restrict writes to the server-side `service_role` key.
5. **Configure Environment Variables**: Copy `.env.example` values into your hosting environment (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`). Never commit actual secrets or expose the service-role key to client code.
6. **Connect GitHub & Import to Vercel**: Push the repository to GitHub and import it in Vercel.
7. **Deploy & Connect Domain**: Trigger deployment, configure your custom domain with automatic HTTPS, and verify `/properties`, `/inspection`, `/contact`, and `/admin/login` on the live URL.
8. **Replace Sample Data**: Sign into `/admin`, remove or replace all listings marked `Sample`, and configure your real business email, office address, and business hours under **Settings**.
