const BUSINESS = {
  name: "Hotel Norwood",
  tagline: "Where the mountains welcome you home.",
  phone: "(970) 327-0312",
  phoneHref: "tel:+19703270312",
  email: "manager@hotel-norwood.com",
  address: "1550 Grand Avenue",
  cityState: "Norwood, CO 81423",
  mapsUrl: "https://maps.google.com/maps?q=1550+Grand+Avenue+Norwood+CO+81423",
  region: "San Juan Mountains, Colorado",
  near: "35 miles from Telluride",
};

const ROOMS = [
  {
    name: "Standard Room",
    price: "$109",
    desc: "Comfortable mountain-view room with queen bed, private bath, and all the essentials for a restful night.",
    img: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
    features: ["Queen Bed", "Mountain View", "Private Bath", "Free WiFi"],
  },
  {
    name: "Deluxe King",
    price: "$139",
    desc: "Spacious room with a king bed, sitting area, and sweeping panoramic views of the San Juan Mountains.",
    img: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80",
    features: ["King Bed", "Panoramic View", "Sitting Area", "Smart TV"],
  },
  {
    name: "Two-Room Suite",
    price: "$189",
    desc: "Our finest accommodation — a full suite with a separate living room, perfect for families or extended stays.",
    img: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80",
    features: ["King Bed", "Living Room", "Mini Kitchen", "Premium Linens"],
  },
];

const GALLERY = [
  "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=900&q=80",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=900&q=80",
  "https://images.unsplash.com/photo-1418985991508-e47386d96a71?w=900&q=80",
  "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=80",
];

const NATURE = [
  "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&q=80",
  "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800&q=80",
  "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80",
];

const ATTRACTIONS = [
  {
    name: "Telluride Ski Resort",
    dist: "35 miles",
    desc: "World-class skiing and snowboarding in one of Colorado's most iconic mountain towns.",
    icon: "⛷",
  },
  {
    name: "Uncompahgre National Forest",
    dist: "2 miles",
    desc: "Millions of acres of wilderness with trails, fishing, and wildlife watching at your doorstep.",
    icon: "🌲",
  },
  {
    name: "Ridgway State Park",
    dist: "25 miles",
    desc: "Pristine reservoir surrounded by peaks — swimming, kayaking, and camping all season.",
    icon: "🏔",
  },
  {
    name: "San Juan Skyway",
    dist: "On route",
    desc: "Colorado's most stunning scenic byway loops through Norwood — a 236-mile mountain drive.",
    icon: "🛣",
  },
];

const AMENITIES = [
  { icon: "🏔", label: "Mountain Views" },
  { icon: "📶", label: "Free WiFi" },
  { icon: "🚗", label: "Free Parking" },
  { icon: "☕", label: "Continental Breakfast" },
  { icon: "🐾", label: "Pet Friendly" },
  { icon: "🧺", label: "Guest Laundry" },
  { icon: "🛏", label: "Daily Housekeeping" },
  { icon: "🔑", label: "24-Hour Front Desk" },
];

