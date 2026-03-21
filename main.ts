/**
 * Generic Food Truck Business Website — Single-file Deno SSR
 *
 * Update BUSINESS, TRUCKS, SCHEDULE, and MENU_ITEMS to rebrand.
 *
 * Scheme : Dark Ember  (#120D07 · #E8420A · #F5A523 · #FDFCFA)
 * Font   : Oswald (Google Fonts) + system-ui
 * Stack  : Deno · plain HTML/CSS · single-file SSR
 */

// =============================================================================
// Business — change this to rebrand
// =============================================================================

// Identity fields — change these to rebrand. Operational fields (phone, email,
// tagline, social handles) live in Deno KV and are editable from the dashboard.
const BUSINESS = {
  name:      "Three Fires Kitchen",
  area:      "Greater Metro Area",
  founded:   "2018",
  // Seed values — used only on first run to populate KV settings
  phone:     "(555) 340-0300",
  email:     "hello@threefireskitchen.com",
  tagline:   "Bold Flavors. Real Fire. Street Made.",
  instagram: "threefireskitchen",
  facebook:  "threefireskitchen",
} as const;

// =============================================================================
// Trucks
// =============================================================================

const DEFAULT_TRUCKS = [
  { name:"Fire One",   handle:"The Original", specialty:"Smash Burgers & Loaded Fries",   body:"Where it all started. Double smash patties, hand-cut fries, and the sauce that made us famous on the street." },
  { name:"Fire Two",   handle:"The Pit",      specialty:"Slow Smoked BBQ & Plates",        body:"Low and slow, every single day. Brisket, ribs, pulled pork — the kind of BBQ that takes patience and tastes like it." },
  { name:"Fire Three", handle:"The Garden",   specialty:"Fresh Bowls, Wraps & Greens",     body:"All the flavor, none of the bun. Built for people who want something bold, fresh, and made with real ingredients." },
];

// Auto-assigned badge palette so the schedule still looks colourful without
// requiring the user to pick hex codes in the form.
const BADGE_PALETTE = [
  { bg:"#FEE2E2", color:"#9A1515" },
  { bg:"#FEF3C7", color:"#92400E" },
  { bg:"#DCFCE7", color:"#15803D" },
  { bg:"#DBEAFE", color:"#1E40AF" },
] as const;

// =============================================================================
// Weekly schedule
// =============================================================================

const DEFAULT_SCHEDULE = [
  { day:"Monday",    truck:"Fire One",   location:"Downtown Plaza",    address:"101 Main St",        time:"11:00 AM – 3:00 PM"  },
  { day:"Tuesday",   truck:"Fire Two",   location:"Riverside Park",    address:"88 River Walk",      time:"11:30 AM – 4:00 PM"  },
  { day:"Wednesday", truck:"Fire Three", location:"Midtown Market",    address:"210 Market Ave",     time:"11:00 AM – 3:30 PM"  },
  { day:"Wednesday", truck:"Fire One",   location:"West End Commons",  address:"450 West End Blvd",  time:"5:00 PM – 9:00 PM"   },
  { day:"Thursday",  truck:"Fire Two",   location:"Tech Park",         address:"1 Innovation Dr",    time:"11:00 AM – 2:00 PM"  },
  { day:"Friday",    truck:"Fire One",   location:"Night Market",      address:"City Square Park",   time:"4:00 PM – 10:00 PM"  },
  { day:"Friday",    truck:"Fire Two",   location:"Night Market",      address:"City Square Park",   time:"4:00 PM – 10:00 PM"  },
  { day:"Friday",    truck:"Fire Three", location:"Night Market",      address:"City Square Park",   time:"4:00 PM – 10:00 PM"  },
  { day:"Saturday",  truck:"Fire One",   location:"Farmers Market",    address:"Park Street",        time:"8:00 AM – 2:00 PM"   },
  { day:"Saturday",  truck:"Fire Three", location:"Eastside Lot",      address:"700 East Ave",       time:"11:00 AM – 5:00 PM"  },
  { day:"Sunday",    truck:"Fire Two",   location:"Sunday Brunch Row", address:"Heritage Square",    time:"10:00 AM – 3:00 PM"  },
] as const;

// =============================================================================
// Menu highlights
// =============================================================================

const DEFAULT_MENU = [
  { truck:"Fire One",   name:"The OG Smash",     price:"$13", desc:"Double smash patty, American cheese, house pickles, special sauce."          },
  { truck:"Fire Two",   name:"Brisket Plate",    price:"$18", desc:"12-hour smoked brisket, two sides, pickled onion, Texas toast."              },
  { truck:"Fire Three", name:"Harvest Bowl",     price:"$14", desc:"Roasted grains, charred greens, tahini, crispy chickpea, hot honey."         },
  { truck:"Fire One",   name:"Fire Fries",       price:"$8",  desc:"Twice-cooked, fire-spiced, parmesan dusted. Served with comeback sauce."     },
  { truck:"Fire Two",   name:"Pulled Pork Wrap", price:"$15", desc:"Slow-pulled shoulder, house slaw, jalapeño aioli, toasted flour tortilla."   },
  { truck:"Fire Three", name:"Street Taco Trio", price:"$12", desc:"Three street tacos, choice of protein, fresh pico, crema, lime."            },
];

// =============================================================================
// Server & palette
// =============================================================================

const SERVER_CONFIG = { port: 8000, hostname: "0.0.0.0" } as const;

// =============================================================================
// Types
// =============================================================================

type ScheduleEntry = {
  id:       string;
  day:      string;
  truck:    string;
  location: string;
  address:  string;
  time:     string;
};

type TruckEntry = {
  id:        string;
  name:      string;
  handle:    string;
  specialty: string;
  body:      string;
};

type MenuItem = {
  id:    string;
  truck: string;
  name:  string;
  desc:  string;
  price: string;
};

type GalleryPhoto = { id: string };

type StorySettings = { videoUrl: string };

type SiteSettings = {
  phone:       string; // display format, e.g. "(555) 340-0300"
  email:       string;
  tagline:     string;
  instagram:   string; // handle without @, e.g. "threefireskitchen"
  facebook:    string; // page slug, e.g. "threefireskitchen"
  accentColor: string; // hex, e.g. "#E8420A"
  city:        string; // appended to Maps queries, e.g. "Austin, TX"
};

// =============================================================================
// Deno KV — schedule storage & session management
// Run with: deno run --allow-net --allow-env main.ts
// Set ADMIN_USER and ADMIN_PASS environment variables before starting
// =============================================================================

let _kv: Deno.Kv | null = null;
const getKv = async (): Promise<Deno.Kv> => { if (!_kv) _kv = await Deno.openKv(); return _kv; };

let _seeded = false;
const ensureSeeded = async (): Promise<void> => {
  if (_seeded) return;
  const kv = await getKv();
  const [existingSched, existingTrucks, existingMenu, existingSettings] = await Promise.all([
    kv.get<ScheduleEntry[]>(["schedule"]),
    kv.get<TruckEntry[]>(["trucks"]),
    kv.get<MenuItem[]>(["menu"]),
    kv.get<SiteSettings>(["settings"]),
  ]);
  if (existingSched.value === null) {
    await kv.set(["schedule"], DEFAULT_SCHEDULE.map(s => ({ ...s, id: crypto.randomUUID() })));
  }
  if (existingTrucks.value === null) {
    await kv.set(["trucks"], DEFAULT_TRUCKS.map(t => ({ ...t, id: crypto.randomUUID() })));
  }
  if (existingMenu.value === null) {
    await kv.set(["menu"], DEFAULT_MENU.map(m => ({ ...m, id: crypto.randomUUID() })));
  }
  if (existingSettings.value === null) {
    await kv.set(["settings"], {
      phone:       BUSINESS.phone,
      email:       BUSINESS.email,
      tagline:     BUSINESS.tagline,
      instagram:   BUSINESS.instagram,
      facebook:    BUSINESS.facebook,
      accentColor: PALETTE.accent,
      city:        "",
    } satisfies SiteSettings);
  }
  _seeded = true;
};

const getSchedule = async (): Promise<ScheduleEntry[]> => {
  const kv = await getKv();
  return (await kv.get<ScheduleEntry[]>(["schedule"])).value ?? [];
};
const saveSchedule = async (entries: ScheduleEntry[]): Promise<void> => {
  await (await getKv()).set(["schedule"], entries);
};

const getTrucks = async (): Promise<TruckEntry[]> => {
  const kv = await getKv();
  return (await kv.get<TruckEntry[]>(["trucks"])).value ?? [];
};
const saveTrucks = async (entries: TruckEntry[]): Promise<void> => {
  await (await getKv()).set(["trucks"], entries);
};

const getMenu = async (): Promise<MenuItem[]> => {
  const kv = await getKv();
  return (await kv.get<MenuItem[]>(["menu"])).value ?? [];
};
const getSettings = async (): Promise<SiteSettings> => {
  const r = await (await getKv()).get<SiteSettings>(["settings"]);
  return r.value ?? { phone:"", email:"", tagline:"", instagram:"", facebook:"" };
};
const saveSettings = async (s: SiteSettings): Promise<void> => {
  await (await getKv()).set(["settings"], s);
};

const saveMenu = async (entries: MenuItem[]): Promise<void> => {
  await (await getKv()).set(["menu"], entries);
};

// Images are stored in 60 KB chunks so each value stays under KV's 64 KB limit.
// A typical compressed food photo (600 px, JPEG 0.72) is 1–2 chunks.
const IMG_CHUNK = 60_000; // chars — safely under 64 KB with V8 serialization overhead

const getMenuImage = async (id: string): Promise<string> => {
  const kv = await getKv();
  const nr = await kv.get<number>(["menu_image", id, "n"]);
  if (!nr.value) return "";
  const chunks = await Promise.all(
    Array.from({ length: nr.value }, (_, i) =>
      kv.get<string>(["menu_image", id, i]).then(r => r.value ?? "")
    )
  );
  return chunks.join("");
};
const saveMenuImage = async (id: string, data: string): Promise<void> => {
  const kv = await getKv();
  const count = Math.ceil(data.length / IMG_CHUNK);
  await Promise.all([
    ...Array.from({ length: count }, (_, i) =>
      kv.set(["menu_image", id, i], data.slice(i * IMG_CHUNK, (i + 1) * IMG_CHUNK))
    ),
    kv.set(["menu_image", id, "n"], count),
  ]);
};
const deleteMenuImage = async (id: string): Promise<void> => {
  const kv = await getKv();
  const nr = await kv.get<number>(["menu_image", id, "n"]);
  if (!nr.value) return;
  const tx = kv.atomic();
  for (let i = 0; i < nr.value; i++) tx.delete(["menu_image", id, i]);
  tx.delete(["menu_image", id, "n"]);
  await tx.commit();
};

