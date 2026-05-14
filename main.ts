/**
 * Grace Community Church — Homepage & Blog
 * Served at: [domain]
 *
 * Scheme  : Navy & Gold (#F9F5EE bg · #1F1A14 text · #1E3A5F primary · #C8893A accent)
 * Stack   : Deno HTTP server · Deno KV · plain HTML/CSS · SSR
 * Patterns: Section-builder composition, Single-responsibility handlers, KV split data
 *
 * KV layout — posts are split across two key spaces so list operations never
 * pull large content blobs:
 *   ["post_meta", slug] → PostMeta   (small; always fetched for listings)
 *   ["post_body", slug] → string     (large; only fetched for single-post view)
 */

// =============================================================================
// Configuration
// =============================================================================

const SERVER_CONFIG = {
  port: 8001,
  hostname: "0.0.0.0",
} as const;

const SITE = {
  name: "Grace Community Church",
  tagline: "A community of faith, hope, and love.",
  description:
    "Grace Community Church — where faith takes root and community grows.",
  address: "123 Main Street, Anytown, ST 00000",
  phone: "(555) 000-0000",
  email: "info@gracecommunity.org",
  services: [
    { day: "Sunday", time: "9:00 AM", label: "Traditional Service" },
    { day: "Sunday", time: "11:00 AM", label: "Contemporary Service" },
    { day: "Wednesday", time: "7:00 PM", label: "Midweek Gathering" },
  ],
} as const;

// Navy & Gold — dignified, warm, timeless
const PALETTE = {
  bg: "#F9F5EE",
  text: "#1F1A14",
  primary: "#1E3A5F",
  primaryDark: "#162B47",
  primaryDeep: "#0F1E32",
  accent: "#C8893A",
  accentDark: "#A06E28",
  muted: "#6B6259",
  border: "#DDD3C5",
  placeholder: "#EDE4D8",
  white: "#FFFFFF",
  heroText: "#EAE2D8",
} as const;

const ADMIN_PASSWORD = Deno.env.get("ADMIN_PASSWORD") ?? "";

// =============================================================================
// Types
// =============================================================================

interface PostMeta {
  slug: string;
  title: string;
  author: string;
  excerpt: string;
  date: string; // ISO 8601
}

// =============================================================================
// KV — data layer
// =============================================================================

const kv = await Deno.openKv();

const getPostMeta = async (slug: string): Promise<PostMeta | null> => {
  const result = await kv.get<PostMeta>(["post_meta", slug]);
  return result.value;
};

const getPostBody = async (slug: string): Promise<string | null> => {
  const result = await kv.get<string>(["post_body", slug]);
  return result.value;
};

const listPostMetas = async (limit?: number): Promise<PostMeta[]> => {
  const iter = kv.list<PostMeta>({ prefix: ["post_meta"] });
  const posts: PostMeta[] = [];
  for await (const entry of iter) posts.push(entry.value);
  posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return limit !== undefined ? posts.slice(0, limit) : posts;
};

const savePost = async (meta: PostMeta, body: string): Promise<void> => {
  await kv.set(["post_meta", meta.slug], meta);
  await kv.set(["post_body", meta.slug], body);
};

const deletePost = async (slug: string): Promise<void> => {
  await kv.delete(["post_meta", slug]);
  await kv.delete(["post_body", slug]);
};

// =============================================================================
// Helpers
// =============================================================================

const generateSlug = (title: string): string => {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return `${base}-${Date.now()}`;
};

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Renders plain-text post content: double newline → paragraph, single → line break.
// escapeHtml runs before any markup is injected, so no XSS surface.
const renderBody = (text: string): string =>
  text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("\n");

// =============================================================================
// Styles — single source of truth for the Navy & Gold scheme
// =============================================================================

