/**
 * Two Witness Project — Web Services
 * Served at: web.twowitnessproject.org
 *
 * Scheme  : Neutral (#F8F1E9 bg · #3F2E1E text · #8D6F47 accent)
 * Stack   : Deno HTTP server · plain HTML/CSS · single-file SSR
 * Patterns: Section-builder composition, Single-responsibility handlers
 */

// =============================================================================
// Configuration
// =============================================================================

const SERVER_CONFIG = {
  port: 8000,
  hostname: "0.0.0.0",
} as const;

const SITE = {
  name: "Two Witness Project",
  tagline: "Web Services",
  description:
    "Professional web design and development for businesses that take their presence seriously.",
  url: "web.twowitnessproject.org",
  ministryUrl: "https://twowitnessproject.org",
  email: "web@twowitnessproject.org",
} as const;

// Neutral scheme — warm off-white, deep brown, earthy accent
const PALETTE = {
  bg: "#F8F1E9",
  text: "#3F2E1E",
  accent: "#8D6F47",
  accentDark: "#7A5F3A",
  placeholder: "#EDE0D4",
  white: "#FFFFFF",
  muted: "#7A6555",
  border: "#D4C4B4",
} as const;

// =============================================================================
// Styles — single source of truth for the Neutral scheme
// =============================================================================

