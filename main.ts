/**
 * Generic Plumbing Business Website — Single-file Deno SSR
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │  To deploy this site for a different business, update BUSINESS       │
 * │  below. That is the only section you need to change.                 │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * Scheme  : Professional Navy  (#0F172A · #1D4ED8 · #FFFFFF)
 * Stack   : Deno HTTP server · plain HTML/CSS · single-file SSR
 * Images  : Unsplash — hotlinking permitted, no local files needed
 * Patterns: Section-builder composition, single-responsibility handler
 */

// =============================================================================
// Business — update this to redeploy for any plumbing client
// =============================================================================

/** Change these values. No other edits are needed to rebrand the site. */
const BUSINESS = {
  name:        "Provo Plumbing Drain Services",
  phone:       "(801) 555-0100",
  phoneHref:   "tel:+18015550100",
  email:       "info@provoplumbing.com",
  area:        "Provo & Utah County",
  yearsActive: "15+",
  tagline:     "Fast. Reliable. Done Right.",
} as const;

// =============================================================================
// Images — hotlinked from Unsplash, no download or local storage required
// =============================================================================

const IMAGES = {
  // Landscape — used as full-bleed hero background
  hero: "https://images.unsplash.com/photo-1676210134188-4c05dd172f89?q=80&w=1548&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  // Portrait — used in the about/split section
  about: "https://images.unsplash.com/photo-1676210133055-eab6ef033ce3?q=80&w=882&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
} as const;

// =============================================================================
// Server & palette
// =============================================================================

const SERVER_CONFIG = { port: 8000, hostname: "0.0.0.0" } as const;

// Professional Navy palette
const PALETTE = {
  bg:          "#FFFFFF",
  bgAlt:       "#F1F5F9",
  text:        "#0F172A",
  accent:      "#1D4ED8",
  accentHover: "#1E40AF",
  muted:       "#475569",
  border:      "#CBD5E1",
  navy:        "#0F172A",
  navyDark:    "#020617",
  white:       "#FFFFFF",
  blue400:     "#60A5FA",
  gold:        "#F59E0B",
} as const;

// =============================================================================
// Styles
// =============================================================================