const buildStyles = (): string => `
  /* ---- Reset ---- */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ---- Design tokens ---- */
  :root {
    --bg:            ${PALETTE.bg};
    --text:          ${PALETTE.text};
    --primary:       ${PALETTE.primary};
    --primary-dark:  ${PALETTE.primaryDark};
    --accent:        ${PALETTE.accent};
    --accent-dark:   ${PALETTE.accentDark};
    --muted:         ${PALETTE.muted};
    --border:        ${PALETTE.border};
    --placeholder:   ${PALETTE.placeholder};
    --white:         ${PALETTE.white};
    --hero-text:     ${PALETTE.heroText};
    --font-serif:    Georgia, 'Times New Roman', serif;
    --font-sans:     system-ui, -apple-system, Arial, sans-serif;
    --navbar-h:      76px;
    --max-w:         1200px;
    --radius:        6px;
    --section-pad:   96px;
  }

  /* ---- Base ---- */
  html { scroll-behavior: smooth; }
  body { font-family: var(--font-sans); background: var(--bg); color: var(--text); line-height: 1.6; }

  /* ---- Layout ---- */
  .container { max-width: var(--max-w); margin: 0 auto; padding: 0 24px; }
  .navbar .container { height: 100%; }

  /* ---- Buttons ---- */
  .btn {
    display: inline-block;
    padding: 13px 28px;
    border-radius: var(--radius);
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, border-color 0.2s ease;
    text-decoration: none;
    border: 2px solid transparent;
    line-height: 1;
    font-family: var(--font-sans);
  }
  .btn:hover { transform: scale(1.03); box-shadow: 0 6px 20px rgba(200,137,58,0.28); }
  .btn--gold { background: var(--accent); color: var(--white); border-color: var(--accent); }
  .btn--gold:hover { background: var(--accent-dark); border-color: var(--accent-dark); }
  .btn--outline-white {
    background: transparent;
    color: var(--white);
    border-color: rgba(255,255,255,0.45);
  }
  .btn--outline-white:hover { background: rgba(255,255,255,0.10); border-color: rgba(255,255,255,0.75); }
  .btn--outline { background: transparent; color: var(--primary); border-color: var(--primary); }
  .btn--outline:hover { background: var(--primary); color: var(--white); }

  /* ---- Navbar ---- */
  .navbar {
    height: var(--navbar-h);
    background: var(--white);
    border-bottom: 1px solid var(--border);
    border-top: 3px solid var(--accent);
    position: sticky;
    top: 0;
    z-index: 100;
  }
  .navbar__inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
    gap: 24px;
  }
  .navbar__logo {
    font-family: var(--font-serif);
    font-weight: 700;
    font-size: 1.05rem;
    color: var(--primary);
    text-decoration: none;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .navbar__logo span { color: var(--accent); }
  .navbar__nav { display: flex; gap: 32px; list-style: none; }
  .navbar__nav a {
    text-decoration: none;
    color: var(--text);
    font-size: 0.9rem;
    font-weight: 500;
    transition: color 0.2s;
  }
  .navbar__nav a:hover { color: var(--accent); }
  .navbar__toggle {
    display: none;
    flex-direction: column;
    gap: 5px;
    cursor: pointer;
    background: none;
    border: none;
    padding: 4px;
  }
  .navbar__toggle span {
    display: block;
    width: 24px;
    height: 2px;
    background: var(--text);
    border-radius: 2px;
  }

  /* ---- Hero ---- */
  .hero {
    background: linear-gradient(150deg, ${PALETTE.primary} 0%, ${PALETTE.primaryDark} 55%, ${PALETTE.primaryDeep} 100%);
    padding: 110px 0 0;
    overflow: hidden;
  }
  .hero__inner {
    text-align: center;
    max-width: 800px;
    margin: 0 auto;
    padding: 0 24px;
  }
  .hero__eyebrow {
    display: block;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 24px;
  }
  .hero__headline {
    font-family: var(--font-serif);
    font-size: clamp(2.8rem, 6vw, 4.2rem);
    font-weight: 700;
    color: var(--white);
    line-height: 1.15;
    letter-spacing: -0.01em;
    margin-bottom: 20px;
  }
  .hero__rule {
    width: 48px;
    height: 3px;
    background: var(--accent);
    margin: 0 auto 24px;
    border-radius: 2px;
  }
  .hero__sub {
    font-size: 1.1rem;
    color: var(--hero-text);
    opacity: 0.82;
    margin-bottom: 44px;
    line-height: 1.75;
  }
  .hero__actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-bottom: 72px; }
  .hero__times {
    display: flex;
    justify-content: center;
    border-top: 1px solid rgba(255,255,255,0.07);
    background: rgba(0,0,0,0.18);
  }
  .hero__time-item {
    flex: 1;
    max-width: 280px;
    padding: 24px 20px;
    text-align: center;
    border-right: 1px solid rgba(255,255,255,0.07);
  }
  .hero__time-item:last-child { border-right: none; }
  .hero__time-day {
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 6px;
  }
  .hero__time-clock {
    font-family: var(--font-serif);
    font-size: 1.2rem;
    font-weight: 700;
    color: var(--white);
    margin-bottom: 3px;
  }
  .hero__time-label { font-size: 0.75rem; color: var(--hero-text); opacity: 0.55; }

  /* ---- Section base ---- */
  .section { padding: var(--section-pad) 0; }
  .section--alt { background: var(--placeholder); }
  .section--dark {
    background: linear-gradient(150deg, ${PALETTE.primary} 0%, ${PALETTE.primaryDark} 100%);
    color: var(--white);
  }
  .section__eyebrow {
    display: block;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 12px;
  }
  .section__title {
    font-family: var(--font-serif);
    font-size: clamp(1.9rem, 3.5vw, 2.5rem);
    font-weight: 700;
    letter-spacing: -0.01em;
    line-height: 1.2;
    margin-bottom: 16px;
  }
  .section__body {
    font-size: 1.05rem;
    color: var(--muted);
    max-width: 600px;
    line-height: 1.8;
  }
  .section--dark .section__body { color: var(--hero-text); opacity: 0.78; }
  .section__body + .section__body { margin-top: 16px; }

  /* ---- Welcome ---- */
  .welcome__inner {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 80px;
    align-items: center;
  }
  .welcome__card {
    background: var(--placeholder);
    border: 1px solid var(--border);
    border-radius: calc(var(--radius) * 2);
    aspect-ratio: 4/3;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 40px;
    text-align: center;
  }
  .welcome__quote-mark {
    font-family: var(--font-serif);
    font-size: 5rem;
    line-height: 0.8;
    color: var(--accent);
    opacity: 0.22;
    margin-bottom: 20px;
    user-select: none;
  }
  .welcome__quote-text {
    font-family: var(--font-serif);
    font-size: 1rem;
    font-style: italic;
    line-height: 1.85;
    color: var(--text);
    margin-bottom: 20px;
  }
  .welcome__quote-rule {
    width: 28px;
    height: 2px;
    background: var(--accent);
    opacity: 0.4;
    margin: 0 auto 14px;
  }
  .welcome__quote-ref {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--accent);
  }
  .welcome__text .section__body { max-width: 100%; }
  .welcome__cta { margin-top: 32px; }

  /* ---- Service time cards ---- */
  .times-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 28px;
    margin-top: 52px;
  }
  .time-card {
    background: var(--white);
    border: 1px solid var(--border);
    border-radius: calc(var(--radius) * 1.5);
    padding: 36px 32px;
    position: relative;
    overflow: hidden;
  }
  .time-card::before {
    content: "";
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: var(--accent);
  }
  .time-card__day {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 10px;
  }
  .time-card__time {
    font-family: var(--font-serif);
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary);
    letter-spacing: -0.02em;
    margin-bottom: 6px;
  }
  .time-card__label { font-size: 0.9rem; color: var(--muted); }

  /* ---- Beliefs ---- */
  .beliefs-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    margin-top: 52px;
  }
  .belief {
    display: flex;
    gap: 24px;
    align-items: flex-start;
    padding: 36px;
    background: var(--placeholder);
    border-radius: calc(var(--radius) * 1.5);
    border: 1px solid var(--border);
  }
  .belief__num {
    font-family: var(--font-serif);
    font-size: 2.5rem;
    font-weight: 700;
    color: var(--accent);
    opacity: 0.28;
    line-height: 1;
    flex-shrink: 0;
    width: 48px;
  }
  .belief__title {
    font-family: var(--font-serif);
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 8px;
  }
  .belief__body { font-size: 0.92rem; color: var(--muted); line-height: 1.7; }

  /* ---- Post cards ---- */
  .posts-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-top: 52px;
  }
  .post-card {
    background: var(--white);
    border: 1px solid var(--border);
    border-radius: calc(var(--radius) * 1.5);
    padding: 36px;
    display: flex;
    flex-direction: column;
    text-decoration: none;
    color: inherit;
    transition: box-shadow 0.2s ease, transform 0.2s ease;
  }
  .post-card:hover {
    box-shadow: 0 8px 32px rgba(30,58,95,0.10);
    transform: translateY(-2px);
  }
  .post-card__date {
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 12px;
  }
  .post-card__title {
    font-family: var(--font-serif);
    font-size: 1.2rem;
    font-weight: 700;
    color: var(--primary);
    line-height: 1.35;
    margin-bottom: 14px;
  }
  .post-card__excerpt {
    font-size: 0.92rem;
    color: var(--muted);
    line-height: 1.7;
    flex: 1;
    margin-bottom: 24px;
  }
  .post-card__cta {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--accent);
    letter-spacing: 0.04em;
  }

  /* ---- Visit Us (dark section) ---- */
  .visit__inner {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 80px;
    align-items: center;
  }
  .visit__map {
    aspect-ratio: 4/3;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.10);
    border-radius: calc(var(--radius) * 2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.82rem;
    color: rgba(255,255,255,0.28);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .visit__details { display: flex; flex-direction: column; gap: 28px; margin-top: 40px; }
  .visit__detail__label {
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 5px;
  }
  .visit__detail__value { font-size: 1rem; color: var(--hero-text); line-height: 1.6; }
  .visit__detail__value a {
    color: var(--hero-text);
    text-decoration: none;
    border-bottom: 1px solid rgba(255,255,255,0.18);
    transition: border-color 0.2s;
  }
  .visit__detail__value a:hover { border-color: var(--accent); }

  /* ---- Blog listing page ---- */
  .blog-header {
    background: linear-gradient(150deg, ${PALETTE.primary} 0%, ${PALETTE.primaryDark} 100%);
    padding: 80px 0;
    text-align: center;
  }
  .blog-header .section__title { color: var(--white); }
  .blog-header .section__body {
    color: var(--hero-text);
    opacity: 0.72;
    margin: 0 auto;
  }
  .blog-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    margin-top: 52px;
  }
  .blog-empty {
    text-align: center;
    padding: 96px 0;
    color: var(--muted);
  }

  /* ---- Single post ---- */
  .post-header {
    background: linear-gradient(150deg, ${PALETTE.primary} 0%, ${PALETTE.primaryDark} 100%);
    padding: 88px 0 72px;
    text-align: center;
  }
  .post-header__breadcrumb {
    display: block;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 20px;
  }
  .post-header__breadcrumb a { color: var(--accent); text-decoration: none; }
  .post-header__title {
    font-family: var(--font-serif);
    font-size: clamp(2rem, 4vw, 3rem);
    font-weight: 700;
    color: var(--white);
    line-height: 1.2;
    max-width: 780px;
    margin: 0 auto 20px;
  }
  .post-header__meta { font-size: 0.88rem; color: var(--hero-text); opacity: 0.58; }
  .post-body {
    max-width: 720px;
    margin: 72px auto;
    padding: 0 24px 72px;
  }
  .post-body p { font-size: 1.075rem; line-height: 1.88; color: var(--text); margin-bottom: 26px; }
  .post-body p:last-child { margin-bottom: 0; }
  .post-back {
    margin-top: 64px;
    padding-top: 40px;
    border-top: 1px solid var(--border);
    text-align: center;
  }

  /* ---- Footer ---- */
  .footer {
    background: ${PALETTE.primaryDark};
    color: var(--hero-text);
    padding: 60px 0;
    border-top: 3px solid var(--accent);
  }
  .footer__inner {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 32px;
  }
  .footer__logo {
    font-family: var(--font-serif);
    font-weight: 700;
    font-size: 1rem;
    color: var(--white);
    margin-bottom: 6px;
  }
  .footer__logo span { color: var(--accent); }
  .footer__tagline { font-size: 0.82rem; opacity: 0.42; }
  .footer__right { text-align: right; }
  .footer__links { display: flex; gap: 24px; justify-content: flex-end; margin-bottom: 10px; }
  .footer__links a {
    text-decoration: none;
    color: var(--hero-text);
    font-size: 0.85rem;
    opacity: 0.52;
    transition: opacity 0.2s;
  }
  .footer__links a:hover { opacity: 1; }
  .footer__copy { font-size: 0.78rem; opacity: 0.32; }

  /* ---- 404 ---- */
  .not-found { text-align: center; padding: 128px 24px; }
  .not-found__code {
    font-family: var(--font-serif);
    font-size: 6rem;
    font-weight: 700;
    color: var(--accent);
    opacity: 0.22;
    line-height: 1;
    margin-bottom: 16px;
  }
  .not-found__title {
    font-family: var(--font-serif);
    font-size: 1.75rem;
    color: var(--primary);
    margin-bottom: 12px;
  }
  .not-found__body { font-size: 1rem; color: var(--muted); margin-bottom: 36px; }

  /* ---- Admin ---- */
  .admin-wrap { max-width: 980px; margin: 60px auto; padding: 0 24px 80px; }
  .admin-heading {
    font-family: var(--font-serif);
    font-size: 1.6rem;
    color: var(--primary);
    margin-bottom: 4px;
  }
  .admin-sub { font-size: 0.9rem; color: var(--muted); margin-bottom: 40px; }
  .admin-notice {
    padding: 12px 16px;
    border-radius: var(--radius);
    font-size: 0.9rem;
    font-weight: 500;
    margin-bottom: 28px;
  }
  .admin-notice--ok { background: #E8F5E9; color: #2E7D32; border: 1px solid #C8E6C9; }
  .admin-notice--err { background: #FFEBEE; color: #C62828; border: 1px solid #FFCDD2; }
  .admin-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; align-items: start; }
  .admin-panel {
    background: var(--white);
    border: 1px solid var(--border);
    border-radius: calc(var(--radius) * 1.5);
    padding: 36px;
  }
  .admin-panel h2 {
    font-family: var(--font-serif);
    font-size: 1.1rem;
    color: var(--primary);
    padding-bottom: 16px;
    margin-bottom: 24px;
    border-bottom: 1px solid var(--border);
  }
  .field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 16px; }
  .field label {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .field input, .field textarea {
    padding: 10px 13px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    font-family: var(--font-sans);
    font-size: 0.95rem;
    color: var(--text);
    background: var(--bg);
    width: 100%;
    transition: border-color 0.2s;
  }
  .field input:focus, .field textarea:focus { outline: none; border-color: var(--primary); }
  .field textarea { resize: vertical; min-height: 160px; line-height: 1.6; }
  .btn--submit {
    background: var(--primary);
    color: var(--white);
    border: none;
    padding: 12px 24px;
    border-radius: var(--radius);
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    width: 100%;
    font-family: var(--font-sans);
    transition: background 0.2s;
  }
  .btn--submit:hover { background: var(--primary-dark); }
  .post-item {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    padding: 16px 0;
    border-bottom: 1px solid var(--border);
  }
  .post-item:last-child { border-bottom: none; }
  .post-item__title { font-size: 0.9rem; font-weight: 600; color: var(--primary); margin-bottom: 2px; }
  .post-item__date { font-size: 0.78rem; color: var(--muted); }
  .post-item__actions { display: flex; flex-direction: column; gap: 6px; align-items: flex-end; flex-shrink: 0; }
  .btn-delete {
    background: none;
    border: 1px solid #FFCDD2;
    color: #C62828;
    font-size: 0.78rem;
    font-weight: 600;
    padding: 5px 10px;
    border-radius: var(--radius);
    cursor: pointer;
    font-family: var(--font-sans);
    white-space: nowrap;
    transition: background 0.2s;
  }
  .btn-delete:hover { background: #FFEBEE; }
  .pass-inline {
    padding: 5px 8px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    font-size: 0.78rem;
    font-family: var(--font-sans);
    width: 100px;
    color: var(--text);
    background: var(--bg);
  }
  .pass-inline:focus { outline: none; border-color: var(--primary); }
  .admin-empty { font-size: 0.9rem; color: var(--muted); text-align: center; padding: 32px 0; }

  /* ---- Responsive: tablet ---- */
  @media (max-width: 900px) {
    .times-grid { grid-template-columns: 1fr 1fr; }
    .beliefs-grid { grid-template-columns: 1fr; }
    .visit__inner { grid-template-columns: 1fr; gap: 40px; }
    .blog-grid { grid-template-columns: 1fr; }
    .admin-grid { grid-template-columns: 1fr; }
  }

  /* ---- Responsive: mobile ---- */
  @media (max-width: 768px) {
    :root { --section-pad: 64px; }

    .navbar__nav {
      display: none;
      position: absolute;
      top: var(--navbar-h);
      left: 0; right: 0;
      background: var(--white);
      flex-direction: column;
      padding: 20px 24px;
      gap: 16px;
      border-bottom: 1px solid var(--border);
      box-shadow: 0 8px 24px rgba(30,58,95,0.08);
    }
    .navbar__nav.is-open { display: flex; }
    .navbar__toggle { display: flex; }
    .navbar__cta { display: none; }

    .hero { padding: 72px 0 0; }
    .hero__times { flex-direction: column; }
    .hero__time-item {
      max-width: 100%;
      border-right: none;
      border-bottom: 1px solid rgba(255,255,255,0.07);
    }
    .hero__time-item:last-child { border-bottom: none; }

    .welcome__inner { grid-template-columns: 1fr; gap: 40px; }
    .times-grid { grid-template-columns: 1fr; }
    .posts-grid { grid-template-columns: 1fr; }
    .footer__inner { flex-direction: column; align-items: flex-start; gap: 24px; }
    .footer__right { text-align: left; }
    .footer__links { justify-content: flex-start; }
  }

  /* ---- Responsive: small mobile ---- */
  @media (max-width: 520px) {
    .hero__actions { flex-direction: column; align-items: center; }
    .post-card { padding: 24px; }
    .admin-panel { padding: 24px; }
  }
`;