const buildStyles = (): string => `
  /* ---- Reset ---- */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ---- Design tokens ---- */
  :root {
    --bg:           ${PALETTE.bg};
    --text:         ${PALETTE.text};
    --accent:       ${PALETTE.accent};
    --accent-dark:  ${PALETTE.accentDark};
    --placeholder:  ${PALETTE.placeholder};
    --white:        ${PALETTE.white};
    --muted:        ${PALETTE.muted};
    --border:       ${PALETTE.border};
    --font:         system-ui, -apple-system, Arial, sans-serif;
    --navbar-h:     80px;
    --max-w:        1200px;
    --radius:       6px;
    --section-pad:  88px;
  }

  /* ---- Base ---- */
  html { scroll-behavior: smooth; }
  body {
    font-family: var(--font);
    background: var(--bg);
    color: var(--text);
    line-height: 1.6;
  }

  /* ---- Layout ---- */
  .container {
    max-width: var(--max-w);
    margin: 0 auto;
    padding: 0 24px;
  }
  /* Navbar container must pass height down so navbar__inner can center with align-items */
  .navbar .container { height: 100%; }

  /* ---- Buttons ---- */
  .btn {
    display: inline-block;
    padding: 12px 26px;
    border-radius: var(--radius);
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    text-decoration: none;
    border: 2px solid transparent;
    line-height: 1;
  }
  .btn:hover {
    transform: scale(1.03);
    box-shadow: 0 6px 20px rgba(141, 111, 71, 0.28);
  }
  .btn--primary {
    background: var(--accent);
    color: var(--white);
    border-color: var(--accent);
  }
  .btn--outline {
    background: transparent;
    color: var(--accent);
    border-color: var(--accent);
  }
  .btn--outline:hover {
    background: var(--accent);
    color: var(--white);
  }

  /* ---- Navbar ---- */
  .navbar {
    height: var(--navbar-h);
    background: var(--bg);
    border-bottom: 1px solid var(--border);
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
    font-weight: 800;
    font-size: 1rem;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--text);
    text-decoration: none;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .navbar__logo span { color: var(--accent); }
  .navbar__nav {
    display: flex;
    gap: 32px;
    list-style: none;
  }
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
    transition: opacity 0.2s;
  }

  /* ---- Hero ---- */
  .hero { padding: 100px 0 80px; }
  .hero__inner {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 64px;
    align-items: center;
  }
  .hero__headline {
    font-size: clamp(2.8rem, 5vw, 3.75rem);
    font-weight: 800;
    line-height: 1.1;
    letter-spacing: -0.02em;
    margin-bottom: 20px;
  }
  .hero__subtext {
    font-size: 1.1rem;
    color: var(--muted);
    margin-bottom: 36px;
    max-width: 480px;
    line-height: 1.75;
  }
  .hero__actions { display: flex; gap: 14px; flex-wrap: wrap; }
  .hero__image {
    aspect-ratio: 4 / 5;
    background: var(--placeholder);
    border-radius: calc(var(--radius) * 1.5);
    border: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px 36px;
    text-align: center;
    gap: 0;
  }
  .hero__quote-mark {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 5rem;
    line-height: 0.8;
    color: var(--accent);
    opacity: 0.2;
    margin-bottom: 20px;
    user-select: none;
  }
  .hero__quote-text {
    font-size: 1rem;
    font-style: italic;
    line-height: 1.8;
    color: var(--text);
    margin-bottom: 24px;
  }
  .hero__quote-rule {
    width: 32px;
    height: 2px;
    background: var(--accent);
    opacity: 0.4;
    margin: 0 auto 16px;
  }
  .hero__quote-ref {
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--accent);
  }

  /* ---- Section base ---- */
  .section { padding: var(--section-pad) 0; }
  .section--alt { background: var(--placeholder); }
  .section__eyebrow {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 12px;
  }
  .section__title {
    font-size: clamp(1.8rem, 3vw, 2.25rem);
    font-weight: 800;
    letter-spacing: -0.01em;
    margin-bottom: 16px;
  }
  .section__body {
    font-size: 1.05rem;
    color: var(--muted);
    max-width: 640px;
    line-height: 1.75;
  }
  .section__body + .section__body { margin-top: 16px; }

  /* ---- Service cards ---- */
  .cards {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 32px;
    margin-top: 52px;
  }
  .card {
    background: var(--white);
    border-radius: calc(var(--radius) * 1.5);
    padding: 44px;
    border: 1px solid var(--border);
  }
  .card__eyebrow {
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 8px;
  }
  .card__title {
    font-size: 1.5rem;
    font-weight: 800;
    margin-bottom: 6px;
  }
  .card__subtitle {
    font-size: 0.9rem;
    color: var(--muted);
    margin-bottom: 28px;
    line-height: 1.6;
  }
  .card__table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  .card__table td {
    padding: 11px 0;
    border-bottom: 1px solid var(--placeholder);
    font-size: 0.9rem;
    vertical-align: top;
  }
  .card__table td:first-child { color: var(--muted); width: 44%; }
  .card__table tr:last-child td { border-bottom: none; }
  .card__note {
    font-size: 0.9rem;
    color: var(--muted);
    line-height: 1.7;
    border-top: 1px solid var(--placeholder);
    padding-top: 20px;
  }

  /* ---- Cancellation notice ---- */
  .cancellation {
    margin-top: 16px;
    padding: 16px 20px;
    background: var(--placeholder);
    border-radius: var(--radius);
    font-size: 0.88rem;
    color: var(--muted);
    line-height: 1.65;
  }
  .cancellation strong { color: var(--text); }

  /* ---- Process steps ---- */
  .steps {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 32px;
    margin-top: 52px;
  }
  .step__num {
    font-size: 2.5rem;
    font-weight: 800;
    color: var(--accent);
    opacity: 0.3;
    line-height: 1;
    margin-bottom: 14px;
  }
  .step__title { font-size: 1rem; font-weight: 700; margin-bottom: 8px; }
  .step__body { font-size: 0.9rem; color: var(--muted); line-height: 1.65; }

  /* ---- Pricing callout ---- */
  .pricing-callout {
    background: var(--white);
    border: 1px solid var(--border);
    border-radius: calc(var(--radius) * 1.5);
    padding: 48px;
    margin-top: 52px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 48px;
  }
  .pricing-callout__main { flex: 1; }
  .pricing-callout__headline {
    font-size: 2rem;
    font-weight: 800;
    margin: 8px 0 12px;
    letter-spacing: -0.01em;
  }
  .pricing-callout__note { font-size: 0.9rem; color: var(--muted); line-height: 1.7; }

  /* ---- Ownership table ---- */
  .ownership-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 52px;
    font-size: 0.95rem;
  }
  .ownership-table th,
  .ownership-table td {
    padding: 16px 24px;
    text-align: left;
    border-bottom: 1px solid var(--border);
  }
  .ownership-table th {
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--accent);
    background: var(--placeholder);
  }
  .ownership-table td:first-child { font-weight: 600; }
  .ownership-table tr:last-child td { border-bottom: none; }

  /* ---- Proactive offers ---- */
  .proactive-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 64px;
    align-items: start;
    margin-top: 52px;
  }
  .proactive-list { list-style: none; display: flex; flex-direction: column; gap: 16px; }
  .proactive-list li {
    display: flex;
    gap: 14px;
    font-size: 0.95rem;
    color: var(--muted);
    line-height: 1.65;
  }
  .proactive-list li::before {
    content: "→";
    color: var(--accent);
    font-weight: 700;
    flex-shrink: 0;
    margin-top: 2px;
  }

  /* ---- What We Ask ---- */
  .asks { display: flex; flex-direction: column; gap: 0; margin-top: 52px; }
  .ask {
    display: flex;
    gap: 24px;
    padding: 28px 0;
    border-bottom: 1px solid var(--border);
  }
  .ask:first-child { border-top: 1px solid var(--border); }
  .ask__icon {
    width: 40px;
    height: 40px;
    background: var(--placeholder);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.9rem;
    flex-shrink: 0;
    color: var(--accent);
    font-weight: 700;
  }
  .ask__title { font-weight: 700; margin-bottom: 4px; }
  .ask__body { font-size: 0.95rem; color: var(--muted); line-height: 1.65; }

  /* ---- Contact ---- */
  .contact-card {
    background: var(--white);
    border: 1px solid var(--border);
    border-radius: calc(var(--radius) * 1.5);
    padding: 72px 64px;
    text-align: center;
    max-width: 680px;
    margin: 0 auto;
  }
  .contact-card .section__eyebrow { display: block; }
  .contact-card__title {
    font-size: clamp(2rem, 4vw, 2.75rem);
    font-weight: 800;
    letter-spacing: -0.02em;
    margin-bottom: 16px;
  }
  .contact-card__body {
    font-size: 1.05rem;
    color: var(--muted);
    line-height: 1.75;
    margin-bottom: 40px;
    max-width: 480px;
    margin-left: auto;
    margin-right: auto;
  }
  .contact-card__email {
    display: inline-block;
    font-size: clamp(1.1rem, 2.5vw, 1.35rem);
    font-weight: 700;
    color: var(--accent);
    text-decoration: none;
    border-bottom: 2px solid var(--border);
    padding-bottom: 4px;
    transition: color 0.2s, border-color 0.2s;
  }
  .contact-card__email:hover {
    color: var(--accent-dark);
    border-color: var(--accent);
  }

  @media (max-width: 520px) {
    .contact-card { padding: 40px 24px; }
  }

  /* ---- Footer ---- */
  .footer {
    background: var(--text);
    color: var(--bg);
    padding: 56px 0;
  }
  .footer__inner {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 32px;
  }
  .footer__logo {
    font-weight: 800;
    font-size: 0.95rem;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    margin-bottom: 6px;
  }
  .footer__logo span { color: ${PALETTE.accentDark}; }
  .footer__tagline { font-size: 0.85rem; opacity: 0.5; }
  .footer__right { text-align: right; }
  .footer__links { display: flex; gap: 24px; justify-content: flex-end; margin-bottom: 10px; }
  .footer__links a {
    text-decoration: none;
    color: var(--bg);
    font-size: 0.85rem;
    opacity: 0.6;
    transition: opacity 0.2s;
  }
  .footer__links a:hover { opacity: 1; }
  .footer__copy { font-size: 0.78rem; opacity: 0.4; }

  /* ---- Responsive: tablet ---- */
  @media (max-width: 900px) {
    .steps { grid-template-columns: 1fr 1fr; }
    .proactive-grid { grid-template-columns: 1fr; gap: 32px; }
  }

  /* ---- Responsive: mobile ---- */
  @media (max-width: 768px) {
    :root { --section-pad: 60px; }

    /* Mobile nav drawer */
    .navbar__nav {
      display: none;
      position: absolute;
      top: var(--navbar-h);
      left: 0; right: 0;
      background: var(--bg);
      flex-direction: column;
      padding: 20px 24px;
      gap: 16px;
      border-bottom: 1px solid var(--border);
      box-shadow: 0 8px 24px rgba(63, 46, 30, 0.08);
    }
    .navbar__nav.is-open { display: flex; }
    .navbar__toggle { display: flex; }
    .navbar__cta { display: none; }

    .hero { padding: 64px 0 52px; }
    .hero__inner { grid-template-columns: 1fr; gap: 40px; }
    .hero__image { aspect-ratio: 4 / 3; order: -1; }

    .cards { grid-template-columns: 1fr; }
    .pricing-callout { flex-direction: column; gap: 28px; }

    .footer__inner { flex-direction: column; align-items: flex-start; gap: 28px; }
    .footer__right { text-align: left; }
    .footer__links { justify-content: flex-start; }
  }

  /* ---- Responsive: small mobile ---- */
  @media (max-width: 520px) {
    .steps { grid-template-columns: 1fr; }
    .ownership-table th,
    .ownership-table td { padding: 12px 14px; font-size: 0.88rem; }
    .card { padding: 28px; }
    .pricing-callout { padding: 32px; }
  }
`;

