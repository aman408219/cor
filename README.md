# Client Ownership Registry

> Emperium — Real-Estate Client Ownership CRM
> First valid registration owns the client. Timestamped. Dispute-free.

## Demo Credentials

| Role | User ID | Password |
|------|---------|----------|
| Admin | `admin` | `admin123` |
| Company Agent | `agent1` | `agent123` |
| Broker One | `broker1` | `broker123` |
| Broker Two | `broker2` | `broker123` |
| Broker Three | `broker3` | `broker123` |

## Tech Stack

- **Next.js 15** (App Router)
- **React 19**
- **Redux Toolkit 2.2** (client-side state)
- **Tailwind CSS 3.4** (styling)
- **localStorage** (data persistence, no backend)

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

1. Push this repo to GitHub
2. Import the repo in [Vercel](https://vercel.com/new)
3. Add these **Environment Variables** in Vercel → Settings → Environment Variables:

```
NEXT_PUBLIC_APP_NAME=Client Ownership Registry
NEXT_PUBLIC_COMPANY_NAME=Emperium
NEXT_PUBLIC_DEFAULT_COUNTRY_CODE=+91
NEXT_PUBLIC_SEARCH_LIMIT_PER_MIN=10
NEXT_PUBLIC_SHOW_DEMO_CREDENTIALS=true
NEXT_PUBLIC_ADMIN_ID=admin
NEXT_PUBLIC_ADMIN_PASSWORD=admin123
NEXT_PUBLIC_AGENT_ID=agent1
NEXT_PUBLIC_AGENT_PASSWORD=agent123
NEXT_PUBLIC_BROKER1_ID=broker1
NEXT_PUBLIC_BROKER1_PASSWORD=broker123
NEXT_PUBLIC_BROKER2_ID=broker2
NEXT_PUBLIC_BROKER2_PASSWORD=broker123
NEXT_PUBLIC_BROKER3_ID=broker3
NEXT_PUBLIC_BROKER3_PASSWORD=broker123
```

4. Deploy

**Note:** Demo credentials are visible in the browser bundle. Replace with real auth before production use.

## Features

- Role-based access (Admin / Company Agent / External Broker)
- Phone-based client search with rate limiting
- Client registration with duplicate blocking
- Ownership tracking — first registration wins
- Dispute management (keep/transfer ownership)
- Full audit log of every action
- CSV export of client data
- Responsive design (desktop + mobile)
- Demo data reset

## Important Notes

- All data is stored in **browser localStorage** — clearing browser data wipes everything
- Each user's localStorage is independent — data is NOT shared across devices
- Passwords are stored in plain text (demo only — not for production)
- The `resetDemoData` button in Admin Settings wipes all data and re-seeds fresh demo data