const buildStyles = (): string => `
  /* ---- Reset ---- */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ---- Tokens ---- */
  :root {
    --bg:           ${PALETTE.bg};
    --bg-alt:       ${PALETTE.bgAlt};
    --text:         ${PALETTE.text};
    --accent:       ${PALETTE.accent};
    --accent-hover: ${PALETTE.accentHover};
    --muted:        ${PALETTE.muted};
    --border:       ${PALETTE.border};
    --navy:         ${PALETTE.navy};
    --navy-dark:    ${PALETTE.navyDark};
    --white:        ${PALETTE.white};
    --blue-400:     ${PALETTE.blue400};
    --gold:         ${PALETTE.gold};
    --font:         system-ui, -apple-system, Arial, sans-serif;
    --navbar-h:     72px;
    --max-w:        1200px;
    --radius:       8px;
    --section-pad:  96px;
  }

  /* ---- Base ---- */
  html { scroll-behavior: smooth; }
  body { font-family: var(--font); background: var(--bg); color: var(--text); line-height: 1.6; }
  img { display: block; max-width: 100%; }

  /* ---- Layout ---- */
  .container { max-width: var(--max-w); margin: 0 auto; padding: 0 24px; }
  .navbar .container { height: 100%; }

  /* ---- Buttons ---- */
  .btn {
    display: inline-block;
    padding: 14px 30px;
    border-radius: var(--radius);
    font-weight: 700;
    font-size: 1rem;
    text-decoration: none;
    border: 2px solid transparent;
    cursor: pointer;
    transition: background 0.2s, color 0.2s, border-color 0.2s, transform 0.15s;
    line-height: 1;
  }
  .btn:hover { transform: translateY(-1px); }
  .btn--primary { background: var(--accent); color: var(--white); border-color: var(--accent); }
  .btn--primary:hover { background: var(--accent-hover); border-color: var(--accent-hover); }
  .btn--ghost { background: transparent; color: var(--white); border-color: rgba(255,255,255,0.5); }
  .btn--ghost:hover { background: rgba(255,255,255,0.12); border-color: var(--white); }
  .btn--outline { background: transparent; color: var(--accent); border-color: var(--accent); }
  .btn--outline:hover { background: var(--accent); color: var(--white); }

  /* ---- Navbar ---- */
  .navbar { height: var(--navbar-h); background: var(--navy); position: sticky; top: 0; z-index: 100; }
  .navbar__inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
    gap: 24px;
  }
  .navbar__logo {
    font-weight: 800;
    font-size: 0.95rem;
    letter-spacing: 0.02em;
    color: var(--white);
    text-decoration: none;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .navbar__logo span { color: var(--blue-400); }
  .navbar__nav { display: flex; gap: 28px; list-style: none; }
  .navbar__nav a {
    text-decoration: none;
    color: rgba(255,255,255,0.70);
    font-size: 0.9rem;
    font-weight: 500;
    transition: color 0.2s;
  }
  .navbar__nav a:hover { color: var(--white); }
  .navbar__phone {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: var(--white);
    font-weight: 700;
    font-size: 0.95rem;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .navbar__phone-icon {
    width: 32px;
    height: 32px;
    background: var(--accent);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    flex-shrink: 0;
  }
  .navbar__toggle {
    display: none;
    flex-direction: column;
    gap: 5px;
    cursor: pointer;
    background: none;
    border: none;
    padding: 4px;
  }
  .navbar__toggle span { display: block; width: 24px; height: 2px; background: var(--white); border-radius: 2px; }

  /* ---- Hero ---- */
  .hero {
    position: relative;
    min-height: 100vh;
    min-height: 100svh;
    display: flex;
    align-items: center;
    overflow: hidden;
  }
  .hero__bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    z-index: 0;
  }
  .hero__overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      108deg,
      rgba(15, 23, 42, 0.93) 0%,
      rgba(15, 23, 42, 0.72) 52%,
      rgba(15, 23, 42, 0.38) 100%
    );
    z-index: 1;
  }
  .hero__content {
    position: relative;
    z-index: 2;
    padding: 80px 0;
    max-width: 620px;
  }
  .hero__eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--blue-400);
    margin-bottom: 22px;
    background: rgba(96, 165, 250, 0.12);
    border: 1px solid rgba(96, 165, 250, 0.25);
    padding: 6px 14px;
    border-radius: 100px;
  }
  .hero__headline {
    font-size: clamp(2.4rem, 5vw, 4rem);
    font-weight: 800;
    line-height: 1.08;
    letter-spacing: -0.025em;
    color: var(--white);
    margin-bottom: 20px;
  }
  .hero__subtext {
    font-size: 1.15rem;
    color: rgba(255, 255, 255, 0.70);
    margin-bottom: 40px;
    max-width: 460px;
    line-height: 1.75;
  }
  .hero__actions { display: flex; gap: 16px; flex-wrap: wrap; }

  /* ---- Trust bar ---- */
  .trust-bar {
    background: var(--navy);
    padding: 44px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.07);
  }
  .trust-bar__grid { display: grid; grid-template-columns: repeat(4, 1fr); }
  .trust-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 0 24px;
    border-right: 1px solid rgba(255, 255, 255, 0.1);
  }
  .trust-item:last-child { border-right: none; }
  .trust-item__value {
    font-size: 2rem;
    font-weight: 800;
    color: var(--blue-400);
    line-height: 1;
    margin-bottom: 6px;
  }
  .trust-item__label { font-size: 0.83rem; color: rgba(255, 255, 255, 0.55); line-height: 1.4; }

  /* ---- Section base ---- */
  .section { padding: var(--section-pad) 0; }
  .section--alt { background: var(--bg-alt); }
  .section__eyebrow {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 12px;
  }
  .section__title {
    font-size: clamp(1.8rem, 3vw, 2.5rem);
    font-weight: 800;
    letter-spacing: -0.02em;
    margin-bottom: 16px;
    line-height: 1.15;
  }
  .section__body { font-size: 1.05rem; color: var(--muted); max-width: 560px; line-height: 1.75; }

  /* ---- Services grid ---- */
  .services-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-top: 52px;
  }
  .service-card {
    background: var(--white);
    border: 1px solid var(--border);
    border-top: 3px solid var(--accent);
    border-radius: var(--radius);
    padding: 36px 32px;
    transition: box-shadow 0.2s, transform 0.2s;
  }
  .service-card:hover { box-shadow: 0 8px 32px rgba(15, 23, 42, 0.10); transform: translateY(-2px); }
  .service-card__num {
    font-size: 0.7rem;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
    opacity: 0.45;
    margin-bottom: 16px;
  }
  .service-card__title { font-size: 1.1rem; font-weight: 700; margin-bottom: 10px; }
  .service-card__body { font-size: 0.9rem; color: var(--muted); line-height: 1.65; }

  /* ---- About split ---- */
  .about-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 72px;
    align-items: center;
  }
  .about-img-wrap {
    border-radius: calc(var(--radius) * 1.5);
    overflow: hidden;
    aspect-ratio: 4 / 5;
  }
  .about-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
  .about-list { list-style: none; display: flex; flex-direction: column; gap: 14px; margin-top: 28px; }
  .about-list li {
    display: flex;
    gap: 14px;
    align-items: flex-start;
    font-size: 0.95rem;
    line-height: 1.55;
    color: var(--muted);
  }
  .about-list__check {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    background: var(--accent);
    border-radius: 50%;
    color: var(--white);
    font-size: 0.65rem;
    font-weight: 800;
    margin-top: 1px;
  }

  /* ---- Testimonials ---- */
  .testimonials-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-top: 52px;
  }
  .testimonial {
    background: var(--white);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 32px;
  }
  .testimonial__stars { color: var(--gold); font-size: 1rem; letter-spacing: 3px; margin-bottom: 16px; }
  .testimonial__text {
    font-size: 0.95rem;
    line-height: 1.72;
    color: var(--muted);
    margin-bottom: 24px;
    font-style: italic;
  }
  .testimonial__author { font-weight: 700; font-size: 0.9rem; }
  .testimonial__location { font-size: 0.82rem; color: var(--muted); margin-top: 2px; }

  /* ---- Contact CTA ---- */
  .contact-cta { background: var(--navy); padding: var(--section-pad) 0; }
  .contact-cta__inner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 48px;
  }
  .contact-cta__eyebrow {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--blue-400);
    margin-bottom: 12px;
  }
  .contact-cta__title {
    font-size: clamp(1.8rem, 3vw, 2.75rem);
    font-weight: 800;
    color: var(--white);
    letter-spacing: -0.02em;
    line-height: 1.12;
    margin-bottom: 12px;
  }
  .contact-cta__sub { font-size: 1rem; color: rgba(255, 255, 255, 0.50); line-height: 1.7; max-width: 420px; }
  .contact-cta__right { flex-shrink: 0; text-align: right; }
  .contact-cta__phone {
    display: block;
    font-size: clamp(1.6rem, 3vw, 2.25rem);
    font-weight: 800;
    color: var(--blue-400);
    text-decoration: none;
    margin-bottom: 6px;
    transition: color 0.2s;
    white-space: nowrap;
    letter-spacing: -0.01em;
  }
  .contact-cta__phone:hover { color: var(--white); }
  .contact-cta__email {
    display: block;
    font-size: 0.88rem;
    color: rgba(255, 255, 255, 0.40);
    text-decoration: none;
    transition: color 0.2s;
    margin-bottom: 28px;
  }
  .contact-cta__email:hover { color: rgba(255, 255, 255, 0.80); }

  /* ---- Footer ---- */
  .footer { background: var(--navy-dark); color: rgba(255, 255, 255, 0.40); padding: 32px 0; }
  .footer__inner { display: flex; justify-content: space-between; align-items: center; gap: 24px; flex-wrap: wrap; }
  .footer__left { }
  .footer__name { font-weight: 700; color: rgba(255, 255, 255, 0.72); font-size: 0.88rem; margin-bottom: 2px; }
  .footer__copy { font-size: 0.78rem; }
  .footer__links { display: flex; gap: 20px; }
  .footer__links a {
    text-decoration: none;
    color: rgba(255, 255, 255, 0.38);
    font-size: 0.82rem;
    transition: color 0.2s;
  }
  .footer__links a:hover { color: rgba(255, 255, 255, 0.80); }

  /* ---- Responsive: tablet (900px) ---- */
  @media (max-width: 900px) {
    .trust-bar__grid { grid-template-columns: 1fr 1fr; row-gap: 28px; }
    .trust-item { border-right: none; padding: 0; }
    .services-grid { grid-template-columns: 1fr 1fr; }
    .about-grid { grid-template-columns: 1fr; gap: 40px; }
    .testimonials-grid { grid-template-columns: 1fr; max-width: 560px; }
    .contact-cta__inner { flex-direction: column; align-items: flex-start; gap: 36px; }
    .contact-cta__right { text-align: left; }
  }

  /* ---- Responsive: mobile (768px) ---- */
  @media (max-width: 768px) {
    :root { --section-pad: 64px; }
    .navbar__nav {
      display: none;
      position: absolute;
      top: var(--navbar-h);
      left: 0; right: 0;
      background: var(--navy);
      flex-direction: column;
      padding: 20px 24px;
      gap: 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.30);
    }
    .navbar__nav.is-open { display: flex; }
    .navbar__toggle { display: flex; }
    .navbar__phone-text { display: none; }
    .hero { min-height: 90vh; min-height: 90svh; }
    .hero__content { padding: 60px 0; }
    .services-grid { grid-template-columns: 1fr; }
  }

  /* ---- Responsive: small (480px) ---- */
  @media (max-width: 480px) {
    .hero__actions { flex-direction: column; }
    .trust-bar__grid { grid-template-columns: 1fr 1fr; gap: 20px; }
    .footer__inner { flex-direction: column; align-items: flex-start; gap: 12px; }
  }
`;

