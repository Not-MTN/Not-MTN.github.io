/**
 * ============================================================================
 * PORTFOLIO APPLICATION LOGIC (@Not-MTN)
 * ============================================================================
 * Handles:
 *  - Device capability tiering (high / medium / low) + early FPS probe
 *  - Bilingual EN / FA (RTL) rendering, BiDi <bdi> isolation & font-ready refresh
 *  - Centralized idle-pausing rAF PointerEngine (spotlight, tilt, magnetic, dot)
 *  - Tactile press detents, pooled pointer-origin ripples & copy micro-feedback
 *  - Cmd+K / Ctrl+K Spotlight launcher & mobile quick-jump drawer
 *  - Web Audio synthesized ambient pad + micro UI ticks (OFF by default)
 *  - IntersectionObserver + visibility-aware animated mini-visual canvases
 */

(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isDesktopPointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

  const supportsWebMVideo = (() => {
    try {
      const v = document.createElement("video");
      return Boolean(
        v &&
          typeof v.canPlayType === "function" &&
          (v.canPlayType('video/webm; codecs="vp9"') ||
            v.canPlayType('video/webm; codecs="vp8"') ||
            v.canPlayType("video/webm"))
      );
    } catch (_) {
      return false;
    }
  })();

  // --------------------------------------------------------------------------
  // DEVICE CAPABILITY TIER
  // --------------------------------------------------------------------------
  const detectTier = () => {
    if (prefersReducedMotion) return "low";
    const conn =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;
    if (conn) {
      if (conn.saveData) return "low";
      if (conn.effectiveType === "slow-2g" || conn.effectiveType === "2g")
        return "low";
      if (conn.effectiveType === "3g") return "medium";
    }
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    if (cores <= 2 || mem <= 2) return "low";
    if (cores <= 4 || mem <= 4 || window.innerWidth < 768 || isCoarsePointer)
      return "medium";
    return "high";
  };

  let deviceTier = detectTier();
  window.__DEVICE_TIER = deviceTier;

  const applyTierClass = (tier) => {
    document.body.classList.remove("tier-high", "tier-medium", "tier-low");
    document.body.classList.add(`tier-${tier}`);
    deviceTier = tier;
    window.__DEVICE_TIER = tier;
  };
  applyTierClass(deviceTier);

  // Lightweight FPS probe after shader warmup (steps high -> medium if GPU is under load)
  const runEarlyFpsProbe = () => {
    if (deviceTier !== "high" || prefersReducedMotion) return;
    setTimeout(() => {
      if (document.hidden || deviceTier !== "high") return;
      let frames = 0;
      const start = performance.now();
      const tick = (now) => {
        if (document.hidden) return;
        frames++;
        if (frames < 40) {
          requestAnimationFrame(tick);
          return;
        }
        const avgDelta = (now - start) / frames;
        if (avgDelta > 45) {
          applyTierClass("medium");
          if (typeof window.__setSculptureTierMedium === "function") {
            window.__setSculptureTierMedium();
          }
        }
      };
      requestAnimationFrame(tick);
    }, 2000);
  };

  // --------------------------------------------------------------------------
  // STATE
  // --------------------------------------------------------------------------
  const STORAGE_KEY = "notmtn_lang";
  let currentLang = localStorage.getItem(STORAGE_KEY) === "fa" ? "fa" : "en";
  let activeFilter = "all";
  let activeAskId = DATA.copy.en.about.askTopics[0]?.id || null;
  let lenisInstance = null;
  let toastTimer = null;
  let mobileMenuOpen = false;

  // Spotlight & Modal state
  let spotlightOpen = false;
  let spotlightItems = [];
  let spotlightSelectedIndex = 0;
  let activeModalProjectId = null;
  let lastFocusedEl = null;

  // --------------------------------------------------------------------------
  // HELPERS & BIDI ISOLATION
  // --------------------------------------------------------------------------
  const t = (path) => {
    const parts = path.split(".");
    let node = DATA.copy[currentLang];
    for (const part of parts) {
      if (node == null) return "";
      node = node[part];
    }
    return node ?? "";
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // Wraps embedded Latin tokens, handles, emails, shortcuts & brands in <bdi dir="ltr" translate="no">
  const BIDI_TOKEN_RE =
    /(@[A-Za-z0-9_-]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|⌘K|[A-Za-z](?:[A-Za-z0-9_.\-/]*[A-Za-z0-9])?(?:\s+(?:\/|\+|&)?\s*[A-Za-z0-9][A-Za-z0-9_.\-/]*)*)/g;

  const formatBiDiText = (text) => {
    const str = String(text ?? "");
    if (currentLang !== "fa") return escapeHtml(str);
    let out = "";
    let lastIdx = 0;
    for (const m of str.matchAll(BIDI_TOKEN_RE)) {
      if (m.index > lastIdx) {
        out += escapeHtml(str.slice(lastIdx, m.index));
      }
      out += `<bdi dir="ltr" translate="no">${escapeHtml(m[0])}</bdi>`;
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < str.length) {
      out += escapeHtml(str.slice(lastIdx));
    }
    return out;
  };

  const isProjectVisible = (proj) => {
    if (proj.visible === false) return false;
    if (
      proj.visibleFromToggle &&
      DATA.toggles[proj.visibleFromToggle] === false
    ) {
      return false;
    }
    return true;
  };

  const resolveProjectUrls = (proj) => {
    const liveUrl = proj.liveUrlKey
      ? (DATA.urls[proj.liveUrlKey] || "").trim()
      : "";
    const keyUrl = proj.urlKey ? (DATA.urls[proj.urlKey] || "").trim() : "";
    const repoUrl = (proj.repoUrl || "").trim();
    const botUrl = proj.botUrlKey ? (DATA.urls[proj.botUrlKey] || "").trim() : "";
    const channelUrl = proj.channelUrlKey
      ? (DATA.urls[proj.channelUrlKey] || "").trim()
      : "";
    const primaryUrl = repoUrl || keyUrl || liveUrl;
    return { primaryUrl, liveUrl, repoUrl, botUrl, channelUrl };
  };

  const renderProjectLogo = (proj, sizeClass = "") => {
    const cls = sizeClass ? ` ${sizeClass}` : "";
    if (proj.logo && proj.logo.trim()) {
      const cropCls = proj.logoCrop ? " project-logo-img--crop" : "";
      return `<span class="project-logo-badge${cls}" aria-hidden="true">
        <img src="${escapeHtml(proj.logo)}" alt="" class="project-logo-img${cropCls}" loading="lazy" decoding="async" />
      </span>`;
    }
    const fallbackIcon =
      proj.bucket === "bots"
        ? "bot"
        : proj.bucket === "services"
        ? "shield"
        : "layers";
    return `<span class="project-logo-badge${cls}" aria-hidden="true">
      <span class="project-logo-fallback"><i data-lucide="${fallbackIcon}" class="icon-xs"></i></span>
    </span>`;
  };

  const renderPosterPicture = (posterPath, altText, className = "project-stage-poster") => {
    if (!posterPath || !posterPath.trim()) return "";
    const jpgPath = posterPath.trim();
    const webpPath = jpgPath.endsWith(".jpg")
      ? jpgPath.replace(/\.jpg$/, ".webp")
      : "";
    const sourceMarkup = webpPath
      ? `<source type="image/webp" srcset="${escapeHtml(webpPath)}" />`
      : "";
    return `<picture class="project-stage-picture">
      ${sourceMarkup}
      <img src="${escapeHtml(jpgPath)}" alt="${escapeHtml(altText)}" width="960" height="540" class="${escapeHtml(className)}" loading="lazy" decoding="async" />
    </picture>`;
  };

  const bindVideoStartOffset = (videoEl, startSec) => {
    if (!videoEl || !startSec) return;
    const applyStart = () => {
      try {
        if (videoEl.currentTime < startSec) {
          videoEl.currentTime = startSec;
        }
      } catch (_) {}
    };
    if (videoEl.readyState >= 3) applyStart();
    else videoEl.addEventListener("canplay", applyStart, { once: true });
  };

  const showToast = (msg) => {
    const toast = document.getElementById("toast");
    const msgEl = document.getElementById("toast-message");
    if (!toast || !msgEl) return;

    msgEl.innerHTML = formatBiDiText(msg);
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  };

  const scrollToSection = (selector) => {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenisInstance) {
      lenisInstance.scrollTo(target, { offset: -72, duration: 1.0 });
    } else {
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  // Inline SVG fallback paths so icons never vanish if Lucide CDN is slow/blocked
  const FALLBACK_ICON_PATHS = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    "arrow-up-right": '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    "arrow-down-right": '<path d="m7 7 10 10"/><path d="M17 7v10H7"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    square: '<rect width="14" height="14" x="5" y="5" rx="2"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/>',
    "volume-x": '<path d="M11 4.7 6 9H2v6h4l5 4.3V4.7z"/><path d="m22 9-6 6M16 9l6 6"/>',
    "volume-2": '<path d="M11 4.7 6 9H2v6h4l5 4.3V4.7z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19.1 5a10 10 0 0 1 0 14"/>',
    "maximize-2": '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    "external-link": '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
    bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
    layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5M19.1 4.9c3.9 3.9 3.9 10.3 0 14.2M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><circle cx="12" cy="12" r="2"/>',
    activity: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    "git-commit-horizontal": '<circle cx="12" cy="12" r="3"/><path d="M3 12h6M15 12h6"/>',
    sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    "corner-down-left": '<polyline points="9 10 4 15 9 20"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    languages: '<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>',
  };

  const renderFallbackIcons = () => {
    document.querySelectorAll("i[data-lucide]").forEach((el) => {
      const name = el.getAttribute("data-lucide");
      const paths = FALLBACK_ICON_PATHS[name];
      if (!paths) return;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "2");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("class", el.getAttribute("class") || "icon-sm");
      svg.innerHTML = paths;
      el.replaceWith(svg);
    });
  };

  const refreshIcons = () => {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    } else {
      renderFallbackIcons();
    }
  };

  const refreshScrollTriggers = () => {
    const doRefresh = () => {
      if (window.ScrollTrigger) {
        requestAnimationFrame(() => {
          window.ScrollTrigger.refresh();
        });
      }
      if (typeof window.__refreshSculptureLayout === "function") {
        window.__refreshSculptureLayout();
      }
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(doRefresh).catch(doRefresh);
    } else {
      doRefresh();
    }
  };

  // --------------------------------------------------------------------------
  // WEB AUDIO AMBIENT SOUND SYNTHESIZER (Strictly OFF by default)
  // --------------------------------------------------------------------------
  const ambientAudio = (() => {
    let ctx = null;
    let masterGain = null;
    let isPlaying = false;

    const initContext = () => {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (!ctx) {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0.0;
        masterGain.connect(ctx.destination);

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 320;
        filter.Q.value = 0.9;
        filter.connect(masterGain);

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = "sine";
        lfo.frequency.value = 0.07;
        lfoGain.gain.value = 110;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();

        const voices = [
          { freq: 73.42, type: "sine", gain: 0.36, detune: -4 },
          { freq: 110.0, type: "triangle", gain: 0.18, detune: 3 },
          { freq: 164.81, type: "sine", gain: 0.14, detune: -6 },
          { freq: 174.61, type: "sine", gain: 0.12, detune: 5 },
        ];

        voices.forEach((v) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = v.type;
          osc.frequency.value = v.freq;
          osc.detune.value = v.detune;
          g.gain.value = v.gain;
          osc.connect(g);
          g.connect(filter);
          osc.start();
        });
      }
      return true;
    };

    const toggle = async () => {
      if (!initContext()) return false;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);

      if (!isPlaying) {
        masterGain.gain.linearRampToValueAtTime(0.085, now + 1.0);
        isPlaying = true;
      } else {
        masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
        isPlaying = false;
      }
      return isPlaying;
    };

    const playTick = (freq = 540) => {
      if (!isPlaying || !ctx || ctx.state !== "running") return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.045);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.022, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    };

    return {
      toggle,
      playTick,
      get playing() {
        return isPlaying;
      },
    };
  })();

  // --------------------------------------------------------------------------
  // TACTILE PRESS DETENT & POINTER-ORIGIN RIPPLE
  // --------------------------------------------------------------------------
  const setupTactileFeedback = () => {
    let activePressedEl = null;

    const releasePressed = () => {
      if (activePressedEl) {
        activePressedEl.classList.remove("is-pressed");
        activePressedEl = null;
      }
    };

    document.addEventListener("pointerdown", (e) => {
      const target = e.target.closest(".tactile");
      if (!target) return;
      releasePressed();
      activePressedEl = target;
      target.classList.add("is-pressed");

      if (
        !prefersReducedMotion &&
        deviceTier !== "low" &&
        target.classList.contains("ripple-host")
      ) {
        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 1.9;
        const ripple = document.createElement("span");
        ripple.className = "pointer-ripple";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left}px`;
        ripple.style.top = `${e.clientY - rect.top}px`;
        target.appendChild(ripple);

        const clean = () => ripple.remove();
        ripple.addEventListener("animationend", clean, { once: true });
        setTimeout(clean, 550);
      }
    });

    document.addEventListener("pointerup", releasePressed);
    document.addEventListener("pointercancel", releasePressed);
    window.addEventListener("blur", releasePressed);
  };

  // --------------------------------------------------------------------------
  // CENTRALIZED IDLE-PAUSING rAF POINTER ENGINE
  // --------------------------------------------------------------------------
  const PointerEngine = (() => {
    if (!isDesktopPointer || prefersReducedMotion) {
      return { init: () => {}, refresh: () => {} };
    }

    let rafId = null;
    let activeCard = null;
    let activeMagnetic = null;
    let pointerVisible = false;

    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    const magTarget = { x: 0, y: 0 };
    const magCurrent = { x: 0, y: 0 };

    const dot = document.getElementById("pointer-dot");

    const step = () => {
      rafId = null;
      const dx = target.x - current.x;
      const dy = target.y - current.y;
      current.x += dx * 0.24;
      current.y += dy * 0.24;

      if (dot && deviceTier === "high" && pointerVisible) {
        dot.style.transform = `translate3d(${(current.x - 5).toFixed(1)}px, ${(
          current.y - 5
        ).toFixed(1)}px, 0)`;
      }

      if (activeCard) {
        const rect = activeCard.getBoundingClientRect();
        const lx = current.x - rect.left;
        const ly = current.y - rect.top;
        activeCard.style.setProperty("--mx", `${lx.toFixed(1)}px`);
        activeCard.style.setProperty("--my", `${ly.toFixed(1)}px`);

        if (
          deviceTier === "high" &&
          activeCard.classList.contains("project-card--featured")
        ) {
          const nx = (lx / Math.max(rect.width, 1) - 0.5) * 2;
          const ny = (ly / Math.max(rect.height, 1) - 0.5) * 2;
          activeCard.style.setProperty("--rx", `${(-ny * 2.2).toFixed(2)}deg`);
          activeCard.style.setProperty("--ry", `${(nx * 2.4).toFixed(2)}deg`);
        }
      }

      let magSettled = true;
      if (activeMagnetic) {
        const mdx = magTarget.x - magCurrent.x;
        const mdy = magTarget.y - magCurrent.y;
        magCurrent.x += mdx * 0.28;
        magCurrent.y += mdy * 0.28;
        activeMagnetic.style.transform = `translate3d(${magCurrent.x.toFixed(
          2
        )}px, ${magCurrent.y.toFixed(2)}px, 0)`;
        magSettled = Math.abs(mdx) < 0.04 && Math.abs(mdy) < 0.04;
      }

      const pointerSettled = Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05;
      if ((!pointerSettled || !magSettled) && !document.hidden) {
        rafId = requestAnimationFrame(step);
      }
    };

    const schedule = () => {
      if (!rafId && !document.hidden && deviceTier !== "low") {
        rafId = requestAnimationFrame(step);
      }
    };

    const resetTilt = (card) => {
      if (!card) return;
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    };

    const init = () => {
      document.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType !== "mouse" || deviceTier === "low") return;
          target.x = e.clientX;
          target.y = e.clientY;
          if (!pointerVisible) {
            pointerVisible = true;
            current.x = e.clientX;
            current.y = e.clientY;
          }

          const card = e.target.closest(".spotlight-card");
          if (card !== activeCard) {
            resetTilt(activeCard);
            activeCard = card;
          }

          const mag = e.target.closest(".magnetic");
          if (mag !== activeMagnetic) {
            if (activeMagnetic) activeMagnetic.style.transform = "";
            activeMagnetic = mag;
            magCurrent.x = 0;
            magCurrent.y = 0;
          }

          if (activeMagnetic) {
            const rect = activeMagnetic.getBoundingClientRect();
            const rawX = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
            const rawY = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
            magTarget.x = Math.max(-7, Math.min(7, rawX));
            magTarget.y = Math.max(-7, Math.min(7, rawY));
          }

          if (dot && deviceTier === "high") {
            const overInput = Boolean(
              e.target.closest("input, textarea, select")
            );
            const overInteractive = Boolean(
              e.target.closest("a, button, [role='tab'], [role='option']")
            );
            const overText =
              !overInteractive &&
              Boolean(
                e.target.closest(
                  "p, h1, h2, h3, h4, dt, dd, .contact-value, .status-text, .timeline-text"
                )
              );

            dot.classList.toggle("is-visible", !overInput);
            dot.classList.toggle("is-interactive", overInteractive);
            dot.classList.toggle("is-text", overText);
          }

          schedule();
        },
        { passive: true }
      );

      document.addEventListener("pointerleave", () => {
        pointerVisible = false;
        if (dot) dot.classList.remove("is-visible", "is-interactive", "is-text");
        resetTilt(activeCard);
        activeCard = null;
        if (activeMagnetic) {
          activeMagnetic.style.transform = "";
          activeMagnetic = null;
        }
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
    };

    return { init, refresh: () => {} };
  })();

  // --------------------------------------------------------------------------
  // MINI-VISUALS FOR PROJECT CARDS & SPOTLIGHT PREVIEW
  // --------------------------------------------------------------------------
  const MACRO_LABELS = ["REC", "BLD", "SYN", "MIC", "OBS", "GIT", "RUN", "MUT"];
  const BOT_COMMANDS = [
    { cmd: "/shop", reply: "✓ 4 items · instant delivery" },
    { cmd: "/economy", reply: "★ balance synced · daily ready" },
    { cmd: "/verify", reply: "✓ channel membership verified" },
  ];

  const buildMiniVisualMarkup = (visualKey, badgeText, statusObj) => {
    const badge = badgeText
      ? `<span class="mini-visual-badge">${formatBiDiText(badgeText)}</span>`
      : "";
    const statusText = statusObj
      ? statusObj[currentLang] || statusObj.en
      : "";
    const statusPill = statusText
      ? `<span class="project-status-pill"><span class="project-status-dot" aria-hidden="true"></span><span>${formatBiDiText(statusText)}</span></span>`
      : "";

    switch (visualKey) {
      case "waveform":
        return `${statusPill}${badge}<canvas class="mv-canvas" data-mv="waveform" aria-hidden="true"></canvas>`;
      case "graph":
        return `${statusPill}${badge}<canvas class="mv-canvas" data-mv="graph" aria-hidden="true"></canvas>`;
      case "relay":
      case "relay_alt":
        return `${statusPill}${badge}<canvas class="mv-canvas" data-mv="${visualKey}" aria-hidden="true"></canvas>`;
      case "ring":
        return `${statusPill}${badge}
          <svg class="mv-svg" viewBox="0 0 240 110" aria-hidden="true">
            <defs>
              <radialGradient id="jarvisGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.45"/>
                <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <circle cx="120" cy="55" r="46" fill="url(#jarvisGlow)"/>
            <circle class="mv-ring-pulse" cx="120" cy="55" r="34" fill="none" stroke="rgba(99,102,241,0.55)" stroke-width="1.4" stroke-dasharray="6 4"/>
            <circle class="mv-ring-pulse-2" cx="120" cy="55" r="23" fill="none" stroke="rgba(34,211,238,0.8)" stroke-width="1.6"/>
            <circle cx="120" cy="55" r="7" fill="#22d3ee"/>
          </svg>`;
      case "timeline":
        return `${statusPill}${badge}
          <svg class="mv-svg" viewBox="0 0 240 110" aria-hidden="true">
            <line x1="26" y1="24" x2="214" y2="24" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
            <line x1="26" y1="55" x2="214" y2="55" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
            <line x1="26" y1="86" x2="214" y2="86" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
            <rect class="mv-bar" x="30" y="18" width="96" height="12" rx="6" fill="rgba(99,102,241,0.72)"/>
            <rect class="mv-bar mv-bar-2" x="72" y="49" width="122" height="12" rx="6" fill="rgba(34,211,238,0.74)"/>
            <rect class="mv-bar mv-bar-3" x="44" y="80" width="84" height="12" rx="6" fill="rgba(165,243,252,0.55)"/>
          </svg>`;
      case "macro": {
        const keys = MACRO_LABELS.map((lbl, idx) => {
          const lit = idx === 1 || idx === 6 ? "is-lit" : "";
          return `<div class="mv-macro-key ${lit}" data-key-idx="${idx}"><span>${lbl}</span></div>`;
        }).join("");
        return `${statusPill}${badge}<div class="mv-macro-grid" dir="ltr">${keys}</div>`;
      }
      case "bot": {
        const tabs = BOT_COMMANDS.map(
          (item, i) =>
            `<button type="button" class="mv-bot-tab ${i === 0 ? "is-active" : ""}" data-bot-idx="${i}">${item.cmd}</button>`
        ).join("");
        return `${statusPill}${badge}
          <div class="mv-bot-flow" dir="ltr">
            <div class="mv-bot-tabs">${tabs}</div>
            <div class="mv-bot-msg mv-bot-msg--cmd">${BOT_COMMANDS[0].cmd}</div>
            <div class="mv-bot-msg mv-bot-msg--reply">${BOT_COMMANDS[0].reply}</div>
          </div>`;
      }
      default:
        return `${statusPill}${badge}`;
    }
  };

  // Visibility-aware Canvas Manager (IntersectionObserver + tab visibility)
  const visibleCanvases = new Set();
  let canvasObserver = null;
  let macroInterval = null;
  let mvRafId = null;

  const drawMiniCanvas = (canvas, timeSec) => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, deviceTier === "high" ? 2 : 1.5);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const kind = canvas.dataset.mv;
    const hostCard = canvas.closest(".project-card, .project-modal-window");
    const isBoosted = Boolean(hostCard && hostCard.matches(":hover"));
    const speedMult = isBoosted ? 1.85 : 1.0;

    if (kind === "waveform") {
      const bars = 24;
      const gap = 4;
      const totalW = bars * 4 + (bars - 1) * gap;
      const startX = (w - totalW) / 2;
      for (let i = 0; i < bars; i++) {
        const wave =
          Math.sin(timeSec * 3.1 * speedMult + i * 0.48) * 0.5 +
          Math.cos(timeSec * 1.9 * speedMult - i * 0.27) * 0.5;
        const ampScale = isBoosted ? 0.68 : 0.54;
        const barH = 10 + (0.5 + 0.5 * wave) * (h * ampScale);
        const x = startX + i * (4 + gap);
        const y = (h - barH) / 2;
        const grad = ctx.createLinearGradient(x, y, x, y + barH);
        grad.addColorStop(0, "rgba(34, 211, 238, 0.94)");
        grad.addColorStop(1, "rgba(99, 102, 241, 0.7)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(x, y, 4, barH, 2);
        } else {
          ctx.rect(x, y, 4, barH);
        }
        ctx.fill();
      }
    } else if (kind === "graph") {
      const pts = [
        { x: 0.18, y: 0.55 },
        { x: 0.34, y: 0.28 },
        { x: 0.5, y: 0.62 },
        { x: 0.66, y: 0.32 },
        { x: 0.82, y: 0.58 },
        { x: 0.48, y: 0.26 },
      ].map((p, idx) => ({
        x: p.x * w + Math.sin(timeSec * 1.1 * speedMult + idx) * (isBoosted ? 6 : 4),
        y: p.y * h + Math.cos(timeSec * 0.9 * speedMult + idx * 1.3) * (isBoosted ? 6 : 4),
      }));

      const edges = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [1, 5],
        [5, 3],
        [0, 2],
      ];

      ctx.strokeStyle = isBoosted
        ? "rgba(34, 211, 238, 0.68)"
        : "rgba(129, 140, 248, 0.42)";
      ctx.lineWidth = isBoosted ? 1.6 : 1.25;
      edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.lineTo(pts[b].x, pts[b].y);
        ctx.stroke();
      });

      pts.forEach((p, idx) => {
        const pulse = (isBoosted ? 4.4 : 3.6) + Math.sin(timeSec * 2.2 * speedMult + idx) * 1.0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
        ctx.fillStyle = idx % 2 === 0 ? "#22d3ee" : "#818cf8";
        ctx.fill();
      });
    } else if (kind === "relay" || kind === "relay_alt") {
      const nodes = [
        { x: w * 0.18, y: h * 0.62 },
        { x: w * 0.5, y: h * 0.32 },
        { x: w * 0.82, y: h * 0.62 },
      ];

      ctx.strokeStyle =
        kind === "relay"
          ? isBoosted ? "rgba(52, 211, 153, 0.72)" : "rgba(52, 211, 153, 0.42)"
          : isBoosted ? "rgba(34, 211, 238, 0.72)" : "rgba(34, 211, 238, 0.42)";
      ctx.lineWidth = isBoosted ? 1.9 : 1.5;
      ctx.beginPath();
      ctx.moveTo(nodes[0].x, nodes[0].y);
      ctx.quadraticCurveTo(w * 0.5, h * 0.12, nodes[2].x, nodes[2].y);
      ctx.stroke();

      const prog = (timeSec * 0.48 * speedMult) % 1;
      const inv = 1 - prog;
      const px =
        inv * inv * nodes[0].x +
        2 * inv * prog * (w * 0.5) +
        prog * prog * nodes[2].x;
      const py =
        inv * inv * nodes[0].y +
        2 * inv * prog * (h * 0.12) +
        prog * prog * nodes[2].y;

      ctx.beginPath();
      ctx.arc(px, py, isBoosted ? 4.6 : 3.8, 0, Math.PI * 2);
      ctx.fillStyle = kind === "relay" ? "#34d399" : "#22d3ee";
      ctx.fill();

      nodes.forEach((n, idx) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, idx === 1 ? 5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.fill();
      });
    }
  };

  const miniVisualStart = performance.now();
  const animateMiniVisuals = (now) => {
    mvRafId = null;
    if (document.hidden) return;
    const tSec =
      prefersReducedMotion || deviceTier === "low"
        ? 1.2
        : (now - miniVisualStart) * 0.001;

    visibleCanvases.forEach((canvas) => {
      drawMiniCanvas(canvas, tSec);
    });

    if (
      !prefersReducedMotion &&
      deviceTier !== "low" &&
      visibleCanvases.size > 0
    ) {
      mvRafId = requestAnimationFrame(animateMiniVisuals);
    }
  };

  const kickMiniVisuals = () => {
    if (!mvRafId && !document.hidden) {
      mvRafId = requestAnimationFrame(animateMiniVisuals);
    }
  };

  const setupMiniVisualControllers = () => {
    visibleCanvases.clear();
    if (canvasObserver) canvasObserver.disconnect();

    const canvases = document.querySelectorAll(".mv-canvas");
    if ("IntersectionObserver" in window) {
      canvasObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              visibleCanvases.add(entry.target);
            } else {
              visibleCanvases.delete(entry.target);
            }
          });
          if (visibleCanvases.size > 0) kickMiniVisuals();
        },
        { rootMargin: "60px 0px" }
      );
      canvases.forEach((c) => canvasObserver.observe(c));
    } else {
      canvases.forEach((c) => visibleCanvases.add(c));
      kickMiniVisuals();
    }

    document.querySelectorAll(".mv-macro-grid").forEach((grid) => {
      if (grid.dataset.bound) return;
      grid.dataset.bound = "1";
      const keys = Array.from(grid.querySelectorAll(".mv-macro-key"));
      keys.forEach((key) => {
        key.addEventListener("mouseenter", () => {
          keys.forEach((k) => k.classList.remove("is-lit"));
          key.classList.add("is-lit");
          ambientAudio.playTick(680);
        });
        key.addEventListener("click", (e) => {
          e.stopPropagation();
          keys.forEach((k) => k.classList.remove("is-lit"));
          key.classList.add("is-lit");
          ambientAudio.playTick(740);
        });
      });
    });

    document.querySelectorAll(".mv-bot-flow").forEach((flow) => {
      if (flow.dataset.bound) return;
      flow.dataset.bound = "1";
      const tabs = Array.from(flow.querySelectorAll(".mv-bot-tab"));
      const cmdEl = flow.querySelector(".mv-bot-msg--cmd");
      const replyEl = flow.querySelector(".mv-bot-msg--reply");
      tabs.forEach((tab) => {
        tab.addEventListener("click", (e) => {
          e.stopPropagation();
          const idx = Number(tab.dataset.botIdx);
          const item = BOT_COMMANDS[idx];
          if (!item) return;
          tabs.forEach((tEl) => tEl.classList.remove("is-active"));
          tab.classList.add("is-active");
          if (cmdEl) cmdEl.textContent = item.cmd;
          if (replyEl) replyEl.textContent = item.reply;
          ambientAudio.playTick(640);
        });
      });
    });

    clearInterval(macroInterval);
    if (!prefersReducedMotion && deviceTier !== "low") {
      let step = 0;
      macroInterval = setInterval(() => {
        if (document.hidden) return;
        document.querySelectorAll(".mv-macro-grid").forEach((grid) => {
          if (grid.matches(":hover")) return;
          const keys = grid.querySelectorAll(".mv-macro-key");
          keys.forEach((k) => k.classList.remove("is-lit"));
          if (keys.length) {
            keys[step % keys.length].classList.add("is-lit");
            keys[(step + 5) % keys.length].classList.add("is-lit");
          }
        });
        step++;
      }, 1250);
    }
  };

  // --------------------------------------------------------------------------
  // RENDERING SECTIONS
  // --------------------------------------------------------------------------
  const renderStaticI18n = () => {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    const statusEl = document.getElementById("hero-status-text");
    if (statusEl) {
      statusEl.innerHTML = formatBiDiText(t("hero.statusText"));
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", t("meta.description"));
    document.title = t("meta.title");

    const input = document.getElementById("spotlight-input");
    if (input) input.setAttribute("placeholder", t("spotlight.placeholder"));
  };

  const renderChapterRail = () => {
    const list = document.getElementById("chapter-dots");
    if (!list) return;
    const chapters = t("chapters");
    list.innerHTML = chapters
      .map(
        (c, i) => `
      <li>
        <button type="button" class="chapter-dot-btn ${i === 0 ? "is-active" : ""}" data-target="#${c.id}" aria-label="${escapeHtml(c.label)}">
          <span class="chapter-dot-pip"></span>
          <span class="chapter-dot-label">${escapeHtml(c.label)}</span>
        </button>
      </li>`
      )
      .join("");

    list.querySelectorAll(".chapter-dot-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        ambientAudio.playTick(560);
        scrollToSection(btn.dataset.target);
      });
    });
  };

  const renderAbout = () => {
    const paraContainer = document.getElementById("about-paragraphs");
    if (paraContainer) {
      const paragraphs = t("about.paragraphs");
      paraContainer.innerHTML = paragraphs
        .map((p) => `<p>${formatBiDiText(p)}</p>`)
        .join("");
    }

    const nowList = document.getElementById("now-list");
    if (nowList) {
      const rows = t("about.nowRows");
      nowList.innerHTML = rows
        .map(
          (r) => `
        <div class="now-row">
          <dt>${escapeHtml(r.label)}</dt>
          <dd>${formatBiDiText(r.value)}</dd>
        </div>`
        )
        .join("");
    }

    const timelineList = document.getElementById("timeline-list");
    if (timelineList) {
      timelineList.innerHTML = DATA.timeline
        .map((item) => {
          const year =
            currentLang === "fa" && item.yearFa ? item.yearFa : item.year;
          const isLatinYear = currentLang !== "fa" || !item.yearFa;
          return `
          <li class="timeline-item">
            <span class="timeline-year" ${isLatinYear ? 'dir="ltr"' : ""}>${escapeHtml(year)}</span>
            <p class="timeline-text">${formatBiDiText(item[currentLang])}</p>
          </li>`;
        })
        .join("");
    }

    renderAskTopics();
  };

  const renderAskTopics = () => {
    const chipsContainer = document.getElementById("ask-chips");
    const shell = document.getElementById("ask-answer-shell");
    const answerText = document.getElementById("ask-answer-text");
    if (!chipsContainer || !shell || !answerText) return;

    const topics = t("about.askTopics");
    chipsContainer.innerHTML = topics
      .map(
        (topic) => `
      <button
        type="button"
        class="ask-chip tactile ${activeAskId === topic.id ? "is-active" : ""}"
        data-ask-id="${escapeHtml(topic.id)}"
        role="tab"
        aria-selected="${activeAskId === topic.id ? "true" : "false"}"
      >
        ${formatBiDiText(topic.label)}
      </button>`
      )
      .join("");

    const activeTopic = topics.find((item) => item.id === activeAskId);
    if (activeTopic) {
      answerText.innerHTML = formatBiDiText(activeTopic.answer);
      shell.classList.add("is-open");
    } else {
      shell.classList.remove("is-open");
    }

    chipsContainer.querySelectorAll(".ask-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        ambientAudio.playTick(610);
        const clickedId = btn.dataset.askId;
        activeAskId = activeAskId === clickedId ? null : clickedId;
        renderAskTopics();
        setTimeout(refreshScrollTriggers, 340);
      });
    });
  };

  const renderProjectCard = (proj, isFeatured) => {
    const { primaryUrl, liveUrl, botUrl, channelUrl } = resolveProjectUrls(proj);
    const title =
      currentLang === "fa" && proj.nameFa ? proj.nameFa : proj.name;
    const isLtrTitle = !(currentLang === "fa" && proj.nameFa);
    const bucketTitle = t(`work.buckets.${proj.bucket}.title`);
    const tagline = proj.tagline[currentLang] || proj.tagline.en;
    const desc = proj.description[currentLang] || proj.description.en;
    const actionLabel =
      proj.actionLabel[currentLang] || proj.actionLabel.en;
    const accent = proj.accent || "indigo";
    const statusText = proj.status
      ? proj.status[currentLang] || proj.status.en
      : "";

    const layoutClass = !isFeatured
      ? proj.layout === "wide"
        ? "project-card--wide"
        : proj.layout === "span-2"
        ? "project-card--span-2"
        : "project-card--index-compact"
      : "project-card--featured";

    // Prioritize live site button first on featured cards when liveUrl exists
    const primaryBtnUrl = isFeatured && liveUrl ? liveUrl : primaryUrl;
    const primaryBtnLabel =
      isFeatured && liveUrl && liveUrl !== primaryUrl
        ? t("work.liveLink")
        : actionLabel;
    const secondaryBtnUrl =
      isFeatured && liveUrl && liveUrl !== primaryUrl
        ? primaryUrl
        : liveUrl && liveUrl !== primaryUrl
        ? liveUrl
        : "";
    const secondaryBtnLabel =
      isFeatured && liveUrl && liveUrl !== primaryUrl
        ? actionLabel
        : t("work.liveLink");

    const actionHtml = primaryBtnUrl
      ? `<a href="${escapeHtml(primaryBtnUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm magnetic tactile ripple-host">
           <span>${formatBiDiText(primaryBtnLabel)}</span>
           <i data-lucide="arrow-up-right" class="icon-xs"></i>
         </a>`
      : `<span class="btn-pending" title="${escapeHtml(t("toasts.urlPending"))}">
           <i data-lucide="clock" class="icon-xs"></i>
           <span>${escapeHtml(t("work.urlPending"))}</span>
         </span>`;

    const secondaryHtml = secondaryBtnUrl
      ? `<a href="${escapeHtml(secondaryBtnUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm magnetic tactile ripple-host">
           <span>${formatBiDiText(secondaryBtnLabel)}</span>
           <i data-lucide="external-link" class="icon-xs"></i>
         </a>`
      : "";

    const botHtml = botUrl
      ? `<a href="${escapeHtml(botUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm magnetic tactile ripple-host">
           <span>${escapeHtml(t("work.tgBotLink"))}</span>
           <i data-lucide="send" class="icon-xs"></i>
         </a>`
      : "";

    const channelHtml = channelUrl
      ? `<a href="${escapeHtml(channelUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm magnetic tactile ripple-host">
           <span>${escapeHtml(t("work.tgChannelLink"))}</span>
           <i data-lucide="radio" class="icon-xs"></i>
         </a>`
      : "";

    const hasVideo = Boolean(proj.video && proj.video.trim()) && supportsWebMVideo;
    const hasPoster = Boolean(proj.videoPoster && proj.videoPoster.trim());
    const posterMarkup = hasPoster
      ? `${renderPosterPicture(proj.videoPoster, `${title} UI preview`, "project-stage-poster")}
         <div class="project-stage-scrim" aria-hidden="true"></div>`
      : "";
    const videoMarkup = hasVideo
      ? `<video class="project-stage-video" muted loop playsinline preload="none" data-video-src="${escapeHtml(proj.video)}" data-video-start="${proj.videoStart || 0}"></video>
         <button type="button" class="demo-toggle-pill tactile" data-toggle-demo aria-pressed="false">
           <span class="demo-pill-play"><i data-lucide="play" class="icon-xs"></i><span>${escapeHtml(t("work.watchDemo"))}</span></span>
           <span class="demo-pill-stop"><i data-lucide="square" class="icon-xs"></i><span>${escapeHtml(t("work.stopDemo"))}</span></span>
           <span class="demo-pill-loading">${escapeHtml(t("work.loadingDemo"))}</span>
         </button>`
      : "";

    const chromeHeader = `
      <div class="project-stage-chrome">
        <div class="stage-chrome-left" dir="ltr" translate="no">
          <span class="stage-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="stage-frame-label">${escapeHtml(proj.frameLabel || proj.name)}</span>
        </div>
        <div class="stage-chrome-right">
          ${statusText ? `<span class="project-status-pill project-status-pill--inline"><span class="project-status-dot" aria-hidden="true"></span><span>${formatBiDiText(statusText)}</span></span>` : ""}
        </div>
      </div>`;

    const viewportInner = hasPoster
      ? `${posterMarkup}${videoMarkup}`
      : `${buildMiniVisualMarkup(proj.visual, null, null)}${videoMarkup}`;

    const cardHighlights =
      (isFeatured || proj.layout === "wide" || proj.layout === "span-2") &&
      proj.highlights &&
      Array.isArray(proj.highlights[currentLang])
        ? proj.highlights[currentLang].slice(0, 2)
        : [];
    const highlightsMarkup = cardHighlights.length
      ? `<ul class="project-card-highlights">
           ${cardHighlights.map((h) => `<li>${formatBiDiText(h)}</li>`).join("")}
         </ul>`
      : "";

    const techPills = (proj.tech || [])
      .slice(0, 3)
      .map(
        (tag) =>
          `<span class="project-tech-pill" dir="ltr" translate="no">${escapeHtml(tag)}</span>`
      )
      .join("");

    const flagshipTag =
      !isFeatured && proj.featured
        ? `<span class="project-flagship-tag">${escapeHtml(t("work.flagshipTag"))}</span>`
        : "";

    return `
      <article
        class="glass-card spotlight-card project-card ${layoutClass}"
        id="${isFeatured ? `spotlight-${proj.id}` : `project-${proj.id}`}"
        data-project-id="${escapeHtml(proj.id)}"
        data-accent="${escapeHtml(accent)}"
      >
        <div class="mini-visual-stage mini-visual-stage--framed">
          ${chromeHeader}
          <div class="project-stage-viewport">
            ${viewportInner}
          </div>
        </div>
        <div class="project-body">
          <div class="project-title-row">
            <div class="project-title-left">
              ${renderProjectLogo(proj)}
              <h4 class="project-name" ${isLtrTitle ? 'dir="ltr" translate="no"' : ""}>
                <button type="button" class="project-name-trigger tactile" data-open-project="${escapeHtml(proj.id)}" aria-label="${escapeHtml(title)} — ${escapeHtml(t("work.detailsBtn"))}">${formatBiDiText(title)}</button>
              </h4>
            </div>
            ${flagshipTag}
          </div>
          <span class="project-tagline">${formatBiDiText(tagline)}</span>
          <p class="project-desc">${formatBiDiText(desc)}</p>
          ${highlightsMarkup}
          ${techPills ? `<div class="project-tech-pills">${techPills}</div>` : ""}
        </div>
        <div class="project-footer">
          ${actionHtml}
          ${secondaryHtml}
          ${botHtml}
          ${channelHtml}
          <button type="button" class="btn btn-glass btn-sm project-details-btn tactile" data-open-project="${escapeHtml(proj.id)}">
            <span>${escapeHtml(t("work.detailsBtn"))}</span>
            <i data-lucide="maximize-2" class="icon-xs"></i>
          </button>
        </div>
      </article>`;
  };

  let videoObserver = null;

  const pauseDemoStage = (stage) => {
    if (!stage) return;
    const video = stage.querySelector(".project-stage-video");
    const btn = stage.querySelector("[data-toggle-demo]");
    stage.classList.remove("is-video-active", "is-video-loading");
    if (btn) {
      btn.classList.remove("is-active");
      btn.setAttribute("aria-pressed", "false");
    }
    if (video && !video.paused) video.pause();
  };

  const stopAllInlineDemos = (exceptStage = null) => {
    document.querySelectorAll(".mini-visual-stage.is-video-active").forEach((st) => {
      if (st !== exceptStage) pauseDemoStage(st);
    });
  };

  const renderProjects = () => {
    const visibleProjects = DATA.projects.filter(isProjectVisible);

    const spotlightsGrid = document.getElementById("spotlights-grid");
    if (spotlightsGrid) {
      const featured = visibleProjects.filter((p) => p.featured);
      spotlightsGrid.innerHTML = featured
        .map((p) => renderProjectCard(p, true))
        .join("");
    }

    const filterContainer = document.getElementById("project-filters");
    if (filterContainer) {
      const filters = t("work.filters");
      filterContainer.innerHTML = filters
        .map(
          (f) => `
        <button
          type="button"
          class="filter-pill tactile ${activeFilter === f.id ? "is-active" : ""}"
          data-filter="${escapeHtml(f.id)}"
        >
          ${formatBiDiText(f.label)}
        </button>`
        )
        .join("");

      filterContainer.querySelectorAll(".filter-pill").forEach((btn) => {
        btn.addEventListener("click", () => {
          ambientAudio.playTick(590);
          stopAllInlineDemos();
          activeFilter = btn.dataset.filter;
          renderProjects();
          refreshIcons();
          setupMiniVisualControllers();
          refreshScrollTriggers();
        });
      });
    }

    const bucketsStack = document.getElementById("buckets-stack");
    if (bucketsStack) {
      const bucketOrder = ["services", "bots", "apps"];
      bucketsStack.innerHTML = bucketOrder
        .map((bucketKey) => {
          const items = visibleProjects.filter((p) => p.bucket === bucketKey);
          if (!items.length) return "";
          const meta = t(`work.buckets.${bucketKey}`);
          const isHidden =
            activeFilter !== "all" && activeFilter !== bucketKey;

          return `
          <div class="bucket-section" data-bucket="${bucketKey}" ${isHidden ? "hidden" : ""}>
            <div class="bucket-header">
              <div class="bucket-title-wrap">
                <span class="bucket-badge" aria-hidden="true">
                  <i data-lucide="${escapeHtml(meta.icon || "folder")}" class="icon-xs"></i>
                </span>
                <h4 class="bucket-title">${formatBiDiText(meta.title)}</h4>
              </div>
              <p class="bucket-subtitle">${formatBiDiText(meta.subtitle)}</p>
            </div>
            <div class="bucket-grid bucket-grid--${bucketKey}">
              ${items.map((p) => renderProjectCard(p, false)).join("")}
            </div>
          </div>`;
        })
        .join("");
    }

    if (videoObserver) videoObserver.disconnect();
    if ("IntersectionObserver" in window) {
      videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              const stage = entry.target.closest(".mini-visual-stage");
              if (stage && stage.classList.contains("is-video-active")) {
                pauseDemoStage(stage);
              }
            }
          });
        },
        { threshold: 0.08 }
      );
      document
        .querySelectorAll(".project-stage-video")
        .forEach((v) => videoObserver.observe(v));
    }

    // Card inline demo toggle buttons
    document.querySelectorAll("[data-toggle-demo]").forEach((btn) => {
      if (btn.dataset.demoBound) return;
      btn.dataset.demoBound = "1";
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const stage = btn.closest(".mini-visual-stage");
        const video = stage?.querySelector(".project-stage-video");
        if (!stage || !video) return;

        const willActivate = !stage.classList.contains("is-video-active");
        if (willActivate) {
          stopAllInlineDemos(stage);
          stage.classList.add("is-video-active", "is-video-loading");
          btn.classList.add("is-active");
          btn.setAttribute("aria-pressed", "true");

          if (!video.dataset.videoEventsBound) {
            video.dataset.videoEventsBound = "1";
            video.addEventListener("playing", () =>
              stage.classList.remove("is-video-loading")
            );
            video.addEventListener("waiting", () => {
              if (stage.classList.contains("is-video-active")) {
                stage.classList.add("is-video-loading");
              }
            });
            video.addEventListener("error", () => {
              pauseDemoStage(stage);
              showToast(t("work.videoUnsupported"));
            });
          }

          if (!video.getAttribute("src") && video.dataset.videoSrc) {
            video.setAttribute("src", video.dataset.videoSrc);
            bindVideoStartOffset(video, Number(video.dataset.videoStart || 0));
          } else if (video.readyState >= 3) {
            stage.classList.remove("is-video-loading");
          }

          video.play().catch(() => {
            stage.classList.remove("is-video-loading");
          });
        } else {
          pauseDemoStage(stage);
        }
        ambientAudio.playTick(620);
      });
    });

    // Click empty card surface / trigger buttons -> open Project Detail Modal
    document.querySelectorAll(".project-card").forEach((card) => {
      if (card.dataset.modalBound) return;
      card.dataset.modalBound = "1";
      card.addEventListener("click", (e) => {
        if (
          e.target.closest("a, button, .mv-bot-tab, .mv-macro-key") &&
          !e.target.closest("[data-open-project]")
        ) {
          return;
        }
        e.preventDefault();
        openProjectModal(card.dataset.projectId);
      });
    });
  };

  const renderStack = () => {
    const stackGrid = document.getElementById("stack-grid");
    if (!stackGrid) return;
    const groups = t("stack.groups");
    stackGrid.innerHTML = groups
      .map(
        (group) => `
      <div class="glass-card spotlight-card stack-group-card gs-reveal">
        <h3 class="stack-group-title">${formatBiDiText(group.title)}</h3>
        <div class="stack-pills">
          ${group.items
            .map((item) => `<span class="stack-pill" dir="ltr" translate="no">${escapeHtml(item)}</span>`)
            .join("")}
        </div>
      </div>`
      )
      .join("");
  };

  const renderOptionalSocials = () => {
    const wrapper = document.getElementById("optional-socials");
    const list = document.getElementById("optional-socials-list");
    if (!wrapper || !list) return;

    const active = (DATA.identity.optionalSocials || []).filter(
      (s) => s.url && s.url.trim() !== ""
    );

    if (!active.length) {
      wrapper.hidden = true;
      list.innerHTML = "";
      return;
    }

    wrapper.hidden = false;
    list.innerHTML = active
      .map(
        (s) => `
      <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm magnetic tactile ripple-host">
        <i data-lucide="${escapeHtml(s.icon || "link")}" class="icon-xs"></i>
        <span>${escapeHtml(s.label[currentLang] || s.label.en)}</span>
      </a>`
      )
      .join("");
  };

  // --------------------------------------------------------------------------
  // SPOTLIGHT LAUNCHER (Cmd+K / Ctrl+K)
  // --------------------------------------------------------------------------
  const buildSpotlightCatalog = () => {
    const items = [];
    const visibleProjects = DATA.projects.filter(isProjectVisible);

    visibleProjects.forEach((p) => {
      const { primaryUrl, liveUrl } = resolveProjectUrls(p);
      const title = currentLang === "fa" && p.nameFa ? p.nameFa : p.name;
      items.push({
        id: `proj-${p.id}`,
        group: t("spotlight.groups.projects"),
        title,
        subtitle: p.tagline[currentLang] || p.tagline.en,
        description: p.description[currentLang] || p.description.en,
        visual: p.visual,
        icon:
          p.bucket === "bots"
            ? "bot"
            : p.bucket === "services"
            ? "globe"
            : "layers",
        url: primaryUrl,
        liveUrl: liveUrl && liveUrl !== primaryUrl ? liveUrl : "",
        projectId: p.id,
        keywords: `${p.name} ${p.nameFa || ""} ${p.tagline.en} ${p.tagline.fa} ${p.bucket}`,
        run: () => {
          closeSpotlight();
          if (primaryUrl) {
            window.open(primaryUrl, "_blank", "noopener,noreferrer");
          } else {
            jumpToProjectCard(p.id);
          }
        },
      });
    });

    t("chapters").forEach((c) => {
      items.push({
        id: `sec-${c.id}`,
        group: t("spotlight.groups.sections"),
        title: c.label,
        subtitle: `#${c.id}`,
        description: `${t("spotlight.jumpAction")}: ${c.label}`,
        icon: "compass",
        keywords: `${c.label} ${c.id}`,
        run: () => {
          closeSpotlight();
          scrollToSection(`#${c.id}`);
        },
      });
    });

    items.push(
      {
        id: "act-copy-email",
        group: t("spotlight.groups.actions"),
        title: t("spotlight.actions.copyEmail.title"),
        subtitle: t("spotlight.actions.copyEmail.subtitle"),
        description: t("spotlight.actions.copyEmail.description"),
        icon: "mail",
        keywords: "email copy contact gmail mail ایمیل کپی",
        run: () => {
          closeSpotlight();
          copyEmail();
        },
      },
      {
        id: "act-toggle-lang",
        group: t("spotlight.groups.actions"),
        title: t("spotlight.actions.toggleLang.title"),
        subtitle: t("spotlight.actions.toggleLang.subtitle"),
        description: t("spotlight.actions.toggleLang.description"),
        icon: "languages",
        keywords: "language persian farsi english rtl تغییر زبان فارسی انگلیسی",
        run: () => {
          closeSpotlight();
          toggleLanguage();
        },
      },
      {
        id: "act-toggle-sound",
        group: t("spotlight.groups.actions"),
        title: t("spotlight.actions.toggleSound.title"),
        subtitle: t("spotlight.actions.toggleSound.subtitle"),
        description: t("spotlight.actions.toggleSound.description"),
        icon: "volume-2",
        keywords: "sound audio ambient music mute صدا آهنگ",
        run: () => {
          closeSpotlight();
          handleSoundToggle();
        },
      }
    );

    return items;
  };

  const jumpToProjectCard = (projectId) => {
    activeFilter = "all";
    renderProjects();
    refreshIcons();
    setupMiniVisualControllers();

    const card =
      document.getElementById(`project-${projectId}`) ||
      document.getElementById(`spotlight-${projectId}`);
    if (!card) return;

    if (lenisInstance) {
      lenisInstance.scrollTo(card, { offset: -110, duration: 1.0 });
    } else {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    card.classList.add("is-highlighted");
    setTimeout(() => card.classList.remove("is-highlighted"), 1800);
  };

  const renderSpotlightList = (query = "") => {
    const resultsEl = document.getElementById("spotlight-results");
    if (!resultsEl) return;

    const q = query.trim().toLowerCase();
    const catalog = buildSpotlightCatalog();
    spotlightItems = q
      ? catalog.filter((item) =>
          `${item.title} ${item.subtitle} ${item.keywords}`
            .toLowerCase()
            .includes(q)
        )
      : catalog;

    if (spotlightSelectedIndex >= spotlightItems.length) {
      spotlightSelectedIndex = 0;
    }

    if (!spotlightItems.length) {
      resultsEl.innerHTML = `<div class="spotlight-group-label">${escapeHtml(
        t("spotlight.empty")
      )}</div>`;
      renderSpotlightPreview(null);
      return;
    }

    let lastGroup = "";
    const htmlParts = [];
    spotlightItems.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        htmlParts.push(
          `<div class="spotlight-group-label">${formatBiDiText(item.group)}</div>`
        );
      }
      const selected = idx === spotlightSelectedIndex ? "is-selected" : "";
      htmlParts.push(`
        <button
          type="button"
          class="spotlight-item tactile ${selected}"
          data-sp-idx="${idx}"
          role="option"
          aria-selected="${idx === spotlightSelectedIndex ? "true" : "false"}"
        >
          <span class="spotlight-item-left">
            <span class="spotlight-item-icon"><i data-lucide="${escapeHtml(item.icon)}" class="icon-xs"></i></span>
            <span class="spotlight-item-text">
              <span class="spotlight-item-title">${formatBiDiText(item.title)}</span>
              <span class="spotlight-item-sub">${formatBiDiText(item.subtitle)}</span>
            </span>
          </span>
          <i data-lucide="corner-down-left" class="icon-xs muted-label"></i>
        </button>`);
    });

    resultsEl.innerHTML = htmlParts.join("");
    refreshIcons();

    resultsEl.querySelectorAll(".spotlight-item").forEach((btn) => {
      const idx = Number(btn.dataset.spIdx);
      btn.addEventListener("mouseenter", () => {
        if (spotlightSelectedIndex !== idx) {
          spotlightSelectedIndex = idx;
          updateSpotlightSelection();
        }
      });
      btn.addEventListener("click", () => {
        ambientAudio.playTick(640);
        spotlightItems[idx]?.run();
      });
    });

    renderSpotlightPreview(spotlightItems[spotlightSelectedIndex]);
  };

  const updateSpotlightSelection = () => {
    const resultsEl = document.getElementById("spotlight-results");
    if (!resultsEl) return;
    resultsEl.querySelectorAll(".spotlight-item").forEach((el) => {
      const idx = Number(el.dataset.spIdx);
      const isSel = idx === spotlightSelectedIndex;
      el.classList.toggle("is-selected", isSel);
      el.setAttribute("aria-selected", isSel ? "true" : "false");
      if (isSel) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
    renderSpotlightPreview(spotlightItems[spotlightSelectedIndex]);
  };

  const FOCUSABLE_SEL =
    'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const trapModalFocus = (e, container) => {
    if (e.key !== "Tab" || !container) return;
    const focusables = Array.from(container.querySelectorAll(FOCUSABLE_SEL)).filter(
      (el) => el.offsetParent !== null
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const setModalActiveState = (isActive) => {
    document.body.classList.toggle("modal-open", isActive);
    if (lenisInstance) {
      if (isActive) lenisInstance.stop();
      else lenisInstance.start();
    }
    if (typeof window.__setSculpturePaused === "function") {
      window.__setSculpturePaused(isActive);
    }
  };

  const renderSpotlightPreview = (item) => {
    const previewEl = document.getElementById("spotlight-preview");
    if (!previewEl) return;

    if (!item) {
      previewEl.innerHTML = `<p class="spotlight-preview-desc">${escapeHtml(
        t("spotlight.previewHint")
      )}</p>`;
      return;
    }

    const matchedProj = item.projectId
      ? DATA.projects.find((p) => p.id === item.projectId)
      : null;

    let visualStage;
    if (matchedProj && matchedProj.videoPoster) {
      visualStage = `<div class="spotlight-preview-visual spotlight-preview-visual--media">
        ${renderPosterPicture(matchedProj.videoPoster, `${item.title} preview`, "project-stage-poster")}
        <div class="project-stage-scrim" aria-hidden="true"></div>
        <span class="mini-visual-badge">${formatBiDiText(item.group)}</span>
      </div>`;
    } else if (item.visual) {
      visualStage = `<div class="spotlight-preview-visual">${buildMiniVisualMarkup(item.visual, item.group)}</div>`;
    } else {
      visualStage = `<div class="spotlight-preview-visual"><i data-lucide="${escapeHtml(item.icon)}" style="width:28px;height:28px;color:var(--cyan);"></i></div>`;
    }

    const actionLabel = item.projectId
      ? item.url
        ? t("spotlight.openAction")
        : t("spotlight.jumpAction")
      : item.id.startsWith("sec-")
      ? t("spotlight.jumpAction")
      : t("spotlight.runAction");

    const pendingNote =
      item.projectId && !item.url
        ? `<p class="spotlight-preview-note">${formatBiDiText(t("spotlight.pendingNote"))}</p>`
        : "";

    const secondaryLiveBtn = item.liveUrl
      ? `<a href="${escapeHtml(item.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm tactile ripple-host">
           <span>${escapeHtml(t("work.liveLink"))}</span>
           <i data-lucide="external-link" class="icon-xs"></i>
         </a>`
      : "";

    const detailsBtn = item.projectId
      ? `<button type="button" id="sp-preview-details" class="btn btn-glass btn-sm tactile">
           <span>${escapeHtml(t("work.detailsBtn"))}</span>
         </button>`
      : "";

    const titleLogo = matchedProj
      ? renderProjectLogo(matchedProj, "project-logo-badge--sm")
      : "";

    const previewTech =
      matchedProj && matchedProj.tech && matchedProj.tech.length
        ? `<div class="project-tech-pills">${matchedProj.tech
            .slice(0, 3)
            .map(
              (tag) =>
                `<span class="project-tech-pill" dir="ltr" translate="no">${escapeHtml(tag)}</span>`
            )
            .join("")}</div>`
        : "";

    previewEl.innerHTML = `
      ${visualStage}
      <div class="spotlight-preview-head">
        <div class="project-title-left">
          ${titleLogo}
          <h4 class="spotlight-preview-title">${formatBiDiText(item.title)}</h4>
        </div>
        <p class="spotlight-preview-desc">${formatBiDiText(item.description)}</p>
        ${previewTech}
      </div>
      ${pendingNote}
      <div class="spotlight-preview-actions">
        <button type="button" id="sp-preview-run" class="btn btn-primary btn-sm tactile ripple-host">
          <span>${escapeHtml(actionLabel)}</span>
          <i data-lucide="arrow-up-right" class="icon-xs"></i>
        </button>
        ${secondaryLiveBtn}
        ${detailsBtn}
      </div>`;

    refreshIcons();
    setupMiniVisualControllers();
    const runBtn = document.getElementById("sp-preview-run");
    if (runBtn) {
      runBtn.addEventListener("click", () => {
        ambientAudio.playTick(650);
        item.run();
      });
    }
    const detBtn = document.getElementById("sp-preview-details");
    if (detBtn && item.projectId) {
      detBtn.addEventListener("click", () => {
        closeSpotlight(false);
        openProjectModal(item.projectId);
      });
    }
  };

  // --------------------------------------------------------------------------
  // PROJECT DETAIL MODAL
  // --------------------------------------------------------------------------
  const renderProjectModal = (proj, modeOverride = null) => {
    const win = document.getElementById("project-modal-window");
    if (!win || !proj) return;

    const visibleProjects = DATA.projects.filter(isProjectVisible);
    const idx = visibleProjects.findIndex((p) => p.id === proj.id);
    const prevProj =
      visibleProjects[(idx - 1 + visibleProjects.length) % visibleProjects.length];
    const nextProj = visibleProjects[(idx + 1) % visibleProjects.length];

    const { primaryUrl, liveUrl, botUrl, channelUrl } = resolveProjectUrls(proj);
    const title =
      currentLang === "fa" && proj.nameFa ? proj.nameFa : proj.name;
    const isLtrTitle = !(currentLang === "fa" && proj.nameFa);
    const bucketTitle = t(`work.buckets.${proj.bucket}.title`);
    const tagline = proj.tagline[currentLang] || proj.tagline.en;
    const desc = proj.description[currentLang] || proj.description.en;
    const actionLabel = proj.actionLabel[currentLang] || proj.actionLabel.en;
    const highlights = (proj.highlights && proj.highlights[currentLang]) || [];
    const hasVideo = Boolean(proj.video && proj.video.trim()) && supportsWebMVideo;
    const showVideo = hasVideo && modeOverride !== "visual";

    win.setAttribute("data-accent", proj.accent || "indigo");

    const primaryAction = primaryUrl
      ? `<a href="${escapeHtml(primaryUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm tactile ripple-host">
           <span>${formatBiDiText(actionLabel)}</span>
           <i data-lucide="arrow-up-right" class="icon-xs"></i>
         </a>`
      : `<span class="btn-pending"><i data-lucide="clock" class="icon-xs"></i><span>${escapeHtml(t("work.urlPending"))}</span></span>`;

    const secondaryAction =
      liveUrl && liveUrl !== primaryUrl
        ? `<a href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm tactile ripple-host">
             <span>${escapeHtml(t("work.liveLink"))}</span>
             <i data-lucide="external-link" class="icon-xs"></i>
           </a>`
        : "";

    const botAction = botUrl
      ? `<a href="${escapeHtml(botUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm tactile ripple-host">
           <span>${escapeHtml(t("work.tgBotLink"))}</span>
           <i data-lucide="send" class="icon-xs"></i>
         </a>`
      : "";

    const channelAction = channelUrl
      ? `<a href="${escapeHtml(channelUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm tactile ripple-host">
           <span>${escapeHtml(t("work.tgChannelLink"))}</span>
           <i data-lucide="radio" class="icon-xs"></i>
         </a>`
      : "";

    const modeTabs = hasVideo
      ? `<div class="project-modal-mode-tabs">
           <button type="button" class="project-modal-mode-tab tactile ${showVideo ? "is-active" : ""}" data-pm-mode="demo">${escapeHtml(t("work.demoTab"))}</button>
           <button type="button" class="project-modal-mode-tab tactile ${!showVideo ? "is-active" : ""}" data-pm-mode="visual">${escapeHtml(t("work.visualTab"))}</button>
         </div>`
      : "";

    const stageContent = showVideo
      ? `<video id="pm-video" class="project-modal-video" src="${escapeHtml(proj.video)}" autoplay muted loop playsinline controls preload="metadata"></video>`
      : proj.videoPoster
      ? `${renderPosterPicture(proj.videoPoster, `${title} UI preview`, "project-stage-poster")}<div class="project-stage-scrim" aria-hidden="true"></div>`
      : buildMiniVisualMarkup(proj.visual, null, proj.status);

    const highlightsHtml = highlights.length
      ? `<div class="project-modal-block">
           <span class="mono-micro">${escapeHtml(t("work.highlightsTitle"))}</span>
           <ul class="project-modal-highlights">
             ${highlights.map((h) => `<li>${formatBiDiText(h)}</li>`).join("")}
           </ul>
         </div>`
      : "";

    const techHtml =
      proj.tech && proj.tech.length
        ? `<div class="project-modal-block">
             <span class="mono-micro">${escapeHtml(t("work.stackTitle"))}</span>
             <div class="project-tech-pills">
               ${proj.tech.map((tag) => `<span class="project-tech-pill" dir="ltr" translate="no">${escapeHtml(tag)}</span>`).join("")}
             </div>
           </div>`
        : "";

    win.innerHTML = `
      <div class="project-modal-top">
        <div class="project-modal-meta">
          <span class="mini-visual-badge" style="position:static;">${formatBiDiText(bucketTitle)}</span>
          ${proj.featured ? `<span class="project-flagship-tag">${escapeHtml(t("work.flagshipTag"))}</span>` : ""}
          ${modeTabs}
        </div>
        <button type="button" id="pm-close" class="project-modal-close tactile" aria-label="${escapeHtml(t("work.closeDetails"))}">
          <i data-lucide="x" class="icon-sm"></i>
        </button>
      </div>

      <div class="mini-visual-stage project-modal-visual ${showVideo ? "has-video" : ""}">
        ${stageContent}
      </div>

      <div class="project-modal-header-row">
        ${renderProjectLogo(proj, "project-logo-badge--lg")}
        <div>
          <h3 id="project-modal-title" class="project-modal-title" ${isLtrTitle ? 'dir="ltr" translate="no"' : ""}>${formatBiDiText(title)}</h3>
          <p class="project-modal-tagline">${formatBiDiText(tagline)}</p>
        </div>
      </div>

      <p class="project-modal-desc">${formatBiDiText(desc)}</p>

      ${highlightsHtml}
      ${techHtml}

      <div class="project-modal-footer">
        <div class="project-modal-links">
          ${primaryAction}
          ${secondaryAction}
          ${botAction}
          ${channelAction}
        </div>
        <div class="project-modal-nav">
          <button type="button" id="pm-prev" class="btn btn-glass btn-sm tactile" data-target="${escapeHtml(prevProj.id)}">
            <i data-lucide="chevron-left" class="icon-xs"></i>
            <span>${escapeHtml(t("work.prevProject"))}</span>
          </button>
          <button type="button" id="pm-next" class="btn btn-glass btn-sm tactile" data-target="${escapeHtml(nextProj.id)}">
            <span>${escapeHtml(t("work.nextProject"))}</span>
            <i data-lucide="chevron-right" class="icon-xs"></i>
          </button>
        </div>
      </div>`;

    refreshIcons();
    setupMiniVisualControllers();

    if (showVideo) {
      const pmVid = document.getElementById("pm-video");
      bindVideoStartOffset(pmVid, Number(proj.videoStart || 0));
    }

    win.querySelectorAll("[data-pm-mode]").forEach((tab) => {
      tab.addEventListener("click", () => {
        ambientAudio.playTick(600);
        renderProjectModal(proj, tab.dataset.pmMode);
      });
    });

    document.getElementById("pm-close")?.addEventListener("click", closeProjectModal);
    document.getElementById("pm-prev")?.addEventListener("click", () => openProjectModal(prevProj.id));
    document.getElementById("pm-next")?.addEventListener("click", () => openProjectModal(nextProj.id));
  };

  const openProjectModal = (projectId) => {
    const overlay = document.getElementById("project-modal-overlay");
    const proj = DATA.projects.find((p) => p.id === projectId && isProjectVisible(p));
    if (!overlay || !proj) return;

    if (!activeModalProjectId && document.activeElement instanceof HTMLElement) {
      lastFocusedEl = document.activeElement;
    }
    stopAllInlineDemos();
    closeMobileNav();
    activeModalProjectId = projectId;
    renderProjectModal(proj);
    overlay.hidden = false;
    setModalActiveState(true);
    ambientAudio.playTick(630);
    requestAnimationFrame(() => {
      document.getElementById("pm-close")?.focus();
    });
  };

  const closeProjectModal = (restoreFocus = true) => {
    const overlay = document.getElementById("project-modal-overlay");
    if (!overlay || overlay.hidden) return;
    document.getElementById("pm-video")?.pause();
    activeModalProjectId = null;
    overlay.hidden = true;
    setModalActiveState(false);
    if (restoreFocus && lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  };

  const openSpotlight = () => {
    const overlay = document.getElementById("spotlight-overlay");
    const input = document.getElementById("spotlight-input");
    if (!overlay || !input) return;

    if (document.activeElement instanceof HTMLElement) {
      lastFocusedEl = document.activeElement;
    }
    stopAllInlineDemos();
    closeMobileNav();
    spotlightOpen = true;
    spotlightSelectedIndex = 0;
    overlay.hidden = false;
    input.value = "";
    renderSpotlightList("");
    setModalActiveState(true);
    requestAnimationFrame(() => input.focus());
    ambientAudio.playTick(620);
  };

  const closeSpotlight = (restoreFocus = true) => {
    const overlay = document.getElementById("spotlight-overlay");
    if (!overlay || overlay.hidden) return;
    spotlightOpen = false;
    overlay.hidden = true;
    setModalActiveState(false);
    if (restoreFocus && lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  };

  // --------------------------------------------------------------------------
  // MOBILE NAVIGATION POPOVER
  // --------------------------------------------------------------------------
  const closeMobileNav = () => {
    const drawer = document.getElementById("mobile-nav-drawer");
    const btn = document.getElementById("btn-mobile-nav");
    if (!drawer || !btn || !mobileMenuOpen) return;
    mobileMenuOpen = false;
    drawer.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  };

  const toggleMobileNav = () => {
    const drawer = document.getElementById("mobile-nav-drawer");
    const btn = document.getElementById("btn-mobile-nav");
    if (!drawer || !btn) return;
    mobileMenuOpen = !mobileMenuOpen;
    drawer.hidden = !mobileMenuOpen;
    btn.setAttribute("aria-expanded", mobileMenuOpen ? "true" : "false");
    ambientAudio.playTick(590);
  };

  // --------------------------------------------------------------------------
  // GSAP + LENIS + SCROLL PROGRESS TRACKING
  // --------------------------------------------------------------------------
  const setupScrollAndMotion = () => {
    if (window.Lenis && !prefersReducedMotion && deviceTier !== "low") {
      lenisInstance = new window.Lenis({
        duration: 1.08,
        easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
        smoothWheel: true,
      });

      if (window.gsap && window.ScrollTrigger) {
        lenisInstance.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => {
          if (!document.hidden) lenisInstance.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          if (!document.hidden) lenisInstance.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    }

    if (
      window.gsap &&
      window.ScrollTrigger &&
      !prefersReducedMotion &&
      deviceTier !== "low"
    ) {
      window.gsap.registerPlugin(window.ScrollTrigger);

      window.gsap.from(".gs-hero", {
        y: 20,
        opacity: 0,
        duration: 0.78,
        stagger: 0.075,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      document.querySelectorAll(".gs-reveal").forEach((el) => {
        window.gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 89%",
            once: true,
          },
        });
      });
    }

    const sections = Array.from(document.querySelectorAll("section[data-chapter]"));
    const updateActiveChapter = () => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const pct = Math.min(Math.max((scrollY / maxScroll) * 100, 0), 100);
      const fillEl = document.getElementById("chapter-track-fill");
      if (fillEl) fillEl.style.height = `${pct.toFixed(1)}%`;

      let currentId = sections[0]?.dataset.chapter || "hero";
      const mid = scrollY + window.innerHeight * 0.38;
      for (const sec of sections) {
        if (sec.offsetTop <= mid) {
          currentId = sec.dataset.chapter;
        }
      }

      document.querySelectorAll(".chapter-dot-btn").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.target === `#${currentId}`);
      });
      document
        .querySelectorAll(".nav-link, .mobile-nav-link")
        .forEach((link) => {
          link.classList.toggle(
            "is-active",
            link.getAttribute("href") === `#${currentId}`
          );
        });
    };

    window.addEventListener("scroll", updateActiveChapter, { passive: true });
    updateActiveChapter();
  };

  // --------------------------------------------------------------------------
  // LANGUAGE & SOUND ACTIONS
  // --------------------------------------------------------------------------
  const applyLanguage = (lang, announce = false) => {
    currentLang = lang === "fa" ? "fa" : "en";
    localStorage.setItem(STORAGE_KEY, currentLang);

    const html = document.documentElement;
    html.lang = currentLang;
    html.dir = currentLang === "fa" ? "rtl" : "ltr";
    document.body.classList.toggle("lang-fa", currentLang === "fa");
    document.body.classList.toggle("lang-en", currentLang === "en");

    renderStaticI18n();
    renderChapterRail();
    renderAbout();
    renderProjects();
    renderStack();
    renderOptionalSocials();
    refreshIcons();
    setupMiniVisualControllers();
    refreshScrollTriggers();

    if (announce) {
      showToast(t("toasts.langChanged"));
    }
  };

  const toggleLanguage = () => {
    ambientAudio.playTick(600);
    applyLanguage(currentLang === "en" ? "fa" : "en", true);
  };

  const handleSoundToggle = async () => {
    const btn = document.getElementById("btn-sound");
    const playing = await ambientAudio.toggle();
    if (btn) {
      btn.classList.toggle("is-playing", playing);
      btn.setAttribute("aria-pressed", playing ? "true" : "false");
    }
    showToast(playing ? t("toasts.soundOn") : t("toasts.soundOff"));
  };

  const copyEmail = async () => {
    const email = DATA.identity.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }

    const copyBtn = document.getElementById("btn-copy-email");
    const emailCard = document.getElementById("contact-email-card");
    const label = document.getElementById("copy-email-label");

    if (copyBtn) copyBtn.classList.add("is-copied");
    if (emailCard) emailCard.classList.add("is-copied");
    if (label) label.textContent = t("contact.copiedBtn");

    setTimeout(() => {
      if (copyBtn) copyBtn.classList.remove("is-copied");
      if (emailCard) emailCard.classList.remove("is-copied");
      if (label) label.textContent = t("contact.copyBtn");
    }, 1800);

    ambientAudio.playTick(720);
    showToast(t("toasts.emailCopied"));
  };

  // --------------------------------------------------------------------------
  // EVENT BINDINGS & INIT
  // --------------------------------------------------------------------------
  const bindEvents = () => {
    document.getElementById("btn-lang")?.addEventListener("click", toggleLanguage);
    document.getElementById("btn-sound")?.addEventListener("click", handleSoundToggle);
    document.getElementById("btn-spotlight")?.addEventListener("click", openSpotlight);
    document.getElementById("hero-kbd-trigger")?.addEventListener("click", openSpotlight);
    document.getElementById("btn-copy-email")?.addEventListener("click", copyEmail);
    document.getElementById("btn-mobile-nav")?.addEventListener("click", toggleMobileNav);

    document.getElementById("spotlight-backdrop")?.addEventListener("click", closeSpotlight);
    document.getElementById("spotlight-close-btn")?.addEventListener("click", closeSpotlight);
    document.getElementById("project-modal-backdrop")?.addEventListener("click", closeProjectModal);

    document.getElementById("spotlight-input")?.addEventListener("input", (e) => {
      spotlightSelectedIndex = 0;
      renderSpotlightList(e.target.value);
    });

    // Close mobile menu when clicking outside
    document.addEventListener("pointerdown", (e) => {
      if (mobileMenuOpen && !e.target.closest(".nav-shell")) {
        closeMobileNav();
      }
    });

    // Visibility pause/resume for mini-visuals
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && mvRafId) {
        cancelAnimationFrame(mvRafId);
        mvRafId = null;
      } else if (!document.hidden && visibleCanvases.size > 0) {
        kickMiniVisuals();
      }
    });

    // Global keyboard shortcuts (Cmd+K / Ctrl+K, Arrows, Enter, Esc)
    window.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (spotlightOpen) closeSpotlight();
        else openSpotlight();
        return;
      }

      if (e.key === "Escape" && mobileMenuOpen) {
        closeMobileNav();
      }

      if (activeModalProjectId) {
        if (e.key === "Tab") {
          trapModalFocus(e, document.getElementById("project-modal-window"));
          return;
        }
        if (e.key === "Escape") {
          e.preventDefault();
          closeProjectModal();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          const list = DATA.projects.filter(isProjectVisible);
          const idx = list.findIndex((p) => p.id === activeModalProjectId);
          if (idx >= 0) {
            const isRtl = document.documentElement.dir === "rtl";
            const forward = e.key === "ArrowRight" ? (isRtl ? -1 : 1) : (isRtl ? 1 : -1);
            const next = list[(idx + forward + list.length) % list.length];
            openProjectModal(next.id);
          }
        }
        return;
      }

      if (!spotlightOpen) return;

      if (e.key === "Tab") {
        trapModalFocus(e, document.querySelector(".spotlight-window"));
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        closeSpotlight();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (spotlightItems.length) {
          spotlightSelectedIndex =
            (spotlightSelectedIndex + 1) % spotlightItems.length;
          updateSpotlightSelection();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (spotlightItems.length) {
          spotlightSelectedIndex =
            (spotlightSelectedIndex - 1 + spotlightItems.length) %
            spotlightItems.length;
          updateSpotlightSelection();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        spotlightItems[spotlightSelectedIndex]?.run();
      }
    });

    // Smooth anchor navigation
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (href && href.length > 1) {
          e.preventDefault();
          closeMobileNav();
          ambientAudio.playTick(540);
          scrollToSection(href);
        }
      });
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    applyLanguage(currentLang, false);
    bindEvents();
    setupTactileFeedback();
    PointerEngine.init();
    setupScrollAndMotion();
    runEarlyFpsProbe();
  });
})();