// =============================================================================
// Shared builders — rendered on every page
// =============================================================================

const buildNavbar = (): string => `
  <nav class="navbar" role="navigation" aria-label="Main navigation">
    <div class="container">
      <div class="navbar__inner">

        <a href="/" class="navbar__logo">
          Grace <span>Community</span> Church
        </a>

        <button
          class="navbar__toggle"
          aria-label="Toggle navigation"
          aria-expanded="false"
          onclick="
            const nav = document.querySelector('.navbar__nav');
            const open = nav.classList.toggle('is-open');
            this.setAttribute('aria-expanded', open);
          "
        >
          <span></span><span></span><span></span>
        </button>

        <ul class="navbar__nav" role="list">
          <li><a href="/">Home</a></li>
          <li><a href="/#about">About</a></li>
          <li><a href="/#services">Services</a></li>
          <li><a href="/blog">Blog</a></li>
          <li><a href="/#visit">Visit</a></li>
        </ul>

        <a href="/#visit" class="btn btn--gold navbar__cta">Plan a Visit</a>

      </div>
    </div>
  </nav>
`;

const buildFooter = (year: number): string => `
  <footer class="footer" role="contentinfo">
    <div class="container">
      <div class="footer__inner">

        <div>
          <p class="footer__logo">Grace <span>Community</span> Church</p>
          <p class="footer__tagline">${SITE.tagline}</p>
        </div>

        <div class="footer__right">
          <nav class="footer__links" aria-label="Footer navigation">
            <a href="/#about">About</a>
            <a href="/#services">Services</a>
            <a href="/blog">Blog</a>
            <a href="/#visit">Visit Us</a>
          </nav>
          <p class="footer__copy">© ${year} ${SITE.name}. All rights reserved.</p>
        </div>

      </div>
    </div>
  </footer>
`;