// =============================================================================
// Section builders — each function owns exactly one section of the page
// =============================================================================

const buildNavbar = (): string => `
  <nav class="navbar" role="navigation" aria-label="Main navigation">
    <div class="container">
      <div class="navbar__inner">

        <a href="#top" class="navbar__logo">
          Two Witness <span>Web</span>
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
          <li><a href="#top">Home</a></li>
          <li><a href="#services">Services</a></li>
          <li><a href="#pricing">Pricing</a></li>
          <li><a href="#guidelines">Guidelines</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>

        <a href="#contact" class="btn btn--primary navbar__cta">Get Started</a>

      </div>
    </div>
  </nav>
`;

const buildHero = (): string => `
  <section class="hero" id="top" aria-label="Introduction">
    <div class="container">
      <div class="hero__inner">

        <div class="hero__content">
          <h1 class="hero__headline">
            Websites built to<br>work for your business.
          </h1>
          <p class="hero__subtext">
            We design and develop professional websites for businesses that take
            their presence seriously — with fair pricing, full transparency, and
            work we stand behind completely.
          </p>
          <div class="hero__actions">
            <a href="#services" class="btn btn--primary">View Services</a>
            <a href="#guidelines" class="btn btn--outline">Our Guidelines</a>
          </div>
        </div>

        <div class="hero__image">
          <div class="hero__quote-mark" aria-hidden="true">&ldquo;</div>
          <p class="hero__quote-text">
            Whatever you do, do your work heartily,
            as for the Lord rather than for men.
          </p>
          <div class="hero__quote-rule" aria-hidden="true"></div>
          <p class="hero__quote-ref">Colossians 3:23</p>
        </div>

      </div>
    </div>
  </section>
`;