const getTruckImage = async (id: string): Promise<string> => {
  const kv = await getKv();
  const nr = await kv.get<number>(["truck_image", id, "n"]);
  if (!nr.value) return "";
  const chunks = await Promise.all(
    Array.from({ length: nr.value }, (_, i) =>
      kv.get<string>(["truck_image", id, i]).then(r => r.value ?? "")
    )
  );
  return chunks.join("");
};
const saveTruckImage = async (id: string, data: string): Promise<void> => {
  const kv = await getKv();
  const count = Math.ceil(data.length / IMG_CHUNK);
  await Promise.all([
    ...Array.from({ length: count }, (_, i) =>
      kv.set(["truck_image", id, i], data.slice(i * IMG_CHUNK, (i + 1) * IMG_CHUNK))
    ),
    kv.set(["truck_image", id, "n"], count),
  ]);
};
const getStory = async (): Promise<StorySettings> => {
  return (await (await getKv()).get<StorySettings>(["story"])).value ?? { videoUrl: "" };
};
const saveStory = async (s: StorySettings): Promise<void> => {
  await (await getKv()).set(["story"], s);
};
// Owner photo — single image, no ID dimension needed
const getOwnerImage = async (): Promise<string> => {
  const kv = await getKv();
  const nr = await kv.get<number>(["owner_image", "n"]);
  if (!nr.value) return "";
  const chunks = await Promise.all(
    Array.from({ length: nr.value }, (_, i) =>
      kv.get<string>(["owner_image", i]).then(r => r.value ?? "")
    )
  );
  return chunks.join("");
};
const saveOwnerImage = async (data: string): Promise<void> => {
  const kv = await getKv();
  const count = Math.ceil(data.length / IMG_CHUNK);
  await Promise.all([
    ...Array.from({ length: count }, (_, i) =>
      kv.set(["owner_image", i], data.slice(i * IMG_CHUNK, (i + 1) * IMG_CHUNK))
    ),
    kv.set(["owner_image", "n"], count),
  ]);
};

const getGallery = async (): Promise<GalleryPhoto[]> => {
  return (await (await getKv()).get<GalleryPhoto[]>(["gallery"])).value ?? [];
};
const saveGallery = async (photos: GalleryPhoto[]): Promise<void> => {
  await (await getKv()).set(["gallery"], photos);
};
const getGalleryImage = async (id: string): Promise<string> => {
  const kv = await getKv();
  const nr = await kv.get<number>(["gallery_image", id, "n"]);
  if (!nr.value) return "";
  const chunks = await Promise.all(
    Array.from({ length: nr.value }, (_, i) =>
      kv.get<string>(["gallery_image", id, i]).then(r => r.value ?? "")
    )
  );
  return chunks.join("");
};
const saveGalleryImage = async (id: string, data: string): Promise<void> => {
  const kv = await getKv();
  const count = Math.ceil(data.length / IMG_CHUNK);
  await Promise.all([
    ...Array.from({ length: count }, (_, i) =>
      kv.set(["gallery_image", id, i], data.slice(i * IMG_CHUNK, (i + 1) * IMG_CHUNK))
    ),
    kv.set(["gallery_image", id, "n"], count),
  ]);
};
const deleteGalleryImage = async (id: string): Promise<void> => {
  const kv = await getKv();
  const nr = await kv.get<number>(["gallery_image", id, "n"]);
  if (!nr.value) return;
  const tx = kv.atomic();
  for (let i = 0; i < nr.value; i++) tx.delete(["gallery_image", id, i]);
  tx.delete(["gallery_image", id, "n"]);
  await tx.commit();
};
const deleteTruckImage = async (id: string): Promise<void> => {
  const kv = await getKv();
  const nr = await kv.get<number>(["truck_image", id, "n"]);
  if (!nr.value) return;
  const tx = kv.atomic();
  for (let i = 0; i < nr.value; i++) tx.delete(["truck_image", id, i]);
  tx.delete(["truck_image", id, "n"]);
  await tx.commit();
};

// =============================================================================
// Auth — session tokens stored in KV, credentials from env vars
// =============================================================================

const SESSION_KEY = "twf_sess";

/** Timing-safe string comparison to prevent credential timing attacks */
const safeEq = (a: string, b: string): boolean => {
  const ae = new TextEncoder().encode(a);
  const be = new TextEncoder().encode(b);
  if (ae.length !== be.length) return false;
  let d = 0; for (let i = 0; i < ae.length; i++) d |= ae[i] ^ be[i];
  return d === 0;
};

const createSession = async (): Promise<string> => {
  const kv = await getKv();
  const token = crypto.randomUUID();
  await kv.set(["sessions", token], 1, { expireIn: 24 * 60 * 60 * 1000 });
  return token;
};

const getToken = (req: Request): string | null =>
  req.headers.get("cookie")?.match(new RegExp(`${SESSION_KEY}=([^;]+)`))?.[1] ?? null;

const isAuthed = async (req: Request): Promise<boolean> => {
  const token = getToken(req);
  if (!token) return false;
  const kv = await getKv();
  return (await kv.get(["sessions", token])).value !== null;
};

const clearSession = async (req: Request): Promise<void> => {
  const token = getToken(req);
  if (!token) return;
  const kv = await getKv();
  await kv.delete(["sessions", token]);
};

const redirect = (to: string, cookie?: string): Response => {
  const h = new Headers({ Location: to });
  if (cookie) h.set("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers: h });
};

const html = (body: string, status = 200): Response =>
  new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });

const PALETTE = {
  bg:      "#FDFCFA",
  bgAlt:   "#F5EFE8",
  dark:    "#120D07",
  accent:  "#E8420A",
  amber:   "#F5A523",
  muted:   "#7C6B5A",
  border:  "#E8DDD4",
  white:   "#FFFFFF",
  text:    "#1C1108",
} as const;

// Badge colour assigned by truck position so the schedule stays colourful
// without requiring manual hex input in the dashboard form.
const getTruckBadge = (name: string, trucks: TruckEntry[]): { bg: string; color: string } => {
  const i = trucks.findIndex(t => t.name === name);
  return BADGE_PALETTE[i >= 0 ? i % BADGE_PALETTE.length : 0];
};

// Gallery placeholder gradients
const GALLERY = [
  "linear-gradient(140deg,#7C2D12,#EA580C)",
  "linear-gradient(140deg,#78350F,#D97706)",
  "linear-gradient(140deg,#14532D,#65A30D)",
  "linear-gradient(140deg,#92400E,#FBBF24)",
  "linear-gradient(140deg,#881337,#E11D48)",
  "linear-gradient(140deg,#1C1917,#78716C)",
] as const;

// =============================================================================
// Styles
// =============================================================================