// =============================================================================
// Static content — services and testimonials defined as data, not markup
// =============================================================================

const SERVICES = [
  {
    title: "Drain Cleaning & Clearing",
    body: "Slow or completely blocked drains cleared fast — from kitchen and bathroom drains to main sewer lines. We use the right tool for every job.",
  },
  {
    title: "Pipe Repair & Replacement",
    body: "Cracked, corroded, or burst pipes repaired correctly the first time. We work with copper, PVC, PEX, and all other common materials.",
  },
  {
    title: "Water Heater Services",
    body: "Installation, repair, and replacement of traditional tank and tankless water heaters. Hot water, restored — usually the same day.",
  },
  {
    title: "Emergency Plumbing",
    body: "Plumbing emergencies do not wait for business hours. Neither do we. Available 24 hours a day, 7 days a week — including holidays.",
  },
  {
    title: "Bathroom & Kitchen Plumbing",
    body: "Faucet replacements, fixture installations, garbage disposals, and full remodel plumbing. Done cleanly, done right.",
  },
  {
    title: "Leak Detection & Repair",
    body: "Hidden leaks cause serious damage over time. We locate the source quickly — including behind walls — and fix it before it gets worse.",
  },
] as const;

const TESTIMONIALS = [
  {
    text: "Showed up within the hour and had our burst pipe fixed before the water damage could spread. Truly a lifesaver. I cannot recommend them enough.",
    author: "Sarah M.",
    location: "Provo, UT",
  },
  {
    text: "Honest pricing, clean work, and they did not leave a single mess behind. I have used a lot of plumbers over the years — these are the ones I am calling from now on.",
    author: "James T.",
    location: "Orem, UT",
  },
  {
    text: "Our main drain had been slow for months and another company could not find the problem. Fixed in under 30 minutes. They explained exactly what was wrong and why.",
    author: "Linda K.",
    location: "Springville, UT",
  },
] as const;

