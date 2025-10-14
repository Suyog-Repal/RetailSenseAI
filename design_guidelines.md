# RetailSense Design Guidelines

## Design Approach
**System Foundation:** Material Design principles for data-heavy applications, enhanced with glassmorphic aesthetics as specified
**Visual Identity:** Modern retail analytics platform with emphasis on clarity, professionalism, and AI-powered insights

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Primary: 220 85% 35% (Deep Blue - main brand color)
- Background: 40 30% 96% (Light Beige - warm neutral base)
- Surface: 0 0% 100% (White - cards, panels)
- Text Primary: 220 20% 15% (Dark slate)
- Text Secondary: 220 15% 45% (Medium slate)
- Accent Success: 150 70% 45% (Positive metrics, predictions)
- Accent Warning: 35 90% 55% (Alert states, attention items)
- Accent Info: 200 85% 50% (Informational highlights)

**Dark Mode:**
- Primary: 220 85% 55% (Lighter deep blue)
- Background: 220 25% 8% (Deep slate)
- Surface: 220 20% 12% (Elevated dark surface)
- Text Primary: 40 20% 95% (Off-white)
- Text Secondary: 220 10% 65% (Light slate)

**Glassmorphic Overlays:**
- Glass Background: rgba(255, 255, 255, 0.08) with backdrop-blur-xl
- Glass Border: rgba(255, 255, 255, 0.15)
- Use for dashboard cards, modals, floating panels

### B. Typography

**Font Families:**
- Primary: 'Inter' (body text, UI elements)
- Data/Numbers: 'JetBrains Mono' (metrics, statistics)
- Headings: 'Inter' with increased letter-spacing

**Scale:**
- Hero: text-6xl (60px) font-bold
- Page Title: text-4xl (36px) font-semibold
- Section Heading: text-2xl (24px) font-semibold
- Card Title: text-lg (18px) font-medium
- Body: text-base (16px) font-normal
- Caption/Label: text-sm (14px) font-medium
- Metrics/Data: text-3xl (30px) font-bold (JetBrains Mono)

### C. Layout System

**Spacing Units:** Consistent use of 4, 8, 12, 16, 24, 32 (p-1, p-2, p-3, p-4, p-6, p-8)
**Container Widths:**
- Landing: max-w-7xl
- Dashboard: max-w-screen-2xl
- Cards: Flexible with min-w constraints

**Dashboard Grid:**
- Main layout: 12-column grid with sidebar (3 cols) + content (9 cols)
- Analytics cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Chart sections: Full-width or 2-column (lg:grid-cols-2)

### D. Component Library

**Navigation:**
- Top navbar: Glassmorphic with backdrop-blur, sticky positioning
- Sidebar: Fixed, collapsible on mobile, icon + label navigation
- Breadcrumbs: Always visible in dashboard for context

**Cards & Surfaces:**
- Analytics Cards: Glass effect with subtle shadow (shadow-xl), rounded-2xl
- Stat Cards: Compact with large number display, icon, trend indicator
- Chart Containers: White/surface background, well-defined borders

**Data Visualization:**
- Use Recharts library consistently
- Color scheme: Primary blue for main data, accent colors for categories
- Gradients: Subtle linear gradients for area charts
- Tooltips: Glassmorphic with clear data labels

**Forms & Inputs:**
- Input fields: border-2 with focus:ring-4 ring-primary/20
- Upload area: Dashed border, drag-and-drop zone with icon
- Buttons: Primary (solid blue), Secondary (outline), Ghost (text only)

**Interactive Elements:**
- CTAs: bg-primary text-white with hover:scale-105 transition
- Icon buttons: p-3 rounded-full hover:bg-surface
- Tabs: Underline active state with primary color
- Filters/Dropdowns: Glassmorphic panels with smooth reveal

### E. Animations (Framer Motion)

**Page Transitions:**
- Fade in: opacity 0 to 1, duration 0.3s
- Slide up: y: 20 to 0, duration 0.4s

**Component Animations:**
- Card hover: scale(1.02) with shadow increase
- Chart reveal: Staggered animation for bars/lines (0.1s delay each)
- Number counters: Animate from 0 to value on mount
- Loading states: Skeleton shimmer effect

**Micro-interactions:**
- Button clicks: scale(0.95) on tap
- Toggle switches: Smooth thumb slide
- Minimize use overall - only where it enhances clarity

## Page-Specific Guidelines

### Landing Page:
- Full-width hero with gradient overlay (220 85% 35% to 220 85% 20%)
- Hero height: min-h-screen with centered content
- Feature grid: 3 columns (lg) with icons, titles, descriptions
- Social proof: Logo carousel or stat counters
- Demo CTA: Prominent primary button + secondary "Learn More"

### Dashboard:
- Sidebar navigation: Always visible on desktop, collapsible mobile
- Top metrics bar: 4-card horizontal stat summary
- Main content: Tabbed interface (Behavior Analytics, AI Predictions, Product Optimization)
- Chart layouts: Mix of line charts (trends), bar charts (comparisons), heatmaps (behavior)
- Action panels: Right sidebar for quick actions and insights

### Authentication:
- Centered form card with glassmorphic effect
- Split layout: Form on left, illustration/benefits on right (desktop)
- Input validation: Inline error states with red-500
- Success states: Green checkmarks and confirmations

## Images

**Hero Section:**
- Large hero image showing retail analytics dashboard preview or AI-powered retail visualization
- Position: Full-width background with dark overlay (opacity-40)
- Gradient overlay: From primary color to transparent
- Style: Modern, professional, tech-forward aesthetic

**Dashboard Illustrations:**
- Empty state graphics for no-data scenarios
- Icon-based illustrations for features (upload, analyze, predict)
- Chart placeholders using geometric shapes

**Product/Feature Cards:**
- Small icon images or illustrations representing each feature
- Consistent illustration style across all feature cards