import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import { db } from './db.ts';
import {
  clearSessionCookie,
  createRateLimiter,
  generateSessionToken,
  hashPassword,
  hashToken,
  parseCookies,
  sanitizeText,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  validateEmail,
  validateHexColor,
  validateSafeUrl,
  validateUsername,
  verifyCsrfProtection,
  verifyPassword,
} from './security.ts';
import { EGYPTIAN_THEMES } from '../src/shared/themes.ts';
import type {
  AnalyticsSummary,
  ButtonBorder,
  ButtonStyle,
  LayoutStyle,
  LinkIconType,
  LinkItem,
  OrnamentType,
  SocialLinkItem,
  SocialPlatform,
  ThemeId,
  UserProfile,
} from '../src/shared/types.ts';

interface DbUserRow {
  id: string;
  username: string;
  email: string | null;
  password_hash: string | null;
  display_name: string;
  bio: string;
  avatar_url: string;
  verified: number;
  theme_id: string;
  custom_bg: string;
  custom_accent: string;
  custom_text: string;
  font_family: string;
  button_style: string;
  button_border: string;
  ornament: string;
  layout_style: string;
  dark_mode: number;
  created_at: string;
  updated_at: string;
}

interface DbLinkRow {
  id: string;
  user_id: string;
  title: string;
  url: string;
  description: string;
  thumbnail_url: string;
  icon: string;
  enabled: number;
  sort_order: number;
  schedule_start: string | null;
  schedule_end: string | null;
  clicks_count: number;
  created_at: string;
  updated_at: string;
}

interface DbSocialRow {
  id: string;
  user_id: string;
  platform: string;
  url: string;
  label: string;
  enabled: number;
  sort_order: number;
}

interface AuthedRequest extends Request {
  authUser?: DbUserRow;
  sessionId?: string;
}

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const VALID_THEME_IDS = new Set<ThemeId>(Object.keys(EGYPTIAN_THEMES) as ThemeId[]);
const VALID_BUTTON_STYLES = new Set<ButtonStyle>(['rounded', 'sharp', 'pill', 'carved']);
const VALID_BUTTON_BORDERS = new Set<ButtonBorder>(['gold', 'subtle', 'glow', 'double']);
const VALID_ORNAMENTS = new Set<OrnamentType>(['eye_of_horus', 'ankh', 'winged_sun', 'lotus', 'none']);
const VALID_LAYOUTS = new Set<LayoutStyle>(['classic', 'compact', 'cards']);
const VALID_FONTS = new Set([
  'Plus Jakarta Sans',
  'Cinzel',
  'Cormorant Garamond',
  'DM Sans',
  'JetBrains Mono',
]);
const VALID_SOCIAL_PLATFORMS = new Set<SocialPlatform>([
  'instagram',
  'youtube',
  'github',
  'facebook',
  'x',
  'tiktok',
  'linkedin',
  'discord',
  'telegram',
  'whatsapp',
  'custom',
]);
const VALID_LINK_ICONS = new Set<LinkIconType>([
  'youtube',
  'github',
  'globe',
  'discord',
  'instagram',
  'x',
  'tiktok',
  'linkedin',
  'telegram',
  'whatsapp',
  'facebook',
  'scroll',
  'crown',
  'link',
]);

function mapUser(row: DbUserRow, includeEmail = false): UserProfile {
  return {
    id: row.id,
    username: row.username,
    ...(includeEmail && row.email ? { email: row.email } : {}),
    displayName: row.display_name,
    bio: row.bio,
    avatarUrl: row.avatar_url,
    verified: row.verified === 1,
    themeId: (VALID_THEME_IDS.has(row.theme_id as ThemeId) ? row.theme_id : 'pharaoh-gold') as ThemeId,
    customBg: row.custom_bg || '',
    customAccent: row.custom_accent || '',
    customText: row.custom_text || '',
    fontFamily: row.font_family || 'Plus Jakarta Sans',
    buttonStyle: (VALID_BUTTON_STYLES.has(row.button_style as ButtonStyle)
      ? row.button_style
      : 'rounded') as ButtonStyle,
    buttonBorder: (VALID_BUTTON_BORDERS.has(row.button_border as ButtonBorder)
      ? row.button_border
      : 'gold') as ButtonBorder,
    ornament: (VALID_ORNAMENTS.has(row.ornament as OrnamentType)
      ? row.ornament
      : 'eye_of_horus') as OrnamentType,
    layoutStyle: (VALID_LAYOUTS.has(row.layout_style as LayoutStyle)
      ? row.layout_style
      : 'classic') as LayoutStyle,
    darkMode: row.dark_mode === 1,
    createdAt: row.created_at,
  };
}

