export const COLORS = {
  background: '#050a1a',
  backgroundMid: '#0a1128',
  backgroundLight: '#0f1a3d',
  card: 'rgba(15, 26, 61, 0.85)',
  cardBorder: 'rgba(100, 130, 255, 0.15)',

  accent: '#7b6ff0',
  accentLight: '#a89bf8',
  accentGlow: 'rgba(123, 111, 240, 0.3)',

  gold: '#f0c060',
  goldGlow: 'rgba(240, 192, 96, 0.3)',

  text: '#e8eaf6',
  textSecondary: 'rgba(200, 210, 255, 0.6)',
  textDim: 'rgba(150, 165, 220, 0.4)',

  tabActive: '#a89bf8',
  tabInactive: 'rgba(150, 165, 220, 0.4)',

  planets: {
    Sun: { color: '#FFD700', glow: 'rgba(255, 215, 0, 0.35)', bg: 'rgba(255, 215, 0, 0.12)' },
    Moon: { color: '#C0D8FF', glow: 'rgba(192, 216, 255, 0.35)', bg: 'rgba(192, 216, 255, 0.12)' },
    Mars: { color: '#FF5E5E', glow: 'rgba(255, 94, 94, 0.35)', bg: 'rgba(255, 94, 94, 0.12)' },
    Mercury: { color: '#7DE8C8', glow: 'rgba(125, 232, 200, 0.35)', bg: 'rgba(125, 232, 200, 0.12)' },
    Jupiter: { color: '#FFB347', glow: 'rgba(255, 179, 71, 0.35)', bg: 'rgba(255, 179, 71, 0.12)' },
    Venus: { color: '#FF9ECD', glow: 'rgba(255, 158, 205, 0.35)', bg: 'rgba(255, 158, 205, 0.12)' },
    Saturn: { color: '#C5A55A', glow: 'rgba(197, 165, 90, 0.35)', bg: 'rgba(197, 165, 90, 0.12)' },
  },

  categories: {
    creative: { color: '#FF9ECD', bg: 'rgba(255, 158, 205, 0.12)' },
    financial: { color: '#FFB347', bg: 'rgba(255, 179, 71, 0.12)' },
    communication: { color: '#7DE8C8', bg: 'rgba(125, 232, 200, 0.12)' },
    health: { color: '#FF5E5E', bg: 'rgba(255, 94, 94, 0.12)' },
    travel: { color: '#60CFFF', bg: 'rgba(96, 207, 255, 0.12)' },
    learning: { color: '#B4A0FF', bg: 'rgba(180, 160, 255, 0.12)' },
  },

  success: '#4ade80',
  border: 'rgba(100, 130, 255, 0.12)',
  separator: 'rgba(100, 130, 255, 0.08)',
};

export default {
  light: {
    text: COLORS.text,
    background: COLORS.background,
    tint: COLORS.accent,
    tabIconDefault: COLORS.tabInactive,
    tabIconSelected: COLORS.tabActive,
  },
};
