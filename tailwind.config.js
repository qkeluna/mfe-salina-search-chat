/** @type {import('tailwindcss').Config} */
// eslint-disable-next-line import/no-import-module-exports
import TailwindAnimate from 'tailwindcss-animate';

module.exports = {
  darkMode: ['class'],
  content: [
    './public/**/*.html',
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    backgroundImage: {
      timestamp:
        'linear-gradient(90deg, rgb(154, 164, 178) 0px, rgb(154, 164, 178) 2%, transparent 2%), linear-gradient(rgb(255, 255, 255) 40%, transparent 40%), linear-gradient(90deg, transparent 20%, rgb(154, 164, 178) 20%, rgb(154, 164, 178) 22%, transparent 22%, transparent 40%, rgb(154, 164, 178) 40%, rgb(154, 164, 178) 42%, transparent 42%, transparent 60%, rgb(154, 164, 178) 60%, rgb(154, 164, 178) 62%, transparent 62%, transparent 80%, rgb(154, 164, 178) 80%, rgb(154, 164, 178) 82%, transparent 82%)',
    },
    extend: {
      keyframes: {
        'accordion-down': {
          from: { height: 0 },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: 0 },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
      padding: {
        small: '8px',
        medium: '16px',
        large: '20px',
        xl: '24px',
      },
      borderRadius: {
        container: '16px',
        innerRadius: '8px',
      },
      colors: {
        borderColor: {
          400: '#E4E4E7',
        },
        slate: {
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
        },
        primary: {
          foreground: 'white',
          100: '#FFE3E0',
          400: '#3738A8',
          500: '#E05044',
        },
        secondary: {
          500: '#01010B',
          400: '#383838',
        },
        background: {
          600: '#FBFAF9',
          500: '#FBFAF8',
          400: '#EBEAE9',
          300: '#EDECEC',
          100: '#FFFFFF',
        },
        trans: {
          100: 'rgba(0, 0, 0, 0.3)',
          200: 'rgba(0, 0, 0, 0.5)',
          300: 'rgba(113, 113, 113, 0.6)',
        },
        gray: {
          100: '#F4F4F4',
          200: '#F5F5F5',
          300: '#F7F7F7',
          400: '#EBEAE9',
          500: '#E4E4E7', // hover color
          800: '#3F3F3E',
          900: '#01010B',
        },
        textPrimary: {
          400: '#717171',
          500: '#7B7B80',
        },

        // background
        'background-main': 'rgb(var(--color-background-main) / <alpha-value>)',
        'background-home-agents':
          'rgb(var(--color-background-home-agents) / <alpha-value>)',
        'background-translated':
          'rgb(var(--color-background-translated) / <alpha-value>)',
        'button-new-chat': 'rgb(var(--color-button-new-chat) / <alpha-value>)',
        'accent-main': 'rgb(var(--color-accent-main) / <alpha-value>)',
        'message-preview-minimap':
          'rgb(var(--color-message-preview-minimap) / <alpha-value>)',
        'user-chat': 'rgb(var(--color-user-chat) / <alpha-value>)',
        'card-main': 'rgb(var(--color-card-main) / <alpha-value>)',
        'input-and-foreground-main':
          'rgb(var(--color-input-and-foreground-main) / <alpha-value>)',
        'input-field': 'rgb(var(--color-input-field) / <alpha-value>)',
        'input-custom-textarea':
          'rgb(var(--color-input-custom-textarea) / <alpha-value>)',
        'nav-main': 'rgb(var(--color-nav-main) / <alpha-value>)',
        'home-card': 'rgb(var(--color-home-card) / <alpha-value>)',
        'home-field': 'rgb(var(--color-home-field) / <alpha-value>)',
        'message-bar-files':
          'rgb(var(--color-message-bar-files) / <alpha-value>)',
        'message-bar-main':
          'rgb(var(--color-message-bar-main) / <alpha-value>)',
        'language-dropdown-nav':
          'rgb(var(--color-language-dropdown-nav) / <alpha-value>)',
        'single-folder': 'rgb(var(--color-single-folder) / <alpha-value>)',
        'code-block': 'rgb(var(--color-code-block) / <alpha-value>)',
        'skeleton-main': 'rgb(var(--color-skeleton-main) / <alpha-value>)',
        'folder-main': 'rgb(var(--color-folder-main) / <alpha-value>)',
        'note-card': 'rgb(var(--color-note-card) / <alpha-value>)',
        'tooltip-main': 'rgb(var(--color-tooltip-main) / <alpha-value>)',

        'popup-menu': 'rgb(var(--color-popup-menu) / <alpha-value>)',
        'collection-card': 'rgb(var(--color-collection-card) / <alpha-value>)',
        'card-button': 'rgb(var(--color-card-button) / <alpha-value>)',
        'card-hover': 'rgb(var(--color-card-hover) / <alpha-value>)',
        'disabled-main':
          'rgb(var(--color-disabled-main) / var(--opacity-disabled-main))',
        'textarea-main': 'rgb(var(--color-textarea-main) / <alpha-value>)',
        'header-card': 'rgb(var(--color-header-card) / <alpha-value>)',
        'header-button': 'rgb(var(--color-header-button) / <alpha-value>)',
        'header-search': 'rgb(var(--color-header-search) / <alpha-value>)',
        'single-file': 'rgb(var(--color-single-file) / <alpha-value>)',
        'audio-visualizer':
          'rgb(var(--color-audio-visualizer) / <alpha-value>)',

        // icon
        'icon-main': 'rgb(var(--color-icon-main) / <alpha-value>)',
        'info-circle': 'rgb(var(--color-info-circle) / <alpha-value>)',
        'icon-library': 'rgb(var(--color-icon-library) / <alpha-value>)',
        'icon-project': 'rgb(var(--color-icon-project) / <alpha-value>)',

        // stroke
        'stroke-main': 'rgb(var(--color-stroke-main) / <alpha-value>)',
        'stroke-public-nav':
          'rgb(var(--color-stroke-public-nav) / <alpha-value>)',
        'stroke-auth-nav': 'rgb(var(--color-stroke-auth-nav) / <alpha-value>)',
        'stroke-card': 'rgb(var(--color-stroke-card) / <alpha-value>)',

        // text
        'placeholder-main':
          'rgb(var(--color-placeholder-main) / <alpha-value>)',
        'placeholder-dark':
          'rgb(var(--color-placeholder-dark) / <alpha-value>)',
        'text-main': 'hsl(var(--color-text-main))',
        'text-heading': 'rgb(var(--color-text-heading) / <alpha-value>)',
        'text-paragraph': 'rgb(var(--color-text-paragraph) / <alpha-value>)',
        'text-transcript-header':
          'rgb(var(--color-text-transcript-header) / <alpha-value>)',
        'text-transcript-header-active':
          'rgb(var(--color-text-transcript-header-active) / <alpha-value>)',

        // hover
        'hover-main': 'rgb(var(--color-hover-main) / <alpha-value>)',
        'hover-icon': 'rgb(var(--color-hover-icon) / <alpha-value>)',
        'hover-dropdown': 'rgb(var(--color-hover-dropdown) / <alpha-value>)',
        'hover-home-dropdown':
          'rgb(var(--color-hover-home-dropdown) / <alpha-value>)',
        'hover-suggested-replies':
          'rgb(var(--color-hover-suggested-replies) / <alpha-value>)',
        'hover-card': 'rgb(var(--color-hover-card) / <alpha-value>)',
        'hover-collection-modal':
          'rgb(var(--color-hover-collection-modal) / <alpha-value>)',
        'hover-source-option':
          'rgb(var(--color-hover-source-option) / <alpha-value>)',
        'hover-button-chat':
          'rgb(var(--color-hover-button-chat) / <alpha-value>)',
        'hover-collection-card':
          'rgb(var(--color-hover-collection-card) / <alpha-value>)',

        // shadow
        'shadow-main': 'rgb(var(--color-shadow-main) / <alpha-value>)',
      },

      fontSize: {
        xxs: '10px',
      },

      boxShadow: {
        shadowHover: `0px 0.3px 0.2px hsl(var(--shadow-color) / 0.76),
        0px 0.7px 0.6px -0.7px hsl(var(--shadow-color) / 0.68),
        0px 1.6px 1.3px -1.3px hsl(var(--shadow-color) / 0.59),
        0px 3.7px 3px -2px hsl(var(--shadow-color) / 0.5),
        0px 7.6px 6.2px -2.6px hsl(var(--shadow-color) / 0.41),
        -0.1px 14px 11.3px -3.3px hsl(var(--shadow-color) / 0.33),
        -0.1px 23.5px 19px -3.9px hsl(var(--shadow-color) / 0.24),
        -0.2px 36.7px 29.7px -4.6px hsl(var(--shadow-color) / 0.15)`,
        messageBar: `var(--shadow-message-bar-default)`,
        messageBarFocused: `var(--shadow-message-bar-focused)`,
        inputFocused: `0px 12px 24px 0px rgb(var(--color-shadow-main) / 0.02),
        0px 0px 6px 0px rgb(var(--color-shadow-main) / 0.04),
        0px 2px 4px 0px rgb(var(--color-shadow-main) / 0.06)`,
        inputFieldFocused: `var(--shadow-inputfield-focused)`,
        shareChat: `0px 4px 8px 0px rgba(0, 0, 0, 0.04), 0px 12px 24px 0px rgba(0, 0, 0, 0.03), 0px 20px 40px 0px rgba(0, 0, 0, 0.01)`,
        popupMenu: `0px 4px 20px 0px rgba(0, 0, 0, 0.05), 0px -1px 20px 0px rgba(0, 0, 0, 0.05)`,
        popUpDefault: `var(--shadow-pop-up-default)`,
      },

      screens: {
        md: '770px',
        '3xl': '1320px',
      },
    },
  },
  plugins: [TailwindAnimate],
};