const buildStyles = (accentColor = PALETTE.accent): string => `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:       ${PALETTE.bg};
    --bg-alt:   ${PALETTE.bgAlt};
    --dark:     ${PALETTE.dark};
    --accent:   ${accentColor};
    --amber:    ${PALETTE.amber};
    --muted:    ${PALETTE.muted};
    --border:   ${PALETTE.border};
    --white:    ${PALETTE.white};
    --text:     ${PALETTE.text};
    --fd:       'Oswald', system-ui, Arial, sans-serif;
    --fb:       system-ui, -apple-system, Arial, sans-serif;
    --navbar-h: 70px;
    --max-w:    1200px;
    --r:        8px;
    --sp:       96px;
  }

  html { scroll-behavior: smooth; }
  body { font-family: var(--fb); background: var(--bg); color: var(--text); line-height: 1.6; }
  img  { display: block; max-width: 100%; }

  .container { max-width: var(--max-w); margin: 0 auto; padding: 0 24px; }
  .navbar .container, .hero .container { height: 100%; }

  /* Buttons */
  .btn {
    display: inline-block; padding: 13px 28px; border-radius: var(--r);
    font-family: var(--fd); font-weight: 600; font-size: 1rem;
    text-transform: uppercase; letter-spacing: 0.06em;
    text-decoration: none; border: 2px solid transparent;
    cursor: pointer; transition: all 0.2s; line-height: 1;
  }
  .btn:hover { transform: translateY(-2px); }
  .btn--fire  { background: var(--accent); color: var(--white); border-color: var(--accent); }
  .btn--fire:hover { background: #C93508; border-color: #C93508; }
  .btn--ghost { background: transparent; color: var(--white); border-color: rgba(255,255,255,0.5); }
  .btn--ghost:hover { background: rgba(255,255,255,0.1); border-color: var(--white); }
  .btn--outline { background: transparent; color: var(--accent); border-color: var(--accent); }
  .btn--outline:hover { background: var(--accent); color: var(--white); }

  /* Navbar */
  .navbar { height: var(--navbar-h); background: var(--dark); position: sticky; top: 0; z-index: 100; }
  .navbar__inner {
    display: flex; align-items: center; justify-content: space-between; height: 100%; gap: 24px;
  }
  .navbar__logo {
    font-family: var(--fd); font-weight: 700; font-size: 1.2rem;
    text-transform: uppercase; letter-spacing: 0.06em;
    color: var(--white); text-decoration: none; white-space: nowrap; flex-shrink: 0;
  }
  .navbar__logo span { color: var(--accent); }
  .navbar__nav { display: flex; gap: 28px; list-style: none; }
  .navbar__nav a {
    font-family: var(--fd); font-weight: 500; font-size: 0.9rem;
    text-transform: uppercase; letter-spacing: 0.08em;
    text-decoration: none; color: rgba(255,255,255,0.65); transition: color 0.2s;
  }
  .navbar__nav a:hover { color: var(--white); }
  .navbar__toggle {
    display: none; flex-direction: column; gap: 5px;
    cursor: pointer; background: none; border: none; padding: 4px;
  }
  .navbar__toggle span { display: block; width: 24px; height: 2px; background: var(--white); border-radius: 2px; }

  /* Hero — diagonal split */
  .hero { display: grid; grid-template-columns: 58% 42%; min-height: 100vh; min-height: 100svh; }
  .hero__left {
    background: var(--dark); display: flex; align-items: center;
    position: relative; z-index: 2;
    clip-path: polygon(0 0, 94% 0, 100% 100%, 0 100%);
    padding: 80px 0;
  }
  .hero__left-content { max-width: 520px; padding-right: 60px; }
  .hero__eyebrow {
    display: inline-block; font-family: var(--fd); font-size: 0.78rem;
    font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase;
    color: var(--amber); margin-bottom: 20px;
    border-left: 3px solid var(--accent); padding-left: 12px;
  }
  .hero__headline {
    font-family: var(--fd); font-size: clamp(3rem, 6vw, 5.5rem);
    font-weight: 700; line-height: 1.0; text-transform: uppercase;
    letter-spacing: 0.02em; color: var(--white); margin-bottom: 20px;
  }
  .hero__headline em { color: var(--accent); font-style: normal; }
  .hero__sub {
    font-size: 1.05rem; color: rgba(255,255,255,0.60);
    margin-bottom: 36px; max-width: 400px; line-height: 1.72;
  }
  .hero__actions { display: flex; gap: 14px; flex-wrap: wrap; }
  .hero__right { position: relative; overflow: hidden; }
  .hero__img-ph {
    width: 100%; height: 100%;
    background: linear-gradient(140deg,#E8420A 0%,#F5A523 55%,#78350F 100%);
    display: flex; align-items: flex-end; padding: 32px;
  }
  .hero__img-ph-label {
    font-family: var(--fd); font-size: 0.75rem; font-weight: 500;
    letter-spacing: 0.12em; text-transform: uppercase;
    color: rgba(255,255,255,0.40);
  }

  /* Marquee ticker */
  .marquee { background: var(--accent); padding: 14px 0; overflow: hidden; }
  .marquee__track {
    display: inline-flex; white-space: nowrap;
    animation: marquee 30s linear infinite;
  }
  .marquee__track:hover { animation-play-state: paused; }
  .marquee__item {
    font-family: var(--fd); font-size: 0.9rem; font-weight: 600;
    letter-spacing: 0.12em; text-transform: uppercase;
    color: var(--white); padding: 0 28px;
  }
  .marquee__sep { color: rgba(255,255,255,0.40); }
  @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }

  /* Section base */
  .section { padding: var(--sp) 0; }
  .section--alt { background: var(--bg-alt); }
  .section--dark { background: var(--dark); }
  .eyebrow {
    font-family: var(--fd); font-size: 0.75rem; font-weight: 500;
    letter-spacing: 0.16em; text-transform: uppercase;
    color: var(--accent); margin-bottom: 12px;
    display: flex; align-items: center; gap: 10px;
  }
  .eyebrow::before { content: ""; display: block; width: 24px; height: 2px; background: var(--accent); flex-shrink: 0; }
  .eyebrow--light { color: var(--amber); }
  .eyebrow--light::before { background: var(--amber); }
  .section-title {
    font-family: var(--fd); font-size: clamp(2rem, 4vw, 3rem);
    font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em;
    line-height: 1.1; margin-bottom: 16px;
  }
  .section-title--light { color: var(--white); }
  .section-body { font-size: 1.05rem; color: var(--muted); max-width: 560px; line-height: 1.75; }
  .section-body--light { color: rgba(255,255,255,0.55); }

  /* Trucks */
  .trucks-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 28px; margin-top: 52px; }
  .truck-card { background: var(--white); border: 1px solid var(--border); border-radius: calc(var(--r)*1.5); overflow: hidden; transition: transform 0.25s, box-shadow 0.25s; }
  .truck-card:hover { transform: translateY(-4px); box-shadow: 0 16px 48px rgba(18,13,7,0.14); }
  .truck-card__img { aspect-ratio: 4/3; overflow: hidden; background: #1C1108; display: flex; align-items: center; justify-content: center; }
  .truck-card__img img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .truck-card__img-label {
    font-family: var(--fd); font-size: 0.7rem; letter-spacing: 0.12em;
    text-transform: uppercase; color: rgba(255,255,255,0.40);
  }
  .truck-card__body { padding: 28px 28px 32px; }
  .truck-card__id {
    font-family: var(--fd); font-size: 0.7rem; font-weight: 600;
    letter-spacing: 0.14em; text-transform: uppercase;
    color: var(--accent); opacity: 0.6; margin-bottom: 6px;
  }
  .truck-card__name {
    font-family: var(--fd); font-size: 1.5rem; font-weight: 700;
    text-transform: uppercase; letter-spacing: 0.03em; line-height: 1.1; margin-bottom: 4px;
  }
  .truck-card__specialty { font-size: 0.85rem; color: var(--accent); font-weight: 600; margin-bottom: 14px; }
  .truck-card__desc { font-size: 0.9rem; color: var(--muted); line-height: 1.65; }

  /* Schedule */
  .schedule-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 20px; margin-top: 52px; }
  .schedule-day { background: var(--white); border: 1px solid var(--border); border-radius: var(--r); overflow: hidden; }
  .schedule-day__header {
    background: var(--dark); padding: 16px 20px;
    font-family: var(--fd); font-size: 1.1rem; font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.08em; color: var(--white);
  }
  .schedule-day__entries { padding: 16px 20px; display: flex; flex-direction: column; gap: 16px; }
  .schedule-entry { border-bottom: 1px solid var(--border); padding-bottom: 16px; }
  .schedule-entry:last-child { border-bottom: none; padding-bottom: 0; }
  .schedule-badge {
    display: inline-block; font-size: 0.72rem; font-weight: 700;
    padding: 3px 10px; border-radius: 100px; margin-bottom: 8px;
  }
  .schedule-entry__location { font-weight: 700; font-size: 0.95rem; margin-bottom: 2px; }
  .schedule-entry__address { font-size: 0.82rem; color: var(--muted); margin-bottom: 4px; text-decoration: none; }
  .schedule-entry__address:hover { color: var(--accent); text-decoration: underline; }
  .schedule-entry__time { font-size: 0.82rem; color: var(--accent); font-weight: 600; }

  /* Menu */
  .menu-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 24px; margin-top: 52px; }
  .menu-item { background: var(--white); border: 1px solid var(--border); border-radius: var(--r); overflow: hidden; }
  .menu-item__img { aspect-ratio: 16/9; overflow: hidden; background: #1C1108; display: flex; align-items: center; justify-content: center; }
  .menu-item__img img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .menu-item__img-label {
    font-family: var(--fd); font-size: 0.68rem; letter-spacing: 0.1em;
    text-transform: uppercase; color: rgba(255,255,255,0.40);
  }
  .menu-item__body { padding: 20px; }
  .menu-item__truck { font-size: 0.75rem; font-weight: 700; color: var(--accent); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 6px; }
  .menu-item__name { font-family: var(--fd); font-size: 1.2rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; margin-bottom: 6px; }
  .menu-item__desc { font-size: 0.88rem; color: var(--muted); line-height: 1.6; margin-bottom: 12px; }
  .menu-item__price { font-family: var(--fd); font-size: 1.1rem; font-weight: 700; color: var(--text); }

  /* Story / video */
  .story-grid { display: grid; grid-template-columns: 1fr 1.2fr; gap: 72px; align-items: center; }
  .story-quote {
    font-family: var(--fd); font-size: clamp(1.4rem, 2.5vw, 2rem);
    font-weight: 600; text-transform: uppercase; letter-spacing: 0.03em;
    color: var(--white); line-height: 1.25; margin-bottom: 20px;
    border-left: 4px solid var(--accent); padding-left: 20px;
  }
  .video-wrap { position: relative; aspect-ratio: 16/9; border-radius: var(--r); overflow: hidden; cursor: pointer; background: #0A0605; }
  .video-wrap__overlay {
    position: absolute; inset: 0;
    background: linear-gradient(140deg, rgba(232,66,10,0.35) 0%, rgba(10,6,5,0.75) 100%);
  }
  .video-wrap__play {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 2;
  }
  .video-play-btn {
    width: 80px; height: 80px; background: var(--accent); border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 1.6rem; color: var(--white); padding-left: 6px;
    transition: transform 0.2s, background 0.2s; box-shadow: 0 0 0 16px rgba(232,66,10,0.18);
  }
  .video-wrap:hover .video-play-btn { transform: scale(1.1); background: #C93508; }
  .video-wrap__meta {
    position: absolute; bottom: 20px; left: 24px; right: 24px; z-index: 2;
  }
  .video-wrap__title {
    font-family: var(--fd); font-size: 1.1rem; font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.05em; color: var(--white);
  }
  .video-wrap__sub { font-size: 0.82rem; color: rgba(255,255,255,0.50); margin-top: 4px; }

  /* Gallery */
  .gallery-grid {
    display: grid;
    grid-template-columns: repeat(4,1fr);
    grid-template-rows: repeat(2,280px);
    gap: 12px; margin-top: 52px;
  }
  .gallery-item { border-radius: var(--r); overflow: hidden; }
  .gallery-item:nth-child(1) { grid-column: span 2; }
  .gallery-item:nth-child(6) { grid-column: span 2; }
  .gallery-ph { width: 100%; height: 100%; transition: transform 0.45s ease; object-fit: cover; display: block; }
  .gallery-item:hover .gallery-ph { transform: scale(1.06); }
  .gallery-dash-grid { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 4px; }
  .gallery-dash-item { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .gallery-dash-thumb { width: 130px; height: 98px; object-fit: cover; border-radius: 6px; background: rgba(255,255,255,.06); display: block; }

  /* Contact / follow */
  .contact-inner {
    display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: center;
  }
  .contact-email {
    font-family: var(--fd); font-size: clamp(1.1rem,2vw,1.4rem); font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.04em;
    color: var(--amber); text-decoration: none; display: block; margin-bottom: 8px;
    transition: color 0.2s;
  }
  .contact-email:hover { color: var(--white); }
  .contact-phone {
    font-size: 0.9rem; color: rgba(255,255,255,0.45); text-decoration: none;
    display: block; margin-bottom: 32px; transition: color 0.2s;
  }
  .contact-phone:hover { color: rgba(255,255,255,0.8); }
  .social-links { display: flex; gap: 16px; flex-wrap: wrap; }
  .social-link {
    display: inline-flex; align-items: center; gap: 8px;
    font-family: var(--fd); font-size: 0.82rem; font-weight: 600;
    letter-spacing: 0.1em; text-transform: uppercase;
    text-decoration: none; color: rgba(255,255,255,0.55);
    border: 1px solid rgba(255,255,255,0.15); border-radius: var(--r);
    padding: 10px 16px; transition: all 0.2s;
  }
  .social-link:hover { color: var(--white); border-color: var(--accent); background: rgba(232,66,10,0.1); }
  /* Footer */
  .footer { background: #0A0705; padding: 36px 0; }
  .footer__inner { display: flex; justify-content: space-between; align-items: center; gap: 24px; flex-wrap: wrap; }
  .footer__logo {
    font-family: var(--fd); font-weight: 700; font-size: 1rem;
    text-transform: uppercase; letter-spacing: 0.06em; color: rgba(255,255,255,0.70);
  }
  .footer__logo span { color: var(--accent); }
  .footer__copy { font-size: 0.78rem; color: rgba(255,255,255,0.30); margin-top: 4px; }
  .footer__links { display: flex; gap: 20px; }
  .footer__links a {
    font-family: var(--fd); font-size: 0.78rem; letter-spacing: 0.08em; text-transform: uppercase;
    text-decoration: none; color: rgba(255,255,255,0.35); transition: color 0.2s;
  }
  .footer__links a:hover { color: rgba(255,255,255,0.8); }

  /* Responsive */
  @media (max-width: 1024px) {
    .trucks-grid { grid-template-columns: 1fr 1fr; }
    .story-grid  { grid-template-columns: 1fr; gap: 40px; }
    .contact-inner { grid-template-columns: 1fr; gap: 40px; }
  }
  @media (max-width: 900px) {
    .hero { grid-template-columns: 1fr; }
    .hero__left { clip-path: none; padding: 80px 0 60px; }
    .hero__left-content { max-width: 100%; padding-right: 0; }
    .hero__right { display: none; }
    .schedule-grid { grid-template-columns: 1fr 1fr; }
    .menu-grid { grid-template-columns: 1fr 1fr; }
    .gallery-grid { grid-template-columns: repeat(2,1fr); grid-template-rows: repeat(3,220px); }
    .gallery-item:nth-child(1) { grid-column: span 1; }
    .gallery-item:nth-child(6) { grid-column: span 1; }
  }
  @media (max-width: 768px) {
    :root { --sp: 64px; }
    .navbar__nav { display: none; position: absolute; top: var(--navbar-h); left: 0; right: 0; background: var(--dark); flex-direction: column; padding: 20px 24px; gap: 16px; border-top: 1px solid rgba(255,255,255,0.08); }
    .navbar__nav.is-open { display: flex; }
    .navbar__toggle { display: flex; }
    .schedule-grid { grid-template-columns: 1fr; }
    .menu-grid { grid-template-columns: 1fr; }
    .trucks-grid { grid-template-columns: 1fr; }
    .footer__inner { flex-direction: column; align-items: flex-start; }
  }
  @media (max-width: 480px) {
    .hero__actions { flex-direction: column; }
    .gallery-grid { grid-template-columns: 1fr; grid-template-rows: auto; }
    .gallery-item { aspect-ratio: 4/3; }
    .gallery-item:nth-child(n) { grid-column: span 1; }
  }

  /* ---- Admin: shared base ---- */
  .adm { min-height: 100vh; background: #120D07; color: #F5EFE8; font-family: system-ui, Arial, sans-serif; }
  .adm a { color: inherit; }

  /* Login */
  .lgn-wrap { min-height: 100vh; background: #120D07; display: flex; align-items: center; justify-content: center; padding: 24px; }
  .lgn-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.10); border-radius: 12px; padding: 48px 40px; width: 100%; max-width: 400px; }
  .lgn-logo { font-family: var(--fd); font-weight: 700; font-size: 1rem; text-transform: uppercase; letter-spacing: .07em; color: rgba(255,255,255,.5); margin-bottom: 24px; display: block; }
  .lgn-logo span { color: var(--accent); }
  .lgn-title { font-family: var(--fd); font-size: 1.8rem; font-weight: 700; text-transform: uppercase; color: var(--white); margin-bottom: 6px; }
  .lgn-sub { font-size: .88rem; color: rgba(255,255,255,.4); margin-bottom: 32px; }
  .lgn-err { background: rgba(239,68,68,.12); border: 1px solid rgba(239,68,68,.3); color: #FCA5A5; border-radius: 6px; padding: 10px 14px; font-size: .88rem; margin-bottom: 20px; }
  .lgn-form { display: flex; flex-direction: column; gap: 16px; }

  /* Dashboard shell */
  .db-header { background: #0A0705; border-bottom: 1px solid rgba(255,255,255,.08); padding: 0 32px; height: 60px; display: flex; align-items: center; gap: 16px; position: sticky; top: 0; z-index: 50; }
  .db-header__logo { font-family: var(--fd); font-weight: 700; font-size: .95rem; text-transform: uppercase; letter-spacing: .06em; color: var(--white); text-decoration: none; white-space: nowrap; }
  .db-header__logo span { color: var(--accent); }
  .db-tab-nav { display: flex; gap: 4px; }
  .db-tab { font-family: var(--fd); font-size: .78rem; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; padding: 6px 14px; border-radius: 6px; text-decoration: none; color: rgba(255,255,255,.45); transition: all .15s; }
  .db-tab:hover { color: rgba(255,255,255,.75); background: rgba(255,255,255,.06); }
  .db-tab--active { color: var(--amber); background: rgba(245,165,35,.1); }
  .db-main { max-width: 1100px; margin: 0 auto; padding: 40px 24px; display: flex; flex-direction: column; gap: 32px; }
  .db-card { background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.08); border-radius: 10px; padding: 32px; }
  .db-card__title { font-family: var(--fd); font-size: 1.1rem; font-weight: 600; text-transform: uppercase; letter-spacing: .07em; color: var(--amber); margin-bottom: 24px; }
  .db-flash { padding: 12px 16px; border-radius: 6px; font-size: .88rem; margin-bottom: 0; }
  .db-flash--ok { background: rgba(34,197,94,.12); border: 1px solid rgba(34,197,94,.3); color: #86EFAC; }
  .db-flash--del { background: rgba(239,68,68,.12); border: 1px solid rgba(239,68,68,.3); color: #FCA5A5; }

  /* Admin form fields */
  .fld { display: flex; flex-direction: column; gap: 6px; }
  .fld label { font-size: .72rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: rgba(255,255,255,.45); }
  .fld input, .fld select {
    background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.12);
    border-radius: 6px; padding: 10px 14px; color: #F5EFE8; font-size: .9rem;
    outline: none; transition: border-color .2s; width: 100%;
  }
  .fld input:focus, .fld select:focus { border-color: var(--accent); }
  .fld select option { background: #1C1108; }
  .db-form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; align-items: end; }

  /* Admin buttons */
  .abtn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 20px; border-radius: 6px; font-weight: 600; font-size: .88rem; cursor: pointer; border: 2px solid transparent; transition: all .2s; text-decoration: none; font-family: inherit; }
  .abtn--fire { background: var(--accent); color: var(--white); border-color: var(--accent); }
  .abtn--fire:hover { background: #C93508; }
  .abtn--ghost { background: transparent; color: rgba(255,255,255,.6); border-color: rgba(255,255,255,.2); }
  .abtn--ghost:hover { color: var(--white); border-color: rgba(255,255,255,.5); }
  .abtn--amber { background: transparent; color: var(--amber); border-color: var(--amber); padding: 6px 12px; font-size: .78rem; }
  .abtn--amber:hover { background: var(--amber); color: #120D07; }
  .abtn--danger { background: transparent; color: #EF4444; border-color: #EF4444; padding: 6px 12px; font-size: .78rem; }
  .abtn--danger:hover { background: #EF4444; color: var(--white); }

  /* Admin table */
  .db-table { width: 100%; border-collapse: collapse; font-size: .9rem; }
  .db-table th { font-size: .7rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: rgba(255,255,255,.4); padding: 10px 14px; text-align: left; border-bottom: 1px solid rgba(255,255,255,.08); white-space: nowrap; }
  .db-table td { padding: 13px 14px; border-bottom: 1px solid rgba(255,255,255,.05); vertical-align: middle; }
  .db-table tr:last-child td { border-bottom: none; }
  .db-table tr:hover td { background: rgba(255,255,255,.02); }
  .db-tbl-actions { display: flex; gap: 8px; }
  .db-badge { display: inline-block; font-size: .72rem; font-weight: 700; padding: 3px 10px; border-radius: 100px; white-space: nowrap; }
  .menu-thumb { width: 48px; height: 36px; object-fit: cover; border-radius: 4px; background: rgba(255,255,255,.06); display: block; flex-shrink: 0; }
  .menu-thumb--missing { opacity: 0; }
  .img-preview { margin-top: 8px; max-width: 160px; max-height: 100px; border-radius: 6px; display: none; }
  .img-preview--visible { display: block; }
  input[type="file"] { background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.12); border-radius: 6px;
    padding: 8px 10px; color: rgba(255,255,255,.7); font-size: .85rem; width: 100%; cursor: pointer; }
  input[type="file"]::file-selector-button { background: var(--accent); color: #fff; border: none; border-radius: 4px;
    padding: 4px 10px; font-size: .78rem; font-weight: 700; cursor: pointer; margin-right: 10px; }
  @media (max-width: 640px) {
    .db-header { height: auto; min-height: 56px; padding: 10px 16px; flex-wrap: wrap; gap: 8px; }
    .db-tab-nav { order: 3; width: 100%; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; flex-shrink: 0; }
    .db-tab-nav::-webkit-scrollbar { display: none; }
    .db-main { padding: 20px 16px; }
  }
`;

