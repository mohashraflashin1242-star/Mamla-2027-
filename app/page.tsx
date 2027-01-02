"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { COLORS, type ColorName, type GarmentKind } from "@/lib/garment";

const ProductViewer = dynamic(() => import("@/components/ProductViewer"), { ssr: false, loading: () => <span className="viewer-loading">LOADING 3D…</span> });

const products = [
  { name: "CAIRO OVERSIZED TEE", category: "T-SHIRTS", price: "EGP 690", tag: "BESTSELLER", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85" },
  { name: "ESSENTIAL COTTON TEE", category: "T-SHIRTS", price: "EGP 590", tag: "EVERYDAY", image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=85" },
  { name: "MAMLA GRAPHIC TEE", category: "T-SHIRTS", price: "EGP 750", tag: "NEW DROP", image: "https://images.unsplash.com/photo-158165096684-3b8c4c8c1f7a?auto=format&fit=crop&w=1000&q=85" },
  { name: "HEAVYWEIGHT HOODIE", category: "HOODIES & SWEATSHIRTS", price: "EGP 1,490", tag: "BESTSELLER", image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85" },
  { name: "DAILY ZIP HOODIE", category: "HOODIES & SWEATSHIRTS", price: "EGP 1,590", tag: "NEW DROP", image: "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1000&q=85" },
  { name: "RELAXED CREWNECK", category: "HOODIES & SWEATSHIRTS", price: "EGP 1,250", tag: "ESSENTIAL", image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=85" },
  { name: "CARGO STREET PANTS", category: "PANTS", price: "EGP 1,290", tag: "NEW DROP", image: "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=1000&q=85" },
  { name: "RELAXED FIT TROUSERS", category: "PANTS", price: "EGP 1,190", tag: "EVERYDAY", image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1000&q=85" },
  { name: "WIDE LEG DENIM", category: "PANTS", price: "EGP 1,450", tag: "POPULAR", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1000&q=85" },
  { name: "DAILY POLO SHIRT", category: "SHIRTS", price: "EGP 890", tag: "SMART CASUAL", image: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=1000&q=85" },
  { name: "LINEN BLEND SHIRT", category: "SHIRTS", price: "EGP 1,090", tag: "SUMMER EDIT", image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1000&q=85" },
  { name: "OVERSHIRT - SAND", category: "SHIRTS", price: "EGP 1,250", tag: "NEW DROP", image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1000&q=85" },
  { name: "WEEKEND TRACK TOP", category: "SETS", price: "EGP 1,350", tag: "CO-ORD SET", image: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=1000&q=85" },
  { name: "EVERYDAY JOGGERS", category: "SETS", price: "EGP 990", tag: "MATCH IT", image: "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=1000&q=85" },
  { name: "LIGHTWEIGHT BOMBER", category: "JACKETS", price: "EGP 1,890", tag: "LIMITED", image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=85" },
  { name: "DENIM JACKET", category: "JACKETS", price: "EGP 1,750", tag: "CLASSIC", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1000&q=85" },
  { name: "COTTON SHORTS", category: "SUMMER", price: "EGP 790", tag: "SUMMER EDIT", image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=1000&q=85" },
  { name: "SUMMER CAMP SHIRT", category: "SUMMER", price: "EGP 990", tag: "JUST LANDED", image: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=1000&q=85" },
  { name: "OVERSIZED PUFFER JACKET", category: "JACKETS", price: "EGP 2,450", tag: "NEW DROP", image: "https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=1000&q=85" },
  { name: "VINTAGE WASH HOODIE", category: "HOODIES & SWEATSHIRTS", price: "EGP 1,650", tag: "CAIRO STREET", image: "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1000&q=85" },
  { name: "WIDE LEG DENIM", category: "PANTS", price: "EGP 1,550", tag: "RELAXED FIT", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1000&q=85" },
  { name: "OVERSIZED ZIP JACKET", category: "JACKETS", price: "EGP 2,150", tag: "LIMITED EDITION", image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=85" },
  { name: "SIGNATURE PULLOVER HOODIE", category: "HOODIES & SWEATSHIRTS", price: "EGP 1,550", tag: "NEW DROP", image: "/products/signature-hoodie.webp", color: "Black" },
  { name: "SANDSTONE HOODIE", category: "HOODIES & SWEATSHIRTS", price: "EGP 1,550", tag: "NEW COLOUR", image: "/products/sandstone-hoodie.webp", color: "Beige" },
  { name: "NIGHT SHIFT ZIP HOODIE", category: "HOODIES & SWEATSHIRTS", price: "EGP 1,690", tag: "NEW DROP", image: "/products/night-zip-hoodie.webp", color: "Navy" },
  { name: "CITY BOMBER JACKET", category: "JACKETS", price: "EGP 1,950", tag: "NEW DROP", image: "/products/city-bomber.webp", color: "Navy" },
  { name: "CLOUD PUFFER JACKET", category: "JACKETS", price: "EGP 2,490", tag: "WINTER EDIT", image: "/products/cloud-puffer.webp", color: "Black" },
  { name: "TRANSIT ZIP JACKET", category: "JACKETS", price: "EGP 2,050", tag: "NEW DROP", image: "/products/transit-jacket.webp", color: "Grey" },
  { name: "BURGUNDY BOX CREWNECK", category: "HOODIES & SWEATSHIRTS", price: "EGP 1,250", tag: "NEW DROP", image: "/products/burgundy-crew.webp", color: "Burgundy" },
  { name: "COLLAR BUTTON SWEATSHIRT", category: "HOODIES & SWEATSHIRTS", price: "EGP 1,350", tag: "NEW DROP", image: "/products/collar-sweat.webp", color: "Burgundy" },
  { name: "SKY ZIP HOODIE", category: "HOODIES & SWEATSHIRTS", price: "EGP 1,690", tag: "NEW DROP", image: "/products/sky-zip-hoodie.webp", color: "Blue" },
  { name: "CORD COLLAR JACKET", category: "JACKETS", price: "EGP 1,950", tag: "NEW DROP", image: "/products/cord-jacket.webp", color: "Beige" },
  { name: "RAGLAN ZIP POLO", category: "SHIRTS", price: "EGP 890", tag: "NEW DROP", image: "/products/raglan-polo.webp", color: "Brown" },
  { name: "BOX FIT COLOUR TEE", category: "T-SHIRTS", price: "EGP 650", tag: "NEW DROP", image: "/products/colour-tee.webp", color: "Green" },
];

const kinds: Record<string, GarmentKind> = {
  "CAIRO OVERSIZED TEE": "tee",
  "ESSENTIAL COTTON TEE": "tee",
  "MAMLA GRAPHIC TEE": "tee",
  "HEAVYWEIGHT HOODIE": "hoodie",
  "DAILY ZIP HOODIE": "zip-hoodie",
  "RELAXED CREWNECK": "crewneck",
  "CARGO STREET PANTS": "pants",
  "RELAXED FIT TROUSERS": "pants",
  "WIDE LEG DENIM": "pants",
  "DAILY POLO SHIRT": "polo",
  "LINEN BLEND SHIRT": "shirt",
  "OVERSHIRT - SAND": "shirt",
  "WEEKEND TRACK TOP": "zip-jacket",
  "EVERYDAY JOGGERS": "joggers",
  "LIGHTWEIGHT BOMBER": "bomber",
  "DENIM JACKET": "denim",
  "COTTON SHORTS": "shorts",
  "SUMMER CAMP SHIRT": "shirt",
  "OVERSIZED PUFFER JACKET": "puffer",
  "VINTAGE WASH HOODIE": "hoodie",
  "OVERSIZED ZIP JACKET": "zip-jacket",
  "SIGNATURE PULLOVER HOODIE": "hoodie",
  "SANDSTONE HOODIE": "hoodie",
  "NIGHT SHIFT ZIP HOODIE": "zip-hoodie",
  "CITY BOMBER JACKET": "bomber",
  "CLOUD PUFFER JACKET": "puffer",
  "TRANSIT ZIP JACKET": "zip-jacket",
  "BURGUNDY BOX CREWNECK": "crewneck",
  "COLLAR BUTTON SWEATSHIRT": "collar-sweat",
  "SKY ZIP HOODIE": "zip-hoodie",
  "CORD COLLAR JACKET": "collar-jacket",
  "RAGLAN ZIP POLO": "zip-polo",
  "BOX FIT COLOUR TEE": "tee",
};

type Product = (typeof products)[number];
const defaultColor = (p: Product): ColorName => ("color" in p ? (p.color as ColorName) : "Black");

const categories = [
  { title: "T-SHIRTS", count: "04 STYLES", href: "#t-shirts", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85" },
  { title: "HOODIES", count: "09 STYLES", href: "#hoodies", image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85" },
  { title: "PANTS", count: "03 STYLES", href: "#pants", image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=85" },
  { title: "SHIRTS", count: "04 STYLES", href: "#shirts", image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85" },
  { title: "SETS", count: "02 STYLES", href: "#sets", image: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=85" },
  { title: "JACKETS", count: "08 STYLES", href: "#jackets", image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85" },
];

const groups = [
  { id: "t-shirts", title: "T-SHIRTS", subtitle: "THE EVERYDAY ICON", items: [...products.slice(0, 3), products[33]] },
  { id: "hoodies", title: "HOODIES & SWEATSHIRTS", subtitle: "BUILT FOR THE LAYER", items: [...products.slice(3, 6), ...products.slice(22, 25), ...products.slice(28, 31)] },
  { id: "pants", title: "PANTS", subtitle: "YOUR DAILY ROTATION", items: products.slice(6, 9) },
  { id: "shirts", title: "SHIRTS", subtitle: "FROM EASY TO ELEVATED", items: [...products.slice(9, 12), products[32]] },
  { id: "sets", title: "SETS & JOGGERS", subtitle: "THE MATCHING EDIT", items: products.slice(12, 14) },
  { id: "jackets", title: "JACKETS", subtitle: "THE FINAL LAYER", items: [...products.slice(14, 16), ...products.slice(25, 28), products[31]] },
  { id: "streetwear", title: "CAIRO STREETWEAR", subtitle: "OVERSIZED / WIDE FIT / EVERYDAY", items: products.slice(18, 22) },
  { id: "summer", title: "SUMMER EDIT", subtitle: "MADE FOR SUNNY DAYS", items: products.slice(16, 18) },
];

// Free Unsplash photos of real people, used as preview imagery only.
const lookbook = [
  { id: "1564557287817-3785e38ec1f5", who: "MEN", label: "GREY HOODIE" },
  { id: "1508216310976-c518daae0cdc", who: "WOMEN", label: "HOODIE" },
  { id: "1578768079052-aa76e52ff62e", who: "MEN", label: "BROWN HOODIE" },
  { id: "1556347961-f9521a88cb8a", who: "WOMEN", label: "BLUE HOODIE" },
  { id: "1615397587950-3cbb55f95b77", who: "MEN", label: "WHITE HOODIE" },
  { id: "1526476148966-98bd039463ea", who: "WOMEN", label: "WHITE HOODIE" },
];

function ProductCard({ p, index, onSelect }: { p: (typeof products)[number]; index: number; onSelect: (p: (typeof products)[number]) => void }) {
  return (
    <article className="product product-clickable" role="button" tabIndex={0} aria-label={"Open " + p.name + " / اضغط لعرض المنتج"} onClick={() => onSelect(p)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(p); } }}>
      <div className="product-art"><img src={p.image} alt={p.name} /><span>{p.tag}</span><b className="click-here">CLICK HERE / اضغط هنا ↗</b><div className="product-number">M / {String(index + 1).padStart(2, "0")}</div></div>
      <div className="product-info"><div><h3>{p.name}</h3><p>{p.category}</p></div><strong>{p.price}</strong></div>
    </article>
  );
}

export default function Home() {
  const [selected, setSelected] = useState<(typeof products)[number] | null>(null);
  useEffect(() => {
    const targets = document.querySelectorAll(".intro, .featured-drop, .category-section, .campaign, .benefits, .film, .faq, .contact, .category-card, .product, .product-group");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });
    targets.forEach((target) => { target.classList.add("scroll-reveal"); observer.observe(target); });
    return () => observer.disconnect();
  }, []);
  const [size, setSize] = useState("M");
  const [color, setColor] = useState<ColorName>("Black");
  const [view, setView] = useState<"3d" | "photo">("3d");
  const [no3d, setNo3d] = useState(false);
  const unsupported = useCallback(() => setNo3d(true), []);
  const open = (item: Product) => { setSelected(item); setSize("M"); setColor(defaultColor(item)); setView("3d"); };
  const channel = process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_URL;
  return (
    <main>
      <div className="backdrop" aria-hidden="true"><i /><i /><i /><b>MAMLA 2027 · MAMLA 2027 · </b><b>FREE YOUR STYLE · FREE YOUR STYLE · </b></div>
      <div className="announcement">MAMLA 2027 — FREE YOUR STYLE · CAIRO, EGYPT</div>
      <header className="nav wrap">
        <a className="logo" href="#">MAMLA<span>®</span></a>
        <nav><a href="#categories">CATEGORIES</a><a href="#new-in">NEW IN</a><a href="#story">OUR STORY</a><a href="#films">CAMPAIGNS</a><a href="#contact">CONTACT</a></nav>
        <a className="bag" href="#new-in">SHOP COLLECTION <span>↗</span></a>
      </header>

      <section className="hero">
        <div className="hero-shade" />
        <div className="hero-copy wrap">
          <p className="eyebrow">CAIRO · NEW SEASON 2027</p>
          <h1>WEAR YOUR<br/><i>IDENTITY.</i></h1>
          <a className="button light" href="#new-in">DISCOVER THE DROP <span>↗</span></a>
        </div>
        <div className="hero-index">MAMLA® · CAIRO, EGYPT</div>
        <div className="hero-caption">DESIGNED TO MOVE WITH YOU</div>
      </section>

      <div className="ticker" aria-hidden="true"><div><p><span>NEW DROP</span><span>HOODIES</span><span>JACKETS</span><span>CAIRO STREETWEAR</span><span>MAMLA 2027</span></p><p><span>NEW DROP</span><span>HOODIES</span><span>JACKETS</span><span>CAIRO STREETWEAR</span><span>MAMLA 2027</span></p></div></div>

      <section className="featured-drop wrap" id="featured-drop">
        <div className="featured-model">
          <img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=90" alt="MAMLA streetwear model wearing a layered outfit" />
          <span className="featured-model-tag">MAMLA / EDITORIAL 001</span>
          <span className="featured-model-index">CAIRO · 2027</span>
        </div>
        <div className="featured-content">
          <p className="eyebrow">THE NEW MAMLA EXPERIENCE</p>
          <h2>BUILT FOR<br/><i>THE EVERYDAY.</i></h2>
          <p className="featured-description">A closer look at the layers, the fits, and the pieces that move with your day. Discover the latest streetwear rotation.</p>
          <div className="featured-colors"><span>AVAILABLE COLOUR STORIES</span><i className="featured-swatch swatch-dark" /><i className="featured-swatch swatch-stone" /><b>BLACK / STONE</b></div>
          <a className="button dark" href="#new-in">EXPLORE THE COLLECTION <span>↗</span></a>
          <div className="featured-picks">
            {[products[3], products[18], products[21], products[6]].map((p, i) => <button type="button" className="featured-pick" key={p.name + i} onClick={() => open(p)}>
              <img src={p.image} alt={p.name} />
              <span><b>{p.name}</b><small>{p.price}</small></span><em>↗</em>
            </button>)}
          </div>
        </div>
      </section>

      <section className="lookbook wrap" id="lookbook">
        <div className="section-head"><div><p className="eyebrow">ON REAL PEOPLE</p><h2>MEN &amp; WOMEN</h2></div><span>LOOKBOOK</span></div>
        <div className="lookbook-grid">{lookbook.map((l) => <figure key={l.id}>
          <img src={"https://images.unsplash.com/photo-" + l.id + "?auto=format&fit=crop&w=800&h=1067&q=85"} alt={l.who === "MEN" ? "Man wearing a " + l.label.toLowerCase() : "Woman wearing a " + l.label.toLowerCase()} loading="lazy" />
          <figcaption><b>{l.who}</b><span>{l.label}</span></figcaption>
        </figure>)}</div>
        <p className="notice">Style inspiration photos from Unsplash. They do not show MAMLA products.</p>
      </section>

      <section className="intro wrap" id="story">
        <p className="eyebrow">ROOTED IN CAIRO</p>
        <h2>LOCAL roots.<br/><span>GLOBAL attitude.</span></h2>
        <p className="intro-note">Everyday pieces. A distinct point of view.</p>
      </section>

      <section className="category-section wrap" id="categories">
        <div className="section-head"><div><p className="eyebrow">FIND YOUR FIT</p><h2>SHOP BY CATEGORY</h2></div><span>06 CATEGORIES</span></div>
        <div className="category-grid">{categories.map(c => <a className="category-card" href={c.href} key={c.title}><img src={c.image} alt="" /><span className="category-overlay" /><div><small>{c.count}</small><h3>{c.title}</h3><b>EXPLORE ↗</b></div></a>)}</div>
      </section>

      <section className="collection wrap" id="new-in">
        <div className="section-head"><div><p className="eyebrow">THE LATEST ROTATION</p><h2>NEW IN / ALL COLLECTION</h2></div><span>{products.length} PIECES</span></div>
        <div className="new-in-grid">{products.slice(0, 4).map((p, i) => <ProductCard p={p} index={i} key={p.name} onSelect={open} />)}</div>
        <div className="all-groups">{groups.map((g) => <section className="product-group" id={g.id} key={g.id}><div className="group-head"><div><p className="eyebrow">{g.subtitle}</p><h2>{g.title}</h2></div><a href="#contact">NEED HELP? ↗</a></div><div className="products">{g.items.map(p => <ProductCard p={p} index={products.indexOf(p)} key={p.name} onSelect={open} />)}</div></section>)}</div>
        <p className="notice">PREVIEW STORE · Product photos, availability, and prices are examples for the website preview. Final products and prices will be confirmed before launch.</p>
      </section>

      <section className="campaign"><div className="campaign-copy wrap"><p className="eyebrow">THE MAMLA UNIFORM</p><h2>YOUR CITY.<br/><i>YOUR PACE.</i></h2><p>Pieces that move with you, from the first coffee to the last plan.</p><a className="button light" href="#categories">EXPLORE THE EDIT ↗</a></div></section>

      <section className="benefits wrap"><div><span>01</span><h3>EVERYDAY COMFORT</h3><p>Relaxed fits and easy-to-style essentials.</p></div><div><span>02</span><h3>MADE TO MIX</h3><p>Build more outfits from fewer favourite pieces.</p></div><div><span>03</span><h3>HERE IN EGYPT</h3><p>A local brand concept with Cairo energy.</p></div></section>

      <section className="film" id="films"><div className="wrap film-inner"><div><p className="eyebrow">MAMLA MOTION PICTURES</p><h2>THE BRAND,<br/><i>IN MOTION.</i></h2><p>Campaign films, collection previews, and stories from our world.</p></div><a className="button outline" href={channel || "https://www.youtube.com"} target="_blank" rel="noreferrer">WATCH ON YOUTUBE ↗</a></div></section>

      <section className="faq wrap"><p className="eyebrow">GOOD TO KNOW</p><h2>THE QUICK DETAILS.</h2><div className="faq-grid"><div><h3>HOW DO I ORDER?</h3><p>Message us on WhatsApp with the product name and your preferred size. We’ll confirm availability and details.</p></div><div><h3>ARE THESE FINAL PRODUCTS?</h3><p>This is a preview catalogue. Product photos, prices, sizes, and stock will be updated with the final collection.</p></div><div><h3>DO YOU HAVE SIZE HELP?</h3><p>Contact us and we’ll help you choose a suitable size once the final size chart is added.</p></div><div><h3>WHERE ARE YOU BASED?</h3><p>MAMLA is a Cairo-based brand concept. Delivery information will be announced at launch.</p></div></div></section>

      <section className="contact wrap" id="contact"><div><p className="eyebrow">LET'S TALK</p><h2>LET'S FIND<br/><i>YOUR NEXT FIT.</i></h2></div><div className="contact-note"><p>Questions about a piece, sizes, or the upcoming collection? Talk to MAMLA.</p><a className="whatsapp-link" href="https://wa.me/201097118642" target="_blank" rel="noreferrer">WHATSAPP · +20 109 711 8642 ↗</a><span>CAIRO, EGYPT · EST. 2027</span></div></section>

      <footer className="footer wrap"><a className="logo" href="#">MAMLA<span>®</span></a><p>DEFINE YOUR ERA. © 2027 MAMLA</p><a href="#contact">CONTACT ↗</a></footer>

      {selected && <div className="product-modal-backdrop" role="presentation" onClick={() => setSelected(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-label={selected.name} onClick={(e) => e.stopPropagation()}><button className="modal-close" type="button" onClick={() => setSelected(null)} aria-label="Close">×</button><div className="model-stage">{view === "3d" && !no3d ? <ProductViewer kind={kinds[selected.name]} color={COLORS[color]} label={selected.name + " 3D model in " + color} onUnsupported={unsupported} /> : <img src={selected.image} alt={selected.name} />}<span className="model-stage-label">MAMLA / {view === "3d" && !no3d ? "3D PREVIEW · DRAG TO ROTATE" : "PRODUCT SHOT"}</span>{view === "3d" && !no3d && <span className="model-stage-color">{color.toUpperCase()} EDITION</span>}{!no3d && <button type="button" className="view-toggle" onClick={() => setView(view === "3d" ? "photo" : "3d")}>{view === "3d" ? "PHOTO / صورة" : "3D / موديل"}</button>}</div><div className="modal-details"><p className="eyebrow">MAMLA / PRODUCT DETAILS</p><h2>{selected.name}</h2><strong>{selected.price}</strong><p className="modal-label">CHOOSE SIZE</p><div className="choice-row">{["S","M","L","XL","XXL"].map(v => <button type="button" className={size===v?"choice active":"choice"} onClick={() => setSize(v)} key={v}>{v}</button>)}</div><p className="modal-label">CHOOSE COLOUR</p><div className="choice-row">{(Object.keys(COLORS) as ColorName[]).map(v => <button type="button" className={color===v?"choice active":"choice"} aria-pressed={color===v} onClick={() => { setColor(v); setView("3d"); }} key={v}><span className={"color-swatch swatch-" + v.toLowerCase()} />{v}</button>)}</div><a className="modal-order" href={"https://wa.me/201097118642?text=" + encodeURIComponent("Hello MAMLA, I want to order " + selected.name + " — Size: " + size + " — Colour: " + color + " — Price: " + selected.price)} target="_blank" rel="noreferrer">ORDER ON WHATSAPP ↗</a><small>Prices and stock are illustrative until the final collection is confirmed.</small></div></section></div>}
      <a className="whatsapp-float" href="https://wa.me/201097118642?text=Hello%20MAMLA%2C%20I%27d%20like%20to%20ask%20about%20the%20collection." target="_blank" rel="noreferrer" aria-label="Chat with MAMLA on WhatsApp"><span className="whatsapp-dot">↗</span><span>CHAT WITH US</span></a>
    </main>
  );
}
