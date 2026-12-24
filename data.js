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
  // Leave a placeholder URL empty ("") if it isn't ready yet — the UI will
  // automatically render a clean "Coming soon / Link pending" badge instead of
  // a broken button. As soon as you paste a URL, the live button appears.
  urls: {
    MYNX_VPN_URL: "", // <-- Paste live MYNX_VPN URL here (e.g. "https://...")
    ANON_VPN_URL: "", // <-- Paste live VPN Storefront URL here
    MIKO_BOT_URL: "", // <-- Paste Telegram bot link here (e.g. "https://t.me/...")
    PLANNER_LIVE_URL: "", // <-- Optional: Paste deployed Vercel URL for Planner
    MATCHAT_LIVE_URL: "", // <-- Optional: Paste live MatChat URL if public
  },

  toggles: {
    showAnonymousVpnCard: true, // Set false to hide or merge the anonymous VPN Storefront entry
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
    // Optional social links: stay hidden while url is "", appear automatically when filled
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
      year: "[YEAR]", // <-- Placeholder: replace with actual year when ready
      yearFa: "[سال]", // <-- Placeholder in Persian
      en: "Started coding by pulling projects apart and shipping small experiments.",
      fa: "کدنویسی رو با باز کردن و سر درآوردن از پروژه‌های مختلف و ساختن تجربه‌های کوچیک شروع کردم.",
    },
    {
      year: "[YEAR]", // <-- Placeholder: replace with actual year when ready
      yearFa: "[سال]",
      en: "Built and launched my first live Telegram bots and online services.",
      fa: "اولین ربات‌های تلگرامی و سرویس‌های آنلاینم رو ساختم و بالا آوردم.",
    },
    {
      year: "[YEAR]", // <-- Placeholder: replace with actual year when ready
      yearFa: "[سال]",
      en: "Shipped full-stack apps and tools on GitHub under @Not-MTN (Planner, Jarvis, Stream-Deck).",
      fa: "اپلیکیشن‌ها و ابزارهای فول‌استک رو با اکانت @Not-MTN روی گیت‌هاب منتشر کردم (Planner، Jarvis و Stream-Deck).",
    },
    {
      year: "2026",
      yearFa: "۲۰۲۶",
      en: "Actively building MatChat and Epsilon while running live services on the side.",
      fa: "در حال ساخت و توسعه فعال MatChat و Epsilon و مدیریت سرویس‌های آنلاینم.",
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
      accent: "indigo",
      urlKey: null,
      repoUrl: "https://github.com/Not-MTN/MatChat",
      liveUrlKey: "MATCHAT_LIVE_URL",
      visible: true,
      tagline: {
        en: "Real-time chat & music app",
        fa: "چت و پخش موزیک هم‌زمان",
      },
      description: {
        en: "A real-time chat and music app with built-in moderation and live features—actively growing, with synced lyrics next on the list.",
        fa: "یه اپ چت و موزیک هم‌زمان با ابزارهای مدیریت داخلی و امکانات زنده؛ در حال رشده و سیستم متن آهنگ سینک‌شده قدم بعدیه‌اشه.",
      },
      actionLabel: {
        en: "View on GitHub",
        fa: "مشاهده در گیت‌هاب",
      },
    },
    {
      id: "planner",
      name: "Planner",
      bucket: "apps",
      featured: true,
      visual: "timeline",
      accent: "cyan",
      urlKey: null,
      repoUrl: "https://github.com/Not-MTN/Planner",
      liveUrlKey: "PLANNER_LIVE_URL",
      visible: true,
      tagline: {
        en: "Assignment & task organizer",
        fa: "برنامه‌ریز تکالیف و کارها",
      },
      description: {
        en: "A clean assignment and task planner deployed on Vercel, built with a desktop sidebar and device-aware downloads so staying organized stays out of your way.",
        fa: "یه برنامه‌ریز تمیز برای کارها و تکالیف روی Vercel، با سایدبار دسکتاپ و دانلود هوشمند متناسب با دستگاه تا مرتب موندن بی‌دردسر باشه.",
      },
      actionLabel: {
        en: "View on GitHub",
        fa: "مشاهده در گیت‌هاب",
      },
    },
    {
      id: "mynx-vpn",
      name: "MYNX_VPN",
      bucket: "services",
      featured: true,
      visual: "relay",
      accent: "emerald",
      urlKey: "MYNX_VPN_URL",
      repoUrl: null,
      liveUrlKey: "MYNX_VPN_URL",
      visible: true,
      tagline: {
        en: "Live VPN service & storefront",
        fa: "سرویس و فروشگاه آنلاین VPN",
      },
      description: {
        en: "A live VPN storefront and service I run end-to-end—handling the web frontend, user experience, and underlying server/proxy infrastructure.",
        fa: "یه سرویس و فروشگاه فعال VPN که از صفر تا صدش دست خودمه—از فرانت‌اند وب و تجربه کاربری تا زیرساخت سرور و پروکسی.",
      },
      actionLabel: {
        en: "Open Service",
        fa: "ورود به سرویس",
      },
    },
    {
      id: "anon-vpn",
      name: "VPN Storefront",
      nameFa: "فروشگاه VPN",
      bucket: "services",
      featured: false,
      visual: "relay_alt",
      accent: "cyan",
      urlKey: "ANON_VPN_URL",
      repoUrl: null,
      liveUrlKey: "ANON_VPN_URL",
      visibleFromToggle: "showAnonymousVpnCard",
      visible: true,
      tagline: {
        en: "Web-based VPN platform",
        fa: "پلتفرم وب‌محور VPN",
      },
      description: {
        en: "A separate web-based VPN service and storefront focused on simple plans, clean UX, and reliable proxy infrastructure.",
        fa: "یه سرویس و فروشگاه مستقل و وب‌محور VPN با تمرکز روی پلن‌های ساده، رابط کاربری تمیز و زیرساخت پروکسی پایدار.",
      },
      actionLabel: {
        en: "Open Storefront",
        fa: "مشاهده سرویس",
      },
    },
    {
      id: "miko",
      name: "Miko",
      bucket: "bots",
      featured: false,
      visual: "bot",
      accent: "indigo",
      urlKey: "MIKO_BOT_URL",
      repoUrl: null,
      liveUrlKey: "MIKO_BOT_URL",
      visible: true,
      tagline: {
        en: "Community Telegram bot",
        fa: "ربات تلگرامی چندمنظوره",
      },
      description: {
        en: "A feature-packed Telegram bot built for active communities, combining shop, economy/game systems, and channel verification under one roof.",
        fa: "یه ربات تلگرامی پر از امکانات برای کامیونیتی‌های فعال که فروشگاه، سیستم اقتصاد و بازی، و تایید عضویت کانال رو یکجا جمع کرده.",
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
      visual: "graph",
      accent: "indigo",
      urlKey: null,
      repoUrl: "https://github.com/Not-MTN/epsilon",
      liveUrlKey: null,
      visible: true,
      tagline: {
        en: "Offline-first STEM education OS",
        fa: "سیستم آموزشی آفلاین‌محور STEM",
      },
      description: {
        en: "An offline-first interactive STEM education OS designed for Iranian students—bringing together 3D virtual labs, spaced repetition (FSRS), and a visual knowledge map.",
        fa: "یه سیستم آموزشی تعاملی و آفلاین‌محور برای دانش‌آموزهای ایرانی در رشته‌های STEM؛ ترکیبی از آزمایشگاه سه‌بعدی، مرور زمان‌بندی‌شده (FSRS) و نقشه تصویری دانش.",
      },
      actionLabel: {
        en: "View on GitHub",
        fa: "مشاهده در گیت‌هاب",
      },
    },
    {
      id: "jarvis",
      name: "Jarvis",
      bucket: "apps",
      featured: false,
      visual: "ring",
      accent: "cyan",
      urlKey: null,
      repoUrl: "https://github.com/Not-MTN/Jarvis",
      liveUrlKey: null,
      visible: true,
      tagline: {
        en: "Voice & vision assistant",
        fa: "دستیار هوشمند صدا و تصویر",
      },
      description: {
        en: "A personal automation assistant bringing together voice, vision, and custom UI workflows.",
        fa: "یه دستیار اتوماسیون شخصی که پردازش صدا، بینایی و ورک‌فلوهای اختصاصی رابط کاربری رو کنار هم می‌ذاره.",
      },
      actionLabel: {
        en: "View on GitHub",
        fa: "مشاهده در گیت‌هاب",
      },
    },
    {
      id: "stream-deck",
      name: "Stream-Deck",
      bucket: "apps",
      featured: false,
      visual: "macro",
      accent: "indigo",
      urlKey: null,
      repoUrl: "https://github.com/Not-MTN/Stream-Deck",
      liveUrlKey: null,
      visible: true,
      tagline: {
        en: "Macro & shortcut controller",
        fa: "کنترلر ماکرو و شورت‌کات",
      },
      description: {
        en: "A custom macro and shortcut controller with automated GitHub build and release workflows.",
        fa: "یه کنترلر شخصی‌سازی‌شده برای ماکروها و شورت‌کات‌ها با بیلد و انتشار خودکار روی GitHub Actions.",
      },
      actionLabel: {
        en: "View on GitHub",
        fa: "مشاهده در گیت‌هاب",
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
        statusText: "MatChat's lyrics system & updates across my tools",
        ctaPrimary: "Explore my work",
        ctaSecondary: "Say hi",
        ctaHint: "Jump",
        scrollHint: "Scroll to explore",
      },
      about: {
        eyebrow: "Chapter 01",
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
              "Polishing MatChat, Planner, and keeping live services running smoothly.",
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
        eyebrow: "Chapter 02",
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
            badge: "01",
            subtitle: "Web storefronts and proxy infrastructure running end-to-end.",
          },
          bots: {
            title: "Telegram Bots",
            badge: "02",
            subtitle: "Community automation, shop systems, and verification flows.",
          },
          apps: {
            title: "Apps & GitHub",
            badge: "03",
            subtitle: "Full-stack web apps, offline-first tools, and desktop utilities.",
          },
        },
        urlPending: "Link pending",
        liveLink: "Live site",
      },
      stack: {
        eyebrow: "Chapter 03",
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
        eyebrow: "Chapter 04",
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
          "پورتفولیوی شخصی متین کاظمی‌وند (@Not-MTN) — اپلیکیشن‌ها، ربات‌های تلگرامی و سرویس‌های وب.",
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
          "اپلیکیشن، ربات تلگرام و سرویس‌های وب زنده می‌سازم—بیشتر از روی کنجکاوی، و بعضی وقت‌ها چون یه چیزی انقدر روی مخم رفته که تصمیم می‌گیرم خودم درستش کنم.",
        statusLabel: "مشغول ساخت:",
        statusText: "سیستم متن آهنگ MatChat و آپدیت ابزارهایم",
        ctaPrimary: "دیدن کارها",
        ctaSecondary: "سلام برسون",
        ctaHint: "دسترسی سریع",
        scrollHint: "اسکرول کنید",
      },
      about: {
        eyebrow: "فصل ۰۱",
        title: "درباره من",
        paragraphs: [
          "من متینم (@Not-MTN)، دانش‌آموز و توسعه‌دهنده‌ای که بهترین روش یادگیری برام ساختن و منتشر کردن چیزهاییه که آدم‌ها واقعاً ازشون استفاده می‌کنن.",
          "پروژه‌هام خیلی متنوع‌اند—از یه سیستم آموزشی آفلاین‌محور و اپ چت و موزیک هم‌زمان گرفته تا ربات‌های تلگرامی و سرویس زنده VPN—چون خودمو به یه مسیر خاص محدود نمی‌کنم. هر وقت به یه مشکل روزمره بخورم، کنجکاو بشم پشت‌پرده یه سیستم چطور کار می‌کنه، یا ببینم یه رابط کاربری رو می‌شه خیلی تمیزتر ساخت، دست به کار می‌شم. برام مهمه نرم‌افزار حس روان و حساب‌شده‌ای داشته باشه، و در کنار کد خودم خیلی راحت از ابزارهای مدرن هوش مصنوعی کمک می‌گیرم تا سریع‌تر از ایده به محصول واقعی برسم.",
          "بیرون از محیط کدنویسی، معمولاً مشغول حل کردن مسائل چالشی ریاضی و فیزیکم، با سخت‌افزار و ستاپ میز کارم ور می‌رم، توی طراحی سه‌بعدی و فضایی سرک می‌کشم، موزیک گوش می‌دم، بازی می‌کنم، فوتبال رو دنبال می‌کنم یا هر ورک‌فلو و ابزار جدید AI که بیاد رو تست می‌کنم.",
        ],
        nowTitle: "این روزها",
        nowRows: [
          {
            label: "در حال ساخت",
            value:
              "تکمیل و پولیش MatChat و Planner و سرپا نگه داشتن سرویس‌های آنلاین.",
          },
          {
            label: "در حال کشف",
            value:
              "انیمیشن‌های روان‌تر UI، امکانات هم‌زمان وب و ورک‌فلوهای دقیق‌تر توسعه با هوش مصنوعی.",
          },
          {
            label: "پایه برای",
            value:
              "همکاری‌های جذاب، پروژه‌های جانبی و گپ زدن فنی با بقیه سازنده‌ها.",
          },
        ],
        timelineTitle: "مسیر کوتاه",
        timelineNote: "نقاط عطف",
        askTitle: "از من بپرس درباره...",
        askHint: "روی هر موضوع کلیک کن تا باز بشه",
        askTopics: [
          {
            id: "bots",
            label: "اتوماسیون و ربات‌ها",
            answer:
              "چطور ربات‌های تلگرامی رو با فروشگاه، تایید عضویت و امکانات کامیونیتی طوری می‌چینم که زیادی پیچیده نشن.",
          },
          {
            id: "ui",
            label: "رابط کاربری تمیز و موشن",
            answer:
              "وسواس روی فاصله‌گذاری، ترنزیشن‌ها و اینکه ابزارهای وب به جای حس معمولی و خشک، ملموس و زنده باشن.",
          },
          {
            id: "offline",
            label: "ایده‌های آفلاین‌محور",
            answer:
              "چرا اپ‌های سریع و لوکال اهمیت دارن—به‌خصوص وقتی اینترنت همیشه پایدار نیست.",
          },
          {
            id: "ai",
            label: "ورک‌فلوهای توسعه با AI",
            answer:
              "چطور Arena AI، Claude Code، Copilot و AI Studio رو با دیباگ دستی ترکیب می‌کنم تا سریع محصول بدم بیرون.",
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
              "شخصی‌سازی کنترلرها، شورت‌کات‌ها و تجهیزات روزمره میز کار.",
          },
        ],
      },
      work: {
        eyebrow: "فصل ۰۲",
        title: "کارهای منتخب",
        subtitle: "ترکیبی از پروژه‌های اصلی، سرویس‌های زنده، ربات‌های تلگرامی و ابزارهای متن‌باز.",
        spotlightsTitle: "پروژه‌های شاخص",
        indexTitle: "فهرست کامل",
        filters: [
          { id: "all", label: "همه" },
          { id: "services", label: "سرویس‌های زنده" },
          { id: "bots", label: "ربات‌های تلگرام" },
          { id: "apps", label: "اپلیکیشن‌ها و گیت‌هاب" },
        ],
        buckets: {
          services: {
            title: "سرویس‌های زنده",
            badge: "۰۱",
            subtitle: "فروشگاه‌های وب و زیرساخت پروکسی با مدیریت کامل از ابتدا تا انتها.",
          },
          bots: {
            title: "ربات‌های تلگرام",
            badge: "۰۲",
            subtitle: "اتوماسیون کامیونیتی، سیستم فروشگاه و تایید کانال.",
          },
          apps: {
            title: "اپلیکیشن‌ها و گیت‌هاب",
            badge: "۰۳",
            subtitle: "اپ‌های وب فول‌استک، ابزارهای آفلاین‌محور و یوتیلیتی‌های دسکتاپ.",
          },
        },
        urlPending: "لینک به‌زودی",
        liveLink: "نسخه زنده",
      },
      stack: {
        eyebrow: "فصل ۰۳",
        title: "ابزارها و روش کار",
        note: "برام ساختن یه محصول روان که واقعاً کار کنه مهم‌تر از تعصب روی ابزارهاست—کدنویسی و دیباگ دستی رو با ایجنت‌های مدرن AI ترکیب می‌کنم تا سریع‌تر پیش برم.",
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
        eyebrow: "فصل ۰۴",
        title: "می‌خوای چیزی بسازیم، تبادل نظر کنیم یا فقط یه سلام برسونی؟",
        subtitle: "راحت‌ترین راه ارتباط ایمیل یا تلگرامه. همیشه خوشحال می‌شم درباره پروژه‌ها، ابزارها یا ایده‌های جالب گپ بزنیم.",
        emailLabel: "ایمیل",
        copyBtn: "کپی",
        copiedBtn: "کپی شد",
        sendBtn: "ارسال ایمیل",
        githubLabel: "گیت‌هاب",
        telegramLabel: "تلگرام",
        socialsTitle: "شبکه‌های دیگر",
        footerLeft: "متین کاظمی‌وند",
        footerRight: "ساخته شده به‌صورت استاتیک و سبک — بدون نیاز به بیلد.",
      },
      spotlight: {
        placeholder: "جستجو بین پروژه‌ها، بخش‌ها یا دستورات...",
        empty: "موردی پیدا نشد.",
        previewHint: "یک گزینه را برای پیش‌نمایش انتخاب کنید",
        openAction: "باز کردن",
        jumpAction: "پرش به بخش",
        runAction: "اجرا",
        pendingNote: "آدرس هنوز در data.js ثبت نشده — با انتخاب به کارت پروژه هدایت می‌شوید.",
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
            description: "کپی سریع ایمیل متین در کلیپ‌بورد.",
          },
          toggleLang: {
            title: "تغییر زبان (EN / فارسی)",
            subtitle: "تغییر بین نسخه انگلیسی و فارسی راست‌به‌چپ",
            description: "تغییر فوری تمام متن‌ها، فونت و جهت صفحه بین فارسی و انگلیسی.",
          },
          toggleSound: {
            title: "روشن/خاموش کردن صدای محیط",
            subtitle: "پد صوتی سنتزشده با Web Audio",
            description: "فعال یا غیرفعال کردن صدای ملایم محیطی در مرورگر.",
          },
        },
      },
      toasts: {
        emailCopied: "ایمیل در کلیپ‌بورد کپی شد",
        soundOn: "صدای محیط روشن شد",
        soundOff: "صدای محیط خاموش شد",
        langChanged: "زبان به فارسی تغییر کرد",
        urlPending: "آدرس لینک را می‌توانید در data.js اضافه کنید",
      },
    },
  },
};