// =============================================================================
// Home page section builders
// =============================================================================

const buildHero = (): string => `
  <section class="hero" id="top" aria-label="Introduction">
    <div class="hero__inner">
      <span class="hero__eyebrow">Welcome to ${escapeHtml(SITE.name)}</span>
      <h1 class="hero__headline">
        Where faith takes root<br>and community grows.
      </h1>
      <div class="hero__rule" aria-hidden="true"></div>
      <p class="hero__sub">${escapeHtml(SITE.tagline)}</p>
      <div class="hero__actions">
        <a href="/#visit" class="btn btn--gold">Plan a Visit</a>
        <a href="/blog" class="btn btn--outline-white">Read Our Blog</a>
      </div>
    </div>
    <div class="hero__times" aria-label="Service times">
      ${
  SITE.services.map((s) => `
      <div class="hero__time-item">
        <p class="hero__time-day">${escapeHtml(s.day)}</p>
        <p class="hero__time-clock">${escapeHtml(s.time)}</p>
        <p class="hero__time-label">${escapeHtml(s.label)}</p>
      </div>`).join("")
}
    </div>
  </section>
`;

const buildWelcome = (): string => `
  <section class="section" id="about" aria-labelledby="welcome-title">
    <div class="container">
      <div class="welcome__inner">

        <div class="welcome__card">
          <div class="welcome__quote-mark" aria-hidden="true">&ldquo;</div>
          <p class="welcome__quote-text">
            For where two or three gather in my name,<br>
            there am I with them.
          </p>
          <div class="welcome__quote-rule" aria-hidden="true"></div>
          <p class="welcome__quote-ref">Matthew 18:20</p>
        </div>

        <div class="welcome__text">
          <span class="section__eyebrow">Who We Are</span>
          <h2 class="section__title" id="welcome-title">
            A church built on<br>faith and fellowship.
          </h2>
          <p class="section__body">
            We are a community of believers committed to knowing God, growing together,
            and serving our neighbors. Whether you are exploring faith for the first time
            or looking for a place to belong — you are welcome here.
          </p>
          <p class="section__body">
            Every Sunday we gather to worship, learn from Scripture, and encourage one
            another on the journey. We believe the church is not a building — it is
            people, living life together.
          </p>
          <div class="welcome__cta">
            <a href="/#visit" class="btn btn--outline">Plan Your Visit</a>
          </div>
        </div>

      </div>
    </div>
  </section>
`;

