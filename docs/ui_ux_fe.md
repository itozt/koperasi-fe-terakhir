# UI/UX Frontend Documentation - Portal FE

**Version**: 2.0.0  
**Last Updated**: 2026-01-02  
**Project**: ERP Portal Frontend  
**Purpose**: Reference guide for consistent UI/UX refactoring across ERP
ecosystem

---

## Table of Contents

1. [Overview](#overview)
2. [Visual Design Reference](#visual-design-reference)
3. [Layout Architecture](#layout-architecture)
4. [Sidebar Design Pattern](#sidebar-design-pattern)
5. [Color Palette (Dark & Light Mode)](#color-palette-dark--light-mode)
6. [Typography](#typography)
7. [shadcn/ui Component System](#shadcnui-component-system)
8. [Theme Switching Mechanics](#theme-switching-mechanics)
9. [Language Switching Mechanics](#language-switching-mechanics)
10. [Design System Implementation](#design-system-implementation)
11. [Storage & Configuration](#storage--configuration)
12. [Build Configuration](#build-configuration)

---

## Overview

Portal-FE implements a **professional enterprise portal** with a warm,
accessible design system. This documentation serves as the **definitive
reference** for refactoring other ERP web applications to maintain visual
consistency across the ecosystem.

### Technology Stack

- **Framework**: Next.js 15 (App Router, Server Components)
- **Styling**: Tailwind CSS 3.4+ with CSS Variables
- **UI Components**: shadcn/ui (New York style variant)
- **Theme**: next-themes (dark/light/system modes)
- **i18n**: i18next with 16+ languages
- **Icons**: Lucide React
- **Color Scheme**: Stone Gray + Orange Terracotta accents

### Design Philosophy

The design system prioritizes:

- ✅ **Professional Warmth**: Stone grays with vibrant orange accents
- ✅ **Accessibility**: WCAG AA compliant color contrasts
- ✅ **Consistency**: CSS variables for dynamic theming
- ✅ **Responsiveness**: Mobile-first with collapsible sidebar
- ✅ **Performance**: Next.js optimizations, standalone Docker builds
- ✅ **Cross-domain**: Shared auth/theme between portal._ and erp._ subdomains

---

## Visual Design Reference

### Dark Mode Implementation

![Dark Mode Screenshot](C:/Users/Surip/.gemini/antigravity/brain/276369d3-5e6f-4610-a0e9-5e17eec36c4e/uploaded_image_0_1767315295366.png)

**Key Characteristics**:

- **Background**: Deep charcoal (`#0c0a09` - Stone-950)
- **Sidebar**: Dark stone (`Stone-950` with subtle borders)
- **Active Items**: Orange-brown highlight (`Orange-900/40` background,
  `Orange-300` text)
- **Text**: Light gray (`Stone-200` - `#e7e5e4`)
- **Accent**: Bright orange (`Orange-600` - `#ea580c`)
- **Charts**: Orange gradient fills on dark canvas
- **Cards**: Dark panels with subtle shadows

### Light Mode Implementation

![Light Mode Screenshot](C:/Users/Surip/.gemini/antigravity/brain/276369d3-5e6f-4610-a0e9-5e17eec36c4e/uploaded_image_1_1767315295366.png)

**Key Characteristics**:

- **Background**: Soft warm white (`#fafaf9` - Stone-50)
- **Sidebar**: Clean white (`Stone-50` with light borders)
- **Active Items**: Soft orange tint (`Orange-50` background, `Orange-700` text)
- **Text**: Warm dark gray (`Stone-700` - `#44403c`)
- **Accent**: Vibrant orange (`Orange-600` - `#ea580c`)
- **Charts**: Orange gradient on light canvas with beige fill
- **Cards**: White panels with subtle shadows

### Common Design Elements

Both modes share:

- **Consistent Orange Brand Color**: Acts as the primary CTA and active state
  indicator
- **Collapsible Sidebar**: Icon-based collapse with 16rem expanded, 3rem
  collapsed
- **Sticky Header**: Backdrop blur with breadcrumbs and notifications
- **Rounded Corners**: `md` (0.375rem) for panels and buttons
- **Typography**: Nunito font family across all text
- **Shadows**: Subtle elevation on cards and dropdowns

---

## Layout Architecture

### Three-Layer Structure

Portal-FE uses a **nested layout pattern** with three distinct layers:

```
RootLayout (layout.tsx)
└── ProviderComponent
    ├── ThemeProvider (next-themes)
    ├── QueryClientProvider (React Query)
    ├── Redux Provider
    └── AuthProvider
        └── AuthLayout (auth/layout.tsx)
            └── AuthGuard
                └── PortalLayout (auth/portal/layout.tsx)
                    ├── SidebarProvider
                    ├── AppSidebar
                    └── SidebarInset
                        ├── Header (sticky, backdrop-blur)
                        └── Main Content
```

### Layer 1: Root Layout

**File**: `src/app/layout.tsx`

```tsx
export default function RootLayout({ children }) {
  return (
    <html lang='en' data-scroll-behavior='smooth' suppressHydrationWarning>
      <head />
      <body className={nunito.variable}>
        <ProviderComponent>{children}</ProviderComponent>
      </body>
    </html>
  );
}
```

**Responsibilities**:

- HTML document structure
- Font loading (Nunito from Google Fonts)
- SEO metadata
- Hydration management

### Layer 2: Provider Wrapper

**File**: `src/components/layouts/provider-component.tsx`

```tsx
<QueryClientProvider client={queryClient}>
  <Provider store={store}>
    <ThemeProvider
      attribute='class' // CSS class-based theming
      defaultTheme='system' // Respects OS preference
      enableSystem // Dark/light detection
      disableTransitionOnChange // Prevents flash
      storageKey='theme' // localStorage key
    >
      <AuthProvider>
        <ReactQueryDevtools initialIsOpen={true} />
        <Suspense fallback={<DefaultLoadingFallback />}>
          <App>{children}</App>
        </Suspense>
      </AuthProvider>
    </ThemeProvider>
  </Provider>
</QueryClientProvider>
```

**Providers Stack**:

1. **QueryClientProvider**: Server state management (React Query)
2. **Redux Provider**: Client state management
3. **ThemeProvider**: Dark/light mode controller
4. **AuthProvider**: Authentication context
5. **Suspense**: Loading state boundaries

### Layer 3: Portal Layout

**File**: `src/app/(auth)/(portal)/layout.tsx`

```tsx
export default function PortalLayout({ children }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        {/* Sticky Header */}
        <header
          className='sticky top-0 z-50 flex h-14 items-center gap-4 
                           border-b border-stone-200 bg-stone-50/80 px-4 
                           backdrop-blur-sm dark:border-stone-800 
                           dark:bg-stone-950/80'
        >
          <SidebarTrigger className='-ml-1' />
          <div className='flex-1'>
            <AutoBreadcrumb homeLabel='Portal' />
          </div>
          <NotificationDropdown />
        </header>

        {/* Main Content Area */}
        <main className='flex-1 overflow-auto p-6'>{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
```

**Layout Components**:

| Component              | Purpose               | Key Props                     |
| ---------------------- | --------------------- | ----------------------------- |
| `SidebarProvider`      | Sidebar state context | Controls open/collapsed state |
| `AppSidebar`           | Navigation sidebar    | Menu groups, user profile     |
| `SidebarInset`         | Main content wrapper  | Flex container with padding   |
| `SidebarTrigger`       | Toggle button         | Icon-based collapse control   |
| `AutoBreadcrumb`       | Navigation trail      | Dynamic route-based crumbs    |
| `NotificationDropdown` | Alerts dropdown       | Bell icon with badge          |

### Visual Layout Breakdown

```
┌─────────────────────────────────────────────────────────┐
│ ┌─────────┐ ┌─────────────────────────────────────────┐ │
│ │         │ │  Header (sticky, backdrop-blur)         │ │
│ │         │ │  [☰] Breadcrumb          [🔔 Profile]   │ │
│ │ App     │ ├─────────────────────────────────────────┤ │
│ │ Sidebar │ │                                         │ │
│ │         │ │                                         │ │
│ │ (16rem  │ │        Main Content Area                │ │
│ │  or     │ │        (p-6, overflow-auto)             │ │
│ │  3rem)  │ │                                         │ │
│ │         │ │                                         │ │
│ └─────────┘ └─────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Responsive Behavior

| Breakpoint               | Sidebar Behavior                | Content Width           |
| ------------------------ | ------------------------------- | ----------------------- |
| **Mobile** (`< md`)      | Overlay sheet (18rem)           | Full width              |
| **Tablet** (`md` - `lg`) | Collapsible icon (3rem ⇄ 16rem) | `calc(100vw - sidebar)` |
| **Desktop** (`lg+`)      | Persistent expanded (16rem)     | `calc(100vw - sidebar)` |

**Keyboard Shortcut**: `Cmd/Ctrl + B` toggles sidebar

---

## Sidebar Design Pattern

---

## Color Palette

### Primary Colors

Defined in `tailwind.config.mjs`:

| Color         | Default Value | Light Variant | Dark Light Variant      | Usage                         |
| ------------- | ------------- | ------------- | ----------------------- | ----------------------------- |
| **Primary**   | `#4361ee`     | `#eaf1ff`     | `rgba(67,97,238,.15)`   | Main brand color, CTAs        |
| **Secondary** | `#805dca`     | `#ebe4f7`     | `rgb(128 93 202 / 15%)` | Secondary actions             |
| **Success**   | `#00ab55`     | `#ddf5f0`     | `rgba(0,171,85,.15)`    | Success states, confirmations |
| **Danger**    | `#e7515a`     | `#fff5f5`     | `rgba(231,81,90,.15)`   | Errors, destructive actions   |
| **Warning**   | `#e2a03f`     | `#fff9ed`     | `rgba(226,160,63,.15)`  | Warnings, alerts              |
| **Info**      | `#2196f3`     | `#e7f7ff`     | `rgba(33,150,243,.15)`  | Informational messages        |

### Neutral Colors (Stone Palette)

| Color          | Light Mode            | Dark Mode             | Usage             |
| -------------- | --------------------- | --------------------- | ----------------- |
| **Background** | `#fafaf9` (Stone-50)  | `#0c0a09` (Stone-950) | Main background   |
| **Foreground** | `#44403c` (Stone-700) | `#e7e5e4` (Stone-200) | Primary text      |
| **Border**     | `#e7e5e4` (Stone-200) | `#292524` (Stone-800) | Borders, dividers |

### Sidebar Colors

**Light Mode**:

```css
--sidebar-background: 0 0% 98%; /* Near white */
--sidebar-foreground: 240 5.3% 26.1%; /* Dark gray */
--sidebar-primary: 24.6 95% 53.1%; /* Orange-600 */
--sidebar-accent: 60 4.8% 95.9%; /* Stone-100 */
--sidebar-border: 60 9.1% 97.8%; /* Stone-200 */
```

**Dark Mode**:

```css
--sidebar-background: 12 6.5% 15.1%; /* Stone-950 */
--sidebar-foreground: 60 9.1% 97.8%; /* Light gray */
--sidebar-primary: 20.5 90% 48%; /* Orange-700 */
--sidebar-accent: 12 6.5% 15.1%; /* Stone-800 */
--sidebar-border: 12 6.5% 15.1%; /* Stone-800 */
```

### Semantic Color Usage

**Orange Accent** (`orange-600` in light, `orange-700` in dark):

- Active navigation items
- Primary CTAs
- Brand identity
- Interactive elements

**Stone Grays**:

- Base backgrounds (50, 100 in light)
- Text hierarchy (700, 500, 400)
- Hover states (100 in light, 800 in dark)

---

## Typography

### Font Families

**Primary Font**: **Nunito** (Google Fonts)

```typescript
// src/app/layout.tsx
const nunito = Nunito({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-nunito',
});
```

**Fallback**: Inter, system sans-serif

```javascript
// tailwind.config.mjs
fontFamily: {
  primary: ['Inter', ...defaultTheme.fontFamily.sans],
  nunito: ['var(--font-nunito)'],
}
```

### Typography Scale

Defined in `globals.css` for prose content:

| Element | Font Size | Margin Bottom | Margin Top |
| ------- | --------- | ------------- | ---------- |
| **h1**  | 40px      | 0.5rem        | 0          |
| **h2**  | 32px      | 0.5rem        | 0          |
| **h3**  | 28px      | 0.5rem        | 0          |
| **h4**  | 24px      | 0.5rem        | 0          |
| **h5**  | 20px      | 0.5rem        | 0          |
| **h6**  | 16px      | 0.5rem        | 0          |
| **p**   | inherited | 0.5rem        | 0          |

### Font Weights

- **Regular**: 400 (body text)
- **Medium**: 500 (emphasized text)
- **Semibold**: 600 (headings, labels)
- **Bold**: 700 (strong emphasis)
- **Extrabold**: 800 (titles, branding)

---

## Theme Configuration

### Theme Provider Setup

**File**: `src/components/theme-provider.tsx`

```tsx
import { ThemeProvider as NextThemesProvider } from 'next-themes';

export function ThemeProvider({ children, ...props }) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

**Provider Configuration** (`src/components/layouts/provider-component.tsx`):

```tsx
<ThemeProvider
  attribute='class'
  defaultTheme='system'
  enableSystem
  disableTransitionOnChange
  storageKey='theme'
>
  {children}
</ThemeProvider>
```

### Theme Options

**File**: `src/lib/theme/theme.config.tsx`

```javascript
const themeConfig = {
  locale: 'en', // Default language
  theme: 'light', // light | dark | system
  menu: 'vertical', // vertical | collapsible-vertical | horizontal
  layout: 'full', // full | boxed-layout
  rtlClass: 'ltr', // ltr | rtl
  animation: '', // Optional entry animations
  navbar: 'navbar-sticky', // navbar-sticky | navbar-floating | navbar-static
  semidark: false,
};
```

### Theme Switching

Implemented in `src/components/layouts/app-sidebar.tsx`:

```tsx
import { useTheme } from 'next-themes';

const { theme, setTheme } = useTheme();

// Toggle function
const toggleTheme = () => {
  setTheme(theme === 'dark' ? 'light' : 'dark');
};
```

**Storage**: Theme preference is stored in localStorage as `theme` key.

---

## Component Styling

### Button Styles

**Base Button** (`.btn` class):

```css
@apply relative flex items-center justify-center rounded-md border px-5 py-2 
       text-sm font-semibold shadow-[0_10px_20px_-10px] outline-none 
       transition duration-300 hover:shadow-none;
```

**Variants**:

- `.btn-primary`: Primary blue with shadow
- `.btn-outline-primary`: Outlined variant
- `.btn-success`, `.btn-danger`, `.btn-warning`, `.btn-info`: Semantic variants
- `.btn-lg`: Larger size (px-7 py-2.5)
- `.btn-sm`: Smaller size (px-2.5 py-1.5)

### Form Elements

**Base Form Inputs** (`.form-input`, `.form-select`, `.form-textarea`):

```css
@apply w-full rounded-md border border-white-light bg-white px-4 py-2 
       text-sm font-semibold text-black focus:border-primary 
       dark:border-[#17263c] dark:bg-[#121e32] dark:text-white-dark;
```

**Autofill Styles**:

- **Light mode**: `background: #fafaf9`, `text: #44403c`
- **Dark mode**: `background: #0c0a09`, `text: #e7e5e4`

### Panel Component

```css
.panel {
  @apply relative rounded-md bg-white p-5 shadow dark:bg-black;
}
```

### Sidebar Component

**File**: `src/components/ui/sidebar.tsx`

**Constants**:

```typescript
const SIDEBAR_WIDTH = '16rem'; // Desktop expanded
const SIDEBAR_WIDTH_MOBILE = '18rem'; // Mobile
const SIDEBAR_WIDTH_ICON = '3rem'; // Collapsed
const SIDEBAR_KEYBOARD_SHORTCUT = 'b'; // Cmd/Ctrl + B
```

**Features**:

- Icon-based collapse (`collapsible='icon'`)
- Mobile sheet overlay
- Keyboard shortcut (Cmd/Ctrl + B)
- Tooltip support when collapsed
- Cookie-based state persistence

**Active State Styling** (from `app-sidebar.tsx`):

```tsx
// Active navigation item
className={
  active
    ? 'bg-orange-50 text-orange-700 font-medium dark:bg-orange-900/40 dark:text-orange-300'
    : 'text-stone-700 hover:bg-stone-100 hover:text-stone-900'
}
```

### Scrollbar Customization

**Native Scrollbar** (WebKit):

```css
*::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

*::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.12);
  border-radius: 9999px;
}

.dark *::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.08);
}
```

**Portal-Specific Scrollbar** (`#portal-scroll`):

- Brighter white thumbs for better contrast on blue backgrounds
- Light mode: `rgba(255, 255, 255, 0.92)`
- Dark mode: `rgba(255, 255, 255, 0.9)`

---

## Internationalization (i18n)

### Configuration

**File**: `src/lib/lang/i18n.ts`

**Supported Languages**:

| Code | Language   | Locale File                     |
| ---- | ---------- | ------------------------------- |
| `en` | English    | `/locales/en.json`              |
| `id` | Indonesian | `/locales/id.json` ⭐ (default) |
| `ae` | Arabic     | `/locales/ae.json`              |
| `da` | Danish     | `/locales/da.json`              |
| `de` | German     | `/locales/de.json`              |
| `el` | Greek      | `/locales/el.json`              |
| `es` | Spanish    | `/locales/es.json`              |
| `fr` | French     | `/locales/fr.json`              |
| `hu` | Hungarian  | `/locales/hu.json`              |
| `it` | Italian    | `/locales/it.json`              |
| `ja` | Japanese   | `/locales/ja.json`              |
| `pl` | Polish     | `/locales/pl.json`              |
| `pt` | Portuguese | `/locales/pt.json`              |
| `ru` | Russian    | `/locales/ru.json`              |
| `sv` | Swedish    | `/locales/sv.json`              |
| `tr` | Turkish    | `/locales/tr.json`              |
| `zh` | Chinese    | `/locales/zh.json`              |

### Implementation

```typescript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import Cookies from 'universal-cookie';

i18n.use(initReactI18next).init({
  resources: {
    /* locale imports */
  },
  lng: getLang(), // From cookie or default to 'id'
  fallbackLng: 'id',
  debug: true,
  interpolation: {
    escapeValue: false,
  },
});
```

### Language Persistence

**Storage**: Cookie (`i18nextLng`)  
**Expiration**: 365 days  
**Scope**: Cross-subdomain (shared with ERP)

```typescript
// Language change handler
setLanguage(lang: Language) {
  i18n.changeLanguage(lang);
  const date = new Date();
  date.setTime(date.getTime() + 365 * 24 * 60 * 60 * 1000);
  document.cookie = `i18nextLng=${lang}; expires=${date.toUTCString()}; path=/`;
}
```

### Translation System in Sidebar

**Self-contained translations** (`app-sidebar.tsx`):

```typescript
const translations: Record<Language, Translations> = {
  en: {
    portal: 'PORTAL',
    enterprise: 'Enterprise',
    overview: 'Overview',
    // ... more keys
  },
  id: {
    portal: 'PORTAL',
    enterprise: 'Enterprise',
    overview: 'Ringkasan',
    // ... more keys (Indonesian)
  },
};
```

**Usage**:

```tsx
const { t } = useLanguageSystem();
<span>{t.overview}</span>;
```

---

## Storage & Configuration

### Storage Client

**File**: `src/lib/storage-client.ts`

A type-safe abstraction over cookies, localStorage, and sessionStorage with Zod
validation.

**Features**:

- Cross-subdomain cookie sharing
- Zod schema validation on read
- Secure cookie defaults (SameSite, Secure flags)
- Centralized error handling

**API**:

```typescript
// Get with validation
const value = StorageClient.get('key', schema, 'cookie');

// Set value
StorageClient.set('key', value, 'cookie', { expires: 7 });

// Remove
StorageClient.remove('key', 'cookie');

// Get string directly
const token = StorageClient.getString('access_token');
```

**Storage Keys**:

```typescript
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  SELECTED_TENANT: 'selected_tenant',
  SESSION_DATA: 'session_data',
} as const;
```

### Shared Cookie Domain

**File**: `src/lib/shared-storage-config.ts`

**Purpose**: Enable cross-subdomain session sharing between
`portal.erplabiim.com` and `erp.erplabiim.com`.

**Implementation**:

```typescript
export function getSharedCookieDomain(): string | undefined {
  const hostname = window.location.hostname;

  // Localhost: undefined (browser handles port sharing)
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return undefined;
  }

  // Production: ".erplabiim.com"
  const parts = hostname.split('.');
  if (parts.length >= 2) {
    return '.' + parts.slice(-2).join('.');
  }

  return undefined;
}
```

**Default Cookie Options**:

```typescript
const getDefaultCookieOptions = (): CookieOptions => ({
  path: '/',
  domain: getSharedCookieDomain(),
  secure: window.location.protocol === 'https:',
  sameSite: 'Lax',
});
```

### Redirect Validation

**Trusted Domains**:

```typescript
const TRUSTED_DOMAINS = [
  'erplabiim.com', // Production parent domain
  'localhost', // Development
  '127.0.0.1', // Development
];
```

**Validation Function**:

```typescript
export function isValidRedirectUrl(url: string): boolean {
  // Relative paths: always safe
  if (url.startsWith('/') && !url.startsWith('//')) {
    return true;
  }

  // Absolute URLs: check against whitelist
  const parsed = new URL(url);
  return TRUSTED_DOMAINS.some(
    domain =>
      parsed.hostname === domain || parsed.hostname.endsWith('.' + domain),
  );
}
```

---

## Build Configuration

### Next.js Configuration

**File**: `next.config.js`

**Key Features**:

```javascript
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  output: 'standalone', // Docker optimization

  typescript: {
    ignoreBuildErrors: true, // Pre-commit handles checks
  },

  transpilePackages: ['flatpickr', 'tippy.js', 'react-flatpickr'],

  compiler: {
    styledComponents: true,
    removeConsole: !isDev, // Remove console logs in production
  },
};
```

### Security Headers

**CSP (Content Security Policy)**:

```javascript
const ContentSecurityPolicy = `
  default-src 'self' https: http:;
  connect-src ${connectSrc};
  script-src ${scriptSrc};
  style-src ${styleSrc};
  img-src ${imgSrc};
  font-src ${fontSrc};
  object-src 'none';
  base-uri 'self';
  frame-src ${frameSrc};
`;
```

**Other Headers**:

- `Strict-Transport-Security`: Force HTTPS
- `X-Content-Type-Options`: Prevent MIME sniffing
- `X-XSS-Protection`: XSS filtering
- `Referrer-Policy`: Privacy protection
- `Permissions-Policy`: Feature restrictions

### Image Configuration

**Allowed Formats**: AVIF, WebP  
**Cache TTL**: 60 seconds  
**Remote Patterns**:

```javascript
remotePatterns: [
  { protocol: 'https', hostname: '**.erplabiim.com' },
  { protocol: 'https', hostname: 'api.maptiler.com' },
  { protocol: 'https', hostname: 'res.cloudinary.com' },
  { protocol: 'https', hostname: 'images.unsplash.com' },
];
```

### Tailwind Configuration

**File**: `tailwind.config.mjs`

**Plugins**:

- `@tailwindcss/forms`: Form styling
- `@tailwindcss/typography`: Prose content
- Custom `rotateX` plugin for 3D transforms

**Content Paths**:

```javascript
content: [
  './App.tsx',
  './app/**/*.{js,ts,jsx,tsx}',
  './pages/**/*.{js,ts,jsx,tsx}',
  './components/**/*.{js,ts,jsx,tsx}',
  './src/**/*.{js,jsx,ts,tsx}',
];
```

**Dark Mode**: `class` strategy (controlled by `next-themes`)

### PostCSS Configuration

**File**: `postcss.config.cjs`

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

---

## Animations

### Keyframes

**Flicker** (for neon effects):

```css
@keyframes flicker {
  0%,
  19.999%,
  22%,
  62.999%,
  64%,
  64.999%,
  70%,
  100% {
    opacity: 0.99;
    filter: drop-shadow(0 0 1px rgba(252, 211, 77))
      drop-shadow(0 0 15px rgba(245, 158, 11));
  }
  20%,
  21.999%,
  63%,
  63.999%,
  65%,
  69.999% {
    opacity: 0.4;
    filter: none;
  }
}
```

**Shimmer** (for skeleton loaders):

```css
@keyframes shimmer {
  0% {
    background-position: -700px 0;
  }
  100% {
    background-position: 700px 0;
  }
}
```

### Transition Classes

**Slide Down**:

```css
.slide-down-enter-active {
  @apply transition duration-100 ease-out;
}
.slide-down-leave-active {
  @apply transition duration-75 ease-in;
}
```

**Modal Fade**:

```css
.modal-fade-enter-active {
  @apply transition duration-300 ease-out;
}
.modal-fade-leave-active {
  @apply transition duration-200 ease-in;
}
```

---

## Best Practices

### Color Usage Guidelines

1. **Orange Accents**: Use sparingly for primary actions and active states
2. **Stone Grays**: Preferred for backgrounds and text hierarchy
3. **Semantic Colors**: Use success/danger/warning/info only for their intended
   purposes
4. **Contrast**: Ensure WCAG AA compliance (4.5:1 for normal text, 3:1 for large
   text)

### Responsive Design

- **Breakpoints** (Tailwind defaults):
  - `sm`: 640px
  - `md`: 768px
  - `lg`: 1024px
  - `xl`: 1280px
  - `2xl`: 1536px

- **Mobile-First**: Use `md:`, `lg:` prefixes for desktop overrides
- **Sidebar**: Collapses to sheet overlay on mobile (`md:` breakpoint)

### Dark Mode Strategy

- Use CSS variables for dynamic colors
- Prefix dark variants with `dark:` utility
- Test all components in both modes
- Use semantic color names (e.g., `text-foreground` vs `text-black`)

### Performance

- **Font Loading**: `display: swap` prevents FOIT (Flash of Invisible Text)
- **Image Optimization**: Use Next.js `<Image>` component with AVIF/WebP
- **CSS**: Purge unused styles via Tailwind's JIT mode
- **Bundle Analysis**: Enable via `ANALYZE=true pnpm build`

---

## File Reference

| Concern              | File Path                                       |
| -------------------- | ----------------------------------------------- |
| Global Styles        | `src/styles/globals.css`                        |
| Tailwind Config      | `tailwind.config.mjs`                           |
| PostCSS Config       | `postcss.config.cjs`                            |
| Theme Provider       | `src/components/theme-provider.tsx`             |
| Theme Config         | `src/lib/theme/theme.config.tsx`                |
| i18n Setup           | `src/lib/lang/i18n.ts`                          |
| Storage Client       | `src/lib/storage-client.ts`                     |
| Shared Cookie Config | `src/lib/shared-storage-config.ts`              |
| Sidebar Component    | `src/components/ui/sidebar.tsx`                 |
| App Sidebar          | `src/components/layouts/app-sidebar.tsx`        |
| Root Layout          | `src/app/layout.tsx`                            |
| Provider Wrapping    | `src/components/layouts/provider-component.tsx` |
| shadcn/ui Config     | `components.json`                               |
| Next.js Config       | `next.config.js`                                |

---

## Conclusion

This documentation provides a comprehensive overview of the UI/UX architecture
in Portal-FE. The design system emphasizes:

- **Consistency** through CSS variables and Tailwind utilities
- **Accessibility** with semantic colors and WCAG compliance
- **Internationalization** with 16+ language support
- **Security** through validated storage and CSP headers
- **Performance** via Next.js optimizations and modern image formats

For updates or questions, refer to the individual configuration files listed in
the reference table above.
