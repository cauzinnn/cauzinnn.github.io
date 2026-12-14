/* ============================================================================
   cauzinnn.github.io — app
   Vanilla JS. No build step, no dependencies, no tracking.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Data + tiny helpers
     ------------------------------------------------------------------------ */
  const SITE = window.SITE || {};
  const PROFILE = SITE.profile || {};
  const APPEARANCE = SITE.appearance || {};
  const FOOTER = SITE.footer || {};
  const LINKS = (Array.isArray(SITE.links) ? SITE.links : []).filter((l) => l && typeof l === "object" && l.url);
  const SOCIALS = (Array.isArray(SITE.socials) ? SITE.socials : []).filter((s) => s && typeof s === "object" && s.url);

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const store = {
    get(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : value;
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {}
    },
  };

  const reduceMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
  const IS_MAC = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
  const MOD_LABEL = IS_MAC ? "⌘K" : "Ctrl K";
  const storedMotion = store.get("lp:motion", "auto");
  let motionOff = storedMotion === "off" || (storedMotion !== "on" && reduceMedia.matches);
  root.classList.toggle("reduce-motion", motionOff);
  if (storedMotion === "on") root.classList.add("motion-forced");

  const motionSubscribers = [];
  function setMotion(off, announce, persist) {
    motionOff = off;
    root.classList.toggle("reduce-motion", off);
    if (persist !== false) store.set("lp:motion", off ? "off" : "on");
    root.classList.toggle("motion-forced", !off && store.get("lp:motion", "auto") === "on");
    motionSubscribers.forEach((fn) => {
      try {
        fn(off);
      } catch (e) {}
    });
    if (announce) toast(off ? "motion reduced" : "motion is back", off ? "zap" : "sparkles");
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));
  }

  function safeColor(value, fallback) {
    return typeof value === "string" && /^#[0-9a-f]{3,8}$/i.test(value.trim()) ? value.trim() : fallback;
  }

  function safeUrl(raw) {
    if (typeof raw !== "string") return "#";
    const value = raw.trim();
    if (!value) return "#";
    if (/^(#|\/|\.\/|\.\.\/)/.test(value)) return value;
    if (/^(mailto|tel):/i.test(value)) return value;
    let candidate = value;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) candidate = "https://" + candidate;
    try {
      const u = new URL(candidate);
      return /^(https?|mailto|tel):$/.test(u.protocol) ? u.href : "#";
    } catch (e) {
      return "#";
    }
  }

  function safeImageUrl(raw) {
    if (typeof raw !== "string" || !raw.trim()) return "";
    try {
      const u = new URL(raw, window.location.href);
      return /^(https?|file):$/.test(u.protocol) ? u.href : "";
    } catch (e) {
      return "";
    }
  }

  function hostOf(url) {
    if (/^mailto:/i.test(url)) return "email";
    if (/^tel:/i.test(url)) return "phone";
    try {
      return new URL(url, window.location.href).hostname.replace(/^www\./, "");
    } catch (e) {
      return "";
    }
  }

  function prettyHost(host) {
    if (!host || host === "email" || host === "phone") return host === "email" ? "Email" : "Link";
    const first = host.split(".")[0].replace(/[-_]/g, " ");
    return first.charAt(0).toUpperCase() + first.slice(1);
  }

  function isExternal(url) {
    return /^https?:/i.test(url);
  }

  function firstLetter(text) {
    const clean = String(text || "?").replace(/[^\p{L}\p{N}]/gu, "");
    return (clean.charAt(0) || "?").toUpperCase();
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  /* ------------------------------------------------------------------------
     Icons
     ------------------------------------------------------------------------ */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>',
    sun: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"></path>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"></rect><path d="M8 20h8M12 16v4"></path>',
    share: '<circle cx="18" cy="5" r="2.6"></circle><circle cx="6" cy="12" r="2.6"></circle><circle cx="18" cy="19" r="2.6"></circle><path d="m8.4 13.3 6.6 4.1M15 6.6 8.4 10.7"></path>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path>',
    check: '<path d="m20 6-11 11-5-5"></path>',
    arrow: '<path d="M7 17 17 7M8 7h9v9"></path>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect>',
    list: '<path d="M9 6h12M9 12h12M9 18h12"></path><circle cx="4" cy="6" r="1.1" fill="currentColor" stroke="none"></circle><circle cx="4" cy="12" r="1.1" fill="currentColor" stroke="none"></circle><circle cx="4" cy="18" r="1.1" fill="currentColor" stroke="none"></circle>',
    close: '<path d="M18 6 6 18M6 6l12 12"></path>',
    sparkles: '<path d="m12 3 1.7 5.6L19.3 10l-5.6 1.7L12 17.3l-1.7-5.6L4.7 10l5.6-1.4L12 3z"></path><path d="M18.6 15.4l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"></path>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3h-3zM20 14h1M14 20h2M19 19h2v2h-2z"></path>',
    volume: '<path d="M11 5 6 9H3v6h3l5 4V5z"></path><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"></path>',
    mute: '<path d="M11 5 6 9H3v6h3l5 4V5z"></path><path d="m16 9 5 6M21 9l-5 6"></path>',
    zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"></path>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"></path><path d="M4 20h16"></path>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"></path>',
    globe: '<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"></path>',
    pin: '<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"></path><circle cx="12" cy="10" r="2.6"></circle>',
    info: '<circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8h.01"></path>',
    palette: '<circle cx="12" cy="12" r="9"></circle><circle cx="8.2" cy="10" r="1.1" fill="currentColor" stroke="none"></circle><circle cx="12" cy="7.5" r="1.1" fill="currentColor" stroke="none"></circle><circle cx="15.8" cy="10" r="1.1" fill="currentColor" stroke="none"></circle><circle cx="15.2" cy="15" r="1.1" fill="currentColor" stroke="none"></circle>',
  };

  function svgIcon(name, cls) {
    const path = ICONS[name] || ICONS.arrow;
    return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
  }

  /* ------------------------------------------------------------------------
     Brand library (colour + domains). Icon art comes from Simple Icons CDN.
     ------------------------------------------------------------------------ */
  const BRANDS = {
    github: { color: "#181717", hosts: ["github.com"] },
    x: { color: "#0a0a0a", hosts: ["x.com", "twitter.com"] },
    instagram: { color: "#e4405f", hosts: ["instagram.com"] },
    youtube: { color: "#ff0033", hosts: ["youtube.com", "youtu.be"] },
    spotify: { color: "#1db954", hosts: ["spotify.com"] },
    discord: { color: "#5865f2", hosts: ["discord.com", "discord.gg"] },
    letterboxd: { color: "#00b04f", hosts: ["letterboxd.com"] },
    myanimelist: { color: "#2e51a2", hosts: ["myanimelist.net"] },
    whatsapp: { color: "#25d366", hosts: ["wa.me", "whatsapp.com"] },
    telegram: { color: "#26a5e4", hosts: ["t.me", "telegram.org", "telegram.me"] },
    twitch: { color: "#9146ff", hosts: ["twitch.tv"] },
    tiktok: { color: "#0a0a0a", hosts: ["tiktok.com"] },
    reddit: { color: "#ff4500", hosts: ["reddit.com"] },
    linkedin: { color: "#0a66c2", hosts: ["linkedin.com"] },
    pinterest: { color: "#bd081c", hosts: ["pinterest.com", "pinterest.co.uk"] },
    steam: { color: "#171a21", hosts: ["steamcommunity.com", "store.steampowered.com"] },
    roblox: { color: "#0a0a0a", hosts: ["roblox.com"] },
    riotgames: { color: "#d32936", hosts: ["riotgames.com"] },
    lastdotfm: { color: "#d51007", hosts: ["last.fm"] },
    soundcloud: { color: "#ff5500", hosts: ["soundcloud.com"] },
    bluesky: { color: "#0085ff", hosts: ["bsky.app", "bsky.social"] },
    threads: { color: "#0a0a0a", hosts: ["threads.net"] },
    tumblr: { color: "#36465d", hosts: ["tumblr.com"] },
    kofi: { color: "#ff5e5b", hosts: ["ko-fi.com"] },
    patreon: { color: "#f96854", hosts: ["patreon.com"] },
    notion: { color: "#0a0a0a", hosts: ["notion.so", "notion.site"] },
    figma: { color: "#f24e1e", hosts: ["figma.com"] },
    codepen: { color: "#0a0a0a", hosts: ["codepen.io"] },
    gitlab: { color: "#fc6d26", hosts: ["gitlab.com"] },
    stackoverflow: { color: "#f48024", hosts: ["stackoverflow.com"] },
    npm: { color: "#cb3837", hosts: ["npmjs.com", "npmjs.org"] },
    behance: { color: "#1769ff", hosts: ["behance.net"] },
    dribbble: { color: "#ea4c89", hosts: ["dribbble.com"] },
    medium: { color: "#0a0a0a", hosts: ["medium.com"] },
    substack: { color: "#ff6719", hosts: ["substack.com"] },
    vimeo: { color: "#1ab7ea", hosts: ["vimeo.com"] },
    applemusic: { color: "#fa243c", hosts: ["music.apple.com"] },
    goodreads: { color: "#372213", hosts: ["goodreads.com"] },
    trakt: { color: "#ed1c24", hosts: ["trakt.tv"] },
    imdb: { color: "#c9a300", hosts: ["imdb.com"] },
    mubi: { color: "#001489", hosts: ["mubi.com"] },
    facebook: { color: "#1877f2", hosts: ["facebook.com", "fb.com"] },
    snapchat: { color: "#d4b900", hosts: ["snapchat.com"] },
    gmail: { color: "#ea4335", hosts: ["gmail.com", "mail.google.com"] },
    globe: { color: "#6b7280", hosts: [] },
  };

  function detectBrand(host) {
    if (!host) return null;
    const h = host.toLowerCase();
    for (const key of Object.keys(BRANDS)) {
      const brand = BRANDS[key];
      if (brand.hosts.some((domain) => h === domain || h.endsWith("." + domain))) return key;
    }
    return null;
  }

  function brandIconUrl(key) {
    return "https://cdn.simpleicons.org/" + encodeURIComponent(key) + "/ffffff";
  }

  function faviconUrl(host) {
    if (!host || host === "email" || host === "phone") return "";
    return "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(host) + "&sz=128";
  }

  function iconInfo(item) {
    const url = safeUrl(item.url);
    const host = hostOf(url);
    let brandKey = typeof item.brand === "string" && /^[a-z0-9.-]+$/i.test(item.brand) ? item.brand.toLowerCase() : null;
    if (item.brand === false || item.brand === "none") brandKey = null;
    if (!brandKey && item.brand !== false) brandKey = detectBrand(host);

    const brand = brandKey && BRANDS[brandKey] ? BRANDS[brandKey] : null;
    const accentNow = getComputedStyle(root).getPropertyValue("--accent-strong").trim() || "#8b5cf6";
    const color = safeColor(item.color, brand ? brand.color : accentNow);
    const letter = firstLetter(item.title || prettyHost(host) || "Link");
    const custom = safeImageUrl(item.icon);

    if (host === "email" || /^mailto:/i.test(url)) {
      return { mode: "ui", iconName: "mail", color, letter, host, brandKey };
    }
    if (host === "phone" || /^tel:/i.test(url)) {
      return { mode: "ui", iconName: "phone", color, letter, host, brandKey };
    }
    if (custom) {
      return { mode: "favicon", src: custom, fallback: faviconUrl(host), color, letter, host, brandKey };
    }
    if (brand) {
      return { mode: "brand", src: brandIconUrl(brandKey), fallback: faviconUrl(host), color, letter, host, brandKey };
    }
    return { mode: "favicon", src: faviconUrl(host), fallback: "", color, letter, host, brandKey };
  }

  function iconMarkup(info, sizeClass) {
    if (info.mode === "ui") {
      return '<span class="' + sizeClass + '" aria-hidden="true"><span class="link-icon__glyph">' + svgIcon(info.iconName) + "</span></span>";
    }
    const faviconClass = info.mode === "favicon" ? " link-icon--favicon" : "";
    return (
      '<span class="' + sizeClass + faviconClass + '" aria-hidden="true">' +
      '<img src="' + esc(info.src) + '" alt="" width="25" height="25" loading="lazy" decoding="async" data-fallback="' + esc(info.fallback || "") + '" data-letter="' + esc(info.letter) + '">' +
      '<span class="link-icon__letter">' + esc(info.letter) + "</span>" +
      "</span>"
    );
  }

  function bindImageFallbacks(scope) {
    $$("img[data-fallback]", scope).forEach((img) => {
      img.addEventListener("error", function onError() {
        const fallback = img.getAttribute("data-fallback");
        if (fallback && img.src !== fallback) {
          img.removeAttribute("data-fallback");
          img.src = fallback;
          return;
        }
        const tile = img.closest(".link-icon, .social, .palette__icon");
        if (tile) {
          tile.classList.add("show-letter");
          tile.classList.remove("link-icon--favicon", "social--favicon", "palette__icon--favicon");
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Profile
     ------------------------------------------------------------------------ */
  const avatarImg = $("#avatar-img");
  const nameEl = $("#profile-name");
  const bioEl = $("#bio");
  const handlePill = $("#handle-pill");
  const locationPill = $("#location-pill");
  const greetingEl = $("#greeting");
  const clockEl = $("#clock");
  const clockPill = $("#clock-pill");
  const socialsEl = $("#socials");

  function initProfile() {
    const name = PROFILE.name || "gabriel";
    if (nameEl) nameEl.textContent = name;
    document.title = name + " — links";

    if (bioEl && PROFILE.bio) bioEl.textContent = PROFILE.bio;

    if (handlePill) {
      if (PROFILE.handle) handlePill.textContent = PROFILE.handle;
      else handlePill.hidden = true;
    }

    if (locationPill) {
      if (PROFILE.location) {
        locationPill.innerHTML = '<span class="meta-pill__dot" aria-hidden="true"></span>' + esc(PROFILE.location);
      } else {
        locationPill.hidden = true;
      }
    }

    if (avatarImg && PROFILE.avatar) {
      avatarImg.src = safeImageUrl(PROFILE.avatar) || avatarImg.src;
      avatarImg.alt = "Portrait of " + name;
    }

    if (FOOTER.note && $("#footer-note")) $("#footer-note").textContent = FOOTER.note;
    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  const LOCALE = "en-GB";

  function initClock() {
    if (!clockEl) return;
    const tz = PROFILE.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    let timeFmt;
    let dateFmt;
    let hourFmt;
    try {
      timeFmt = new Intl.DateTimeFormat(LOCALE, { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false });
      dateFmt = new Intl.DateTimeFormat(LOCALE, { timeZone: tz, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
      hourFmt = new Intl.DateTimeFormat(LOCALE, { timeZone: tz, hour: "numeric", hour12: false });
    } catch (e) {
      timeFmt = new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit", hour12: false });
      dateFmt = new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
      hourFmt = new Intl.DateTimeFormat(LOCALE, { hour: "numeric", hour12: false });
    }

    function greeting(hour) {
      if (hour < 5) return "still up?";
      if (hour < 12) return "good morning";
      if (hour < 18) return "good afternoon";
      return "good evening";
    }

    function tick() {
      const now = new Date();
      clockEl.textContent = timeFmt.format(now);
      if (clockPill) clockPill.title = dateFmt.format(now) + " · " + tz;
      if (greetingEl) {
        let hour = Number(hourFmt.format(now));
        if (!Number.isFinite(hour)) hour = now.getHours();
        hour = ((hour % 24) + 24) % 24;
        greetingEl.textContent = greeting(hour) + " — welcome to my corner";
      }
    }

    tick();
    window.setInterval(tick, 15000);
  }

  function initTypewriter() {
    const el = $("#status-text");
    if (!el) return;
    const items = Array.isArray(PROFILE.statuses) && PROFILE.statuses.length ? PROFILE.statuses.filter(Boolean) : ["making things on the internet"];
    if (!items.length) {
      el.textContent = "";
      return;
    }

    let timer = null;
    let index = 0;
    let chars = 0;
    let deleting = false;

    function stop() {
      if (timer) window.clearTimeout(timer);
      timer = null;
    }

    function schedule(delay) {
      timer = window.setTimeout(step, delay);
    }

    function step() {
      if (document.hidden) {
        schedule(700);
        return;
      }
      const current = items[index % items.length];
      if (!deleting) {
        chars += 1;
        el.textContent = current.slice(0, chars);
        if (chars >= current.length) {
          deleting = true;
          schedule(2300);
          return;
        }
        schedule(42 + Math.random() * 55);
      } else {
        chars -= 1;
        el.textContent = current.slice(0, Math.max(0, chars));
        if (chars <= 0) {
          deleting = false;
          index = (index + 1) % items.length;
          schedule(360);
          return;
        }
        schedule(20);
      }
    }

    function run() {
      stop();
      if (motionOff) {
        el.textContent = items[0];
        return;
      }
      index = 0;
      chars = 0;
      deleting = false;
      el.textContent = "";
      schedule(600);
    }

    run();
    motionSubscribers.push((off) => {
      if (off) {
        stop();
        el.textContent = items[0];
      } else {
        run();
      }
    });
  }

  function renderSocials() {
    if (!socialsEl) return;
    const items = SOCIALS.slice();
    if (PROFILE.email) items.push({ brand: "mail", url: "mailto:" + PROFILE.email, label: "Email" });

    socialsEl.innerHTML = items.map((social) => {
      const url = safeUrl(social.url);
      const info = iconInfo({
        url,
        title: social.label || prettyHost(infoHost(url)),
        brand: social.brand,
        color: social.color,
      });
      const label = social.label || prettyHost(info.host);
      const target = isExternal(url) ? ' target="_blank" rel="noopener noreferrer me"' : "";
      const faviconClass = info.mode === "favicon" ? " social--favicon" : "";
      let inner = "";
      if (info.mode === "ui") {
        inner = '<span class="social__glyph">' + svgIcon(info.iconName) + "</span>";
      } else {
        inner =
          '<img src="' + esc(info.src) + '" alt="" width="20" height="20" loading="lazy" decoding="async" data-fallback="' + esc(info.fallback || "") + '" data-letter="' + esc(info.letter) + '">' +
          '<span class="social__letter" aria-hidden="true">' + esc(info.letter) + "</span>";
      }
      return (
        '<a class="social' + faviconClass + '" href="' + esc(url) + '"' + target +
        ' style="--brand:' + esc(info.color) + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' +
        inner +
        "</a>"
      );
    }).join("");

    bindImageFallbacks(socialsEl);
  }

  function infoHost(url) {
    return hostOf(url);
  }

  /* ------------------------------------------------------------------------
     Links + filters
     ------------------------------------------------------------------------ */
  const linksEl = $("#links");
  const filtersEl = $("#filters");
  const countEl = $("#link-count");
  const emptyEl = $("#empty");

  const TAGS = [];
  LINKS.forEach((link) => {
    const tag = String(link.tag || "links").trim().toLowerCase();
    if (!TAGS.includes(tag)) TAGS.push(tag);
  });

  let activeTag = "all";

  function tagLabel(tag) {
    return tag.charAt(0).toUpperCase() + tag.slice(1);
  }

  function cardMarkup(link, index) {
    const url = safeUrl(link.url);
    const info = iconInfo(link);
    const title = String(link.title || prettyHost(info.host) || "Link");
    const tag = String(link.tag || "links").trim().toLowerCase();
    const desc = link.description ? String(link.description) : "";
    const badge = link.badge ? '<span class="badge">' + esc(link.badge) + "</span>" : "";
    const domain = info.host && info.host !== "email" && info.host !== "phone" ? info.host : "";
    const search = [title, desc, tag, info.host, info.brandKey].join(" ").toLowerCase();
    const target = isExternal(url) ? ' target="_blank" rel="noopener noreferrer"' : "";
    const aria = title + (desc ? " — " + desc : "") + (isExternal(url) ? " (opens in a new tab)" : "");

    const descLine = desc
      ? esc(desc) + (domain ? '<span class="link-card__domain">' + esc(domain) + "</span>" : "")
      : esc(domain || "link");

    return (
      '<article class="link-card' + (link.featured ? " link-card--featured" : "") + '"' +
      ' style="--brand:' + esc(info.color) + ";--i:" + index + '"' +
      ' data-tag="' + esc(tag) + '" data-search="' + esc(search) + '">' +
      '<a class="card-hit" href="' + esc(url) + '"' + target + ' aria-label="' + esc(aria) + '"></a>' +
      iconMarkup(info, "link-icon") +
      '<span class="link-card__body">' +
      '<span class="link-card__title"><span class="link-card__name">' + esc(title) + "</span>" + badge + "</span>" +
      '<span class="link-card__desc">' + descLine + "</span>" +
      "</span>" +
      '<span class="link-card__tail">' +
      '<span class="link-arrow">' + svgIcon("arrow") + "</span>" +
      '<button class="copy-btn" type="button" data-copy="' + esc(url) + '" aria-label="Copy ' + esc(title) + ' link" title="Copy link">' + svgIcon("copy") + "</button>" +
      "</span>" +
      "</article>"
    );
  }

  function renderLinks() {
    if (!linksEl) return;
    linksEl.innerHTML = LINKS.map(cardMarkup).join("");
    bindImageFallbacks(linksEl);
    updateLinkVisibility();
  }

  function renderFilters() {
    if (!filtersEl) return;
    const counts = {};
    LINKS.forEach((link) => {
      const tag = String(link.tag || "links").trim().toLowerCase();
      counts[tag] = (counts[tag] || 0) + 1;
    });
    const chips = ['<button class="chip is-active" type="button" data-tag="all" aria-pressed="true">all <span class="chip__count">' + LINKS.length + "</span></button>"];
    TAGS.forEach((tag) => {
      chips.push(
        '<button class="chip" type="button" data-tag="' + esc(tag) + '" aria-pressed="false">' +
        esc(tagLabel(tag)) + ' <span class="chip__count">' + counts[tag] + "</span>" +
        "</button>"
      );
    });
    filtersEl.innerHTML = chips.join("");
  }

  function updateLinkVisibility(animate) {
    if (!linksEl) return;
    const cards = $$(".link-card", linksEl);
    let visible = 0;
    cards.forEach((card, i) => {
      const show = activeTag === "all" || card.dataset.tag === activeTag;
      card.classList.toggle("is-hidden", !show);
      if (show) {
        visible += 1;
        if (animate && !motionOff && card.animate) {
          card.animate(
            [
              { opacity: 0, transform: "translateY(9px) scale(0.98)" },
              { opacity: 1, transform: "translateY(0) scale(1)" },
            ],
            { duration: 420, delay: Math.min(i * 35, 170), easing: "cubic-bezier(.2,.8,.2,1)" }
          );
        }
      }
    });

    if (countEl) {
      countEl.textContent = pad2(visible);
      countEl.title = visible + " of " + LINKS.length + " links";
    }
    if (emptyEl) emptyEl.hidden = visible !== 0;
  }

  function setTag(tag, animate) {
    activeTag = tag;
    if (!filtersEl) return;
    $$(".chip", filtersEl).forEach((chip) => {
      const active = chip.dataset.tag === tag;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
    updateLinkVisibility(animate !== false);
  }

  function initLinks() {
    renderLinks();
    renderFilters();

    if (filtersEl) {
      filtersEl.addEventListener("click", (event) => {
        const chip = event.target.closest(".chip[data-tag]");
        if (!chip) return;
        beep(540, 0.04, "sine", 0.02);
        setTag(chip.dataset.tag, true);
      });
    }

    if (emptyEl) {
      emptyEl.addEventListener("click", (event) => {
        if (event.target.closest("[data-reset-filter]")) setTag("all", true);
      });
    }

    if (linksEl) {
      linksEl.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const card = event.target.closest(".link-card");
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (event.clientX - rect.left) + "px");
        card.style.setProperty("--my", (event.clientY - rect.top) + "px");
      });

      linksEl.addEventListener("click", async (event) => {
        const button = event.target.closest(".copy-btn");
        if (!button) return;
        event.preventDefault();
        event.stopPropagation();
        const copied = await copyText(button.dataset.copy || "");
        if (!copied) {
          toast("couldn't copy — try again", "info");
          return;
        }
        beep(760, 0.05, "sine", 0.022);
        const original = button.innerHTML;
        button.classList.add("is-copied");
        button.innerHTML = svgIcon("check");
        window.clearTimeout(Number(button.dataset.timer || 0));
        button.dataset.timer = String(window.setTimeout(() => {
          button.classList.remove("is-copied");
          button.innerHTML = original;
        }, 1400));
        toast("link copied", "check");
      });
    }
  }

  /* ------------------------------------------------------------------------
     View toggle
     ------------------------------------------------------------------------ */
  let view = store.get("lp:view", APPEARANCE.view || "grid");
  if (view !== "grid" && view !== "list") view = "grid";

  function applyView(next, announce) {
    view = next === "list" ? "list" : "grid";
    store.set("lp:view", view);
    if (linksEl) linksEl.dataset.view = view;
    $$("button[data-view]").forEach((button) => {
      const active = button.dataset.view === view;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (announce) toast(view + " view", view === "grid" ? "grid" : "list");
  }

  function initView() {
    $$("button[data-view]").forEach((button) => {
      button.addEventListener("click", () => {
        applyView(button.dataset.view, true);
        beep(480, 0.04, "sine", 0.018);
      });
    });
    applyView(view, false);
  }

  /* ------------------------------------------------------------------------
     Theme + accent
     ------------------------------------------------------------------------ */
  const themeMeta = $("#theme-color-meta");
  const themeButton = $("[data-theme-toggle]");
  const darkMedia = window.matchMedia("(prefers-color-scheme: dark)");
  let themeMode = store.get("lp:theme", APPEARANCE.theme || "auto");
  if (!["auto", "dark", "light"].includes(themeMode)) themeMode = "auto";

  function isDark() {
    return themeMode === "dark" || (themeMode === "auto" && darkMedia.matches);
  }

  function applyTheme(announce) {
    const dark = isDark();
    root.dataset.theme = dark ? "dark" : "light";
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#06060b" : "#f4f3f9");
    if (themeButton) {
      themeButton.setAttribute("aria-label", "Switch to " + (dark ? "light" : "dark") + " theme");
      themeButton.title = "Switch to " + (dark ? "light" : "dark") + " theme (T)";
    }
    store.set("lp:theme", themeMode);
    if (announce) toast((dark ? "dark" : "light") + " mode", dark ? "moon" : "sun");
  }

  function toggleTheme(announce) {
    themeMode = isDark() ? "light" : "dark";
    applyTheme(announce);
  }

  function toggleSystemTheme(announce) {
    themeMode = themeMode === "auto" ? (isDark() ? "dark" : "light") : "auto";
    applyTheme(false);
    if (announce) toast(themeMode === "auto" ? "following your system" : "system theme off", "monitor");
  }

  const ACCENTS = {
    violet: { name: "violet", hex: "#a78bfa" },
    cyan: { name: "cyan", hex: "#67e8f9" },
    lime: { name: "lime", hex: "#bef264" },
    pink: { name: "pink", hex: "#f9a8d4" },
    amber: { name: "amber", hex: "#fcd34d" },
    blue: { name: "blue", hex: "#93c5fd" },
  };

  let accent = store.get("lp:accent", APPEARANCE.accent || "violet");
  if (!ACCENTS[accent]) accent = "violet";

  function applyAccent(next, announce) {
    if (!ACCENTS[next]) return;
    accent = next;
    root.dataset.accent = accent;
    store.set("lp:accent", accent);
    $$("[data-accent-key]").forEach((swatch) => {
      const active = swatch.dataset.accentKey === accent;
      swatch.classList.toggle("is-active", active);
      swatch.setAttribute("aria-pressed", String(active));
    });
    const nameEl = $("#accent-name");
    if (nameEl) nameEl.textContent = accent;
    window.dispatchEvent(new Event("lp:accent"));
    if (announce) toast(accent + " accent", "palette");
  }

  function renderSwatches() {
    const container = $("#swatches");
    if (!container) return;
    container.innerHTML = Object.entries(ACCENTS).map(([key, item]) =>
      '<button class="swatch' + (key === accent ? " is-active" : "") + '" type="button" data-accent-key="' + key +
      '" style="--swatch:' + item.hex + '" aria-label="' + item.name + ' accent" aria-pressed="' + (key === accent) + '"></button>'
    ).join("");
    container.addEventListener("click", (event) => {
      const swatch = event.target.closest("[data-accent-key]");
      if (!swatch) return;
      beep(600, 0.05, "triangle", 0.02);
      applyAccent(swatch.dataset.accentKey, true);
    });
  }

  function initTheme() {
    applyTheme(false);
    if (themeButton) themeButton.addEventListener("click", () => toggleTheme(true));
    darkMedia.addEventListener("change", () => {
      if (themeMode === "auto") applyTheme(false);
    });
    renderSwatches();
    applyAccent(accent, false);
  }

  /* ------------------------------------------------------------------------
     Toasts
     ------------------------------------------------------------------------ */
  const toastsEl = $("#toasts");

  function toast(message, iconName) {
    if (!toastsEl) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = '<span class="toast__icon">' + svgIcon(iconName || "check") + '</span><span class="toast__text">' + esc(message) + "</span>";
    toastsEl.appendChild(el);
    while (toastsEl.children.length > 3) toastsEl.firstElementChild.remove();
    window.setTimeout(() => {
      el.classList.add("is-out");
      window.setTimeout(() => el.remove(), 280);
    }, 2550);
  }

  /* ------------------------------------------------------------------------
     Clipboard + sound
     ------------------------------------------------------------------------ */
  async function copyText(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-999px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch (e) {
      return false;
    }
  }

  let soundOn = store.get("lp:sound", "off") === "on";
  let audioCtx = null;

  function beep(freq, duration, type, gain) {
    if (!soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const amp = audioCtx.createGain();
      const now = audioCtx.currentTime;
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq || 620, now);
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain || 0.025, now + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + (duration || 0.06));
      osc.connect(amp).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + (duration || 0.06) + 0.02);
    } catch (e) {}
  }

  function toggleSound(announce) {
    soundOn = !soundOn;
    store.set("lp:sound", soundOn ? "on" : "off");
    if (soundOn) {
      beep(660, 0.06, "sine", 0.03);
      window.setTimeout(() => beep(880, 0.08, "sine", 0.025), 70);
    }
    if (announce) toast(soundOn ? "sound on" : "sound off", soundOn ? "volume" : "mute");
  }

  /* ------------------------------------------------------------------------
     Overlays (palette + share)
     ------------------------------------------------------------------------ */
  const palette = $("#palette");
  const shareModal = $("#share-modal");
  let activeOverlay = null;
  let returnFocus = null;

  function syncScrollLock() {
    document.body.classList.toggle("no-scroll", Boolean(activeOverlay));
  }

  function openOverlay(el, focusTarget) {
    if (!el) return;
    if (!activeOverlay) returnFocus = document.activeElement;
    if (activeOverlay && activeOverlay !== el) {
      activeOverlay.classList.remove("is-open");
      activeOverlay.hidden = true;
    }
    activeOverlay = el;
    el.hidden = false;
    syncScrollLock();
    window.requestAnimationFrame(() => el.classList.add("is-open"));
    if (focusTarget) window.setTimeout(() => focusTarget.focus(), 60);
  }

  function hideOverlay(el) {
    el = el || activeOverlay;
    if (!el) return;
    el.classList.remove("is-open");
    const finish = () => {
      if (el.classList.contains("is-open")) return;
      el.hidden = true;
      if (activeOverlay === el) activeOverlay = null;
      syncScrollLock();
      if (!activeOverlay && returnFocus && typeof returnFocus.focus === "function") {
        returnFocus.focus();
        returnFocus = null;
      }
    };
    if (motionOff) finish();
    else window.setTimeout(finish, 240);
  }

  function trapFocus(event, container) {
    if (event.key !== "Tab" || !container) return;
    const focusables = $$(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter((el) => el.offsetParent !== null && !el.hidden);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
     Command palette
     ------------------------------------------------------------------------ */
  const paletteInput = $("#palette-input");
  const paletteList = $("#palette-list");
  let flatItems = [];
  let activeIndex = 0;

  const deferredInstall = { prompt: null };

  function commandList() {
    const commands = [
      {
        kind: "action",
        id: "theme",
        icon: "sun",
        label: "Toggle theme",
        hint: isDark() ? "light" : "dark",
        keywords: "appearance dark light mode colour color",
        run: () => toggleTheme(true),
      },
      {
        kind: "action",
        id: "system-theme",
        icon: "monitor",
        label: "Follow system theme",
        hint: themeMode === "auto" ? "on" : "off",
        keywords: "appearance auto system mode",
        run: () => toggleSystemTheme(true),
      },
      {
        kind: "action",
        id: "layout",
        icon: view === "grid" ? "grid" : "list",
        label: "Switch layout",
        hint: view,
        keywords: "grid list view column",
        run: () => applyView(view === "grid" ? "list" : "grid", true),
      },
      {
        kind: "action",
        id: "sound",
        icon: soundOn ? "volume" : "mute",
        label: "Interface sound",
        hint: soundOn ? "on" : "off",
        keywords: "audio fx beep",
        run: () => toggleSound(true),
      },
      {
        kind: "action",
        id: "motion",
        icon: "zap",
        label: "Reduce motion",
        hint: motionOff ? "on" : "off",
        keywords: "animation accessibility",
        run: () => setMotion(!motionOff, true),
      },
      {
        kind: "action",
        id: "copy",
        icon: "copy",
        label: "Copy page link",
        hint: "clipboard",
        keywords: "url share clipboard",
        run: async () => {
          const ok = await copyText(window.location.href.split("#")[0]);
          toast(ok ? "page link copied" : "couldn't copy", ok ? "check" : "info");
          if (ok) beep(720, 0.05, "sine", 0.02);
        },
      },
      {
        kind: "action",
        id: "share",
        icon: "qr",
        label: "Share / show QR code",
        hint: "qr",
        keywords: "url qr scan share",
        close: true,
        run: openShare,
      },
      {
        kind: "action",
        id: "confetti",
        icon: "sparkles",
        label: "Throw confetti",
        hint: "why not",
        keywords: "party fun celebrate",
        close: true,
        run: () => burstConfetti(window.innerWidth / 2, window.innerHeight * 0.32, 170),
      },
      {
        kind: "action",
        id: "shortcuts",
        icon: "info",
        label: "Keyboard shortcuts",
        hint: "?",
        keywords: "help keys keyboard",
        run: () => toast(MOD_LABEL + " search · T theme · / search · esc close", "info"),
      },
    ];
    if (deferredInstall.prompt) {
      commands.splice(commands.length - 1, 0, {
        kind: "action",
        id: "install",
        icon: "download",
        label: "Install this page",
        hint: "pwa",
        keywords: "app offline install",
        close: true,
        run: installApp,
      });
    }
    return commands;
  }

  function paletteLinkItems() {
    return LINKS.map((link) => {
      const url = safeUrl(link.url);
      const info = iconInfo(link);
      const title = String(link.title || prettyHost(info.host) || "Link");
      return {
        kind: "link",
        label: title,
        hint: info.host || "link",
        iconUrl: info.mode === "ui" ? "" : info.src,
        iconName: info.mode === "ui" ? info.iconName : "",
        favicon: info.mode === "favicon",
        color: info.color,
        letter: info.letter,
        search: [title, link.description || "", link.tag || "", info.host].join(" ").toLowerCase(),
        run: () => openUrl(url),
      };
    });
  }

  function openUrl(url) {
    if (!url || url === "#") return;
    if (isExternal(url)) {
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = url;
    }
  }

  function itemMarkup(item, index) {
    let icon;
    if (item.kind === "link") {
      if (item.iconName) {
        icon = '<span class="palette__icon"><span class="palette__icon__letter" style="display:block">' + svgIcon(item.iconName) + "</span></span>";
      } else if (item.iconUrl) {
        icon =
          '<span class="palette__icon' + (item.favicon ? " palette__icon--favicon" : "") + '" style="--brand:' + esc(item.color) + '">' +
          '<img src="' + esc(item.iconUrl) + '" alt="" width="17" height="17" loading="lazy" data-fallback="" data-letter="' + esc(item.letter) + '">' +
          '<span class="palette__icon__letter">' + esc(item.letter) + "</span>" +
          "</span>";
      } else {
        icon = '<span class="palette__icon" style="--brand:' + esc(item.color) + '"><span class="palette__icon__letter" style="display:block">' + esc(item.letter) + "</span></span>";
      }
    } else {
      icon = '<span class="palette__icon palette__icon--action">' + svgIcon(item.icon) + "</span>";
    }
    return (
      '<button class="palette__item" type="button" role="option" data-index="' + index + '">' +
      icon +
      '<span class="palette__label">' + esc(item.label) + "</span>" +
      '<span class="palette__hint">' + esc(item.hint || "") + "</span>" +
      "</button>"
    );
  }

  function renderPalette(query) {
    if (!paletteList) return;
    const q = String(query || "").trim().toLowerCase();
    const linkItems = paletteLinkItems().filter((item) => !q || item.search.includes(q));
    const commands = commandList().filter((item) => !q || (item.label + " " + (item.keywords || "")).toLowerCase().includes(q));

    let html = "";
    let index = 0;
    flatItems = [];

    if (linkItems.length) {
      html += '<div class="palette__group">Links</div>';
      linkItems.forEach((item) => {
        html += itemMarkup(item, index);
        flatItems.push(item);
        index += 1;
      });
    }
    if (commands.length) {
      html += '<div class="palette__group">Actions</div>';
      commands.forEach((item) => {
        html += itemMarkup(item, index);
        flatItems.push(item);
        index += 1;
      });
    }
    if (!flatItems.length) {
      html = '<div class="palette__empty">No matches for “' + esc(query || "") + '”. Try “theme”, “share” or a site name.</div>';
    }

    paletteList.innerHTML = html;
    activeIndex = 0;
    setActive(0, false);
    bindImageFallbacks(paletteList);
  }

  function setActive(index, scroll) {
    const items = $$(".palette__item", paletteList);
    if (!items.length) {
      activeIndex = 0;
      return;
    }
    activeIndex = (index + items.length) % items.length;
    items.forEach((item, i) => item.classList.toggle("is-active", i === activeIndex));
    if (scroll !== false) {
      const active = items[activeIndex];
      if (active) active.scrollIntoView({ block: "nearest" });
    }
  }

  function runPaletteItem(item) {
    if (!item) return;
    if (item.kind === "link") {
      item.run();
      hideOverlay(palette);
      return;
    }
    if (item.close) {
      hideOverlay(palette);
      item.run();
      return;
    }
    item.run();
    renderPalette(paletteInput ? paletteInput.value : "");
    if (paletteInput) paletteInput.focus();
  }

  function openPalette() {
    if (!palette) return;
    beep(520, 0.04, "sine", 0.018);
    if (paletteInput) paletteInput.value = "";
    renderPalette("");
    openOverlay(palette, paletteInput);
  }

  function initPalette() {
    if (!palette || !paletteInput) return;
    $$("[data-palette-open]").forEach((button) => button.addEventListener("click", openPalette));

    paletteInput.addEventListener("input", () => renderPalette(paletteInput.value));

    paletteInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive(activeIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive(activeIndex - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        runPaletteItem(flatItems[activeIndex]);
      }
    });

    paletteList.addEventListener("pointerover", (event) => {
      const item = event.target.closest(".palette__item");
      if (item) setActive(Number(item.dataset.index), false);
    });

    paletteList.addEventListener("click", (event) => {
      const item = event.target.closest(".palette__item");
      if (!item) return;
      runPaletteItem(flatItems[Number(item.dataset.index)]);
    });
  }

  /* ------------------------------------------------------------------------
     Share / QR
     ------------------------------------------------------------------------ */
  const shareUrlInput = $("#share-url");
  const qrImage = $("#qr-image");
  const nativeShare = $("#native-share");

  function openShare() {
    if (!shareModal) return;
    const url = window.location.href.split("#")[0];
    if (shareUrlInput) shareUrlInput.value = url;
    if (qrImage) {
      qrImage.src = "https://quickchart.io/qr?text=" + encodeURIComponent(url) + "&size=440&margin=1&dark=111111&light=ffffff";
    }
    if (nativeShare) nativeShare.hidden = !(navigator.share && window.isSecureContext);
    openOverlay(shareModal, $(".share__close", shareModal));
  }

  function initShare() {
    $$("[data-share-open]").forEach((button) => button.addEventListener("click", openShare));

    if (nativeShare) {
      nativeShare.addEventListener("click", async () => {
        try {
          await navigator.share({
            title: document.title,
            text: PROFILE.bio || "my links",
            url: window.location.href.split("#")[0],
          });
        } catch (e) {}
      });
    }

    if (shareModal) {
      shareModal.addEventListener("click", async (event) => {
        if (event.target.closest("[data-copy-url]")) {
          const ok = await copyText(window.location.href.split("#")[0]);
          toast(ok ? "page link copied" : "couldn't copy", ok ? "check" : "info");
          if (ok) beep(720, 0.05, "sine", 0.02);
        }
      });
    }

    if (qrImage) {
      qrImage.addEventListener("error", () => {
        qrImage.style.opacity = "0.12";
        qrImage.alt = "QR code unavailable — copy the link instead";
      });
    }
  }

  /* ------------------------------------------------------------------------
     Background particles + cursor glow
     ------------------------------------------------------------------------ */
  function accentRgb() {
    return getComputedStyle(root).getPropertyValue("--accent-rgb").trim() || "167, 139, 250";
  }

  function setupParticles() {
    const canvas = $("#stars");
    if (!canvas) return { start() {}, stop() {} };
    const ctx = canvas.getContext("2d");
    if (!ctx) return { start() {}, stop() {} };

    let w = 0;
    let h = 0;
    let dots = [];
    let raf = 0;
    let running = false;
    let color = accentRgb();
    const pointer = { x: -9999, y: -9999 };

    function build() {
      const count = Math.max(22, Math.min(76, Math.round((w * h) / 30000)));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() * 1.5 + 0.6,
        a: Math.random() * 0.45 + 0.25,
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const dot of dots) {
        ctx.beginPath();
        ctx.fillStyle = "rgba(" + color + "," + dot.a + ")";
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < dots.length; i += 1) {
        for (let j = i + 1; j < dots.length; j += 1) {
          const a = dots[i];
          const b = dots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = "rgba(" + color + "," + (0.13 * (1 - dist / 120)) + ")";
            ctx.lineWidth = 0.7;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    }

    function frame() {
      if (!running) return;
      for (const dot of dots) {
        dot.x += dot.vx;
        dot.y += dot.vy;

        const dx = dot.x - pointer.x;
        const dy = dot.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 150 && dist > 0.01) {
          const force = (150 - dist) / 150;
          dot.x += (dx / dist) * force * 0.9;
          dot.y += (dy / dist) * force * 0.9;
        }

        if (dot.x < -10) dot.x = w + 10;
        if (dot.x > w + 10) dot.x = -10;
        if (dot.y < -10) dot.y = h + 10;
        if (dot.y > h + 10) dot.y = -10;
      }
      draw();
      raf = window.requestAnimationFrame(frame);
    }

    function start() {
      if (running || motionOff) return;
      running = true;
      raf = window.requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      draw();
    }

    resize();
    start();

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });
    window.addEventListener("lp:accent", () => {
      color = accentRgb();
      if (!running) draw();
    });

    return { start, stop };
  }

  function setupCursor() {
    const glow = $("#cursor-glow");
    if (!glow || window.matchMedia("(hover: none)").matches) return;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;
    let visible = false;
    let raf = 0;

    function move(event) {
      if (event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        document.body.classList.add("has-pointer");
      }
      if (!raf) raf = window.requestAnimationFrame(frame);
    }

    function frame() {
      x += (targetX - x) * 0.14;
      y += (targetY - y) * 0.14;
      glow.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      raf = Math.abs(targetX - x) > 0.5 || Math.abs(targetY - y) > 0.5 ? window.requestAnimationFrame(frame) : 0;
    }

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", () => {
      visible = false;
      document.body.classList.remove("has-pointer");
    });
  }

  /* ------------------------------------------------------------------------
     Confetti
     ------------------------------------------------------------------------ */
  function setupConfetti() {
    const canvas = $("#confetti");
    if (!canvas) return { burst() {} };
    const ctx = canvas.getContext("2d");
    if (!ctx) return { burst() {} };
    let pieces = [];
    let raf = 0;
    let dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function colors() {
      const style = getComputedStyle(root);
      return [
        style.getPropertyValue("--accent").trim() || "#a78bfa",
        style.getPropertyValue("--accent-2").trim() || "#22d3ee",
        style.getPropertyValue("--accent-3").trim() || "#f472b6",
        "#ffffff",
      ];
    }

    function tick() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);
      pieces = pieces.filter((p) => p.life > 0);
      for (const p of pieces) {
        p.vy += p.gravity;
        p.vx *= 0.994;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 32));
        ctx.fillStyle = p.color;
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      if (pieces.length) {
        raf = window.requestAnimationFrame(tick);
      } else {
        raf = 0;
        ctx.clearRect(0, 0, width, height);
      }
    }

    function burst(x, y, count) {
      if (motionOff) return;
      resize();
      const palette = colors();
      const total = count || 140;
      for (let i = 0; i < total; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 11 + 3;
        pieces.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4,
          gravity: 0.24 + Math.random() * 0.1,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          w: Math.random() * 7 + 4,
          h: Math.random() * 6 + 3,
          life: 80 + Math.random() * 60,
          color: palette[Math.floor(Math.random() * palette.length)],
          shape: Math.random() > 0.35 ? "rect" : "circle",
        });
      }
      if (!raf) raf = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize, { passive: true });
    return { burst };
  }

  const confetti = setupConfetti();
  function burstConfetti(x, y, count) {
    confetti.burst(x || window.innerWidth / 2, y || window.innerHeight / 2, count || 140);
  }

  /* ------------------------------------------------------------------------
     Top bar scroll state
     ------------------------------------------------------------------------ */
  function initTopbar() {
    const topbar = $("#topbar");
    if (!topbar) return;
    const onScroll = () => topbar.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------------
     PWA
     ------------------------------------------------------------------------ */
  function initPWA() {
    if ("serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch(() => {});
      });
    }
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredInstall.prompt = event;
    });
    window.addEventListener("appinstalled", () => {
      deferredInstall.prompt = null;
      toast("app installed", "download");
    });
  }

  async function installApp() {
    if (!deferredInstall.prompt) return;
    deferredInstall.prompt.prompt();
    try {
      const choice = await deferredInstall.prompt.userChoice;
      deferredInstall.prompt = null;
      toast(choice.outcome === "accepted" ? "installing…" : "maybe next time", choice.outcome === "accepted" ? "download" : "info");
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     Easter eggs
     ------------------------------------------------------------------------ */
  function initEggs() {
    const avatar = $("#avatar");
    if (avatar) {
      let clicks = 0;
      let lastClick = 0;
      avatar.addEventListener("click", () => {
        const now = Date.now();
        clicks = now - lastClick < 1100 ? clicks + 1 : 1;
        lastClick = now;
        if (clicks >= 3) {
          clicks = 0;
          const rect = avatar.getBoundingClientRect();
          burstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 130);
          toast("hi there 👋", "sparkles");
          beep(880, 0.08, "triangle", 0.025);
          window.setTimeout(() => beep(1180, 0.1, "triangle", 0.02), 90);
        }
      });
    }

    const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let position = 0;
    document.addEventListener("keydown", (event) => {
      if (activeOverlay) return;
      const tag = (event.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || event.target.isContentEditable) return;
      if (event.key === konami[position]) {
        position += 1;
        if (position === konami.length) {
          position = 0;
          document.body.classList.add("party");
          burstConfetti(window.innerWidth / 2, window.innerHeight * 0.3, 240);
          toast("party mode unlocked ✨", "sparkles");
          beep(523, 0.1, "triangle", 0.025);
          window.setTimeout(() => beep(659, 0.1, "triangle", 0.025), 110);
          window.setTimeout(() => beep(784, 0.16, "triangle", 0.025), 220);
          window.setTimeout(() => document.body.classList.remove("party"), 9000);
        }
      } else {
        position = event.key === konami[0] ? 1 : 0;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Global keyboard shortcuts
     ------------------------------------------------------------------------ */
  function initKeys() {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && activeOverlay) {
        event.preventDefault();
        hideOverlay(activeOverlay);
        return;
      }
      if (activeOverlay) {
        trapFocus(event, activeOverlay);
        return;
      }

      const target = event.target;
      const tag = (target.tagName || "").toLowerCase();
      const typing = tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
      if (typing) return;

      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && key === "k") {
        event.preventDefault();
        openPalette();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (key === "/" || key === "k") {
        event.preventDefault();
        openPalette();
      } else if (key === "t") {
        toggleTheme(true);
      }
    });

    document.addEventListener("click", (event) => {
      const closer = event.target.closest("[data-close]");
      if (closer) {
        const overlay = closer.closest(".overlay");
        if (overlay) hideOverlay(overlay);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Platform-aware shortcut hints
     ------------------------------------------------------------------------ */
  function initHints() {
    $$(".search-trigger .kbd").forEach((el) => {
      el.textContent = MOD_LABEL;
    });
    $$("[data-mod-label]").forEach((el) => {
      el.textContent = MOD_LABEL;
    });
    const footerHint = $(".footer__shortcuts [data-cmd-hint]");
    if (footerHint) {
      footerHint.innerHTML = IS_MAC
        ? '<kbd class="kbd">⌘</kbd><kbd class="kbd">K</kbd> <em>commands</em>'
        : '<kbd class="kbd">Ctrl</kbd><kbd class="kbd">K</kbd> <em>commands</em>';
    }
  }

  /* ------------------------------------------------------------------------
     Page-away title
     ------------------------------------------------------------------------ */
  function initTitle() {
    const original = document.title;
    document.addEventListener("visibilitychange", () => {
      document.title = document.hidden ? "come back 👀" : original;
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    initProfile();
    initClock();
    initTypewriter();
    renderSocials();
    initLinks();
    initView();
    initTheme();
    initPalette();
    initShare();
    initTopbar();
    initPWA();
    initKeys();
    initHints();
    initEggs();
    initTitle();
    setupCursor();

    const particles = setupParticles();
    motionSubscribers.push((off) => {
      if (off) particles.stop();
      else particles.start();
    });

    // Keep "reduced motion" honest if the OS setting changes and the user
    // never made an explicit choice.
    const syncMotion = (event) => {
      if (store.get("lp:motion", "auto") !== "auto") return;
      setMotion(event.matches, false, false);
    };
    if (reduceMedia.addEventListener) reduceMedia.addEventListener("change", syncMotion);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
