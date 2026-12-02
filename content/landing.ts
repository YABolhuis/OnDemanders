import { ONBOARDING_PATH } from "@/lib/auth-routes";

/**
 * All public landing-page copy lives here so Yan can edit strings in one place.
 *
 * The review blurb is a lorem ipsum placeholder that stands in until the real
 * copy is written. The rating and review count are placeholders too: replace
 * them before this page goes live, because there is no public Trustpilot rating for
 * ReclaimYourBrain yet.
 */
export const landingContent = {
  /** Pill above the hero heading. */
  heroEyebrow: "Focus App",
  /** Each `\n` becomes its own line in the hero heading. */
  headline: "From digital distraction to\ndeep, unbreakable focus.",
  supporting:
    "Every day, algorithms steal your attention, energy, and goals. Take back control with our advanced blocking system built to break unhealthy digital habits.",
  cta: {
    label: "Get started",
    /** Hero button only. Other sections keep `label`. */
    heroLabel: "Get Started",
    /** Small line under the hero button. */
    heroNote: "14-day free trial",
    href: ONBOARDING_PATH,
  },
  reviews: {
    rating: "4.9",
    ratingMax: "5",
    reviewCount: "2K+",
    blurb:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore.",
  },
  statsHeading: {
    eyebrow: "Ondemanders voor bedrijven",
    heading: "Vind klussen die bij je bedrijf passen",
    intro: "Meld je bedrijf aan en kom rechtstreeks in contact met opdrachtgevers.",
  },
  stats: [
    {
      icon: "tag",
      title: "Marktconforme prijzen",
      body: "Vind klussen tegen realistische marktprijzen en kies de opdrachten die bij je bedrijf passen.",
    },
    {
      icon: "shield",
      title: "Betaling via escrow",
      body: "De opdrachtgever zet het bedrag vooraf apart. Zo verklein je het risico op wanbetaling.",
    },
    {
      icon: "return",
      title: "Vaste, lage contactkosten",
      body: "Je betaalt een vast, laag bedrag om contact te leggen. Gaat de klus niet door? Dan krijg je dat bedrag terug.",
    },
  ] as const,
  /**
   * Alternating feature rows: the first row puts its artwork on the right, and
   * every following row flips sides. An image with `fill` fills a slightly
   * larger, square-cornered panel; rows without an `image` show that panel
   * empty, and any other image sits centered at its native size.
   *
   * An item's `body` is optional. Items that have one are rendered as a
   * highlighted label with the explanation underneath; items without one stay a
   * plain single-line bullet.
   */
  featureRowsHeading: {
    eyebrow: "Smarter blocking, stronger focus",
    heading: "Where Focus Breaks",
    intro:
      "Endless feeds, autoplay and one-more-video moments pull you away from the work that matters.",
  },
  featureRows: [
    {
      heading: "Website & App Blocking",
      body: "Block a single page, a whole domain or an app in one click.",
      image: {
        src: "/landing/website-blocking.webp",
        alt: "A browser tab showing the message: This website is temporarily blocked.",
        width: 1536,
        height: 1024,
        fill: true,
      },
      markers: "check",
      items: [
        {
          label: "Domain & Subdomains",
          title:
            "Block full websites or specific subdomains (like YouTube Shorts or Reels) to cut out distractions while keeping the rest of the site usable.",
        },
        {
          label: "Private Web Browsers",
          title:
            "Prevent bypass attempts. Our system blocks incognito and private web browsers across all your devices so there are no backdoors.",
        },
        {
          label: "App Restriction",
          title:
            "Lock down distracting desktop and mobile apps entirely or set strict daily timers to protect your focus.",
        },
      ],
    },
    {
      heading: "Schedules & Time Limits",
      body: "Plan recurring blocks for work, study and bedtime, or cap daily use.",
      image: {
        src: "/landing/schedules-time-limits.webp",
        alt: "A January calendar next to a fixed schedule from 9:00 AM to 5:00 PM on weekdays, blocking 8 app categories and 4 apps on 2 phones and 1 computer.",
        width: 827,
        height: 620,
        fill: true,
      },
      markers: "check",
      items: [
        {
          label: "Schedules",
          title:
            "Automate blocks at a specific time of day for certain days of the week and months.",
        },
        {
          label: "Time limits",
          title:
            "Set a maximum number of minutes per day on distracting apps or websites. Once the budget runs out, the block kicks in.",
        },
        {
          label: "Daily pauses",
          title:
            "Pause up to 5 times a day (1-5 min) for urgent matters, keeping your main limits intact.",
        },
      ],
    },
    {
      heading: "Whitelisting & App Rules",
      body: "Lock yourself into the apps your task needs and stop one app from dragging you into the next.",
      image: {
        src: "/landing/conditional-blocking.webp",
        alt: "A phone showing This app is blocked above a Microsoft Teams chat, next to Conditional Blocking rules: if Microsoft Teams is opened then TikTok is blocked, and if Google Maps is opened then YouTube is blocked.",
        width: 1448,
        height: 1086,
        fill: true,
      },
      markers: "check",
      items: [
        {
          label: "Whitelisting",
          title:
            "Lock your entire workflow to one set of applications and block all other apps until your current task is completed.",
        },
        {
          label: "Conditional Blocking",
          title:
            "Prevent App B from opening as long as App A is running, eliminating distraction loops between your apps.",
        },
      ],
    },
  ],
  coreFeatures: {
    eyebrow: "Core Features",
    heading: "Unbypassable Security",
    intro:
      "Lock your settings behind a password and switch off escape routes like Task Manager and the clock settings, so not even the cleverest workaround gets you past your own blocks.",
    highlights: [
      {
        title: "Uninstall Protection",
        body: "Prevent the software from being removed. Lock settings and uninstallation behind a strict password or administrator key to ensure security remains active at all times.",
        image: {
          src: "/landing/uninstall-protection.webp",
          alt: "A white padlock",
          width: 109,
          height: 120,
        },
      },
      {
        title: "Anti-Bypass Protection",
        body: "Shut down clever escape routes instantly. Block attempts to stop the software via Task Manager, manipulate system time, or boot into Safe Mode.",
        image: {
          src: "/landing/anti-bypass-protection.webp",
          alt: "A white shield",
          width: 115,
          height: 120,
        },
      },
    ],
    items: [
      {
        title: "Website & App Blocking",
        body: "Block a single page, a whole domain or an app in one click.",
      },
      {
        title: "Schedules & Time Limits",
        body: "Plan recurring blocks for work, study and bedtime, or cap daily use.",
      },
      {
        title: "Short-Form Feed Blocking",
        body: "Stop Shorts, Reels and TikTok while long-form learning stays open.",
      },
      {
        title: "Full Internet Stop",
        body: "Cut the whole internet and allow only what you strictly need.",
      },
    ],
  },
  pricing: {
    eyebrow: "Our Pricing",
    heading: "Ready when you are",
    intro:
      "Start with a free trial and pick the plan that fits the way you want to reclaim your focus.",
  },
  howItWorks: {
    eyebrow: "How It Works",
    /** Rendered as one heading. */
    headingLead: "In 3",
    headingAccent: "simple steps",
    intro: "Follow these three steps to get started and set up your first block in minutes.",
    steps: [
      {
        label: "Step 01",
        title: "Create Your Account",
        body: "Sign up with your email to save your settings and access them across all devices.",
      },
      {
        label: "Step 02",
        title: "Download & Install",
        body: "Download the app for Windows or Android, then follow the setup instructions to enable blocking on your device.",
      },
      {
        label: "Step 03",
        title: "Launch Your First Block",
        body: "Choose the apps and websites you want to block, then set a schedule or daily limit that fits your routine.",
      },
    ],
  },
  /**
   * Carousel reviews. The first one is a real customer review; the rest are still
   * lorem ipsum placeholders, so replace them with genuine ones before publishing.
   * Leave `role` empty to show only the name.
   */
  reviewsCarousel: {
    eyebrow: "Customer Stories",
    /** Split on the newline into two centred lines. */
    heading: "Here's what people say\nabout reclaiming their focus.",
    intro: "Real results from real users.",
    items: [
      {
        quote:
          "I've been using the app for about 3 weeks now. I tried a few other blockers that promised a lot, but I could always find a way around them and go right back to scrolling. I'm surprised by how well this one works. When I get the urge to scroll, I can't just turn it off, and it makes it so difficult that the urge to check my socials is already gone. I'd definitely recommend it.",
        name: "Shani Kandi",
        role: "",
      },
      {
        quote:
          "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
        name: "Consectetur elit",
        role: "Sed do eiusmod",
      },
      {
        quote:
          "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
        name: "Sed eiusmod",
        role: "Tempor incididunt",
      },
      {
        quote:
          "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
        name: "Tempor incididunt",
        role: "Ut labore",
      },
      {
        quote:
          "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium totam rem.",
        name: "Magna aliqua",
        role: "Ut enim ad minim",
      },
      {
        quote:
          "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores.",
        name: "Ullamco laboris",
        role: "Nisi ut aliquip",
      },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    heading: "Frequently Asked\nQuestions",
    intro: "Everything you need to know about blocking distractions with ReclaimYourBrain.",
    items: [
      {
        question: "What does ReclaimYourBrain do?",
        answer:
          "It blocks distracting websites, apps and short-form feeds on your computer, on a schedule or once your daily time budget runs out, so you can stay focused on the things that matter.",
      },
      {
        question: "Which devices does it work on?",
        answer:
          "ReclaimYourBrain is currently available for Windows and Android. Download it from your account page after signing up.",
      },
      {
        question: "Can I still use YouTube for learning?",
        answer:
          "Yes. You can block Shorts, Reels and TikTok while long-form videos stay available, so educational content keeps working.",
      },
      {
        question: "What if I urgently need a blocked site?",
        answer:
          "Use a daily pause: pause up to 5 times a day for 1 to 5 minutes. Your main limits stay in place and pick up again right after.",
      },
      {
        question: "Can I get around the block myself?",
        answer:
          "Not easily. Lock your settings with a password or passphrase and switch off escape routes like Task Manager and the clock settings, so the rules hold even when you are tempted.",
      },
    ],
  },
  ctaBanner: {
    eyebrow: "Focus with confidence",
    /** Each `\n` becomes its own line. */
    heading: "Block distractions,\nreclaim your time, and keep\nevery goal in reach.",
    secondary: { label: "Get started", href: "#pricing" },
  },
} as const;
