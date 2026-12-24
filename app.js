/**
 * ============================================================================
 * PORTFOLIO APPLICATION LOGIC (@Not-MTN)
 * ============================================================================
 * Handles:
 *  - Bilingual EN / FA (RTL) rendering & localStorage persistence
 *  - Project spotlights, bucket filtering & live animated mini-visuals
 *  - Lenis Smooth Scroll + GSAP ScrollTrigger reveals & chapter progress
 *  - Cmd+K / Ctrl+K Spotlight command launcher with keyboard navigation
 *  - Web Audio synthesized ambient pad + subtle UI ticks (OFF by default)
 *  - Magnetic buttons & cursor-tracking card spotlight sheen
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

  // --------------------------------------------------------------------------
  // STATE
  // --------------------------------------------------------------------------
  const STORAGE_KEY = "notmtn_lang";
  let currentLang = localStorage.getItem(STORAGE_KEY) === "fa" ? "fa" : "en";
  let activeFilter = "all";
  let activeAskId = DATA.copy.en.about.askTopics[0]?.id || null;
  let lenisInstance = null;
  let toastTimer = null;

  // Spotlight state
  let spotlightOpen = false;
  let spotlightItems = [];
  let spotlightSelectedIndex = 0;

  // --------------------------------------------------------------------------
  // HELPERS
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
    const liveUrl = proj.liveUrlKey ? (DATA.urls[proj.liveUrlKey] || "").trim() : "";
    const keyUrl = proj.urlKey ? (DATA.urls[proj.urlKey] || "").trim() : "";
    const repoUrl = (proj.repoUrl || "").trim();
    const primaryUrl = repoUrl || keyUrl || liveUrl;
    return { primaryUrl, liveUrl, repoUrl };
  };

  const showToast = (msg) => {
    const toast = document.getElementById("toast");
    const msgEl = document.getElementById("toast-message");
    if (!toast || !msgEl) return;

    msgEl.textContent = msg;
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
      lenisInstance.scrollTo(target, { offset: -64, duration: 1.05 });
    } else {
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  const refreshIcons = () => {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  };

  const refreshScrollTriggers = () => {
    if (window.ScrollTrigger) {
      requestAnimationFrame(() => {
        window.ScrollTrigger.refresh();
      });
    }
    if (typeof window.__refreshSculptureLayout === "function") {
      window.__refreshSculptureLayout();
    }
  };

  // --------------------------------------------------------------------------
  // WEB AUDIO AMBIENT SOUND SYNTHESIZER (Strictly OFF by default)
  // --------------------------------------------------------------------------
  const ambientAudio = (() => {
    let ctx = null;
    let masterGain = null;
    let isPlaying = false;
    let nodes = [];
    let lfo = null;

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

        // Slow LFO sweeping the warm filter
        lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = "sine";
        lfo.frequency.value = 0.07;
        lfoGain.gain.value = 110;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();

        // Warm dark-ambient chord (D2, A2, E3, F3)
        const voices = [
          { freq: 73.42, type: "sine", gain: 0.36, detune: -4 },
          { freq: 110.0, type: "triangle", gain: 0.18, detune: 3 },
          { freq: 164.81, type: "sine", gain: 0.14, detune: -6 },
          { freq: 174.61, type: "sine", gain: 0.12, detune: 5 },
        ];

        nodes = voices.map((v) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = v.type;
          osc.frequency.value = v.freq;
          osc.detune.value = v.detune;
          g.gain.value = v.gain;
          osc.connect(g);
          g.connect(filter);
          osc.start();
          return { osc, g };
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
        masterGain.gain.linearRampToValueAtTime(0.085, now + 1.1);
        isPlaying = true;
      } else {
        masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.55);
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
      g.gain.linearRampToValueAtTime(0.024, now + 0.006);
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
  // MINI-VISUALS FOR PROJECT CARDS & SPOTLIGHT PREVIEW
  // --------------------------------------------------------------------------
  const buildMiniVisualMarkup = (visualKey, badgeText) => {
    const badge = badgeText
      ? `<span class="mini-visual-badge">${escapeHtml(badgeText)}</span>`
      : "";

    switch (visualKey) {
      case "waveform":
        return `${badge}<canvas class="mv-canvas" data-mv="waveform" aria-hidden="true"></canvas>`;
      case "graph":
        return `${badge}<canvas class="mv-canvas" data-mv="graph" aria-hidden="true"></canvas>`;
      case "relay":
      case "relay_alt":
        return `${badge}<canvas class="mv-canvas" data-mv="${visualKey}" aria-hidden="true"></canvas>`;
      case "ring":
        return `${badge}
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
        return `${badge}
          <svg class="mv-svg" viewBox="0 0 240 110" aria-hidden="true">
            <line x1="26" y1="24" x2="214" y2="24" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
            <line x1="26" y1="55" x2="214" y2="55" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
            <line x1="26" y1="86" x2="214" y2="86" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
            <rect class="mv-bar" x="30" y="18" width="96" height="12" rx="6" fill="rgba(99,102,241,0.72)"/>
            <rect class="mv-bar mv-bar-2" x="72" y="49" width="122" height="12" rx="6" fill="rgba(34,211,238,0.74)"/>
            <rect class="mv-bar mv-bar-3" x="44" y="80" width="84" height="12" rx="6" fill="rgba(165,243,252,0.55)"/>
          </svg>`;
      case "macro": {
        const keys = Array.from({ length: 8 }, (_, idx) => {
          const lit = idx === 1 || idx === 6 ? "is-lit" : "";
          return `<div class="mv-macro-key ${lit}" data-key-idx="${idx}"><span></span></div>`;
        }).join("");
        return `${badge}<div class="mv-macro-grid" aria-hidden="true">${keys}</div>`;
      }
      case "bot":
        return `${badge}
          <div class="mv-bot-flow" dir="ltr" aria-hidden="true">
            <div class="mv-bot-msg mv-bot-msg--cmd">/shop · /verify</div>
            <div class="mv-bot-msg mv-bot-msg--reply">✓ synced · active</div>
          </div>`;
      default:
        return badge;
    }
  };

  // Canvas animation manager for mini-visuals
  const miniCanvasSet = new Set();
  let macroInterval = null;

  const setupMiniVisualControllers = () => {
    miniCanvasSet.clear();
    document.querySelectorAll(".mv-canvas").forEach((canvas) => {
      miniCanvasSet.add(canvas);
    });

    // Interactive macro key hover/pulse
    document.querySelectorAll(".mv-macro-grid").forEach((grid) => {
      const keys = Array.from(grid.querySelectorAll(".mv-macro-key"));
      keys.forEach((key) => {
        key.addEventListener("mouseenter", () => {
          keys.forEach((k) => k.classList.remove("is-lit"));
          key.classList.add("is-lit");
          ambientAudio.playTick(680);
        });
      });
    });

    clearInterval(macroInterval);
    if (!prefersReducedMotion) {
      let step = 0;
      macroInterval = setInterval(() => {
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
      }, 1150);
    }
  };

  const drawMiniCanvas = (canvas, timeSec) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = rect.width;
    const h = rect.height;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const kind = canvas.dataset.mv;

    if (kind === "waveform") {
      const bars = 26;
      const gap = 4;
      const totalW = bars * 4 + (bars - 1) * gap;
      const startX = (w - totalW) / 2;
      for (let i = 0; i < bars; i++) {
        const wave =
          Math.sin(timeSec * 3.1 + i * 0.48) * 0.5 +
          Math.cos(timeSec * 1.9 - i * 0.27) * 0.5;
        const barH = 10 + (0.5 + 0.5 * wave) * (h * 0.54);
        const x = startX + i * (4 + gap);
        const y = (h - barH) / 2;
        const grad = ctx.createLinearGradient(x, y, x, y + barH);
        grad.addColorStop(0, "rgba(34, 211, 238, 0.92)");
        grad.addColorStop(1, "rgba(99, 102, 241, 0.65)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, 4, barH, 2);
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
        x: p.x * w + Math.sin(timeSec * 1.1 + idx) * 4,
        y: p.y * h + Math.cos(timeSec * 0.9 + idx * 1.3) * 4,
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

      ctx.strokeStyle = "rgba(129, 140, 248, 0.42)";
      ctx.lineWidth = 1.25;
      edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.lineTo(pts[b].x, pts[b].y);
        ctx.stroke();
      });

      pts.forEach((p, idx) => {
        const pulse = 3.6 + Math.sin(timeSec * 2.2 + idx) * 1.0;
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
          ? "rgba(52, 211, 153, 0.38)"
          : "rgba(34, 211, 238, 0.38)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(nodes[0].x, nodes[0].y);
      ctx.quadraticCurveTo(w * 0.5, h * 0.12, nodes[2].x, nodes[2].y);
      ctx.stroke();

      // Traveling encrypted packet dot
      const prog = (timeSec * 0.48) % 1;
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
      ctx.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = kind === "relay" ? "#34d399" : "#22d3ee";
      ctx.fill();

      nodes.forEach((n, idx) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, idx === 1 ? 5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.fill();
      });
    }
  };

  let miniVisualStart = performance.now();
  const animateMiniVisuals = (now) => {
    const tSec = prefersReducedMotion ? 1.2 : (now - miniVisualStart) * 0.001;
    miniCanvasSet.forEach((canvas) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.bottom >= -40 && rect.top <= window.innerHeight + 40) {
        drawMiniCanvas(canvas, tSec);
      }
    });
    if (!prefersReducedMotion) {
      requestAnimationFrame(animateMiniVisuals);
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
        .map((p) => {
          // Wrap @Not-MTN in ltr isolate when in Persian
          const html = escapeHtml(p).replace(
            /@Not-MTN/g,
            '<span dir="ltr">@Not-MTN</span>'
          );
          return `<p>${html}</p>`;
        })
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
          <dd>${escapeHtml(r.value)}</dd>
        </div>`
        )
        .join("");
    }

    const timelineList = document.getElementById("timeline-list");
    if (timelineList) {
      timelineList.innerHTML = DATA.timeline
        .map((item) => {
          const year = currentLang === "fa" && item.yearFa ? item.yearFa : item.year;
          const text = escapeHtml(item[currentLang]).replace(
            /@Not-MTN/g,
            '<span dir="ltr">@Not-MTN</span>'
          );
          return `
          <li class="timeline-item">
            <span class="timeline-year" dir="ltr">${escapeHtml(year)}</span>
            <p class="timeline-text">${text}</p>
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
        class="ask-chip ${activeAskId === topic.id ? "is-active" : ""}"
        data-ask-id="${escapeHtml(topic.id)}"
        role="tab"
        aria-selected="${activeAskId === topic.id ? "true" : "false"}"
      >
        ${escapeHtml(topic.label)}
      </button>`
      )
      .join("");

    const activeTopic = topics.find((item) => item.id === activeAskId);
    if (activeTopic) {
      answerText.textContent = activeTopic.answer;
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
        setTimeout(refreshScrollTriggers, 360);
      });
    });
  };

  const renderProjectCard = (proj, isFeatured) => {
    const { primaryUrl, liveUrl } = resolveProjectUrls(proj);
    const title =
      currentLang === "fa" && proj.nameFa ? proj.nameFa : proj.name;
    const isLtrTitle = !(currentLang === "fa" && proj.nameFa);
    const bucketTitle = t(`work.buckets.${proj.bucket}.title`);
    const tagline = proj.tagline[currentLang] || proj.tagline.en;
    const desc = proj.description[currentLang] || proj.description.en;
    const actionLabel =
      proj.actionLabel[currentLang] || proj.actionLabel.en;

    const actionHtml = primaryUrl
      ? `<a href="${escapeHtml(primaryUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm magnetic">
           <span>${escapeHtml(actionLabel)}</span>
           <i data-lucide="arrow-up-right" class="icon-xs"></i>
         </a>`
      : `<span class="btn-pending" title="${escapeHtml(t("toasts.urlPending"))}">
           <i data-lucide="clock" class="icon-xs"></i>
           <span>${escapeHtml(t("work.urlPending"))}</span>
         </span>`;

    const secondaryLiveHtml =
      liveUrl && liveUrl !== primaryUrl
        ? `<a href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm magnetic">
             <span>${escapeHtml(t("work.liveLink"))}</span>
             <i data-lucide="external-link" class="icon-xs"></i>
           </a>`
        : "";

    return `
      <article
        class="glass-card spotlight-card project-card ${isFeatured ? "project-card--featured" : ""}"
        id="${isFeatured ? `spotlight-${proj.id}` : `project-${proj.id}`}"
        data-project-id="${escapeHtml(proj.id)}"
      >
        <div class="mini-visual-stage">
          ${buildMiniVisualMarkup(proj.visual, isFeatured ? bucketTitle : null)}
        </div>
        <div class="project-body">
          <div class="project-title-row">
            <h4 class="project-name" ${isLtrTitle ? 'dir="ltr"' : ""}>${escapeHtml(title)}</h4>
          </div>
          <span class="project-tagline">${escapeHtml(tagline)}</span>
          <p class="project-desc">${escapeHtml(desc)}</p>
        </div>
        <div class="project-footer">
          ${actionHtml}
          ${secondaryLiveHtml}
        </div>
      </article>`;
  };

  const renderProjects = () => {
    const visibleProjects = DATA.projects.filter(isProjectVisible);

    // 1. Flagship Spotlights
    const spotlightsGrid = document.getElementById("spotlights-grid");
    if (spotlightsGrid) {
      const featured = visibleProjects.filter((p) => p.featured);
      spotlightsGrid.innerHTML = featured
        .map((p) => renderProjectCard(p, true))
        .join("");
    }

    // 2. Filter Pills
    const filterContainer = document.getElementById("project-filters");
    if (filterContainer) {
      const filters = t("work.filters");
      filterContainer.innerHTML = filters
        .map(
          (f) => `
        <button
          type="button"
          class="filter-pill ${activeFilter === f.id ? "is-active" : ""}"
          data-filter="${escapeHtml(f.id)}"
        >
          ${escapeHtml(f.label)}
        </button>`
        )
        .join("");

      filterContainer.querySelectorAll(".filter-pill").forEach((btn) => {
        btn.addEventListener("click", () => {
          ambientAudio.playTick(590);
          activeFilter = btn.dataset.filter;
          renderProjects();
          refreshIcons();
          setupMiniVisualControllers();
          setupMagneticAndSpotlightCards();
          refreshScrollTriggers();
        });
      });
    }

    // 3. Full Index Organized into 3 Buckets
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
                <span class="bucket-badge">${escapeHtml(meta.badge)}</span>
                <h4 class="bucket-title">${escapeHtml(meta.title)}</h4>
              </div>
              <p class="bucket-subtitle">${escapeHtml(meta.subtitle)}</p>
            </div>
            <div class="bucket-grid">
              ${items.map((p) => renderProjectCard(p, false)).join("")}
            </div>
          </div>`;
        })
        .join("");
    }
  };

  const renderStack = () => {
    const stackGrid = document.getElementById("stack-grid");
    if (!stackGrid) return;
    const groups = t("stack.groups");
    stackGrid.innerHTML = groups
      .map(
        (group) => `
      <div class="glass-card spotlight-card stack-group-card gs-reveal">
        <h3 class="stack-group-title">${escapeHtml(group.title)}</h3>
        <div class="stack-pills">
          ${group.items
            .map((item) => `<span class="stack-pill" dir="ltr">${escapeHtml(item)}</span>`)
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
      <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm magnetic">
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
        icon: p.bucket === "bots" ? "bot" : p.bucket === "services" ? "globe" : "layers",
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
        keywords: "email copy contact gmail mail",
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
    setupMagneticAndSpotlightCards();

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
          `<div class="spotlight-group-label">${escapeHtml(item.group)}</div>`
        );
      }
      const selected = idx === spotlightSelectedIndex ? "is-selected" : "";
      htmlParts.push(`
        <button
          type="button"
          class="spotlight-item ${selected}"
          data-sp-idx="${idx}"
          role="option"
          aria-selected="${idx === spotlightSelectedIndex ? "true" : "false"}"
        >
          <span class="spotlight-item-left">
            <span class="spotlight-item-icon"><i data-lucide="${escapeHtml(item.icon)}" class="icon-xs"></i></span>
            <span>
              <span class="spotlight-item-title">${escapeHtml(item.title)}</span>
              <span class="spotlight-item-sub">${escapeHtml(item.subtitle)}</span>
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

  const renderSpotlightPreview = (item) => {
    const previewEl = document.getElementById("spotlight-preview");
    if (!previewEl) return;

    if (!item) {
      previewEl.innerHTML = `<p class="spotlight-preview-desc">${escapeHtml(
        t("spotlight.previewHint")
      )}</p>`;
      return;
    }

    const visualStage = item.visual
      ? `<div class="spotlight-preview-visual">${buildMiniVisualMarkup(item.visual, item.group)}</div>`
      : `<div class="spotlight-preview-visual"><i data-lucide="${escapeHtml(item.icon)}" style="width:28px;height:28px;color:var(--cyan);"></i></div>`;

    const actionLabel = item.projectId
      ? item.url
        ? t("spotlight.openAction")
        : t("spotlight.jumpAction")
      : item.id.startsWith("sec-")
      ? t("spotlight.jumpAction")
      : t("spotlight.runAction");

    const pendingNote =
      item.projectId && !item.url
        ? `<p class="spotlight-preview-note">${escapeHtml(t("spotlight.pendingNote"))}</p>`
        : "";

    const secondaryLiveBtn = item.liveUrl
      ? `<a href="${escapeHtml(item.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass btn-sm">
           <span>${escapeHtml(t("work.liveLink"))}</span>
           <i data-lucide="external-link" class="icon-xs"></i>
         </a>`
      : "";

    previewEl.innerHTML = `
      ${visualStage}
      <div>
        <h4 class="spotlight-preview-title">${escapeHtml(item.title)}</h4>
        <p class="spotlight-preview-desc">${escapeHtml(item.description)}</p>
      </div>
      ${pendingNote}
      <div class="spotlight-preview-actions">
        <button type="button" id="sp-preview-run" class="btn btn-primary btn-sm">
          <span>${escapeHtml(actionLabel)}</span>
          <i data-lucide="arrow-up-right" class="icon-xs"></i>
        </button>
        ${secondaryLiveBtn}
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
  };

  const openSpotlight = () => {
    const overlay = document.getElementById("spotlight-overlay");
    const input = document.getElementById("spotlight-input");
    if (!overlay || !input) return;

    spotlightOpen = true;
    spotlightSelectedIndex = 0;
    overlay.hidden = false;
    input.value = "";
    renderSpotlightList("");
    if (lenisInstance) lenisInstance.stop();
    requestAnimationFrame(() => input.focus());
    ambientAudio.playTick(620);
  };

  const closeSpotlight = () => {
    const overlay = document.getElementById("spotlight-overlay");
    if (!overlay || overlay.hidden) return;
    spotlightOpen = false;
    overlay.hidden = true;
    if (lenisInstance) lenisInstance.start();
  };

  // --------------------------------------------------------------------------
  // MAGNETIC BUTTONS & CURSOR SPOTLIGHT SHEEN
  // --------------------------------------------------------------------------
  const setupMagneticAndSpotlightCards = () => {
    if (!isDesktopPointer || prefersReducedMotion) return;

    document.querySelectorAll(".spotlight-card").forEach((card) => {
      if (card.dataset.spBound) return;
      card.dataset.spBound = "1";
      let rafPending = false;
      let mx = "50%";
      let my = "50%";

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        mx = `${e.clientX - rect.left}px`;
        my = `${e.clientY - rect.top}px`;
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(() => {
            card.style.setProperty("--mx", mx);
            card.style.setProperty("--my", my);
            rafPending = false;
          });
        }
      });
    });

    document.querySelectorAll(".magnetic").forEach((el) => {
      if (el.dataset.magBound) return;
      el.dataset.magBound = "1";
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  };

  // --------------------------------------------------------------------------
  // GSAP + LENIS + SCROLL CHAPTER TRACKING
  // --------------------------------------------------------------------------
  const setupScrollAndMotion = () => {
    if (window.Lenis && !prefersReducedMotion) {
      lenisInstance = new window.Lenis({
        duration: 1.12,
        easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
        smoothWheel: true,
      });

      if (window.gsap && window.ScrollTrigger) {
        lenisInstance.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => {
          lenisInstance.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenisInstance.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    }

    if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
      window.gsap.registerPlugin(window.ScrollTrigger);

      // Calm hero stagger
      window.gsap.from(".gs-hero", {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      // Scroll-triggered reveals
      document.querySelectorAll(".gs-reveal").forEach((el) => {
        window.gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.72,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });
    }

    // Active chapter + scroll fill tracking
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
      document.querySelectorAll(".nav-link").forEach((link) => {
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
    setupMagneticAndSpotlightCards();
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

    const label = document.getElementById("copy-email-label");
    if (label) {
      label.textContent = t("contact.copiedBtn");
      setTimeout(() => {
        label.textContent = t("contact.copyBtn");
      }, 2000);
    }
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

    document.getElementById("spotlight-backdrop")?.addEventListener("click", closeSpotlight);
    document.getElementById("spotlight-close-btn")?.addEventListener("click", closeSpotlight);

    document.getElementById("spotlight-input")?.addEventListener("input", (e) => {
      spotlightSelectedIndex = 0;
      renderSpotlightList(e.target.value);
    });

    // Global keyboard shortcuts (Cmd+K / Ctrl+K, Arrows, Enter, Esc)
    window.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (spotlightOpen) closeSpotlight();
        else openSpotlight();
        return;
      }

      if (!spotlightOpen) return;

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
          ambientAudio.playTick(540);
          scrollToSection(href);
        }
      });
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    applyLanguage(currentLang, false);
    bindEvents();
    setupScrollAndMotion();
    requestAnimationFrame(animateMiniVisuals);
  });
})();
