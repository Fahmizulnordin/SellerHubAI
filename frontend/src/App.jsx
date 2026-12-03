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

  const loadSchedules = async () => { try { const r = await fetch("http://localhost:5000/api/posts/schedules"); setSchedules(await r.json()); } catch (e) {} };
  const loadPublished = async () => { try { const r = await fetch("http://localhost:5000/api/posts/published"); setPublished(await r.json()); } catch (e) {} };
  const loadProducts = async () => { try { const r = await fetch("http://localhost:5000/api/posts/products"); setProducts(await r.json()); } catch (e) {} };
  useEffect(() => { loadSchedules(); loadPublished(); loadProducts(); }, []);

  const generate = async () => {
    if (!product) { alert("Please enter product name first!"); return; }
    setCaption("AI is writing the best caption for you...");
    try {
      const res = await fetch("http://localhost:5000/api/posts/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product, price: price, desc: desc, lang: lang })
      });
      const data = await res.json(); setCaption(data.caption);
    } catch (e) { setCaption("Backend is not running."); }
  };

  const saveProduct = async () => {
    if (!product) { alert("Please enter product name first!"); return; }
    await fetch("http://localhost:5000/api/posts/products", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: product, price: price, desc: desc })
    });
    alert("Product saved!"); loadProducts();
  };

  const useProduct = (p) => { setProduct(p.name); setPrice(p.price); setDesc(p.desc); window.scrollTo(0, 0); };
  const deleteProduct = async (id) => {
  if (!confirm("Delete this product?")) return;
  await fetch("http://localhost:5000/api/posts/products/" + id, { method: "DELETE" });
  loadProducts();
};
  const schedulePost = async () => {
    if (!caption || !scheduleTime) { alert("Generate first & pick a date!"); return; }
    await fetch("http://localhost:5000/api/posts/schedule", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product: product, caption: caption, scheduleTime: scheduleTime, platform: platform })
    });
    alert("Scheduled!"); loadSchedules();
  };
  const publishNow = async () => {
    if (!caption) { alert("Generate first!"); return; }
    await fetch("http://localhost:5000/api/posts/publish", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product: product, caption: caption, platform: platform })
    });
    alert("Published!"); loadPublished();
  };

  const inputStyle = { width: "100%", padding: 12, borderRadius: 10, border: "1px solid #E5E7EB", outline: "none", fontSize: 14, boxSizing: "border-box" };
  const cardStyle = { background: "white", borderRadius: 16, padding: 20, boxShadow: "0 4px 20px rgba(0,0,0,0.06)", marginBottom: 20 };

  return (
    <div style={{ background: "#F8F9FB", minHeight: "100vh", fontFamily: "Segoe UI, Arial", paddingBottom: 40 }}>
      <div style={{ background: "#111827", color: "white", padding: "20px 0" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div><div style={{ fontSize: 24, fontWeight: 800 }}>SellerHub <span style={{ color: "#F59E0B" }}>AI</span></div><div style={{ fontSize: 13, color: "#9CA3AF" }}>Write once. Sell everywhere.</div></div>
          <div style={{ background: "#1F2937", padding: "6px 12px", borderRadius: 20, fontSize: 12 }}>✨ AI Gemini • FREE</div>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "20px auto", padding: "0 20px" }}>
        <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
          <div style={{ flex: 1, background: "white", borderRadius: 12, padding: 14, textAlign: "center", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}><div style={{ fontSize: 22, fontWeight: 800 }}>{products.length}</div><div style={{ fontSize: 12, color: "#6B7280" }}>Saved Products</div></div>
          <div style={{ flex: 1, background: "white", borderRadius: 12, padding: 14, textAlign: "center", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}><div style={{ fontSize: 22, fontWeight: 800 }}>{published.length}</div><div style={{ fontSize: 12, color: "#6B7280" }}>Published</div></div>
          <div style={{ flex: 1, background: "white", borderRadius: 12, padding: 14, textAlign: "center", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}><div style={{ fontSize: 22, fontWeight: 800 }}>{schedules.length}</div><div style={{ fontSize: 12, color: "#6B7280" }}>Scheduled</div></div>
        </div>

        <div style={cardStyle}>
          <h2 style={{ margin: "0 0 4px 0" }}>📦 Product Library</h2>
          <p style={{ color: "#6B7280", fontSize: 13, marginTop: 0 }}>Click Use to sell this product again without retyping.</p>
          {products.length === 0 && <p style={{ color: "#9CA3AF" }}>No products yet. Save your first product below.</p>}
          {products.map((p) => (
            <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#F9FAFB", padding: 12, borderRadius: 10, marginBottom: 8 }}>
              <div><b>{p.name}</b> <span style={{ background: "#FEF3C7", padding: "2px 8px", borderRadius: 20, fontSize: 12 }}>RM{p.price}</span><br /><span style={{ fontSize: 13, color: "#6B7280" }}>{p.desc}</span></div>
              <div style={{ display: "flex", gap: 8 }}>
  <button onClick={() => useProduct(p)} style={{ background: "#111827", color: "white", border: "none", padding: "8px 16px", borderRadius: 20, cursor: "pointer" }}>Use →</button>
  <button onClick={() => deleteProduct(p.id)} style={{ background: "#FEE2E2", color: "#DC2626", border: "none", padding: "8px 12px", borderRadius: 20, cursor: "pointer" }}>🗑️</button>
</div>
            </div>
          ))}
        </div>

        <div style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>✨ Create New Post</h2>
          <label style={{ fontSize: 13, fontWeight: 600 }}>Product Name</label><br />
          <input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="E.g: Premium Bawal Tudung" style={{ ...inputStyle, marginBottom: 12, marginTop: 4 }} /><br />
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}><label style={{ fontSize: 13, fontWeight: 600 }}>Price (RM)</label><br /><input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="29.90" style={{ ...inputStyle, marginTop: 4 }} /></div>
            <div style={{ flex: 1 }}><label style={{ fontSize: 13, fontWeight: 600 }}>Caption Language</label><br /><select value={lang} onChange={(e) => setLang(e.target.value)} style={{ ...inputStyle, marginTop: 4 }}><option value="BM">Bahasa Melayu</option><option value="EN">English</option></select></div>
          </div><br />
          <label style={{ fontSize: 13, fontWeight: 600 }}>What is great about this product?</label><br />
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="E.g: Cool fabric, easy to shape, not transparent..." rows={3} style={{ ...inputStyle, marginTop: 4 }} /><br /><br />
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={generate} style={{ flex: 2, background: "#111827", color: "white", border: "none", padding: 14, borderRadius: 12, cursor: "pointer", fontWeight: 700, fontSize: 15 }}>✨ Generate Caption With AI</button>
            <button onClick={saveProduct} style={{ flex: 1, background: "white", border: "1px solid #E5E7EB", padding: 14, borderRadius: 12, cursor: "pointer", fontWeight: 600 }}>💾 Save Product</button>
          </div>
        </div>

        {caption && (
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>👀 Preview - This Is How It Will Look On Facebook</h3>
            <div style={{ background: "#F9FAFB", padding: 16, borderRadius: 12, whiteSpace: "pre-line", lineHeight: 1.6 }}>{caption}</div>
            <button onClick={() => navigator.clipboard.writeText(caption)} style={{ marginTop: 12, background: "white", border: "1px solid #E5E7EB", padding: "10px 16px", borderRadius: 20, cursor: "pointer" }}>📋 Copy Caption</button>
            <hr style={{ border: "none", borderTop: "1px solid #F3F4F6", margin: "20px 0" }} />
            <h3 style={{ marginTop: 0 }}>🚀 Where To Post?</h3>
            <label style={{ fontSize: 13, fontWeight: 600 }}>Platform</label><br />
            <select value={platform} onChange={(e) => setPlatform(e.target.value)} style={{ ...inputStyle, marginTop: 4, marginBottom: 12 }}><option value="Facebook">Facebook</option><option value="Threads">Threads</option><option value="Instagram">Instagram</option></select>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={publishNow} style={{ flex: 1, background: "#F59E0B", color: "white", border: "none", padding: 12, borderRadius: 12, cursor: "pointer", fontWeight: 700 }}>Publish Now</button>
              <input type="datetime-local" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} style={{ flex: 1, ...inputStyle }} />
              <button onClick={schedulePost} style={{ background: "#10B981", color: "white", border: "none", padding: "12px 18px", borderRadius: 12, cursor: "pointer", fontWeight: 700 }}>Schedule</button>
            </div>
          </div>
        )}

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>📤 Post History</h3>
          <b>Published ({published.length})</b>
          {published.length === 0 && <p style={{ color: "#9CA3AF", fontSize: 13 }}>None yet.</p>}
          {published.map((s) => (<div key={s.id} style={{ background: "#FFFBEB", padding: 10, borderRadius: 10, margin: "8px 0", fontSize: 13 }}><b>{s.product}</b> • {s.platform} • {s.publishedAt}<br />{s.caption.substring(0, 100)}...</div>))}
          <br /><b>Scheduled ({schedules.length})</b>
          {schedules.length === 0 && <p style={{ color: "#9CA3AF", fontSize: 13 }}>None yet.</p>}
          {schedules.map((s) => (<div key={s.id} style={{ background: "#ECFDF5", padding: 10, borderRadius: 10, margin: "8px 0", fontSize: 13 }}><b>{s.product}</b> • {s.platform} • {s.scheduleTime}<br />{s.caption.substring(0, 100)}...</div>))}
        </div>
      </div>
    </div>
  );
}

export default App;