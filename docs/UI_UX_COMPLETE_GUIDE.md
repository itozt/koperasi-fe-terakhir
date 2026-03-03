# Portal FE - UI/UX Complete Refactoring Guide

**Version**: 2.0.0 | **Updated**: 2026-01-02  
**Purpose**: Definitive reference for consistent UI/UX across ERP ecosystem

---

## 📋 Table of Contents

1. [Visual Reference](#visual-reference)
2. [Layout Architecture](#layout-architecture)
3. [Sidebar Implementation](#sidebar-implementation)
4. [Color System](#color-system)
5. [Typography](#typography)
6. [shadcn/ui Components](#shadcnui-components)
7. [Theme Mechanics](#theme-mechanics)
8. [

Language Mechanics](#language-mechanics) 9.
[Implementation Checklist](#implementation-checklist)

---

## 🎨 Visual Reference

### Dark Mode

![Dark Mode](C:/Users/Surip/.gemini/antigravity/brain/276369d3-5e6f-4610-a0e9-5e17eec36c4e/uploaded_image_0_1767315295366.png)

- Background: `#0c0a09` (Stone-950)
- Sidebar: Dark with Stone-950 bg
- Active: Orange-900/40 bg, Orange-300 text
- Text: Stone-200 (#e7e5e4)
- Accent: Orange-600 (#ea580c)

### Light Mode

![Light Mode](C:/Users/Surip/.gemini/antigravity/brain/276369d3-5e6f-4610-a0e9-5e17eec36c4e/uploaded_image_1_1767315295366.png)

- Background: `#fafaf9` (Stone-50)
- Sidebar: White with Stone-50 bg
- Active: Orange-50 bg, Orange-700 text
- Text: Stone-700 (#44403c)
- Accent: Orange-600 (#ea580c)

---

## 🏗️ Layout Architecture

```
RootLayout
└── ProviderComponent
    ├── ThemeProvider (next-themes)
    ├── QueryClientProvider
    ├── Redux Provider
    └── AuthProvider
        └── AuthLayout
            └── PortalLayout
                ├── SidebarProvider
                ├── AppSidebar
                └── SidebarInset
                    ├── Header
                    └── Main
```

### Implementation

```tsx
// layout.tsx
<html suppressHydrationWarning>
  <body className={nunito.variable}>
    <ProviderComponent>{children}</ProviderComponent>
  </body>
</html>

// provider-component.tsx
<ThemeProvider attribute='class' defaultTheme='system' storageKey='theme'>
  <AuthProvider>
    <App>{children}</App>
  </AuthProvider>
</ThemeProvider>

// (auth)/(portal)/layout.tsx
<SidebarProvider>
  <AppSidebar />
  <SidebarInset>
    <header className='sticky top-0 backdrop-blur-sm'>
      <SidebarTrigger />
      <AutoBreadcrumb />
      <NotificationDropdown />
    </header>
    <main>{children}</main>
  </SidebarInset>
</SidebarProvider>
```

---

## 📐 Sidebar Implementation

**File**: `src/components/layouts/app-sidebar.tsx`

### Structure

```tsx
<Sidebar collapsible='icon'>
  <SidebarHeader>{/* Logo + Brand */}</SidebarHeader>

  <SidebarContent>
    {menuGroups.map(group => (
      <SidebarGroup>
        <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {group.items.map(item => (
              <SidebarMenuItem>
                <SidebarMenuButton isActive={active}>
                  <Icon />
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    ))}
  </SidebarContent>

  <SidebarFooter>{/* User Profile Dropdown */}</SidebarFooter>
</Sidebar>
```

### Dimensions

- Expanded: 16rem (256px)
- Collapsed: 3rem (48px)
- Mobile: 18rem (288px) overlay

### Active State Styling

```tsx
className={
  active
    ? 'bg-orange-50 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300'
    : 'text-stone-700 hover:bg-stone-100 dark:text-stone-300'
}
```

---

## 🎨 Color System

### CSS Variables (globals.css)

```css
:root {
  --background: #fafaf9; /* Stone-50 */
  --foreground: #44403c; /* Stone-700 */
  --border: #e7e5e4; /* Stone-200 */

  --sidebar-background: 0 0% 98%;
  --sidebar-foreground: 240 5.3% 26.1%;
  --sidebar-primary: 24.6 95% 53.1%; /* Orange-600 */
  --sidebar-accent: 60 4.8% 95.9%; /* Stone-100 */
  --sidebar-border: 60 9.1% 97.8%;
}

.dark {
  --background: #0c0a09; /* Stone-950 */
  --foreground: #e7e5e4; /* Stone-200 */
  --border: #292524; /* Stone-800 */

  --sidebar-background: 12 6.5% 15.1%; /* Stone-950 */
  --sidebar-foreground: 60 9.1% 97.8%;
  --sidebar-primary: 20.5 90% 48%; /* Orange-700 */
  --sidebar-accent: 12 6.5% 15.1%;
}
```

### Tailwind Config (tailwind.config.mjs)

```javascript
colors: {
  primary: {
    DEFAULT: '#4361ee',
    light: '#eaf1ff',
  },
  // Orange Accent
  orange: { ... },  // Use Tailwind's default orange scale
  // Stone Neutral
  stone: { ... },   // Use Tailwind's default stone scale

  background: 'var(--background)',
  foreground: 'var(--foreground)',
  sidebar: {
    DEFAULT: 'hsl(var(--sidebar-background))',
    foreground: 'hsl(var(--sidebar-foreground))',
    primary: 'hsl(var(--sidebar-primary))',
  },
}
```

### Usage Patterns

| Element             | Light Mode         | Dark Mode               |
| ------------------- | ------------------ | ----------------------- |
| **Page Background** | `bg-stone-50`      | `dark:bg-stone-950`     |
| **Sidebar**         | `bg-stone-50`      | `dark:bg-stone-950`     |
| **Text Primary**    | `text-stone-700`   | `dark:text-stone-200`   |
| **Text Secondary**  | `text-stone-500`   | `dark:text-stone-400`   |
| **Border**          | `border-stone-200` | `dark:border-stone-800` |
| **Active BG**       | `bg-orange-50`     | `dark:bg-orange-900/40` |
| **Active Text**     | `text-orange-700`  | `dark:text-orange-300`  |
| **Accent/CTA**      | `bg-orange-600`    | `dark:bg-orange-600`    |

---

## ✍️ Typography

```tsx
// Font Loading (layout.tsx)
import { Nunito } from 'next/font/google';

const nunito = Nunito({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-nunito',
});

// Usage
<body className={nunito.variable}>
```

```javascript
// tailwind.config.mjs
fontFamily: {
  nunito: ['var(--font-nunito)'],
}
```

```css
/* globals.css */
body {
  @apply font-nunito;
}
```

### Scale

| Element | Size | Weight  |
| ------- | ---- | ------- |
| h1      | 40px | 700-800 |
| h2      | 32px | 700     |
| h3      | 28px | 600     |
| Body    | 16px | 400-500 |
| Small   | 14px | 400     |

---

## 🧩 shadcn/ui Components

**Config**: `components.json`

```json
{
  "style": "new-york",
  "tailwind": {
    "baseColor": "neutral",
    "cssVariables": true
  }
}
```

### Installed Components

| Component        | File                              | Usage                   |
| ---------------- | --------------------------------- | ----------------------- |
| **Button**       | `components/ui/button.tsx`        | CTAs, actions           |
| **Sidebar**      | `components/ui/sidebar.tsx`       | Navigation              |
| **DropdownMenu** | `components/ui/dropdown-menu.tsx` | User menu, filters      |
| **Sheet**        | `components/ui/sheet.tsx`         | Mobile sidebar overlay  |
| **Tooltip**      | `components/ui/tooltip.tsx`       | Collapsed sidebar hints |
| **Skeleton**     | `components/ui/skeleton.tsx`      | Loading states          |
| **Separator**    | `components/ui/separator.tsx`     | Visual dividers         |
| **Input**        | `components/ui/input.tsx`         | Form fields             |
| **Dialog**       | `components/ui/dialog.tsx`        | Modals                  |
| **Table**        | `components/ui/table.tsx`         | Data grids              |
| **Select**       | `components/ui/select.tsx`        | Dropdowns               |

### Customizations

**Sidebar Tooltip** (sidebar.tsx):

```tsx
<TooltipContent
  side='right'
  className='bg-stone-900 text-white dark:bg-stone-50 dark:text-stone-900'
>
```

**User Dropdown** (app-sidebar.tsx):

```tsx
<DropdownMenuContent
  className='w-64 rounded-xl border-stone-200 bg-white
             dark:border-stone-800 dark:bg-stone-950'
>
```

---

## 🌓 Theme Mechanics

### Setup

```tsx
// 1. Install next-themes
pnpm add next-themes

// 2. Wrap app (provider-component.tsx)
<ThemeProvider
  attribute='class'              // Dark mode via .dark class
  defaultTheme='system'          // Respect OS preference
  enableSystem                   // Listen to OS changes
  disableTransitionOnChange      // Prevent flash
  storageKey='theme'             // localStorage key
>
  {children}
</ThemeProvider>

// 3. Use hook (app-sidebar.tsx)
import { useTheme } from 'next-themes';

const { theme, setTheme } = useTheme();

const toggleTheme = () => {
  setTheme(theme === 'dark' ? 'light' : 'dark');
};
```

### CSS Strategy

```css
/* globals.css */
@layer base {
  :root {
    --background: #fafaf9; /* Light mode values */
  }

  .dark {
    --background: #0c0a09; /* Dark mode overrides */
  }
}

/* Usage */
.element {
  @apply bg-background text-foreground;
}
```

### Tailwind Dark Mode

```javascript
// tailwind.config.mjs
module.exports = {
  darkMode: 'class', // Enable .dark class strategy
  // ...
};
```

### User Toggle UI

```tsx
<DropdownMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
  {theme === 'dark' ? <Sun /> : <Moon />}
  <span>Theme</span>
  <div className='badge'>{theme === 'dark' ? '🌙 → ☀️' : '☀️ → 🌙'}</div>
</DropdownMenuItem>
```

---

## 🌍 Language Mechanics

### Setup

```tsx
// 1. Install i18next
pnpm add i18next react-i18next universal-cookie

// 2. Configure (lib/lang/i18n.ts)
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enJSON },
      id: { translation: idJSON },
    },
    lng: getCookie('i18nextLng') || 'id',  // Default: Indonesian
    fallbackLng: 'id',
  });

// 3. Cookie helper
const getLang = () => {
  const cookies = new Cookies();
  return cookies.get('i18nextLng') || 'id';
};
```

### Self-Contained System (app-sidebar.tsx)

```tsx
const translations: Record<'en' | 'id', Translations> = {
  en: {
    portal: 'PORTAL',
    overview: 'Overview',
    // ...
  },
  id: {
    portal: 'PORTAL',
    overview: 'Ringkasan',
    // ...
  },
};

function useLanguageSystem() {
  const { i18n } = useTranslation();
  const [language, setLanguageState] = useState('id');

  const setLanguage = lang => {
    i18n.changeLanguage(lang);
    // Set cookie (365 days)
    const date = new Date();
    date.setTime(date.getTime() + 365 * 24 * 60 * 60 * 1000);
    document.cookie = `i18nextLng=${lang}; expires=${date.toUTCString()}; path=/`;
  };

  const t = translations[language];
  return { language, setLanguage, t };
}
```

### User Toggle UI

```tsx
<DropdownMenuItem onClick={toggleLanguage}>
  <Languages />
  <span>Language</span>
  <div className='badge'>{language === 'en' ? 'EN → ID' : 'ID → EN'}</div>
</DropdownMenuItem>
```

### Supported Languages

EN, ID, AE, DA, DE, EL, ES, FR, HU, IT, JA, PL, PT, RU, SV, TR, ZH (16 total)

---

## ✅ Implementation Checklist

### 1. Project Setup

- [ ] Install Next.js 15 with App Router
- [ ] Install Tailwind CSS + PostCSS
- [ ] Install shadcn/ui: `npx shadcn@latest init`
- [ ] Install dependencies:
      `pnpm add next-themes i18next react-i18next lucide-react`

### 2. Font Configuration

- [ ] Import Nunito from `next/font/google`
- [ ] Add `variable` to body className
- [ ] Configure Tailwind font-family

### 3. Color System

- [ ] Copy CSS variables from `globals.css` (:root and .dark)
- [ ] Configure Tailwind colors (stone, orange, sidebar)
- [ ] Set `darkMode: 'class'` in Tailwind config

### 4. Layout Structure

- [ ] Create `ProviderComponent` with theme/auth providers
- [ ] Create `(auth)` layout group with `AuthGuard`
- [ ] Create `(portal)` layout with `SidebarProvider`

### 5. Sidebar Implementation

- [ ] Install sidebar component: `npx shadcn@latest add sidebar`
- [ ] Create `AppSidebar` component
- [ ] Define menu groups with icons
- [ ] Implement active state styling
- [ ] Add user dropdown footer

### 6. Header

- [ ] Create sticky header with backdrop-blur
- [ ] Add `SidebarTrigger`
- [ ] Implement `AutoBreadcrumb`
- [ ] Add `NotificationDropdown`

### 7. Theme System

- [ ] Wrap app in `ThemeProvider`
- [ ] Create theme toggle in user dropdown
- [ ] Test light/dark/system modes

### 8. Language System

- [ ] Create `lib/lang/i18n.ts` with config
- [ ] Import locale JSON files
- [ ] Implement cookie persistence
- [ ] Create language toggle in user dropdown

### 9. Storage

- [ ] Create `StorageClient` with Zod validation
- [ ] Implement `getSharedCookieDomain()` for cross-subdomain sharing
- [ ] Configure secure cookie defaults

### 10. Testing

- [ ] Test responsive sidebar (mobile/tablet/desktop)
- [ ] Test theme switching (flash check)
- [ ] Test language switching (persistence check)
- [ ] Verify cross-subdomain cookie sharing
- [ ] Test keyboard shortcut (Cmd/Ctrl + B)

---

## 📚 Key Files Reference

| Concern          | File Path                                       |
| ---------------- | ----------------------------------------------- |
| Root Layout      | `src/app/layout.tsx`                            |
| Provider Wrapper | `src/components/layouts/provider-component.tsx` |
| Portal Layout    | `src/app/(auth)/(portal)/layout.tsx`            |
| App Sidebar      | `src/components/layouts/app-sidebar.tsx`        |
| Global Styles    | `src/styles/globals.css`                        |
| Tailwind Config  | `tailwind.config.mjs`                           |
| Theme Provider   | `src/components/theme-provider.tsx`             |
| i18n Config      | `src/lib/lang/i18n.ts`                          |
| Storage Client   | `src/lib/storage-client.ts`                     |
| Shared Config    | `src/lib/shared-storage-config.ts`              |
| shadcn Config    | `components.json`                               |
| Next Config      | `next.config.js`                                |

---

**End of Guide** | Use this as your single source of truth for UI/UX refactoring
