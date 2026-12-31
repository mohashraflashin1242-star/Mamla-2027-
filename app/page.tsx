const products = [
  { name: "CORE OVERSIZED TEE", category: "T-SHIRTS", price: "EGP 790", tag: "NEW DROP", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85" },
  { name: "SIGNATURE HEAVY HOODIE", category: "HOODIES", price: "EGP 1,590", tag: "BESTSELLER", image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85" },
  { name: "RELAXED FIT TROUSERS", category: "PANTS", price: "EGP 1,190", tag: "2027 EDITION", image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1000&q=85" },
  { name: "EVERYDAY ZIP HOODIE", category: "HOODIES", price: "EGP 1,690", tag: "COMING SOON", image: "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1000&q=85" },
  { name: "MAMLA STUDIO TEE", category: "T-SHIRTS", price: "EGP 850", tag: "ESSENTIAL", image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=85" },
  { name: "WIDE LEG DAILY PANTS", category: "PANTS", price: "EGP 1,250", tag: "NEW DROP", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=85" },
];

export default function Home() {
  const channel = process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_URL;
  return (
    <main>
      <div className="announcement">MAMLA 2027 — THE NEW STANDARD OF EVERYDAY</div>
      <header className="nav wrap">
        <a className="logo" href="#">MAMLA<span>®</span></a>
        <nav><a href="#collection">COLLECTION</a><a href="#story">OUR WORLD</a><a href="#films">FILMS</a><a href="#contact">CONTACT</a></nav>
        <a className="bag" href="#collection">SHOP THE DROP <span>↗</span></a>
      </header>

      <section className="hero">
        <div className="hero-shade" />
        <div className="hero-copy wrap">
          <p className="eyebrow">CHAPTER 001 / 2027</p>
          <h1>DEFINE<br/><i>YOUR ERA.</i></h1>
          <p className="hero-sub">A new perspective on everyday uniform.<br/>Made to move. Designed to stay.</p>
          <a className="button light" href="#collection">DISCOVER THE COLLECTION <span>↗</span></a>
        </div>
        <div className="hero-index">CAIRO · EST. 2027</div>
      </section>

      <section className="intro wrap" id="story">
        <p className="eyebrow">NOT JUST WHAT YOU WEAR</p>
        <h2>Less noise.<br/><span>More identity.</span></h2>
        <p className="intro-note">MAMLA is a contemporary clothing label built around confident simplicity, thoughtful details, and the freedom to define your own uniform.</p>
      </section>

      <section className="collection wrap" id="collection">
        <div className="section-head"><div><p className="eyebrow">THE FIRST RELEASE</p><h2>THE COLLECTION</h2></div><span>01 — 06</span></div>
        <div className="category-links"><a href="#hoodies">HOODIES</a><a href="#tees">T-SHIRTS</a><a href="#pants">PANTS</a></div>
        <div className="products">
          {products.map((p, i) => <article className="product" key={p.name} id={i === 0 ? "tees" : i === 1 || i === 3 ? "hoodies" : i === 2 ? "pants" : undefined}>
            <div className="product-art"><img src={p.image} alt={p.name} /><span>{p.tag}</span><div className="product-number">M / 0{i + 1}</div></div>
            <div className="product-info"><div><h3>{p.name}</h3><p>{p.category}</p></div><strong>{p.price}</strong></div>
            <a className="product-link" href="#contact">ENQUIRE ABOUT THIS PIECE ↗</a>
          </article>)}
        </div>
        <p className="notice">DEMO COLLECTION · Sample styles, photos, and prices for preview only. Actual stock and prices will be confirmed before launch.</p>
      </section>

      <section className="film" id="films">
        <div className="wrap film-inner"><div><p className="eyebrow">MAMLA MOTION PICTURES</p><h2>THE BRAND,<br/><i>IN MOTION.</i></h2><p>Campaign films, collections, and stories from our world.</p></div>
          <a className="button outline" href={channel || "https://www.youtube.com"} target="_blank" rel="noreferrer">WATCH ON YOUTUBE ↗</a>
        </div>
      </section>

      <section className="contact wrap" id="contact">
        <div><p className="eyebrow">LET'S TALK</p><h2>YOUR NEXT<br/><i>EVERYDAY PIECE.</i></h2></div>
        <div className="contact-note"><p>For product questions and orders, get in touch with MAMLA.</p><a className="whatsapp-link" href="https://wa.me/201097118642" target="_blank" rel="noreferrer">WHATSAPP · +20 109 711 8642 ↗</a><span>CAIRO, EGYPT · EST. 2027</span></div>
      </section>

      <footer className="footer wrap"><a className="logo" href="#">MAMLA<span>®</span></a><p>DEFINE YOUR ERA. © 2027 MAMLA</p><a href="#contact">CONTACT ↗</a></footer>
    </main>
  );
}