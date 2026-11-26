# Deploying LinkHub to GitHub & Vercel

## 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial LinkHub release"
git branch -M main
git remote add origin https://github.com/<your-username>/linkhub.git
git push -u origin main
```

## 2. Configure Free Serverless Storage (Upstash Redis)

In serverless environments like Vercel, the local filesystem is ephemeral. Provision a free **Upstash Redis** database (via [upstash.com](https://upstash.com) or Vercel Marketplace) and add these environment variables in your Vercel project settings:

- `UPSTASH_REDIS_REST_URL` — Your Upstash REST endpoint URL
- `UPSTASH_REDIS_REST_TOKEN` — Your Upstash REST token
- `SESSION_SECRET` — A random 32+ character string for session token hashing
- `APP_URL` — Your production domain (e.g. `https://linkhub.vercel.app`) for `sitemap.xml` and `robots.txt`

## 3. Deploy to Vercel

1. Import your GitHub repository in the Vercel dashboard.
2. Framework Preset: **Vite** (configured via `vercel.json` to route `/api/*`, `/sitemap.xml`, and `/robots.txt` to `/api/index.ts`).
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Add the environment variables above and click **Deploy**.