const buildPage = (): string => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>${BUSINESS.name} — ${BUSINESS.cityState}</title>
  <meta name="description" content="${BUSINESS.tagline} ${BUSINESS.name} is located at ${BUSINESS.address}, ${BUSINESS.cityState}. Call ${BUSINESS.phone}."/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Jost:wght@300;400;500&display=swap" rel="stylesheet"/>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --cream:      #FAF8F4;
      --dark:       #1C1F1A;
      --gold:       #9B7B2E;
      --gold-light: #C4A45A;
      --pine:       #3A5440;
      --stone:      #7A7060;
      --mist:       #EDE9E1;
      --font-display: 'Cormorant Garamond', Georgia, serif;
      --font-body:    'Jost', system-ui, sans-serif;
    }

    html { scroll-behavior: smooth; }

    body {
      background: var(--cream);
      color: var(--dark);
      font-family: var(--font-body);
      font-weight: 300;
      line-height: 1.7;
      overflow-x: hidden;
    }

    /* NAV */
    nav {
      position: fixed;
      top: 0; left: 0; right: 0;
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.5rem 3rem;
      transition: background 0.4s, padding 0.4s, box-shadow 0.4s;
    }
    nav.scrolled {
      background: rgba(28,31,26,0.97);
      padding: 1rem 3rem;
      box-shadow: 0 2px 20px rgba(0,0,0,0.25);
    }
    .nav-logo {
      font-family: var(--font-display);
      font-size: 1.5rem;
      font-weight: 400;
      color: #fff;
      letter-spacing: 0.06em;
      text-decoration: none;
      z-index: 101;
    }
    .nav-logo span { color: var(--gold-light); font-style: italic; }
    .nav-links {
      display: flex;
      gap: 2rem;
      list-style: none;
    }
    .nav-links a {
      color: rgba(255,255,255,0.82);
      text-decoration: none;
      font-size: 0.78rem;
      font-weight: 400;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      transition: color 0.2s;
    }
    .nav-links a:hover { color: var(--gold-light); }
    .nav-book {
      background: var(--gold);
      color: #fff !important;
      padding: 0.45rem 1.2rem;
      border-radius: 2px;
      transition: background 0.2s !important;
    }
    .nav-book:hover { background: var(--gold-light) !important; color: var(--dark) !important; }
    .nav-hamburger {
      display: none;
      flex-direction: column;
      gap: 5px;
      cursor: pointer;
      padding: 4px;
      z-index: 101;
    }
    .nav-hamburger span {
      display: block;
      width: 24px;
      height: 2px;
      background: #fff;
      transition: transform 0.3s, opacity 0.3s;
    }
    @media (max-width: 768px) {
      nav { padding: 1.2rem 1.5rem; }
      nav.scrolled { padding: 0.9rem 1.5rem; }
      .nav-hamburger { display: flex; }
      .nav-links {
        position: fixed;
        top: 0; left: 0; right: 0;
        background: rgba(28,31,26,0.98);
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2rem;
        height: 100vh;
        transform: translateY(-100%);
        transition: transform 0.35s ease;
      }
      .nav-links.open { transform: translateY(0); }
      .nav-links a { font-size: 1.1rem; }
    }

    /* HERO */
    .hero {
      height: 100vh;
      min-height: 600px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      overflow: hidden;
    }
    .hero-bg {
      position: absolute;
      inset: 0;
      background-image: url('https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1800&q=85');
      background-size: cover;
      background-position: center 40%;
      background-attachment: fixed;
      transform: scale(1.05);
      transition: transform 8s ease-out;
    }
    .hero-bg.loaded { transform: scale(1); }
    .hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        to bottom,
        rgba(20,23,18,0.45) 0%,
        rgba(20,23,18,0.3) 50%,
        rgba(20,23,18,0.72) 100%
      );
    }
    .hero-content {
      position: relative;
      z-index: 2;
      max-width: 780px;
      padding: 0 2rem;
    }
    .hero-eyebrow {
      color: var(--gold-light);
      font-size: 0.72rem;
      font-weight: 400;
      letter-spacing: 0.28em;
      text-transform: uppercase;
      margin-bottom: 1.2rem;
      opacity: 0;
      animation: fadeUp 0.9s 0.3s ease forwards;
    }
    .hero h1 {
      font-family: var(--font-display);
      font-size: clamp(3rem, 8vw, 6rem);
      font-weight: 300;
      color: #fff;
      line-height: 1.08;
      letter-spacing: 0.02em;
      margin-bottom: 1.4rem;
      opacity: 0;
      animation: fadeUp 0.9s 0.55s ease forwards;
    }
    .hero h1 em { font-style: italic; color: var(--gold-light); }
    .hero-tagline {
      color: rgba(255,255,255,0.78);
      font-size: 1.05rem;
      font-weight: 300;
      letter-spacing: 0.04em;
      margin-bottom: 2.8rem;
      opacity: 0;
      animation: fadeUp 0.9s 0.75s ease forwards;
    }
    .hero-ctas {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
      opacity: 0;
      animation: fadeUp 0.9s 0.95s ease forwards;
    }
    .btn-primary {
      background: var(--gold);
      color: #fff;
      padding: 0.85rem 2.2rem;
      text-decoration: none;
      font-size: 0.78rem;
      font-weight: 400;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      border-radius: 2px;
      transition: background 0.2s, transform 0.2s;
    }
    .btn-primary:hover { background: var(--gold-light); transform: translateY(-2px); }
    .btn-ghost {
      border: 1px solid rgba(255,255,255,0.55);
      color: rgba(255,255,255,0.9);
      padding: 0.85rem 2.2rem;
      text-decoration: none;
      font-size: 0.78rem;
      font-weight: 400;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      border-radius: 2px;
      transition: border-color 0.2s, color 0.2s, transform 0.2s;
    }
    .btn-ghost:hover { border-color: var(--gold-light); color: var(--gold-light); transform: translateY(-2px); }
    .hero-scroll {
      position: absolute;
      bottom: 2.5rem;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      color: rgba(255,255,255,0.55);
      font-size: 0.65rem;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      animation: pulse 2.5s infinite;
    }
    .hero-scroll-line {
      width: 1px;
      height: 40px;
      background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.5));
    }
    @media (max-width: 768px) {
      .hero-bg { background-attachment: scroll; }
    }

    /* INTRO STRIP */
    .intro-strip {
      background: var(--dark);
      color: rgba(255,255,255,0.75);
      text-align: center;
      padding: 3rem 2rem;
    }
    .intro-strip p {
      font-family: var(--font-display);
      font-size: clamp(1.1rem, 2.5vw, 1.45rem);
      font-weight: 300;
      font-style: italic;
      letter-spacing: 0.03em;
      max-width: 720px;
      margin: 0 auto;
      line-height: 1.55;
    }
    .intro-strip strong { color: var(--gold-light); font-weight: 400; font-style: normal; }

    /* ABOUT */
    .about {
      display: grid;
      grid-template-columns: 1fr 1fr;
      min-height: 560px;
    }
    .about-img {
      background-image: url('https://images.unsplash.com/photo-1586611292717-f828b167408c?w=900&q=80');
      background-size: cover;
      background-position: center;
    }
    .about-content {
      background: var(--pine);
      color: #fff;
      padding: 5rem 4rem;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .section-eyebrow {
      color: var(--gold-light);
      font-size: 0.68rem;
      font-weight: 400;
      letter-spacing: 0.28em;
      text-transform: uppercase;
      margin-bottom: 1rem;
    }
    .about-content h2 {
      font-family: var(--font-display);
      font-size: clamp(2rem, 4vw, 3rem);
      font-weight: 300;
      line-height: 1.15;
      margin-bottom: 1.5rem;
      letter-spacing: 0.01em;
    }
    .about-content p {
      color: rgba(255,255,255,0.78);
      font-size: 0.95rem;
      line-height: 1.8;
      margin-bottom: 1rem;
    }
    .about-stats {
      display: flex;
      gap: 2.5rem;
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 1px solid rgba(255,255,255,0.15);
    }
    .about-stat-num {
      font-family: var(--font-display);
      font-size: 2.2rem;
      font-weight: 300;
      color: var(--gold-light);
      line-height: 1;
    }
    .about-stat-label {
      font-size: 0.72rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(255,255,255,0.55);
      margin-top: 0.3rem;
    }
    @media (max-width: 900px) {
      .about { grid-template-columns: 1fr; }
      .about-img { height: 320px; }
      .about-content { padding: 3rem 2rem; }
    }

    /* ROOMS */
    .rooms {
      padding: 6rem 3rem;
      background: var(--cream);
    }
    .section-header {
      text-align: center;
      margin-bottom: 3.5rem;
    }
    .section-header h2 {
      font-family: var(--font-display);
      font-size: clamp(2rem, 4vw, 3.2rem);
      font-weight: 300;
      letter-spacing: 0.02em;
      margin-bottom: 0.8rem;
    }
    .section-header p {
      color: var(--stone);
      font-size: 0.95rem;
      max-width: 520px;
      margin: 0 auto;
    }
    .rooms-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .room-card {
      position: relative;
      overflow: hidden;
      background: var(--dark);
    }
    .room-card-img {
      width: 100%;
      height: 440px;
      object-fit: cover;
      display: block;
      transition: transform 0.6s ease, filter 0.6s ease;
      filter: brightness(0.72);
    }
    .room-card:hover .room-card-img {
      transform: scale(1.06);
      filter: brightness(0.55);
    }
    .room-card-info {
      position: absolute;
      bottom: 0; left: 0; right: 0;
      padding: 2rem 1.8rem;
      background: linear-gradient(to top, rgba(20,23,18,0.92) 0%, transparent 100%);
      color: #fff;
    }
    .room-card-name {
      font-family: var(--font-display);
      font-size: 1.55rem;
      font-weight: 300;
      margin-bottom: 0.2rem;
    }
    .room-card-price {
      color: var(--gold-light);
      font-size: 0.82rem;
      letter-spacing: 0.1em;
      margin-bottom: 0.8rem;
    }
    .room-card-features {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-bottom: 0.8rem;
      opacity: 0;
      transform: translateY(8px);
      transition: opacity 0.35s, transform 0.35s;
    }
    .room-card:hover .room-card-features { opacity: 1; transform: none; }
    .room-feature-tag {
      background: rgba(255,255,255,0.12);
      border: 1px solid rgba(255,255,255,0.2);
      color: rgba(255,255,255,0.85);
      padding: 0.2rem 0.7rem;
      font-size: 0.65rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      border-radius: 2px;
    }
    .room-card-desc {
      color: rgba(255,255,255,0.72);
      font-size: 0.85rem;
      line-height: 1.55;
      opacity: 0;
      transform: translateY(8px);
      transition: opacity 0.35s 0.05s, transform 0.35s 0.05s;
    }
    .room-card:hover .room-card-desc { opacity: 1; transform: none; }
    @media (max-width: 900px) {
      .rooms { padding: 4rem 1.5rem; }
      .rooms-grid { grid-template-columns: 1fr; }
      .room-card-img { height: 320px; }
      .room-card-features, .room-card-desc { opacity: 1; transform: none; }
    }

    /* PARALLAX DIVIDER */
    .parallax-divider {
      height: 420px;
      background-attachment: fixed;
      background-size: cover;
      background-position: center;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    .parallax-divider::before {
      content: '';
      position: absolute;
      inset: 0;
      background: rgba(20,23,18,0.5);
    }
    .parallax-quote {
      position: relative;
      z-index: 1;
      text-align: center;
      padding: 0 2rem;
    }
    .parallax-quote p {
      font-family: var(--font-display);
      font-size: clamp(1.5rem, 4vw, 2.8rem);
      font-weight: 300;
      font-style: italic;
      color: #fff;
      letter-spacing: 0.02em;
      line-height: 1.3;
      max-width: 700px;
    }
    .parallax-quote cite {
      display: block;
      color: var(--gold-light);
      font-size: 0.72rem;
      font-weight: 400;
      font-style: normal;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      margin-top: 1.2rem;
    }
    @media (max-width: 768px) {
      .parallax-divider { background-attachment: scroll; height: 300px; }
    }

    /* GALLERY */
    .gallery {
      padding: 6rem 0;
      background: var(--dark);
    }
    .gallery .section-header { padding: 0 2rem; margin-bottom: 2.5rem; }
    .gallery .section-header h2 { color: #fff; }
    .gallery .section-header p { color: rgba(255,255,255,0.5); }
    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      grid-template-rows: 280px 280px;
      gap: 3px;
    }
    .gallery-item {
      overflow: hidden;
      position: relative;
    }
    .gallery-item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.55s ease, filter 0.55s ease;
      filter: brightness(0.85) saturate(0.9);
    }
    .gallery-item:hover img { transform: scale(1.08); filter: brightness(1) saturate(1.05); }
    .gallery-item:nth-child(1) { grid-column: span 2; }
    .gallery-item:nth-child(4) { grid-column: span 2; }
    @media (max-width: 900px) {
      .gallery { padding: 4rem 0; }
      .gallery-grid {
        grid-template-columns: repeat(2, 1fr);
        grid-template-rows: repeat(3, 220px);
      }
      .gallery-item:nth-child(1), .gallery-item:nth-child(4) { grid-column: span 1; }
    }
    @media (max-width: 540px) {
      .gallery-grid { grid-template-columns: 1fr; grid-template-rows: auto; }
      .gallery-item { height: 220px; }
    }

    /* NATURE STRIP */
    .nature-strip {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
    }
    .nature-strip-item {
      height: 260px;
      overflow: hidden;
    }
    .nature-strip-item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.6s ease;
    }
    .nature-strip-item:hover img { transform: scale(1.1); }
    @media (max-width: 768px) {
      .nature-strip { grid-template-columns: repeat(2, 1fr); }
      .nature-strip-item { height: 180px; }
    }

    /* ATTRACTIONS */
    .attractions {
      padding: 6rem 3rem;
      background: var(--mist);
    }
    .attractions-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.5rem;
      max-width: 1100px;
      margin: 0 auto;
    }
    .attraction-card {
      background: var(--cream);
      padding: 2.2rem 1.8rem;
      border-radius: 2px;
      border-bottom: 3px solid transparent;
      transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
    }
    .attraction-card:hover {
      border-color: var(--gold);
      transform: translateY(-4px);
      box-shadow: 0 10px 30px rgba(0,0,0,0.08);
    }
    .attraction-icon { font-size: 2rem; margin-bottom: 1rem; }
    .attraction-name {
      font-family: var(--font-display);
      font-size: 1.25rem;
      font-weight: 400;
      margin-bottom: 0.2rem;
    }
    .attraction-dist {
      color: var(--gold);
      font-size: 0.72rem;
      font-weight: 400;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 0.8rem;
    }
    .attraction-desc { color: var(--stone); font-size: 0.88rem; line-height: 1.65; }
    @media (max-width: 900px) {
      .attractions { padding: 4rem 1.5rem; }
      .attractions-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 540px) {
      .attractions-grid { grid-template-columns: 1fr; }
    }

    /* AMENITIES */
    .amenities {
      padding: 6rem 3rem;
      background: var(--dark);
      color: #fff;
    }
    .amenities .section-header h2 { color: #fff; }
    .amenities .section-header p { color: rgba(255,255,255,0.5); }
    .amenities-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1px;
      max-width: 1000px;
      margin: 0 auto;
      border: 1px solid rgba(255,255,255,0.07);
    }
    .amenity-item {
      padding: 2.4rem 2rem;
      text-align: center;
      border: 1px solid rgba(255,255,255,0.07);
      transition: background 0.25s;
    }
    .amenity-item:hover { background: rgba(255,255,255,0.04); }
    .amenity-icon { font-size: 1.8rem; margin-bottom: 0.8rem; }
    .amenity-label {
      font-size: 0.78rem;
      font-weight: 400;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(255,255,255,0.72);
    }
    @media (max-width: 900px) {
      .amenities { padding: 4rem 1rem; }
      .amenities-grid { grid-template-columns: repeat(2, 1fr); }
      .amenity-item { padding: 1.8rem 1rem; }
    }

    /* CONTACT */
    .contact {
      display: grid;
      grid-template-columns: 1fr 1fr;
    }
    .contact-map {
      background-image: url('https://images.unsplash.com/photo-1582407947304-fd86f28f3131?w=900&q=80');
      background-size: cover;
      background-position: center;
      min-height: 500px;
      position: relative;
    }
    .contact-map::after {
      content: '';
      position: absolute;
      inset: 0;
      background: rgba(58,84,64,0.35);
    }
    .contact-map-btn {
      position: absolute;
      bottom: 2.5rem;
      left: 50%;
      transform: translateX(-50%);
      z-index: 1;
      background: var(--gold);
      color: #fff;
      padding: 0.75rem 2rem;
      text-decoration: none;
      font-size: 0.75rem;
      font-weight: 400;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      border-radius: 2px;
      white-space: nowrap;
      transition: background 0.2s;
    }
    .contact-map-btn:hover { background: var(--gold-light); }
    .contact-info {
      background: var(--pine);
      color: #fff;
      padding: 5rem 4rem;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .contact-info h2 {
      font-family: var(--font-display);
      font-size: clamp(2rem, 3vw, 2.8rem);
      font-weight: 300;
      margin-bottom: 2.5rem;
      letter-spacing: 0.01em;
    }
    .contact-detail { margin-bottom: 2rem; }
    .contact-detail-label {
      color: var(--gold-light);
      font-size: 0.65rem;
      font-weight: 400;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      margin-bottom: 0.35rem;
    }
    .contact-detail-value {
      font-size: 1rem;
      color: rgba(255,255,255,0.9);
      line-height: 1.5;
    }
    .contact-detail-value a {
      color: rgba(255,255,255,0.9);
      text-decoration: none;
      transition: color 0.2s;
    }
    .contact-detail-value a:hover { color: var(--gold-light); }
    @media (max-width: 900px) {
      .contact { grid-template-columns: 1fr; }
      .contact-map { min-height: 280px; }
      .contact-info { padding: 3rem 2rem; }
    }

    /* FOOTER */
    footer {
      background: var(--dark);
      color: rgba(255,255,255,0.4);
      text-align: center;
      padding: 2.5rem 2rem;
      font-size: 0.78rem;
      letter-spacing: 0.06em;
      border-top: 1px solid rgba(255,255,255,0.06);
    }
    footer a { color: var(--gold-light); text-decoration: none; transition: color 0.2s; }
    footer a:hover { color: #fff; }

    /* REVEAL ANIMATIONS */
    .reveal {
      opacity: 0;
      transform: translateY(32px);
      transition: opacity 0.75s ease, transform 0.75s ease;
    }
    .reveal.visible { opacity: 1; transform: none; }
    .reveal-left {
      opacity: 0;
      transform: translateX(-32px);
      transition: opacity 0.75s ease, transform 0.75s ease;
    }
    .reveal-left.visible { opacity: 1; transform: none; }
    .reveal-right {
      opacity: 0;
      transform: translateX(32px);
      transition: opacity 0.75s ease, transform 0.75s ease;
    }
    .reveal-right.visible { opacity: 1; transform: none; }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(22px); }
      to   { opacity: 1; transform: none; }
    }
    @keyframes pulse {
      0%, 100% { opacity: 0.55; }
      50%       { opacity: 1; }
    }
  </style>
