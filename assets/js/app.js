(function () {
  "use strict";

  const SITE = window.SITE || {};
  const PROFILE = SITE.profile || {};
  const LINKS = (Array.isArray(SITE.links) ? SITE.links : []).filter((l) => l && typeof l === "object" && l.url);

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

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

  const ICONS = {
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path>',
    check: '<path d="m20 6-11 11-5-5"></path>',
    arrow: '<path d="M7 17 17 7M8 7h9v9"></path>',
  };

  function svgIcon(name) {
    const path = ICONS[name] || ICONS.arrow;
    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
  }

  const BRANDS = {
    github: { color: "#181717", hosts: ["github.com"] },
    x: { color: "#121215", hosts: ["x.com", "twitter.com"] },
    instagram: { color: "#e4405f", hosts: ["instagram.com"] },
    youtube: { color: "#ff0033", hosts: ["youtube.com", "youtu.be"] },
    spotify: { color: "#1db954", hosts: ["spotify.com"] },
    discord: { color: "#5865f2", hosts: ["discord.com", "discord.gg"] },
    letterboxd: { color: "#00b04f", hosts: ["letterboxd.com"] },
    myanimelist: { color: "#2e51a2", hosts: ["myanimelist.net"] },
    whatsapp: { color: "#25d366", hosts: ["wa.me", "whatsapp.com"] },
    telegram: { color: "#26a5e4", hosts: ["t.me", "telegram.org", "telegram.me"] },
    twitch: { color: "#9146ff", hosts: ["twitch.tv"] },
    tiktok: { color: "#121215", hosts: ["tiktok.com"] },
    steam: { color: "#1b2838", hosts: ["steamcommunity.com", "store.steampowered.com"] },
    roblox: { color: "#18181b", hosts: ["roblox.com"] },
    riotgames: { color: "#d32936", hosts: ["riotgames.com"] },
  };

  function detectBrand(host) {
    if (!host) return null;
    const h = host.toLowerCase();
    for (const key of Object.keys(BRANDS)) {
      if (BRANDS[key].hosts.some((domain) => h === domain || h.endsWith("." + domain))) return key;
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
    if (!brandKey) brandKey = detectBrand(host);

    const brand = brandKey && BRANDS[brandKey] ? BRANDS[brandKey] : null;
    const color = safeColor(item.color, brand ? brand.color : "#8b5cf6");
    const letter = firstLetter(item.title || prettyHost(host) || "Link");
    const custom = safeImageUrl(item.icon);

    if (custom) {
      return { mode: "favicon", src: custom, fallback: faviconUrl(host), color, letter, host };
    }
    if (brand) {
      return { mode: "brand", src: brandIconUrl(brandKey), fallback: faviconUrl(host), color, letter, host };
    }
    return { mode: "favicon", src: faviconUrl(host), fallback: "", color, letter, host };
  }

  function bindImageFallbacks(scope) {
    $$("img[data-fallback]", scope).forEach((img) => {
      img.addEventListener("error", function () {
        const fallback = img.getAttribute("data-fallback");
        if (fallback && img.src !== fallback) {
          img.removeAttribute("data-fallback");
          img.src = fallback;
          return;
        }
        const tile = img.closest(".link-icon");
        if (tile) {
          tile.classList.add("show-letter");
          tile.classList.remove("link-icon--favicon");
        }
      });
    });
  }

  function toast(message) {
    const host = $("#toasts");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = svgIcon("check") + "<span>" + esc(message) + "</span>";
    host.appendChild(el);
    while (host.children.length > 2) host.firstElementChild.remove();
    window.setTimeout(() => {
      el.classList.add("is-out");
      window.setTimeout(() => el.remove(), 200);
    }, 2000);
  }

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

  function initProfile() {
    const name = PROFILE.name || "gabriel";
    const nameEl = $("#profile-name");
    const locationEl = $("#location");
    const avatarImg = $("#avatar-img");

    if (nameEl) nameEl.textContent = name;
    document.title = name + " — links";
    if (locationEl && PROFILE.location) locationEl.textContent = PROFILE.location;
    if (avatarImg && PROFILE.avatar) {
      avatarImg.src = safeImageUrl(PROFILE.avatar) || avatarImg.src;
      avatarImg.alt = "Portrait of " + name;
    }
  }

  function initClock() {
    const clockEl = $("#clock");
    if (!clockEl) return;
    const tz = PROFILE.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    let timeFmt;
    try {
      timeFmt = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false });
    } catch (e) {
      timeFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
    }

    function tick() {
      clockEl.textContent = timeFmt.format(new Date());
    }
    tick();
    window.setInterval(tick, 15000);
  }

  function renderLinks() {
    const container = $("#links");
    if (!container) return;

    container.innerHTML = LINKS.map((link) => {
      const url = safeUrl(link.url);
      const info = iconInfo(link);
      const title = String(link.title || prettyHost(info.host) || "Link");
      const sub = String(link.subtitle || link.description || info.host || "");
      const target = isExternal(url) ? ' target="_blank" rel="noopener noreferrer"' : "";
      const faviconClass = info.mode === "favicon" ? " link-icon--favicon" : "";
      const aria = title + (sub ? " — " + sub : "") + (isExternal(url) ? " (opens in a new tab)" : "");

      return (
        '<article class="link-card" style="--brand:' + esc(info.color) + '">' +
        '<a class="card-hit" href="' + esc(url) + '"' + target + ' aria-label="' + esc(aria) + '"></a>' +
        '<span class="link-icon' + faviconClass + '" aria-hidden="true">' +
        '<img src="' + esc(info.src) + '" alt="" width="20" height="20" loading="eager" decoding="async" referrerpolicy="no-referrer" data-fallback="' + esc(info.fallback || "") + '">' +
        '<span class="link-icon__letter">' + esc(info.letter) + "</span>" +
        "</span>" +
        '<span class="link-card__body">' +
        '<span class="link-card__title">' + esc(title) + "</span>" +
        '<span class="link-card__sub">' + esc(sub) + "</span>" +
        "</span>" +
        '<span class="link-card__actions">' +
        '<span class="link-arrow">' + svgIcon("arrow") + "</span>" +
        '<button class="copy-btn" type="button" data-copy="' + esc(url) + '" aria-label="Copy ' + esc(title) + ' link" title="Copy link">' + svgIcon("copy") + "</button>" +
        "</span>" +
        "</article>"
      );
    }).join("");

    bindImageFallbacks(container);

    container.addEventListener("click", async (event) => {
      const btn = event.target.closest(".copy-btn");
      if (!btn) return;
      event.preventDefault();
      event.stopPropagation();
      const ok = await copyText(btn.dataset.copy || "");
      if (!ok) {
        toast("Couldn't copy link");
        return;
      }
      const prev = btn.innerHTML;
      btn.classList.add("is-copied");
      btn.innerHTML = svgIcon("check");
      window.clearTimeout(Number(btn.dataset.timer || 0));
      btn.dataset.timer = String(window.setTimeout(() => {
        btn.classList.remove("is-copied");
        btn.innerHTML = prev;
      }, 1200));
      toast("Link copied");
    });
  }

  function initPWA() {
    if ("serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch(() => {});
      });
    }
  }

  function boot() {
    initProfile();
    initClock();
    renderLinks();
    initPWA();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