const buildServiceTimes = (): string => `
  <section class="section section--alt" id="services" aria-labelledby="services-title">
    <div class="container">
      <span class="section__eyebrow">Gatherings</span>
      <h2 class="section__title" id="services-title">Join us this week.</h2>
      <p class="section__body">
        All are welcome at any of our weekly gatherings. Come as you are.
      </p>
      <div class="times-grid">
        ${
  SITE.services.map((s) => `
        <div class="time-card">
          <p class="time-card__day">${escapeHtml(s.day)}</p>
          <p class="time-card__time">${escapeHtml(s.time)}</p>
          <p class="time-card__label">${escapeHtml(s.label)}</p>
        </div>`).join("")
}
      </div>
    </div>
  </section>
`;

const buildBeliefs = (): string => `
  <section class="section" id="beliefs" aria-labelledby="beliefs-title">
    <div class="container">
      <span class="section__eyebrow">What We Believe</span>
      <h2 class="section__title" id="beliefs-title">Rooted in Scripture.</h2>
      <p class="section__body">
        Our faith is grounded in the Bible and the historic Christian tradition.
        These are the pillars of what we believe and teach.
      </p>

      <div class="beliefs-grid" role="list">

        <div class="belief" role="listitem">
          <div class="belief__num" aria-hidden="true">01</div>
          <div>
            <p class="belief__title">The Bible</p>
            <p class="belief__body">
              We believe the Scriptures are the inspired Word of God — our ultimate
              authority for faith and life.
            </p>
          </div>
        </div>

        <div class="belief" role="listitem">
          <div class="belief__num" aria-hidden="true">02</div>
          <div>
            <p class="belief__title">The Gospel</p>
            <p class="belief__body">
              We believe in Jesus Christ — his life, death, and resurrection — as
              the only way of salvation and reconciliation with God.
            </p>
          </div>
        </div>

        <div class="belief" role="listitem">
          <div class="belief__num" aria-hidden="true">03</div>
          <div>
            <p class="belief__title">The Church</p>
            <p class="belief__body">
              We believe the local church is God's plan for community, discipleship,
              and mission in the world.
            </p>
          </div>
        </div>

        <div class="belief" role="listitem">
          <div class="belief__num" aria-hidden="true">04</div>
          <div>
            <p class="belief__title">The Mission</p>
            <p class="belief__body">
              We believe every believer is called to love their neighbor and make
              disciples — in their home, workplace, and community.
            </p>
          </div>
        </div>

      </div>
    </div>
  </section>
`;

