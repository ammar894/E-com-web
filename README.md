# Women's clothing shop

Server-rendered Next.js shop with cash-on-delivery checkout, WhatsApp chat and an admin area.

## Run it

    npm install
    npm run dev                       # while editing code
    npm run build && npm start        # the real thing, on http://localhost:3001

Copy `.env.example` to `.env.local` and fill in the values first.

## Admin

Open `/admin` and sign in with `ADMIN_PASSWORD` from `.env.local`.

- **Products**: add, edit, delete, photos, sizes, stock, prices
- **Orders**: customer details and order status
- **Settings**: shop name, WhatsApp number, delivery fee, sale banner

## Prices

| Entered | Shown |
| --- | --- |
| Original only, or discounted only | that price, in black |
| Both, equal | one price, in black |
| Both, discounted lower | discounted price in red, original struck out |

## Data and hosting

Products, orders and settings are in a Supabase database; photos are in its `products` storage bucket.
Only the server talks to Supabase, using the secret key. The public API key can read nothing.

To set up a new Supabase project, run `npx supabase db push` against it with the files in `supabase/migrations`.

On Vercel, set `ADMIN_PASSWORD`, `SESSION_SECRET`, `SUPABASE_URL` and `SUPABASE_SECRET_KEY` as
environment variables. `vercel.json` runs the server in Mumbai, next to the database.

Animation speeds are `--fast` (200ms) and `--slow` (400ms) at the top of `app/globals.css`.