// =============================================================================
// Section builders — each function owns exactly one section of the page
// =============================================================================

const buildNavbar = (): string => `
  <nav class="navbar" role="navigation" aria-label="Main navigation">
    <div class="container">
      <div class="navbar__inner">

        <a href="#top" class="navbar__logo">${BUSINESS.name}</a>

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
          <li><a href="#top">Home</a></li>
          <li><a href="#services">Services</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>

        <a href="${BUSINESS.phoneHref}" class="navbar__phone" aria-label="Call us at ${BUSINESS.phone}">
          <span class="navbar__phone-icon" aria-hidden="true">☎</span>
          <span class="navbar__phone-text">${BUSINESS.phone}</span>
        </a>

      </div>
    </div>
  </nav>
`;

const buildHero = (): string => `
  <section class="hero" id="top" aria-label="Introduction">
    <img
      src="${IMAGES.hero}"
      alt="Professional plumber working on residential pipe installation"
      class="hero__bg"
      loading="eager"
      fetchpriority="high"
    />
    <div class="hero__overlay" aria-hidden="true"></div>
    <div class="container">
      <div class="hero__content">
        <span class="hero__eyebrow">Serving ${BUSINESS.area}</span>
        <h1 class="hero__headline">${BUSINESS.name}</h1>
        <p class="hero__subtext">
          ${BUSINESS.tagline} Professional plumbing and drain services
          you can count on — day or night, for every job big or small.
        </p>
        <div class="hero__actions">
          <a href="${BUSINESS.phoneHref}" class="btn btn--primary">
            Call ${BUSINESS.phone}
          </a>
          <a href="#contact" class="btn btn--ghost">Get a Free Quote</a>
        </div>
      </div>
    </div>
  </section>
`;