</head>
<body>

<!-- NAVIGATION -->
<nav id="nav">
  <a href="#" class="nav-logo">Hotel <span>Norwood</span></a>
  <ul class="nav-links" id="navLinks">
    <li><a href="#rooms">Rooms</a></li>
    <li><a href="#gallery">Gallery</a></li>
    <li><a href="#explore">Explore</a></li>
    <li><a href="#amenities">Amenities</a></li>
    <li><a href="#contact" class="nav-book">Contact Us</a></li>
  </ul>
  <div class="nav-hamburger" id="hamburger" aria-label="Open menu" role="button" tabindex="0">
    <span></span><span></span><span></span>
  </div>
</nav>

<!-- HERO -->
<section class="hero" id="home">
  <div class="hero-bg" id="heroBg"></div>
  <div class="hero-overlay"></div>
  <div class="hero-content">
    <p class="hero-eyebrow">${BUSINESS.region}</p>
    <h1>Where the mountains<br/><em>welcome you home.</em></h1>
    <p class="hero-tagline">${BUSINESS.near} &nbsp;&middot;&nbsp; ${BUSINESS.cityState}</p>
    <div class="hero-ctas">
      <a href="#rooms" class="btn-primary">View Rooms</a>
      <a href="#contact" class="btn-ghost">Get in Touch</a>
    </div>
  </div>
  <div class="hero-scroll">
    <div class="hero-scroll-line"></div>
    Scroll
  </div>