const buildCommitment = (): string => `
  <section class="section section--alt" id="commitment" aria-labelledby="commitment-title">
    <div class="container">
      <p class="section__eyebrow">Our Standard</p>
      <h2 class="section__title" id="commitment-title">One standard. Excellence.</h2>
      <p class="section__body">
        Every website we build is treated as if the client's business depends on it —
        because it does. We do not cut corners, we do not deliver work we are not proud of,
        and we do not move forward until we fully understand what you need.
      </p>
      <p class="section__body">
        Our pricing is not driven by profit margins. We charge what we need, and we are
        confident enough in our work to invite you to seek competing quotes from any local
        web agency. We will match them.
      </p>
    </div>
  </section>
`;

const buildServices = (): string => `
  <section class="section" id="services" aria-labelledby="services-title">
    <div class="container">
      <p class="section__eyebrow">Service Models</p>
      <h2 class="section__title" id="services-title">Two ways to work with us.</h2>
      <p class="section__body">
        Choose the model that fits your situation. Both begin with a clear scope,
        and both include our full attention and commitment.
      </p>

      <div class="cards">

        <div class="card">
          <p class="card__eyebrow">Model A</p>
          <h3 class="card__title">Subscription</h3>
          <p class="card__subtitle">
            Best for businesses that want a hands-off, fully managed web presence.
          </p>
          <table class="card__table" aria-label="Subscription model details">
            <tbody>
              <tr><td>Website build</td><td>Included at no additional cost</td></tr>
              <tr><td>Hosting</td><td>Provided and managed by us</td></tr>
              <tr><td>Maintenance</td><td>Included — any well-defined task</td></tr>
              <tr><td>Monthly fee</td><td>Covers hosting and all ongoing maintenance</td></tr>
            </tbody>
          </table>
          <p class="card__note">
            You describe the problem, we provide the solution. Whether it's updating content,
            fixing issues, adding a new page, or adjusting functionality — if the request is
            clearly defined, it is covered under your subscription.
          </p>
          <div class="cancellation">
            <strong>If you cancel:</strong> you receive all files immediately. Your site stays
            live for 30 days. Return within that window and service resumes without interruption.
          </div>
        </div>

        <div class="card">
          <p class="card__eyebrow">Model B</p>
          <h3 class="card__title">One-Time Delivery</h3>
          <p class="card__subtitle">
            Best for businesses that prefer to own and manage their hosting independently.
          </p>
          <table class="card__table" aria-label="One-time delivery model details">
            <tbody>
              <tr><td>Website build</td><td>Quoted per project</td></tr>
              <tr><td>Deployment setup</td><td>Included — we get your site live</td></tr>
              <tr><td>File delivery</td><td>All files delivered upon completion</td></tr>
              <tr><td>Maintenance</td><td>Not included — quoted separately</td></tr>
            </tbody>
          </table>
          <p class="card__note">
            We define the scope together before anything is built. Once complete and delivered,
            you own it entirely. Future updates, changes, or fixes are available on request
            and priced accordingly.
          </p>
        </div>

      </div>
    </div>
  </section>
`;

