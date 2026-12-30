# Changelog

## 1.1.0 (unreleased)

- New CSS variables for the menu links: `--sq-om-link-font`, `--sq-om-link-weight` and
  `--sq-om-link-size`. Left unset, Site Styles stays in charge, as before.
- New CSS variables for the numbers: `--sq-om-number-font` and `--sq-om-number-weight`.
  Left unset, the numbers follow the links, as before.
- New CSS variable `--sq-om-number-align` (`baseline` by default). `center` puts the
  numbers level with the middle of the link.

## 1.0.1 (2026-12-15)

- The header button no longer shows twice when the menu is open at desktop and tablet.
  New `menuButton` setting (`'auto'` by default).

## 1.0.0 (2026-12-15)

First release.

- Native overlay menu shown at desktop width.
- Numbered layout with a small column for secondary links and contact details.
- Open styles: `cover` (with sq-cover), `push`, `fade`.
- Two-line burger option.
- Escape to close, focus kept inside the open menu, `aria-expanded` on the burger.
- Demo on a mock of the native 7.1 header.
- The menu's header button keeps the site's own spacing when Squarespace places it
  below the links.
- Default variables have no selector weight, so Custom CSS values win without
  `!important`.
