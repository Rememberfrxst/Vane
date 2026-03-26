import { text } from 'stream/consumers'
import type { Config } from 'tailwindcss'
import { DEFAULT_CIPHERS } from 'tls'
const { fontFamily } = require('tailwindcss/defaultTheme')

const config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}'
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px'
      }
    },
    extend: {
      colors: {
        bg: {
          '000': 'hsl(var(--bg-000) / <alpha-value>)',
          100: 'hsl(var(--bg-100) / <alpha-value>)',
          200: 'hsl(var(--bg-200) / <alpha-value>)',
          300: 'hsl(var(--bg-300) / <alpha-value>)',
          400: 'hsl(var(--bg-400) / <alpha-value>)',
          500: 'hsl(var(--bg-500) / <alpha-value>)',
          600: 'hsl(var(--bg-600) / <alpha-value>)',
          700: 'hsl(var(--bg-700) / <alpha-value>)',
          800: 'hsl(var(--bg-800) / <alpha-value>)',
          900: 'hsl(var(--bg-900) / <alpha-value>)',
        },
        text: {
          '000': 'hsl(var(--text-000) / <alpha-value>)',
          100: 'oklch(var(--text-100) / <alpha-value>)',
          200: 'oklch(var(--text-200) / <alpha-value>)',
          300: 'oklch(var(--text-300) / <alpha-value>)',
        },
        border: 'hsl(var(--border))',
        base: 'oklch(var(--background-base-color) / <alpha-value>)',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        'offset': 'oklch(var(--offset-color))',
        foreground: 'oklch(var(--foreground-text))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
          blue: {
            DEFAULT: 'hsl(var(--accent-blue))',
            foreground: 'hsl(var(--accent-blue-foreground))',
            border: 'hsl(var(--accent-blue-border))'
          }
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))'
        },


        'token-border-default': 'hsl(var(--border-default))',
        'contra': 'oklch(var(--foreground-text))',
        'scrollbar-bubble-token': 'hsl(var(--scrollbar-bubble-background))',
        'snippet-header-token': 'hsl(var(--snippet-header-token))',
        'snippet-background': 'hsl(var(--snippet-background))',
        'snippet-border-token': 'hsl(var(--snippet-border-token))',
        'theme-user-msg-bg': 'hsl(var(--theme-user-msg-bg))',
        'token-text-secondary': 'hsl(var(--text-secondary))',
        'token-text-hover': 'hsl(var(--text-hover))',
        'hexa-tone': 'hsl(var(--hexa-tone-bg-l1))',
        'forground-raised': 'hsl(var(--foreground-color))',
        'throne': 'hsl(var(--throne-card-bg))',
        'super': 'hsl(var(--super-clr))',
        'float': 'oklch(var(--pale-cyan-300))',
        'navbar-clr': 'var(--header-dark-bg)',
        'subtler': 'oklch(var(--background-subtler-color))',
        'subtle': 'oklch(var(--background-subtle-color))',
        'lbh179034': 'oklch(var(--foreground-color))',
        'quiet': 'oklch(var(--foreground-quiet-color))',
        'quiter': 'oklch(var(--foreground-quiter-color))',
        'subtlest': 'oklch(var(--foreground-subtlest-color))',
        'raised': 'oklch(var(--raised-background))',
        'inverse': 'oklch(var(--foreground-inverse-color))',
        'button-clr-bg': 'oklch(var(--button-color) / <alpha-value>)',
        'nero': 'oklch(var(--main-text-clr))',
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))'
        }
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0'
          },
          to: {
            height: 'var(--radix-accordion-content-height)'
          }
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)'
          },
          to: {
            height: '0'
          }
        },
        'collapse-down': {
          from: {
            height: '0',
            opacity: '0'
          },
          to: {
            height: 'var(--radix-collapsible-content-height)',
            opacity: '1'
          }
        },
        'collapse-up': {
          from: {
            height: 'var(--radix-collapsible-content-height)',
            opacity: '1'
          },
          to: {
            height: '0',
            opacity: '0'
          }
        },
        'slide-in-right': {
          from: {
            transform: 'translateX(100%)',
            opacity: '0'
          },
          to: {
            transform: 'translateX(0)',
            opacity: '1'
          }
        },
        'slide-out-right': {
          from: {
            transform: 'translateX(0)',
            opacity: '1'
          },
          to: {
            transform: 'translateX(100%)',
            opacity: '0'
          }
        }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'collapse-down': 'collapse-down 0.1s ease-in-out',
        'collapse-up': 'collapse-up 0.1s ease-in-out',
        'slide-in-right': 'slide-in-right 0.2s ease-out',
        'slide-out-right': 'slide-out-right 0.2s ease-out'
      },
      fontFamily: {
        sans: [
          'var(--pplx-sans)',
          'Plus Jakarta Sans',
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'Noto Sans',
          'var(--pplx-cjk-sans)',
          'sans-serif',
          'Apple Color Emoji',
          'Segoe UI Emoji',
          'Segoe UI Symbol',
          'Noto Color Emoji'
        ],
        mono: ['var(--font-ibm-plex-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', '"Liberation Mono"', '"Courier New"', 'monospace'],
        apple: ['ui-sans-serif', '-apple-system', 'system-ui', 'Segoe UI', 'Helvetica', 'Apple Color Emoji', 'Arial', 'sans-serif', 'Segoe UI Emoji', 'Segoe UI Symbol'],
        neno: ['"EditorialToday"', 'serif'],
        alte: ['"AlteHaasGrotesk"', 'sans-serif'],
      }
    }
  },
  plugins: [require('tailwindcss-animate'), require('tailwind-scrollbar'), require('@tailwindcss/typography')]
} satisfies Config

export default config
