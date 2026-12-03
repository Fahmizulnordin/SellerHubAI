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

  const loadSchedules = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/posts/schedules");
      const data = await res.json();
      setSchedules(data);
    } catch (e) {}
  };

  useEffect(() => { loadSchedules(); }, []);

  const generate = async () => {
    if (!product) {
      alert("Isi nama produk dulu!");
      return;
    }
    setCaption("Tengah generate...");
    try {
      const res = await fetch("http://localhost:5000/api/posts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product, price: price, desc: desc, lang: lang })
      });
      const data = await res.json();
      setCaption(data.caption);
    } catch (e) {
      setCaption("Backend tak jalan. Pastikan node app.js dah run kat port 5000.");
    }
  };

  const schedulePost = async () => {
    if (!caption || !scheduleTime) {
      alert("Generate caption dulu dan pilih tarikh/masa!");
      return;
    }
    try {
      await fetch("http://localhost:5000/api/posts/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product, caption: caption, scheduleTime: scheduleTime, platform: platform })
      });
      alert("Dah schedule!");
      loadSchedules();
    } catch (e) {
      alert("Gagal schedule");
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: "30px auto", fontFamily: "Arial", padding: 20 }}>
      <h1>SellerHub AI</h1>
      <p>Tulis sekali, post merata.</p>

      <label>Nama Produk</label><br />
      <input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="Contoh: Tudung Bawal Premium" style={{ width: "100%", padding: 10, marginBottom: 10 }} /><br />

      <label>Harga (RM)</label><br />
      <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="29.90" style={{ width: "100%", padding: 10, marginBottom: 10 }} /><br />

      <label>Description Produk</label><br />
      <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Kain sejuk, tak jarang, senang bentuk..." rows={3} style={{ width: "100%", padding: 10, marginBottom: 10 }} /><br />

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
          <h3>Schedule Post:</h3>
          <label>Platform</label><br />
          <select value={platform} onChange={(e) => setPlatform(e.target.value)} style={{ padding: 10, marginBottom: 10 }}>
            <option value="Facebook">Facebook</option>
            <option value="Threads">Threads</option>
            <option value="Instagram">Instagram</option>
          </select><br />
          <label>Tarikh & Masa</label><br />
          <input type="datetime-local" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} style={{ padding: 10, marginBottom: 10 }} /><br />
          <button onClick={schedulePost} style={{ background: "#00A400", color: "white", border: "none", padding: "10px 18px", borderRadius: 8, cursor: "pointer" }}>
            Schedule Post
          </button>
        </div>
      )}

      <div style={{ marginTop: 30 }}>
        <h2>Scheduled Posts ({schedules.length})</h2>
        {schedules.length === 0 && <p>Belum ada post yang di-schedule.</p>}
        {schedules.map((s) => (
          <div key={s.id} style={{ background: "#fff", border: "1px solid #ddd", padding: 12, borderRadius: 8, marginBottom: 10 }}>
            <b>{s.product}</b> - {s.platform} - {s.scheduleTime}<br />
            <span style={{ fontSize: 13, color: "#555" }}>{s.caption.substring(0, 120)}...</span><br />
            <span style={{ fontSize: 12, background: "#ffeeba", padding: "2px 8px", borderRadius: 10 }}>{s.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;