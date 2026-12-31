# Women's clothing shop

Server-rendered Next.js shop with cash-on-delivery checkout, WhatsApp chat and an admin area.

## Run it

    npm install
    npm run dev                       # while editing code
    npm run build && npm start        # the real thing, on http://localhost:3001

Copy `.env.example` to `.env.local` and fill in both values first.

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

Products, orders, settings and uploaded photos are stored in `data/`. Back that folder up.
Host on a server with a permanent disk (a VPS, for example) and run a single instance.
Serverless hosts such as Vercel erase local files, so they need a database and file storage instead.

Animation speeds are `--fast` (200ms) and `--slow` (400ms) at the top of `app/globals.css`.
