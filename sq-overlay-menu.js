/*!
 * sq-overlay-menu.js v1.1.0
 * Layout and motion for the native Squarespace 7.1 overlay menu. SWTL Design.
 * github.com/swtldesignco/sq-overlay-menu
 *
 * Links still come from the Pages panel. This script adds classes, builds
 * the small column, and times the link stagger. See sq-overlay-menu.css.
 *
 * Global settings (set above this script):
 *   window.sqOverlayMenu = { open: 'cover', numbers: true, burger: 'two-line', secondary: 2 };
 */
(function () {
  'use strict';

  if (window.sqOverlayMenu && window.sqOverlayMenu.version) {
    return; // already loaded
  }

  var DEFAULTS = {
    desktop: true,      // show the burger and overlay at desktop width
    open: 'cover',      // cover | push | fade
    numbers: true,      // 01, 02, 03 before each link
    burger: 'native',   // native | two-line
    secondary: 0,       // how many links, counted from the end, move to the small column
    aside: '',          // CSS selector of a block to copy into the small column
    stagger: null,      // seconds between links. null = the CSS default (0.06)
    escape: true,       // Escape closes the menu
    menuButton: 'auto'  // the header button's copy inside the menu.
                        // auto: hidden while the header's own button is on screen.
                        // true: always shown. false: always hidden.
  };

  var cfg = {};
  var user = window.sqOverlayMenu || {};
  var key;
  for (key in DEFAULTS) { cfg[key] = (user[key] !== undefined) ? user[key] : DEFAULTS[key]; }

  var root = document.documentElement;
  var menu = null;
  var isOpen = false;
  var inTimer = 0;

  function emit(name) {
    try {
      document.dispatchEvent(new CustomEvent('sqoverlaymenu:' + name));
    } catch (e) { /* old browser: no events */ }
  }

  // The burger that is on screen. Squarespace renders one for desktop and one for mobile.
  function visibleBurger() {
    var buttons = document.querySelectorAll('.header-burger-btn');
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].offsetParent !== null) { return buttons[i]; }
    }
    return buttons[0] || null;
  }

  function coverIsDriving() {
    return cfg.open === 'cover' && root.classList.contains('sq-cover-menu');
  }

  /* ------------------------------------------------------------
     Build the small column
     ------------------------------------------------------------ */

  function buildAside() {
    var content = menu.querySelector('.header-menu-nav-folder[data-folder="root"] > .header-menu-nav-folder-content');
    var wrapper = content && content.querySelector('.header-menu-nav-wrapper');
    if (!content || !wrapper || content.querySelector('.sq-om__aside')) { return; }

    var aside = document.createElement('div');
    aside.className = 'sq-om__aside';

    // Secondary links: the last few native items. Folders stay in the main list.
    var count = Math.max(0, parseInt(cfg.secondary, 10) || 0);
    var items = [];
    var children = wrapper.children;
    for (var i = 0; i < children.length; i++) {
      if (children[i].classList.contains('header-menu-nav-item')) { items.push(children[i]); }
    }
    var moved = items.slice(Math.max(items.length - count, 0));
    if (count > 0) {
      for (i = 0; i < moved.length; i++) {
        if (!moved[i].querySelector('[data-folder-id]')) { aside.appendChild(moved[i]); }
      }
    }

    // Contact details: a copy of a native block, so the client edits it as usual.
    if (cfg.aside) {
      var source = null;
      try { source = document.querySelector(cfg.aside); } catch (e) { source = null; }
      if (source) {
        var copy = document.createElement('div');
        copy.className = 'sq-om__contact';
        copy.innerHTML = source.innerHTML;
        var withId = copy.querySelectorAll('[id]');
        for (i = 0; i < withId.length; i++) { withId[i].removeAttribute('id'); }
        aside.appendChild(copy);
      } else if (window.console) {
        console.warn('[sq-overlay-menu] aside: nothing matches "' + cfg.aside + '"');
      }
    }

    if (aside.children.length) {
      wrapper.parentNode.insertBefore(aside, wrapper.nextSibling);
    }
  }

  // Small left arrow for the native "Back" control inside folders.
  var BACK_ICON =
    '<svg class="sq-om__back-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M20 12H4M11 5l-7 7 7 7"/></svg>';

  function addBackIcons() {
    var links = menu.querySelectorAll('.header-menu-controls a[data-action="back"]');
    for (var i = 0; i < links.length; i++) {
      if (!links[i].querySelector('.sq-om__back-icon')) {
        links[i].insertAdjacentHTML('afterbegin', BACK_ICON);
      }
    }
  }

  // Give every item its place in the stagger order.
  function indexItems() {
    var folders = menu.querySelectorAll('.header-menu-nav-folder');
    for (var f = 0; f < folders.length; f++) {
      var parts = folders[f].querySelectorAll(
        '.header-menu-nav-item, .sq-om__contact, .header-menu-actions, .header-menu-cta');
      var index = 0;
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].closest('.header-menu-nav-folder') !== folders[f]) { continue; }
        parts[i].style.setProperty('--sq-om-i', index);
        index++;
      }
    }
  }

  /* ------------------------------------------------------------
     Open and close
     Squarespace adds "header--menu-open" to <body>. Watch for it.
     ------------------------------------------------------------ */

  function setExpanded(value) {
    var buttons = document.querySelectorAll('.header-burger-btn');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-expanded', value ? 'true' : 'false');
    }
  }

  function showLinks() {
    clearTimeout(inTimer);
    if (isOpen) { root.classList.add('sq-om-in'); }
  }

  // Is the header's own button (Header > Button) visible right now?
  function headerButtonShowing() {
    var buttons = document.querySelectorAll('.header-actions-action--cta');
    for (var i = 0; i < buttons.length; i++) {
      var box = buttons[i].getBoundingClientRect();
      if (buttons[i].offsetParent !== null && box.width > 0 && box.height > 0) { return true; }
    }
    return false;
  }

  // Squarespace adds a copy of the header button to the menu, for phones,
  // where the header hides its own. At desktop that shows the button twice.
  function placeMenuButton() {
    var hide = cfg.menuButton === false ||
      (cfg.menuButton !== true && headerButtonShowing());
    root.classList.toggle('sq-om--hide-menu-button', hide);
  }

  // --sq-om-link-font, --sq-om-link-weight and --sq-om-link-size are optional.
  // CSS alone cannot say "only if this variable is set", so mark the ones that are.
  function markLinkFont() {
    var styles = getComputedStyle(root);
    ['font', 'weight', 'size'].forEach(function (name) {
      var value = styles.getPropertyValue('--sq-om-link-' + name).trim();
      root.classList.toggle('sq-om--link-' + name, value !== '');
    });
  }

  function onOpen() {
    placeMenuButton();
    markLinkFont();
    setExpanded(true);
    emit('open');
    clearTimeout(inTimer);
    if (coverIsDriving()) {
      // sq-cover tells us when the screen is covered. The timer is a safety net.
      inTimer = setTimeout(showLinks, 2500);
    } else {
      inTimer = setTimeout(showLinks, cfg.open === 'push' ? 300 : 120);
    }
  }

  function onClose() {
    clearTimeout(inTimer);
    setExpanded(false);
    root.classList.remove('sq-om-in');
    emit('close');
  }

  function onBodyClass() {
    var now = document.body.classList.contains('header--menu-open');
    if (now === isOpen) { return; }
    isOpen = now;
    if (now) { onOpen(); } else { onClose(); }
  }

  function close() {
    if (!isOpen) { return; }
    var burger = visibleBurger();
    if (burger) {
      burger.click();
      burger.focus();
    }
  }

  function open() {
    if (isOpen) { return; }
    var burger = visibleBurger();
    if (burger) { burger.click(); }
  }

  /* ------------------------------------------------------------
     Keyboard: Escape closes, Tab stays inside the open menu
     ------------------------------------------------------------ */

  function focusable() {
    var burger = visibleBurger();
    var list = burger ? [burger] : [];
    var nodes = menu.querySelectorAll('a[href], button:not([disabled])');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var folder = node.closest('.header-menu-nav-folder');
      var hiddenFolder = folder && (
        (folder.getAttribute('data-folder') === 'root' && folder.classList.contains('header-menu-nav-folder--open')) ||
        (folder.getAttribute('data-folder') !== 'root' && !folder.classList.contains('header-menu-nav-folder--active')));
      if (!hiddenFolder && node.offsetParent !== null) { list.push(node); }
    }
    return list;
  }

  function onKeydown(event) {
    if (!isOpen) { return; }
    if (event.key === 'Escape' && cfg.escape) {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') { return; }
    var list = focusable();
    if (!list.length) { return; }
    var first = list[0];
    var last = list[list.length - 1];
    var active = document.activeElement;
    if (list.indexOf(active) === -1) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------
     Start
     ------------------------------------------------------------ */

  function init() {
    menu = document.querySelector('.header-menu');
    if (!menu) { return; }

    var style = (cfg.open === 'push' || cfg.open === 'fade') ? cfg.open : 'cover';
    cfg.open = style;

    // Push moves the page itself, so sq-cover must not also cover the menu.
    if (style !== 'cover' && window.sqCover && window.sqCover.version) {
      window.sqCover.menu = false;
      root.classList.remove('sq-cover-menu');
    }

    buildAside();
    addBackIcons();
    indexItems();

    root.classList.add('sq-om');
    root.classList.add('sq-om--open-' + style);
    if (cfg.desktop) { root.classList.add('sq-om--desktop'); }
    if (cfg.numbers) { root.classList.add('sq-om--numbers'); }
    if (cfg.burger === 'two-line') { root.classList.add('sq-om-burger'); }
    if (cfg.stagger !== null && !isNaN(parseFloat(cfg.stagger))) {
      root.style.setProperty('--sq-om-stagger', parseFloat(cfg.stagger) + 's');
    }

    markLinkFont();
    // A value set inside a media query can come and go with the width.
    window.addEventListener('resize', markLinkFont);

    setExpanded(false);
    isOpen = document.body.classList.contains('header--menu-open');
    if ('MutationObserver' in window) {
      new MutationObserver(onBodyClass).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }

    document.addEventListener('sqcover:covered', function (event) {
      if (event.detail && event.detail.trigger === 'menu') { showLinks(); }
    });
    document.addEventListener('keydown', onKeydown);
  }

  cfg.version = '1.1.0';
  cfg.openMenu = open;
  cfg.closeMenu = close;
  cfg.refresh = function () { if (menu) { indexItems(); markLinkFont(); } };
  window.sqOverlayMenu = cfg;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
