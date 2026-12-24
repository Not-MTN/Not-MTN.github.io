/**
 * ============================================================================
 * PORTFOLIO CONFIGURATION & BILINGUAL CONTENT (EN / FA)
 * ============================================================================
 * Edit this file to update links, live status, timeline years, social URLs,
 * project visibility toggles, or copy in English and Persian (Farsi).
 */

window.PORTFOLIO_DATA = {
  // --------------------------------------------------------------------------
  // 1. QUICK-EDIT URLS & FEATURE TOGGLES
  // --------------------------------------------------------------------------
  urls: {
    MYNX_VPN_URL: "https://mynx.covsl.shop/",
    MYNX_TG_BOT_URL: "https://t.me/MYNXShopBot",
    MYNX_TG_CHANNEL_URL: "", // <-- Paste MYNX Telegram channel URL (e.g. "https://t.me/...")
    MIKO_BOT_URL: "https://t.me/MikoMikoGame_Bot",
    PLANNER_LIVE_URL: "https://matin-habit-tracker.vercel.app/",
    MATCHAT_LIVE_URL: "https://mat-chat-tau.vercel.app/",
  },

  toggles: {
    enableSoundByDefault: false, // Must remain false (Web Audio starts only on user click)
  },

  // --------------------------------------------------------------------------
  // 2. IDENTITY, HANDLES & SOCIALS
  // --------------------------------------------------------------------------
  identity: {
    handle: "@Not-MTN",
    telegramHandle: "@Not_MTN", // Underscore on Telegram
    email: "kazemivandmatin@gmail.com",
    githubUrl: "https://github.com/Not-MTN",
    telegramUrl: "https://t.me/Not_MTN",
    optionalSocials: [
      {
        id: "instagram",
        label: { en: "Instagram", fa: "اینستاگرام" },
        handle: "",
        url: "", // <-- Paste Instagram URL to enable
        icon: "instagram",
      },
      {
        id: "x",
        label: { en: "X / Twitter", fa: "ایکس (توییتر)" },
        handle: "",
        url: "", // <-- Paste X/Twitter URL to enable
        icon: "twitter",
      },
      {
        id: "discord",
        label: { en: "Discord", fa: "دیسکورد" },
        handle: "",
        url: "", // <-- Paste Discord invite/profile URL to enable
        icon: "message-circle",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 3. TIMELINE (Edit [YEAR] placeholders here)
  // --------------------------------------------------------------------------
  timeline: [
    {
      year: "Summer 2025",
      yearFa: "تابستان ۲۰۲۵",
      en: "Started coding by pulling projects apart and shipping small experiments.",
      fa: "کدنویسی رو با باز کردن پروژه‌های مختلف و ساختن ابزارهای کوچیک و تجربی شروع کردم.",
    },
    {
      year: "[YEAR]", // <-- Placeholder: replace when ready
      yearFa: "[سال]",
      en: "Built and launched my first live Telegram bots and online services.",
      fa: "اولین ربات‌های تلگرامی و سرویس‌های آنلاینم رو ساختم و راه‌اندازی کردم.",
    },
    {
      year: "[YEAR]", // <-- Placeholder: replace when ready
      yearFa: "[سال]",
      en: "Shipped full-stack apps and tools on GitHub under @Not-MTN (Planner, Jarvis, Stream-Deck).",
      fa: "اپ‌ها و ابزارهای فول‌استک رو با اکانت @Not-MTN روی GitHub منتشر کردم (Planner، Jarvis و Stream-Deck).",
    },
    {
      year: "2026",
      yearFa: "۲۰۲۶",
      en: "Actively building MatChat and Epsilon while running live services on the side.",
      fa: "این روزها روی توسعه MatChat و Epsilon کار می‌کنم و هم‌زمان سرویس‌های آنلاینم رو سرپا نگه می‌دارم.",
    },
  ],

  // --------------------------------------------------------------------------
  // 4. PROJECTS (Spotlights + 3 Buckets)
  // --------------------------------------------------------------------------
  // Visual keys map to animated Canvas/SVG micro-visuals:
  // 'waveform' | 'graph' | 'ring' | 'timeline' | 'macro' | 'relay' | 'relay_alt' | 'bot'
  projects: [
    {
      id: "matchat",
      name: "MatChat",
      bucket: "apps",
      featured: true,
      visual: "waveform",
      frameLabel: "matchat.app",
      logo: "./assets/logos/matchat.png",
      logoCrop: true,
      video: "./assets/demos/matchat.webm",
      videoPoster: "./assets/demos/matchat-poster.jpg",
      videoStart: 1.6,
      accent: "indigo",
      urlKey: null,
      repoUrl: "https://github.com/Not-MTN/MatChat",
      liveUrlKey: "MATCHAT_LIVE_URL",
      visible: true,
      status: { en: "Active", fa: "فعال" },
      tech: ["Next.js 16", "Neon / Drizzle", "X25519 E2EE"],
      highlights: {
        en: [
          "X25519 + AES-256-GCM secret chats, threads, edit history, polls & scheduled sends",
          "Admin-curated music catalog with BPM/key audio analysis, AI mood playlists & synced lyrics",
          "9 server-verified turn-based games in chat (Chess, 8-Ball Pool, UNO, Hokm, Backgammon)",
        ],
        fa: [
          "چت‌های محرمانه X25519 + AES-256-GCM، تردها، تاریخچه ویرایش، نظرسنجی و ارسال زمان‌بندی‌شده",
          "کاتالوگ موزیک با تحلیل BPM و گام، پلی‌لیست‌های هوشمند AI و سیستم متن هم‌زمان آهنگ",
          "۹ بازی نوبتی داخل چت با داوری سرور (شطرنج، بیلیارد ۸ توپ، UNO، حکم و تخته نرد)",
        ],
      },
      tagline: {
        en: "Private messaging, music & realtime games",
        fa: "پیام‌رسان خصوصی، موزیک و بازی‌های هم‌زمان",
      },
      description: {
        en: "A Telegram-style dark messaging app built on Next.js 16—featuring X25519 encrypted secret chats, groups & channels, a curated music player with synced lyrics next up, and 9 turn-based games.",
        fa: "یه پیام‌رسان دارک شبیه تلگرام روی Next.js 16؛ با چت‌های رمزگذاری‌شده X25519، گروه و کانال، پخش‌کننده موزیک با سیستم متن هم‌زمان آهنگ و ۹ بازی نوبتی داخل چت.",
      },
      actionLabel: {
        en: "View on GitHub",
        fa: "مشاهده در GitHub",
      },
    },
    {
      id: "planner",
      name: "Planner",
      bucket: "apps",
      featured: true,
      visual: "timeline",
      frameLabel: "planner.app",
      logo: "./assets/logos/planner.svg",
      video: "./assets/demos/planner.webm",
      videoPoster: "./assets/demos/planner-poster.jpg",
      videoStart: 2.2,
      accent: "cyan",
      urlKey: null,
      repoUrl: "https://github.com/Not-MTN/Planner",
      liveUrlKey: "PLANNER_LIVE_URL",
      visible: true,
      status: { en: "Live on Vercel", fa: "فعال روی Vercel" },
      tech: ["React 19", "AES-GCM Vault", "Electron / Cap"],
      highlights: {
        en: [
          "Offline-first IndexedDB storage with PBKDF2 + AES-GCM-256 encrypted cross-device sync",
          "Two-way CalDAV calendar sync, Focus timer, Habits, Insights & multi-device conflict diffing",
          "Packaged via Electron & Capacitor for Windows, macOS, Linux, Android, and iOS",
        ],
        fa: [
          "ذخیره‌سازی آفلاین‌محور در IndexedDB با همگام‌سازی رمزگذاری‌شده PBKDF2 + AES-GCM-256",
          "همگام‌سازی دوطرفه تقویم CalDAV، تایمر تمرکز، عادت‌ها، آمار Insights و رفع تداخل بین دستگاه‌ها",
          "خروجی بومی با Electron و Capacitor برای ویندوز، مک، لینوکس، اندروید و iOS",
        ],
      },
      tagline: {
        en: "Local-first encrypted daily & shared planner",
        fa: "برنامه‌ریز رمزگذاری‌شده روزانه و اشتراکی",
      },
      description: {
        en: "A calm, local-first planner with an AES-GCM-256 encrypted vault, two-way CalDAV calendar sync, and optional guardian/advisor views—deployed on Vercel with desktop and mobile builds.",
        fa: "یه برنامه‌ریز آروم و آفلاین‌محور با والت رمزگذاری‌شده AES-GCM-256، سینک دوطرفه تقویم CalDAV و نمای اختیاری مشاور یا والدین؛ روی Vercel همراه با بیلدهای دسکتاپ و موبایل.",
      },
      actionLabel: {
        en: "View on GitHub",
        fa: "مشاهده در GitHub",
      },
    },
    {
      id: "mynx-vpn",
      name: "MYNX_VPN",
      bucket: "services",
      featured: true,
      layout: "wide",
      visual: "relay",
      frameLabel: "mynx.covsl.shop",
      logo: "", // <-- Optional: drop ./assets/logos/mynx.png or .svg here
      video: "./assets/demos/mynx.webm",
      videoPoster: "./assets/demos/mynx-poster.jpg",
      videoStart: 1.5,
      accent: "emerald",
      urlKey: "MYNX_VPN_URL",
      repoUrl: null,
      liveUrlKey: "MYNX_VPN_URL",
      botUrlKey: "MYNX_TG_BOT_URL",
      channelUrlKey: "MYNX_TG_CHANNEL_URL",
      visible: true,
      status: { en: "Live Service", fa: "سرویس فعال" },
      tech: ["Website", "Telegram Bot", "Proxy Infra"],
      highlights: {
        en: [
          "Runs across a dedicated website, Telegram bot, and Telegram channel",
          "Custom web dashboard for plans, account access, and support",
          "Server and proxy infrastructure managed end-to-end",
        ],
        fa: [
          "فعال روی وب‌سایت اختصاصی، ربات تلگرام و کانال تلگرام",
          "پنل وب تمیز برای دسترسی به سرویس، اکانت و پشتیبانی",
          "مدیریت کامل سرورها و زیرساخت پروکسی از صفر تا صد",
        ],
      },
      tagline: {
        en: "Website, Telegram bot & channel",
        fa: "وب‌سایت، ربات و کانال تلگرام",
      },
      description: {
        en: "A live VPN service I run across its website, Telegram bot, and channel—handling the web interface, bot flow, and underlying proxy infrastructure.",
        fa: "یه سرویس فعال VPN که روی وب‌سایت، ربات و کانال تلگرامش اداره می‌کنم؛ از رابط وب و روند ربات تا زیرساخت سرور و پروکسی.",
      },
      actionLabel: {
        en: "Open Website",
        fa: "باز کردن سایت",
      },
    },
    {
      id: "miko",
      name: "Miko",
      bucket: "bots",
      featured: false,
      layout: "wide",
      visual: "bot",
      frameLabel: "@MikoMikoGame_Bot",
      logo: "", // <-- Optional: drop ./assets/logos/miko.png or .svg here
      video: "", // <-- Optional: drop ./assets/demos/miko.mp4 or .webm here
      videoPoster: "",
      videoStart: 0,
      accent: "indigo",
      urlKey: "MIKO_BOT_URL",
      repoUrl: null,
      liveUrlKey: "MIKO_BOT_URL",
      visible: true,
      status: { en: "Live Bot", fa: "ربات فعال" },
      tech: ["Python", "Telegram Bot API", "Community"],
      highlights: {
        en: [
          "Integrated shop, economy, and mini-game loops",
          "Automated channel join verification flows",
          "Structured for active communities without bloat",
        ],
        fa: [
          "فروشگاه، سیستم امتیاز و بازی‌های داخلی در یک ربات",
          "تایید خودکار عضویت کانال‌ها",
          "طراحی‌شده برای مدیریت راحت گروه‌های شلوغ",
        ],
      },
      tagline: {
        en: "Community Telegram bot",
        fa: "ربات تلگرامی چندمنظوره",
      },
      description: {
        en: "A feature-packed Telegram bot built for active communities, combining shop, economy/game systems, and channel verification under one roof.",
        fa: "یه ربات تلگرامی پرکاربرد برای گروه‌ها و کامیونیتی‌های فعال که فروشگاه، سیستم امتیاز و بازی و تایید عضویت کانال رو یکجا جمع کرده.",
      },
      actionLabel: {
        en: "Open in Telegram",
        fa: "باز کردن در تلگرام",
      },
    },
    {
      id: "epsilon",
      name: "Epsilon",
      bucket: "apps",
      featured: false,
      layout: "span-2",
      visual: "graph",
      frameLabel: "epsilon · STEM OS",
      logo: "./assets/logos/epsilon.svg",
      video: "./assets/demos/epsilon.webm",
      videoPoster: "./assets/demos/epsilon-poster.jpg",
      videoStart: 2.0,
      accent: "indigo",
      urlKey: null,
      repoUrl: "https://github.com/Not-MTN/epsilon",
      liveUrlKey: null,
      visible: true,
      status: { en: "Building Now", fa: "در حال ساخت" },
      tech: ["Next.js 15", "Dexie / FSRS", "KaTeX"],
      highlights: {
        en: [
          "20+ interactive STEM virtual labs across physics, chemistry, calculus, geometry, and biology",
          "FSRS spaced-repetition engine (ts-fsrs), dynamic lessons, animated solver & KaTeX math",
          "Runs locally offline on IndexedDB (Dexie) with optional cloud sync and Persian RTL UI",
        ],
        fa: [
          "بیش از ۲۰ آزمایشگاه تعاملی STEM در فیزیک، شیمی، حسابان، هندسه و زیست‌شناسی",
          "موتور مرور زمان‌بندی‌شده FSRS، درسنامه پویا، حل‌گر متحرک و فرمول‌های KaTeX",
          "اجرای کامل آفلاین روی IndexedDB با همگام‌سازی ابری اختیاری و رابط کاملاً فارسی",
        ],
      },
      tagline: {
        en: "Offline-first STEM education OS",
        fa: "سیستم آموزشی آفلاین‌محور STEM",
      },
      description: {
        en: "An offline-first interactive STEM education OS for Iranian students (grades 10–12)—combining 20+ virtual labs, dynamic lessons, an animated step-by-step solver, FSRS spaced repetition, and a visual knowledge map.",
        fa: "یه سیستم آموزشی تعاملی و آفلاین‌محور برای دانش‌آموزهای ایرانی (پایه دهم تا دوازدهم)؛ با بیش از ۲۰ آزمایشگاه مجازی، درسنامه پویا، حل‌گر متحرک، مرور FSRS و نقشه تصویری دانش.",
      },
      actionLabel: {
        en: "View on GitHub",
        fa: "مشاهده در GitHub",
      },
    },
    {
      id: "jarvis",
      name: "Jarvis",
      bucket: "apps",
      featured: false,
      visual: "ring",
      frameLabel: "jarvis · HUD v19.7",
      logo: "./assets/logos/jarvis.svg",
      video: "./assets/demos/jarvis.webm",
      videoPoster: "./assets/demos/jarvis-poster.jpg",
      videoStart: 0.6,
      accent: "cyan",
      urlKey: null,
      repoUrl: "https://github.com/Not-MTN/Jarvis",
      liveUrlKey: null,
      visible: true,
      status: { en: "Open Source", fa: "متن‌باز" },
      tech: ["Python / FastAPI", "Electron HUD", "Telethon / Ollama"],
      highlights: {
        en: [
          "Always-on-top holographic Dynamic Island HUD + Master Control Center v19.7",
          "Hybrid Ollama local brain + OpenAI/Gemini/Groq cloud routing with Faster-Whisper voice",
          "6 specialist bots, 3D Memory Graph, Focus Shield, DPAPI vault & built-in Telegram MTProto",
        ],
        fa: [
          "HUD شناور هولوگرافیک همیشه روی صفحه + مرکز کنترل Master Control Center نسخه ۱۹.۷",
          "مغز ترکیبی لوکال (Ollama) و ابری در کنار پردازش صوتی آفلاین Faster-Whisper",
          "۶ ربات متخصص، گراف حافظه سه‌بعدی، Focus Shield، والت DPAPI و کلاینت تلگرام Telethon",
        ],
      },
      tagline: {
        en: "Local-first Windows AI OS & HUD",
        fa: "سیستم‌عامل هوشمند و HUD دسکتاپ",
      },
      description: {
        en: "A local-first Windows 11 AI OS pairing an always-on-top holographic HUD and Master Control Center with 6 specialist bots, Faster-Whisper voice, browser/OS automation, and Telethon Telegram integration.",
        fa: "یه سیستم‌عامل هوشمند لوکال برای ویندوز ۱۱ با HUD هولوگرافیک و مرکز کنترل جامع؛ شامل ۶ ربات متخصص، صدای Faster-Whisper، اتوماسیون سیستم و وب، و تلگرام داخلی با Telethon.",
      },
      actionLabel: {
        en: "View on GitHub",
        fa: "مشاهده در GitHub",
      },
    },
    {
      id: "stream-deck",
      name: "Stream-Deck",
      bucket: "apps",
      featured: false,
      visual: "macro",
      frameLabel: "stream-deck · /deck",
      logo: "./assets/logos/stream-deck.svg",
      video: "./assets/demos/stream-deck.webm",
      videoPoster: "./assets/demos/stream-deck-poster.jpg",
      videoStart: 0.6,
      accent: "indigo",
      urlKey: null,
      repoUrl: "https://github.com/Not-MTN/Stream-Deck",
      liveUrlKey: null,
      visible: true,
      status: { en: "Open Source", fa: "متن‌باز" },
      tech: ["Zero-Dep Node.js", "WebSockets", "OBS v5 / Android"],
      highlights: {
        en: [
          "< 50 KB pure-black AMOLED ES5 tablet UI built for older tablets (Samsung Galaxy Tab S2+)",
          "16 action types: OBS Studio v5, PC volume, multi-action macros & live CPU/RAM widgets",
          "Visual Deck Studio (/editor), QR Wi-Fi pairing, USB ADB wake/unlock & automated GitHub releases",
        ],
        fa: [
          "رابط کاربری فوق‌سبک زیر ۵۰ کیلوبایت AMOLED با ES5 مناسب تبلت‌های قدیمی‌تر (Tab S2 به بالا)",
          "۱۶ نوع اکشن شامل کنترل OBS Studio v5، صدای سیستم، ماکروهای چندمرحله‌ای و ویجت CPU/RAM",
          "استودیو بصری طراحی دکمه‌ها، جفت‌سازی با QR وای‌فای، اتصال USB ADB و انتشار خودکار در GitHub",
        ],
      },
      tagline: {
        en: "Zero-bloat Wi-Fi & USB tablet deck",
        fa: "استریم‌دک وای‌فای و USB بدون نیاز به نصب",
      },
      description: {
        en: "A zero-dependency Wi-Fi Stream Deck turning older tablets (Samsung Tab S2, Android 5.0+) into a sub-10ms Windows PC controller—with a visual drag-and-drop Studio, OBS v5 control, and native APK/Tray builds.",
        fa: "یه استریم‌دک وای‌فای بدون هیچ وابستگی که تبلت‌های قدیمی‌تر (مثل Tab S2 با اندروید ۵ به بالا) رو به کنترلر سریع زیر ۱۰ میلی‌ثانیه ویندوز تبدیل می‌کنه؛ با استودیو بصری، کنترل OBS و بیلد بومی APK.",
      },
      actionLabel: {
        en: "View on GitHub",
        fa: "مشاهده در GitHub",
      },
    },
  ],

  // --------------------------------------------------------------------------
  // 5. BILINGUAL UI COPY (EN + FA)
  // --------------------------------------------------------------------------
  copy: {
    en: {
      meta: {
        title: "Matin Kazemivand (@Not-MTN) — Student & Developer",
        description:
          "Personal portfolio of Matin Kazemivand (@Not-MTN) — apps, Telegram bots, and live web services.",
      },
      nav: {
        about: "About",
        work: "Work",
        stack: "Stack",
        contact: "Contact",
        spotlightBtn: "Jump",
        soundOn: "Sound On",
        soundOff: "Sound Off",
        langToggle: "فارسی",
      },
      chapters: [
        { id: "hero", label: "Intro" },
        { id: "about", label: "About" },
        { id: "work", label: "Projects" },
        { id: "stack", label: "Stack" },
        { id: "contact", label: "Contact" },
      ],
      hero: {
        role: "Student & Developer",
        name: "Matin Kazemivand",
        intro:
          "I build apps, Telegram bots, and live web services—mostly out of curiosity, occasionally because something annoyed me enough to fix it.",
        statusLabel: "Currently building:",
        statusText: "Epsilon — offline-first STEM labs, FSRS & visual knowledge map",
        ctaPrimary: "Explore my work",
        ctaSecondary: "Say hi",
        ctaHint: "Jump",
        scrollHint: "Scroll to explore",
      },
      about: {
        eyebrow: "Profile",
        title: "About Me",
        paragraphs: [
          "I'm Matin (@Not-MTN), a student and developer who learns best by actually shipping things people use.",
          "My projects jump around a lot—from an offline-first education OS and a real-time chat/music app to Telegram bots and a live VPN service—because I don't really stick to one lane. Whenever I hit an everyday problem, get curious about how something works under the hood, or see a cleaner way to build an interface, I start putting it together. I care about making software feel smooth and intentional, and I lean comfortably on modern AI coding tools alongside my own code to move faster from idea to working product.",
          "Outside the editor, I'm usually working through tough math and physics problems, tinkering with hardware and desk setups, diving into 3D and spatial design, listening to music, playing games, keeping up with football, or testing whatever new AI workflow just dropped.",
        ],
        nowTitle: "Now",
        nowRows: [
          {
            label: "Building",
            value:
              "Actively building Epsilon, while polishing MatChat, Planner, and keeping live services running.",
          },
          {
            label: "Exploring",
            value:
              "Better UI motion, real-time web features, and sharper AI-assisted dev workflows.",
          },
          {
            label: "Open to",
            value:
              "Interesting collabs, side projects, and talking shop with other builders.",
          },
        ],
        timelineTitle: "Timeline",
        timelineNote: "Milestones",
        askTitle: "Ask me about...",
        askHint: "Tap any topic to expand",
        askTopics: [
          {
            id: "bots",
            label: "Automation & bots",
            answer:
              "How I structure Telegram bots with shops, verification, and community features without overcomplicating them.",
          },
          {
            id: "ui",
            label: "Clean UI & motion",
            answer:
              "Obsessing over spacing, transitions, and making web tools feel tactile instead of generic.",
          },
          {
            id: "offline",
            label: "Offline-first ideas",
            answer:
              "Why fast local apps matter—especially when connections aren't always reliable.",
          },
          {
            id: "ai",
            label: "AI dev workflows",
            answer:
              "How I pair Arena AI, Claude Code, Copilot, and AI Studio with hands-on debugging to ship fast.",
          },
          {
            id: "math",
            label: "Math, physics & design",
            answer:
              "The overlap between solving hard problems and designing clean layouts or 3D spaces.",
          },
          {
            id: "hardware",
            label: "Hardware & setups",
            answer:
              "Tweaking custom controls, shortcuts, and everyday desk gear.",
          },
        ],
      },
      work: {
        eyebrow: "Projects",
        title: "Selected Work",
        subtitle: "A mix of flagship builds, live services, Telegram bots, and open-source tools.",
        spotlightsTitle: "Flagship Spotlights",
        indexTitle: "Full Index",
        filters: [
          { id: "all", label: "All" },
          { id: "services", label: "Live Services" },
          { id: "bots", label: "Telegram Bots" },
          { id: "apps", label: "Apps & GitHub" },
        ],
        buckets: {
          services: {
            title: "Live Services",
            icon: "globe",
            subtitle: "Web portal, Telegram bot, channel, and proxy infrastructure.",
          },
          bots: {
            title: "Telegram Bots",
            icon: "bot",
            subtitle: "Community automation, shop systems, and verification flows.",
          },
          apps: {
            title: "Apps & GitHub",
            icon: "layers",
            subtitle: "Full-stack web apps, offline-first tools, and desktop utilities.",
          },
        },
        urlPending: "Link pending",
        liveLink: "Live site",
        tgBotLink: "Telegram Bot",
        tgChannelLink: "Telegram Channel",
        detailsBtn: "Details",
        demoTab: "Demo Video",
        visualTab: "Interactive",
        watchDemo: "Watch demo",
        stopDemo: "Pause",
        loadingDemo: "Loading...",
        videoUnsupported: "Video playback isn't supported in this browser — showing live preview instead.",
        flagshipTag: "Flagship",
        highlightsTitle: "Highlights",
        stackTitle: "Built with",
        prevProject: "Previous",
        nextProject: "Next",
        closeDetails: "Close",
      },
      stack: {
        eyebrow: "Craft & Tools",
        title: "Tech Stack & Workflow",
        note: "I care more about shipping something smooth that actually works than being purist about tools—I pair hands-on coding and debugging with modern AI dev agents to move faster.",
        groups: [
          {
            title: "Languages & Core",
            items: [
              "JavaScript / TypeScript",
              "Python",
              "HTML / CSS / Tailwind",
              "Node.js",
              "React / Next.js",
            ],
          },
          {
            title: "Realtime, Bots & Motion",
            items: [
              "Telegram Bot API",
              "WebRTC / real-time audio",
              "3D / WebGL / GSAP animations",
            ],
          },
          {
            title: "Infra & Workflow",
            items: [
              "Vercel / GitHub Actions / CI",
              "VPN / proxy / server infrastructure",
              "AI coding agents & APIs (Arena AI, Claude Code, Copilot, AI Studio)",
            ],
          },
        ],
      },
      contact: {
        eyebrow: "Get in Touch",
        title: "Want to build something, trade ideas, or just say hi?",
        subtitle: "The easiest way to reach me is by email or Telegram. Always happy to chat about projects, tools, or interesting problems.",
        emailLabel: "Email",
        copyBtn: "Copy",
        copiedBtn: "Copied",
        sendBtn: "Send email",
        githubLabel: "GitHub",
        telegramLabel: "Telegram",
        socialsTitle: "Elsewhere",
        footerLeft: "Matin Kazemivand",
        footerRight: "Built clean & static — zero build step.",
      },
      spotlight: {
        placeholder: "Search projects, sections, or actions...",
        empty: "No matching results.",
        previewHint: "Select an item to preview",
        openAction: "Open",
        jumpAction: "Jump to section",
        runAction: "Run action",
        pendingNote: "URL placeholder not set yet in data.js — jumps to card instead.",
        footerKeys: "↑↓ navigate · ↵ select · esc close",
        groups: {
          projects: "Projects & Bots",
          sections: "Sections",
          actions: "Quick Actions",
        },
        actions: {
          copyEmail: {
            title: "Copy Email Address",
            subtitle: "kazemivandmatin@gmail.com",
            description: "Copy Matin's email address straight to your clipboard.",
          },
          toggleLang: {
            title: "Switch Language (EN / فارسی)",
            subtitle: "Toggle English and Persian RTL layout",
            description: "Instantly flip all copy, fonts, and layout direction between English and Persian.",
          },
          toggleSound: {
            title: "Toggle Ambient Sound",
            subtitle: "Synthesized Web Audio pad",
            description: "Turn the subtle synthesized dark-ambient soundscape on or off.",
          },
        },
      },
      toasts: {
        emailCopied: "Email copied to clipboard",
        soundOn: "Ambient sound on",
        soundOff: "Ambient sound off",
        langChanged: "Switched to English",
        urlPending: "Link placeholder can be added in data.js",
      },
    },

    fa: {
      meta: {
        title: "متین کاظمی‌وند (@Not-MTN) — دانش‌آموز و برنامه‌نویس",
        description:
          "پورتفولیوی شخصی متین کاظمی‌وند (@Not-MTN) — اپلیکیشن‌ها، ربات‌های تلگرامی و سرویس‌های وب زنده.",
      },
      nav: {
        about: "درباره من",
        work: "پروژه‌ها",
        stack: "ابزارها",
        contact: "ارتباط",
        spotlightBtn: "جستجو",
        soundOn: "صدای محیط روشن",
        soundOff: "صدای محیط خاموش",
        langToggle: "EN",
      },
      chapters: [
        { id: "hero", label: "شروع" },
        { id: "about", label: "درباره من" },
        { id: "work", label: "پروژه‌ها" },
        { id: "stack", label: "ابزارها" },
        { id: "contact", label: "ارتباط" },
      ],
      hero: {
        role: "دانش‌آموز و برنامه‌نویس",
        name: "متین کاظمی‌وند",
        intro:
          "اپلیکیشن، ربات تلگرام و سرویس‌های وب زنده می‌سازم؛ بیشتر از روی کنجکاوی، و بعضی وقت‌ها چون یه چیزی انقدر روی مخم رفته که خودم دست به کار می‌شم و درستش می‌کنم.",
        statusLabel: "در حال ساخت:",
        statusText: "Epsilon — آزمایشگاه سه‌بعدی آفلاین، FSRS و نقشه دانش",
        ctaPrimary: "دیدن پروژه‌ها",
        ctaSecondary: "گپی بزنیم",
        ctaHint: "پرش سریع",
        scrollHint: "اسکرول کنید",
      },
      about: {
        eyebrow: "معرفی",
        title: "درباره من",
        paragraphs: [
          "من متینم (@Not-MTN)، دانش‌آموز و توسعه‌دهنده‌ای که بهترین راه یادگیری برام ساختن و منتشر کردن چیزهاییه که آدم‌ها واقعاً ازشون استفاده می‌کنن.",
          "پروژه‌هام خیلی متنوع‌اند؛ از یه سیستم آموزشی آفلاین‌محور و اپ چت و موزیک هم‌زمان گرفته تا ربات‌های تلگرامی و سرویس زنده VPN، چون خودمو به یه مسیر خاص محدود نمی‌کنم. هر وقت به یه مشکل روزمره بخورم، کنجکاو بشم پشت‌پرده یه سیستم چطور کار می‌کنه، یا ببینم می‌شه یه رابط کاربری رو تمیزتر و منطقی‌تر ساخت، شروع می‌کنم به ساختنش. برام مهمه نرم‌افزار حس روان و حساب‌شده‌ای داشته باشه، و در کنار کدنویسی خودم خیلی راحت از ابزارهای مدرن هوش مصنوعی کمک می‌گیرم تا سریع‌تر از ایده به محصول واقعی برسم.",
          "بیرون از محیط کدنویسی، معمولاً مشغول حل کردن مسائل چالشی ریاضی و فیزیکم، با سخت‌افزار و ستاپ میز کارم ور می‌رم، توی طراحی سه‌بعدی و فضایی سرک می‌کشم، موزیک گوش می‌دم، گیم می‌زنم، فوتبال رو دنبال می‌کنم یا هر ورک‌فلو و ابزار جدید AI که بیاد رو تست می‌کنم.",
        ],
        nowTitle: "این روزها",
        nowRows: [
          {
            label: "در حال ساخت",
            value:
              "توسعه فعال Epsilon، در کنار ارتقای MatChat و Planner و سرپا نگه داشتن سرویس‌های آنلاین.",
          },
          {
            label: "در حال کشف",
            value:
              "موشن‌های روان‌تر رابط کاربری، قابلیت‌های هم‌زمان وب و ورک‌فلوهای دقیق‌تر توسعه با هوش مصنوعی.",
          },
          {
            label: "آماده برای",
            value:
              "همکاری‌های جذاب، پروژه‌های جانبی و گپ زدن فنی با بقیه سازنده‌ها.",
          },
        ],
        timelineTitle: "مسیر کوتاه",
        timelineNote: "نقاط عطف",
        askTitle: "از من بپرس درباره...",
        askHint: "روی هر موضوع بزن تا باز بشه",
        askTopics: [
          {
            id: "bots",
            label: "اتوماسیون و ربات‌ها",
            answer:
              "چطور ربات‌های تلگرامی رو با فروشگاه، تایید عضویت و امکانات کامیونیتی طوری می‌چینم که ساده بمونن و بی‌دلیل پیچیده نشن.",
          },
          {
            id: "ui",
            label: "رابط کاربری تمیز و موشن",
            answer:
              "وسواس روی فاصله‌گذاری، ترنزیشن‌ها و اینکه ابزارهای وب به جای حس تکراری و خشک، ملموس و زنده باشن.",
          },
          {
            id: "offline",
            label: "ایده‌های آفلاین‌محور",
            answer:
              "چرا اپ‌های سریع و لوکال اهمیت دارن؛ به‌خصوص وقتی اتصال همیشه پایدار نیست.",
          },
          {
            id: "ai",
            label: "ورک‌فلوهای توسعه با AI",
            answer:
              "چطور Arena AI، Claude Code، Copilot و AI Studio رو با دیباگ دستی ترکیب می‌کنم تا سریع‌تر محصول بدم بیرون.",
          },
          {
            id: "math",
            label: "ریاضی، فیزیک و طراحی",
            answer:
              "نقطه مشترک بین حل کردن مسائل سخت و طراحی چیدمان‌های تمیز یا فضاهای سه‌بعدی.",
          },
          {
            id: "hardware",
            label: "سخت‌افزار و ستاپ میز",
            answer:
              "شخصی‌سازی کنترلرها، شورت‌کات‌ها و وسایل روزمره میز کار.",
          },
        ],
      },
      work: {
        eyebrow: "پروژه‌ها",
        title: "کارهای منتخب",
        subtitle: "ترکیبی از پروژه‌های اصلی، سرویس‌های زنده، ربات‌های تلگرامی و ابزارهای متن‌باز.",
        spotlightsTitle: "پروژه‌های شاخص",
        indexTitle: "فهرست کامل",
        filters: [
          { id: "all", label: "همه" },
          { id: "services", label: "سرویس‌های زنده" },
          { id: "bots", label: "ربات‌های تلگرام" },
          { id: "apps", label: "اپ‌ها و GitHub" },
        ],
        buckets: {
          services: {
            title: "سرویس‌های زنده",
            icon: "globe",
            subtitle: "وب‌سایت، ربات و کانال تلگرام همراه با زیرساخت پروکسی.",
          },
          bots: {
            title: "ربات‌های تلگرام",
            icon: "bot",
            subtitle: "اتوماسیون کامیونیتی، سیستم فروشگاه و تایید عضویت کانال.",
          },
          apps: {
            title: "اپ‌ها و GitHub",
            icon: "layers",
            subtitle: "اپلیکیشن‌های وب فول‌استک، ابزارهای آفلاین‌محور و یوتیلیتی‌های دسکتاپ.",
          },
        },
        urlPending: "لینک به‌زودی",
        liveLink: "نسخه زنده",
        tgBotLink: "ربات تلگرام",
        tgChannelLink: "کانال تلگرام",
        detailsBtn: "جزئیات",
        demoTab: "ویدیوی دمو",
        visualTab: "پیش‌نمایش زنده",
        watchDemo: "دیدن دمو",
        stopDemo: "توقف",
        loadingDemo: "در حال بارگذاری...",
        videoUnsupported: "پخش ویدیو توی این مرورگر پشتیبانی نمی‌شه — پیش‌نمایش زنده نمایش داده می‌شه.",
        flagshipTag: "شاخص",
        highlightsTitle: "ویژگی‌ها",
        stackTitle: "ساخته شده با",
        prevProject: "قبلی",
        nextProject: "بعدی",
        closeDetails: "بستن",
      },
      stack: {
        eyebrow: "ابزار و روش",
        title: "استک فنی و روش کار",
        note: "برام ساختن یه محصول روان که واقعاً کار کنه مهم‌تر از تعصب روی ابزارهاست؛ کدنویسی و دیباگ دستی رو با ایجنت‌های مدرن AI ترکیب می‌کنم تا سریع‌تر پیش برم.",
        groups: [
          {
            title: "زبان‌ها و هسته",
            items: [
              "JavaScript / TypeScript",
              "Python",
              "HTML / CSS / Tailwind",
              "Node.js",
              "React / Next.js",
            ],
          },
          {
            title: "هم‌زمان، ربات و موشن",
            items: [
              "Telegram Bot API",
              "WebRTC / real-time audio",
              "3D / WebGL / GSAP animations",
            ],
          },
          {
            title: "زیرساخت و ورک‌فلو",
            items: [
              "Vercel / GitHub Actions / CI",
              "VPN / proxy / server infrastructure",
              "AI coding agents & APIs (Arena AI, Claude Code, Copilot, AI Studio)",
            ],
          },
        ],
      },
      contact: {
        eyebrow: "ارتباط",
        title: "می‌خوای چیزی بسازیم، تبادل نظر کنیم یا یه سلام برسونی؟",
        subtitle: "راحت‌ترین راه ارتباط ایمیل یا تلگرامه. همیشه خوشحال می‌شم درباره پروژه‌ها، ابزارها یا ایده‌های جالب گپ بزنیم.",
        emailLabel: "ایمیل",
        copyBtn: "کپی",
        copiedBtn: "کپی شد",
        sendBtn: "ارسال ایمیل",
        githubLabel: "گیت‌هاب",
        telegramLabel: "تلگرام",
        socialsTitle: "شبکه‌های دیگر",
        footerLeft: "متین کاظمی‌وند",
        footerRight: "ساخته شده به‌صورت کاملاً استاتیک — بدون نیاز به بیلد.",
      },
      spotlight: {
        placeholder: "جستجو بین پروژه‌ها، بخش‌ها یا دستورات...",
        empty: "چیزی پیدا نشد.",
        previewHint: "یک گزینه رو برای پیش‌نمایش انتخاب کن",
        openAction: "باز کردن",
        jumpAction: "پرش به بخش",
        runAction: "اجرا",
        pendingNote: "آدرس هنوز در data.js ثبت نشده — با انتخاب به کارت پروژه می‌ری.",
        footerKeys: "↑↓ جابه‌جایی · ↵ انتخاب · esc بستن",
        groups: {
          projects: "پروژه‌ها و ربات‌ها",
          sections: "بخش‌های صفحه",
          actions: "دسترسی سریع",
        },
        actions: {
          copyEmail: {
            title: "کپی آدرس ایمیل",
            subtitle: "kazemivandmatin@gmail.com",
            description: "کپی سریع ایمیل متین توی کلیپ‌بورد.",
          },
          toggleLang: {
            title: "تغییر زبان (EN / فارسی)",
            subtitle: "تغییر بین نسخه انگلیسی و فارسی راست‌به‌چپ",
            description: "تغییر فوری تمام متن‌ها، فونت و جهت صفحه بین فارسی و انگلیسی.",
          },
          toggleSound: {
            title: "روشن یا خاموش کردن صدای محیط",
            subtitle: "پد صوتی سنتزشده با Web Audio",
            description: "فعال یا غیرفعال کردن صدای ملایم محیطی در مرورگر.",
          },
        },
      },
      toasts: {
        emailCopied: "ایمیل توی کلیپ‌بورد کپی شد",
        soundOn: "صدای محیط روشن شد",
        soundOff: "صدای محیط خاموش شد",
        langChanged: "زبان به فارسی تغییر کرد",
        urlPending: "این لینک هنوز اضافه نشده",
      },
    },
  },
};
