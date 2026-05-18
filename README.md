This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Microservices (Docker)

The project now supports a microservices mode for the demo store domain:

- `auth-service` (`:4101`): demo authentication and user profile operations.
- `catalog-service` (`:4102`): ventures and products catalog operations.
- `leads-service` (`:4103`): lead capture and lead status updates.
- `web` (`:3000`): Next.js frontend + API gateway (`/api/demo-store`).

### Run with Docker Compose

```bash
docker compose up --build
```

Open `http://localhost:3000`.

### Important behavior (safe for current deployment)

- If the three environment variables are present, `/api/demo-store` proxies operations to microservices.
- If variables are absent or a microservice is unavailable, the app falls back to the local in-app store.
- This means your existing deployment keeps working as-is until you explicitly configure microservice URLs.

### Required environment variables for microservices mode

```bash
DEMO_AUTH_SERVICE_URL=http://auth-service:4101
DEMO_CATALOG_SERVICE_URL=http://catalog-service:4102
DEMO_LEADS_SERVICE_URL=http://leads-service:4103
```