</section>

<!-- INTRO STRIP -->
<div class="intro-strip">
  <p>
    Nestled in the heart of <strong>Norwood, Colorado</strong>, Hotel Norwood is your gateway
    to the San Juan Mountains &mdash; a place where high-altitude calm meets warm hospitality,
    and every sunrise is a reason to stay one more night.
  </p>
</div>

<!-- ABOUT -->
<section class="about" id="about">
  <div class="about-img reveal-left"></div>
  <div class="about-content reveal-right">
    <p class="section-eyebrow">Our Story</p>
    <h2>A retreat rooted<br/>in mountain tradition.</h2>
    <p>
      Hotel Norwood has long been the resting place for travelers making their way through
      the plateau country of Southwest Colorado. Whether you&rsquo;re chasing powder, following
      the San Juan Skyway, or simply escaping the city &mdash; you&rsquo;ve found the right place.
    </p>
    <p>
      We offer clean, comfortable rooms, genuine local hospitality, and a front-row seat
      to some of the most dramatic scenery in the American West.
    </p>
    <div class="about-stats">
      <div>
        <div class="about-stat-num">6,990<span style="font-size:1.1rem">ft</span></div>
        <div class="about-stat-label">Elevation</div>
      </div>
      <div>
        <div class="about-stat-num">35<span style="font-size:1.1rem">mi</span></div>
        <div class="about-stat-label">To Telluride</div>
      </div>
      <div>
        <div class="about-stat-num">4</div>
        <div class="about-stat-label">Seasons</div>
      </div>
    </div>
  </div>