// =============================================================================
// Helpers
// =============================================================================

const groupByDay = (entries: ScheduleEntry[]) => {
  const order = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  return order
    .map(day => ({ day, entries: entries.filter(s => s.day === day) }))
    .filter(d => d.entries.length > 0);
};

const marqueeItems = [
  "Smash Burgers","BBQ Plates","Fresh Bowls","Find Us Today",
  "Open Daily","Three Trucks","Street Made","Real Fire","Bold Flavors",
];

// =============================================================================
// Section builders
// =============================================================================

const buildNavbar = (): string => `
<nav class="navbar" role="navigation" aria-label="Main navigation">
  <div class="container">
    <div class="navbar__inner">
      <a href="#top" class="navbar__logo">Three Fires <span>Kitchen</span></a>
      <button class="navbar__toggle" aria-label="Toggle navigation" aria-expanded="false"
        onclick="const n=document.querySelector('.navbar__nav');const o=n.classList.toggle('is-open');this.setAttribute('aria-expanded',o)">
        <span></span><span></span><span></span>
      </button>
      <ul class="navbar__nav" role="list">
        <li><a href="#trucks">The Trucks</a></li>
        <li><a href="#schedule">Find Us</a></li>
        <li><a href="#menu">Menu</a></li>
        <li><a href="#story">Our Story</a></li>
        <li><a href="#gallery">Gallery</a></li>
      </ul>
      <a href="#schedule" class="btn btn--fire">Find Us Today</a>
    </div>
  </div>
</nav>`;

const buildHero = (): string => `
<section class="hero" id="top" aria-label="Hero">
  <div class="hero__left">
    <div class="container">
      <div class="hero__left-content">
        <p class="hero__eyebrow">Serving ${BUSINESS.area} Since ${BUSINESS.founded}</p>
        <h1 class="hero__headline">
          More Than<br>Food —<br><em>It's a Vibe.</em>
        </h1>
        <p class="hero__sub">
          Find our trucks. Feel the flavor. Three kitchens on wheels,
          one obsession: food that stops you in your tracks.
        </p>
        <div class="hero__actions">
          <a href="#schedule" class="btn btn--fire">Find Us Today</a>
          <a href="#story" class="btn btn--ghost">Watch Our Story</a>
        </div>
      </div>
    </div>
  </div>
  <div class="hero__right" aria-hidden="true">
    <div class="hero__img-ph">
      <span class="hero__img-ph-label">[ Hero Photography ]</span>
    </div>
  </div>
</section>`;

const buildMarquee = (): string => {
  const items = [...marqueeItems, ...marqueeItems]
    .map(t => `<span class="marquee__item">${t} <span class="marquee__sep">·</span></span>`)
    .join("");
  return `<div class="marquee" aria-hidden="true"><div class="marquee__track">${items}</div></div>`;
};