function mapLink(row: DbLinkRow): LinkItem {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    url: row.url,
    description: row.description,
    thumbnailUrl: row.thumbnail_url,
    icon: (VALID_LINK_ICONS.has(row.icon as LinkIconType) ? row.icon : 'globe') as LinkIconType,
    enabled: row.enabled === 1,
    sortOrder: row.sort_order,
    scheduleStart: row.schedule_start,
    scheduleEnd: row.schedule_end,
    clicksCount: row.clicks_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSocial(row: DbSocialRow): SocialLinkItem {
  return {
    id: row.id,
    userId: row.user_id,
    platform: (VALID_SOCIAL_PLATFORMS.has(row.platform as SocialPlatform)
      ? row.platform
      : 'custom') as SocialPlatform,
    url: row.url,
    label: row.label,
    enabled: row.enabled === 1,
    sortOrder: row.sort_order,
  };
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

function resolveSession(req: AuthedRequest): { user: DbUserRow; sessionId: string } | null {
  const token = extractToken(req);
  if (!token) return null;
  const tokenHash = hashToken(token);
  const nowIso = new Date().toISOString();

  const row = db
    .prepare(
      `SELECT s.id as session_id, s.expires_at, u.*
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(tokenHash, nowIso) as (DbUserRow & { session_id: string; expires_at: string }) | undefined;

  if (!row) return null;
  return { user: row, sessionId: row.session_id };
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const resolved = resolveSession(req);
  if (!resolved) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !verifyCsrfProtection(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }
  req.authUser = resolved.user;
  req.sessionId = resolved.sessionId;
  return next();
}

function createSessionForUser(req: Request, res: Response, userId: string): string {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
  const userAgent = sanitizeText(req.headers['user-agent'] || 'Web Browser', 160);

  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, user_agent, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(crypto.randomUUID(), userId, tokenHash, userAgent, expiresAt.toISOString(), now.toISOString());

  setSessionCookie(req, res, token, SESSION_TTL_MS);
  return token;
}

function parseScheduleDate(raw: unknown): string | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw !== 'string') return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function isLinkCurrentlyScheduled(link: DbLinkRow, nowMs: number): boolean {
  if (link.enabled !== 1) return false;
  if (link.schedule_start) {
    const startMs = Date.parse(link.schedule_start);
    if (!Number.isNaN(startMs) && nowMs < startMs) return false;
  }
  if (link.schedule_end) {
    const endMs = Date.parse(link.schedule_end);
    if (!Number.isNaN(endMs) && nowMs > endMs) return false;
  }
  return true;
}

export function registerRoutes(app: Express) {
  const authLimiter = createRateLimiter({
    windowMs: 5 * 60 * 1000,
    maxRequests: 30,
    message: 'Too many authentication attempts. Please wait a few minutes.',
  });

  const trackLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: 120,
    message: 'Analytics rate limit reached.',
  });

  const apiLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: 180,
  });

  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // ---------------------------------------------------------------------------
  // SEO: robots.txt & dynamic sitemap.xml
  // ---------------------------------------------------------------------------
  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL.replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /dashboard',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl =
      process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL.replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;
    const users = db.prepare('SELECT username, updated_at FROM users ORDER BY created_at DESC LIMIT 500').all() as Array<{
      username: string;
      updated_at: string;
    }>;

    const urls = [
      { loc: `${baseUrl}/`, lastmod: new Date().toISOString() },
      { loc: `${baseUrl}/explore`, lastmod: new Date().toISOString() },
      { loc: `${baseUrl}/auth`, lastmod: new Date().toISOString() },
      ...users.map((u) => ({
        loc: `${baseUrl}/@${encodeURIComponent(u.username)}`,
        lastmod: u.updated_at || new Date().toISOString(),
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  });

  // ---------------------------------------------------------------------------
  // Authentication & Account Management
  // ---------------------------------------------------------------------------
  app.get('/api/auth/username-available', (req, res) => {
    const check = validateUsername(req.query.username);
    if (!check.ok) {
      return res.json({ available: false, error: check.error });
    }
    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(check.value);
    return res.json({ available: !existing, username: check.value });
  });

  app.post('/api/auth/signup', authLimiter, (req, res) => {
    const usernameCheck = validateUsername(req.body?.username);
    if (!usernameCheck.ok) {
      return res.status(400).json({ error: usernameCheck.error });
    }

    const emailCheck = validateEmail(req.body?.email);
    if (!emailCheck.ok) {
      return res.status(400).json({ error: emailCheck.error });
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    }

    const displayName = sanitizeText(req.body?.displayName, 60) || usernameCheck.value;

    const existingUser = db
      .prepare('SELECT id, username, email FROM users WHERE username = ? OR email = ?')
      .get(usernameCheck.value, emailCheck.value) as { id: string; username: string; email: string | null } | undefined;

    if (existingUser) {
      if (existingUser.username === usernameCheck.value) {
        return res.status(409).json({ error: 'That username is already claimed.' });
      }
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    const passwordHash = hashPassword(password);

    db.prepare(
      `INSERT INTO users (
        id, username, email, password_hash, display_name, bio, avatar_url, verified,
        theme_id, font_family, button_style, button_border, ornament, layout_style,
        dark_mode, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'preset:anubis', 0, 'pharaoh-gold', 'Plus Jakarta Sans', 'rounded', 'gold', 'eye_of_horus', 'classic', 1, ?, ?)`
    ).run(
      userId,
      usernameCheck.value,
      emailCheck.value,
      passwordHash,
      displayName,
      'Creator · Builder · Explorer of the digital temple.',
      now,
      now
    );

    // Seed one helpful starter link so the new user immediately sees a working public profile
    db.prepare(
      `INSERT INTO links (
        id, user_id, title, url, description, thumbnail_url, icon, enabled,
        sort_order, schedule_start, schedule_end, clicks_count, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, '', 'globe', 1, 0, NULL, NULL, 0, ?, ?)`
    ).run(
      crypto.randomUUID(),
      userId,
      'My Personal Website',
      'https://example.com',
      'Edit or replace this starter link inside your Links dashboard',
      now,
      now
    );

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as unknown as DbUserRow;
    const token = createSessionForUser(req, res, userId);

    return res.status(201).json({
      token,
      user: mapUser(userRow, true),
    });
  });

  app.post('/api/auth/login', authLimiter, (req, res) => {
    const identifier = sanitizeText(req.body?.identifier, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Email or username and password are required.' });
    }

    const userRow = db
      .prepare('SELECT * FROM users WHERE email = ? OR username = ?')
      .get(identifier, identifier) as DbUserRow | undefined;

    if (!userRow || !userRow.password_hash || !verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials. Please check your login details.' });
    }

    const token = createSessionForUser(req, res, userRow.id);
    return res.json({
      token,
      user: mapUser(userRow, true),
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractToken(req);
    if (token) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
    }
    clearSessionCookie(req, res);
    return res.json({ ok: true });
  });

  app.get('/api/auth/me', (req: AuthedRequest, res) => {
    const resolved = resolveSession(req);
    if (!resolved) {
      return res.json({ user: null });
    }
    return res.json({ user: mapUser(resolved.user, true) });
  });

  app.post('/api/auth/password', requireAuth, (req: AuthedRequest, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!req.authUser!.password_hash || !verifyPassword(currentPassword, req.authUser!.password_hash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({ error: 'New password must be 8 to 128 characters.' });
    }

    const nextHash = hashPassword(newPassword);
    const now = new Date().toISOString();
    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      nextHash,
      now,
      req.authUser!.id
    );

    return res.json({ ok: true });
  });

  app.get('/api/auth/sessions', requireAuth, (req: AuthedRequest, res) => {
    const nowIso = new Date().toISOString();
    const rows = db
      .prepare(
        `SELECT id, user_agent, created_at, expires_at
         FROM sessions
         WHERE user_id = ? AND expires_at > ?
         ORDER BY created_at DESC`
      )
      .all(req.authUser!.id, nowIso) as Array<{
      id: string;
      user_agent: string;
      created_at: string;
      expires_at: string;
    }>;

    return res.json({
      sessions: rows.map((r) => ({
        id: r.id,
        userAgent: r.user_agent || 'Web Session',
        createdAt: r.created_at,
        expiresAt: r.expires_at,
        current: r.id === req.sessionId,
      })),
    });
  });

  app.delete('/api/auth/sessions/:id', requireAuth, (req: AuthedRequest, res) => {
    const sessionId = sanitizeText(req.params.id, 64);
    db.prepare('DELETE FROM sessions WHERE id = ? AND user_id = ?').run(sessionId, req.authUser!.id);
    if (sessionId === req.sessionId) {
      clearSessionCookie(req, res);
    }
    return res.json({ ok: true });
  });

  app.delete('/api/auth/account', requireAuth, (req: AuthedRequest, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!req.authUser!.password_hash || !verifyPassword(password, req.authUser!.password_hash)) {
      return res.status(401).json({ error: 'Password verification failed.' });
    }
    db.prepare('DELETE FROM users WHERE id = ?').run(req.authUser!.id);
    clearSessionCookie(req, res);
    return res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Profile & Customization API (Authenticated)
  // ---------------------------------------------------------------------------
  app.get('/api/profile', requireAuth, (req: AuthedRequest, res) => {
    const userId = req.authUser!.id;
    const links = db
      .prepare('SELECT * FROM links WHERE user_id = ? ORDER BY sort_order ASC, created_at ASC')
      .all(userId) as unknown as DbLinkRow[];
    const socials = db
      .prepare('SELECT * FROM social_links WHERE user_id = ? ORDER BY sort_order ASC')
      .all(userId) as unknown as DbSocialRow[];

    return res.json({
      profile: mapUser(req.authUser!, true),
      links: links.map(mapLink),
      socials: socials.map(mapSocial),
    });
  });

  app.patch('/api/profile', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const body = req.body || {};

    let nextUsername = user.username;
    if (typeof body.username === 'string' && body.username.trim().toLowerCase() !== user.username) {
      const check = validateUsername(body.username);
      if (!check.ok) return res.status(400).json({ error: check.error });
      const conflict = db
        .prepare('SELECT id FROM users WHERE username = ? AND id != ?')
        .get(check.value, user.id);
      if (conflict) return res.status(409).json({ error: 'That username is already taken.' });
      nextUsername = check.value;
    }

    let nextEmail = user.email;
    if (typeof body.email === 'string' && body.email.trim().toLowerCase() !== (user.email || '')) {
      const check = validateEmail(body.email);
      if (!check.ok) return res.status(400).json({ error: check.error });
      const conflict = db
        .prepare('SELECT id FROM users WHERE email = ? AND id != ?')
        .get(check.value, user.id);
      if (conflict) return res.status(409).json({ error: 'That email is already registered.' });
      nextEmail = check.value;
    }

    const displayName =
      body.displayName !== undefined ? sanitizeText(body.displayName, 60) || nextUsername : user.display_name;
    const bio = body.bio !== undefined ? sanitizeText(body.bio, 240) : user.bio;

    let avatarUrl = user.avatar_url;
    if (body.avatarUrl !== undefined) {
      const urlCheck = validateSafeUrl(body.avatarUrl, { allowEmpty: true });
      if (!urlCheck.ok) return res.status(400).json({ error: urlCheck.error });
      avatarUrl = urlCheck.value || 'preset:anubis';
    }

    const themeId =
      typeof body.themeId === 'string' && VALID_THEME_IDS.has(body.themeId as ThemeId)
        ? body.themeId
        : user.theme_id;
    const customBg = body.customBg !== undefined ? validateHexColor(body.customBg, '') : user.custom_bg;
    const customAccent =
      body.customAccent !== undefined ? validateHexColor(body.customAccent, '') : user.custom_accent;
    const customText =
      body.customText !== undefined ? validateHexColor(body.customText, '') : user.custom_text;

    const fontFamily =
      typeof body.fontFamily === 'string' && VALID_FONTS.has(body.fontFamily)
        ? body.fontFamily
        : user.font_family;
    const buttonStyle =
      typeof body.buttonStyle === 'string' && VALID_BUTTON_STYLES.has(body.buttonStyle as ButtonStyle)
        ? body.buttonStyle
        : user.button_style;
    const buttonBorder =
      typeof body.buttonBorder === 'string' && VALID_BUTTON_BORDERS.has(body.buttonBorder as ButtonBorder)
        ? body.buttonBorder
        : user.button_border;
    const ornament =
      typeof body.ornament === 'string' && VALID_ORNAMENTS.has(body.ornament as OrnamentType)
        ? body.ornament
        : user.ornament;
    const layoutStyle =
      typeof body.layoutStyle === 'string' && VALID_LAYOUTS.has(body.layoutStyle as LayoutStyle)
        ? body.layoutStyle
        : user.layout_style;
    const darkMode = typeof body.darkMode === 'boolean' ? (body.darkMode ? 1 : 0) : user.dark_mode;
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE users SET
        username = ?, email = ?, display_name = ?, bio = ?, avatar_url = ?,
        theme_id = ?, custom_bg = ?, custom_accent = ?, custom_text = ?,
        font_family = ?, button_style = ?, button_border = ?, ornament = ?,
        layout_style = ?, dark_mode = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      nextUsername,
      nextEmail,
      displayName,
      bio,
      avatarUrl,
      themeId,
      customBg,
      customAccent,
      customText,
      fontFamily,
      buttonStyle,
      buttonBorder,
      ornament,
      layoutStyle,
      darkMode,
      now,
      user.id
    );

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as unknown as DbUserRow;
    return res.json({ profile: mapUser(updated, true) });
  });

  // ---------------------------------------------------------------------------
  // Links API (Authenticated)
  // ---------------------------------------------------------------------------
  app.get('/api/links', requireAuth, (req: AuthedRequest, res) => {
    const rows = db
      .prepare('SELECT * FROM links WHERE user_id = ? ORDER BY sort_order ASC, created_at ASC')
      .all(req.authUser!.id) as unknown as DbLinkRow[];
    return res.json({ links: rows.map(mapLink) });
  });

  app.post('/api/links', requireAuth, (req: AuthedRequest, res) => {
    const title = sanitizeText(req.body?.title, 100);
    if (!title) {
      return res.status(400).json({ error: 'Link title is required.' });
    }

    const urlCheck = validateSafeUrl(req.body?.url);
    if (!urlCheck.ok) {
      return res.status(400).json({ error: urlCheck.error });
    }

    const thumbCheck = validateSafeUrl(req.body?.thumbnailUrl, { allowEmpty: true });
    if (!thumbCheck.ok) {
      return res.status(400).json({ error: `Thumbnail URL: ${thumbCheck.error}` });
    }

    const description = sanitizeText(req.body?.description, 180);
    const icon = VALID_LINK_ICONS.has(req.body?.icon) ? req.body.icon : 'globe';
    const enabled = req.body?.enabled === false ? 0 : 1;
    const scheduleStart = parseScheduleDate(req.body?.scheduleStart);
    const scheduleEnd = parseScheduleDate(req.body?.scheduleEnd);

    if (scheduleStart && scheduleEnd && Date.parse(scheduleEnd) <= Date.parse(scheduleStart)) {
      return res.status(400).json({ error: 'Schedule end time must be after start time.' });
    }

    const maxOrderRow = db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) as max_order FROM links WHERE user_id = ?')
      .get(req.authUser!.id) as { max_order: number };

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO links (
        id, user_id, title, url, description, thumbnail_url, icon, enabled,
        sort_order, schedule_start, schedule_end, clicks_count, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
    ).run(
      id,
      req.authUser!.id,
      title,
      urlCheck.value,
      description,
      thumbCheck.value,
      icon,
      enabled,
      maxOrderRow.max_order + 1,
      scheduleStart,
      scheduleEnd,
      now,
      now
    );

    const created = db.prepare('SELECT * FROM links WHERE id = ?').get(id) as unknown as DbLinkRow;
    return res.status(201).json({ link: mapLink(created) });
  });

  app.patch('/api/links/reorder', requireAuth, (req: AuthedRequest, res) => {
    const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : null;
    if (!orderedIds || !orderedIds.every((id: unknown) => typeof id === 'string')) {
      return res.status(400).json({ error: 'orderedIds array is required.' });
    }

    const updateStmt = db.prepare('UPDATE links SET sort_order = ?, updated_at = ? WHERE id = ? AND user_id = ?');
    const now = new Date().toISOString();

    orderedIds.forEach((id: string, index: number) => {
      updateStmt.run(index, now, id, req.authUser!.id);
    });

    const rows = db
      .prepare('SELECT * FROM links WHERE user_id = ? ORDER BY sort_order ASC')
      .all(req.authUser!.id) as unknown as DbLinkRow[];
    return res.json({ links: rows.map(mapLink) });
  });

  app.patch('/api/links/:id', requireAuth, (req: AuthedRequest, res) => {
    const linkId = sanitizeText(req.params.id, 64);
    const existing = db
      .prepare('SELECT * FROM links WHERE id = ? AND user_id = ?')
      .get(linkId, req.authUser!.id) as DbLinkRow | undefined;

    if (!existing) {
      return res.status(404).json({ error: 'Link not found.' });
    }

    const body = req.body || {};
    const title = body.title !== undefined ? sanitizeText(body.title, 100) : existing.title;
    if (!title) {
      return res.status(400).json({ error: 'Link title cannot be empty.' });
    }

    let url = existing.url;
    if (body.url !== undefined) {
      const check = validateSafeUrl(body.url);
      if (!check.ok) return res.status(400).json({ error: check.error });
      url = check.value;
    }

    let thumbnailUrl = existing.thumbnail_url;
    if (body.thumbnailUrl !== undefined) {
      const check = validateSafeUrl(body.thumbnailUrl, { allowEmpty: true });
      if (!check.ok) return res.status(400).json({ error: `Thumbnail URL: ${check.error}` });
      thumbnailUrl = check.value;
    }

    const description =
      body.description !== undefined ? sanitizeText(body.description, 180) : existing.description;
    const icon = body.icon !== undefined && VALID_LINK_ICONS.has(body.icon) ? body.icon : existing.icon;
    const enabled = typeof body.enabled === 'boolean' ? (body.enabled ? 1 : 0) : existing.enabled;
    const scheduleStart =
      body.scheduleStart !== undefined ? parseScheduleDate(body.scheduleStart) : existing.schedule_start;
    const scheduleEnd =
      body.scheduleEnd !== undefined ? parseScheduleDate(body.scheduleEnd) : existing.schedule_end;

    if (scheduleStart && scheduleEnd && Date.parse(scheduleEnd) <= Date.parse(scheduleStart)) {
      return res.status(400).json({ error: 'Schedule end time must be after start time.' });
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE links SET
        title = ?, url = ?, description = ?, thumbnail_url = ?, icon = ?,
        enabled = ?, schedule_start = ?, schedule_end = ?, updated_at = ?
       WHERE id = ? AND user_id = ?`
    ).run(
      title,
      url,
      description,
      thumbnailUrl,
      icon,
      enabled,
      scheduleStart,
      scheduleEnd,
      now,
      linkId,
      req.authUser!.id
    );

    const updated = db.prepare('SELECT * FROM links WHERE id = ?').get(linkId) as unknown as DbLinkRow;
    return res.json({ link: mapLink(updated) });
  });

  app.delete('/api/links/:id', requireAuth, (req: AuthedRequest, res) => {
    const linkId = sanitizeText(req.params.id, 64);
    const result = db
      .prepare('DELETE FROM links WHERE id = ? AND user_id = ?')
      .run(linkId, req.authUser!.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Link not found.' });
    }
    return res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Social Links API (Authenticated)
  // ---------------------------------------------------------------------------
  app.put('/api/socials', requireAuth, (req: AuthedRequest, res) => {
    const items = Array.isArray(req.body?.socials) ? req.body.socials : null;
    if (!items) {
      return res.status(400).json({ error: 'socials array is required.' });
    }

    const validated: Array<{
      id: string;
      platform: SocialPlatform;
      url: string;
      label: string;
      enabled: number;
      sortOrder: number;
    }> = [];

    for (let i = 0; i < Math.min(items.length, 20); i++) {
      const item = items[i];
      if (!item || typeof item !== 'object') continue;
      const platform = VALID_SOCIAL_PLATFORMS.has(item.platform) ? item.platform : 'custom';
      const urlCheck = validateSafeUrl(item.url, { allowEmpty: true });
      if (!urlCheck.ok) {
        return res.status(400).json({ error: `${platform}: ${urlCheck.error}` });
      }
      if (!urlCheck.value) continue;

      validated.push({
        id: typeof item.id === 'string' && item.id ? item.id.slice(0, 64) : crypto.randomUUID(),
        platform,
        url: urlCheck.value,
        label: sanitizeText(item.label, 40) || platform,
        enabled: item.enabled === false ? 0 : 1,
        sortOrder: i,
      });
    }

    db.prepare('DELETE FROM social_links WHERE user_id = ?').run(req.authUser!.id);
    const insert = db.prepare(
      `INSERT INTO social_links (id, user_id, platform, url, label, enabled, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );

    for (const s of validated) {
      insert.run(s.id, req.authUser!.id, s.platform, s.url, s.label, s.enabled, s.sortOrder);
    }

    const saved = db
      .prepare('SELECT * FROM social_links WHERE user_id = ? ORDER BY sort_order ASC')
      .all(req.authUser!.id) as unknown as DbSocialRow[];
    return res.json({ socials: saved.map(mapSocial) });
  });

  // ---------------------------------------------------------------------------
  // Analytics API (Authenticated Summary + Public Event Tracking)
  // ---------------------------------------------------------------------------
  app.get('/api/analytics/summary', requireAuth, (req: AuthedRequest, res) => {
    const userId = req.authUser!.id;
    const rangeParam = req.query.range === '30d' ? 30 : req.query.range === 'all' ? 90 : 7;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setUTCDate(endDate.getUTCDate() - (rangeParam - 1));
    const startKey = startDate.toISOString().slice(0, 10);

    const prevEndDate = new Date(startDate);
    prevEndDate.setUTCDate(prevEndDate.getUTCDate() - 1);
    const prevStartDate = new Date(prevEndDate);
    prevStartDate.setUTCDate(prevStartDate.getUTCDate() - (rangeParam - 1));
    const prevStartKey = prevStartDate.toISOString().slice(0, 10);
    const prevEndKey = prevEndDate.toISOString().slice(0, 10);

    const dayBuckets = new Map<string, { views: number; clicks: number }>();
    for (let i = rangeParam - 1; i >= 0; i--) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - i);
      dayBuckets.set(d.toISOString().slice(0, 10), { views: 0, clicks: 0 });
    }

    const dailyRows = db
      .prepare(
        `SELECT day_key, event_type, COUNT(*) as cnt
         FROM analytics_events
         WHERE user_id = ? AND day_key >= ?
         GROUP BY day_key, event_type`
      )
      .all(userId, startKey) as Array<{ day_key: string; event_type: string; cnt: number }>;

    let periodViews = 0;
    let periodClicks = 0;
    for (const r of dailyRows) {
      const bucket = dayBuckets.get(r.day_key);
      if (r.event_type === 'profile_view') {
        periodViews += r.cnt;
        if (bucket) bucket.views = r.cnt;
      } else if (r.event_type === 'link_click') {
        periodClicks += r.cnt;
        if (bucket) bucket.clicks = r.cnt;
      }
    }

    const prevViewsRow = db
      .prepare(
        `SELECT COUNT(*) as cnt FROM analytics_events
         WHERE user_id = ? AND event_type = 'profile_view' AND day_key >= ? AND day_key <= ?`
      )
      .get(userId, prevStartKey, prevEndKey) as { cnt: number };

    const weekDeltaPercent =
      prevViewsRow.cnt > 0
        ? Math.round(((periodViews - prevViewsRow.cnt) / prevViewsRow.cnt) * 100)
        : periodViews > 0
          ? 100
          : 0;

    const ctr = periodViews > 0 ? Math.min(100, Math.round((periodClicks / periodViews) * 1000) / 10) : 0;

    const links = db
      .prepare('SELECT id, title, url, icon, clicks_count FROM links WHERE user_id = ? ORDER BY clicks_count DESC LIMIT 8')
      .all(userId) as Array<{ id: string; title: string; url: string; icon: string; clicks_count: number }>;

    const totalLinkClicksAllTime = links.reduce((sum, l) => sum + l.clicks_count, 0);

    const deviceRows = db
      .prepare(
        `SELECT device_type, COUNT(*) as cnt
         FROM analytics_events
         WHERE user_id = ? AND day_key >= ?
         GROUP BY device_type`
      )
      .all(userId, startKey) as Array<{ device_type: string; cnt: number }>;

    let mobile = 0;
    let desktop = 0;
    for (const d of deviceRows) {
      if (d.device_type === 'mobile') mobile += d.cnt;
      else desktop += d.cnt;
    }

    const referrerRows = db
      .prepare(
        `SELECT referrer, COUNT(*) as cnt
         FROM analytics_events
         WHERE user_id = ? AND day_key >= ?
         GROUP BY referrer
         ORDER BY cnt DESC
         LIMIT 5`
      )
      .all(userId, startKey) as Array<{ referrer: string; cnt: number }>;

    const dailySeries = Array.from(dayBuckets.entries()).map(([day, vals]) => {
      const dateObj = new Date(`${day}T00:00:00Z`);
      const label =
        rangeParam <= 7
          ? dateObj.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })
          : dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
      return {
        day,
        label,
        views: vals.views,
        clicks: vals.clicks,
      };
    });

    const summary: AnalyticsSummary = {
      totalViews: periodViews,
      totalClicks: periodClicks,
      ctr,
      weekDeltaPercent,
      dailySeries,
      topLinks: links.map((l) => ({
        id: l.id,
        title: l.title,
        url: l.url,
        icon: (VALID_LINK_ICONS.has(l.icon as LinkIconType) ? l.icon : 'globe') as LinkIconType,
        clicks: l.clicks_count,
        sharePercent:
          totalLinkClicksAllTime > 0 ? Math.round((l.clicks_count / totalLinkClicksAllTime) * 100) : 0,
      })),
      deviceBreakdown: { mobile, desktop },
      recentReferrers: referrerRows.map((r) => ({ referrer: r.referrer || 'direct', count: r.cnt })),
    };

    return res.json(summary);
  });

  app.post('/api/analytics/track', trackLimiter, (req, res) => {
    const usernameCheck = validateUsername(req.body?.username);
    if (!usernameCheck.ok) {
      return res.status(400).json({ error: 'Invalid username.' });
    }

    const eventType = req.body?.eventType === 'link_click' ? 'link_click' : 'profile_view';
    const user = db.prepare('SELECT id FROM users WHERE username = ?').get(usernameCheck.value) as
      | { id: string }
      | undefined;
    if (!user) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    let validLinkId: string | null = null;
    if (eventType === 'link_click' && typeof req.body?.linkId === 'string') {
      const link = db
        .prepare('SELECT id FROM links WHERE id = ? AND user_id = ?')
        .get(req.body.linkId, user.id) as { id: string } | undefined;
      if (link) {
        validLinkId = link.id;
        db.prepare('UPDATE links SET clicks_count = clicks_count + 1 WHERE id = ?').run(link.id);
      }
    }

    const ua = String(req.headers['user-agent'] || '').toLowerCase();
    const deviceType = /mobile|android|iphone|ipad/.test(ua) ? 'mobile' : 'desktop';

    let referrer = 'direct';
    if (typeof req.body?.referrer === 'string' && req.body.referrer) {
      try {
        referrer = new URL(req.body.referrer).hostname.replace(/^www\./, '').slice(0, 64) || 'direct';
      } catch {
        referrer = sanitizeText(req.body.referrer, 64) || 'direct';
      }
    }

    const now = new Date().toISOString();
    const dayKey = now.slice(0, 10);

    db.prepare(
      `INSERT INTO analytics_events (id, user_id, event_type, link_id, referrer, device_type, day_key, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(crypto.randomUUID(), user.id, eventType, validLinkId, referrer, deviceType, dayKey, now);

    return res.status(202).json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Public Profile & Explore Directory
  // ---------------------------------------------------------------------------
  app.get('/api/public/profile/:username', (req, res) => {
    const cleanUsername = sanitizeText(req.params.username, 32).toLowerCase().replace(/^@/, '');
    const userRow = db.prepare('SELECT * FROM users WHERE username = ?').get(cleanUsername) as
      | DbUserRow
      | undefined;

    if (!userRow) {
      return res.status(404).json({ error: 'Creator profile not found.' });
    }

    const nowMs = Date.now();
    const allLinks = db
      .prepare('SELECT * FROM links WHERE user_id = ? ORDER BY sort_order ASC, created_at ASC')
      .all(userRow.id) as unknown as DbLinkRow[];
    const visibleLinks = allLinks.filter((l) => isLinkCurrentlyScheduled(l, nowMs));

    const socials = db
      .prepare('SELECT * FROM social_links WHERE user_id = ? AND enabled = 1 ORDER BY sort_order ASC')
      .all(userRow.id) as unknown as DbSocialRow[];

    return res.json({
      profile: mapUser(userRow, false),
      links: visibleLinks.map(mapLink),
      socials: socials.map(mapSocial),
    });
  });

  app.get('/api/explore', (req, res) => {
    const q = sanitizeText(req.query.q, 60).toLowerCase();
    const theme = typeof req.query.theme === 'string' && VALID_THEME_IDS.has(req.query.theme as ThemeId)
      ? req.query.theme
      : '';

    let sql = `
      SELECT u.*,
        (SELECT COUNT(*) FROM links l WHERE l.user_id = u.id AND l.enabled = 1) as link_count,
        (SELECT COUNT(*) FROM analytics_events a WHERE a.user_id = u.id AND a.event_type = 'profile_view') as view_count
      FROM users u
      WHERE 1 = 1
    `;
    const params: string[] = [];

    if (q) {
      sql += ` AND (LOWER(u.username) LIKE ? OR LOWER(u.display_name) LIKE ? OR LOWER(u.bio) LIKE ?)`;
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    if (theme) {
      sql += ` AND u.theme_id = ?`;
      params.push(theme);
    }

    sql += ` ORDER BY u.verified DESC, view_count DESC, u.created_at DESC LIMIT 36`;

    const rows = db.prepare(sql).all(...params) as unknown as Array<
      DbUserRow & { link_count: number; view_count: number }
    >;

    return res.json({
      creators: rows.map((r) => ({
        ...mapUser(r, false),
        linkCount: r.link_count,
        viewCount: r.view_count,
      })),
    });
  });
}
