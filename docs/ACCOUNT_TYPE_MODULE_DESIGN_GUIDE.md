# Account Type Module - Comprehensive Design Guide

> **Version:** 2.0.0  
> **Last Updated:** 2026-01-04  
> **Purpose:** Complete design system reference for maintaining consistency
> across ERP modules

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture Patterns](#architecture-patterns)
3. [UI/UX Design System](#uiux-design-system)
4. [Internationalization](#internationalization)
5. [Quick Checklist](#quick-checklist)

---

## Overview

The Account Type module adalah contoh implementasi master data module yang
complete dengan CRUD operations, bulk operations, soft delete/restore, dan
advanced filtering. Module ini mengelola tipe-tipe akun (Asset, Liability,
Equity, Income, Expense) dalam sistem General Ledger.

> **🔄 Latest Update (2026-01-04):** Module ini sekarang menggunakan
> `useTranslation()` hook untuk reactive language switching. Semua text sudah
> di-internationalize dan support dynamic language changes.

### Key Files Structure

```
src/app/(dashboard)/general_ledger/account_type/
└── page.tsx                          # Next.js page wrapper

src/components/apps/general_ledger/account_type/
├── component-account-type.tsx        # Main orchestrator component
├── account-type-table.tsx            # Data table with custom toolbar
└── modals/
    ├── AccountTypeDetailModal.tsx    # View details modal
    ├── AccountTypeFormModal.tsx      # Create/Edit modal (single & bulk)
    └── BulkOperationsModal.tsx       # Bulk update modal
```

### Source File References

- 📄
  [component-account-type.tsx](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/components/apps/general_ledger/account_type/component-account-type.tsx) -
  Main orchestrator
- 📊
  [account-type-table.tsx](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/components/apps/general_ledger/account_type/account-type-table.tsx) -
  Data table
- 🔍
  [AccountTypeDetailModal.tsx](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/components/apps/general_ledger/account_type/modals/AccountTypeDetailModal.tsx) -
  Detail view modal
- ✏️
  [AccountTypeFormModal.tsx](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/components/apps/general_ledger/account_type/modals/AccountTypeFormModal.tsx) -
  Form modal
- 📦
  [BulkOperationsModal.tsx](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/components/apps/general_ledger/account_type/modals/BulkOperationsModal.tsx) -
  Bulk operations modal

---

## Architecture Patterns

### 1. Page-Component Separation

**Pattern:** Next.js page hanya sebagai wrapper metadata, logic ada di component

```typescript
// page.tsx - MINIMAL, hanya metadata
export const metadata = {
  title: 'Account Types | General Ledger',
};

const AccountTypePage = () => {
  return <ComponentAccountType />;
};
```

**Why:**

- Separasi concern: routing vs business logic
- Component bisa di-reuse di tempat lain
- Metadata tetap server-side

### 2. Component Orchestrator Pattern

**Pattern:** Main component sebagai state orchestrator, tidak render UI kompleks

```typescript
const ComponentAccountType: React.FC = () => {
  const { t } = useTranslation(); // ✅ Reactive i18n

  // 1. State Management
  const pagination = usePagination({...});
  const { selectedItems, ... } = useSelection(data);

  // 2. Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // 3. Data Fetching
  const { data, isLoading } = useGetAllAccountType({...});

  // 4. Mutations
  const deleteMutation = useDeleteAccountType();
  const restoreMutation = useRestoreAccountType();

  // 5. Event Handlers
  const handleOpenCreate = useCallback(() => {...}, []);
  const handleDelete = useCallback((item, hard) => {...}, []);

  // 6. Render
  return (
    <>
      <PageHeader />
      <AccountTypeTable {...props} />
      <Modals />
      <ConfirmationDialogs />
    </>
  );
};
```

**Key Points:**

- Main component = **state manager**
- Delegate rendering ke sub-components
- Use `useCallback` untuk semua handlers yang di-pass ke child
- Use `useMemo` untuk derived data
- Use `useTranslation()` hook untuk reactive i18n ✅

---

## UI/UX Design System

### Color Palette

#### Primary Colors (Stone + Orange Theme)

```css
/* Stone Grays - Base Colors */
--stone-50: #fafaf9 /* Lightest background */ --stone-500: #78716c
  /* Secondary text */ --stone-900: #1c1917 /* Darkest text */
  /* Orange Accents - Brand Color */ --orange-500: #f97316
  /* Primary CTA borders */ --orange-600: #ea580c /* Primary CTA */
  --orange-700: #c2410c /* Primary CTA hover */;
```

#### Semantic Colors

```css
/* Success */
--green-600: #16a34a /* Danger */ --red-600: #dc2626 /* Info */
  --blue-600: #2563eb /* Warning */ --amber-600: #d97706;
```

### Typography

```typescript
// Headings
h1: 'text-2xl font-bold tracking-tight'; // 24px
h2: 'text-xl font-bold'; // 20px

// Body
body: 'text-sm font-medium'; // 14px
label: 'text-sm font-medium text-stone-700';
```

### Key Visual Elements

- **Orange left border** (`border-l-4 border-orange-500`) = Brand accent
- **Spacing:** `space-y-6`, `gap-4` default
- **Dark mode:** Support on ALL elements

---

## Internationalization

### ✅ i18n Pattern (Updated 2026-01-04)

**CRITICAL:** Use `useTranslation()` hook, NOT `getTranslation()` function!

> - `getTranslation()` = Static, doesn't react to language changes ❌
> - `useTranslation()` = Reactive hook, auto re-renders on language change ✅

```tsx
import { useTranslation } from 'react-i18next';

const Component = () => {
  const { t } = useTranslation(); // ✅ Correct - reactive

  return (
    <>
      <h1>{t('account_types')}</h1>
      <p>{t('account_type_description')}</p>
      <Button>{t('create')}</Button>
    </>
  );
};
```

### Translation with Parameters

```tsx
// With interpolation
t('confirm_delete', { name: item.name, count: 5 });

// In locale file:
// "confirm_delete": "Delete <b>{{name}}</b>? ({{count}} items)"

// ⚠️ Handle undefined with nullish coalescing:
t('confirm_delete', { name: item?.name ?? '' });
```

### Type Signature for Props

```tsx
interface ModalProps {
  t: (key: string, params?: Record<string, string | number>) => string;
}
```

### HTML in Translations

```tsx
<span
  dangerouslySetInnerHTML={{
    __html: t('confirm_delete_single', { name: item?.name ?? '' }),
  }}
/>
```

### Common Translation Keys

```typescript
// Actions
create = 'Create'
edit = 'Edit'
delete = 'Delete'
cancel = 'Cancel'

// Confirmations with params
confirm_delete_single = 'Delete <b>&quot;{{name}}&quot;</b>?'
confirm_delete_bulk = 'Delete <b>{{count}}</b> items (out of {{total}})?'

// Status
active = 'Active'
deleted = 'Deleted'
user_defined = 'User Defined'
system_locked = 'System Locked'
```

### ❌ Common Mistakes

```tsx
// ❌ Wrong - Not reactive
import { getTranslation } from '@/lib/lang/i18n';
const { t } = getTranslation();

// ✅ Correct - Reactive
import { useTranslation } from 'react-i18next';
const { t } = useTranslation();

// ❌ Wrong - Can cause errors
t('message', { name: item?.name });

// ✅ Correct - Safe
t('message', { name: item?.name ?? '' });
```

### Reference Documentation

- 📘
  [Language Switching Guide](file:///C:/Users/Surip/.gemini/antigravity/brain/ce3103fd-d57f-4961-b1fd-b15c381c145f/FIXING_LANGUAGE_SWITCHING.md)
- 🌐
  [English Locale](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/public/locales/en.json)
- 🇮🇩
  [Indonesian Locale](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/public/locales/id.json)
- ⚙️
  [i18n Config](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/lib/lang/i18n.ts)

---

## Quick Checklist

Gunakan checklist ini saat membuat module baru:

### UI/UX

- [ ] Orange left border pada page header
- [ ] Stone color palette (50-950)
- [ ] Dark mode support pada semua elements
- [ ] Consistent spacing (gap-4 default)
- [ ] Shadow-sm untuk elevation
- [ ] Rounded-lg untuk cards/modals

### Components

- [ ] Page wrapper di `app/(dashboard)/[module]/page.tsx`
- [ ] Main component di `components/apps/[module]/component-[name].tsx`
- [ ] Table component terpisah
- [ ] Modals dalam folder `modals/`

### Functionality

- [ ] CRUD operations (Create, Read, Update, Delete)
- [ ] Soft delete support
- [ ] Restore functionality
- [ ] Bulk operations
- [ ] Search & filter
- [ ] Server-side pagination
- [ ] Column sorting
- [ ] Export CSV

### Internationalization ⭐

- [ ] Use `useTranslation()` hook (NOT `getTranslation()`)
- [ ] All text menggunakan `t()`
- [ ] Translation keys defined in en.json & id.json
- [ ] Parameter interpolation dengan nullish coalescing (`??`)
- [ ] Test language switching (EN ↔ ID)

### State Management

- [ ] Pagination state dengan custom hook
- [ ] Selection state dengan custom hook
- [ ] Modal open/close states
- [ ] Loading states dari mutations

### Performance

- [ ] `useMemo` untuk expensive computations
- [ ] `useCallback` untuk event handlers
- [ ] Proper dependencies array

---

## Conclusion

Module Account Type adalah **reference implementation** untuk semua master data
modules. Copy pattern ini untuk menjaga konsistensi:

1. **Architecture:** Page → Component → Table → Modals
2. **Colors:** Stone (base) + Orange (accent)
3. **State:** Custom hooks + React Query
4. **UI:** shadcn/ui + Tailwind CSS
5. **i18n:** `useTranslation()` hook (reactive) ✅
6. **Dark Mode:** Support on everything

**Remember:** Consistency > Perfection. Follow these patterns untuk uniformity
across codebase.

### Source Code References

Explore the actual implementation:

- 📄
  [Main Component](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/components/apps/general_ledger/account_type/component-account-type.tsx) -
  State orchestration, hooks, mutations
- 📊
  [Table Component](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/components/apps/general_ledger/account_type/account-type-table.tsx) -
  Data display, columns, toolbar
- 🔍
  [Detail Modal](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/components/apps/general_ledger/account_type/modals/AccountTypeDetailModal.tsx) -
  Tabbed view modal
- ✏️
  [Form Modal](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/components/apps/general_ledger/account_type/modals/AccountTypeFormModal.tsx) -
  Single/bulk form
- 📦
  [Bulk Modal](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/src/components/apps/general_ledger/account_type/modals/BulkOperationsModal.tsx) -
  Bulk operations

### Related Documentation

- 📘
  [Language Switching Guide](file:///C:/Users/Surip/.gemini/antigravity/brain/ce3103fd-d57f-4961-b1fd-b15c381c145f/FIXING_LANGUAGE_SWITCHING.md) -
  How to fix i18n in components
- 🌐
  [English Translations](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/public/locales/en.json)
- 🇮🇩
  [Indonesian Translations](file:///d:/Documents/code/web/ERP/ERP_FE_NEW/public/locales/id.json)

---

**Last Updated:** 2026-01-04  
**Version:** 2.0.0 (Updated with reactive i18n)  
**Maintainer:** ERP Frontend Team  
**Breaking Changes:** Switched from `getTranslation()` to `useTranslation()` for
reactive language updates
