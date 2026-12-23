/**
 * tailwind.config.js
 * Single source of truth for every design token (colors, fonts, sizes,
 * shadows, radii, spacing). Components use these tokens only.
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-fraunces)", '"DM Serif Display"', "Georgia", "serif"],
        sans: ["var(--font-inter)", '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      colors: {
        sidebar: { DEFAULT: "#0B2B26", active: "#163832", text: "#E8F5EE", label: "#8EB698", "active-text": "#3DDC84" },
        page: "#F4FBF7",
        topbar: "#FBFEFC",
        card: { DEFAULT: "#FFFFFF", border: "#E4F0E9" },
        accent: { DEFAULT: "#16C784", name: "#0E9E6E" },
        gold: "#16C784",
        btn: { DEFAULT: "#16C784", text: "#05231B" },
        hero: {
          eyebrow: "#3DDC84", subtitle: "#B7D9C6",
          pill: "rgba(255,255,255,0.06)", "pill-border": "rgba(255,255,255,0.18)", grid: "rgba(255,255,255,0.04)",
        },
        ink: { DEFAULT: "#0B2B26", muted: "#5E7A6E" },
        // Login brand panel (deep green)
        login: { black: "#061A15", ink: "#0A241E", warm: "#0E2E26", gold: "#16C784" },
        success: "#0F8A5F",
        warning: "#D97706",
        today: "#C2410C",
        status: { orange: "#F59E0B", red: "#EF4444", green: "#22C55E" },
        pill: { DEFAULT: "#FFFFFF", border: "#E4F0E9" },
        chip: {
          blue: { bg: "#E0F2FE", icon: "#0284C7" },
          green: { bg: "#D1FAE5", icon: "#059669" },
          amber: { bg: "#FEF3C7", icon: "#D97706" },
          red: { bg: "#FEE2E2", icon: "#EF4444" },
        },
      },
      backgroundImage: {
        hero: "linear-gradient(110deg, #051F20 0%, #0B2B26 45%, #163832 70%, #235347 100%)",
        "line-blue": "linear-gradient(90deg,#8EB698,#DAF1DE)",
        "line-green": "linear-gradient(90deg,#16C784,#8EB698)",
        "line-amber": "linear-gradient(90deg,#D97706,#F59E0B)",
        "line-red": "linear-gradient(90deg,#EF4444,#FCA5A5)",
      },
      // h1 and stat numbers scale down on mobile through clamp()
      fontSize: {
        "hero-h1": ["clamp(2.25rem, 1rem + 5vw, 3.5rem)", { lineHeight: "1.1", fontWeight: "700" }],
        eyebrow: ["14px", { fontWeight: "600", letterSpacing: "0.15em" }],
        "hero-sub": ["clamp(1rem, 0.8rem + 1vw, 1.25rem)", { fontWeight: "400" }],
        "hero-small": ["15px", {}],
        "logo-title": ["24px", { fontWeight: "700" }],
        "logo-sub": ["14px", { fontWeight: "400" }],
        "side-label": ["13px", { fontWeight: "600", letterSpacing: "0.12em" }],
        "side-item": ["17px", { fontWeight: "500" }],
        breadcrumb: ["17px", {}],
        "section-title": ["22px", { fontWeight: "700" }],
        "section-sub": ["17px", {}],
        "item-title": ["18px", { fontWeight: "500" }],
        "item-body": ["17px", { lineHeight: "1.45" }],
        meta: ["14px", {}],
        "stat-label": ["15px", { fontWeight: "500" }],
        "stat-number": ["clamp(2rem, 1rem + 3vw, 2.75rem)", { fontWeight: "700" }],
        "stat-caption": ["14px", {}],
      },
      boxShadow: {
        card: "0 4px 20px rgba(11,43,38,0.06)",
        "card-hover": "0 8px 28px rgba(11,43,38,0.10)",
        hero: "0 10px 40px rgba(5,31,32,0.25)",
        btn: "none",
        pill: "0 1px 3px rgba(0,0,0,0.05)",
      },
      borderRadius: { hero: "28px", stat: "20px", section: "24px", item: "14px", pill: "999px" },
      spacing: { page: "40px", sidebar: "316px", "sidebar-collapsed": "88px", gridgap: "20px", cardpad: "20px" },
      transitionDuration: { DEFAULT: "200ms" },
    },
  },
  plugins: [],
};