</section>

<!-- ROOMS -->
<section class="rooms" id="rooms">
  <div class="section-header reveal">
    <p class="section-eyebrow">Accommodations</p>
    <h2>Rest well. Wake to mountains.</h2>
    <p>Three room types, each thoughtfully appointed with your comfort in mind.</p>
  </div>
  <div class="rooms-grid">
    ${ROOMS.map((r, i) => `
    <div class="room-card reveal" style="transition-delay:${i * 0.12}s">
      <img class="room-card-img" src="${r.img}" alt="${r.name}" loading="lazy"/>
      <div class="room-card-info">
        <div class="room-card-name">${r.name}</div>
        <div class="room-card-price">From ${r.price}&thinsp;/&thinsp;night</div>
        <div class="room-card-features">
          ${r.features.map(f => `<span class="room-feature-tag">${f}</span>`).join("")}
        </div>
        <div class="room-card-desc">${r.desc}</div>
      </div>
    </div>`).join("")}
  </div>
</section>

<!-- PARALLAX 1 -->
<div class="parallax-divider" style="background-image:url('https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=1600&q=80')">
  <div class="parallax-quote reveal">
    <p>&ldquo;Some places speak to you before you&rsquo;ve even arrived.&rdquo;</p>
    <cite>${BUSINESS.region}</cite>
  </div>