// Converts any YouTube or Vimeo watch URL to a safe embed URL.
// Returns the input unchanged if it is already an embed URL or unrecognised.
const toEmbedUrl = (raw: string): string => {
  const yt = raw.match(/(?:youtube\.com\/(?:watch\?.*v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`;
  const vm = raw.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return raw; // direct video URL or already an embed URL
};

const buildAbout = (): string => `
<section class="section" id="about" aria-labelledby="about-title">
  <div class="container">
    <div class="story-grid">
      <div>
        <p class="eyebrow">Our Story</p>
        <h2 class="section-title" id="about-title">
          One truck.<br>One dream.<br>Three fires.
        </h2>
        <p class="section-body" style="margin-bottom:16px">
          It started with a beat-up trailer, a handful of recipes passed down
          through the family, and an unshakeable belief that the best food
          in any city shouldn't be hidden behind a reservation.
        </p>
        <p class="section-body" style="margin-bottom:32px">
          Today we run three trucks across ${BUSINESS.area}, each with its own
          personality and menu — but all sharing the same fire. Literally.
        </p>
        <a href="#story" class="btn btn--outline">Watch Our Story</a>
      </div>
      <div style="border-radius:calc(var(--r)*1.5);overflow:hidden;aspect-ratio:4/5;background:linear-gradient(140deg,#2C1A0A 0%,#7C2D12 55%,#EA580C 100%);display:flex;align-items:center;justify-content:center;">
        <img src="/owner-image" alt="Owner" style="width:100%;height:100%;object-fit:cover;display:block"
          onerror="this.style.display='none';this.nextElementSibling.style.display='block'"/>
        <span style="display:none;font-family:var(--fd);font-size:0.7rem;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.35)">[ Owner / Truck Photography ]</span>
      </div>
    </div>
  </div>
</section>`;

const buildStory = (videoUrl: string): string => {
  const embedUrl = videoUrl ? toEmbedUrl(videoUrl) : "";
  const videoSlot = embedUrl
    ? `<div class="video-wrap" role="region" aria-label="Story video">
        <iframe src="${embedUrl}" frameborder="0"
          allow="autoplay; fullscreen; picture-in-picture" allowfullscreen
          style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>
      </div>`
    : `<div class="video-wrap" role="region" aria-label="Story video placeholder">
        <div class="video-wrap__overlay"></div>
        <div class="video-wrap__play">
          <div class="video-play-btn" aria-hidden="true">&#9654;</div>
        </div>
        <div class="video-wrap__meta">
          <p class="video-wrap__title">Our Story — The Full Film</p>
          <p class="video-wrap__sub">[ Video placeholder — add a YouTube or Vimeo URL in the dashboard ]</p>
        </div>
      </div>`;
  return `
<section class="section section--dark" id="story" aria-labelledby="story-title">
  <div class="container">
    <p class="eyebrow eyebrow--light">The Story</p>
    <h2 class="section-title section-title--light" id="story-title" style="margin-bottom:48px">
      Hear it from the source.
    </h2>
    <div class="story-grid">
      <div>
        <blockquote class="story-quote">
          "This started with one truck and a dream — and an absolutely
          insane amount of faith that people would show up."
        </blockquote>
        <p class="section-body section-body--light" style="margin-bottom:28px">
          Watch the full story — how a family recipe turned into three trucks,
          a loyal following, and a mission to bring real, bold food to the streets
          of ${BUSINESS.area}.
        </p>
        <p class="section-body section-body--light" style="opacity:.6;font-size:.9rem">
          — ${BUSINESS.name} founder
        </p>
      </div>
      ${videoSlot}
    </div>
  </div>
</section>`;
};

const buildTrucks = (trucks: TruckEntry[]): string => `
<section class="section section--alt" id="trucks" aria-labelledby="trucks-title">
  <div class="container">
    <p class="eyebrow">The Fleet</p>
    <h2 class="section-title" id="trucks-title">Three trucks. One obsession.</h2>
    <div class="trucks-grid" role="list">
      ${trucks.map((t, i) => `
      <div class="truck-card" role="listitem">
        <div class="truck-card__img">
          <img src="/truck-image/${t.id}" alt="${t.name}"
            onerror="this.style.display='none';this.nextElementSibling.style.display='block'"/>
          <span class="truck-card__img-label" style="display:none">[ Photo coming soon ]</span>
        </div>
        <div class="truck-card__body">
          <p class="truck-card__id">${String(i + 1).padStart(2,"0")} / ${t.handle}</p>
          <h3 class="truck-card__name">${t.name}</h3>
          <p class="truck-card__specialty">${t.specialty}</p>
          <p class="truck-card__desc">${t.body}</p>
        </div>
      </div>`).join("")}
    </div>
  </div>
</section>`;

const buildSchedule = (entries: ScheduleEntry[], trucks: TruckEntry[], city = ""): string => {
  const days = groupByDay(entries);
  return `
<section class="section" id="schedule" aria-labelledby="schedule-title">
  <div class="container">
    <p class="eyebrow">Find Us</p>
    <h2 class="section-title" id="schedule-title">Where to find us this week.</h2>
    <p class="section-body" style="margin-bottom:0">
      We move, so stay close. Check back weekly — locations update every Monday.
    </p>
    <div class="schedule-grid" role="list">
      ${days.map(({ day, entries }) => `
      <div class="schedule-day" role="listitem">
        <div class="schedule-day__header">${day}</div>
        <div class="schedule-day__entries">
          ${entries.map(e => {
            const badge = getTruckBadge(e.truck, trucks);
            return `
          <div class="schedule-entry">
            <span class="schedule-badge" style="background:${badge.bg};color:${badge.color}">${e.truck}</span>
            <p class="schedule-entry__location">${e.location}</p>
            <a class="schedule-entry__address"
              href="https://maps.google.com/maps?q=${encodeURIComponent(city ? `${e.address}, ${city}` : e.address)}"
              target="_blank" rel="noopener">${e.address} ↗</a>
            <p class="schedule-entry__time">⏱ ${e.time}</p>
          </div>`;
          }).join("")}
        </div>
      </div>`).join("")}
    </div>
  </div>
</section>`;
};

const buildMenu = (items: MenuItem[]): string => `
<section class="section section--alt" id="menu" aria-labelledby="menu-title">
  <div class="container">
    <p class="eyebrow">The Menu</p>
    <h2 class="section-title" id="menu-title">Signatures worth finding us for.</h2>
    <div class="menu-grid" role="list">
      ${items.map(item => `
      <div class="menu-item" role="listitem">
        <div class="menu-item__img">
          <img src="/menu-image/${item.id}" alt="${item.name}"
            onerror="this.style.display='none';this.nextElementSibling.style.display='block'"/>
          <span class="menu-item__img-label" style="display:none">[ Photo coming soon ]</span>
        </div>
        <div class="menu-item__body">
          <p class="menu-item__truck">${item.truck}</p>
          <h3 class="menu-item__name">${item.name}</h3>
          <p class="menu-item__desc">${item.desc}</p>
          <p class="menu-item__price">${item.price}</p>
        </div>
      </div>`).join("")}
    </div>
  </div>
</section>`;

const buildGallery = (photos: GalleryPhoto[]): string => {
  const items = photos.length > 0
    ? photos.map(p => `
      <div class="gallery-item" role="listitem">
        <img src="/gallery-image/${p.id}" alt="Gallery photo" class="gallery-ph"/>
      </div>`)
    : GALLERY.map((g, i) => `
      <div class="gallery-item" role="listitem">
        <div class="gallery-ph" style="background:${g}" aria-label="Food photo placeholder ${i + 1}"></div>
      </div>`);
  return `
<section class="section" id="gallery" aria-labelledby="gallery-title">
  <div class="container">
    <p class="eyebrow">Gallery</p>
    <h2 class="section-title" id="gallery-title">The food speaks for itself.</h2>
    <div class="gallery-grid" role="list" aria-label="Food photography gallery">
      ${items.join("")}
    </div>
  </div>
</section>`;
};

const buildCTA = (): string => `
<section class="section section--dark" aria-label="Call to action">
  <div class="container" style="text-align:center">
    <p class="eyebrow eyebrow--light" style="justify-content:center">Tonight</p>
    <h2 class="section-title section-title--light" style="font-size:clamp(2.5rem,5vw,4rem);margin-bottom:20px">
      Come find us tonight.
    </h2>
    <p class="section-body section-body--light" style="margin:0 auto 40px;text-align:center">
      We're out there — rain or shine, weeknight or weekend.
      Check today's schedule and we'll see you at the window.
    </p>
    <a href="#schedule" class="btn btn--fire" style="font-size:1.1rem;padding:16px 36px">See Today's Locations</a>
  </div>
</section>`;

const buildContact = (s: SiteSettings): string => {
  const phoneHref = "tel:" + s.phone.replace(/\D/g, "");
  const igHandle  = s.instagram.replace(/^@/, "");
  return `
<section class="section section--dark" id="contact" aria-labelledby="contact-title">
  <div class="container">
    <div class="contact-inner">
      <div>
        <p class="eyebrow eyebrow--light">Get in Touch</p>
        <h2 class="section-title section-title--light" id="contact-title" style="margin-bottom:24px">
          Follow the fire.
        </h2>
        <p class="section-body section-body--light" style="margin-bottom:28px">
          Follow us on social for real-time location drops, daily specials,
          and behind-the-scenes content. We post before every shift.
        </p>
        <a href="mailto:${s.email}" class="contact-email">${s.email}</a>
        <a href="${phoneHref}" class="contact-phone">${s.phone}</a>
        <div class="social-links">
          ${igHandle ? `<a href="https://instagram.com/${igHandle}" class="social-link" target="_blank" rel="noopener" aria-label="Instagram">&#x1F4F7; Instagram</a>` : ""}
          ${s.facebook ? `<a href="https://facebook.com/${s.facebook}" class="social-link" target="_blank" rel="noopener" aria-label="Facebook">&#x1F310; Facebook</a>` : ""}
        </div>
      </div>
      <div>
        <p class="eyebrow eyebrow--light" style="margin-bottom:16px">Find a Truck</p>
        <p class="section-body section-body--light" style="margin-bottom:28px">
          We're on the move every day. Check the schedule and tap any address
          to open it straight in your maps app.
        </p>
        <a href="#schedule" class="btn btn--outline">See This Week's Locations</a>
      </div>
    </div>
  </div>
</section>`;
};

const buildFooter = (year: number): string => `
<footer class="footer" role="contentinfo">
  <div class="container">
    <div class="footer__inner">
      <div>
        <p class="footer__logo">Three Fires <span>Kitchen</span></p>
        <p class="footer__copy">© ${year} ${BUSINESS.name}. All rights reserved.</p>
      </div>
      <nav class="footer__links" aria-label="Footer navigation">
        <a href="#trucks">The Trucks</a>
        <a href="#schedule">Find Us</a>
        <a href="#menu">Menu</a>
        <a href="#story">Our Story</a>
        <a href="#contact">Contact</a>
      </nav>
    </div>
  </div>
</footer>`;

// =============================================================================
// Page assembly
// =============================================================================

const buildPage = async (): Promise<string> => {
  const year  = new Date().getFullYear();
  const [sched, trucks, menuItems, settings, gallery, story] = await Promise.all([getSchedule(), getTrucks(), getMenu(), getSettings(), getGallery(), getStory()]);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>${BUSINESS.name} — ${BUSINESS.area}</title>
  <meta name="description" content="${settings.tagline} Three food trucks serving ${BUSINESS.area}."/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&display=swap" rel="stylesheet"/>
  <style>${buildStyles(settings.accentColor || PALETTE.accent)}</style>
</head>
<body>
  ${buildNavbar()}
  <main>
    ${buildHero()}
    ${buildMarquee()}
    ${buildAbout()}
    ${buildStory(story.videoUrl)}
    ${buildTrucks(trucks)}
    ${buildSchedule(sched, trucks, settings.city)}
    ${buildMenu(menuItems)}
    ${buildGallery(gallery)}
    ${buildCTA()}
    ${buildContact(settings)}
  </main>
  ${buildFooter(year)}
</body>
</html>`;
};

// =============================================================================
// Admin — login & dashboard page builders
// =============================================================================

const FONT_LINK = `<link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&display=swap" rel="stylesheet"/>`;

const jsStr = (s: string) => s.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

const buildLoginPage = (error?: string): string => `<!DOCTYPE html>
<html lang="en"><head>
  <meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>Login — ${BUSINESS.name}</title>
  ${FONT_LINK}
  <style>${buildStyles()}</style>
</head><body class="adm">
<div class="lgn-wrap">
  <div class="lgn-card">
    <span class="lgn-logo">Three Fires <span>Kitchen</span></span>
    <h1 class="lgn-title">Location Manager</h1>
    <p class="lgn-sub">Administrator access only.</p>
    ${error ? `<div class="lgn-err">${error}</div>` : ""}
    <form method="POST" action="/login" class="lgn-form">
      <div class="fld"><label for="u">Username</label>
        <input type="text" name="user" id="u" autocomplete="username" required autofocus/>
      </div>
      <div class="fld"><label for="p">Password</label>
        <input type="password" name="pass" id="p" autocomplete="current-password" required/>
      </div>
      <button type="submit" class="abtn abtn--fire" style="margin-top:8px">Sign In</button>
    </form>
  </div>
</div>
</body></html>`;

const buildDashboard = (
  entries: ScheduleEntry[],
  trucks: TruckEntry[],
  menuItems: MenuItem[],
  settings: SiteSettings,
  galleryPhotos: GalleryPhoto[],
  story: StorySettings,
  activeTab: "locations" | "trucks" | "menu" | "gallery" | "story" | "settings" | "theme" = "locations",
  flash?: string,
): string => {
  const DAY_ORDER = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

  const flashHtml = flash === "saved"
    ? `<div class="db-flash db-flash--ok">✓ Saved successfully.</div>`
    : flash === "deleted"
    ? `<div class="db-flash db-flash--del">Entry removed.</div>`
    : "";

  // ── Locations tab ─────────────────────────────────────────────────────────
  const truckOptions = trucks.map(t =>
    `<option value="${t.name}">${t.name} — ${t.handle}</option>`).join("");
  const dayOptions = DAY_ORDER.map(d => `<option value="${d}">${d}</option>`).join("");

  const sortedSched = [...entries].sort((a, b) => {
    const d = DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day);
    return d !== 0 ? d : a.time.localeCompare(b.time);
  });
  const schedRows = sortedSched.map(e => {
    const badge = getTruckBadge(e.truck, trucks);
    const js = `fillSched('${jsStr(e.id)}','${jsStr(e.day)}','${jsStr(e.truck)}','${jsStr(e.location)}','${jsStr(e.address)}','${jsStr(e.time)}')`;
    return `<tr>
      <td>${e.day}</td>
      <td><span class="db-badge" style="background:${badge.bg};color:${badge.color}">${e.truck}</span></td>
      <td>${e.location}</td>
      <td style="color:rgba(255,255,255,.55)">${e.address}</td>
      <td style="color:rgba(255,255,255,.55)">${e.time}</td>
      <td><div class="db-tbl-actions">
        <button type="button" class="abtn abtn--amber" onclick="${js}">Edit</button>
        <form method="POST" action="/dashboard/delete-location" style="display:inline"
          onsubmit="return confirm('Remove this location?')">
          <input type="hidden" name="id" value="${e.id}"/>
          <button type="submit" class="abtn abtn--danger">Delete</button>
        </form>
      </div></td>
    </tr>`;
  }).join("");

  const locationsTab = `
  <div class="db-card">
    <h2 class="db-card__title" id="sched-form-title">Add Location</h2>
    <form method="POST" action="/dashboard/save-location" id="sched-form">
      <input type="hidden" name="id" id="sched-id"/>
      <div class="db-form-grid">
        <div class="fld"><label>Day</label>
          <select name="day" id="sched-day" required>${dayOptions}</select></div>
        <div class="fld"><label>Truck</label>
          <select name="truck" id="sched-truck" required>${truckOptions}</select></div>
        <div class="fld"><label>Location Name</label>
          <input type="text" name="location" id="sched-location" placeholder="e.g. Downtown Plaza" required/></div>
        <div class="fld"><label>Address</label>
          <input type="text" name="address" id="sched-address" placeholder="e.g. 101 Main St" required/></div>
        <div class="fld"><label>Hours</label>
          <input type="text" name="time" id="sched-time" placeholder="e.g. 11:00 AM – 3:00 PM" required/></div>
        <div class="fld" style="display:flex;gap:10px;align-items:flex-end">
          <button type="submit" class="abtn abtn--fire" id="sched-submit">Add Location</button>
          <button type="button" class="abtn abtn--ghost" id="sched-cancel"
            style="display:none" onclick="cancelSched()">Cancel</button>
        </div>
      </div>
    </form>
  </div>
  <div class="db-card">
    <h2 class="db-card__title">Schedule — ${entries.length} ${entries.length === 1 ? "entry" : "entries"}</h2>
    ${entries.length === 0
      ? `<p style="color:rgba(255,255,255,.4);font-size:.9rem">No locations yet. Add one above.</p>`
      : `<div style="overflow-x:auto"><table class="db-table">
          <thead><tr><th>Day</th><th>Truck</th><th>Location</th><th>Address</th><th>Hours</th><th>Actions</th></tr></thead>
          <tbody>${schedRows}</tbody>
        </table></div>`}
  </div>`;

  // ── Trucks tab ─────────────────────────────────────────────────────────────
  const truckRows = trucks.map(t => {
    const js = `fillTruck('${jsStr(t.id)}','${jsStr(t.name)}','${jsStr(t.handle)}','${jsStr(t.specialty)}','${jsStr(t.body)}')`;
    const thumb = `<img src="/truck-image/${t.id}" alt="" class="menu-thumb"
      onerror="this.classList.add('menu-thumb--missing')"/>`;
    return `<tr>
      <td style="display:flex;align-items:center;gap:10px">${thumb}${t.name}</td>
      <td style="color:rgba(255,255,255,.55)">${t.handle}</td>
      <td>${t.specialty}</td>
      <td><div class="db-tbl-actions">
        <button type="button" class="abtn abtn--amber" onclick="${js}">Edit</button>
        <form method="POST" action="/dashboard/delete-truck" style="display:inline"
          onsubmit="return confirm('Delete this truck?')">
          <input type="hidden" name="id" value="${t.id}"/>
          <button type="submit" class="abtn abtn--danger">Delete</button>
        </form>
      </div></td>
    </tr>`;
  }).join("");

  const trucksTab = `
  <div class="db-card">
    <h2 class="db-card__title" id="truck-form-title">Add Truck</h2>
    <form method="POST" action="/dashboard/save-truck" id="truck-form">
      <input type="hidden" name="id" id="truck-id"/>
      <input type="hidden" name="truck_image_data" id="truck-image-data"/>
      <div class="db-form-grid">
        <div class="fld"><label>Truck Name</label>
          <input type="text" name="name" id="truck-name" placeholder="e.g. Fire One" required/></div>
        <div class="fld"><label>Handle / Subtitle</label>
          <input type="text" name="handle" id="truck-handle" placeholder="e.g. The Original" required/></div>
        <div class="fld"><label>Specialty</label>
          <input type="text" name="specialty" id="truck-specialty" placeholder="e.g. Smash Burgers & Fries" required/></div>
        <div class="fld" style="grid-column:1/-1"><label>Description</label>
          <textarea name="body" id="truck-body" rows="3"
            placeholder="Short description shown on the truck card..." required
            style="width:100%;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:6px;padding:10px 12px;color:#fff;font-size:.9rem;resize:vertical"></textarea></div>
        <div class="fld" style="grid-column:1/-1"><label>Truck Photo</label>
          <input type="file" id="truck-image-file" accept="image/*" onchange="pickTruckImg(this)"/>
          <p style="font-size:.78rem;color:rgba(255,255,255,.3);margin-top:6px">
            Leave blank to keep existing photo. Images are compressed automatically.
          </p>
          <img id="truck-image-preview" class="img-preview" alt="preview"/>
        </div>
        <div class="fld" style="display:flex;gap:10px;align-items:flex-end">
          <button type="submit" class="abtn abtn--fire" id="truck-submit">Add Truck</button>
          <button type="button" class="abtn abtn--ghost" id="truck-cancel"
            style="display:none" onclick="cancelTruck()">Cancel</button>
        </div>
      </div>
    </form>
  </div>
  <div class="db-card">
    <h2 class="db-card__title">Trucks — ${trucks.length}</h2>
    ${trucks.length === 0
      ? `<p style="color:rgba(255,255,255,.4);font-size:.9rem">No trucks yet. Add one above.</p>`
      : `<div style="overflow-x:auto"><table class="db-table">
          <thead><tr><th>Name</th><th>Handle</th><th>Specialty</th><th>Actions</th></tr></thead>
          <tbody>${truckRows}</tbody>
        </table></div>`}
  </div>`;

  // ── Menu tab ───────────────────────────────────────────────────────────────
  const menuTruckOptions = trucks.map(t => `<option value="${t.name}">${t.name}</option>`).join("");
  const menuRows = menuItems.map(m => {
    const js = `fillMenu('${jsStr(m.id)}','${jsStr(m.truck)}','${jsStr(m.name)}','${jsStr(m.desc)}','${jsStr(m.price)}')`;
    const thumb = `<img src="/menu-image/${m.id}" alt="" class="menu-thumb"
      onerror="this.classList.add('menu-thumb--missing')"/>`;
    return `<tr>
      <td style="display:flex;align-items:center;gap:10px">${thumb}${m.name}</td>
      <td style="color:rgba(255,255,255,.55)">${m.truck}</td>
      <td style="color:rgba(255,255,255,.55)">${m.price}</td>
      <td>${m.desc}</td>
      <td><div class="db-tbl-actions">
        <button type="button" class="abtn abtn--amber" onclick="${js}">Edit</button>
        <form method="POST" action="/dashboard/delete-menu" style="display:inline"
          onsubmit="return confirm('Delete this menu item?')">
          <input type="hidden" name="id" value="${m.id}"/>
          <button type="submit" class="abtn abtn--danger">Delete</button>
        </form>
      </div></td>
    </tr>`;
  }).join("");

  const menuTab = `
  <div class="db-card">
    <h2 class="db-card__title" id="menu-form-title">Add Menu Item</h2>
    <form method="POST" action="/dashboard/save-menu" id="menu-form">
      <input type="hidden" name="id" id="menu-id"/>
      <input type="hidden" name="image_data" id="menu-image-data"/>
      <div class="db-form-grid">
        <div class="fld"><label>Item Name</label>
          <input type="text" name="name" id="menu-name" placeholder="e.g. The OG Smash" required/></div>
        <div class="fld"><label>Truck</label>
          <select name="truck" id="menu-truck" required>${menuTruckOptions}</select></div>
        <div class="fld"><label>Price</label>
          <input type="text" name="price" id="menu-price" placeholder="e.g. $13" required/></div>
        <div class="fld" style="grid-column:1/-1"><label>Description</label>
          <textarea name="desc" id="menu-desc" rows="2"
            placeholder="Short item description..." required
            style="width:100%;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:6px;padding:10px 12px;color:#fff;font-size:.9rem;resize:vertical"></textarea></div>
        <div class="fld" style="grid-column:1/-1"><label>Item Photo</label>
          <input type="file" id="menu-image-file" accept="image/*" onchange="pickMenuImg(this)"/>
          <p id="menu-img-hint" style="font-size:.78rem;color:rgba(255,255,255,.3);margin-top:6px">
            Leave blank to keep existing photo. Images are compressed automatically.
          </p>
          <img id="menu-image-preview" class="img-preview" alt="preview"/>
        </div>
        <div class="fld" style="display:flex;gap:10px;align-items:flex-end">
          <button type="submit" class="abtn abtn--fire" id="menu-submit">Add Item</button>
          <button type="button" class="abtn abtn--ghost" id="menu-cancel"
            style="display:none" onclick="cancelMenu()">Cancel</button>
        </div>
      </div>
    </form>
  </div>
  <div class="db-card">
    <h2 class="db-card__title">Menu — ${menuItems.length} ${menuItems.length === 1 ? "item" : "items"}</h2>
    ${menuItems.length === 0
      ? `<p style="color:rgba(255,255,255,.4);font-size:.9rem">No menu items yet. Add one above.</p>`
      : `<div style="overflow-x:auto"><table class="db-table">
          <thead><tr><th>Name</th><th>Truck</th><th>Price</th><th>Description</th><th>Actions</th></tr></thead>
          <tbody>${menuRows}</tbody>
        </table></div>`}
  </div>`;

  // ── Settings tab ──────────────────────────────────────────────────────────
  const settingsTab = `
  <div class="db-card">
    <h2 class="db-card__title">Contact &amp; Social Settings</h2>
    <form method="POST" action="/dashboard/save-settings">
      <div class="db-form-grid">
        <div class="fld"><label>Phone Number</label>
          <input type="tel" name="phone" value="${jsStr(settings.phone)}"
            placeholder="(555) 340-0300" required/></div>
        <div class="fld"><label>Email Address</label>
          <input type="email" name="email" value="${jsStr(settings.email)}"
            placeholder="hello@example.com" required/></div>
        <div class="fld" style="grid-column:1/-1"><label>Tagline</label>
          <input type="text" name="tagline" value="${jsStr(settings.tagline)}"
            placeholder="Bold Flavors. Real Fire. Street Made." required/></div>
        <div class="fld"><label>City / Area</label>
          <input type="text" name="city" value="${jsStr(settings.city ?? "")}"
            placeholder="Austin, TX"/>
          <p style="font-size:.75rem;color:rgba(255,255,255,.3);margin-top:4px">Appended to every schedule address when linking to Google Maps.</p>
        </div>
        <div class="fld"><label>Instagram Handle</label>
          <input type="text" name="instagram" value="${jsStr(settings.instagram)}"
            placeholder="threefireskitchen"/></div>
        <div class="fld"><label>Facebook Page Slug</label>
          <input type="text" name="facebook" value="${jsStr(settings.facebook)}"
            placeholder="threefireskitchen"/></div>
        <div class="fld">
          <button type="submit" class="abtn abtn--fire">Save Settings</button>
        </div>
      </div>
    </form>
    <p style="margin-top:20px;font-size:.8rem;color:rgba(255,255,255,.3)">
      Phone href, Instagram and Facebook URLs are derived automatically from these values.
    </p>
  </div>`;

  // ── Assemble ───────────────────────────────────────────────────────────────
  const tabs: Array<{id: "locations"|"trucks"|"menu"|"gallery"|"story"|"settings"|"theme"; label: string}> = [
    { id:"locations", label:"Locations" },
    { id:"trucks",    label:"Trucks" },
    { id:"menu",      label:"Menu" },
    { id:"gallery",   label:"Gallery" },
    { id:"story",     label:"Story" },
    { id:"settings",  label:"Settings" },
    { id:"theme",     label:"Theme" },
  ];
  const tabNav = tabs.map(tab =>
    `<a href="/dashboard?tab=${tab.id}" class="db-tab${activeTab === tab.id ? " db-tab--active" : ""}">${tab.label}</a>`
  ).join("");

  // ── Gallery tab ────────────────────────────────────────────────────────────
  const galleryTab = `
  <div class="db-card">
    <h2 class="db-card__title">Upload Photo</h2>
    <form method="POST" action="/dashboard/upload-gallery" id="gallery-form">
      <input type="hidden" name="image_data" id="gallery-image-data"/>
      <div class="db-form-grid">
        <div class="fld" style="grid-column:1/-1"><label>Photo</label>
          <input type="file" id="gallery-image-file" accept="image/*" onchange="pickGalleryImg(this)"/>
          <img id="gallery-image-preview" class="img-preview" alt="preview"/>
        </div>
        <div class="fld">
          <button type="submit" class="abtn abtn--fire" id="gallery-submit" disabled>Upload Photo</button>
        </div>
      </div>
    </form>
  </div>
  <div class="db-card">
    <h2 class="db-card__title">Gallery — ${galleryPhotos.length} ${galleryPhotos.length === 1 ? "photo" : "photos"}</h2>
    ${galleryPhotos.length === 0
      ? `<p style="color:rgba(255,255,255,.4);font-size:.9rem">No photos yet. Upload one above.</p>`
      : `<div class="gallery-dash-grid">
          ${galleryPhotos.map((p, i) => `
          <div class="gallery-dash-item">
            <img src="/gallery-image/${p.id}" alt="Photo ${i + 1}" class="gallery-dash-thumb"/>
            <form method="POST" action="/dashboard/delete-gallery"
              onsubmit="return confirm('Delete this photo?')">
              <input type="hidden" name="id" value="${p.id}"/>
              <button type="submit" class="abtn abtn--danger">Delete</button>
            </form>
          </div>`).join("")}
        </div>`}
  </div>`;

  // ── Story tab ──────────────────────────────────────────────────────────────
  const storyTab = `
  <div class="db-card">
    <h2 class="db-card__title">Story</h2>
    <form method="POST" action="/dashboard/save-story">
      <input type="hidden" name="owner_image_data" id="story-image-data"/>
      <div class="db-form-grid">
        <div class="fld" style="grid-column:1/-1"><label>Owner Photo</label>
          <input type="file" id="story-image-file" accept="image/*" onchange="pickStoryImg(this)"/>
          <p style="font-size:.78rem;color:rgba(255,255,255,.3);margin-top:6px">
            Leave blank to keep the existing photo. Compressed automatically.
          </p>
          <img id="story-image-preview" src="/owner-image?t=${Date.now()}" class="img-preview"
            alt="Owner preview" onerror="this.classList.remove('img-preview--visible')"
            onload="this.classList.add('img-preview--visible')"/>
        </div>
        <div class="fld" style="grid-column:1/-1"><label>Story Video URL</label>
          <input type="url" name="video_url" value="${story.videoUrl}"
            placeholder="https://www.youtube.com/watch?v=… or https://vimeo.com/…"
            style="width:100%;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:6px;padding:10px 12px;color:#fff;font-size:.9rem"/>
          <p style="font-size:.78rem;color:rgba(255,255,255,.3);margin-top:6px">
            Paste a YouTube or Vimeo URL — it will be embedded on the site. Leave blank to hide the video.
          </p>
        </div>
        <div class="fld">
          <button type="submit" class="abtn abtn--fire">Save Story</button>
        </div>
      </div>
    </form>
  </div>`;

  const currentAccent = settings.accentColor || PALETTE.accent;
  const themeTab = `
  <div class="db-card">
    <h2 class="db-card__title">Brand Color</h2>
    <form method="POST" action="/dashboard/save-theme">
      <div class="db-form-grid">
        <div class="fld">
          <label>Primary / Accent Color</label>
          <div style="display:flex;align-items:center;gap:14px;margin-top:6px">
            <input type="color" name="accentColor" value="${currentAccent}"
              id="accent-picker"
              style="width:52px;height:40px;padding:2px;border-radius:6px;border:1px solid rgba(255,255,255,.15);background:transparent;cursor:pointer"/>
            <span id="accent-hex" style="font-family:monospace;font-size:.9rem;color:rgba(255,255,255,.7)">${currentAccent}</span>
          </div>
          <p style="font-size:.78rem;color:rgba(255,255,255,.3);margin-top:8px">
            Controls buttons, links, highlights, and the marquee strip across the whole site.
          </p>
        </div>
        <div class="fld" style="display:flex;align-items:flex-end;gap:10px">
          <button type="submit" class="abtn abtn--fire">Save Color</button>
          <button type="button" class="abtn abtn--ghost"
            onclick="document.getElementById('accent-picker').value='${PALETTE.accent}';document.getElementById('accent-hex').textContent='${PALETTE.accent}'">
            Reset to Default
          </button>
        </div>
      </div>
    </form>
  </div>`;

  const content = activeTab === "trucks"  ? trucksTab
    : activeTab === "menu"    ? menuTab
    : activeTab === "gallery" ? galleryTab
    : activeTab === "story"   ? storyTab
    : activeTab === "settings" ? settingsTab
    : activeTab === "theme"   ? themeTab
    : locationsTab;

  return `<!DOCTYPE html>
<html lang="en"><head>
  <meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>Dashboard — ${BUSINESS.name}</title>
  ${FONT_LINK}
  <style>${buildStyles(settings.accentColor || PALETTE.accent)}</style>
</head><body class="adm">

<header class="db-header">
  <a href="/dashboard" class="db-header__logo">Three Fires <span>Kitchen</span></a>
  <nav class="db-tab-nav">${tabNav}</nav>
  <form method="POST" action="/logout" style="margin-left:auto">
    <button type="submit" class="abtn abtn--ghost" style="font-size:.8rem;padding:7px 14px">Log Out</button>
  </form>
</header>

<main class="db-main">
  ${flashHtml}
  ${content}
</main>

<script>
function fillSched(id,day,truck,location,address,time){
  document.getElementById('sched-id').value=id;
  document.getElementById('sched-day').value=day;
  document.getElementById('sched-truck').value=truck;
  document.getElementById('sched-location').value=location;
  document.getElementById('sched-address').value=address;
  document.getElementById('sched-time').value=time;
  document.getElementById('sched-form-title').textContent='Edit Location';
  document.getElementById('sched-submit').textContent='Save Changes';
  document.getElementById('sched-cancel').style.display='inline-flex';
  document.getElementById('sched-form').scrollIntoView({behavior:'smooth',block:'start'});
}
function cancelSched(){
  document.getElementById('sched-form').reset();
  document.getElementById('sched-id').value='';
  document.getElementById('sched-form-title').textContent='Add Location';
  document.getElementById('sched-submit').textContent='Add Location';
  document.getElementById('sched-cancel').style.display='none';
}
function pickTruckImg(input){
  if(!input.files||!input.files[0])return;
  const file=input.files[0];
  const img=new Image();
  const url=URL.createObjectURL(file);
  img.onload=function(){
    URL.revokeObjectURL(url);
    const MAX=600;
    const scale=Math.min(1,MAX/Math.max(img.width,img.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(img.width*scale);
    canvas.height=Math.round(img.height*scale);
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const dataUrl=canvas.toDataURL('image/jpeg',0.72);
    document.getElementById('truck-image-data').value=dataUrl;
    const preview=document.getElementById('truck-image-preview');
    preview.src=dataUrl;
    preview.classList.add('img-preview--visible');
  };
  img.src=url;
}
function fillTruck(id,name,handle,specialty,body){
  document.getElementById('truck-id').value=id;
  document.getElementById('truck-name').value=name;
  document.getElementById('truck-handle').value=handle;
  document.getElementById('truck-specialty').value=specialty;
  document.getElementById('truck-body').value=body;
  document.getElementById('truck-image-data').value='';
  const preview=document.getElementById('truck-image-preview');
  preview.src='/truck-image/'+id+'?t='+Date.now();
  preview.classList.add('img-preview--visible');
  preview.onerror=()=>preview.classList.remove('img-preview--visible');
  document.getElementById('truck-form-title').textContent='Edit Truck';
  document.getElementById('truck-submit').textContent='Save Changes';
  document.getElementById('truck-cancel').style.display='inline-flex';
  document.getElementById('truck-form').scrollIntoView({behavior:'smooth',block:'start'});
}
function cancelTruck(){
  document.getElementById('truck-form').reset();
  document.getElementById('truck-id').value='';
  document.getElementById('truck-image-data').value='';
  document.getElementById('truck-image-preview').classList.remove('img-preview--visible');
  document.getElementById('truck-form-title').textContent='Add Truck';
  document.getElementById('truck-submit').textContent='Add Truck';
  document.getElementById('truck-cancel').style.display='none';
}
function pickStoryImg(input){
  if(!input.files||!input.files[0])return;
  const file=input.files[0];
  const img=new Image();
  const url=URL.createObjectURL(file);
  img.onload=function(){
    URL.revokeObjectURL(url);
    const MAX=800;
    const scale=Math.min(1,MAX/Math.max(img.width,img.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(img.width*scale);
    canvas.height=Math.round(img.height*scale);
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const dataUrl=canvas.toDataURL('image/jpeg',0.78);
    document.getElementById('story-image-data').value=dataUrl;
    const preview=document.getElementById('story-image-preview');
    preview.src=dataUrl;
    preview.classList.add('img-preview--visible');
  };
  img.src=url;
}
function pickGalleryImg(input){
  if(!input.files||!input.files[0])return;
  const file=input.files[0];
  const img=new Image();
  const url=URL.createObjectURL(file);
  img.onload=function(){
    URL.revokeObjectURL(url);
    const MAX=800;
    const scale=Math.min(1,MAX/Math.max(img.width,img.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(img.width*scale);
    canvas.height=Math.round(img.height*scale);
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const dataUrl=canvas.toDataURL('image/jpeg',0.78);
    document.getElementById('gallery-image-data').value=dataUrl;
    const preview=document.getElementById('gallery-image-preview');
    preview.src=dataUrl;
    preview.classList.add('img-preview--visible');
    document.getElementById('gallery-submit').disabled=false;
  };
  img.src=url;
}
function pickMenuImg(input){
  if(!input.files||!input.files[0])return;
  const file=input.files[0];
  const img=new Image();
  const url=URL.createObjectURL(file);
  img.onload=function(){
    URL.revokeObjectURL(url);
    const MAX=600;
    const scale=Math.min(1,MAX/Math.max(img.width,img.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(img.width*scale);
    canvas.height=Math.round(img.height*scale);
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const dataUrl=canvas.toDataURL('image/jpeg',0.72);
    document.getElementById('menu-image-data').value=dataUrl;
    const preview=document.getElementById('menu-image-preview');
    preview.src=dataUrl;
    preview.classList.add('img-preview--visible');
  };
  img.src=url;
}
function fillMenu(id,truck,name,desc,price){
  document.getElementById('menu-id').value=id;
  document.getElementById('menu-truck').value=truck;
  document.getElementById('menu-name').value=name;
  document.getElementById('menu-desc').value=desc;
  document.getElementById('menu-price').value=price;
  // Show existing photo from the serve endpoint; keep image_data empty so
  // server keeps the stored image unless client picks a new one
  document.getElementById('menu-image-data').value='';
  const preview=document.getElementById('menu-image-preview');
  preview.src='/menu-image/'+id+'?t='+Date.now();
  preview.classList.add('img-preview--visible');
  preview.onerror=()=>preview.classList.remove('img-preview--visible');
  document.getElementById('menu-form-title').textContent='Edit Menu Item';
  document.getElementById('menu-submit').textContent='Save Changes';
  document.getElementById('menu-cancel').style.display='inline-flex';
  document.getElementById('menu-form').scrollIntoView({behavior:'smooth',block:'start'});
}
function cancelMenu(){
  document.getElementById('menu-form').reset();
  document.getElementById('menu-id').value='';
  document.getElementById('menu-image-data').value='';
  document.getElementById('menu-image-preview').classList.remove('img-preview--visible');
  document.getElementById('menu-form-title').textContent='Add Menu Item';
  document.getElementById('menu-submit').textContent='Add Item';
  document.getElementById('menu-cancel').style.display='none';
}
const p=document.getElementById('accent-picker');
if(p)p.addEventListener('input',function(){const h=document.getElementById('accent-hex');if(h)h.textContent=p.value;});
</script>
</body></html>`;
};

// =============================================================================
// HTTP handler & server
// =============================================================================

const handleRequest = async (req: Request): Promise<Response> => {
  await ensureSeeded();
  const url = new URL(req.url);
  const path = url.pathname;

  // GET /login
  if (req.method === "GET" && path === "/login") {
    if (await isAuthed(req)) return redirect("/dashboard");
    return html(buildLoginPage());
  }

  // POST /login
  if (req.method === "POST" && path === "/login") {
    const form = await req.formData();
    const user = (form.get("user") ?? "").toString();
    const pass = (form.get("pass") ?? "").toString();
    const envUser = Deno.env.get("ADMIN_USER") ?? "";
    const envPass = Deno.env.get("ADMIN_PASS") ?? "";
    if (safeEq(user, envUser) && safeEq(pass, envPass)) {
      const token = await createSession();
      const cookie = `${SESSION_KEY}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`;
      return redirect("/dashboard", cookie);
    }
    return html(buildLoginPage("Invalid username or password."), 401);
  }

  // POST /logout
  if (req.method === "POST" && path === "/logout") {
    await clearSession(req);
    const cookie = `${SESSION_KEY}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
    return redirect("/login", cookie);
  }

  // GET /dashboard
  if (req.method === "GET" && path === "/dashboard") {
    if (!(await isAuthed(req))) return redirect("/login");
    const tab = (url.searchParams.get("tab") ?? "locations") as "locations"|"trucks"|"menu"|"gallery"|"story"|"settings"|"theme";
    const [entries, trucks, menuItems, settings, gallery, story] = await Promise.all([getSchedule(), getTrucks(), getMenu(), getSettings(), getGallery(), getStory()]);
    return html(buildDashboard(entries, trucks, menuItems, settings, gallery, story, tab));
  }

  // POST /dashboard/save-location (add or edit schedule entry)
  if (req.method === "POST" && path === "/dashboard/save-location") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    const id = (form.get("id") ?? "").toString().trim();
    const entry: ScheduleEntry = {
      id: id || crypto.randomUUID(),
      day:      (form.get("day")      ?? "").toString(),
      truck:    (form.get("truck")    ?? "").toString(),
      location: (form.get("location") ?? "").toString(),
      address:  (form.get("address")  ?? "").toString(),
      time:     (form.get("time")     ?? "").toString(),
    };
    const entries = await getSchedule();
    if (id) { const i = entries.findIndex(e => e.id === id); if (i >= 0) entries[i] = entry; else entries.push(entry); }
    else entries.push(entry);
    await saveSchedule(entries);
    return redirect("/dashboard?tab=locations");
  }

  // POST /dashboard/delete-location
  if (req.method === "POST" && path === "/dashboard/delete-location") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    await saveSchedule((await getSchedule()).filter(e => e.id !== (form.get("id") ?? "").toString()));
    return redirect("/dashboard?tab=locations");
  }

  // POST /dashboard/save-truck (add or edit truck)
  if (req.method === "POST" && path === "/dashboard/save-truck") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    const id = (form.get("id") ?? "").toString().trim();
    const truckImageData = (form.get("truck_image_data") ?? "").toString().trim();
    const resolvedTruckId = id || crypto.randomUUID();
    if (truckImageData) await saveTruckImage(resolvedTruckId, truckImageData);
    const entry: TruckEntry = {
      id:        resolvedTruckId,
      name:      (form.get("name")      ?? "").toString(),
      handle:    (form.get("handle")    ?? "").toString(),
      specialty: (form.get("specialty") ?? "").toString(),
      body:      (form.get("body")      ?? "").toString(),
    };
    const trucks = await getTrucks();
    if (id) { const i = trucks.findIndex(t => t.id === id); if (i >= 0) trucks[i] = entry; else trucks.push(entry); }
    else trucks.push(entry);
    await saveTrucks(trucks);
    return redirect("/dashboard?tab=trucks");
  }

  // POST /dashboard/delete-truck
  if (req.method === "POST" && path === "/dashboard/delete-truck") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    const delTruckId = (form.get("id") ?? "").toString();
    await Promise.all([
      saveTrucks((await getTrucks()).filter(t => t.id !== delTruckId)),
      deleteTruckImage(delTruckId),
    ]);
    return redirect("/dashboard?tab=trucks");
  }

  // POST /dashboard/save-menu (add or edit menu item)
  if (req.method === "POST" && path === "/dashboard/save-menu") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    const itemId = (form.get("id") ?? "").toString().trim();
    const resolvedId = itemId || crypto.randomUUID();
    // If client compressed and sent a new image, store it in its own KV key
    const imageData = (form.get("image_data") ?? "").toString().trim();
    if (imageData) await saveMenuImage(resolvedId, imageData);
    const entry: MenuItem = {
      id:    resolvedId,
      truck: (form.get("truck") ?? "").toString(),
      name:  (form.get("name")  ?? "").toString(),
      desc:  (form.get("desc")  ?? "").toString(),
      price: (form.get("price") ?? "").toString(),
    };
    const items = await getMenu();
    if (itemId) { const i = items.findIndex(m => m.id === itemId); if (i >= 0) items[i] = entry; else items.push(entry); }
    else items.push(entry);
    await saveMenu(items);
    return redirect("/dashboard?tab=menu");
  }

  // POST /dashboard/delete-menu
  if (req.method === "POST" && path === "/dashboard/delete-menu") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    const delId = (form.get("id") ?? "").toString();
    await Promise.all([
      saveMenu((await getMenu()).filter(m => m.id !== delId)),
      deleteMenuImage(delId),
    ]);
    return redirect("/dashboard?tab=menu");
  }

  // POST /dashboard/save-settings
  if (req.method === "POST" && path === "/dashboard/save-settings") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    const existing = await getSettings();
    const s: SiteSettings = {
      phone:       (form.get("phone")     ?? "").toString().trim(),
      email:       (form.get("email")     ?? "").toString().trim(),
      tagline:     (form.get("tagline")   ?? "").toString().trim(),
      instagram:   (form.get("instagram") ?? "").toString().trim().replace(/^@/, ""),
      facebook:    (form.get("facebook")  ?? "").toString().trim(),
      city:        (form.get("city")      ?? "").toString().trim(),
      accentColor: existing.accentColor || PALETTE.accent,
    };
    await saveSettings(s);
    return redirect("/dashboard?tab=settings");
  }

  // POST /dashboard/save-theme
  if (req.method === "POST" && path === "/dashboard/save-theme") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    const raw = (form.get("accentColor") ?? "").toString().trim();
    const existing = await getSettings();
    if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
      await saveSettings({ ...existing, accentColor: raw });
    }
    return redirect("/dashboard?tab=theme&flash=saved");
  }

  // GET /owner-image — serve the owner photo from KV
  if (req.method === "GET" && path === "/owner-image") {
    const data = await getOwnerImage();
    if (!data) return new Response(null, { status: 404 });
    const comma = data.indexOf(",");
    const mime  = data.slice(5, comma).split(";")[0];
    const bytes = Uint8Array.from(atob(data.slice(comma + 1)), c => c.charCodeAt(0));
    return new Response(bytes, {
      headers: { "Content-Type": mime, "Cache-Control": "public,max-age=31536000,immutable" },
    });
  }

  // POST /dashboard/save-story
  if (req.method === "POST" && path === "/dashboard/save-story") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    const imageData = (form.get("owner_image_data") ?? "").toString().trim();
    if (imageData) await saveOwnerImage(imageData);
    const videoUrl = (form.get("video_url") ?? "").toString().trim();
    await saveStory({ videoUrl });
    return redirect("/dashboard?tab=story");
  }

  // GET /gallery-image/{id}
  if (req.method === "GET" && path.startsWith("/gallery-image/")) {
    const imgId = path.slice("/gallery-image/".length);
    const data = await getGalleryImage(imgId);
    if (!data) return new Response(null, { status: 404 });
    const comma = data.indexOf(",");
    const mime  = data.slice(5, comma).split(";")[0];
    const bytes = Uint8Array.from(atob(data.slice(comma + 1)), c => c.charCodeAt(0));
    return new Response(bytes, {
      headers: { "Content-Type": mime, "Cache-Control": "public,max-age=31536000,immutable" },
    });
  }

  // POST /dashboard/upload-gallery
  if (req.method === "POST" && path === "/dashboard/upload-gallery") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    const imageData = (form.get("image_data") ?? "").toString().trim();
    if (imageData) {
      const photoId = crypto.randomUUID();
      await saveGalleryImage(photoId, imageData);
      const photos = await getGallery();
      photos.push({ id: photoId });
      await saveGallery(photos);
    }
    return redirect("/dashboard?tab=gallery");
  }

  // POST /dashboard/delete-gallery
  if (req.method === "POST" && path === "/dashboard/delete-gallery") {
    if (!(await isAuthed(req))) return redirect("/login");
    const form = await req.formData();
    const delId = (form.get("id") ?? "").toString();
    await Promise.all([
      saveGallery((await getGallery()).filter(p => p.id !== delId)),
      deleteGalleryImage(delId),
    ]);
    return redirect("/dashboard?tab=gallery");
  }

  // GET /truck-image/{id} — serve truck photo from KV
  if (req.method === "GET" && path.startsWith("/truck-image/")) {
    const imgId = path.slice("/truck-image/".length);
    const data = await getTruckImage(imgId);
    if (!data) return new Response(null, { status: 404 });
    const comma = data.indexOf(",");
    const mime  = data.slice(5, comma).split(";")[0];
    const bytes = Uint8Array.from(atob(data.slice(comma + 1)), c => c.charCodeAt(0));
    return new Response(bytes, {
      headers: { "Content-Type": mime, "Cache-Control": "public,max-age=31536000,immutable" },
    });
  }

  // GET /menu-image/{id} — serve compressed image stored in KV
  if (req.method === "GET" && path.startsWith("/menu-image/")) {
    const imgId = path.slice("/menu-image/".length);
    const data = await getMenuImage(imgId);
    if (!data) return new Response(null, { status: 404 });
    const comma = data.indexOf(",");
    const meta  = data.slice(5, comma);                   // e.g. "image/jpeg;base64"
    const mime  = meta.split(";")[0];
    const bytes = Uint8Array.from(atob(data.slice(comma + 1)), c => c.charCodeAt(0));
    return new Response(bytes, {
      headers: { "Content-Type": mime, "Cache-Control": "public,max-age=31536000,immutable" },
    });
  }

  // Public site (all other routes)
  return html(await buildPage());
};

Deno.serve(SERVER_CONFIG, handleRequest);
