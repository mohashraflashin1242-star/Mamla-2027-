const products = [
  { name: "FORM OVERSIZED TEE", category: "ESSENTIALS", price: "EGP 890", tag: "NEW DROP", tone: "sand" },
  { name: "STRUCTURE HOODIE", category: "STREET UNIFORM", price: "EGP 1,650", tag: "BESTSELLER", tone: "stone" },
  { name: "DAILY RELAXED TROUSER", category: "BOTTOMS", price: "EGP 1,290", tag: "2027 EDITION", tone: "charcoal" },
];

export default function Home() {
  const channel = process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_URL;
  return (
    <main>
      <div className="announcement">MAMLA 2027 — THE NEW STANDARD OF EVERYDAY</div>
      <header className="nav wrap">
        <a className="logo" href="#">MAMLA<span>®</span></a>
        <nav><a href="#collection">COLLECTION</a><a href="#story">OUR WORLD</a><a href="#films">FILMS</a></nav>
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
        <div className="section-head"><div><p className="eyebrow">THE FIRST RELEASE</p><h2>SELECTED PIECES</h2></div><span>01 — 03</span></div>
        <div className="products">
          {products.map((p) => <article className="product" key={p.name}>
            <div className={`product-art ${p.tone}`}><span>{p.tag}</span><div className="art-mark">M.</div><small>PRODUCT IMAGE<br/>PLACEHOLDER</small></div>
            <div className="product-info"><div><h3>{p.name}</h3><p>{p.category}</p></div><strong>{p.price}</strong></div>
          </article>)}
        </div>
        <p className="notice">Preview products only — replace names, prices, and images with your real inventory before accepting orders.</p>
      </section>

      <section className="film" id="films">
        <div className="wrap film-inner"><div><p className="eyebrow">MAMLA MOTION PICTURES</p><h2>THE BRAND,<br/><i>IN MOTION.</i></h2><p>Campaign films, collections, and stories from our world.</p></div>
          <a className="button outline" href={channel || "https://www.youtube.com"} target="_blank" rel="noreferrer">WATCH ON YOUTUBE ↗</a>
        </div>
      </section>

      <footer className="footer wrap"><a className="logo" href="#">MAMLA<span>®</span></a><p>DEFINE YOUR ERA. © 2027 MAMLA</p><a href="mailto:hello@mamla.example">CONTACT ↗</a></footer>
    </main>
  );
}