const buildRecentPosts = (posts: PostMeta[]): string => {
  if (posts.length === 0) return "";

  return `
  <section class="section section--alt" id="blog" aria-labelledby="blog-home-title">
    <div class="container">
      <span class="section__eyebrow">From the Blog</span>
      <h2 class="section__title" id="blog-home-title">Words for the journey.</h2>
      <p class="section__body">
        Reflections, encouragements, and news from our community.
      </p>

      <div class="posts-grid">
        ${
    posts.map((p) => `
        <a href="/blog/${escapeHtml(p.slug)}" class="post-card">
          <p class="post-card__date">${formatDate(p.date)}</p>
          <h3 class="post-card__title">${escapeHtml(p.title)}</h3>
          <p class="post-card__excerpt">${escapeHtml(p.excerpt)}</p>
          <span class="post-card__cta">Read more &rarr;</span>
        </a>`).join("")
}
      </div>

      <div style="text-align: center; margin-top: 52px;">
        <a href="/blog" class="btn btn--outline">View All Posts</a>
      </div>
    </div>
  </section>`;
};

const buildVisitUs = (): string => `
  <section class="section section--dark" id="visit" aria-labelledby="visit-title">
    <div class="container">
      <div class="visit__inner">

        <div>
          <span class="section__eyebrow">Find Us</span>
          <h2 class="section__title" id="visit-title" style="color: var(--white);">
            We would love<br>to meet you.
          </h2>
          <p class="section__body">
            Come as you are, any Sunday morning or Wednesday evening. No prior
            experience with church required — just bring yourself.
          </p>
          <div class="visit__details">
            <div>
              <p class="visit__detail__label">Address</p>
              <p class="visit__detail__value">${escapeHtml(SITE.address)}</p>
            </div>
            <div>
              <p class="visit__detail__label">Phone</p>
              <p class="visit__detail__value">
                <a href="tel:${SITE.phone.replace(/\D/g, "")}">${escapeHtml(SITE.phone)}</a>
              </p>
            </div>
            <div>
              <p class="visit__detail__label">Email</p>
              <p class="visit__detail__value">
                <a href="mailto:${SITE.email}">${escapeHtml(SITE.email)}</a>
              </p>
            </div>
          </div>
        </div>

        <div class="visit__map" role="img" aria-label="Map placeholder">
          Map Placeholder
        </div>

      </div>
    </div>
  </section>
`;