const buildProcess = (): string => `
  <section class="section section--alt" id="process" aria-labelledby="process-title">
    <div class="container">
      <p class="section__eyebrow">How We Work</p>
      <h2 class="section__title" id="process-title">Nothing gets built without a clear scope.</h2>
      <p class="section__body">
        Regardless of which model you choose, every project follows the same four-step process.
        Clarity upfront is what makes everything else work.
      </p>

      <div class="steps" role="list">

        <div class="step" role="listitem">
          <div class="step__num">01</div>
          <h3 class="step__title">We listen</h3>
          <p class="step__body">
            You describe your business, your goals, and what you need your website to do.
          </p>
        </div>

        <div class="step" role="listitem">
          <div class="step__num">02</div>
          <h3 class="step__title">We ask</h3>
          <p class="step__body">
            We ask questions until we fully understand the problem. No assumptions, no guesswork.
          </p>
        </div>

        <div class="step" role="listitem">
          <div class="step__num">03</div>
          <h3 class="step__title">We plan</h3>
          <p class="step__body">
            We present a clear, detailed plan of what will be built — with full transparency
            on scope, timeline, and cost.
          </p>
        </div>

        <div class="step" role="listitem">
          <div class="step__num">04</div>
          <h3 class="step__title">You approve</h3>
          <p class="step__body">
            Work begins only after you have reviewed and approved the plan. No surprises.
            Ever.
          </p>
        </div>

      </div>
    </div>
  </section>
`;

const buildPricing = (): string => `
  <section class="section" id="pricing" aria-labelledby="pricing-title">
    <div class="container">
      <p class="section__eyebrow">Pricing</p>
      <h2 class="section__title" id="pricing-title">Fair pricing. No markup. No hidden fees.</h2>
      <p class="section__body">
        We charge based on what the work requires — not on what we think we can get away with.
        All pricing is discussed and agreed upon before any work begins.
      </p>

      <div class="pricing-callout">
        <div class="pricing-callout__main">
          <p class="section__eyebrow">Price Match Guarantee</p>
          <p class="pricing-callout__headline">We will match any local quote.</p>
          <p class="pricing-callout__note">
            If you receive a quote from a local, for-profit web agency for comparable work
            of comparable quality, bring it to us and we will match it. We are confident
            enough in what we deliver to stand behind that promise.
          </p>
        </div>
        <a href="#contact" class="btn btn--primary">Get a Quote</a>
      </div>
    </div>
  </section>
`;

const buildOwnership = (): string => `
  <section class="section section--alt" id="guidelines" aria-labelledby="ownership-title">
    <div class="container">
      <p class="section__eyebrow">Ownership</p>
      <h2 class="section__title" id="ownership-title">Your files are always yours.</h2>
      <p class="section__body">
        Regardless of which model you choose, the work we build for you belongs to you.
        Here is exactly how ownership works under each model.
      </p>

      <table class="ownership-table" aria-label="Ownership comparison by service model">
        <thead>
          <tr>
            <th scope="col"></th>
            <th scope="col">Subscription (Model A)</th>
            <th scope="col">One-Time Delivery (Model B)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Website files</td>
            <td>Delivered upon cancellation</td>
            <td>Delivered upon completion</td>
          </tr>
          <tr>
            <td>Hosting</td>
            <td>Managed by us</td>
            <td>Your responsibility</td>
          </tr>
          <tr>
            <td>Ongoing maintenance</td>
            <td>Included</td>
            <td>Available at additional cost</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
`;

