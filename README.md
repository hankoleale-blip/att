# Attendly

React + Vite attendance management app using browser localStorage.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Responsive updates

- Added a hamburger navigation drawer for tablet and mobile widths (up to 900px).
- Kept the existing desktop sidebar and layout at larger widths.
- Improved mobile sizing and wrapping for class cards, student rows, attendance controls, date/month inputs, reports, buttons, and modals.
- Added a mobile navigation backdrop and accessible menu labels/state.
- Responsive breakpoints cover small phones, standard/large phones, and tablets; the desktop layout remains in place for laptop and desktop widths.

Attendance data continues to use the existing `attendly-v1` localStorage key.
