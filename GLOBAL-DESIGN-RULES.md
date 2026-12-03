# POS Admin Global Design Rules

Use this document as the shared visual baseline when creating or revising POS Admin screens and diagrams. It captures conventions that are implemented across the project; feature-specific reference designs and confirmed requirements take precedence.

## 1. Scope and source of truth

- The default global system in this document is the **desktop POS Admin** experience, especially pages using `DesktopPageLayout`.
- The original mobile Customer Receipt prototype is a separate, phone-framed flow. Do not copy its iPhone shell, dimensions, or screen-specific styling into desktop pages.
- Follow the supplied Figma/reference for feature-specific details. Do not invent missing fields, states, content, or behavior; mark unresolved details as TBD.
- Keep diagrams and mockups consistent with the implemented page structure and interactions. If a design request conflicts with this baseline, call out the difference rather than silently changing the shared system.

## 2. Shared visual language

### Color

| Purpose | Value | Usage |
|---|---|---|
| Primary action / link | `#262AFF` | Primary emphasis, links, Genius AI action |
| Main text | `#04041C` | Titles, body text, and controls |
| Secondary text | `#6B747D` | Supporting labels and subtitles |
| Desktop canvas | `#EEF2F6` | Background behind page surfaces |
| Surface | `#FFFFFF` / `#FCFCFC` | Cards, menus, and controls |
| Hover / subtle neutral | `#F0F3F7` | Navigation and menu hover |
| Control border | `#CDD1D3` | Neutral outlined header controls |

Use the primary color for emphasis, not as a substitute for every surface or text color. Keep content on white/light surfaces against the light gray desktop canvas.

### Typography

- Use Inter, with the system sans-serif fallbacks already used by the app: `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- Use a clear hierarchy: global page title, section/feature title, then labels and body content.
- Existing shared styles use bold 24px global titles, 20px feature titles, and 16px navigation labels. Treat these as established examples, not mandatory sizes for every component.

### Shape, spacing, and elevation

- Prefer clean rectangular content surfaces with restrained rounding; shared settings surfaces use an 8px radius, while navigation containers use 12px.
- Use pill-shaped shared header controls (52px high, fully rounded).
- Use subtle borders and low-elevation shadows. Reserve stronger shadows for overlays such as drawers and menus.
- The desktop page body uses 24px outer padding and a 16px gap between navigation and content. Preserve clear alignment and consistent spacing within each page.

## 3. Shared desktop shell

- Keep the global header at the top of the viewport while scrolling.
- The header groups page identity on the left and global actions/location/account controls on the right.
- Desktop content follows the pattern: **global header → side navigation → main settings/content area**.
- Side navigation is 220px wide on desktop. Keep the main content flexible and prevent it from forcing horizontal overflow.
- Use white surfaces for grouped settings/content over the `#EEF2F6` canvas.
- Use the shared page shell and navigation patterns instead of creating page-specific versions of global UI.

## 4. Responsive behavior

- Preserve the desktop hierarchy at wide sizes and simplify controls without changing their meaning.
- At widths up to 900px, the header reduces horizontal padding and hides supporting title text and the Genius AI label.
- At widths up to 640px, header actions tighten; location text truncates, and secondary icon/account controls are hidden.
- The shared desktop side navigation is hidden at widths up to 1023px.
- Routes with an explicit mobile counterpart switch to that mobile experience at 767px and below. Do not assume every desktop page has a mobile design; confirm the intended fallback for new routes.
- Ensure narrow layouts remain usable: avoid clipped primary actions, keep important labels available, and use the project's established overflow behavior where applicable.

## 5. Interaction and state

- Make interactive elements look and behave consistently with their role: buttons for actions, navigation items for route changes, and controls for selection or input.
- Provide visible hover and keyboard-focus states. Use a clear focus outline/ring; do not remove focus indication without replacing it.
- Keep selected and active navigation states distinguishable from hover states.
- Preserve feature-level save/discard, validation, unsaved-change prompts, and persistence behavior exactly as specified for that feature. Do not imply backend persistence when the prototype only keeps session-local state.
- For menus, drawers, dialogs, and floating windows, show the open/closed state and the expected dismissal behavior when known.

## 6. Accessibility and content

- Use readable contrast, meaningful labels, and clear action names. Do not communicate status by color alone.
- Keep keyboard focus visible and maintain sensible tab order.
- Use concise, consistent product terminology; preserve the English UI labels already established in the reference or implementation.
- Keep icons aligned with their labels and avoid using an icon as the only identifier when its meaning may be unclear.

## 7. When creating a diagram or mockup

1. Identify whether the request is for desktop Admin, an explicit mobile flow, or a conceptual/system diagram.
2. Reuse the shared shell, colors, typography, spacing, and navigation conventions above where they apply.
3. Keep the diagram focused on the requested feature; do not add unconfirmed functionality or data.
4. Distinguish shared/global elements from feature-specific elements.
5. Label assumptions and unresolved states instead of presenting guesses as approved design.

## Project references

- Desktop page shell and canvas: `src/apps/desktop/DesktopPage.css`, `src/apps/desktop/DesktopPageLayout.css`, `src/apps/desktop/DesktopPageLayout.tsx`
- Global header: `src/apps/desktop/DesktopGlobalHeader.css`, `src/apps/desktop/DesktopGlobalHeader.tsx`
- Navigation: `src/apps/desktop/DesktopPrimaryNavigation.css`, `src/apps/desktop/DesktopSideNavigation.css`
- Settings surface: `src/apps/desktop/DesktopSettingsArea.css`
- Responsive route behavior: `src/components/ResponsiveDesktopRoute.css`
- Primary action/link theme values: `src/vega-theme.css`