// =============================================================================
// Blog page builders
// =============================================================================

const buildBlogListing = (posts: PostMeta[]): string => `
  <div class="blog-header">
    <div class="container">
      <span class="section__eyebrow">Our Blog</span>
      <h1 class="section__title">Words for the journey.</h1>
      <p class="section__body" style="margin: 8px auto 0;">
        Reflections, encouragements, and news from the Grace Community family.
      </p>
    </div>
  </div>

  <section class="section">
    <div class="container">
      ${
  posts.length === 0
    ? `<div class="blog-empty">
          <p style="font-family: var(--font-serif); font-size: 1.2rem; color: var(--primary); margin-bottom: 8px;">
            No posts yet.
          </p>
          <p style="color: var(--muted); font-size: 0.95rem;">Check back soon — words are on the way.</p>
        </div>`
    : `<div class="blog-grid">
          ${
      posts.map((p) => `
          <a href="/blog/${escapeHtml(p.slug)}" class="post-card">
            <p class="post-card__date">${formatDate(p.date)}</p>
            <h2 class="post-card__title">${escapeHtml(p.title)}</h2>
            <p class="post-card__excerpt">${escapeHtml(p.excerpt)}</p>
            <span class="post-card__cta">Read more &rarr;</span>
          </a>`).join("")
    }
        </div>`
}
    </div>
  </section>
`;

const buildPostView = (meta: PostMeta, body: string): string => `
  <article>
    <header class="post-header">
      <div class="container">
        <span class="post-header__breadcrumb">
          <a href="/blog">Blog</a> &rsaquo; ${formatDate(meta.date)}
        </span>
        <h1 class="post-header__title">${escapeHtml(meta.title)}</h1>
        <p class="post-header__meta">By ${escapeHtml(meta.author)}</p>
      </div>
    </header>

    <div class="post-body">
      ${renderBody(body)}
      <div class="post-back">
        <a href="/blog" class="btn btn--outline">Back to Blog</a>
      </div>
    </div>
  </article>
`;

// =============================================================================
// Admin page builder
// =============================================================================

interface AdminMessage {
  text: string;
  ok: boolean;
}

const buildAdminPage = (posts: PostMeta[], message?: AdminMessage): string => `
  <div class="admin-wrap">

    <h1 class="admin-heading">Blog Admin</h1>
    <p class="admin-sub">${escapeHtml(SITE.name)} &mdash; Post Management</p>

    ${
  message
    ? `<div class="admin-notice ${message.ok ? "admin-notice--ok" : "admin-notice--err"}">
        ${escapeHtml(message.text)}
      </div>`
    : ""
}

    <div class="admin-grid">

      <div class="admin-panel">
        <h2>New Post</h2>
        <form method="POST" action="/admin">
          <input type="hidden" name="action" value="create">
          <div class="field">
            <label for="f-title">Title</label>
            <input type="text" id="f-title" name="title" required placeholder="Post title">
          </div>
          <div class="field">
            <label for="f-author">Author</label>
            <input type="text" id="f-author" name="author" placeholder="Staff">
          </div>
          <div class="field">
            <label for="f-excerpt">Excerpt</label>
            <input type="text" id="f-excerpt" name="excerpt"
              placeholder="Short description (auto-generated if blank)">
          </div>
          <div class="field">
            <label for="f-content">Content</label>
            <textarea id="f-content" name="content" required
              placeholder="Separate paragraphs with a blank line."></textarea>
          </div>
          <div class="field">
            <label for="f-password">Admin Password</label>
            <input type="password" id="f-password" name="password" required>
          </div>
          <button type="submit" class="btn--submit">Publish Post</button>
        </form>
      </div>

      <div class="admin-panel">
        <h2>Published Posts (${posts.length})</h2>
        ${
  posts.length === 0
    ? `<p class="admin-empty">No posts yet.</p>`
    : posts.map((p) => `
        <div class="post-item">
          <div>
            <p class="post-item__title">${escapeHtml(p.title)}</p>
            <p class="post-item__date">${formatDate(p.date)} &mdash; ${escapeHtml(p.author)}</p>
          </div>
          <div class="post-item__actions">
            <form method="POST" action="/admin"
              onsubmit="return confirm('Delete \'${escapeHtml(p.title).replace(/'/g, "\\'")}\'?')">
              <input type="hidden" name="action" value="delete">
              <input type="hidden" name="slug" value="${escapeHtml(p.slug)}">
              <input type="password" name="password" class="pass-inline" placeholder="Password" required>
              <button type="submit" class="btn-delete">Delete</button>
            </form>
          </div>
        </div>`).join("")
}
      </div>

    </div>
  </div>
`;

// =============================================================================
// 404 builder
// =============================================================================

