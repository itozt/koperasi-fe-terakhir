> **Section Purpose:** Dokumentasi komprehensif untuk design decisions, styling
> patterns, dan UI/UX improvements yang telah diimplementasikan di seluruh
> aplikasi.

### 13.1 Design System Foundation

#### Color Palette & Usage

**Primary Colors:**

- **Orange (#F97316)**: Primary actions, CTAs, brand identity
  - `bg-orange-600`, `text-orange-600`, `border-orange-500`
  - Gradient: `from-orange-500 to-orange-600`, `from-orange-600 to-orange-500`
  - Shadows: `shadow-orange-900/20` (light), `shadow-orange-950/40` (dark)

**Neutral Colors:**

- **Stone Scale**: Primary neutral palette
  - Background: `stone-50` (light), `stone-950` (dark)
  - Borders: `stone-200` (light), `stone-700-800` (dark)
  - Text: `stone-900` (primary), `stone-500` (secondary)

**Semantic Colors:**

- **Blue (#2563EB)**: Information, conversion indicators
- **Green (#16A34A)**: Success states, base unit badges
- **Red (#DC2626)**: Errors, delete actions, validation
- **Purple (#9333EA)**: Volume category, special classifications

#### Typography System

**Font Weights:**

- `font-normal` (400): Body text, descriptions
- `font-medium` (500): Input fields, labels
- `font-semibold` (600): Emphasized text, card titles
- `font-bold` (700): Headers, buttons, important labels

**Font Families:**

- **Default (Inter)**: General UI text
- **Mono (JetBrains Mono)**: Codes, numbers, technical data
  - Usage: `font-mono` for code displays, account numbers, unit symbols

**Text Sizes:**

- `text-xs` (12px): Helper text, uppercase labels
- `text-sm` (14px): Body text, descriptions
- `text-base` (16px): Primary content, input fields
- `text-lg` (18px): Emphasized values, conversion rates
- `text-xl` (20px): Modal titles, section headers

#### Spacing & Layout

**Gap & Padding Scale:**

- `gap-3` (12px): Tight groupings
- `gap-4` (16px): Standard spacing
- `gap-5` (20px): Comfortable breathing room
- `gap-6` (24px): Section separators
- `p-5` (20px): Card padding
- `p-6` (24px): Modal/container padding

**Border Radius:**

- `rounded-md` (6px): Inputs, small components
- `rounded-lg` (8px): Cards, containers
- `rounded-xl` (12px): Modals, prominent cards

**Shadows:**

- `shadow-sm`: Subtle elevation
- `shadow-md`: Standard cards
- `shadow-lg`: Modals, prominent elements
- `shadow-xl`: Hero elements, primary CTAs
- Colored shadows: `shadow-orange-900/20`, `shadow-blue-900/10`

### 13.2 Component Patterns

#### Modal Design Pattern

**Header Structure:**

```tsx
// Gradient background with subtle brand color
<DialogHeader
  className='px-6 py-5 border-b border-stone-200 
  bg-gradient-to-br from-stone-50 via-orange-50/30 to-stone-50 
  dark:border-stone-700 dark:from-stone-900 dark:via-orange-950/20 dark:to-stone-900'
>
  {/* Icon Container with Gradient */}
  <div
    className='flex h-12 w-12 items-center justify-center rounded-xl 
    bg-gradient-to-br from-orange-500 to-orange-600 
    shadow-lg shadow-orange-900/20'
  >
    <Icon className='h-6 w-6 text-white' />
  </div>

  {/* Title & Description */}
  <div className='flex flex-col gap-0.5'>
    <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-50'>
      {title}
    </DialogTitle>
    <p className='text-sm font-medium text-stone-500 dark:text-stone-400'>
      {description}
    </p>
  </div>
</DialogHeader>
```

**Footer Structure:**

```tsx
// Gradient background for visual depth
<DialogFooter
  className='p-6 pt-5 border-t border-stone-200 
  bg-gradient-to-br from-stone-50 via-stone-100/50 to-stone-50 
  dark:border-stone-700 dark:from-stone-900 dark:via-stone-800/30 dark:to-stone-900'
>
  {/* Cancel Button - Elevated outline style */}
  <Button
    variant='outline'
    className='h-11 px-8 font-bold text-stone-700 dark:text-stone-300 
    border-stone-300 dark:border-stone-600 
    hover:bg-white hover:border-stone-400 hover:shadow-sm
    transition-all'
  />

  {/* Primary Button - Gradient with enhanced shadow */}
  <Button
    className='h-11 px-8 
    bg-gradient-to-r from-orange-600 to-orange-500 
    hover:from-orange-700 hover:to-orange-600 
    shadow-lg shadow-orange-900/25 dark:shadow-orange-950/50
    hover:shadow-xl hover:shadow-orange-900/30
    font-bold text-white transition-all'
  />
</DialogFooter>
```

**Fixed Header & Footer Implementation:**

To prevent the entire modal from scrolling (keeping header/footer fixed), apply
this structure:

```tsx
<DialogContent className='max-h-[85vh] flex flex-col p-0 overflow-hidden gap-0'>
  {/* Header: Fixed (shrink-0) */}
  <DialogHeader className='shrink-0 ...'>...</DialogHeader>

  {/* Body: Scrollable (flex-1 overflow-y-auto) */}
  <div className='flex-1 overflow-y-auto p-6'>{/* Content goes here */}</div>

  {/* Footer: Fixed (shrink-0) */}
  <DialogFooter className='shrink-0 ...'>...</DialogFooter>
</DialogContent>
```

// Header Structure
<DialogHeader className='px-6 py-5 border-b border-stone-200 bg-stone-50 dark:border-stone-700 dark:bg-stone-900'>

  <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 border border-orange-200 dark:bg-orange-900/20 dark:border-orange-800'>
    <Package className='h-6 w-6 text-orange-600 dark:text-orange-400' />
  </div>
</DialogHeader>

// Footer Structure
<DialogFooter className='p-6 pt-5 border-t border-stone-200 bg-stone-50 dark:border-stone-700 dark:bg-stone-900'>
<Button className='bg-orange-600 hover:bg-orange-700 text-white shadow-sm' />
</DialogFooter>

````

**Key Principles:**

1.  **Flat Colors**: Use solid colors (`bg-stone-50`, `bg-orange-600`) instead of gradients.
2.  **Clean Borders**: Use borders to define sections.
3.  **Consistent Backgrounds**: maintain `bg-stone-50` for headers/footers.
4.  **Dark Mode Support**: Always provide dark variants (`dark:bg-stone-900`).

#### Detail Modal Pattern

**Layout Structure:**

```tsx
{
  /* Header with prominent icon and badges */
}
<div className='flex items-center gap-4 border-b pb-5'>
  <div
    className='h-12 w-12 bg-gradient-to-br from-orange-500 to-orange-600
    shadow-lg shadow-orange-900/20 rounded-xl flex items-center justify-center'
  >
    <Icon className='h-6 w-6 text-white' />
  </div>
  {/* Badges for key identifiers */}
  <Badge className='bg-green-100 text-green-800' />
</div>;

{
  /* 3-Column Info Grid */
}
<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
  {infoCards.map(card => (
    <div className='rounded-xl border bg-stone-50/50 p-5 shadow-sm'>
      <div className='flex items-center gap-2 mb-2'>
        <Icon className='h-4 w-4 text-stone-400' />
        <span className='text-xs font-bold uppercase text-stone-500'>
          {label}
        </span>
      </div>
      <p className='text-lg font-bold text-stone-900'>{value}</p>
    </div>
  ))}
</div>;

{
  /* Conversion/Special Section with enhanced styling */
}
<div
  className='rounded-xl border-2 bg-gradient-to-br from-blue-50 to-blue-50/50
  p-6 shadow-md'
>
  {/* Section header with colored icon */}
  <div className='flex items-center gap-3 mb-4'>
    <div
      className='h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center
      shadow-sm'
    >
      <Icon className='h-4 w-4 text-white' />
    </div>
    <h3 className='font-bold text-base'>Section Title</h3>
  </div>
  {/* Content with visual hierarchy */}
</div>;
````

#### Page Header Pattern

**Component Structure:**

```tsx
<div className='flex flex-col gap-6'>
  {/* Page Header with Border Accent */}
  <div
    className='flex items-center justify-between rounded-xl 
    border-l-4 border-orange-500 bg-white dark:bg-stone-900 
    p-5 shadow-sm dark:shadow-stone-800/50'
  >
    <div className='flex flex-col gap-1'>
      <h1 className='text-2xl font-bold text-stone-900 dark:text-stone-50'>
        {t('page_title')}
      </h1>
      <p className='text-sm text-stone-500 dark:text-stone-400'>
        {t('page_description')}
      </p>
    </div>

    <div className='flex items-center gap-3'>
      {/* Sync Button */}
      <Button
        variant='outline'
        className='h-10 font-semibold text-stone-600 dark:text-stone-300'
      >
        <RefreshCw className='h-4 w-4 mr-2' />
        {t('sync')}
      </Button>
    </div>
  </div>

  {/* Content */}
  <div>{children}</div>
</div>
```

#### Table Toolbar Pattern

**Layout Configuration:**

We use a standardized `sectionOrder` to ensure consistent placement of search,
column toggles, filters, and custom actions.

```tsx
// Standard Order
sectionOrder={['search', 'columns', 'filter', 'rightSection']}
```

**Right Section Implementation:**

The `rightSection` typically contains bulk operations (if any), a vertical
separator, and the primary "Create" action.

```tsx
const toolbar = useMemo(
  () => (
    <div className='flex items-center gap-2'>
      {/* Bulk Operations (Optional) */}
      <BulkOperationsMenu ... />

      {/* Vertical Separator */}
      <div className='h-8 w-px bg-stone-200 dark:bg-stone-800 mx-1 hidden sm:block' />

      {/* Primary Action Button (Gradient + Shadow) */}
      <Button
        onClick={onCreate}
        size='sm' // Match toolbar height
        className='h-9 bg-orange-600 hover:bg-orange-700
        font-bold text-white shadow-sm'
      >
        <Plus className='mr-0 sm:mr-2 h-4 w-4' />
        <span className='hidden sm:inline'>{t('create')}</span>
      </Button>
    </div>
  ),
  [onCreate, t],
);
```

### 13.3 Unit Management Module - UI/UX Implementation

#### Components Developed

**1. UnitDetailModal.tsx**

- **Purpose**: Display unit details in modal view
- **Design Decisions**:
  - Gradient icon container (h-12 w-12) for visual prominence
  - Color-coded category badges (dynamic based on category type)
  - 3-column responsive grid for information display
  - Dedicated conversion section with enhanced styling
  - Skeleton loading states for better UX

**Styling Highlights:**

```tsx
// Category Badge Colors (Dynamic)
Weight: orange, Volume: purple, Length: blue,
Area: green, Temperature: red, Time: indigo

// Info Cards Layout
<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
  {/* Responsive: 1 col mobile, 2 col tablet, 3 col desktop */}
</div>

// Conversion Section Enhancement
<div className='rounded-xl border-2 border-blue-200
  bg-gradient-to-br from-blue-50 via-blue-50/50 to-white
  p-6 shadow-md dark:border-blue-800 dark:from-blue-950/30'>

  // Formula Display
  <div className='text-lg font-bold text-blue-900'>
    1 {symbol} = {conversionFactor} {baseUnitLabel}
  </div>
</div>
```

**2. modal-unit.tsx (Form Modal)**

- **Recent Updates**: Header and footer styling improvements
- **Changes Applied**:
  - Header: Gradient background `from-stone-50 via-orange-50/30 to-stone-50`
  - Icon: Gradient `from-orange-500 to-orange-600` with shadow-lg
  - Footer: Gradient background with elevated button styling
  - Primary button: Gradient `from-orange-600 to-orange-500`
  - Enhanced shadows: `shadow-lg shadow-orange-900/25`

**Before vs After:**

```tsx
// Before (Flat)
<DialogHeader className='bg-stone-50 dark:bg-stone-900/50'>
  <div className='bg-orange-100 border border-orange-200'>
    <Package className='text-orange-600' />
  </div>
</DialogHeader>

// After (Gradient + Depth)
<DialogHeader className='bg-gradient-to-br from-stone-50 via-orange-50/30 to-stone-50'>
  <div className='bg-gradient-to-br from-orange-500 to-orange-600
    shadow-lg shadow-orange-900/20'>
    <Package className='text-white' />
  </div>
</DialogHeader>
```

**3. component-unit.tsx (Main Page)**

- **Layout**: Border-left accent pattern
- **Header**: Title with description
- **Actions**: Sync button + Add button
- **Background**: White card with shadow

**4. unit-table.tsx (Data Table)**

- **Columns**: Code (mono), Name (semibold), Symbol (mono), Category (badge)
- **Actions**: Dropdown menu with View/Edit/Delete
- **Toolbar**:
  - Aligned with Journal Management standard
  - `sectionOrder=['search', 'columns', 'filter', 'rightSection']`
  - "Create" button moved to table toolbar (right side) with vertical separator
- **Typography**: Explicit font weights for clarity
- **Number Display**: Using formatQuantityDisplay utility

### 13.4 Translation Strategy

#### Translation Keys Structure

**Pattern**: `{module}_{context}_{element}`

**Unit Module Keys (29 total):**

```json
// Page Level
"unit_management": "Unit Management"
"unit_management_description": "Manage measurement units..."
"create": "Create" // "Buat" in ID

// Modal States
"unit_create_title", "unit_edit_title"
"unit_create_desc", "unit_edit_desc"

// Form Fields
"unit_code", "unit_name", "unit_symbol", "unit_category"
"unit_code_placeholder", "unit_name_placeholder", ...
"unit_code_required", "unit_name_required", ...

// Categories (12)
"unit_category_weight", "unit_category_volume",
"unit_category_length", "unit_category_area", ...

// Conversion
"conversion_factor", "conversion_info", "conversion_rate"
"base_unit", "base_unit_label", "base_unit_description"

// Actions & Feedback
"data_synced_successfully"
"unit_deleted_successfully", "failed_to_delete_unit"
```

**Implementation:**

- All user-facing strings use `t('key')` from react-i18next
- Both `id.json` and `en.json` maintained
- Consistent terminology across modules

### 13.5 Typography Implementation

#### Font Weight Usage

**Bold (700):**

- Labels: `text-xs font-bold uppercase tracking-wider`
- Modal titles: `text-xl font-bold`
- Section headers: `text-base font-bold`
- Button text: `font-bold`

**Semibold (600):**

- Table column names
- Emphasized values
- Secondary headings

**Medium (500):**

- Input field text
- Body content
- Descriptions

**Mono Font:**

- Unit codes: `font-mono font-semibold`
- Account numbers
- Technical identifiers
- Conversion values

#### Text Color Hierarchy

```tsx
// Primary Text
className = 'text-stone-900 dark:text-stone-50';

// Secondary Text
className = 'text-stone-500 dark:text-stone-400';

// Label Text
className = 'text-stone-600 dark:text-stone-400';

// Placeholder
className = 'placeholder:text-stone-400 dark:placeholder:text-stone-600';

// Disabled
className = 'text-stone-400 dark:text-stone-600 opacity-50';
```

### 13.6 Coloring Strategy - Avoiding Flat Design

#### Gradient Usage Patterns

**Background Gradients:**

```tsx
// Subtle gradients for headers/footers
bg-gradient-to-br from-stone-50 via-orange-50/30 to-stone-50

// Icon containers
bg-gradient-to-br from-orange-500 to-orange-600

// Special sections
bg-gradient-to-br from-blue-50 via-blue-50/50 to-white

// Button primary action
bg-gradient-to-r from-orange-600 to-orange-500
hover:from-orange-700 hover:to-orange-600
```

**Shadow Layering:**

```tsx
// Combine regular + colored shadows
shadow-lg shadow-orange-900/20
shadow-xl shadow-orange-900/30

// Enhanced on hover
hover:shadow-xl hover:shadow-orange-900/30

// Dark mode variants
dark:shadow-orange-950/50
```

**Border Enhancement:**

```tsx
// Use border-2 for important sections
border-2 border-blue-200

// Accent borders
border-l-4 border-orange-500

// Gradient borders (via background-clip)
// Not used yet, potential future enhancement
```

#### Category Color Coding

**Unit Categories:**

- Weight: `bg-orange-100 text-orange-800 border-orange-200`
- Volume: `bg-purple-100 text-purple-800 border-purple-200`
- Length: `bg-blue-100 text-blue-800 border-blue-200`
- Area: `bg-green-100 text-green-800 border-green-200`
- Temperature: `bg-red-100 text-red-800 border-red-200`
- Time: `bg-indigo-100 text-indigo-800 border-indigo-200`

**Dynamic Implementation:**

```tsx
const getCategoryColor = (category: string) => {
  const colors = {
    WEIGHT: 'bg-orange-100 text-orange-800 border-orange-200',
    VOLUME: 'bg-purple-100 text-purple-800 border-purple-200',
    // ...
  };
  return colors[category] || 'bg-stone-100 text-stone-800';
};
```

### 13.7 Responsive Design Patterns

#### Grid Breakpoints

**3-Column Pattern:**

```tsx
// Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns
className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5';
```

**2-Column Pattern:**

```tsx
// Mobile: 1 column, Desktop: 2 columns
className = 'grid grid-cols-1 sm:grid-cols-2 gap-5';
```

**Responsive Flex:**

```tsx
// Stack on mobile, row on desktop
className =
  'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4';
```

#### Mobile Optimizations

- Touch target minimum: `h-11` (44px) for buttons
- Adequate spacing: `gap-5` (20px) between interactive elements
- Readable text: minimum `text-sm` (14px)
- No hover-only interactions: Always show action buttons

### 13.8 Accessibility Considerations

#### WCAG AA Compliance

**Color Contrast:**

- Primary text on white: `text-stone-900` (21:1 ratio)
- Secondary text: `text-stone-500` (7:1 ratio)
- Orange primary: `#F97316` on white (3.5:1 for large text)

**Focus States:**

```tsx
// All interactive elements
focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2
```

**Label Association:**

```tsx
<Label htmlFor='field-id'>Label Text</Label>
<Input id='field-id' />
```

**Error States:**

```tsx
// Visual + text feedback
className={errors.field ? 'border-red-500 bg-red-50' : ''}
{errors.field && <p className='text-red-600'>{t('error_message')}</p>}
```

### 13.9 Animation & Transitions

#### Loading States

**Skeleton Loaders:**

```tsx
<Skeleton className='h-8 w-full' />
<Skeleton className='h-4 w-3/4' />
```

**Spinner:**

```tsx
<span
  className='h-4 w-4 animate-spin rounded-full 
  border-2 border-white border-t-transparent'
/>
```

**Slide Animations:**

```tsx
// Error messages
className = 'animate-in slide-in-from-left-1';
```

#### Transition Classes

```tsx
// All interactive elements
transition-all

// Hover effects
hover:shadow-lg hover:shadow-orange-900/30

// Button states
active:bg-orange-800
```

### 13.10 Implementation Checklist

**For Every New Component:**

- [ ] **Colors**: Use gradients, avoid flat colors
- [ ] **Shadows**: Layer regular + colored shadows
- [ ] **Typography**: Explicit font weights (bold/semibold/medium)
- [ ] **Spacing**: Consistent gap/padding (gap-5, p-6)
- [ ] **Border Radius**: rounded-xl for cards, rounded-md for inputs
- [ ] **Dark Mode**: All variants provided
- [ ] **Responsive**: Mobile-first, breakpoint testing
- [ ] **i18n**: All strings use translation keys
- [ ] **Accessibility**: Focus states, ARIA labels, contrast ratios
- [ ] **Loading States**: Skeleton or spinner
- [ ] **Error States**: Visual + text feedback
- [ ] **Transitions**: transition-all for smooth interactions

**Modal Components:**

- [ ] Gradient header background
- [ ] Gradient icon container (h-12 w-12)
- [ ] Gradient footer background
- [ ] Gradient primary button
- [ ] Enhanced shadows on buttons
- [ ] Border accent on special sections

**Table Components:**

- [ ] Font-mono for codes/technical fields
- [ ] Font-semibold for names
- [ ] Category badges with colors
- [ ] Dropdown actions menu
- [ ] Toast notifications for feedback

**Form Components:**

- [ ] Label: uppercase, bold, tracking-wider
- [ ] Input: h-11, font-medium, placeholder styling
- [ ] Error: border-red-500, bg-red-50, text-red-600
- [ ] Required: Red asterisk indicator
- [ ] Disabled: Proper opacity and cursor

### 13.11 Lessons Learned & Best Practices

**1. Flat Design Strategy:**

- **Avoid Gradients**: Use solid, flat colors for a clean and modern look.
- **Example**: Use `bg-orange-600` instead of `bg-gradient-to-r...`
- **Why**: Enhances readability and consistency with the broader design system.

**2. Clean Layouts:**

- **Solid Backgrounds**: Use `bg-stone-50` or `bg-white` for container areas.
- **Defined Borders**: Use `border-stone-200` to separate sections clearly.

**3. Typography Clarity:**

- Never assume default weights
- Explicit `font-bold`, `font-semibold`, `font-medium`
- Mono font for technical data improves scannability

**4. Spacing Consistency:**

- Stick to Tailwind scale (gap-3, gap-4, gap-5, gap-6)
- More breathing room = better UX
- Use gap-5 (20px) for comfortable layouts

**5. Icon Sizing:**

- Modal headers: h-12 w-12 with h-6 w-6 icon
- Section headers: h-8 w-8 with h-4 w-4 icon
- Inline icons: h-4 w-4
- Provides clear visual hierarchy

**6. Translation First:**

- Add translation keys before implementing UI
- Prevents retrofitting
- Ensures consistent terminology

**7. Component Reusability:**

- Extract patterns (header, footer, info cards)
- Document in this file
- Reference in future implementations

**8. Dark Mode Testing:**

- Test every component in dark mode
- Adjust shadow intensities (darker in dark mode)
- Ensure contrast ratios maintained

### 13.12 Future Improvements

**Potential Enhancements:**

- [ ] Implement border gradients using background-clip
- [ ] Add micro-interactions (scale on hover)
- [ ] Animated gradient backgrounds
- [ ] Glassmorphism effects for overlays
- [ ] Advanced color modes (high contrast, colorblind-friendly)
- [ ] Motion preferences (reduce motion support)
- [ ] Custom focus indicators per component type
- [ ] Enhanced skeleton loader patterns
- [ ] Stagger animations for lists
- [ ] Page transition effects
