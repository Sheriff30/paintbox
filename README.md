# Paintbox

Five colours that go together, at a press.

**Live:** https://paintbox-seven.vercel.app

## What it does

- The tool, its sample page and its motion from a design and interaction spec by Frontend Mentor, matched at four sizes, light and dark
- Five kinds of harmony; lock what you like, and the rest is built around it
- New colours pour in like paint, and each code changes only when its colour reaches it
- Undo and redo fifty palettes; the address always holds the one on screen
- Shades from 50 to 950 as CSS, Tailwind, JSON or a DESIGN.md; a contrast table with a fix for each pair; how it looks with colour blindness; five colours from a photo, without uploading it
- Save palettes, show them on a wall, like other people’s; no account needed until you want one

## How it is built

- React 19 with the React Compiler, Vite, React Router, TanStack Query
- Supabase for accounts and data. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data
- Tailwind CSS 4 and Radix UI, on a component kit with its own checks for contrast, motion and accessibility
- English and Arabic, light and dark
- Colours are mixed in OKLCH, always from a light one to a dark one, so any palette has a page and a text that can be read (tested over hundreds of rolls)
- A photo’s colours come from k-means in OKLab, in the browser
- Likes are counted by a trigger, so the wall sorts by an index

## Run it

```bash
pnpm install
cp .env.example .env   # your Supabase project's URL and publishable key
pnpm dev
```

The database is in `supabase/migrations`, in its own schema, `paintbox`: expose it in the project's API settings. Guests need anonymous sign-ins turned on.
