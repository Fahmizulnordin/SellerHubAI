import { useState, useEffect } from "react";

function App() {
  const [product, setProduct] = useState("");
  const [price, setPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [caption, setCaption] = useState("");
  const [lang, setLang] = useState("BM");
  const [scheduleTime, setScheduleTime] = useState("");
  const [platform, setPlatform] = useState("Facebook");
  const [schedules, setSchedules] = useState([]);
  const [published, setPublished] = useState([]);
  const [products, setProducts] = useState([]);

  const loadSchedules = async () => {
    try { const res = await fetch("http://localhost:5000/api/posts/schedules"); setSchedules(await res.json()); } catch (e) {}
  };
  const loadPublished = async () => {
    try { const res = await fetch("http://localhost:5000/api/posts/published"); setPublished(await res.json()); } catch (e) {}
  };
  const loadProducts = async () => {
    try { const res = await fetch("http://localhost:5000/api/posts/products"); setProducts(await res.json()); } catch (e) {}
  };

  useEffect(() => { loadSchedules(); loadPublished(); loadProducts(); }, []);

  const generate = async () => {
    if (!product) { alert("Isi nama produk dulu!"); return; }
    setCaption("Tengah generate...");
    try {
      const res = await fetch("http://localhost:5000/api/posts/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product, price: price, desc: desc, lang: lang })
      });
      const data = await res.json(); setCaption(data.caption);
    } catch (e) { setCaption("Backend tak jalan."); }
  };

  const saveProduct = async () => {
    if (!product) { alert("Isi nama produk dulu!"); return; }
    try {
      await fetch("http://localhost:5000/api/posts/products", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: product, price: price, desc: desc })
      });
      alert("Produk dah simpan dalam Library!");
      loadProducts();
    } catch (e) { alert("Gagal simpan produk"); }
  };

  const useProduct = (p) => {
    setProduct(p.name); setPrice(p.price); setDesc(p.desc);
    window.scrollTo(0, 0);
  };

  const schedulePost = async () => {
    if (!caption || !scheduleTime) { alert("Generate caption dulu dan pilih tarikh/masa!"); return; }
    try {
      await fetch("http://localhost:5000/api/posts/schedule", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product, caption: caption, scheduleTime: scheduleTime, platform: platform })
      });
      alert("Dah schedule!"); loadSchedules();
    } catch (e) { alert("Gagal schedule"); }
  };

  const publishNow = async () => {
    if (!caption) { alert("Generate caption dulu!"); return; }
    try {
      await fetch("http://localhost:5000/api/posts/publish", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product, caption: caption, platform: platform })
      });
      alert("Dah publish ke folder!"); loadPublished();
    } catch (e) { alert("Gagal publish"); }
  };

  return (
    <div style={{ maxWidth: 700, margin: "30px auto", fontFamily: "Arial", padding: 20 }}>
      <h1>SellerHub AI</h1>
      <p>Tulis sekali, post merata.</p>

      <div style={{ background: "#FFF3CD", padding: 15, borderRadius: 10, marginBottom: 20 }}>
        <h2>Product Library ({products.length})</h2>
        {products.length === 0 && <p>Belum ada produk. Isi produk kat bawah, tekan Save Product.</p>}
        {products.map((p) => (
          <div key={p.id} style={{ background: "#fff", padding: 10, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div><b>{p.name}</b> - RM{p.price}<br /><span style={{ fontSize: 13 }}>{p.desc}</span></div>
            <button onClick={() => useProduct(p)} style={{ background: "#1877F2", color: "white", border: "none", padding: "8px 12px", borderRadius: 6, cursor: "pointer" }}>Guna</button>
          </div>
        ))}
      </div>

      <label>Nama Produk</label><br />
      <input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="Contoh: Tudung Bawal Premium" style={{ width: "100%", padding: 10, marginBottom: 10 }} /><br />

      <label>Harga (RM)</label><br />
      <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="29.90" style={{ width: "100%", padding: 10, marginBottom: 10 }} /><br />

      <label>Description Produk</label><br />
      <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Kain sejuk, tak jarang, senang bentuk..." rows={3} style={{ width: "100%", padding: 10, marginBottom: 10 }} /><br />

      <button onClick={saveProduct} style={{ background: "#FFC107", border: "none", padding: "10px 18px", borderRadius: 8, cursor: "pointer", marginBottom: 10, marginRight: 10 }}>
        Save Product Ke Library
      </button>

      <label>Bahasa</label><br />
      <select value={lang} onChange={(e) => setLang(e.target.value)} style={{ padding: 10, marginBottom: 10 }}>
        <option value="BM">Bahasa Malaysia</option>
        <option value="EN">English</option>
      </select><br />

      <button onClick={generate} style={{ background: "#1877F2", color: "white", border: "none", padding: "12px 20px", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>
        Generate Caption
      </button>

      {caption && (
        <div style={{ marginTop: 20, background: "#f5f5f5", padding: 15, borderRadius: 10, whiteSpace: "pre-line" }}>
          <h3>Preview Post:</h3>
          <p>{caption}</p>
          <button onClick={() => navigator.clipboard.writeText(caption)}>Copy Caption</button>
          <hr />
          <h3>Publish / Schedule:</h3>
          <label>Platform</label><br />
          <select value={platform} onChange={(e) => setPlatform(e.target.value)} style={{ padding: 10, marginBottom: 10 }}>
            <option value="Facebook">Facebook</option>
            <option value="Threads">Threads</option>
            <option value="Instagram">Instagram</option>
          </select><br />
          <button onClick={publishNow} style={{ background: "#FF5C00", color: "white", border: "none", padding: "10px 18px", borderRadius: 8, cursor: "pointer", marginRight: 10 }}>Publish Sekarang</button>
          <br /><br />
          <label>Tarikh & Masa</label><br />
          <input type="datetime-local" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} style={{ padding: 10, marginBottom: 10 }} /><br />
          <button onClick={schedulePost} style={{ background: "#00A400", color: "white", border: "none", padding: "10px 18px", borderRadius: 8, cursor: "pointer" }}>Schedule Post</button>
        </div>
      )}

      <div style={{ marginTop: 30 }}>
        <h2>Published Posts ({published.length}) - Folder Test</h2>
        {published.map((s) => (
          <div key={s.id} style={{ background: "#e6ffe6", border: "1px solid #00A400", padding: 12, borderRadius: 8, marginBottom: 10 }}>
            <b>{s.product}</b> - {s.platform} - {s.publishedAt}<br />
            <span style={{ fontSize: 13 }}>{s.caption.substring(0, 120)}...</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        <h2>Scheduled Posts ({schedules.length})</h2>
        {schedules.map((s) => (
          <div key={s.id} style={{ background: "#fff", border: "1px solid #ddd", padding: 12, borderRadius: 8, marginBottom: 10 }}>
            <b>{s.product}</b> - {s.platform} - {s.scheduleTime}<br />
            <span style={{ fontSize: 13 }}>{s.caption.substring(0, 120)}...</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;