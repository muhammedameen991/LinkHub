export type ThemeId =
  | 'pharaoh-gold'
  | 'nile-night'
  | 'papyrus-scroll'
  | 'temple-stone'
  | 'cleopatra-jewel'
  | 'anubis-obsidian';

export type ButtonStyle = 'rounded' | 'sharp' | 'pill' | 'carved';
export type ButtonBorder = 'gold' | 'subtle' | 'glow' | 'double';
export type OrnamentType = 'eye_of_horus' | 'ankh' | 'winged_sun' | 'lotus' | 'none';
export type LayoutStyle = 'classic' | 'compact' | 'cards';

export type SocialPlatform =
  | 'instagram'
  | 'youtube'
  | 'github'
  | 'facebook'
  | 'x'
  | 'tiktok'
  | 'linkedin'
  | 'discord'
  | 'telegram'
  | 'whatsapp'
  | 'custom';

export type LinkIconType =
  | 'youtube'
  | 'github'
  | 'globe'
  | 'discord'
  | 'instagram'
  | 'x'
  | 'tiktok'
  | 'linkedin'
  | 'telegram'
  | 'whatsapp'
  | 'facebook'
  | 'scroll'
  | 'crown'
  | 'link';

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  verified: boolean;
  themeId: ThemeId;
  customBg: string;
  customAccent: string;
  customText: string;
  fontFamily: string;
  buttonStyle: ButtonStyle;
  buttonBorder: ButtonBorder;
  ornament: OrnamentType;
  layoutStyle: LayoutStyle;
  darkMode: boolean;
  createdAt: string;
}

export interface LinkItem {
  id: string;
  userId: string;
  title: string;
  url: string;
  description: string;
  thumbnailUrl: string;
  icon: LinkIconType;
  enabled: boolean;
  sortOrder: number;
  scheduleStart: string | null;
  scheduleEnd: string | null;
  clicksCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SocialLinkItem {
  id: string;
  userId: string;
  platform: SocialPlatform;
  url: string;
  label: string;
  enabled: boolean;
  sortOrder: number;
}

export interface PublicProfilePayload {
  profile: UserProfile;
  links: LinkItem[];
  socials: SocialLinkItem[];
}

export interface DailyStatPoint {
  day: string;
  label: string;
  views: number;
  clicks: number;
}

export interface AnalyticsSummary {
  totalViews: number;
  totalClicks: number;
  ctr: number;
  weekDeltaPercent: number;
  dailySeries: DailyStatPoint[];
  topLinks: Array<{
    id: string;
    title: string;
    url: string;
    icon: LinkIconType;
    clicks: number;
    sharePercent: number;
  }>;
  deviceBreakdown: {
    mobile: number;
    desktop: number;
  };
  recentReferrers: Array<{
    referrer: string;
    count: number;
  }>;
}

export interface SessionInfo {
  id: string;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
  current: boolean;
}
