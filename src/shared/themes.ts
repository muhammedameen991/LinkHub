import type { ThemeId, SocialPlatform, LinkIconType } from './types';

export interface EgyptianTheme {
  id: ThemeId;
  name: string;
  subtitle: string;
  isLight: boolean;
  bgGradient: string;
  surfaceBg: string;
  surfaceHover: string;
  accentColor: string;
  secondaryAccent: string;
  textColor: string;
  mutedTextColor: string;
  borderColor: string;
  previewSky: string;
  previewPyramid: string;
}

export const EGYPTIAN_THEMES: Record<ThemeId, EgyptianTheme> = {
  'pharaoh-gold': {
    id: 'pharaoh-gold',
    name: 'Pharaoh Gold',
    subtitle: 'Obsidian stone & gilded royal gold',
    isLight: false,
    bgGradient: 'linear-gradient(180deg, #12100C 0%, #0C0B09 60%, #17130D 100%)',
    surfaceBg: '#1B1813',
    surfaceHover: '#241F17',
    accentColor: '#C9A44C',
    secondaryAccent: '#E2C16B',
    textColor: '#EFE4CE',
    mutedTextColor: '#B8A88A',
    borderColor: 'rgba(201, 164, 76, 0.38)',
    previewSky: 'linear-gradient(180deg, #2D2212 0%, #17120A 100%)',
    previewPyramid: '#C9A44C',
  },
  'nile-night': {
    id: 'nile-night',
    name: 'Nile Night',
    subtitle: 'Midnight lapis river & starlight',
    isLight: false,
    bgGradient: 'linear-gradient(180deg, #101C29 0%, #18293B 55%, #0D1620 100%)',
    surfaceBg: '#192B3E',
    surfaceHover: '#223850',
    accentColor: '#D4B05A',
    secondaryAccent: '#6DA4D9',
    textColor: '#EAE2D0',
    mutedTextColor: '#9DB3C9',
    borderColor: 'rgba(212, 176, 90, 0.35)',
    previewSky: 'linear-gradient(180deg, #1A3352 0%, #0D1928 100%)',
    previewPyramid: '#D4B05A',
  },
  'papyrus-scroll': {
    id: 'papyrus-scroll',
    name: 'Papyrus Scroll',
    subtitle: 'Sunlit reed parchment & bronze ink',
    isLight: true,
    bgGradient: 'linear-gradient(180deg, #EFE3C8 0%, #E8D8B5 55%, #DFCCA3 100%)',
    surfaceBg: '#F6EEDB',
    surfaceHover: '#FFF9EC',
    accentColor: '#8C6239',
    secondaryAccent: '#C9A44C',
    textColor: '#1E1912',
    mutedTextColor: '#5E4E38',
    borderColor: 'rgba(140, 98, 57, 0.35)',
    previewSky: 'linear-gradient(180deg, #F5E7C6 0%, #DFC89A 100%)',
    previewPyramid: '#8C6239',
  },
  'temple-stone': {
    id: 'temple-stone',
    name: 'Temple Stone',
    subtitle: 'Carved Karnak sandstone & desert amber',
    isLight: false,
    bgGradient: 'linear-gradient(180deg, #241F19 0%, #1A1612 60%, #120F0C 100%)',
    surfaceBg: '#2B251E',
    surfaceHover: '#362E25',
    accentColor: '#D8C3A5',
    secondaryAccent: '#A79578',
    textColor: '#F2E9DA',
    mutedTextColor: '#B8AA96',
    borderColor: 'rgba(167, 149, 120, 0.38)',
    previewSky: 'linear-gradient(180deg, #4B3D2C 0%, #241D15 100%)',
    previewPyramid: '#D8C3A5',
  },
  'cleopatra-jewel': {
    id: 'cleopatra-jewel',
    name: 'Cleopatra Jewel',
    subtitle: 'Royal turquoise, lapis & gold filigree',
    isLight: false,
    bgGradient: 'linear-gradient(180deg, #131B2E 0%, #1A2238 50%, #0E1726 100%)',
    surfaceBg: '#1D2740',
    surfaceHover: '#263354',
    accentColor: '#2EC4B6',
    secondaryAccent: '#C9A44C',
    textColor: '#F3ECE0',
    mutedTextColor: '#A6B5CC',
    borderColor: 'rgba(46, 196, 182, 0.38)',
    previewSky: 'linear-gradient(180deg, #1D3E4E 0%, #161C33 100%)',
    previewPyramid: '#C9A44C',
  },
  'anubis-obsidian': {
    id: 'anubis-obsidian',
    name: 'Anubis Obsidian',
    subtitle: 'Deep basalt darkness & burnished gold',
    isLight: false,
    bgGradient: 'linear-gradient(180deg, #090807 0%, #0E0C0A 60%, #070605 100%)',
    surfaceBg: '#151310',
    surfaceHover: '#1E1B16',
    accentColor: '#E2BC5A',
    secondaryAccent: '#8C6239',
    textColor: '#EFE7D6',
    mutedTextColor: '#9E927B',
    borderColor: 'rgba(226, 188, 90, 0.32)',
    previewSky: 'linear-gradient(180deg, #1F1912 0%, #080706 100%)',
    previewPyramid: '#E2BC5A',
  },
};

export const THEME_LIST: EgyptianTheme[] = Object.values(EGYPTIAN_THEMES);

export const FONT_OPTIONS = [
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', sample: 'Clean Modern' },
  { id: 'Cinzel', label: 'Cinzel', sample: 'Temple Engraved' },
  { id: 'Cormorant Garamond', label: 'Cormorant Garamond', sample: 'Editorial Serif' },
  { id: 'DM Sans', label: 'DM Sans', sample: 'Geometric Sans' },
  { id: 'JetBrains Mono', label: 'JetBrains Mono', sample: 'Monospace' },
];

export const SOCIAL_PLATFORMS: Array<{ id: SocialPlatform; label: string; placeholder: string }> = [
  { id: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/username' },
  { id: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@channel' },
  { id: 'github', label: 'GitHub', placeholder: 'https://github.com/username' },
  { id: 'x', label: 'X', placeholder: 'https://x.com/username' },
  { id: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@username' },
  { id: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' },
  { id: 'discord', label: 'Discord', placeholder: 'https://discord.gg/invite' },
  { id: 'telegram', label: 'Telegram', placeholder: 'https://t.me/username' },
  { id: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/1234567890' },
  { id: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/username' },
  { id: 'custom', label: 'Website / Custom', placeholder: 'https://yourdomain.com' },
];

export const LINK_ICON_OPTIONS: Array<{ id: LinkIconType; label: string }> = [
  { id: 'globe', label: 'Website' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'github', label: 'GitHub' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'x', label: 'X / Twitter' },
  { id: 'discord', label: 'Discord' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'scroll', label: 'Scroll / Article' },
  { id: 'crown', label: 'Featured / VIP' },
  { id: 'link', label: 'External Link' },
];

export const AVATAR_PRESETS = [
  'preset:anubis',
  'preset:pharaoh',
  'preset:horus',
  'preset:lotus',
  'preset:scarab',
  'preset:pyramid',
];