</div>

<!-- GALLERY -->
<section class="gallery" id="gallery">
  <div class="section-header reveal">
    <p class="section-eyebrow" style="color:rgba(255,255,255,0.45)">Photo Gallery</p>
    <h2>Life at elevation.</h2>
    <p>A visual story of the landscape, the light, and the moments in between.</p>
  </div>
  <div class="gallery-grid">
    ${GALLERY.map((src, i) => `
    <div class="gallery-item reveal" style="transition-delay:${(i % 4) * 0.08}s">
      <img src="${src}" alt="Gallery photo ${i + 1}" loading="lazy"/>
    </div>`).join("")}
  </div>
</section>

<!-- NATURE STRIP -->
<div class="nature-strip">
  ${NATURE.map((src, i) => `
  <div class="nature-strip-item">
    <img src="${src}" alt="Colorado landscape ${i + 1}" loading="lazy"/>
  </div>`).join("")}
</div>

<!-- ATTRACTIONS -->
<section class="attractions" id="explore">
  <div class="section-header reveal">
    <p class="section-eyebrow">Explore the Region</p>
    <h2>Adventure is right outside.</h2>
    <p>Norwood sits at the crossroads of some of Colorado&rsquo;s most celebrated destinations.</p>
  </div>
  <div class="attractions-grid">
    ${ATTRACTIONS.map((a, i) => `
    <div class="attraction-card reveal" style="transition-delay:${i * 0.1}s">
      <div class="attraction-icon">${a.icon}</div>
      <div class="attraction-name">${a.name}</div>
      <div class="attraction-dist">${a.dist}</div>
      <p class="attraction-desc">${a.desc}</p>
    </div>`).join("")}
  </div>
