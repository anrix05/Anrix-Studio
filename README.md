# Anrix Studio

Marketing website for **Anrix Studio** ([anrix.tech](https://anrix.tech)), a web and app development studio in Mumbai, India.

## Overview

- **Framework**: Next.js (App Router), TypeScript, Tailwind CSS
- **Typography**: Self-hosted `Source Serif 4` (headings) and `Schibsted Grotesk` (body, labels, navigation, buttons) via `next/font/google`
- **Interactive Story**: Vanilla TypeScript scroll-driven hero assembly, card stage, zoom panel, and horizontal manifesto with reduced-motion and no-JavaScript fallbacks
- **Contact Form**: Client and server validation with `zod`, honeypot spam check, in-memory rate limiting, and email delivery via `resend`
- **Privacy**: Zero analytics scripts, zero tracking cookies, and plain-language `/privacy` and `/terms` pages

## Project Structure

```text
src/
  app/
    api/contact/route.ts   # Contact form API route (Resend + zod + rate limit)
    globals.css            # Color tokens, typography, focus outlines, story scoping
    icon.svg               # Site favicon
    layout.tsx             # Root layout, fonts, metadata, skip link, Header, Footer
    not-found.tsx          # Custom 404 page
    page.tsx               # Home page (Story, Manifesto, Services, Work, Process, FAQ, Contact)
    privacy/page.tsx       # Privacy Policy
    terms/page.tsx         # Terms and Conditions
    robots.ts              # Robots metadata
    sitemap.ts             # Sitemap metadata
  components/
    Header.tsx             # Fixed 3-state header (light, dark, solid) + accessible mobile menu
    Footer.tsx             # Studio footer
    ContactForm.tsx        # Accessible contact form with inline errors and live status
    Logo.tsx               # Brand wordmark from Anrixstudiologo.svg
    Icons.tsx              # Inline SVG UI icons
    sections/              # Static sections (Hero, Services, Work, Process, FAQ, Contact)
    story/                 # Scroll story engine, pixel icons, Manifesto, and constants
  content/                 # All editable copy and structured data
  lib/
    contact-schema.ts      # Shared zod validation schema
scripts/
  check-placeholders.mjs   # Lists remaining TODOs and placeholders
```

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and add your Resend credentials:

   ```bash
   RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxx
   CONTACT_TO_EMAIL=studio@anrix.tech
   CONTACT_FROM_EMAIL=noreply@anrix.tech
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Run quality and placeholder checks:

   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   npm run check:placeholders
   ```

## Editing Content

All editable copy lives in `src/content/`:

- `src/content/site.ts`: Studio details, hero copy, navigation, contact email, WhatsApp link, and footer links
- `src/content/services.ts`: Numbered service cards
- `src/content/process.ts`: Numbered process steps
- `src/content/faq.ts`: FAQ questions and answers
- `src/content/projects.ts`: Portfolio entries (screenshots live in `public/projects/`; when empty, the Work section, Work nav link, Hero secondary button, and deck project cards are hidden)
- `src/content/story.ts`: Scroll-story copy

## Contact Form Rate Limiting

The `/api/contact` route handler uses an in-memory per-IP rate limiter (5 requests per 15 minutes). Because serverless platforms such as Vercel may spin up multiple instances or recycle memory between invocations, this rate limit is best-effort in production.

## Pre-Launch Checklist

- `src/app/icon.svg` is updated from `favicon.svg`
- TODO: Add `src/app/apple-icon.png` (180x180) using the final logo
- TODO: Add `src/app/opengraph-image.png` (1200x630) for social link previews
- Confirm FAQ answers in `src/content/faq.ts`
- Have a lawyer review `src/app/privacy/page.tsx` and `src/app/terms/page.tsx`, and replace the `Last updated` launch date placeholders
- Configure `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` in Vercel Environment Variables
