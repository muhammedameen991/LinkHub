import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'linkhub-data')
  : path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'linkhub.db');

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    email TEXT UNIQUE,
    password_hash TEXT,
    display_name TEXT NOT NULL,
    bio TEXT NOT NULL DEFAULT '',
    avatar_url TEXT NOT NULL DEFAULT 'preset:anubis',
    verified INTEGER NOT NULL DEFAULT 0,
    theme_id TEXT NOT NULL DEFAULT 'pharaoh-gold',
    custom_bg TEXT NOT NULL DEFAULT '',
    custom_accent TEXT NOT NULL DEFAULT '',
    custom_text TEXT NOT NULL DEFAULT '',
    font_family TEXT NOT NULL DEFAULT 'Plus Jakarta Sans',
    button_style TEXT NOT NULL DEFAULT 'rounded',
    button_border TEXT NOT NULL DEFAULT 'gold',
    ornament TEXT NOT NULL DEFAULT 'eye_of_horus',
    layout_style TEXT NOT NULL DEFAULT 'classic',
    dark_mode INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    user_agent TEXT NOT NULL DEFAULT '',
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS links (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    thumbnail_url TEXT NOT NULL DEFAULT '',
    icon TEXT NOT NULL DEFAULT 'globe',
    enabled INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    schedule_start TEXT,
    schedule_end TEXT,
    clicks_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS social_links (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    platform TEXT NOT NULL,
    url TEXT NOT NULL,
    label TEXT NOT NULL DEFAULT '',
    enabled INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS analytics_events (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    link_id TEXT,
    referrer TEXT NOT NULL DEFAULT 'direct',
    device_type TEXT NOT NULL DEFAULT 'desktop',
    day_key TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
  CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
  CREATE INDEX IF NOT EXISTS idx_links_user ON links(user_id, sort_order);
  CREATE INDEX IF NOT EXISTS idx_socials_user ON social_links(user_id, sort_order);
  CREATE INDEX IF NOT EXISTS idx_analytics_user_day ON analytics_events(user_id, day_key);
`);

function isoDaysAgo(daysAgo: number, hour = 14): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  d.setUTCHours(hour, 15, 0, 0);
  return d.toISOString();
}

function dayKeyFromIso(iso: string): string {
  return iso.slice(0, 10);
}

function seedShowcaseProfiles() {
  const existingCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (existingCount.count > 0) return;

  const now = new Date().toISOString();

  const creators = [
    {
      id: crypto.randomUUID(),
      username: 'ameen',
      displayName: 'Ameen',
      bio: 'Developer · Creator · Dreamer. Building the future, inspired by the past.',
      avatarUrl: 'preset:anubis',
      verified: 1,
      themeId: 'pharaoh-gold',
      ornament: 'winged_sun',
      fontFamily: 'Cinzel',
      buttonStyle: 'rounded',
      buttonBorder: 'gold',
      links: [
        { title: 'My YouTube Channel', url: 'https://youtube.com/@ameendev', description: 'Weekly deep dives into creative engineering & design systems', icon: 'youtube', clicks: 320 },
        { title: 'GitHub Profile', url: 'https://github.com/ameen', description: 'Open-source temples, CLI tools, and web frameworks', icon: 'github', clicks: 184 },
        { title: 'Visit My Website', url: 'https://ameen.studio', description: 'Essays, architecture notes & commissioned work', icon: 'globe', clicks: 126 },
        { title: 'Join Discord Guild', url: 'https://discord.gg/linkhub', description: 'Community of builders, designers & historians', icon: 'discord', clicks: 94 },
      ],
      socials: [
        { platform: 'youtube', url: 'https://youtube.com/@ameendev', label: 'YouTube' },
        { platform: 'github', url: 'https://github.com/ameen', label: 'GitHub' },
        { platform: 'x', url: 'https://x.com/ameendev', label: 'X' },
        { platform: 'discord', url: 'https://discord.gg/linkhub', label: 'Discord' },
        { platform: 'telegram', url: 'https://t.me/ameendev', label: 'Telegram' },
        { platform: 'whatsapp', url: 'https://wa.me/15550192834', label: 'WhatsApp' },
      ],
    },
    {
      id: crypto.randomUUID(),
      username: 'nefertari',
      displayName: 'Nefertari',
      bio: 'Museum Curator & Digital Archivist. Preserving Mediterranean antiquities and sacred geometry.',
      avatarUrl: 'preset:lotus',
      verified: 1,
      themeId: 'cleopatra-jewel',
      ornament: 'lotus',
      fontFamily: 'Cormorant Garamond',
      buttonStyle: 'carved',
      buttonBorder: 'double',
      links: [
        { title: 'Karnak Virtual Exhibition', url: 'https://example.com/karnak', description: 'Interactive 3D walk-through of the Hypostyle Hall', icon: 'crown', clicks: 245 },
        { title: 'Papyrus Conservation Journal', url: 'https://example.com/papyrus', description: 'Quarterly monographs on ancient pigment restoration', icon: 'scroll', clicks: 162 },
        { title: 'Instagram Photo Archive', url: 'https://instagram.com/nefertari.archive', description: 'Daily field photography from Luxor and Aswan', icon: 'instagram', clicks: 138 },
      ],
      socials: [
        { platform: 'instagram', url: 'https://instagram.com/nefertari.archive', label: 'Instagram' },
        { platform: 'youtube', url: 'https://youtube.com/@nefertari', label: 'YouTube' },
        { platform: 'linkedin', url: 'https://linkedin.com/in/nefertari', label: 'LinkedIn' },
        { platform: 'x', url: 'https://x.com/nefertari_art', label: 'X' },
      ],
    },
    {
      id: crypto.randomUUID(),
      username: 'imhotep',
      displayName: 'Imhotep Studio',
      bio: 'Architectural Designer & Spatial Technologist crafting timeless digital monuments.',
      avatarUrl: 'preset:pyramid',
      verified: 1,
      themeId: 'papyrus-scroll',
      ornament: 'eye_of_horus',
      fontFamily: 'Plus Jakarta Sans',
      buttonStyle: 'sharp',
      buttonBorder: 'gold',
      links: [
        { title: 'Stone & Proportion Portfolio', url: 'https://example.com/imhotep', description: 'Selected residential & pavilion commissions 2022–2026', icon: 'globe', clicks: 198 },
        { title: 'Golden Ratio CAD Library', url: 'https://github.com/imhotep-studio', description: 'Parametric architectural templates & stone textures', icon: 'github', clicks: 141 },
        { title: 'Book a Studio Consultation', url: 'https://example.com/consult', description: 'Available for Q2 advisory and spatial direction', icon: 'scroll', clicks: 76 },
      ],
      socials: [
        { platform: 'instagram', url: 'https://instagram.com/imhotep.studio', label: 'Instagram' },
        { platform: 'github', url: 'https://github.com/imhotep-studio', label: 'GitHub' },
        { platform: 'linkedin', url: 'https://linkedin.com/company/imhotep', label: 'LinkedIn' },
      ],
    },
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (
      id, username, email, password_hash, display_name, bio, avatar_url, verified,
      theme_id, font_family, button_style, button_border, ornament, layout_style,
      dark_mode, created_at, updated_at
    ) VALUES (?, ?, NULL, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'classic', ?, ?, ?)
  `);

  const insertLink = db.prepare(`
    INSERT INTO links (
      id, user_id, title, url, description, thumbnail_url, icon, enabled,
      sort_order, schedule_start, schedule_end, clicks_count, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, '', ?, 1, ?, NULL, NULL, ?, ?, ?)
  `);

  const insertSocial = db.prepare(`
    INSERT INTO social_links (id, user_id, platform, url, label, enabled, sort_order)
    VALUES (?, ?, ?, ?, ?, 1, ?)
  `);

  const insertEvent = db.prepare(`
    INSERT INTO analytics_events (id, user_id, event_type, link_id, referrer, device_type, day_key, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const c of creators) {
    const isLight = c.themeId === 'papyrus-scroll' ? 0 : 1;
    insertUser.run(
      c.id,
      c.username,
      c.displayName,
      c.bio,
      c.avatarUrl,
      c.verified,
      c.themeId,
      c.fontFamily,
      c.buttonStyle,
      c.buttonBorder,
      c.ornament,
      isLight,
      now,
      now
    );

    const linkIds: string[] = [];
    c.links.forEach((l, idx) => {
      const linkId = crypto.randomUUID();
      linkIds.push(linkId);
      insertLink.run(linkId, c.id, l.title, l.url, l.description, l.icon, idx, l.clicks, now, now);
    });

    c.socials.forEach((s, idx) => {
      insertSocial.run(crypto.randomUUID(), c.id, s.platform, s.url, s.label, idx);
    });

    // Seed 7 days of clean analytics history for realistic showcase charts
    const dailyViews = [42, 58, 65, 61, 49, 73, 84];
    const dailyClicks = [24, 35, 42, 39, 31, 48, 56];
    const referrers = ['instagram.com', 'youtube.com', 'x.com', 'direct', 'github.com'];

    for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
      const viewsForDay = dailyViews[6 - dayOffset];
      const clicksForDay = dailyClicks[6 - dayOffset];
      const ts = isoDaysAgo(dayOffset, 12);
      const dk = dayKeyFromIso(ts);

      for (let v = 0; v < viewsForDay; v++) {
        insertEvent.run(
          crypto.randomUUID(),
          c.id,
          'profile_view',
          null,
          referrers[v % referrers.length],
          v % 3 === 0 ? 'desktop' : 'mobile',
          dk,
          ts
        );
      }
      for (let k = 0; k < clicksForDay; k++) {
        insertEvent.run(
          crypto.randomUUID(),
          c.id,
          'link_click',
          linkIds[k % linkIds.length],
          referrers[k % referrers.length],
          k % 3 === 0 ? 'desktop' : 'mobile',
          dk,
          ts
        );
      }
    }
  }
}

seedShowcaseProfiles();
