# Password Generator Design Guidelines

## Design Approach
**Utility-Focused Application** following Material Design principles adapted for dark theme with custom color specifications. Focus on clarity, functionality, and instant visual feedback.

## Color System
**User-Specified Palette:**
- Background: Dark gray (#1a1a1a to #2d2d2d range)
- Surface: Slightly lighter gray (#2d2d2d to #3a3a3a)
- Primary accent: White (#ffffff)
- Text primary: White (#ffffff)
- Text secondary: Light gray (#b0b0b0)
- Strength gradient: Red (#ef4444) → Yellow (#eab308) → Green (#22c55e)
- Interactive states: White with opacity variations (hover: 90%, active: 80%)

## Typography
**Font Stack:** Inter or SF Pro Display via Google Fonts
- Heading (Password Display): 24px, weight 600
- Body (Controls): 14px, weight 400
- Labels: 12px, weight 500, uppercase, letter-spacing 0.5px
- Strength Numbers: 16px, weight 700

## Layout System
**Spacing Units:** Tailwind scale - primarily use 2, 4, 6, 8, 12, 16 units
- Container: max-w-2xl, centered, px-4
- Card padding: p-8
- Section gaps: gap-6 to gap-8
- Control spacing: space-y-4
- Inline elements: gap-2 to gap-4

## Component Library

### Primary Card Container
- Rounded corners (rounded-xl)
- Dark gray background with subtle border
- Drop shadow for depth
- Single column layout, max-width 700px

### Password Display Section
- Large editable input field (monospace font)
- Copy button aligned right with icon
- Visual feedback on copy (checkmark animation)
- Strength indicator bar immediately below (h-2, full width, rounded gradient)

### Control Groups
**Character Type Checkboxes:**
- Grid layout: 2 columns on mobile, 4 on desktop
- Each checkbox with icon + label
- White checkmark on dark background when selected

**Language Toggle:**
- Segmented control style (ENG | RUS)
- White background for active state
- Positioned prominently near character controls

**Length Slider:**
- Full-width range input
- Current value display (bold, large)
- Min/max labels at ends
- Track: gray, Thumb: white, Fill: gradient or solid white

**Exclude Similar Characters:**
- Single checkbox with descriptive label
- Info icon with tooltip explaining what's excluded

**Custom Exclusion Field:**
- Text input with monospace font
- Placeholder: "Enter characters to exclude..."
- Border highlights on focus

### Action Buttons
- Generate button: Primary, full-width or prominent
- White background with dark text (inverted from theme)
- Rounded, medium height (h-12)
- Hover: slight scale or opacity change

### History Panel
**Layout:**
- Collapsible section below main controls
- List of previous passwords (scrollable if needed)
- Each entry: password (monospace) + numerical strength score + copy icon
- Strength displayed as: "X/100" or "Strong/Medium/Weak" with number

**Entry Design:**
- Horizontal layout: password (flex-1) | strength badge | copy icon
- Hover state: slightly lighter background
- Spacing: py-3, px-4 per entry

### Settings Panel (Collapsible)
**Toggle Method:** Accordion/collapse with chevron icon
- Max length input field (number, 4-256)
- History toggle checkbox
- History depth input (number, 0-255)
- Grouped with subtle background differentiation

## Interaction Patterns
- **Real-time updates:** Strength bar updates on any password change
- **Instant feedback:** Copy button shows checkmark for 2 seconds
- **Smooth transitions:** 200ms ease for all state changes
- **Focus states:** White outline (2px) for keyboard navigation
- **Disabled states:** 40% opacity, no pointer events

## Accessibility
- All controls keyboard accessible
- Clear focus indicators (white outline)
- Labels associated with inputs
- ARIA labels for icon-only buttons
- Color contrast meets WCAG AA (white on dark gray)

## Spacing Rhythm
- Container: py-12
- Sections: mb-8 between major groups
- Control groups: space-y-4
- Inline controls: gap-3
- Card padding: p-6 to p-8

## Visual Hierarchy
1. **Password display** (largest, most prominent)
2. **Strength indicator** (immediate visual feedback)
3. **Generate button** (primary action)
4. **Character controls** (secondary, grouped)
5. **Advanced options** (collapsible, tertiary)
6. **History** (separate section, lower priority)

## No Images Required
This is a utility application - no hero images or decorative graphics needed. Focus is on functional clarity and efficient interaction.