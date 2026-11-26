# LinkHub — Ancient Egyptian Art Link-in-Bio Platform

LinkHub is a full-stack link-in-bio platform inspired by Ancient Egyptian art, architecture, hieroglyphics, papyrus, and Pharaoh Gold aesthetics.

## Features

- **Temple Landing & Showcase**: Atmospheric Egyptian horizon hero, 4 core capabilities, and an interactive 6-theme live mobile preview.
- **Authentication & Security**: Sign up, login, logout, real-time `/@username` availability checks, `scrypt` password hashing, `HttpOnly` + Bearer session tokens, sliding-window rate limiting, and active session revocation.
- **Public Portals (`/@username`)**: Custom themes, typography, button borders, Egyptian medallions & ornaments, social links bar, scheduled link cards, dynamic SEO metadata, and `/sitemap.xml` + `/robots.txt`.
- **Link Management**: Add, edit, delete, reorder, enable/disable, add thumbnails/descriptions/icons, and schedule visibility windows (`Visible From` / `Visible Until`).
- **6 Egyptian Themes + Customizer**: Pharaoh Gold, Nile Night, Papyrus Scroll, Temple Stone, Cleopatra Jewel, and Anubis Obsidian, plus custom background/accent/text hex pickers.
- **Real Analytics**: Tracks profile views, link clicks, CTR, device breakdown, referrers, and daily SVG charts with CSV export.

## Quick Setup (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Start the full-stack development server (port 3000):
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Vercel & GitHub deployment instructions.
