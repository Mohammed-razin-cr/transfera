(function () {
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    var s = document.createElement('script');
    s.src = 'https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js';
    s.crossOrigin = 'anonymous';
    document.head.appendChild(s);
  }

  function initNavbar() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    var inner = header.querySelector('.header-inner');
    var menuButton = header.querySelector('.menu-button');
    var menu = header.querySelector('.site-menu');
    if (!inner || !menu) return;

    menu.addEventListener('toggle', function (e) {
      if (e.newState !== 'open' || header.classList.contains('is-wide')) return;
      if (CSS.supports('position-area', 'block-end') || !menuButton) return;
      var br = menuButton.getBoundingClientRect();
      var maxH = Math.max(220, window.innerHeight - br.bottom - 16);
      menu.style.insetBlockStart = Math.round(br.bottom + 8) + 'px';
      menu.style.maxBlockSize = maxH + 'px';
    });

    var promo = header.querySelector('.promo-ribbon');
    var promoClose = header.querySelector('.promo-close');
    if (promo && sessionStorage.getItem('transfera_promo_ribbon_dismissed') === '1') {
      promo.classList.add('is-hidden');
    }
    if (promo && promoClose) {
      promoClose.addEventListener('click', function () {
        promo.classList.add('is-hidden');
        try { sessionStorage.setItem('transfera_promo_ribbon_dismissed', '1'); } catch (_) { }
      });
    }

    var dropdowns = Array.prototype.slice.call(menu.querySelectorAll('.nav-dropdown'));
    var collapsedAtWidth = 0;

    function positionFallback(trigger, submenu) {
      var tr = trigger.getBoundingClientRect();
      var sr = submenu.getBoundingClientRect();
      var top = tr.bottom + 8;
      if (top + sr.height > window.innerHeight - 12 && tr.top - 8 - sr.height >= 12) {
        top = tr.top - 8 - sr.height;
      }
      var left = Math.max(12, Math.min(tr.left, window.innerWidth - sr.width - 12));
      submenu.style.top = top + 'px';
      submenu.style.left = left + 'px';
    }

    dropdowns.forEach(function (li) {
      var trigger = li.querySelector('.dropdown-trigger');
      var submenu = li.querySelector('.dropdown-list');
      if (!trigger || !submenu) return;
      var hoverPreview = false;

      trigger.addEventListener('click', function (e) {
        var wide = header.classList.contains('is-wide');
        if (wide) {
          if (hoverPreview) {
            hoverPreview = false;
            e.preventDefault();
          }
          return;
        }
        var open = submenu.hidden;
        submenu.hidden = !open;
        trigger.setAttribute('aria-expanded', String(open));
      });

      submenu.addEventListener('toggle', function (e) {
        var isOpen = e.newState === 'open';
        trigger.setAttribute('aria-expanded', String(isOpen));
        if (!isOpen) hoverPreview = false;
        if (isOpen && !CSS.supports('position-area', 'block-end')) {
          positionFallback(trigger, submenu);
        }
      });

      li.addEventListener('pointerenter', function (e) {
        if (!header.classList.contains('is-wide')) return;
        if (!window.matchMedia('(hover: hover)').matches || e.pointerType === 'touch') return;
        hoverPreview = true;
        if (typeof submenu.showPopover === 'function' && !submenu.matches(':popover-open')) {
          try { submenu.showPopover({ source: trigger }); } catch (_) { }
        }
      });

      li.addEventListener('pointerleave', function () {
        if (!header.classList.contains('is-wide') || !hoverPreview) return;
        hoverPreview = false;
        if (typeof submenu.hidePopover === 'function' && submenu.matches(':popover-open')) {
          try { submenu.hidePopover(); } catch (_) { }
        }
      });

      li.addEventListener('focusout', function (e) {
        if (!header.classList.contains('is-wide')) return;
        if (e.relatedTarget && !li.contains(e.relatedTarget)) {
          hoverPreview = false;
          if (typeof submenu.hidePopover === 'function' && submenu.matches(':popover-open')) {
            try { submenu.hidePopover(); } catch (_) { }
          }
        }
      });
    });

    function syncMenuMode(wide) {
      var wasOpen = !wide && menu.matches(':popover-open');
      if (wide) {
        menu.removeAttribute('popover');
      } else {
        menu.setAttribute('popover', 'auto');
        if (wasOpen && typeof menu.showPopover === 'function') {
          try { menu.showPopover(); } catch (_) { }
        }
      }
      dropdowns.forEach(function (li) {
        var trigger = li.querySelector('.dropdown-trigger');
        var submenu = li.querySelector('.dropdown-list');
        if (!trigger || !submenu) return;
        if (wide) submenu.setAttribute('popover', 'auto');
        else submenu.removeAttribute('popover');
        submenu.hidden = !wide;
        trigger.setAttribute('aria-expanded', 'false');
      });
    }

    function measure() {
      var currentlyWide = header.classList.contains('is-wide');
      if (!currentlyWide && header.clientWidth <= collapsedAtWidth) {
        return;
      }

      header.classList.add('is-measuring');
      header.classList.add('is-wide');
      menu.removeAttribute('popover');
      dropdowns.forEach(function (li) {
        var submenu = li.querySelector('.dropdown-list');
        if (submenu) {
          submenu.setAttribute('popover', 'auto');
          submenu.hidden = false;
        }
      });

      var fits = inner.scrollWidth <= inner.clientWidth;
      if (fits) {
        collapsedAtWidth = 0;
        syncMenuMode(true);
      } else {
        collapsedAtWidth = header.clientWidth;
        header.classList.remove('is-wide');
        syncMenuMode(false);
      }

      requestAnimationFrame(function () {
        header.classList.remove('is-measuring');
      });
    }

    var ro = new ResizeObserver(measure);
    ro.observe(header);
    ro.observe(menu);
    measure();

    var frameId = null;
    function updateScroll() {
      header.classList.toggle('site-header-scrolled', window.scrollY > 16);
      frameId = null;
    }
    window.addEventListener('scroll', function () {
      if (frameId === null) frameId = requestAnimationFrame(updateScroll);
    }, { passive: true });
    updateScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavbar);
  } else {
    initNavbar();
  }
})();