const buildProactiveOffers = (): string => `
  <section class="section" aria-labelledby="proactive-title">
    <div class="container">
      <div class="proactive-grid">

        <div>
          <p class="section__eyebrow">Proactive Offers</p>
          <h2 class="section__title" id="proactive-title">
            Sometimes we build first, then ask.
          </h2>
          <p class="section__body">
            Occasionally we build websites on our own initiative for businesses we believe
            could benefit from a better web presence. This is simply our way of showing
            you what is possible — with no strings attached.
          </p>
        </div>

        <ul class="proactive-list" aria-label="How proactive offers work">
          <li>The website was built by us, at our own expense and time</li>
          <li>You are under no obligation to accept</li>
          <li>If you accept, we proceed under whichever service model you choose</li>
          <li>
            If you decline, no exchange takes place — the site remains ours and will
            not be published on your behalf
          </li>
        </ul>

      </div>
    </div>
  </section>
`;

const buildWhatWeAsk = (): string => `
  <section class="section section--alt" id="working-together" aria-labelledby="ask-title">
    <div class="container">
      <p class="section__eyebrow">Working Together</p>
      <h2 class="section__title" id="ask-title">What we ask of you.</h2>
      <p class="section__body">
        A great website is built together. Here is what makes the process work on your end.
      </p>

      <div class="asks" role="list">

        <div class="ask" role="listitem">
          <div class="ask__icon" aria-hidden="true">01</div>
          <div>
            <p class="ask__title">Be clear.</p>
            <p class="ask__body">
              The better you describe your needs, the better we can serve you.
              Detail is never too much.
            </p>
          </div>
        </div>

        <div class="ask" role="listitem">
          <div class="ask__icon" aria-hidden="true">02</div>
          <div>
            <p class="ask__title">Be available.</p>
            <p class="ask__body">
              We will need your input, content, and feedback at key points in the process.
              Delays on your end become delays on ours.
            </p>
          </div>
        </div>

        <div class="ask" role="listitem">
          <div class="ask__icon" aria-hidden="true">03</div>
          <div>
            <p class="ask__title">Be honest.</p>
            <p class="ask__body">
              If something is not right, tell us. We would far rather fix it than
              leave you unsatisfied with the result.
            </p>
          </div>
        </div>

      </div>
    </div>
  </section>
`;

const buildContact = (): string => `
  <section class="section" id="contact" aria-labelledby="contact-title">
    <div class="container">
      <div class="contact-card">
        <p class="section__eyebrow">Get in Touch</p>
        <h2 class="contact-card__title" id="contact-title">
          Ready to get started?
        </h2>
        <p class="contact-card__body">
          Whether you have a project in mind, want a custom quote, or simply have
          questions — reach out. We read every message and respond personally.
        </p>
        <a href="mailto:${SITE.email}" class="contact-card__email">
          ${SITE.email}
        </a>
      </div>
    </div>
  </section>
`;

const buildFooter = (year: number): string => `
  <footer class="footer" role="contentinfo">
    <div class="container">
      <div class="footer__inner">

        <div>
          <p class="footer__logo">Two Witness <span>Web</span></p>
          <p class="footer__tagline">All profits go towards the Two Witness Project ministry.</p>
        </div>

        <div class="footer__right">
          <nav class="footer__links" aria-label="Footer navigation">
            <a href="#services">Services</a>
            <a href="#pricing">Pricing</a>
            <a href="#guidelines">Guidelines</a>
            <a href="#contact">Contact</a>
            <a href="${SITE.ministryUrl}" target="_blank" rel="noopener noreferrer">Ministry</a>
          </nav>
          <p class="footer__copy">© ${year} Two Witness Project. All rights reserved.</p>
        </div>

      </div>
    </div>
  </footer>
`;

// =============================================================================
// Page assembly — composes all sections into a complete HTML document
// =============================================================================

const buildPage = (): string => {
  const currentYear = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${SITE.name} — ${SITE.tagline}</title>
  <meta name="description" content="${SITE.description}" />
  <style>${buildStyles()}</style>
</head>
<body>

  ${buildNavbar()}

  <main>
    ${buildHero()}
    ${buildCommitment()}
    ${buildServices()}
    ${buildProcess()}
    ${buildPricing()}
    ${buildOwnership()}
    ${buildProactiveOffers()}
    ${buildWhatWeAsk()}
    ${buildContact()}
  </main>

  ${buildFooter(currentYear)}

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
