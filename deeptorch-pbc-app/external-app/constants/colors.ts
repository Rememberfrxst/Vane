// ─── Design tokens derived from Vane globals.css (dark/light modes) ──────────
// Dark: oklch(21.67% .002 197.04) = #0f1014 (bg-100)
// Super-clr: oklch(185.66° 60.31% 48.47%) = #20B8CD (accent teal)

export const Colors = {
  dark: {
    // Backgrounds — pure black mobile-first like Perplexity
    background:        '#0f0f0f',       // bg-100 dark (near black)
    backgroundRaised:  '#1a1a1a',       // bg-000 dark (card surfaces)
    backgroundSubtler: '#141414',       // slightly lifted
    backgroundSubtle:  '#252525',       // hover states, chips
    // Borders
    border:            'rgba(255,255,255,0.10)',  // --border-default dark
    borderSubtle:      'rgba(255,255,255,0.06)',
    // Text
    textForeground:    '#F8F6F0',       // --text-000 dark (warm white from pale-yellow)
    textQuiet:         '#9A9590',       // --text-400 dark (warm grey)
    textQuiter:        '#5C5856',       // --text-500 dark (muted)
    // Accent — Vane's --super-clr = oklch(185.66 60.31% 48.47%)
    accent:            '#20B8CD',
    accentBg:          'rgba(32,184,205,0.10)',
    accentHover:       '#1a9db0',
    // Chat bubbles
    userBubble:        '#2F2F2F',       // --theme-user-msg-bg dark
    // Input
    inputBg:           '#1c1c1c',
    // Drawer / sidebar
    drawerBg:          '#111111',
    // Status colors
    success:           '#34D399',
    warning:           '#FBBF24',
    error:             '#EF4444',
    // Card
    cardBg:            '#161616',
    // Overlay
    overlay:           'rgba(0,0,0,0.6)',
    shimmer:           'rgba(255,255,255,0.05)',
    // Code blocks (from snippet vars)
    codeBackground:    '#0a0a0a',
    codeBorder:        'rgba(255,255,255,0.08)',
  },
  light: {
    background:        '#FAFAF8',       // --bg-100 light (warm off-white)
    backgroundRaised:  '#F5F3EE',       // --bg-200 light
    backgroundSubtler: '#F0EDE7',       // --bg-300 light
    backgroundSubtle:  '#E9E5DD',       // --bg-400 light
    border:            'rgba(0,0,0,0.10)',  // --border-default light
    borderSubtle:      'rgba(0,0,0,0.06)',
    textForeground:    '#1A1917',       // --text-000 light (warm dark)
    textQuiet:         '#6B6560',       // --text-400 light
    textQuiter:        '#A09C96',       // --text-500 light
    accent:            '#20B8CD',
    accentBg:          'rgba(32,184,205,0.08)',
    accentHover:       '#1a9db0',
    userBubble:        '#E8E4DC',       // --theme-user-msg-bg light
    inputBg:           '#F0EDE7',
    drawerBg:          '#F5F3EE',
    success:           '#10B981',
    warning:           '#F59E0B',
    error:             '#DC2626',
    cardBg:            '#F9F7F3',
    overlay:           'rgba(0,0,0,0.3)',
    shimmer:           'rgba(0,0,0,0.03)',
    codeBackground:    '#F0EDE7',
    codeBorder:        'rgba(0,0,0,0.08)',
  },
};

export type ThemeColors = typeof Colors.dark;