const buildTrustBar = (): string => `
  <div class="trust-bar" aria-label="Trust indicators">
    <div class="container">
      <div class="trust-bar__grid" role="list">

        <div class="trust-item" role="listitem">
          <span class="trust-item__value">${BUSINESS.yearsActive}</span>
          <span class="trust-item__label">Years of<br>Experience</span>
        </div>

        <div class="trust-item" role="listitem">
          <span class="trust-item__value">100%</span>
          <span class="trust-item__label">Satisfaction<br>Guaranteed</span>
        </div>

        <div class="trust-item" role="listitem">
          <span class="trust-item__value">24/7</span>
          <span class="trust-item__label">Emergency<br>Service</span>
        </div>

        <div class="trust-item" role="listitem">
          <span class="trust-item__value">★ 5</span>
          <span class="trust-item__label">Customer<br>Rated</span>
        </div>

      </div>
    </div>
  </div>
`;

const buildServices = (): string => `
  <section class="section" id="services" aria-labelledby="services-title">
    <div class="container">
      <p class="section__eyebrow">What We Do</p>
      <h2 class="section__title" id="services-title">
        Complete plumbing services<br>for home and business.
      </h2>
      <p class="section__body">
        From routine maintenance to emergency repairs, we handle every plumbing
        need with the same standard of care and professionalism.
      </p>

      <div class="services-grid" role="list">
        ${SERVICES.map((s, i) => `
        <div class="service-card" role="listitem">
          <p class="service-card__num">${String(i + 1).padStart(2, "0")}</p>
          <h3 class="service-card__title">${s.title}</h3>
          <p class="service-card__body">${s.body}</p>
        </div>`).join("")}
      </div>

    </div>
  </section>
`;

