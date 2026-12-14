/* ============================================================================
   ██  EDIT THIS FILE TO CHANGE YOUR PAGE  ██
   ----------------------------------------------------------------------------
   Everything on the site comes from this one object.
   Add a link by dropping a new object into the `links` array below.

   THE 10-SECOND VERSION
   ---------------------
   { url: "https://example.com" }

   That's it. The title, icon, color and tag are all figured out for you.

   THE FULL VERSION
   ----------------
   {
     url:         "https://github.com/you",     // required
     title:       "GitHub",                     // optional, auto-detected
     description: "code & open source",         // optional
     tag:         "code",                       // optional, groups the filters
     brand:       "github",                     // optional, forces a brand icon
     icon:        "https://.../icon.png",       // optional, custom image
     color:       "#8b5cf6",                    // optional, icon tile color
     featured:    true,                         // optional, spans both columns
     badge:       "new"                         // optional, little pill
   }

   ICONS
   -----
   Known sites get their official brand glyph automatically (GitHub, X,
   Instagram, Spotify, Letterboxd, MAL, WhatsApp...). Anything unknown gets
   the site's real favicon. If that fails too, a letter tile is used.
   You can always override with `brand` or `icon`.

   TIP: the order of the array is the order on the page.
   ========================================================================== */

window.SITE = {
  profile: {
    name: "gabriel",
    handle: "@cauzinnn",
    avatar: "assets/img/avatar.jpg",
    bio: "Films, code and a little bit of noise. Welcome to my corner of the internet — everything worth clicking lives here.",
    location: "Rio de Janeiro, Brazil",
    timezone: "America/Sao_Paulo", // used for the live clock + greeting
    statuses: [
      "probably watching a movie",
      "shipping something weird",
      "listening to bossa nova",
      "open to good collabs",
    ],
    // Add an email to show a mail icon next to your socials:
    email: "",
  },

  appearance: {
    accent: "violet", // violet | cyan | lime | pink | amber | blue
    theme: "auto",    // auto | dark | light
    view: "grid",     // grid | list
  },

  /* Small round icon row under the bio. `brand` can be any key from
     https://simpleicons.org — unknown brands fall back to the favicon. */
  socials: [
    { brand: "github", url: "https://github.com/cauzinnn", label: "GitHub" },
    { brand: "x", url: "https://x.com/_nobre___", label: "X" },
    { brand: "letterboxd", url: "https://letterboxd.com/cauzinn/", label: "Letterboxd" },
    { brand: "myanimelist", url: "https://myanimelist.net/profile/_Arch___", label: "MyAnimeList" },
    { brand: "whatsapp", url: "https://wa.me/5521975432887", label: "WhatsApp" },
  ],

  /* --------------------------------------------------------------------------
     THE LINKS
     -------------------------------------------------------------------------- */
  links: [
    {
      url: "https://github.com/cauzinnn",
      title: "GitHub",
      description: "code, side projects & open source",
      tag: "code",
      brand: "github",
      featured: true,
    },
    {
      url: "https://b.gpnobre.com",
      title: "raw input",
      description: "notes, routines & favourite things",
      tag: "personal",
      badge: "blog",
      icon: "https://b.gpnobre.com/favicon.ico",
    },
    {
      url: "https://letterboxd.com/cauzinn/",
      title: "Letterboxd",
      description: "films, lists & a very long watchlist",
      tag: "films",
      brand: "letterboxd",
    },
    {
      url: "https://myanimelist.net/profile/_Arch___",
      title: "MyAnimeList",
      description: "anime, manga & ratings",
      tag: "anime",
      brand: "myanimelist",
    },
    {
      url: "https://www.youtube.com/@Arch___",
      title: "YouTube",
      description: "videos, edits & the occasional upload",
      tag: "video",
      brand: "youtube",
    },
    {
      url: "https://open.spotify.com/user/nobre",
      title: "Spotify",
      description: "playlists & current rotation",
      tag: "music",
      brand: "spotify",
    },
    {
      url: "https://steamcommunity.com/id/papibaquigrafo",
      title: "Steam",
      description: "games, achievements & backlog",
      tag: "games",
      brand: "steam",
    },
    {
      url: "https://www.roblox.com/users/2807037422/profile",
      title: "Roblox",
      description: "blocks, chaos & side quests",
      tag: "games",
      brand: "roblox",
    },
    {
      url: "https://tracker.gg/valorant/profile/riot/NOBRE%23BUF/overview",
      title: "NOBRE#BUF",
      description: "valorant — my riot id",
      tag: "games",
      brand: "riotgames",
    },
    {
      url: "https://x.com/_nobre___",
      title: "X / Twitter",
      description: "thoughts, mostly at night",
      tag: "social",
      brand: "x",
    },
    {
      url: "https://wa.me/5521975432887",
      title: "WhatsApp",
      description: "say hi — I don't bite",
      tag: "chat",
      brand: "whatsapp",
      badge: "say hi",
    },
  ],

  footer: {
    note: "hand-coded · no trackers · no cookies",
  },
};
