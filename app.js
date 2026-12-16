/* BobbleShelf — renders shelves.json into switchable shelves of SVG bobbleheads. */
(function () {
  "use strict";

  /* ---------------- deterministic palettes from a handle ---------------- */

  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h;
  }
  function pick(arr, h, salt) { return arr[(h + (salt || 0)) % arr.length]; }

  /* Abstract toy-line colors only: deliberately no human skin tones or hair
     colors, so a figure never implies anything about a real person's appearance. */
  var HEADS = [
    "#9fd6b4", "#8fc3e8", "#b9a7e6", "#f2b56b", "#f28d8d",
    "#6fd0c6", "#e6c86e", "#f2a0c4", "#a9b8d6", "#c6dd8a"
  ];
  var TOPS = [
    "#2e6f6a", "#4a5a8a", "#8a4a2a", "#54336b", "#a34a63",
    "#3d5a36", "#7a5a1f", "#444a58", "#2a6a58", "#6b3b2a"
  ];
  var SHIRTS = [
    ["#3f7fb5", "#2b5c8a"], ["#c0504d", "#8f3230"], ["#4f9d6b", "#356f4b"],
    ["#d98e2b", "#a56418"], ["#7a5ba6", "#543d7a"], ["#4a4a52", "#303038"],
    ["#2f8f86", "#1e635d"], ["#b56a9a", "#8a4a74"], ["#5d7896", "#3f5570"]
  ];

  /* ---------------- svg pieces ---------------- */

  var SPRING_SVG =
    '<svg class="spring" viewBox="0 0 22 18" aria-hidden="true" focusable="false">' +
    '<path d="M4 2 L18 4 L4 7 L18 10 L4 13 L18 16" fill="none" stroke="#4a4a52" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M4 2 L18 4 L4 7 L18 10 L4 13 L18 16" fill="none" stroke="#d7dde3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    "</svg>";

  function headgearShape(style, color) {
    switch (style) {
      case 0: /* swoop */
        return '<path d="M18 48 Q20 12 55 10 Q92 12 94 48 Q80 30 62 26 Q50 40 30 36 Q22 42 18 48 Z" fill="' + color + '" stroke="rgba(0,0,0,0.18)" stroke-width="1.5"/>';
      case 1: /* curls */
        return '<circle cx="32" cy="24" r="13" fill="' + color + '"/><circle cx="55" cy="17" r="14" fill="' + color + '"/>' +
               '<circle cx="78" cy="24" r="13" fill="' + color + '"/><circle cx="44" cy="33" r="9" fill="' + color + '"/>' +
               '<circle cx="66" cy="33" r="9" fill="' + color + '"/>';
      case 2: /* sleek dome with side tufts */
        return '<path d="M16 52 Q14 40 22 38 L22 52 Z" fill="' + color + '"/>' +
               '<path d="M94 52 Q96 40 88 38 L88 52 Z" fill="' + color + '"/>';
      case 3: /* cap */
        return '<path d="M16 46 Q18 12 55 10 Q92 12 94 46 Z" fill="' + color + '"/>' +
               '<path d="M10 46 Q10 40 20 40 L94 40 Q104 40 104 47 Q80 52 40 52 L10 52 Z" fill="' + shade(color) + '"/>' +
               '<circle cx="55" cy="10" r="4" fill="' + shade(color) + '"/>';
      case 4: /* top knot */
        return '<circle cx="55" cy="9" r="10" fill="' + color + '"/>' +
               '<path d="M18 50 Q22 16 55 14 Q88 16 92 50 Q80 34 55 34 Q30 34 18 50 Z" fill="' + color + '"/>';
      default: /* side fringe */
        return '<path d="M14 60 Q12 10 55 8 Q98 10 96 60 L84 58 Q86 30 74 26 Q55 20 36 26 Q24 30 26 58 Z" fill="' + color + '"/>';
    }
  }

  function shade(hex) {
    /* cheap darker variant for accents */
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, ((n >> 16) & 255) - 45);
    var g = Math.max(0, ((n >> 8) & 255) - 45);
    var b = Math.max(0, (n & 255) - 45);
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function femaleHeadSVG(h) {
    var headColor = pick(HEADS, h, 1);
    var topColor  = pick(TOPS,  h, 2 + 1 + ((h >> 4) % 3));
    var style = (h >> 3) % 4;
    var mouth = (h >> 5) % 3;
    var mouthPath = mouth === 0
      ? '<path d="M44 67 Q55 79 66 67" fill="none" stroke="#c04470" stroke-width="2.8" stroke-linecap="round"/>'
      : mouth === 1
        ? '<path d="M43 66 Q55 80 67 66 Z" fill="#c04470"/>'
        : '<path d="M46 68 Q50 73 55 68 Q60 73 64 68" fill="none" stroke="#c04470" stroke-width="2.4" stroke-linecap="round"/>';

    return (
      '<svg viewBox="0 0 110 108" width="110" height="108" aria-hidden="true" focusable="false">' +
      /* headgear drawn first so head sits on top of it */
      femaleHeadgear(style, topColor) +
      /* head — slightly taller ellipse */
      '<ellipse cx="55" cy="57" rx="39" ry="41" fill="' + headColor + '" stroke="rgba(0,0,0,0.25)" stroke-width="2.5"/>' +
      /* subtle chin shadow */
      '<ellipse cx="55" cy="74" rx="26" ry="12" fill="rgba(0,0,0,0.06)"/>' +
      /* eye whites — rounder, bigger */
      '<ellipse cx="41" cy="53" rx="8.5" ry="8.5" fill="#ffffff" stroke="rgba(0,0,0,0.2)" stroke-width="1.2"/>' +
      '<ellipse cx="69" cy="53" rx="8.5" ry="8.5" fill="#ffffff" stroke="rgba(0,0,0,0.2)" stroke-width="1.2"/>' +
      /* irises — round, full circles */
      '<circle cx="41" cy="54" r="5.2" fill="#2b2b44"/>' +
      '<circle cx="69" cy="54" r="5.2" fill="#2b2b44"/>' +
      /* highlights */
      '<circle cx="43" cy="52" r="1.6" fill="#ffffff"/>' +
      '<circle cx="71" cy="52" r="1.6" fill="#ffffff"/>' +
      /* upper lash band — thick dark arc just above eye */
      '<path d="M32.5 48 Q41 43.5 49.5 48" fill="none" stroke="#1a1a2a" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M60.5 48 Q69 43.5 77.5 48" fill="none" stroke="#1a1a2a" stroke-width="3" stroke-linecap="round"/>' +
      /* individual lash spikes — short, fine */
      '<line x1="34" y1="47.5" x2="32" y2="44" stroke="#1a1a2a" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="38" y1="45.2" x2="37" y2="42" stroke="#1a1a2a" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="41" y1="44.5" x2="41" y2="41.5" stroke="#1a1a2a" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="44" y1="45.2" x2="45" y2="42" stroke="#1a1a2a" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="48" y1="47.5" x2="50" y2="44.5" stroke="#1a1a2a" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="62" y1="47.5" x2="60" y2="44.5" stroke="#1a1a2a" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="66" y1="45.2" x2="65" y2="42" stroke="#1a1a2a" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="69" y1="44.5" x2="69" y2="41.5" stroke="#1a1a2a" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="72" y1="45.2" x2="73" y2="42" stroke="#1a1a2a" stroke-width="1.4" stroke-linecap="round"/>' +
      '<line x1="76" y1="47.5" x2="78" y2="44" stroke="#1a1a2a" stroke-width="1.4" stroke-linecap="round"/>' +
      /* eyebrows — thin, arched, high */
      '<path d="M33 41 Q41 36.5 49 40" fill="none" stroke="#3a2a1a" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M61 40 Q69 36.5 77 41" fill="none" stroke="#3a2a1a" stroke-width="1.5" stroke-linecap="round"/>' +
      /* rosy cheeks */
      '<ellipse cx="29" cy="64" rx="8" ry="5" fill="rgba(240,110,140,0.32)"/>' +
      '<ellipse cx="81" cy="64" rx="8" ry="5" fill="rgba(240,110,140,0.32)"/>' +
      /* tiny nose */
      '<path d="M52 63 Q55 66 58 63" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="1.5" stroke-linecap="round"/>' +
      mouthPath +
      "</svg>"
    );
  }

  function femaleHeadgear(style, color) {
    var dk = shade(color);
    switch (style) {
      case 0: /* high ponytail — hair band + tail clearly above head */
        return (
          /* hair mass on top */
          '<path d="M20 54 Q22 10 55 8 Q88 10 90 54 Q76 30 55 28 Q34 30 20 54 Z" fill="' + color + '" stroke="rgba(0,0,0,0.35)" stroke-width="2"/>' +
          /* tail stalk */
          '<rect x="50" y="2" width="10" height="26" rx="5" fill="' + color + '" stroke="rgba(0,0,0,0.35)" stroke-width="1.5"/>' +
          /* tail puff */
          '<ellipse cx="55" cy="4" rx="11" ry="9" fill="' + color + '" stroke="rgba(0,0,0,0.35)" stroke-width="2"/>' +
          /* hair tie band */
          '<rect x="49" y="22" width="12" height="6" rx="3" fill="' + dk + '" stroke="rgba(0,0,0,0.4)" stroke-width="1.2"/>'
        );
      case 1: /* bun with bow — large bun, clear bow loops */
        return (
          '<path d="M20 54 Q22 10 55 8 Q88 10 90 54 Q76 30 55 28 Q34 30 20 54 Z" fill="' + color + '" stroke="rgba(0,0,0,0.35)" stroke-width="2"/>' +
          /* bun circle */
          '<circle cx="55" cy="8" r="13" fill="' + color + '" stroke="rgba(0,0,0,0.35)" stroke-width="2"/>' +
          /* bow left loop */
          '<ellipse cx="43" cy="8" rx="9" ry="6" fill="' + dk + '" stroke="rgba(0,0,0,0.4)" stroke-width="1.5" transform="rotate(-20 43 8)"/>' +
          /* bow right loop */
          '<ellipse cx="67" cy="8" rx="9" ry="6" fill="' + dk + '" stroke="rgba(0,0,0,0.4)" stroke-width="1.5" transform="rotate(20 67 8)"/>' +
          /* bow knot */
          '<circle cx="55" cy="8" r="4" fill="' + dk + '" stroke="rgba(0,0,0,0.4)" stroke-width="1.2"/>'
        );
      case 2: /* side sweep — voluminous one-side drape */
        return (
          '<path d="M14 60 Q10 6 55 5 Q96 6 97 52 L85 48 Q84 20 68 16 Q55 12 38 18 Q22 24 20 52 Z" fill="' + color + '" stroke="rgba(0,0,0,0.35)" stroke-width="2"/>' +
          /* swept side volume */
          '<path d="M14 60 Q8 72 18 70 Q14 56 20 52 Z" fill="' + dk + '" stroke="rgba(0,0,0,0.3)" stroke-width="1.2"/>' +
          /* highlight wave */
          '<path d="M22 30 Q35 18 55 16" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2.5" stroke-linecap="round"/>'
        );
      default: /* wavy shoulder-length — wide with wave detail */
        return (
          '<path d="M10 65 Q8 5 55 4 Q102 5 100 65 L90 62 Q92 26 76 18 Q55 12 34 18 Q18 26 20 62 Z" fill="' + color + '" stroke="rgba(0,0,0,0.35)" stroke-width="2"/>' +
          /* left wave tail */
          '<path d="M10 65 Q8 80 16 76 Q12 62 20 62 Z" fill="' + dk + '" stroke="rgba(0,0,0,0.3)" stroke-width="1.2"/>' +
          /* right wave tail */
          '<path d="M100 65 Q102 80 94 76 Q98 62 90 62 Z" fill="' + dk + '" stroke="rgba(0,0,0,0.3)" stroke-width="1.2"/>' +
          /* wave highlight lines */
          '<path d="M22 36 Q35 22 55 18" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path d="M20 50 Q28 42 40 38" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="2" stroke-linecap="round"/>'
        );
    }
  }

  function headSVG(h) {
    var headColor = pick(HEADS, h, 1);
    var topColor = pick(TOPS, h, 2 + 1 + ((h >> 4) % 3)); /* always differs from the head pick */
    var style = (h >> 3) % 6;
    var mouth = ((h >> 5) % 3);
    var mouthPath = mouth === 0
      ? '<path d="M44 66 Q55 76 66 66" fill="none" stroke="#7c3b2a" stroke-width="3" stroke-linecap="round"/>'
      : mouth === 1
        ? '<path d="M43 64 Q55 78 67 64 Z" fill="#7c3b2a"/>'
        : '<path d="M46 67 Q50 71 55 67 Q60 71 64 67" fill="none" stroke="#7c3b2a" stroke-width="2.6" stroke-linecap="round"/>';
    return (
      '<svg viewBox="0 0 110 100" width="110" height="100" aria-hidden="true" focusable="false">' +
      headgearShape(style, topColor) +
      '<circle cx="55" cy="55" r="40" fill="' + headColor + '" stroke="rgba(0,0,0,0.22)" stroke-width="2"/>' +
      '<ellipse cx="55" cy="72" rx="30" ry="18" fill="rgba(0,0,0,0.05)"/>' +
      '<circle cx="42" cy="52" r="6.5" fill="#ffffff" stroke="rgba(0,0,0,0.25)" stroke-width="1"/>' +
      '<circle cx="68" cy="52" r="6.5" fill="#ffffff" stroke="rgba(0,0,0,0.25)" stroke-width="1"/>' +
      '<circle cx="43.5" cy="53" r="3" fill="#2b2b33"/><circle cx="69.5" cy="53" r="3" fill="#2b2b33"/>' +
      '<circle cx="44.6" cy="52" r="1" fill="#fff"/><circle cx="70.6" cy="52" r="1" fill="#fff"/>' +
      '<path d="M36 42 Q42 38 48 41" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M62 41 Q68 38 74 42" fill="none" stroke="rgba(0,0,0,0.45)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="32" cy="62" rx="6" ry="3.5" fill="rgba(230,110,110,0.35)"/>' +
      '<ellipse cx="78" cy="62" rx="6" ry="3.5" fill="rgba(230,110,110,0.35)"/>' +
      mouthPath +
      "</svg>"
    );
  }

  function initialsOf(name) {
    var parts = name.trim().split(/\s+/).filter(Boolean);
    var a = parts[0] ? parts[0][0] : "?";
    var b = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (a + b).toUpperCase();
  }

  var uid = 0;
  function bodySVG(name, h) {
    var shirt = pick(SHIRTS, h, 3);
    var initials = initialsOf(name);
    var gid = "shirt-" + (++uid);
    return (
      '<svg viewBox="0 0 90 74" width="76" height="62" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + shirt[0] + '"/><stop offset="1" stop-color="' + shirt[1] + '"/>' +
      "</linearGradient></defs>" +
      /* arms */
      '<rect x="4" y="18" width="12" height="30" rx="6" fill="' + shirt[1] + '" stroke="rgba(0,0,0,0.25)"/>' +
      '<rect x="74" y="18" width="12" height="30" rx="6" fill="' + shirt[1] + '" stroke="rgba(0,0,0,0.25)"/>' +
      '<circle cx="10" cy="48" r="5.5" fill="#fdf3e3"/><circle cx="80" cy="48" r="5.5" fill="#fdf3e3"/>' +
      /* torso */
      '<path d="M14 12 Q45 4 76 12 L78 54 Q45 60 12 54 Z" fill="url(#' + gid + ')" stroke="rgba(0,0,0,0.3)" stroke-width="2"/>' +
      '<path d="M36 8 L45 18 L54 8" fill="none" stroke="' + shade(shirt[0]) + '" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="45" cy="34" r="12" fill="rgba(255,255,255,0.85)" stroke="rgba(0,0,0,0.25)" stroke-width="1.5"/>' +
      '<text x="45" y="39" text-anchor="middle" font-family="Trebuchet MS, Verdana, sans-serif" font-size="11" font-weight="bold" fill="' + shirt[1] + '">' + initials + "</text>" +
      /* bobble base */
      '<rect x="16" y="58" width="58" height="12" rx="5" fill="#4a2f18" stroke="#2c1a0b" stroke-width="1.5"/>' +
      "</svg>"
    );
  }

  /* ---------------- feature: visit counter (localStorage) ---------------- */

  var VISITS_KEY = "bobbleshelf_visits";

  function loadVisits() {
    try { return JSON.parse(localStorage.getItem(VISITS_KEY) || "{}"); }
    catch (e) { return {}; }
  }

  function saveVisits(v) {
    try { localStorage.setItem(VISITS_KEY, JSON.stringify(v)); } catch (e) {}
  }

  function incrementVisit(handle) {
    var v = loadVisits();
    v[handle] = (v[handle] || 0) + 1;
    saveVisits(v);
    return v[handle];
  }

  function visitBadgeHTML(handle) {
    var count = (loadVisits()[handle] || 0);
    if (count === 0) return '';
    var icon = count >= 10 ? '⭐' : count >= 5 ? '🔥' : '';
    return (
      '<span class="visit-badge" aria-label="' + count + ' visit' + (count === 1 ? '' : 's') + '">' +
      (icon ? icon + ' ' : '') + count +
      '</span>'
    );
  }

  function refreshBadge(btn) {
    var handle = btn.dataset.handle;
    var nameplate = btn.querySelector('.nameplate');
    if (!nameplate || !handle) return;
    var old = nameplate.querySelector('.visit-badge');
    if (old) old.remove();
    var html = visitBadgeHTML(handle);
    if (html) nameplate.insertAdjacentHTML('beforeend', html);
  }

  /* ---------------- feature: day / night toggle ---------------- */

  var nightMode = false;

  function loadNightMode() {
    try { return localStorage.getItem('bobbleshelf_night') === '1'; }
    catch (e) { return false; }
  }

  function saveNightMode(val) {
    try { localStorage.setItem('bobbleshelf_night', val ? '1' : '0'); } catch (e) {}
  }

  function applyNightMode(val) {
    nightMode = val;
    document.documentElement.classList.toggle('night', val);
    var btn = document.getElementById('nightToggle');
    if (btn) {
      btn.textContent = val ? '☀️' : '🌙';
      btn.setAttribute('aria-label', val ? 'Switch to day mode' : 'Switch to night mode');
      btn.setAttribute('aria-pressed', String(val));
    }
    saveNightMode(val);
  }

  function initNightToggle() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'nightToggle';
    btn.className = 'night-toggle';
    btn.setAttribute('aria-pressed', 'false');
    document.querySelector('.masthead').appendChild(btn);
    btn.addEventListener('click', function () { applyNightMode(!nightMode); });
    applyNightMode(loadNightMode());
  }

  /* ---------------- easter egg: Marshall's golden bobblehead ---------------- */

  var GOLDEN_SPRING =
    '<svg class="spring" viewBox="0 0 22 18" aria-hidden="true" focusable="false">' +
    '<path d="M4 2 L18 4 L4 7 L18 10 L4 13 L18 16" fill="none" stroke="#8a6414" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M4 2 L18 4 L4 7 L18 10 L4 13 L18 16" fill="none" stroke="#f5d060" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    "</svg>";

  function goldenHeadSVG() {
    return (
      '<svg viewBox="0 0 110 110" width="110" height="110" aria-hidden="true" focusable="false">' +
      /* halo */
      '<defs>' +
      '<radialGradient id="halo-glow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#ffe97a" stop-opacity="0.9"/>' +
      '<stop offset="100%" stop-color="#f5a800" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="head-gold" x1="0" y1="0" x2="0.4" y2="1">' +
      '<stop offset="0%" stop-color="#ffe57a"/>' +
      '<stop offset="45%" stop-color="#f5c518"/>' +
      '<stop offset="100%" stop-color="#b8860b"/>' +
      '</linearGradient>' +
      '<linearGradient id="crown-gold" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#fff4a0"/>' +
      '<stop offset="100%" stop-color="#c8960a"/>' +
      '</linearGradient>' +
      '</defs>' +
      /* outer glow */
      '<circle cx="55" cy="58" r="46" fill="url(#halo-glow)"/>' +
      /* crown */
      '<path d="M22 42 L30 20 L42 36 L55 14 L68 36 L80 20 L88 42 Z" fill="url(#crown-gold)" stroke="#8a6414" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<circle cx="55" cy="14" r="4.5" fill="#ff4444"/>' +
      '<circle cx="30" cy="20" r="3.5" fill="#44aaff"/>' +
      '<circle cx="80" cy="20" r="3.5" fill="#44aaff"/>' +
      /* head */
      '<circle cx="55" cy="58" r="40" fill="url(#head-gold)" stroke="#8a6414" stroke-width="2"/>' +
      /* shine streak */
      '<ellipse cx="40" cy="44" rx="9" ry="5" fill="rgba(255,255,255,0.35)" transform="rotate(-30 40 44)"/>' +
      /* eyes */
      '<circle cx="42" cy="55" r="6.5" fill="#ffffff" stroke="rgba(0,0,0,0.25)" stroke-width="1"/>' +
      '<circle cx="68" cy="55" r="6.5" fill="#ffffff" stroke="rgba(0,0,0,0.25)" stroke-width="1"/>' +
      '<circle cx="43.5" cy="56" r="3" fill="#2b2b33"/><circle cx="69.5" cy="56" r="3" fill="#2b2b33"/>' +
      '<circle cx="44.6" cy="55" r="1" fill="#fff"/><circle cx="70.6" cy="55" r="1" fill="#fff"/>' +
      /* star eyes sparkle */
      '<circle cx="38" cy="50" r="1.2" fill="#ffe040"/><circle cx="73" cy="50" r="1.2" fill="#ffe040"/>' +
      /* brows */
      '<path d="M36 45 Q42 41 48 44" fill="none" stroke="rgba(0,0,0,0.5)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M62 44 Q68 41 74 45" fill="none" stroke="rgba(0,0,0,0.5)" stroke-width="2.4" stroke-linecap="round"/>' +
      /* cheeks */
      '<ellipse cx="32" cy="65" rx="6" ry="3.5" fill="rgba(255,180,60,0.4)"/>' +
      '<ellipse cx="78" cy="65" rx="6" ry="3.5" fill="rgba(255,180,60,0.4)"/>' +
      /* big grin */
      '<path d="M40 70 Q55 84 70 70" fill="none" stroke="#7c3b2a" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M40 70 Q55 84 70 70 L67 70 Q55 80 43 70 Z" fill="rgba(255,255,255,0.7)"/>' +
      "</svg>"
    );
  }

  function goldenBodySVG() {
    return (
      '<svg viewBox="0 0 90 74" width="76" height="62" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<linearGradient id="cape-gold" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#ffe57a"/>' +
      '<stop offset="100%" stop-color="#b8860b"/>' +
      '</linearGradient>' +
      '<linearGradient id="suit-gold" x1="0" y1="0" x2="0.3" y2="1">' +
      '<stop offset="0%" stop-color="#f5c518"/>' +
      '<stop offset="100%" stop-color="#8a6414"/>' +
      '</linearGradient>' +
      '</defs>' +
      /* cape behind */
      '<path d="M8 10 Q45 2 82 10 L88 68 Q45 78 2 68 Z" fill="url(#cape-gold)" stroke="#8a6414" stroke-width="1.5" opacity="0.85"/>' +
      /* arms */
      '<rect x="4" y="18" width="12" height="30" rx="6" fill="#c8960a" stroke="#8a6414" stroke-width="1.5"/>' +
      '<rect x="74" y="18" width="12" height="30" rx="6" fill="#c8960a" stroke="#8a6414" stroke-width="1.5"/>' +
      '<circle cx="10" cy="48" r="5.5" fill="#ffe57a"/><circle cx="80" cy="48" r="5.5" fill="#ffe57a"/>' +
      /* torso */
      '<path d="M14 12 Q45 4 76 12 L78 54 Q45 60 12 54 Z" fill="url(#suit-gold)" stroke="#8a6414" stroke-width="2"/>' +
      /* star badge */
      '<path d="M55 22 L57.4 29.2 L65 29.2 L59 33.8 L61.4 41 L55 36.4 L48.6 41 L51 33.8 L45 29.2 L52.6 29.2 Z" fill="#fff4a0" stroke="#c8960a" stroke-width="1"/>' +
      /* MH initials */
      '<text x="55" y="55" text-anchor="middle" font-family="Trebuchet MS, Verdana, sans-serif" font-size="10" font-weight="bold" fill="#fff4a0">MH</text>' +
      /* base */
      '<rect x="16" y="58" width="58" height="12" rx="5" fill="#6b4a14" stroke="#3d2a08" stroke-width="1.5"/>' +
      '<text x="45" y="68" text-anchor="middle" font-family="Trebuchet MS, Verdana, sans-serif" font-size="6.5" fill="#ffe57a">SHELF MASTER</text>' +
      "</svg>"
    );
  }

  function goldenFigureHTML() {
    var person = { name: "Marshall Haymond", handle: "MarshallHaymond" };
    var label = "Open the X profile of Marshall Haymond (@MarshallHaymond) — the Shelf Master";
    return (
      '<button type="button" class="bobble bobble--golden" data-url="https://x.com/MarshallHaymond" aria-label="' + escapeAttr(label) + '">' +
      '<span class="figure">' +
      '<span class="head-wrap" style="animation-duration:2.1s">' + goldenHeadSVG() + '</span>' +
      GOLDEN_SPRING +
      '<span class="body-wrap">' + goldenBodySVG() + '</span>' +
      '</span>' +
      '<span class="plank plank--golden" aria-hidden="true"></span>' +
      '<span class="nameplate nameplate--golden">' +
      '<span class="p-name">Marshall Haymond</span>' +
      '<span class="p-handle">@MarshallHaymond</span>' +
      '</span>' +
      '</button>'
    );
  }

  /* fanfare: ascending arpeggio + shimmer */
  function playFanfare() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var notes = [523, 659, 784, 1047]; /* C5 E5 G5 C6 */
      notes.forEach(function (freq, i) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        var t = audioCtx.currentTime + i * 0.13;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.22, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.4);
      });
    } catch (e) { /* silent fallback */ }
  }

  /* toast notification */
  function showKonamiToast() {
    var existing = document.getElementById("konami-toast");
    if (existing) existing.remove();
    var toast = document.createElement("div");
    toast.id = "konami-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.innerHTML = "👑 <strong>Konami code unlocked!</strong> The Shelf Master has entered the building.";
    document.body.appendChild(toast);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { toast.classList.add("konami-toast--show"); });
    });
    setTimeout(function () {
      toast.classList.remove("konami-toast--show");
      setTimeout(function () { toast.remove(); }, 500);
    }, 3800);
  }

  /* Konami code listener — fires once, then unlocks permanently */
  var KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  var konamiPos = 0;
  var konamiUnlocked = false;

  function initKonami() {
    document.addEventListener("keydown", function (e) {
      if (konamiUnlocked) return;
      if (e.key === KONAMI[konamiPos]) {
        konamiPos++;
        if (konamiPos === KONAMI.length) {
          konamiUnlocked = true;
          konamiPos = 0;
          unlockEasterEgg();
        }
      } else {
        konamiPos = e.key === KONAMI[0] ? 1 : 0;
      }
    });
  }

  function unlockEasterEgg() {
    playFanfare();
    showKonamiToast();

    /* build the secret shelf panel + tab */
    var idx = shelves.length;
    var secretShelf = { name: "👑 Shelf Master", _secret: true };
    shelves.push(secretShelf);

    var tab = document.createElement("button");
    tab.type = "button";
    tab.className = "tab tab--golden";
    tab.setAttribute("role", "tab");
    tab.id = "tab-" + idx;
    tab.setAttribute("aria-controls", "panel-" + idx);
    tab.setAttribute("aria-selected", "false");
    tab.tabIndex = -1;
    tab.textContent = "👑 Shelf Master";
    tab.addEventListener("click", function () { select(idx); });
    tabsEl.appendChild(tab);

    var panel = document.createElement("section");
    panel.className = "shelf-panel shelf-panel--golden";
    panel.id = "panel-" + idx;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", "tab-" + idx);
    panel.innerHTML = '<div class="figures figures--golden">' + goldenFigureHTML() + '</div>';
    track.appendChild(panel);

    /* update arrow states now there's a new panel */
    nextBtn.disabled = false;

    /* slide to it */
    setTimeout(function () { select(idx); }, 200);
  }

  /* ---------------- figure markup ---------------- */

  function figureHTML(person, index) {
    var h = hash(person.handle.toLowerCase() + "|" + person.name);
    var label = "Open the X profile of " + person.name + " (@" + person.handle + ")";
    var delay = -((h % 26) / 10).toFixed(2);
    var dur = (2.3 + ((h >> 7) % 12) / 10).toFixed(2);
    var head = person.female ? femaleHeadSVG(h) : headSVG(h);
    return (
      '<button type="button" class="bobble" data-url="https://x.com/' + encodeURIComponent(person.handle) + '" data-handle="' + escapeAttr(person.handle) + '" aria-label="' + escapeAttr(label) + '">' +
      '<span class="figure">' +
      '<span class="head-wrap" style="animation-delay:' + delay + 's; animation-duration:' + dur + 's">' + head + "</span>" +
      SPRING_SVG +
      '<span class="body-wrap">' + bodySVG(person.name, h) + "</span>" +
      "</span>" +
      '<span class="plank" aria-hidden="true"></span>' +
      '<span class="nameplate">' +
      '<span class="p-name">' + escapeHTML(person.name) + "</span>" +
      '<span class="p-handle">@' + escapeHTML(person.handle) + "</span>" +
      visitBadgeHTML(person.handle) +
      "</span>" +
      "</button>"
    );
  }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function escapeAttr(s) { return escapeHTML(s); }

  /* ---------------- boing sound (WebAudio, no assets) ---------------- */

  var audioCtx = null;
  function playBoing() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.setValueCurveAtTime(
        new Float32Array([300, 240, 150, 120, 175, 90, 70, 55]), t, 0.5
      );
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    } catch (e) { /* audio is a garnish; never block the link */ }
  }

  /* ---------------- shelf switching ---------------- */

  var shelves = [];
  var current = 0;
  var track, tabsEl, prevBtn, nextBtn;

  function select(i) {
    current = Math.max(0, Math.min(shelves.length - 1, i));
    track.style.transform = "translateX(-" + current * 100 + "%)";
    Array.prototype.forEach.call(tabsEl.children, function (tab, idx) {
      tab.setAttribute("aria-selected", idx === current ? "true" : "false");
      tab.tabIndex = idx === current ? 0 : -1;
    });
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === shelves.length - 1;
  }

  function render(shelfData) {
    shelves = shelfData;
    shelves.forEach(function (shelf, i) {
      var tab = document.createElement("button");
      tab.type = "button";
      tab.className = "tab";
      tab.setAttribute("role", "tab");
      tab.id = "tab-" + i;
      tab.setAttribute("aria-controls", "panel-" + i);
      tab.textContent = shelf.name;
      tab.addEventListener("click", function () { select(i); });
      tabsEl.appendChild(tab);

      var panel = document.createElement("section");
      panel.className = "shelf-panel";
      panel.id = "panel-" + i;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", "tab-" + i);
      panel.innerHTML =
        '<div class="figures">' +
        shelf.people.map(figureHTML).join("") +
        "</div>";
      track.appendChild(panel);
    });

    prevBtn.addEventListener("click", function () { select(current - 1); });
    nextBtn.addEventListener("click", function () { select(current + 1); });

    tabsEl.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { select(current + 1); tabsEl.children[current].focus(); e.preventDefault(); }
      if (e.key === "ArrowLeft") { select(current - 1); tabsEl.children[current].focus(); e.preventDefault(); }
    });

    select(0);
  }

  /* ---------------- wiring ---------------- */

  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".bobble") : null;
    if (!btn) return;
    if (btn.dataset.opening === "1") { e.preventDefault(); return; }
    btn.dataset.opening = "1";
    e.preventDefault();
    var figure = btn.querySelector(".figure");
    figure.classList.remove("wobble");
    void figure.offsetWidth; /* restart animation */
    figure.classList.add("wobble");
    playBoing();
    /* increment visit count and refresh badge immediately */
    if (btn.dataset.handle) {
      incrementVisit(btn.dataset.handle);
      refreshBadge(btn);
    }
    window.setTimeout(function () {
      window.open(btn.dataset.url, "_blank", "noopener");
      btn.dataset.opening = "0";
    }, 780);
  });

  document.addEventListener("DOMContentLoaded", function () {
    track = document.getElementById("track");
    tabsEl = document.getElementById("tabs");
    prevBtn = document.getElementById("prevBtn");
    nextBtn = document.getElementById("nextBtn");

    fetch("shelves.json")
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) { render(data); initKonami(); initNightToggle(); })
      .catch(function () {
        track.innerHTML =
          '<p class="error">Could not load shelves.json. Serve this folder with a static server (or visit the GitHub Pages URL) instead of opening the file directly.</p>';
      });
  });
})();