const buildAbout = (): string => `
  <section class="section section--alt" id="about" aria-labelledby="about-title">
    <div class="container">
      <div class="about-grid">

        <div class="about-img-wrap">
          <img
            src="${IMAGES.about}"
            alt="Experienced plumber inspecting a residential drainage system"
            loading="lazy"
          />
        </div>

        <div>
          <p class="section__eyebrow">Why Choose Us</p>
          <h2 class="section__title" id="about-title">
            Local experts you can actually trust.
          </h2>
          <p class="section__body">
            We are a locally owned plumbing company serving ${BUSINESS.area}.
            With ${BUSINESS.yearsActive} of hands-on experience, we have built
            our reputation the honest way — one satisfied customer at a time.
            We show up on time, explain what we find, and never leave a job
            half-done.
          </p>

          <ul class="about-list" aria-label="Our commitments">
            ${[
              "Fully licensed, bonded, and insured",
              "Upfront pricing — no surprise charges after the job",
              "Guaranteed workmanship on every repair",
              "Locally owned — not a franchise or call center",
              "Clean, professional, and respectful of your property",
            ].map(item => `
            <li>
              <span class="about-list__check" aria-hidden="true">✓</span>
              ${item}
            </li>`).join("")}
          </ul>
        </div>

      </div>
    </div>
  </section>
`;

const buildTestimonials = (): string => `
  <section class="section" aria-labelledby="testimonials-title">
    <div class="container">
      <p class="section__eyebrow">Customer Reviews</p>
      <h2 class="section__title" id="testimonials-title">What our customers say.</h2>

      <div class="testimonials-grid" role="list">
        ${TESTIMONIALS.map(t => `
        <div class="testimonial" role="listitem">
          <div class="testimonial__stars" aria-label="5 out of 5 stars">★★★★★</div>
          <p class="testimonial__text">"${t.text}"</p>
          <p class="testimonial__author">${t.author}</p>
          <p class="testimonial__location">${t.location}</p>
        </div>`).join("")}
      </div>

    </div>
  </section>
`;

const buildContact = (): string => `
  <section class="contact-cta" id="contact" aria-labelledby="contact-title">
    <div class="container">
      <div class="contact-cta__inner">

        <div>
          <p class="contact-cta__eyebrow">Ready to Get Started?</p>
          <h2 class="contact-cta__title" id="contact-title">
            Need a plumber<br>in ${BUSINESS.area}?
          </h2>
          <p class="contact-cta__sub">
            Available 24 hours a day, 7 days a week.<br>
            No hold music. No call centers. Just us.
          </p>
        </div>

        <div class="contact-cta__right">
          <a href="${BUSINESS.phoneHref}" class="contact-cta__phone">${BUSINESS.phone}</a>
          <a href="mailto:${BUSINESS.email}" class="contact-cta__email">${BUSINESS.email}</a>
          <a href="${BUSINESS.phoneHref}" class="btn btn--primary">Call Now — We Answer</a>
        </div>

      </div>
    </div>
  </section>
`;

const buildFooter = (year: number): string => `
  <footer class="footer" role="contentinfo">
    <div class="container">
      <div class="footer__inner">

        <div class="footer__left">
          <p class="footer__name">${BUSINESS.name}</p>
          <p class="footer__copy">© ${year} ${BUSINESS.name}. All rights reserved.</p>
        </div>

        <nav class="footer__links" aria-label="Footer navigation">
          <a href="#top">Home</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>

      </div>
    </div>
  </footer>
`;

// =============================================================================
// Page assembly — composes all sections into a complete HTML document
// =============================================================================

const buildPage = (): string => {
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${BUSINESS.name} — ${BUSINESS.area}</title>
  <meta name="description" content="Professional plumbing and drain services in ${BUSINESS.area}. ${BUSINESS.tagline} Available 24/7 for emergencies." />
  <style>${buildStyles()}</style>
</head>
<body>

  ${buildNavbar()}

  <main>
    ${buildHero()}
    ${buildTrustBar()}
    ${buildServices()}
    ${buildAbout()}
    ${buildTestimonials()}
    ${buildContact()}
  </main>

  ${buildFooter(year)}

</body>
</html>`;
};

// =============================================================================
// HTTP handler — single responsibility: serve the page on every request
// =============================================================================

const handleRequest = (_req: Request): Response =>
  new Response(buildPage(), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });

// =============================================================================
// Server — entry point
// =============================================================================

Deno.serve(SERVER_CONFIG, handleRequest);
