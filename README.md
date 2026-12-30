# sq-overlay-menu

Layout and motion for the **native Squarespace 7.1 overlay menu**, shown at desktop width
as well as on mobile. Links still come from the Pages panel.
Repo: <https://github.com/swtldesignco/sq-overlay-menu> · Version **1.0.0** · Status:
**released (1.0.1, Dec 15, 2026). Installed on one client site.**

SWTL Design.

---

# Part 1: Basic install

## Overview

- Shows the native burger and overlay menu at desktop width.
- Layout: large links on the left with small numbers (01, 02, 03). A smaller column on the
  right for secondary links, contact details, social icons and the header button.
- Numbers are a CSS counter on the native menu items. Reorder pages in the Pages panel
  and the numbers follow. Nothing is typed into page titles.
- Links arrive one after another. On hover the link moves and the others dim.
- Three open styles: `cover` (driven by [sq-cover](https://github.com/swtldesignco/sq-cover)),
  `push` (the page slides down and the menu wipes in), `fade` (the native fade).
- Optional two-line burger that turns into an X.
- Escape closes the menu. Tab stays inside the open menu. The burger gets `aria-expanded`.
- Font family and link size stay in Site Styles (Fonts → Site Navigation, and the header
  editor's mobile menu settings), unless you set the link font variables in Part 2. The
  component sets layout, spacing and motion.
- When the script is absent (for example in the editor), the native header and menu are
  untouched.

Requires the **Core plan or higher** and Squarespace **7.1**.

## Step 1: Installation (once per site)

1. Open **Settings → Advanced → Code Injection**.
2. Paste [`snippets/header-code-injection.html`](snippets/header-code-injection.html) into
   **Header**:

```html
<script>
  /* Global settings. Remove any line to use its default. */
  window.sqOverlayMenu = {
    open: 'cover',
    numbers: true,
    burger: 'two-line',
    secondary: 0,
    aside: ''
  };
</script>

<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/swtldesignco/sq-overlay-menu@1/sq-overlay-menu.min.css">
```

3. Paste [`snippets/footer-code-injection.html`](snippets/footer-code-injection.html) into
   **Footer**. If the site uses sq-cover, keep the sq-cover script above this one:

```html
<script src="https://cdn.jsdelivr.net/gh/swtldesignco/sq-overlay-menu@1/sq-overlay-menu.min.js"></script>
```

4. For `open: 'cover'`, install [sq-cover](https://github.com/swtldesignco/sq-cover) with
   `menu: true`. Without sq-cover the menu falls back to the native fade.
5. Save. Check the **live** site with `?noredirect`. Code injection does not run in the
   editor.

`@1` follows the latest `1.x` tag. Never use `@latest`. A new `1.x` release reaches sites
on `@1` within about 12 hours (jsDelivr's cache), and a browser can keep its old copy for
up to a week: check changes in a private window. To test a change before it is released,
point both links at a commit id instead of `@1`.

## Step 2: Usage (once per instance)

There is one menu per site, so there is nothing to add per page.

**Secondary links.** `secondary: 2` moves the last two links of the main navigation into
the small column. Order the pages in the Pages panel so those links come last. Folders
always stay in the main list.

**Contact details.** Add a text block with the address, email and phone to the site
footer. Copy the block's id, then set `aside: '#block-yui_...'`. The menu shows a copy of
that block, so the client edits it in the footer as usual.

**Social icons and button.** Turn them on in the header editor. They appear in the small
column.

**Folders.** A folder in the navigation opens a **second level**, as it does natively. The
folder's pages slide in with their own numbering and a small "Back" control.

## Customizations

### Global settings

Set on `window.sqOverlayMenu` above the script.

| Setting | Default | Options | Description |
|---|---|---|---|
| `desktop` | `true` | `true` `false` | Show the burger and overlay menu at desktop width. `false` styles the mobile menu only |
| `open` | `'cover'` | `cover` `push` `fade` | How the menu opens |
| `numbers` | `true` | `true` `false` | 01, 02, 03 before each link |
| `burger` | `'native'` | `native` `two-line` | `native` keeps the icon chosen in the header editor |
| `secondary` | `0` | number | How many links, counted from the end, move to the small column |
| `aside` | `''` | CSS selector | A block to copy into the small column |
| `stagger` | `null` (CSS default, 0.06s) | seconds | Delay between one link and the next |
| `escape` | `true` | `true` `false` | Escape closes the menu |
| `menuButton` | `'auto'` | `'auto'` `true` `false` | Squarespace puts a copy of the header button at the bottom of the menu, for phones. `auto` hides that copy while the header's own button is on screen, so it never shows twice. `true` always shows it, `false` always hides it. |

### Per-instance attributes

None. The menu markup is rendered by Squarespace and there is one menu per site. Use the
global settings and the CSS variables in Part 2.

## Per-site checklist

- [ ] Core plan or higher. Site is 7.1.
- [ ] Header: settings and stylesheet link. Footer: script tag, below sq-cover. `@1`.
- [ ] Tested on the live site with `?noredirect`, not in the editor.
- [ ] Desktop: inline navigation is hidden, the burger shows, the menu opens.
- [ ] Numbers follow the page order. Secondary links and contact details show in the
      small column.
- [ ] Folders open a second level and "Back" returns.
- [ ] Escape closes. Tab stays in the menu. Focus is visible.
- [ ] Tablet width (768px to 1024px) checked. Mobile (767px and below) is one column.
- [ ] `push` only: sticky header, fixed elements and scroll position checked.
- [ ] `prefers-reduced-motion` gives a plain fade.
- [ ] The editor still works and shows no extra space.
- [ ] Handoff note: where the client edits the contact block (site footer).

---

# Part 2: Styling

Add to **Design → Custom CSS** as its own numbered section. Start from
[`snippets/custom-css-examples.css`](snippets/custom-css-examples.css). Custom CSS runs
through an old LESS engine, so wrap `calc()` and `max()` values that use `var()` in
`~"..."`.

Set these on `html.sq-om`.

| Variable | Default | Description |
|---|---|---|
| `--sq-om-pad-x` | `var(--pagePadding)` | Side padding. Matches the header |
| `--sq-om-pad-top` | `calc(var(--header-height) + 2vw)` | Space under the header |
| `--sq-om-pad-bottom` | `4vw` | Bottom padding |
| `--sq-om-column-gap` | `6vw` | Gap between the links and the small column |
| `--sq-om-aside-width` | `28%` | Width of the small column |
| `--sq-om-link-space` | `0.12em` | Space above and below each link |
| `--sq-om-link-font` | not set (Site Styles) | Font family of the main links and folder pages. The font must already load on the site |
| `--sq-om-link-weight` | not set (Site Styles) | Weight of those links |
| `--sq-om-link-size` | not set (Site Styles) | Size of those links, at every width. Use `clamp()` or a media query for a smaller phone size |
| `--sq-om-number-font` | same as the links | Font family of the numbers |
| `--sq-om-number-weight` | same as the links | Weight of the numbers |
| `--sq-om-number-size` | `max(0.2em, 12px)` | Number size, relative to the link size |
| `--sq-om-number-gap` | `1.6em` | Gap between number and link |
| `--sq-om-number-opacity` | `0.6` | Number strength |
| `--sq-om-number-align` | `baseline` | Where the number sits beside its link: `baseline`, `center` or `start` (top) |
| `--sq-om-secondary-size` | `1.25rem` | Size of secondary links and "Back" |
| `--sq-om-dim` | `0.4` | Opacity of the other links on hover |
| `--sq-om-hover-shift` | `10px` | How far a link moves on hover |
| `--sq-om-rise` | `0.5em` | How far links rise as they arrive |
| `--sq-om-stagger` | `0.06s` | Delay between links. The `stagger` setting wins |
| `--sq-om-item-duration` | `0.6s` | Time each link takes to arrive |
| `--sq-om-burger-width` | `32px` | Two-line burger width |
| `--sq-om-burger-weight` | `3px` | Two-line burger line thickness |
| `--sq-om-burger-gap` | `9px` | Space between the two lines |
| `--sq-om-push-distance` | `30vh` | `push`: how far the page slides down |
| `--sq-om-push-duration` | `0.7s` | `push`: duration |

Menu colours come from Site Styles (menu overlay background and link colour).

**Link font and size.** Secondary links, "Back" and the contact block keep the Site Styles
font. Example:

```css
html.sq-om {
  --sq-om-link-font: "Your Font", serif;
  --sq-om-link-weight: 500;
  --sq-om-link-size: ~"clamp(2rem, 4vw, 4rem)";
  --sq-om-number-font: ~"var(--site-navigation-font-font-family)";
}
```

**Targeting.** `html.sq-om` (component active), `html.sq-om-in` (links shown),
`html.sq-om--open-cover` / `--open-push` / `--open-fade`, `html.sq-om--numbers`,
`html.sq-om--link-font` / `--link-weight` / `--link-size` (that variable is set),
`html.sq-om-burger`, `.sq-om__aside` (small column), `.sq-om__contact` (copied block),
`.sq-om__back-icon`.

---

# Part 3: For developers

## HTML breakdown

Native markup, verified on a live 7.1 site on 2026-12-11. Parts added by the script are
marked.

```
header#header.header
  div.header-announcement-bar-wrapper              z-index 2. Stays above the open menu
    div.header-display-desktop
      div.header-nav                               hidden by the component
      div.header-burger > button.header-burger-btn.burger     shown by the component
    div.header-display-mobile
      div.header-burger > button.header-burger-btn.burger
  div.header-menu                                  position fixed, z-index 1
    div.header-menu-bg
    div.sq-cover.sq-cover--in-menu                 added by sq-cover
    div.header-menu-nav
      nav.header-menu-nav-list
        div.header-menu-nav-folder[data-folder="root"]
          div.header-menu-nav-folder-content       two-column grid
            div.header-menu-nav-wrapper            main links. CSS counter
              div.header-menu-nav-item > a > div.header-menu-nav-item-content
            div.sq-om__aside                       added by the script
              div.header-menu-nav-item             the moved secondary links
              div.sq-om__contact                   copy of the "aside" block
            div.header-menu-actions                social icons
            div.header-menu-cta                    header button
        div.header-menu-nav-folder[data-folder="/folder-url"]   second level
          div.header-menu-nav-folder-content
            div.header-menu-controls.header-menu-nav-item > a[data-action="back"]
            div.header-menu-nav-item
```

Facts the component relies on:

- Squarespace toggles `header--menu-open` on `<body>` and `burger--active` on the burger,
  at any width. The script watches the body class. It does not replace the native toggle.
- Squarespace only shows the burger and the open menu inside its mobile breakpoint:
  `(pointer: coarse) and (max-width: 1024px), (max-width: 799px)`. The component lifts
  that with CSS.
- Squarespace does not close the menu on Escape and does not set `aria-expanded`. The
  script adds both.
- Folders are lifted out of the root list by Squarespace's script and slide in beside it.

## Events

Fired on `document`.

| Event | When |
|---|---|
| `sqoverlaymenu:open` | The menu starts to open |
| `sqoverlaymenu:close` | The menu starts to close |

The script listens for `sqcover:covered` (from sq-cover, `trigger: 'menu'`) to start the
link stagger. If that event does not arrive within 2.5 seconds the links show anyway.

## Functions

| Name | Description |
|---|---|
| `sqOverlayMenu.openMenu()` | Open the menu (clicks the native burger) |
| `sqOverlayMenu.closeMenu()` | Close the menu and return focus to the burger |
| `sqOverlayMenu.refresh()` | Re-number the stagger order after the menu markup changes, and re-read the link font variables |
| `sqOverlayMenu.version` | Version string |

## Build

```bash
npm install
```

```bash
npm run build
```

Writes `sq-overlay-menu.min.js` and `sq-overlay-menu.min.css`. Commit them.

## Demos

- `demo/index.html`: the mock site with a "Demo settings" control for open style, cover
  preset and burger.
- `demo/squarespace-mock.html`: the same page with the install exactly as pasted on a
  site, no demo controls.

Both load sq-cover from a sibling folder (`../../sq-cover/`). Clone the two repos side by
side. After the first tags exist, these can point at jsDelivr instead.

---

# Part 4: Support

## Troubleshooting

| Problem | Fix |
|---|---|
| Nothing changes on the live site | The `@1` links return 404 until the repo has a `1.0.0` tag. After a release, test in a private window (cache). |
| Nothing changes in the editor | Expected. Code injection does not run there. Check the live site |
| Desktop still shows the inline navigation | The script did not load. Check the Footer script tag |
| Menu opens but the links never appear | Should not happen (2.5 second safety net). Check the console for errors |
| `open: 'cover'` shows a plain fade | sq-cover is not installed, or its `menu` setting is `false` |
| Contact details missing | The `aside` selector matches nothing on that page. Use a block in the site footer so it exists on every page |
| A secondary link stayed in the main list | It is a folder. Folders stay in the main list |

## Deployed on

| Site | Version | Notes |
| --- | --- | --- |
| Client site 1 | `@1` | `open: 'cover'` without sq-cover: the site's own menu animation (in its Custom CSS) runs behind the menu. The site also has its own menu guard script. |

## Open items

- Checked on a live client site at desktop, tablet and phone (menu opens, numbered
  links, Escape closes, the site's own button keeps its spacing), in Chromium. Safari,
  Firefox and real phones are unchecked.
- On that site, its own menu guard script closes the menu when the window is widened
  past the phone layout. With the menu shown at desktop that can close it on a resize.
  Harmless, but worth knowing.
- `push` moves `#page` and `#footer-sections` with a transform. While the menu is open,
  fixed and sticky elements inside the page move with it. Test before it ships.
- Squarespace's CSS contains native "hamburger on desktop" header layouts
  (`header-layout-hamburger-*`). Not explored. If a site uses one, set `desktop: false`
  and check for conflicts.
- Header button, social icons, cart, account login and language picker inside the menu
  are placed in the small column but were not styled or tested beyond the button.
- Number size and secondary link size are CSS variable defaults, not Site Styles values.
  Squarespace has no setting for either.
- The premium variant with a drifting image uses the `drift` cover preset. Its "Close"
  label and circled close icon are not built.
- The repo name is a working name.