const buildNotFound = (): string => `
  <div class="not-found">
    <p class="not-found__code" aria-hidden="true">404</p>
    <h1 class="not-found__title">Page not found.</h1>
    <p class="not-found__body">This page doesn't exist or may have been moved.</p>
    <a href="/" class="btn btn--outline">Go Home</a>
  </div>
`;

// =============================================================================
// Document wrappers
// =============================================================================

const buildDocument = (title: string, body: string, description?: string): string => {
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description ?? SITE.description)}" />
  <style>${buildStyles()}</style>
</head>
<body>

  ${buildNavbar()}

  <main>
    ${body}
  </main>

  ${buildFooter(year)}

</body>
</html>`;
};

// Admin uses a stripped-down shell — no site nav or footer.
const buildAdminDocument = (title: string, body: string): string => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>${buildStyles()}</style>
</head>
<body>
  <main>${body}</main>
</body>
</html>`;

// =============================================================================
// HTTP utilities
// =============================================================================

const html = (content: string, status = 200): Response =>
  new Response(content, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });

// =============================================================================
// Admin POST handler — single responsibility: parse form, validate, act
// =============================================================================

const handleAdminPost = async (req: Request): Promise<Response> => {
  if (!ADMIN_PASSWORD) {
    const posts = await listPostMetas();
    return html(
      buildAdminDocument(
        `Admin — ${SITE.name}`,
        buildAdminPage(posts, { text: "Admin is not configured. Set ADMIN_PASSWORD.", ok: false }),
      ),
      403,
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    const posts = await listPostMetas();
    return html(
      buildAdminDocument(`Admin — ${SITE.name}`, buildAdminPage(posts, { text: "Invalid request.", ok: false })),
    );
  }

  const password = ((form.get("password") as string) ?? "").trim();
  const action = ((form.get("action") as string) ?? "").trim();

  if (password !== ADMIN_PASSWORD) {
    const posts = await listPostMetas();
    return html(
      buildAdminDocument(
        `Admin — ${SITE.name}`,
        buildAdminPage(posts, { text: "Incorrect password.", ok: false }),
      ),
      401,
    );
  }

  if (action === "create") {
    const title = ((form.get("title") as string) ?? "").trim();
    const author = ((form.get("author") as string) ?? "").trim() || "Staff";
    const excerpt = ((form.get("excerpt") as string) ?? "").trim();
    const body = ((form.get("content") as string) ?? "").trim();

    if (!title || !body) {
      const posts = await listPostMetas();
      return html(
        buildAdminDocument(
          `Admin — ${SITE.name}`,
          buildAdminPage(posts, { text: "Title and content are required.", ok: false }),
        ),
      );
    }

    const slug = generateSlug(title);
    const meta: PostMeta = {
      slug,
      title,
      author,
      excerpt: excerpt || body.replace(/\n/g, " ").slice(0, 180),
      date: new Date().toISOString(),
    };

    await savePost(meta, body);
    const posts = await listPostMetas();
    return html(
      buildAdminDocument(`Admin — ${SITE.name}`, buildAdminPage(posts, { text: "Post published.", ok: true })),
    );
  }

  if (action === "delete") {
    const slug = ((form.get("slug") as string) ?? "").trim();
    if (slug) await deletePost(slug);
    const posts = await listPostMetas();
    return html(
      buildAdminDocument(`Admin — ${SITE.name}`, buildAdminPage(posts, { text: "Post deleted.", ok: true })),
    );
  }

  const posts = await listPostMetas();
  return html(buildAdminDocument(`Admin — ${SITE.name}`, buildAdminPage(posts)));
};

// =============================================================================
// HTTP handler — routes every request to exactly one handler
// =============================================================================

const handleRequest = async (req: Request): Promise<Response> => {
  const { pathname } = new URL(req.url);
  const method = req.method;

  if (pathname === "/") {
    const posts = await listPostMetas(3);
    const content = [
      buildHero(),
      buildWelcome(),
      buildServiceTimes(),
      buildBeliefs(),
      buildRecentPosts(posts),
      buildVisitUs(),
    ].join("\n");
    return html(buildDocument(SITE.name, content));
  }

  if (pathname === "/blog" && method === "GET") {
    const posts = await listPostMetas();
    return html(buildDocument(`Blog — ${SITE.name}`, buildBlogListing(posts)));
  }

  if (pathname.startsWith("/blog/") && method === "GET") {
    const slug = pathname.slice("/blog/".length);
    const [meta, body] = await Promise.all([getPostMeta(slug), getPostBody(slug)]);
    if (!meta || body === null) {
      return html(buildDocument("Not Found", buildNotFound()), 404);
    }
    return html(
      buildDocument(`${meta.title} — ${SITE.name}`, buildPostView(meta, body), meta.excerpt),
    );
  }

  if (pathname === "/admin") {
    if (method === "POST") return handleAdminPost(req);
    const posts = await listPostMetas();
    return html(buildAdminDocument(`Admin — ${SITE.name}`, buildAdminPage(posts)));
  }

  return html(buildDocument("Page Not Found", buildNotFound()), 404);
};

// =============================================================================
// Server — entry point
// =============================================================================

Deno.serve(SERVER_CONFIG, handleRequest);