</section>

<!-- PARALLAX 2 -->
<div class="parallax-divider" style="background-image:url('https://images.unsplash.com/photo-1542202229-7d93c33f5d07?w=1600&q=80')">
  <div class="parallax-quote reveal">
    <p>&ldquo;The mountains are calling<br/>and I must go.&rdquo;</p>
    <cite>&mdash; John Muir</cite>
  </div>
</div>

<!-- AMENITIES -->
<section class="amenities" id="amenities">
  <div class="section-header reveal">
    <p class="section-eyebrow" style="color:rgba(255,255,255,0.45)">What&rsquo;s Included</p>
    <h2>Everything you need.<br/>Nothing you don&rsquo;t.</h2>
    <p>Thoughtful amenities to make your stay as comfortable as the view.</p>
  </div>
  <div class="amenities-grid">
    ${AMENITIES.map((a, i) => `
    <div class="amenity-item reveal" style="transition-delay:${(i % 4) * 0.08}s">
      <div class="amenity-icon">${a.icon}</div>
      <div class="amenity-label">${a.label}</div>
    </div>`).join("")}
  </div>
</section>

<!-- CONTACT -->
<section class="contact" id="contact">
  <div class="contact-map">
    <a href="${BUSINESS.mapsUrl}" target="_blank" rel="noopener" class="contact-map-btn">
      Open in Maps &nearr;
    </a>
  </div>
  <div class="contact-info reveal-right">
    <p class="section-eyebrow">Find Us</p>
    <h2>We&rsquo;d love to<br/>have you.</h2>
    <div class="contact-detail">
      <div class="contact-detail-label">Address</div>
      <div class="contact-detail-value">
        <a href="${BUSINESS.mapsUrl}" target="_blank" rel="noopener">
          ${BUSINESS.address}<br/>${BUSINESS.cityState}
        </a>
      </div>
    </div>
    <div class="contact-detail">
      <div class="contact-detail-label">Phone</div>
      <div class="contact-detail-value">
        <a href="${BUSINESS.phoneHref}">${BUSINESS.phone}</a>
      </div>
    </div>
    <div class="contact-detail">
      <div class="contact-detail-label">Email</div>
      <div class="contact-detail-value">
        <a href="mailto:${BUSINESS.email}">${BUSINESS.email}</a>
      </div>
    </div>
    <div class="contact-detail">
      <div class="contact-detail-label">Near</div>
      <div class="contact-detail-value">${BUSINESS.near}</div>
    </div>
  </div>
</section>

<!-- FOOTER -->
<footer>
  <p>&copy; ${new Date().getFullYear()} ${BUSINESS.name}
  &nbsp;&middot;&nbsp; ${BUSINESS.address}, ${BUSINESS.cityState}
  &nbsp;&middot;&nbsp; <a href="${BUSINESS.phoneHref}">${BUSINESS.phone}</a>
  &nbsp;&middot;&nbsp; <a href="mailto:${BUSINESS.email}">${BUSINESS.email}</a></p>
</footer>

<script>
  // Navbar scroll
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // Hero bg scale-in
  setTimeout(() => document.getElementById('heroBg').classList.add('loaded'), 80);

  // Mobile hamburger
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
  hamburger.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // Scroll-reveal
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => io.observe(el));
</script>
</body>
</html>`;

const handleRequest = (_req: Request): Response =>
  new Response(buildPage(), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });

Deno.serve({ port: 8000 }, handleRequest);
