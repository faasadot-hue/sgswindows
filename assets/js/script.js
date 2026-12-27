/* ==========================================================================
   SGS WINDOWS & DOORS — Site behaviour (vanilla JavaScript, no dependencies)
   ========================================================================== */
(function () {
  "use strict";

  var C = SGS.company;
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SITE_ROOT = (document.body && document.body.getAttribute("data-site-root")) || "./";

  /* ------------------------------ helpers ------------------------------ */

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function sitePath(path) {
    var value = String(path);
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) return value;
    return SITE_ROOT + value.replace(/^\/+/, "");
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }
  function waUrl(text) {
    var msg = text || "Hello SGS Windows & Doors, I would like a free consultation for uPVC / aluminium windows and doors in Bangalore.";
    return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg);
  }
  function smsUrl(text) {
    var num = C.sms || "+919845166777";
    var msg = text || "Hello SGS Windows & Doors, I would like a free consultation for uPVC / aluminium windows and doors in Bangalore.";
    return "sms:" + num + "?body=" + encodeURIComponent(msg);
  }
  function fillTokens(str) {
    return String(str == null ? "" : str)
      .replace(/\[PHONE\]/g, C.phones[0].label + " / " + C.phones[1].label)
      .replace(/\[WHATSAPP\]/g, C.phones[1].label)
      .replace(/\[EMAIL\]/g, C.emails[0]);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function img(src, alt, eager) {
    return '<img src="' + esc(sitePath(src)) + '" alt="' + esc(alt || "") + '"' +
      (eager ? ' loading="eager" fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"') + '>';
  }
  function productFromPath() {
    var segs = location.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
    for (var i = segs.length - 1; i >= 0; i--) {
      var s = segs[i].replace(/\.html$/i, "");
      if (s === "index") continue;
      var match = SGS.productBySlug(s);
      if (match) return match;
    }
    return null;
  }
  function currentPageKey() {
    if ($(".sgs-hero")) return "home";
    if ($("[data-product-detail]") || productFromPath()) return "product";
    var segs = location.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
    for (var i = segs.length - 1; i >= 0; i--) {
      var p = segs[i].toLowerCase().replace(/\.html$/, "");
      if (p === "index" || !p) continue;
      if (p.indexOf("about") === 0) return "about";
      if (p === "products") return "products";
      if (p.indexOf("product") === 0) return "product";
      if (p.indexOf("applications") === 0) return "applications";
      if (p.indexOf("gallery") === 0) return "gallery";
      if (p.indexOf("contact") === 0) return "contact";
      if (p === "home") return "home";
    }
    return "home";
  }
  var PAGE = currentPageKey();
  var HOME_PAGE = !!$(".sgs-hero");

  /* ------------------------------ SVG icons ------------------------------ */

  var ICON = {
    arrow: '<svg class="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    caret: '<svg class="nav-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    phone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    up: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg>',
    wa: '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.49-.9-.8-1.5-1.79-1.67-2.09-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.09 3.2 5.07 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z"/><path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2 22l5.36-1.4a9.83 9.83 0 0 0 4.68 1.19c5.44 0 9.84-4.4 9.84-9.84S17.48 2 12.04 2Zm0 17.94c-1.5 0-2.98-.4-4.27-1.16l-.31-.18-3.18.83.85-3.1-.2-.32a8.2 8.2 0 0 1-1.26-4.37c0-4.55 3.7-8.25 8.25-8.25 4.55 0 8.25 3.7 8.25 8.25 0 4.55-3.7 8.3-8.13 8.3Z"/></svg>',
    waSm: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.49-.9-.8-1.5-1.79-1.67-2.09-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.09 3.2 5.07 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z"/><path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2 22l5.36-1.4a9.83 9.83 0 0 0 4.68 1.19c5.44 0 9.84-4.4 9.84-9.84S17.48 2 12.04 2Zm0 17.94c-1.5 0-2.98-.4-4.27-1.16l-.31-.18-3.18.83.85-3.1-.2-.32a8.2 8.2 0 0 1-1.26-4.37c0-4.55 3.7-8.25 8.25-8.25 4.55 0 8.25 3.7 8.25 8.25 0 4.55-3.7 8.3-8.13 8.3Z"/></svg>',
    pin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>',
    mail: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.6 2.6 15.4 0 18-2.6-2.6-2.6-15.4 0-18Z"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    prev: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  };

  var PILLAR_ICON = {
    tech: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
    quality: '<path d="M12 2.5 4.5 6v6c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 2.5Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    systems: '<rect x="3" y="4" width="8" height="16" rx="1.5"/><rect x="13" y="4" width="8" height="16" rx="1.5"/><path d="M11 12h2"/>',
    finish: '<path d="M4 20h16"/><path d="M6.5 16 12 4l5.5 12"/><path d="M9 12h6"/>',
    durability: '<path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1"/><path d="M20.5 4v5h-5"/>',
    sectors: '<path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-7h6v7"/>',
  };

  function logo() {
    return '<a class="brand" href="' + sitePath("") + '" aria-label="SGS Windows and Doors — home">' +
      '<img class="brand-mark" src="' + sitePath("assets/images/logo.webp") +
      '" alt="SGS Windows &amp; Doors — Sai Glazing Systems" width="1280" height="853"></a>';
  }

  /* ------------------------------ Header ------------------------------ */

  function buildHeader() {
    var host = $("#site-header");
    if (!host) return;

    var desktop = SGS.nav.map(function (item) {
      if (item.dropdown) {
        var upvc = SGS.products.filter(function (p) { return p.material === "uPVC"; });
        var alu = SGS.products.filter(function (p) { return p.material === "Aluminium"; });
        var active = PAGE === "products" || PAGE === "product";
        return (
          '<li class="nav-item nav-item-mega' + (active ? " is-active-wrap" : "") + '">' +
          '<button type="button" class="nav-link' + (active ? " is-active" : "") + '" data-mega-toggle aria-expanded="false" aria-haspopup="true">' +
          item.label + ICON.caret + "</button>" +
          '<ul class="mega"><li class="mega-panel">' +
          '<div class="mega-head"><span class="mega-label">Specialist In</span>' +
          '<a class="mega-all" href="' + sitePath("Products/") + '">View All Products &rarr;</a></div>' +
          '<div class="mega-cols">' +
          megaCol("uPVC Systems", upvc) +
          megaCol("Aluminium Systems", alu) +
          "</div>" +
          '<div class="mega-foot"><a href="' + sitePath("Contact-Us/") + '">Need help choosing a system? <strong>Get a free consultation &rarr;</strong></a></div>' +
          "</li></ul></li>"
        );
      }
      if (item.sub) {
        var subActive = PAGE === item.key;
        var subItems = item.sub.map(function (s) {
          return '<li><a href="' + sitePath(s.href) + '">' +
            (s.icon ? '<i class="bi bi-' + esc(s.icon) + '" aria-hidden="true"></i>' : "") +
            '<span>' + esc(s.label) + "</span></a></li>";
        }).join("");
        return (
          '<li class="nav-item nav-item-drop' + (subActive ? " is-active-wrap" : "") + '">' +
          '<button type="button" class="nav-link' + (subActive ? " is-active" : "") + '" data-drop-toggle aria-expanded="false" aria-haspopup="true">' +
          esc(item.label) + ICON.caret + "</button>" +
          '<ul class="nav-drop"><li class="nav-drop-panel"><ul class="nav-drop-list">' + subItems + "</ul></li></ul></li>"
        );
      }
      var isActive = PAGE === item.key;
      return '<li class="nav-item"><a class="nav-link' + (isActive ? " is-active" : "") + '" href="' + sitePath(item.href) + '"' +
        (isActive ? ' aria-current="page"' : "") + ">" + item.label + "</a></li>";
    }).join("");

    var mobile = SGS.nav.map(function (item) {
      if (item.dropdown) {
        var links = SGS.products.map(function (p) {
          return '<li><a href="' + sitePath(p.slug + "/") + '">' + esc(p.name) + "</a></li>";
        }).join("");
        return (
          '<div class="mobile-group">' +
          '<button type="button" class="mobile-link" data-sub-toggle aria-expanded="false">Products ' + ICON.caret + "</button>" +
          '<div class="mobile-sub"><a class="mobile-sub-all" href="' + sitePath("Products/") + '">View All Products <span>&rarr;</span></a>' +
          '<ul class="mobile-prod-list">' + links + "</ul></div></div>"
        );
      }
      if (item.sub) {
        var mSubActive = PAGE === item.key;
        var mSubLinks = item.sub.map(function (s) {
          return '<li><a href="' + sitePath(s.href) + '">' + esc(s.label) + "</a></li>";
        }).join("");
        return (
          '<div class="mobile-group">' +
          '<button type="button" class="mobile-link' + (mSubActive ? " is-active" : "") + '" data-sub-toggle aria-expanded="false">' +
          esc(item.label) + " " + ICON.caret + "</button>" +
          '<div class="mobile-sub"><a class="mobile-sub-all" href="' + sitePath(item.href) + '">View All ' + esc(item.label) + " <span>&rarr;</span></a>" +
          '<ul class="mobile-prod-list">' + mSubLinks + "</ul></div></div>"
        );
      }
      var isActive = PAGE === item.key;
      return '<a class="mobile-link' + (isActive ? " is-active" : "") + '" href="' + sitePath(item.href) + '"' +
        (isActive ? ' aria-current="page"' : "") + ">" + item.label + "<span>&rarr;</span></a>";
    }).join("");

    host.innerHTML =
      '<a class="skip-link" href="#main">Skip to content</a>' +
      '<div class="container"><div class="sgs-nav-inner">' +
      logo() +
      '<nav class="nav-desktop" aria-label="Primary"><ul class="nav-list">' + desktop + "</ul></nav>" +
      '<div class="nav-cta-wrap">' +
      '<a class="sgs-btn sgs-btn-primary" href="' + sitePath("Contact-Us/") + '"><span>Get a Quote ' + ICON.arrow + "</span></a>" +
      '<button type="button" class="nav-toggle" data-nav-toggle aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu">' +
      '<span class="burger"><span></span><span></span><span></span></span></button>' +
      "</div></div></div>" +
      '<div class="mobile-menu" id="mobile-menu"><nav class="mobile-nav" aria-label="Mobile">' + mobile +
      '<div class="mobile-actions">' +
      '<a class="sgs-btn sgs-btn-primary sgs-btn-lg" href="' + sitePath("Contact-Us/") + '"><span>Get a Free Consultation</span></a>' +
      '<a class="mobile-call" href="' + C.phones[0].href + '">Call ' + C.phones[0].label + "</a>" +
      "</div></nav></div>";

    wireHeader();
  }

  function megaCol(title, items) {
    var lis = items.map(function (p) {
      return '<li><a href="' + sitePath(p.slug + "/") + '">' + esc(p.name) + "</a></li>";
    }).join("");
    return '<div class="mega-col"><h3 class="mega-title">' + title + '</h3><ul class="mega-list">' + lis + "</ul></div>";
  }

  function wireHeader() {
    var toggle = $("[data-nav-toggle]");
    var menu = $("#mobile-menu");
    if (toggle && menu) {
      toggle.addEventListener("click", function () {
        var open = menu.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        document.body.style.overflow = open ? "hidden" : "";
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && menu.classList.contains("is-open")) toggle.click();
      });
      window.addEventListener("resize", function () {
        if (window.innerWidth >= 992 && menu.classList.contains("is-open")) toggle.click();
      });
    }

    // Mobile products accordion
    $$("[data-sub-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sub = btn.nextElementSibling;
        if (!sub) return;
        var open = sub.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });

    // Desktop dropdowns (Products mega menu + Gallery dropdown)
    var dropItems = $$(".nav-item-mega, .nav-item-drop");
    if (dropItems.length) {
      dropItems.forEach(function (item) {
        var btn = $("[data-mega-toggle], [data-drop-toggle]", item);
        if (!btn) return;
        var timer;
        var closeAllOthers = function () {
          dropItems.forEach(function (other) {
            if (other !== item) {
              other.classList.remove("is-open");
              var otherBtn = $("[data-mega-toggle], [data-drop-toggle]", other);
              if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
            }
          });
        };
        var open = function () {
          clearTimeout(timer);
          closeAllOthers();
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        };
        var close = function () {
          item.classList.remove("is-open");
          btn.setAttribute("aria-expanded", "false");
        };
        ["mouseenter", "focusin"].forEach(function (ev) { item.addEventListener(ev, open); });
        ["mouseleave", "focusout"].forEach(function (ev) {
          item.addEventListener(ev, function (e) {
            if (ev === "focusout" && item.contains(e.relatedTarget)) return;
            timer = setTimeout(close, 150);
          });
        });
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          if (item.classList.contains("is-open")) close();
          else open();
        });
        document.addEventListener("click", function (e) {
          if (!item.contains(e.target)) close();
        });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
      });
    }
  }

  /* ------------------------------ Footer ------------------------------ */

  function buildFooter() {
    var host = $("#site-footer");
    if (!host) return;

    var navLinks = SGS.nav.map(function (n) {
      return '<li><a href="' + sitePath(n.href) + '">' + esc(n.label) + "</a></li>";
    }).join("");

    var prodLinks = SGS.products.map(function (p) {
      var shortName = p.name.replace(/\s+in\s+Bangalore.*$/i, "");
      return '<li><a href="' + sitePath(p.slug + "/") + '">' + esc(shortName) + "</a></li>";
    }).join("");

    var socials = [
      { name: "Facebook", href: "https://www.facebook.com/Saiglazesystems/", path: "M13.5 21v-7h2.4l.4-2.8h-2.8V9.4c0-.8.2-1.4 1.4-1.4h1.5V5.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2H8.1V14h2.4v7h3Z" },
      { name: "Instagram", href: "https://www.instagram.com/", path: "M12 7.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8Zm0 7.2a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Zm5.6-7.4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7.8 3.6h8.4c2.3 0 4.2 1.9 4.2 4.2v8.4c0 2.3-1.9 4.2-4.2 4.2H7.8c-2.3 0-4.2-1.9-4.2-4.2V7.8c0-2.3 1.9-4.2 4.2-4.2Zm0 1.6c-1.4 0-2.6 1.1-2.6 2.6v8.4c0 1.4 1.1 2.6 2.6 2.6h8.4c1.4 0 2.6-1.1 2.6-2.6V7.8c0-1.4-1.1-2.6-2.6-2.6H7.8Z" },
      { name: "WhatsApp", href: waUrl(), path: "M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.49-.9-.8-1.5-1.79-1.67-2.09-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.09 3.2 5.07 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35ZM12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2 22l5.36-1.4a9.83 9.83 0 0 0 4.68 1.19c5.44 0 9.84-4.4 9.84-9.84S17.48 2 12.04 2Zm0 17.94c-1.5 0-2.98-.4-4.27-1.16l-.31-.18-3.18.83.85-3.1-.2-.32a8.2 8.2 0 0 1-1.26-4.37c0-4.55 3.7-8.25 8.25-8.25 4.55 0 8.25 3.7 8.25 8.25 0 4.55-3.7 8.3-8.13 8.3Z" },
    ].map(function (s) {
      return '<a href="' + s.href + '" target="_blank" rel="noopener noreferrer" aria-label="SGS Windows and Doors on ' + s.name + '">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + s.path + '"/></svg></a>';
    }).join("");

    var footerIntro = HOME_PAGE
      ? "SGS Windows & Doors offers uPVC and aluminium windows, doors, partitions, louvers, grills and mosquito nets for homes and commercial spaces in Bangalore."
      : C.legalName + " are pioneers in the manufacturing of Aluminium and uPVC Windows and Doors Systems, adopting German Technology with raw materials meeting international quality standards.";

    host.innerHTML =
      '<div class="footer-top"></div><div class="container footer-body"><div class="row g-4 g-lg-5">' +
      '<div class="col-12 col-md-6 col-lg-3 footer-brand"><div class="footer-logo-wrap">' + logo() + "</div>" +
      "<p>" + footerIntro + "</p>" +
      '<div class="social-row">' + socials + "</div></div>" +
      '<div class="col-6 col-md-3 col-lg-2"><h3 class="footer-title">Quick Links</h3><span class="footer-rule"></span><ul class="footer-list">' + navLinks + "</ul></div>" +
      '<div class="col-12 col-md-9 col-lg-4"><h3 class="footer-title">Our Systems</h3><span class="footer-rule"></span><ul class="footer-list footer-product-list">' + prodLinks + "</ul></div>" +
      '<div class="col-12 col-md-6 col-lg-3"><h3 class="footer-title">Get in Touch</h3><span class="footer-rule"></span>' +
      '<address class="footer-address"><span>' + C.address.line1 + "<br>" + C.address.line2 + "<br>" + C.address.city + " – " + C.address.pin + "</span>" +
      "<span>" + C.phones.map(function (p) { return '<a href="' + p.href + '">' + p.label + "</a>"; }).join("") + "</span>" +
      "<span>" + C.emails.map(function (e) { return '<a href="mailto:' + e + '">' + e + "</a>"; }).join("") + "</span>" +
      '<a href="' + C.websiteUrl + '" target="_blank" rel="noopener noreferrer">' + C.website + "</a>" +
      '<a class="footer-wa-link" href="' + waUrl() + '" target="_blank" rel="noopener noreferrer">' + ICON.waSm + "<span>WhatsApp Enquiry</span></a>" +
      '<a class="footer-wa-link" href="' + smsUrl() + '"><i class="bi bi-chat-dots-fill" aria-hidden="true"></i><span>Send SMS (' + esc(C.phones[1].label) + ")</span></a>" +
      "</address></div>" +
      "</div></div>" +
      '<div class="container footer-bottom"><p>© <span data-year></span> ' + C.legalName + " (" + C.brand + "). All rights reserved.</p>" +
      "<p>uPVC &amp; Aluminium Windows and Doors · Bengaluru, Karnataka</p></div>";

    var y = $("[data-year]", host);
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ------------------------------ Floating actions ------------------------------ */

  function buildFloating() {
    var host = $("#site-fab");
    if (!host) return;
    var activeProd = PAGE === "product" ? (SGS.productBySlug(new URLSearchParams(location.search).get("p")) || productFromPath()) : null;
    var fabMsg = activeProd
      ? "Hello SGS Windows & Doors, I would like a quote and site visit for " + activeProd.name + "."
      : "Hello SGS Windows & Doors, I would like a free consultation for uPVC / aluminium windows and doors in Bangalore.";
    host.className = "fab-stack";
    host.innerHTML =
      '<button type="button" class="fab-top" data-top aria-label="Back to top">' + ICON.up + "</button>" +
      '<a class="fab-wa is-visible" href="' + waUrl(fabMsg) + '" target="_blank" rel="noopener noreferrer" aria-label="Chat with SGS Windows and Doors on WhatsApp">' + ICON.wa + "</a>";

    var top = $("[data-top]", host);
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" }); });
    window.addEventListener("scroll", function () {
      top.classList.toggle("is-visible", window.scrollY > 500);
    }, { passive: true });
  }

  /* ------------------------------ Reveal on scroll ------------------------------ */

  function initReveal() {
    var items = $$(".reveal");
    if (!items.length) return;
    if (REDUCED || typeof IntersectionObserver === "undefined") {
      items.forEach(function (n) { n.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ------------------------------ Section renderers ------------------------------ */

  function renderProductsGrid(opts) {
    var grid = $("[data-product-grid]");
    if (!grid) return;
    var compact = !!(opts && opts.compact);

    var chips = SGS.categories.map(function (c) {
      return '<button type="button" class="chip' + (c.id === "all" ? " is-active" : "") + '" role="tab" data-cat="' + c.id + '" aria-selected="' + (c.id === "all") + '">' + esc(c.label) + "</button>";
    }).join("");

    var host = $("[data-filter-host]");
    if (host) {
      host.innerHTML =
        '<div class="filter-bar"><div class="chip-row" role="tablist" aria-label="Product categories">' + chips + "</div>" +
        '<div class="search-wrap">' + ICON.search +
        '<label class="sr-only" for="product-search">Search products by name</label>' +
        '<input class="search-input" id="product-search" type="search" placeholder="Search products…" autocomplete="off"></div></div>' +
        '<div class="result-meta"><p><strong data-count></strong> <span data-hint></span></p>' +
        '<button type="button" class="reset-btn" data-reset>Reset filters</button></div>';
    }

    var state = { cat: "all", q: "" };
    var search = $("#product-search");

    function apply() {
      var q = state.q.trim().toLowerCase();
      var list = SGS.products.filter(function (p) {
        var okCat = state.cat === "all" || p.category === state.cat;
        var okQ = !q || (p.name + " " + p.summary + " " + p.material + " " + p.categoryLabel).toLowerCase().indexOf(q) !== -1;
        return okCat && okQ;
      });
      var count = $("[data-count]");
      var hint = $("[data-hint]");
      if (count) count.textContent = list.length + (list.length === 1 ? " product" : " products");
      if (hint) {
        var cat = SGS.categories.filter(function (c) { return c.id === state.cat; })[0];
        hint.textContent = cat && state.cat !== "all" ? "· " + cat.hint : "· " + (compact ? "Selected SGS range" : "The complete SGS range");
      }
      if (!list.length) {
        grid.innerHTML =
          '<div class="empty-state" style="grid-column:1/-1"><h3>No products match your search</h3>' +
          "<p>Try a different keyword — for example “sliding”, “casement”, “louver”, “partition” or “mosquito net”.</p>" +
          '<div style="margin-top:1.75rem"><button type="button" class="sgs-btn sgs-btn-primary" data-reset><span>Show all products</span></button></div></div>';
      } else {
        grid.innerHTML = list.map(function (p, i) { return productCard(p, i); }).join("");
        initReveal();
      }
      var reset = $("[data-reset]");
      if (reset) reset.classList.toggle("no-results-hidden", state.cat === "all" && !state.q);
    }

    $$("[data-cat]", host || document).forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.cat = chip.getAttribute("data-cat");
        $$("[data-cat]").forEach(function (c) {
          var on = c === chip;
          c.classList.toggle("is-active", on);
          c.setAttribute("aria-selected", on ? "true" : "false");
        });
        apply();
      });
    });
    if (search) {
      search.addEventListener("input", function () { state.q = search.value; apply(); });
    }
    document.addEventListener("click", function (e) {
      if (!e.target.closest("[data-reset]")) return;
      state.cat = "all"; state.q = ""; if (search) search.value = "";
      $$("[data-cat]").forEach(function (c, i) {
        var on = i === 0;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-selected", on ? "true" : "false");
      });
      apply();
    });

    apply();
  }

  function productCard(p, i) {
    var waHref = waUrl("Hello SGS Windows & Doors, I am interested in " + p.name + ". Please share details and a quotation.");
    return (
      '<article class="product-card reveal" style="--d:' + ((i % 3) * 110) + 'ms">' +
      '<div class="product-card-media">' + img(p.image, p.name + " manufactured by SGS Windows and Doors") +
      '<span class="mat-tag">' + esc(p.material) + "</span></div>" +
      '<div class="product-card-body"><div><span class="product-card-category">' + esc(p.categoryLabel) + "</span>" +
      '<h3 class="product-card-title">' + esc(p.name) + "</h3>" +
      '<p class="product-card-summary">' + esc(p.summary) + "</p></div>" +
      '<div class="product-card-actions"><a class="view-btn" href="' + sitePath(p.slug + "/") + '">View Details ' + ICON.arrow + "</a>" +
      '<div class="product-card-tools">' +
      '<a class="product-wa-btn" href="' + waHref + '" target="_blank" rel="noopener noreferrer" aria-label="Enquire on WhatsApp about ' + esc(p.name) + '" title="WhatsApp Enquiry">' + ICON.waSm + "</a>" +
      '<button type="button" class="product-quickview-btn" data-quickview="' + p.slug + '" aria-label="Quick view ' + esc(p.name) + '" title="Quick View">' +
      '<i class="bi bi-arrows-angle-expand" aria-hidden="true"></i></button></div></div></div></article>'
    );
  }

  function renderApplications() {
    var host = $("[data-applications]");
    if (!host) return;
    host.innerHTML = SGS.applications.map(function (a, i) {
      var rev = i % 2 === 1;
      var pills = a.products.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");
      var waHref = waUrl("Hello SGS Windows & Doors, I would like to discuss windows & doors for a " + a.title + " project in Bangalore.");
      return (
        '<div class="app-row">' +
        '<div class="reveal ' + (rev ? "reveal-right" : "reveal-left") + '">' +
        '<div class="img-frame position-relative ' + a.ratio + '">' + img(a.image, a.title + " glazed with SGS windows and doors") +
        '<span class="app-num">' + String(i + 1).padStart(2, "0") + "</span></div></div>" +
        '<div class="' + (rev ? "order-lg-first" : "") + '">' +
        '<span class="eyebrow eyebrow-dark">' + a.products.length + " systems specified</span>" +
        "<h3 style=\"margin-top:1.25rem\">" + esc(a.title) + "</h3>" +
        '<p class="lead-text" style="margin-top:1.25rem;max-width:32rem">' + esc(a.text) + "</p>" +
        '<ul class="pill-list" style="margin-top:1.5rem">' + pills + "</ul>" +
        '<div class="d-flex flex-wrap align-items-center gap-3" style="margin-top:1.75rem">' +
        '<a class="sgs-btn sgs-btn-ghost" href="' + sitePath("Contact-Us/") + '"><span>Discuss your ' + esc(a.title.toLowerCase()) + ' project ' + ICON.arrow + "</span></a>" +
        '<a class="sgs-btn sgs-btn-wa-outline" href="' + waHref + '" target="_blank" rel="noopener noreferrer"><span>' + ICON.waSm + " WhatsApp</span></a>" +
        "</div>" +
        "</div></div>"
      );
    }).join("");
    initReveal();
  }

  function renderGallery() {
    var host = $("[data-gallery-grid]");
    if (!host) return;
    var chipHost = $("[data-gallery-cats]");
    var mediaFilter = $("[data-gallery-media-filter]");
    var state = { cat: "All", type: "all", index: 0 };
    if (!HOME_PAGE) {
      var urlType = new URLSearchParams(location.search).get("type");
      if (urlType === "image" || urlType === "video") {
        state.type = urlType;
        if (mediaFilter) mediaFilter.value = urlType;
      }
    }

    function itemsByType() {
      return SGS.gallery.filter(function (g) {
        return state.type === "all" || (state.type === "video" ? g.type === "video" : g.type !== "video");
      });
    }

    function paintCategories() {
      if (!chipHost) return;
      var cats = ["All"].concat(itemsByType().map(function (g) { return g.category; })
        .filter(function (v, i, a) { return a.indexOf(v) === i; }));
      if (HOME_PAGE) {
        cats = ["All", "Residential", "Apartments", "Commercial", "SGS Works", "Videos"].filter(function (c) {
          return cats.indexOf(c) !== -1;
        });
      }
      chipHost.innerHTML = cats.map(function (c, i) {
        return '<button type="button" class="chip' + (i === 0 ? " is-active" : "") + '" role="tab" aria-selected="' + (i === 0) + '" data-gcat="' + esc(c) + '">' + esc(c) + "</button>";
      }).join("");
    }

    function list() {
      var filtered = itemsByType().filter(function (g) { return state.cat === "All" || g.category === state.cat; });
      if (HOME_PAGE) {
        if (state.cat === "All") {
          var featured = filtered.filter(function (g) { return g.featured; });
          if (featured.length) return featured.slice(0, 6);
        }
        return filtered.slice(0, 6);
      }
      return filtered;
    }

    function paint() {
      var items = list();
      host.innerHTML = items.map(function (g, i) {
        var isVideo = g.type === "video";
        var media = isVideo
          ? '<video class="gallery-card-video" poster="' + esc(sitePath(g.poster)) + '" muted playsinline preload="none" aria-hidden="true"><source src="' + esc(sitePath(g.src)) + '" type="video/mp4"></video>' +
          '<span class="gallery-type-badge is-video"><i class="bi bi-camera-video-fill" aria-hidden="true"></i> Video</span>' +
          '<span class="masonry-play" aria-hidden="true"><svg viewBox="0 0 48 48" focusable="false"><circle cx="24" cy="24" r="21"></circle><path d="m20 15 14 9-14 9z"></path></svg></span>'
          : img(g.src, g.alt) + '<span class="gallery-type-badge"><i class="bi bi-image" aria-hidden="true"></i> Photo</span>';
        return (
          '<article class="gallery-card reveal" style="--d:' + ((i % 3) * 80) + 'ms">' +
          '<button type="button" class="gallery-card-btn" data-lb="' + i + '" aria-label="Open ' + (isVideo ? "video" : "image") + ': ' + esc(g.title) + '">' +
          '<div class="gallery-card-media' + (isVideo ? " masonry-video-frame" : "") + '">' + media + "</div>" +
          '<div class="gallery-card-body">' +
          '<span class="gallery-card-cat">' + esc(g.category) + "</span>" +
          '<h3 class="gallery-card-title">' + esc(g.title) + "</h3>" +
          '<span class="gallery-card-cta">' + (isVideo ? "Watch Video" : "View Photo") + " " + ICON.arrow + "</span>" +
          "</div></button></article>"
        );
      }).join("");
      initReveal();
    }

    function stopVideo(container) {
      var player = $("video", container);
      if (!player) return;
      player.pause();
      player.removeAttribute("src");
      $$("source", player).forEach(function (source) { source.removeAttribute("src"); });
      player.load();
    }

    function lightbox(i) {
      var items = list();
      if (!items.length) return;
      state.index = (i + items.length) % items.length;
      var g = items[state.index];
      var isVideo = g.type === "video";
      var existing = $(".lightbox");
      if (existing) {
        stopVideo(existing);
        existing.remove();
      }
      var box = el("div", "lightbox");
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.setAttribute("aria-label", g.title + " — " + (isVideo ? "video" : "image") + " " + (state.index + 1) + " of " + items.length);
      var media = isVideo
        ? '<video class="lb-video" controls autoplay playsinline preload="metadata" aria-label="' + esc(g.title) + '">' +
        '<source src="' + esc(sitePath(g.src)) + '" type="video/mp4">Your browser does not support MP4 video.</video>'
        : img(g.src, g.alt, true);
      box.innerHTML =
        '<button type="button" class="lb-btn lb-close" data-lb-close aria-label="Close gallery">' + ICON.close + "</button>" +
        '<button type="button" class="lb-btn lb-prev" data-lb-prev aria-label="Previous gallery item">' + ICON.prev + "</button>" +
        '<button type="button" class="lb-btn lb-next" data-lb-next aria-label="Next gallery item">' + ICON.next + "</button>" +
        '<figure class="lb-figure">' + media +
        '<figcaption class="lb-cap"><span><small>' + esc(g.category) + "</small><strong>" + esc(g.title) + "</strong></span>" +
        '<span class="lb-count">' + (state.index + 1) + " / " + items.length + "</span></figcaption></figure>";
      document.body.style.overflow = "hidden";
      document.body.appendChild(box);
      box.addEventListener("click", function (e) {
        if (e.target === box || e.target.closest("[data-lb-close]")) { close(); return; }
        if (e.target.closest("[data-lb-prev]")) lightbox(state.index - 1);
        if (e.target.closest("[data-lb-next]")) lightbox(state.index + 1);
      });
      function close() {
        stopVideo(box);
        box.remove();
        document.body.style.overflow = "";
      }
      box._close = close;
    }

    host.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-lb]");
      if (btn) lightbox(parseInt(btn.getAttribute("data-lb"), 10));
    });
    if (chipHost) {
      chipHost.addEventListener("click", function (e) {
        var chip = e.target.closest("[data-gcat]");
        if (!chip) return;
        state.cat = chip.getAttribute("data-gcat");
        $$("[data-gcat]", chipHost).forEach(function (c) {
          var on = c === chip;
          c.classList.toggle("is-active", on);
          c.setAttribute("aria-selected", on ? "true" : "false");
        });
        paint();
      });
    }
    if (mediaFilter) {
      mediaFilter.addEventListener("change", function () {
        state.type = mediaFilter.value;
        state.cat = "All";
        state.index = 0;
        paintCategories();
        paint();
      });
    }
    document.addEventListener("keydown", function (e) {
      var box = $(".lightbox");
      if (!box) return;
      if (e.key === "Escape") box._close();
      if (e.key === "ArrowRight") lightbox(state.index + 1);
      if (e.key === "ArrowLeft") lightbox(state.index - 1);
    });

    paintCategories();
    paint();
  }

  function renderPillars() {
    var host = $("[data-pillars]");
    if (!host) return;
    var pillars = HOME_PAGE ? HOME_PILLARS : SGS.pillars;
    host.innerHTML = pillars.map(function (p, i) {
      return '<li class="reveal" style="--d:' + (i * 90) + 'ms"><div class="pillar">' +
        '<span class="pillar-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PILLAR_ICON[p.icon] + "</svg></span>" +
        "<h3>" + esc(p.title) + "</h3><p>" + esc(p.text) + '</p><span class="pillar-line"></span></div></li>';
    }).join("");
    initReveal();
  }

  function renderProcess() {
    var host = $("[data-process]");
    if (!host) return;
    host.innerHTML = SGS.process.map(function (s, i) {
      return '<li class="reveal" style="--d:' + (i * 110) + 'ms"><div class="process-step">' +
        '<span class="process-num">' + s.step + "</span><h4>" + esc(s.title) + "</h4><p>" + esc(s.text) + "</p></div></li>";
    }).join("");
    initReveal();
  }

  function renderFinishes(dark) {
    var host = $("[data-finishes]");
    if (!host) return;
    host.innerHTML = SGS.finishes.map(function (f, i) {
      var panel = f.image
        ? '<img src="' + esc(sitePath(f.image)) + '" alt="' + esc(f.name + " uPVC and aluminium frame finish") + '" loading="lazy" decoding="async">'
        : "";
      return '<div class="swatch reveal reveal-zoom" style="--d:' + (i * 80) + 'ms">' +
        '<div class="swatch-panel" style="background:' + f.swatch + '">' + panel + "</div>" +
        "<h4>" + esc(f.name) + "</h4><p>" + esc(f.note) + "</p></div>";
    }).join("");
    initReveal();
  }

  /* ------------------------------ Product detail ------------------------------ */

  function renderProductDetail() {
    var host = $("[data-product-detail]");
    if (!host) return;
    var params = new URLSearchParams(location.search);
    var slug = params.get("p");
    var p = (slug ? SGS.productBySlug(slug) : null) || productFromPath();

    if (!p) {
      document.title = "Product Not Found | SGS Windows & Doors — " + C.legalName;
      host.innerHTML =
        '<div class="container section-pad text-center">' +
        '<span class="eyebrow eyebrow-dark">Product not found</span>' +
        '<h1 style="margin-top:1.5rem">We couldn\u2019t find that product</h1>' +
        '<p class="lead-text" style="max-width:32rem;margin:1.5rem auto 0">The product you are looking for may have been renamed. Browse the full SGS range instead.</p>' +
        '<div style="margin-top:2.5rem"><a class="sgs-btn sgs-btn-primary sgs-btn-lg" href="' + sitePath("Products/") + '"><span>Back to Products ' + ICON.arrow + "</span></a></div></div>";
      return;
    }

    document.title = p.seoTitle || (p.name + " | SGS Windows & Doors — " + C.legalName);
    setMeta('meta[name="description"]', p.metaDescription || (p.name + " by SGS Windows & Doors — " + p.summary));
    setMeta('meta[property="og:title"]', p.seoTitle || document.title);
    setMeta('meta[property="og:description"]', p.metaDescription || p.summary);
    setMeta('meta[name="twitter:title"]', p.seoTitle || document.title);
    setMeta('meta[name="twitter:description"]', p.metaDescription || p.summary);
    setCanonical(p.slug + "/");

    var shots = [[p.hero, p.name]].concat(p.gallery);
    var feats = p.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
    var apps = p.applications.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("");
    var overviewHtml = esc(p.overview).replace(/\n\n/g, "<br><br>");
    var benefitHtml = p.content
      ? '<div class="product-benefit-grid">' + p.content.benefitDetails.map(function (b) {
        return '<article class="product-benefit-card"><h3>' + esc(b[0]) + "</h3><p>" + esc(b[1]) + "</p></article>";
      }).join("") + "</div>" +
      (p.content.benefitNote ? '<p class="product-benefit-note">' + esc(p.content.benefitNote) + "</p>" : "")
      : '<ul class="feat-list">' + feats + "</ul>";
    var thumbs = shots.map(function (s, i) {
      return '<button type="button" class="detail-thumb' + (i === 0 ? " is-active" : "") + '" data-thumb="' + i + '" aria-label="View image ' + (i + 1) + ' of ' + p.name + '">' +
        '<img src="' + esc(sitePath(s[0])) + '" alt="" loading="lazy"></button>';
    }).join("");

    var swatches = "";
    if (p.finishes) {
      swatches = SGS.finishes.map(function (f) {
        return '<span class="finish-chip" title="' + esc(f.name) + ' — ' + esc(f.note) + '">' +
          '<span class="finish-dot" style="background:' + f.swatch + '"></span>' +
          '<span class="finish-name">' + esc(f.name) + '</span></span>';
      }).join("");
    }

    var related = SGS.relatedProducts(p, 3).map(function (r, i) { return productCard(r, i); }).join("");
    var extraContent = "";

    if (p.content) {
      var c = p.content;
      var typeItems = c.types.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
      var stepItems = c.installation.map(function (step) { return "<li>" + esc(step) + "</li>"; }).join("");
      var faqId = "faq-" + p.slug.replace(/[^a-z0-Z0-9_-]/g, "");
      var faqItems = c.faqs.map(function (faq, i) {
        var answerId = faqId + "-answer-" + i;
        return '<details class="faq-item"' + (i === 0 ? " open" : "") + '>' +
          '<summary class="faq-question"><span>' + esc(faq[0]) + '</span><span class="faq-icon" aria-hidden="true"></span></summary>' +
          '<div class="faq-answer" id="' + answerId + '"><p>' + esc(fillTokens(faq[1])) + "</p></div></details>";
      }).join("");
      var understandingTitle = c.understandingTitle || ("Understanding " + p.name.replace(" in Bangalore", ""));
      var typesTitle = c.typesTitle || "Types, designs and customisation options";
      var whyTitle = c.whyTitle || ("Why choose SGS Windows &amp; Doors in Bangalore?");
      var installationTitle = c.installationTitle || "Installation process";
      var serviceTitle = c.serviceTitle || "Service areas";
      var faqTitle = c.faqTitle || "Frequently asked questions";
      var checksHtml = c.checks
        ? '<div class="row g-5" style="padding-top:3rem"><div class="col-12"><h2>' + esc(c.checksTitle || "Before you begin") + '</h2><ul class="feat-list" style="margin-top:1.25rem">' +
        c.checks.map(function (item) { return "<li>" + esc(item) + "</li>"; }).join("") +
        "</ul><p style=\"margin-top:1rem\">" + esc(c.checksNote || "") + "</p></div></div>"
        : "";
      var comparisonHtml = c.comparison
        ? '<div class="row g-5" style="padding-top:3rem"><div class="col-12"><h2>' + esc(c.comparison.title) + '</h2>' +
        '<p class="lead-text" style="margin-top:1.25rem">' + esc(c.comparison.intro).replace(/\n\n/g, "<br><br>") + "</p>" +
        '<div class="table-responsive" style="margin-top:1.25rem"><table class="table"><thead><tr>' +
        c.comparison.headers.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") +
        "</tr></thead><tbody>" +
        c.comparison.rows.map(function (row) {
          return "<tr>" + row.map(function (cell) { return "<td>" + esc(cell) + "</td>"; }).join("") + "</tr>";
        }).join("") +
        "</tbody></table></div><p style=\"margin-top:1rem\">" + esc(c.comparison.note) + "</p></div></div>"
        : "";

      extraContent =
        '<div class="row g-5" style="padding-top:4rem">' +
        '<div class="col-12"><h2>' + understandingTitle + '</h2><p class="lead-text" style="margin-top:1.25rem">' +
        esc(c.understanding).replace(/\n\n/g, "<br><br>") +
        "</p></div></div>" +
        (c.productUnderstanding
          ? '<div class="row g-5" style="padding-top:3rem"><div class="col-12"><h2>' + esc(c.productUnderstandingTitle || "Understanding the product") + '</h2><p class="lead-text" style="margin-top:1.25rem">' +
          esc(c.productUnderstanding).replace(/\n\n/g, "<br><br>") +
          "</p></div></div>"
          : "") +
        comparisonHtml +
        '<div class="row g-4" style="padding-top:3rem"><div class="col-12"><h2>' + typesTitle + '</h2><ul class="feat-list" style="margin-top:1.25rem">' +
        typeItems + '</ul><p class="sep-note" style="margin-top:1.25rem;border-color:var(--navy-100)">' + esc(c.typesNote) +
        "</p></div></div>" +
        checksHtml +
        '<div class="row g-5" style="padding-top:3rem"><div class="col-12"><h2>' + whyTitle + '</h2><p class="lead-text" style="margin-top:1.25rem">' +
        esc(c.whyChoose).replace(/\n\n/g, "<br><br>") +
        "</p></div></div>" +
        '<div class="row g-5" style="padding-top:3rem"><div class="col-12"><h2>' + installationTitle + '</h2><p style="margin-top:1rem">' +
        esc(c.installationNote) + '</p><ol class="feat-list" style="margin-top:1.25rem">' + stepItems +
        "</ol></div></div>" +
        '<div class="row g-5" style="padding-top:3rem"><div class="col-12"><h2>' + serviceTitle + '</h2><p style="margin-top:1rem">' +
        esc(c.serviceArea) + "</p></div></div>" +
        '<div class="row g-5" style="padding-top:3rem"><div class="col-12"><h2>' + faqTitle + '</h2><div class="faq-list" style="margin-top:1.25rem">' +
        faqItems +
        "</div></div></div>";
    }

    host.innerHTML =
      '<div class="container"><nav aria-label="Breadcrumb" style="padding-top:8rem"><ol class="crumbs">' +
      '<li><a href="' + sitePath("") + '">Home</a></li><li><a href="' + sitePath("Products/") + '">Products</a></li>' +
      '<li><span class="current">' + esc(p.name) + "</span></li></ol></nav>" +

      '<div class="row g-5 align-items-start" style="padding-top:2rem">' +
      '<div class="col-12 col-lg-6 reveal reveal-left">' +
      '<div class="img-frame position-relative ratio-43" data-detail-frame>' +
      '<img src="' + esc(sitePath(shots[0][0])) + '" alt="' + esc(p.name) + " — " + esc(shots[0][1]) + '" loading="eager" fetchpriority="high">' +
      '<span class="detail-tag">' + esc(p.material) + " System</span>" +
      '<div class="detail-caption"><p data-caption>' + esc(shots[0][1]) + '</p><span data-count>1 / ' + shots.length + "</span></div></div>" +
      '<div class="detail-thumbs">' + thumbs + "</div></div>" +

      '<div class="col-12 col-lg-6 reveal" style="--d:120ms">' +
      '<span class="eyebrow eyebrow-dark">' + esc(p.categoryLabel) + "</span>" +
      '<h1 style="margin-top:1.25rem">' + esc(p.name) + "</h1>" +
      '<p class="lead-text" style="margin-top:1.5rem">' + overviewHtml + "</p>" +
      '<h2 style="font-family:var(--font-sans);font-size:.78rem;letter-spacing:.2em;text-transform:uppercase;margin-top:2.5rem">' + esc(p.applicationsTitle || "Applications") + '</h2>' +
      '<ul class="tag-list">' + apps + "</ul>" +
      (p.finishes
        ? '<h2 style="font-family:var(--font-sans);font-size:.78rem;letter-spacing:.2em;text-transform:uppercase;margin-top:2.5rem">SGS Colour Range</h2><div class="finish-strip" style="margin-top:1rem">' + swatches + "</div>"
        : "") +
      '<div class="d-flex flex-wrap gap-3" style="margin-top:2.25rem">' +
      '<a class="sgs-btn sgs-btn-primary sgs-btn-lg" href="' + sitePath("Contact-Us/") + '"><span>Enquire About This Product ' + ICON.arrow + "</span></a>" +
      '<a class="sgs-btn sgs-btn-wa sgs-btn-lg" href="' + waUrl("Hello SGS Windows & Doors, I would like a quotation and site visit for " + p.name + ".") + '" target="_blank" rel="noopener noreferrer"><span>' + ICON.waSm + " WhatsApp Quote</span></a>" +
      '<a class="sgs-btn sgs-btn-outline sgs-btn-lg" href="' + C.phones[1].href + '"><span>Call ' + C.phones[1].label + "</span></a>" +
      "</div></div></div>" +

      '<div class="product-benefits-section"><h2>Key features and benefits</h2>' + benefitHtml + "</div>" +
      extraContent +

      (p.content
        ? '<div class="cta-band" style="margin-top:3rem"><h2>' + esc(p.content.quotationTitle || ("Enquire about " + p.name.toLowerCase())) + '</h2><p style="margin-top:1rem">' + esc(fillTokens(p.content.quotation)) + '</p><p style="margin-top:1rem">Call: ' + esc(C.phones[0].label) + '<br>WhatsApp / SMS: ' + esc(C.phones[1].label) + '<br>Email: ' + esc(C.emails[0]) + '</p><div class="d-flex flex-wrap gap-3" style="margin-top:1.5rem"><a class="sgs-btn sgs-btn-light sgs-btn-lg" href="' + sitePath("Contact-Us/") + '"><span>Request a Site Measurement</span></a><a class="sgs-btn sgs-btn-wa sgs-btn-lg" href="' + waUrl("Hello SGS Windows & Doors, I would like a site measurement and quote for " + p.name + ".") + '" target="_blank" rel="noopener noreferrer"><span>' + ICON.waSm + ' WhatsApp Us</span></a><a class="sgs-btn sgs-btn-light sgs-btn-lg" href="' + smsUrl("Hello SGS Windows & Doors, I would like a site measurement and quote for " + p.name + ".") + '"><span>Send SMS</span></a></div></div>'
        : "") +

      '<div class="sep-note" style="border-color:var(--navy-100)">' + esc(SGS.finishNote) + "</div>" +

      '<div class="row g-5" style="padding-top:3rem">' +
      '<div class="col-12 col-lg-6"><span class="eyebrow eyebrow-dark">Related Products</span>' +
      '<h2 style="margin-top:1.25rem">Complete the specification</h2>' +
      '<div style="margin-top:2rem"><a class="sgs-btn sgs-btn-outline" href="' + sitePath("Products/") + '"><span>View Full Range</span></a></div></div></div>' +
      '<div class="prod-grid" data-product-grid style="margin-top:2.5rem">' + related + "</div>" +
      "</div>";

    $$("[data-thumb]", host).forEach(function (t) {
      t.addEventListener("click", function () {
        var i = parseInt(t.getAttribute("data-thumb"), 10);
        $$("[data-thumb]", host).forEach(function (x) { x.classList.toggle("is-active", x === t); });
        var frame = $("[data-detail-frame] img", host);
        var cap = $("[data-caption]", host);
        var cnt = $("[data-count]", host);
        frame.src = sitePath(shots[i][0]);
        frame.alt = p.name + " — " + shots[i][1];
        if (cap) cap.textContent = shots[i][1];
        if (cnt) cnt.textContent = (i + 1) + " / " + shots.length;
      });
    });

    initReveal();
  }

  function setMeta(sel, value) {
    var n = document.head.querySelector(sel);
    if (n) n.setAttribute("content", value);
  }
  function setCanonical(path) {
    var l = document.head.querySelector('link[rel="canonical"]');
    if (l) l.href = path.indexOf("/") === 0
      ? "https://sgswindow.com" + path
      : "https://sgswindow.com/" + path;
    setMeta('meta[property="og:url"]', l ? l.href : "");
  }

  /* ------------------------------ Enquiry form ------------------------------ */

  function initEnquiry() {
    var form = $("[data-enquiry]");
    if (!form) return;

    var productOpts = SGS.products.map(function (p) { return '<option value="' + esc(p.name) + '">' + esc(p.name) + "</option>"; }).join("");
    var sectorOpts = SGS.sectors.map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + "</option>"; }).join("");
    $$("[data-product-options]", form).forEach(function (s) {
      s.insertAdjacentHTML("beforeend", productOpts +
        '<option value="Complete Package">Complete Package (Windows + Doors)</option><option value="General Enquiry">General Enquiry</option>');
    });
    $$("[data-sector-options]", form).forEach(function (s) {
      s.insertAdjacentHTML("beforeend", sectorOpts + '<option value="Other">Other</option>');
    });

    var EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
    var IN_MOBILE = /^[6-9]\d{9}$/;
    var phoneField = form.elements.phone;
    var endpoint = String(C.formEndpoint || "").trim();
    var formNote = $("[data-form-note]", form);

    if (formNote) {
      formNote.textContent = endpoint
        ? "Your details are used only to respond to this enquiry and are sent to our configured delivery service."
        : "Your details are used only to respond to this enquiry and will open WhatsApp or SMS to +91 98451 66777.";
    }

    function clearFieldError(field) {
      field.classList.remove("is-invalid");
      field.removeAttribute("aria-invalid");
      if ((field.getAttribute("aria-describedby") || "").indexOf("error-") === 0) {
        field.removeAttribute("aria-describedby");
      }
      var wrap = field.closest("[data-field-wrap]");
      var error = wrap && $(".enq-error", wrap);
      if (error) error.remove();
    }

    if (phoneField) {
      phoneField.addEventListener("input", function () {
        phoneField.value = phoneField.value.replace(/\D/g, "");
        clearFieldError(phoneField);
      });
    }

    form.addEventListener("input", function (e) {
      if (e.target.matches("[data-field]") && e.target !== phoneField) clearFieldError(e.target);
    });
    form.addEventListener("change", function (e) {
      if (e.target.matches("[data-field]")) clearFieldError(e.target);
    });

    function validate(v) {
      var e = {};
      if (v.name.trim().length < 2) e.name = "Please enter your full name.";
      if (!v.phone) e.phone = "Please enter a phone number we can reach you on.";
      else if (!IN_MOBILE.test(v.phone)) e.phone = "Enter exactly 10 digits for a valid Indian mobile number.";
      if (!v.email.trim()) e.email = "Please enter your email address.";
      else if (!EMAIL.test(v.email.trim())) e.email = "Please enter a valid email address.";
      if (!v.product) e.product = "Please select the product you are interested in.";
      if (!v.projectType) e.projectType = "Please select a project type.";
      if (v.location.trim().length < 2) e.location = "Please enter your city or project location.";
      if (v.message.trim().length < 10) e.message = "Please tell us a little more (at least 10 characters).";
      return e;
    }

    function showStatus(kind, text) {
      var box = $("[data-status]", form);
      box.innerHTML = '<div class="form-msg is-' + kind + '">' + esc(text) + "</div>";
      box.setAttribute("role", kind === "success" ? "status" : "alert");
      box.setAttribute("aria-live", "polite");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var get = function (n) { var f = form.elements[n]; return f ? f.value : ""; };
      var v = {
        name: get("name"), phone: get("phone"), email: get("email"), product: get("product"),
        projectType: get("projectType"), location: get("location"), message: get("message"),
      };
      var errs = validate(v);

      $$(".enq-error", form).forEach(function (n) { n.remove(); });
      $$("[data-field]", form).forEach(function (f) {
        f.classList.remove("is-invalid");
        f.removeAttribute("aria-invalid");
        f.removeAttribute("aria-describedby");
      });

      var keys = Object.keys(errs);
      if (keys.length) {
        keys.forEach(function (k) {
          var field = form.elements[k];
          if (!field) return;
          field.classList.add("is-invalid");
          var wrap = field.closest("[data-field-wrap]") || field.parentElement;
          var msg = el("p", "enq-error", esc(errs[k]));
          msg.id = "error-" + k;
          field.setAttribute("aria-invalid", "true");
          field.setAttribute("aria-describedby", msg.id);
          wrap.appendChild(msg);
        });
        showStatus("error", "Please correct the highlighted fields and try again.");
        toast("Check your details", keys.length + " field" + (keys.length === 1 ? "" : "s") + " need attention.", "error");
        var first = form.elements[keys[0]];
        if (first) first.focus();
        return;
      }

      var btn = form.querySelector('[type="submit"]');
      var original = btn.innerHTML;
      var payload = {
        name: v.name.trim(),
        phone: "+91 " + v.phone,
        email: v.email.trim(),
        product: v.product,
        projectType: v.projectType,
        location: v.location.trim(),
        message: v.message.trim(),
        _subject: "New website enquiry — " + v.product + " — " + v.name.trim(),
        _template: "table",
      };

      if (!endpoint) {
        var directMsg =
          "New SGS Windows & Doors Enquiry\n" +
          "Name: " + v.name.trim() + "\n" +
          "Phone: +91 " + v.phone + "\n" +
          "Email: " + v.email.trim() + "\n" +
          "Product: " + v.product + "\n" +
          "Project Type: " + v.projectType + "\n" +
          "Location: " + v.location.trim() + "\n" +
          "Message: " + v.message.trim();
        var waHref = waUrl(directMsg);
        var smsHref = smsUrl(directMsg);
        var box = $("[data-status]", form);
        box.innerHTML =
          '<div class="form-msg is-success">' +
          '<p style="margin:0 0 .75rem">Your enquiry is ready for ' + esc(C.phones[1].label) + ". Choose WhatsApp or SMS to send it directly:</p>" +
          '<div class="d-flex flex-wrap gap-2">' +
          '<a class="sgs-btn sgs-btn-wa" href="' + waHref + '" target="_blank" rel="noopener noreferrer"><span>' + ICON.waSm + " Send via WhatsApp</span></a>" +
          '<a class="sgs-btn sgs-btn-primary" href="' + smsHref + '"><span>Send SMS (' + esc(C.phones[1].label) + ")</span></a>" +
          "</div></div>";
        box.setAttribute("role", "status");
        box.setAttribute("aria-live", "polite");
        window.open(waHref, "_blank", "noopener,noreferrer");
        toast("Enquiry ready", "Opening WhatsApp — or tap Send SMS to message " + C.phones[1].label + ".", "success", 7000);
        return;
      }

      btn.disabled = true;
      btn.innerHTML = "<span>Sending…</span>";
      form.setAttribute("aria-busy", "true");

      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      })
        .then(function (response) {
          if (!response.ok) throw new Error("The delivery service returned HTTP " + response.status + ".");
          return response.json();
        })
        .then(function (result) {
          if (!result || result.success !== true) {
            throw new Error((result && result.message) || "The delivery service did not confirm receipt.");
          }
          showStatus("success", "Thank you. Your enquiry has been received — our team will contact you shortly.");
          toast("Enquiry sent", "We have received your message and will be in touch shortly.", "success", 6000);
          form.reset();
        })
        .catch(function (err) {
          var reason = err && err.message ? err.message : "The delivery service could not be reached.";
          showStatus("error", "We couldn't send your enquiry (" + reason + "). Please call " + C.phones[0].label +
            ", WhatsApp us on " + C.phones[1].label + ", or email " + C.emails[0] + ".");
          toast("Could not send", "Please call or WhatsApp us instead — details are on this page.", "error", 7000);
        })
        .finally(function () {
          btn.disabled = false;
          btn.innerHTML = original;
          form.removeAttribute("aria-busy");
        });
    });
  }

  /* ------------------------------ Hero video ------------------------------ */

  function initHeroVideo() {
    var v = $("[data-hero-video]");
    if (!v) return;
    var ready = function () { v.classList.add("is-ready"); };
    v.addEventListener("loadeddata", ready);
    v.addEventListener("error", function () { v.style.display = "none"; });
    var tryPlay = function () { var p = v.play(); if (p && p.catch) p.catch(function () { }); };
    document.addEventListener("touchstart", tryPlay, { once: true, passive: true });
    document.addEventListener("click", tryPlay, { once: true });
    tryPlay();
  }

  /* ==========================================================================
     TOAST NOTIFICATIONS (form status only)
     ========================================================================== */
  var TOAST_ICONS = { success: "bi-check-circle-fill", error: "bi-exclamation-triangle-fill", info: "bi-info-circle-fill" };

  function toast(title, message, kind, ms) {
    var stack = $("#sgs-toasts");
    if (!stack) return;
    kind = kind || "info";
    var t = el("div", "sgs-toast is-" + kind);
    t.setAttribute("role", kind === "error" ? "alert" : "status");
    t.innerHTML =
      '<i class="bi ' + (TOAST_ICONS[kind] || TOAST_ICONS.info) + '" aria-hidden="true"></i>' +
      "<div><strong>" + esc(title) + "</strong>" + (message ? "<span>" + esc(message) + "</span>" : "") + "</div>" +
      '<button type="button" class="ms-2 btn-close btn-sm" aria-label="Dismiss" style="margin-left:auto"></button>';
    stack.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("is-in"); });

    var kill = function () {
      t.classList.remove("is-in");
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 450);
    };
    t.querySelector(".btn-close").addEventListener("click", kill);
    setTimeout(kill, ms || 4200);
  }

  /* ==========================================================================
     ANIMATED COUNTERS (real figures derived from the SGS data set)
     ========================================================================== */
  function initCounters() {
    var nodes = $$("[data-counter]");
    if (!nodes.length) return;
    var run = function (node) {
      var target = parseInt(node.getAttribute("data-counter"), 10) || 0;
      var dur = parseInt(node.getAttribute("data-duration"), 10) || 1600;
      if (REDUCED) { node.textContent = target; return; }
      var start = null;
      var tick = function (ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        node.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (typeof IntersectionObserver === "undefined" || REDUCED) { nodes.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  function renderStats() {
    var host = $("[data-stats]");
    if (!host) return;
    var upvc = SGS.products.filter(function (p) { return p.material === "uPVC"; }).length;
    var alu = SGS.products.length - upvc;
    var items = [
      { n: SGS.products.length, s: "", l: "Product options" },
      { n: upvc, s: "", l: "uPVC products" },
      { n: alu, s: "", l: "Aluminium products" },
      { n: SGS.finishes.length, s: "", l: "Available finishes" },
    ];
    host.innerHTML = items.map(function (it, i) {
      return '<div class="col-6 col-lg-3 stat-cell reveal" style="--d:' + (i * 110) + 'ms">' +
        '<span class="stat-rule"></span>' +
        '<div class="stat-value"><span data-counter="' + it.n + '" data-duration="' + (1400 + i * 180) + '">0</span>' +
        (it.s ? '<span class="stat-suffix">' + it.s + "</span>" : "") + "</div>" +
        '<p class="stat-label">' + esc(it.l) + "</p></div>";
    }).join("");
    initCounters();
    initReveal();
  }

  /* ==========================================================================
     TABS — uPVC vs Aluminium system comparison
     ========================================================================== */
  function renderTabs() {
    var host = $("[data-system-tabs]");
    if (!host) return;
    var groups = [
      {
        key: "uPVC", title: "uPVC Systems", image: "assets/images/optimized/upvc-casement-windows.webp",
        alt: "uPVC casement windows manufactured by SGS",
        points: ["Multi-chamber profiles for thermal and acoustic comfort",
          "Reinforced steel cores inside the uPVC chamber",
          "Compression gaskets for a weathertight seal",
          "No painting or repainting required over the life of the frame"],
        range: SGS.products.filter(function (p) { return p.material === "uPVC"; })
      },
      {
        key: "Aluminium", title: "Aluminium Systems", image: "assets/images/optimized/aluminium-sliding-windows.webp",
        alt: "Aluminium sliding windows manufactured by SGS",
        points: ["Slim extruded profiles maximise the glazed area",
          "Engineered for large spans and tall elevations",
          "Anodised or powder-coated in a wide colour palette",
          "High strength-to-weight ratio for heavy sashes"],
        range: SGS.products.filter(function (p) { return p.material === "Aluminium"; })
      },
    ];

    host.innerHTML =
      '<ul class="nav nav-tabs gap-2" role="tablist">' +
      groups.map(function (g, i) {
        return '<li class="nav-item" role="presentation"><button class="nav-link' + (i === 0 ? " active" : "") +
          '" data-bs-toggle="tab" data-bs-target="#tab-' + g.key.toLowerCase() + '" type="button" role="tab"' +
          ' aria-selected="' + (i === 0) + '" aria-controls="tab-' + g.key.toLowerCase() + '">' +
          '<i class="bi bi-' + (i === 0 ? "layers" : "building") + ' me-2" aria-hidden="true"></i>' + g.title + "</button></li>";
      }).join("") +
      "</ul>" +
      '<div class="tab-content" style="margin-top:1.75rem">' +
      groups.map(function (g, i) {
        var specs = g.points.map(function (pt) {
          return '<li><i class="bi bi-check2-circle" aria-hidden="true"></i><span>' + esc(pt) + "</span></li>";
        }).join("");
        var range = g.range.map(function (p) { return "<li>" + esc(p.name) + "</li>"; }).join("");
        return '<div class="tab-pane fade' + (i === 0 ? " show active" : "") + '" id="tab-' + g.key.toLowerCase() +
          '" role="tabpanel" aria-labelledby="tab-' + g.key.toLowerCase() + '-tab" tabindex="0">' +
          '<div class="row g-4 align-items-center">' +
          '<div class="col-12 col-lg-5"><div class="tab-media ratio-43"><img src="' + esc(sitePath(g.image)) + '" alt="' + esc(g.alt) + '" loading="lazy" decoding="async"></div></div>' +
          '<div class="col-12 col-lg-7"><h3 style="font-family:var(--font-sans);font-size:1.15rem;font-weight:700">' + g.title + "</h3>" +
          '<ul class="spec-list" style="margin-top:1.1rem">' + specs + "</ul>" +
          '<p class="small-caps" style="margin-top:1.5rem;color:var(--cyan-600)">Systems in this range</p>' +
          '<ul class="pill-list" style="margin-top:.75rem">' + range + "</ul>" +
          '<div style="margin-top:1.75rem"><a class="sgs-btn sgs-btn-primary" href="' + sitePath("Contact-Us/") + '"><span>Enquire About This System ' +
          '<i class="bi bi-arrow-right arrow" aria-hidden="true"></i></span></a></div>' +
          "</div></div></div>";
      }).join("") +
      "</div>";
  }

  /* ==========================================================================
     FAQ ACCORDION
     ========================================================================== */
  var HOME_PILLARS = [
    { title: "Compare Both Materials", icon: "systems", text: "Consider uPVC and aluminium for the same opening, based on the site and your project needs." },
    { title: "A Broad Product Range", icon: "sectors", text: "Explore windows, doors, partitions, louvers, grills, balcony coverings and mosquito nets." },
    { title: "Site-Specific Advice", icon: "tech", text: "Measurements and suggestions can be based on your actual openings and requirements." },
    { title: "Styles and Finishes", icon: "finish", text: "Discuss frame finishes, glass options and opening styles to suit your space." },
    { title: "Clear Quotations", icon: "quality", text: "Request a written quotation that sets out the agreed designs, specifications and scope." },
    { title: "Homes and Commercial Spaces", icon: "durability", text: "Share requirements for a home, apartment, villa, office or other commercial property." },
  ];

  var FAQS = [
    {
      q: "Do you manufacture both uPVC and aluminium systems?",
      a: "Yes. SGS manufactures uPVC and Aluminium Windows and Doors Systems — sliding, casement and French windows, partitions and doors, louvers and ventilators, grills and mosquito nets. Manufacturing both materials in-house means a project can be specified as one coordinated package."
    },
    {
      q: "Which technology do your systems use?",
      a: "Our offerings adopt German Technology with raw materials meeting international quality standards, ensuring aesthetic finish and durability across every unit we fabricate."
    },
    {
      q: "What colours and finishes are available?",
      a: "The SGS range is offered in Mahogany, Walnut, Golden Oak, Dark Oak, Anthracite Grey, Black Smooth, White and Brown. Availability depends on the profile system and the project specification, so we confirm your preferred finish at consultation."
    },
    {
      q: "Can mosquito nets be added to any window or door?",
      a: "Yes. Mosquito nets are supplied in fixed, pleated and retractable formats held in slim aluminium frames, and can be specified alongside any window or door in the SGS range."
    },
    {
      q: "Which project sectors do you work in?",
      a: "We work closely with architects, builders and contractors across educational, healthcare, commercial and apartment projects, as well as luxury residential homes, offices and balcony or outdoor spaces."
    },
    {
      q: "Where are you located and how do I get a quote?",
      a: "Our works and office are at No. 7, 1st Main, 3rd Cross, Gurusarvabhouma Nagar, Industrial Area, Nayandahalli, Mysuru Road, Bengaluru - 560039. Call 080 26722077 or +91 98451 66777, or submit the enquiry form on the Contact page."
    },
  ];

  var HOME_FAQS = [
    {
      q: "What does SGS Windows & Doors offer in Bangalore?",
      a: "SGS Windows & Doors offers uPVC and aluminium windows, doors, partitions, louvers or ventilators, grills, balcony coverings and mosquito net installation for homes and commercial properties in Bangalore. Each product page has more detail on its applications and features."
    },
    {
      q: "Is uPVC or aluminium better for windows in Bangalore?",
      a: "Neither material is best for every opening. uPVC is often considered for homes where easy upkeep and a uniform look matter. Aluminium is often considered for slim frames or larger openings. The right option depends on the opening, site conditions, design and budget."
    },
    {
      q: "Can you install windows in an existing apartment or home?",
      a: "Existing buildings can often be fitted with new windows or doors, subject to the condition of the opening and any building or apartment-association rules. A site measurement helps determine how the replacement should be planned."
    },
    {
      q: "Do you offer both products and installation?",
      a: "We discuss product selection, measurements, quotation and installation requirements for each enquiry. The written quotation will confirm what is included and the responsibilities for your project."
    },
    {
      q: "How do I get a quotation for windows and doors?",
      a: "Call 080 26722077, WhatsApp or SMS +91 98451 66777, or use the enquiry form. Share the product type, number of openings and your Bangalore location. We can discuss a site visit and provide a written quotation based on the agreed requirements."
    },
    {
      q: "What affects the cost of windows and doors?",
      a: "The cost depends on the material, size and number of openings, opening style, glass, hardware, finish and installation requirements. A quotation can be prepared after we understand the project and, where needed, measure on site."
    },
    {
      q: "Which window style is best for balconies?",
      a: "Sliding windows are often used where space is limited, while French windows suit larger openings leading to a balcony. For an enclosure, see the uPVC balcony covering product page. Check any apartment-association rules before starting work."
    },
    {
      q: "Can I add mosquito nets to my windows and doors?",
      a: "Mosquito nets can be fitted to many window and door types. The suitable net depends on how the opening works, so share your window or door style when you enquire."
    },
    {
      q: "Which areas in Bangalore do you serve?",
      a: "SGS Windows & Doors serves customers in Bangalore, Karnataka. Share your location when you enquire and we will confirm availability for your area."
    },
  ];

  function renderFaq() {
    var host = $("[data-faq]");
    if (!host) return;
    var heading = host.getAttribute("data-faq-heading") || "Frequently asked questions";
    var faqs = HOME_PAGE ? HOME_FAQS : FAQS;
    var id = "sgsFaq" + Math.floor(Math.random() * 100000);
    host.innerHTML =
      '<div class="section-head reveal"><span class="eyebrow eyebrow-dark">FAQ</span>' +
      "<h2>" + esc(heading) + "</h2></div>" +
      '<div class="accordion faq-wrap" id="' + id + '" style="margin-top:2.25rem">' +
      faqs.map(function (f, i) {
        return '<div class="accordion-item reveal" style="--d:' + (i * 70) + 'ms">' +
          '<h3 class="accordion-header" id="' + id + "-h" + i + '">' +
          '<button class="accordion-button' + (i === 0 ? "" : " collapsed") + '" type="button" data-bs-toggle="collapse"' +
          ' data-bs-target="#' + id + "-c" + i + '" aria-expanded="' + (i === 0) + '" aria-controls="' + id + "-c" + i + '">' +
          esc(f.q) + "</button></h3>" +
          '<div id="' + id + "-c" + i + '" class="accordion-collapse collapse' + (i === 0 ? " show" : "") +
          '" aria-labelledby="' + id + "-h" + i + '" data-bs-parent="#' + id + '">' +
          '<div class="accordion-body">' + esc(f.a) + "</div></div></div>";
      }).join("") +
      "</div>";
    initReveal();
  }

  function wireProductFaqs() {
    $$(".faq-list .faq-item").forEach(function (details) {
      details.addEventListener("toggle", function () {
        if (!details.open) return;
        var list = details.closest(".faq-list");
        if (!list) return;
        $$(".faq-item", list).forEach(function (other) {
          if (other !== details) other.open = false;
        });
      });
    });
  }

  /* ==========================================================================
     QUICK VIEW MODAL
     ========================================================================== */
  function quickView(slug) {
    var p = SGS.productBySlug(slug);
    if (!p) return;
    var existing = $("#sgsQuickView");
    if (existing) existing.remove();
    var backdrop = $(".modal-backdrop");
    if (backdrop) backdrop.remove();

    var feats = p.features.slice(0, 4).map(function (f) {
      return '<li><i class="bi bi-check2-circle" aria-hidden="true"></i><span>' + esc(f) + "</span></li>";
    }).join("");

    var wrap = el("div");
    wrap.innerHTML =
      '<div class="modal fade" id="sgsQuickView" tabindex="-1" aria-labelledby="sgsQvTitle" aria-hidden="true">' +
      '<div class="modal-dialog modal-lg modal-dialog-centered"><div class="modal-content qv-dialog">' +
      '<button type="button" class="btn-close position-absolute" style="right:1rem;top:1rem;z-index:5" data-bs-dismiss="modal" aria-label="Close"></button>' +
      '<div class="row g-0">' +
      '<div class="col-12 col-md-5"><div class="qv-media"><img src="' + esc(sitePath(p.image)) + '" alt="' + esc(p.name) + '">' +
      '<span class="qv-tag">' + esc(p.material) + " System</span></div></div>" +
      '<div class="col-12 col-md-7"><div class="qv-body">' +
      '<span class="eyebrow eyebrow-dark">' + esc(p.categoryLabel) + "</span>" +
      '<h3 id="sgsQvTitle">' + esc(p.name) + "</h3>" +
      "<p>" + esc(p.summary) + "</p>" +
      '<ul class="qv-feats">' + feats + "</ul>" +
      '<div class="d-flex flex-wrap gap-2" style="margin-top:1.5rem">' +
      '<a class="sgs-btn sgs-btn-primary" href="' + sitePath(p.slug + "/") + '"><span>Full Details ' +
      '<i class="bi bi-arrow-right arrow" aria-hidden="true"></i></span></a>' +
      '<a class="sgs-btn sgs-btn-wa" href="' + waUrl("Hello SGS Windows & Doors, I am interested in " + p.name + ". Please share details and a quotation.") + '" target="_blank" rel="noopener noreferrer"><span>' + ICON.waSm + " WhatsApp</span></a>" +
      '<a class="sgs-btn sgs-btn-outline" href="' + sitePath("Contact-Us/") + '"><span>Enquire</span></a>' +
      "</div></div></div></div></div></div></div>";

    document.body.appendChild(wrap.firstElementChild);
    var node = $("#sgsQuickView");
    var modal = new bootstrap.Modal(node);
    node.addEventListener("hidden.bs.modal", function () { modal.dispose(); node.remove(); });
    modal.show();
  }

  /* ------------------------------ boot ------------------------------ */

  document.addEventListener("DOMContentLoaded", function () {
    buildHeader();
    buildFooter();
    buildFloating();
    initReveal();
    initHeroVideo();

    var compact = PAGE === "home";
    if ($("[data-product-grid]")) renderProductsGrid({ compact: compact });
    if ($("[data-stats]")) renderStats();
    if ($("[data-system-tabs]")) renderTabs();
    if ($("[data-faq]")) renderFaq();
    document.addEventListener("click", function (e) {
      var qv = e.target.closest("[data-quickview]");
      if (qv) quickView(qv.getAttribute("data-quickview"));
    });
    if ($("[data-applications]")) renderApplications();
    if ($("[data-gallery-grid]")) renderGallery();
    if ($("[data-pillars]")) renderPillars();
    if ($("[data-process]")) renderProcess();
    if ($("[data-finishes]")) renderFinishes();
    if ($("[data-product-detail]")) renderProductDetail();
    wireProductFaqs();
    if ($("[data-enquiry]")) initEnquiry();

    // Wire reveal classes already present in static markup once more (dynamic nodes added above)
    initReveal();
  });
})();
