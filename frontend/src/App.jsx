import { useState, useEffect } from "react";

function App() {
  const [product, setProduct] = useState("");
  const [price, setPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [caption, setCaption] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [captions, setCaptions] = useState(null);
  const [activeTab, setActiveTab] = useState("Facebook");
  const [lang, setLang] = useState("BM");
  const [scheduleTime, setScheduleTime] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState(["Facebook"]);
  const [schedules, setSchedules] = useState([]);
  const [published, setPublished] = useState([]);
  const [products, setProducts] = useState([]);
  const [fbToken, setFbToken] = useState(localStorage.getItem("fbToken") || "");
const [fbPageId, setFbPageId] = useState(localStorage.getItem("fbPageId") || "");
const [threadsToken, setThreadsToken] = useState(localStorage.getItem("threadsToken") || "");
const [showConnect, setShowConnect] = useState(false);

  const loadSchedules = async () => { try { const r = await fetch("http://localhost:5000/api/posts/schedules"); setSchedules(await r.json()); } catch (e) {} };
const deleteSchedule = async (id) => {
  if (!confirm("Delete this schedule?")) return;
  try {
    await fetch("http://localhost:5000/api/posts/schedules/" + id, { method: "DELETE" });
  } catch (e) {}
  setSchedules(schedules.filter((s) => s.id !== id));
  loadSchedules();
};

const clearAllSchedules = async () => {
  if (!confirm("Clear ALL schedules?")) return;
  for (const s of schedules) {
    try { await fetch("http://localhost:5000/api/posts/schedules/" + s.id, { method: "DELETE" }); } catch (e) {}
  }
  setSchedules([]);
};
  const loadPublished = async () => { try { const r = await fetch("http://localhost:5000/api/posts/published"); setPublished(await r.json()); } catch (e) {} };
  const loadProducts = async () => { try { const r = await fetch("http://localhost:5000/api/posts/products"); setProducts(await r.json()); } catch (e) {} };
  const saveTokens = () => {
  localStorage.setItem("fbToken", fbToken);
  localStorage.setItem("fbPageId", fbPageId);
  localStorage.setItem("threadsToken", threadsToken);
  alert("Accounts Connected! Facebook Page + Threads dah link.");
  setShowConnect(false);
};
  useEffect(() => { loadSchedules(); loadPublished(); loadProducts(); }, []);

  const togglePlatform = (p) => {
    if (selectedPlatforms.includes(p)) setSelectedPlatforms(selectedPlatforms.filter((x) => x !== p));
    else setSelectedPlatforms([...selectedPlatforms, p]);
  };

  const handleImage = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => setImagePreview(reader.result);
  reader.readAsDataURL(file);
};
  const generate = async () => {
    if (!product) { alert("Please enter product name!"); return; }
    setCaption("AI is writing...");
    try {
      const res = await fetch("http://localhost:5000/api/posts/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product, price: price, desc: desc, lang: lang })
      });
      const data = await res.json();
     const newCaptions = data.captions || { Facebook: data.caption, Threads: data.caption, Instagram: data.caption, WhatsApp: data.caption };
setCaptions(newCaptions);
setCaption(newCaptions[activeTab] || data.caption);
// Jangan reset ke Facebook, biar kat tab yang sama
// setActiveTab("Facebook"); <-- buang / komen line ni
    } catch (e) { setCaption("Backend not running."); }
  };

  const saveProduct = async () => {
    if (!product) return;
    await fetch("http://localhost:5000/api/posts/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: product, price: price, desc: desc }) });
    alert("Product saved!"); loadProducts();
  };
  const deleteProduct = async (id) => {
    if (!confirm("Delete this product?")) return;
    await fetch("http://localhost:5000/api/posts/products/" + id, { method: "DELETE" }); loadProducts();
  };
  const useProduct = (p) => { setProduct(p.name); setPrice(p.price); setDesc(p.desc); };

  const schedulePost = async () => {
    if (!caption || !scheduleTime) { alert("Generate & pick date!"); return; }
    await fetch("http://localhost:5000/api/posts/schedule", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ product: product, caption: caption, scheduleTime: scheduleTime, platform: selectedPlatforms.join(", "), platforms: selectedPlatforms }) });
    alert("Scheduled to: " + selectedPlatforms.join(", ")); loadSchedules();
  };
  const publishNow = async () => {
  if (!caption) { alert("Generate first!"); return; }
  if (selectedPlatforms.length === 0) { alert("Tick at least 1 platform!"); return; }
  for (const plat of selectedPlatforms) {
    const capToUse = captions ? (captions[plat] || caption) : caption;
    if (plat === "WhatsApp") {
  window.open("https://web.whatsapp.com/", "_blank");
  try { await navigator.clipboard.writeText(capToUse); } catch (e) {}
  if (imagePreview) {
        const a = document.createElement("a");
        a.href = imagePreview;
        a.download = (product || "product") + ".jpg";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      window.open("https://web.whatsapp.com/", "_blank");
      alert("WhatsApp Ready! \n\n1. Gambar dah auto-download\n2. Caption dah auto-copy\n\nPergi WhatsApp Web tu -> Tekan Status -> Tekan + -> Pilih gambar yang baru download tu -> Tekan Paste untuk caption -> Post!");
      continue;
    } else {
      await fetch("http://localhost:5000/api/posts/publish", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product, caption: capToUse, platform: plat })
      });
    }
  }
  alert("Shared to: " + selectedPlatforms.join(", "));
  loadPublished();
};

  const inputStyle = { width: "100%", padding: 10, borderRadius: 8, border: "1px solid #E5E7EB", outline: "none", fontSize: 13, boxSizing: "border-box" };
  const cardStyle = { background: "white", borderRadius: 14, padding: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.05)" };

  return (
    <div style={{ background: "#F8F9FB", minHeight: "100vh", fontFamily: "Segoe UI, Arial" }}>
      <div style={{ background: "#111827", color: "white", padding: "12px 0" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 20, fontWeight: 800 }}>SellerHub <span style={{ color: "#F59E0B" }}>AI</span> <span style={{ fontSize: 12, fontWeight: 400, color: "#9CA3AF" }}>Write once. Sell everywhere.</span></div>
          <div style={{ fontSize: 12 }}>📦 {products.length} Products • 📤 {published.length} Published • 🕒 {schedules.length} Scheduled</div>
        </div>
      </div>
<div style={{ maxWidth: 1100, margin: "10px auto", padding: "0 16px", display: "flex", justifyContent: "flex-end" }}>
  <button onClick={() => setShowConnect(!showConnect)} style={{ background: showConnect ? "#FEE2E2" : "#111827", color: showConnect ? "#111827" : "white", border: "none", padding: "8px 14px", borderRadius: 20, cursor: "pointer", fontSize: 12 }}>
    {showConnect ? "✖️ Close" : "🔗 Connect Accounts"} {fbToken ? "• FB ✅" : ""} {threadsToken ? "• Threads ✅" : ""}
  </button>
</div>

{showConnect && (
  <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 16px" }}>
    <div style={{ background: "white", borderRadius: 14, padding: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
      <h3 style={{ margin: "0 0 10px 0" }}>🔗 Connect Your Accounts</h3>
      <p style={{ fontSize: 12, color: "#6B7280" }}>Paste token dari Facebook & Threads kat sini. Token simpan kat browser kau je, tak hantar ke mana-mana.</p>
      <label style={{ fontSize: 12, fontWeight: 600 }}>Facebook Page ID (BH Photography)</label>
      <input value={fbPageId} onChange={(e) => setFbPageId(e.target.value)} placeholder="Cth: 123456789" style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #E5E7EB", margin: "4px 0 8px 0", boxSizing: "border-box" }} />
      <label style={{ fontSize: 12, fontWeight: 600 }}>Facebook Page Access Token</label>
      <input value={fbToken} onChange={(e) => setFbToken(e.target.value)} placeholder="Paste token dari Meta Developers" style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #E5E7EB", margin: "4px 0 8px 0", boxSizing: "border-box" }} />
      <label style={{ fontSize: 12, fontWeight: 600 }}>Threads Access Token</label>
      <input value={threadsToken} onChange={(e) => setThreadsToken(e.target.value)} placeholder="Paste token Threads" style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #E5E7EB", margin: "4px 0 10px 0", boxSizing: "border-box" }} />
      <button onClick={saveTokens} style={{ background: "#10B981", color: "white", border: "none", padding: "10px 16px", borderRadius: 10, cursor: "pointer", fontWeight: 700 }}>Save & Connect</button>
    </div>
  </div>
)}
      <div style={{ maxWidth: 1100, margin: "14px auto", padding: "0 16px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, alignItems: "start" }}>
          <div>
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 8px 0" }}>📦 Product Library</h3>
              <div style={{ maxHeight: 140, overflowY: "auto" }}>
                {products.length === 0 && <p style={{ color: "#9CA3AF", fontSize: 13 }}>No products yet.</p>}
                {products.map((p) => (
                  <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#F9FAFB", padding: 8, borderRadius: 8, marginBottom: 6 }}>
                    <div style={{ fontSize: 13 }}><b>{p.name}</b> - RM{p.price}</div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => useProduct(p)} style={{ background: "#111827", color: "white", border: "none", padding: "6px 12px", borderRadius: 20, cursor: "pointer", fontSize: 12 }}>Use</button>
                      <button onClick={() => deleteProduct(p.id)} style={{ background: "#FEE2E2", border: "none", padding: "6px 10px", borderRadius: 20, cursor: "pointer" }}>🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ ...cardStyle, marginTop: 14 }}>
              <h3 style={{ margin: "0 0 10px 0" }}>✨ Create Post</h3>
              <label style={{ fontSize: 12, fontWeight: 600 }}>Product Name</label>
              <input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="E.g: Rumah Teres Shah Alam" style={{ ...inputStyle, margin: "4px 0 8px 0" }} />
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ flex: 1 }}><label style={{ fontSize: 12, fontWeight: 600 }}>Price (RM)</label><input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="450000" style={{ ...inputStyle, marginTop: 4 }} /></div>
                <div style={{ flex: 1 }}><label style={{ fontSize: 12, fontWeight: 600 }}>Caption Language</label><select value={lang} onChange={(e) => setLang(e.target.value)} style={{ ...inputStyle, marginTop: 4 }}><option value="BM">Bahasa Melayu</option><option value="EN">English</option></select></div>
              </div>
              <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginTop: 8 }}>What is great?</label>
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="4 bilik, dekat sekolah..." rows={2} style={{ ...inputStyle, marginTop: 4 }} />
              <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginTop: 8 }}>Product Photo</label>
<input type="file" accept="image/*" onChange={handleImage} style={{ marginTop: 4, fontSize: 12 }} />
{imagePreview && <img src={imagePreview} alt="preview" style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 10, marginTop: 8 }} />}
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <button onClick={generate} style={{ flex: 2, background: "#111827", color: "white", border: "none", padding: 12, borderRadius: 10, cursor: "pointer", fontWeight: 700 }}>✨ Generate With AI</button>
                <button onClick={saveProduct} style={{ flex: 1, background: "white", border: "1px solid #E5E7EB", padding: 12, borderRadius: 10, cursor: "pointer" }}>💾 Save</button>
              </div>
            </div>
          </div>

          <div>
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 8px 0" }}>👀 Preview</h3>
              {!caption && <p style={{ color: "#9CA3AF", fontSize: 13 }}>Generate first, preview will show here. No need to scroll.</p>}
              {caption && (
                <div>
                  <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                    {["Facebook", "Threads", "WhatsApp"].map((t) => (
                      <button key={t} onClick={() => { 
  if (captions) {
    const updated = { ...captions, [activeTab]: caption };
    setCaptions(updated);
    setActiveTab(t);
    setCaption(updated[t] || caption);
  } else {
    setActiveTab(t);
  }
}} style={{ background: activeTab === t ? "#111827" : "white", color: activeTab === t ? "white" : "#111827", border: "1px solid #E5E7EB", padding: "6px 12px", borderRadius: 20, cursor: "pointer", fontSize: 12 }}>{t === "Facebook" ? "📘 Facebook" : t === "Threads" ? "🧵 Threads" : "💬 WhatsApp"}</button>
                    ))}
                  </div>
                  <textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={6} style={{ width: "100%", background: "#F9FAFB", padding: 12, borderRadius: 10, fontSize: 13, lineHeight: 1.5, border: "1px solid #E5E7EB", outline: "none", boxSizing: "border-box" }} />
<p style={{ fontSize: 11, color: "#6B7280" }}>Boleh edit terus kat sini kalau ayat AI tak kena. Taip je ayat kau sendiri.</p>
                  <button onClick={() => navigator.clipboard.writeText(caption)} style={{ marginTop: 8, background: "white", border: "1px solid #E5E7EB", padding: "6px 12px", borderRadius: 20, cursor: "pointer", fontSize: 12 }}>📋 Copy Caption</button>
                  <button onClick={generate} style={{ marginLeft: 6, background: "#111827", color: "white", border: "none", padding: "6px 12px", borderRadius: 20, cursor: "pointer", fontSize: 12 }}>🔄 Generate Balik</button>
                </div>
              )}

              <h3 style={{ margin: "14px 0 8px 0" }}>🚀 Where To Share? Tick All</h3>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {["Facebook", "Threads", "Instagram", "WhatsApp"].map((p) => (
                  <label key={p} style={{ background: selectedPlatforms.includes(p) ? "#111827" : "white", color: selectedPlatforms.includes(p) ? "white" : "#111827", border: "1px solid #E5E7EB", padding: "7px 12px", borderRadius: 20, cursor: "pointer", fontSize: 12 }}>
                    <input type="checkbox" checked={selectedPlatforms.includes(p)} onChange={() => togglePlatform(p)} style={{ marginRight: 5 }} />
                    {p === "Facebook" ? "📘 FB Page" : p === "Threads" ? "🧵 Threads" : p === "Instagram" ? "📸 IG" : "💬 WhatsApp"}
                  </label>
                ))}
              </div>
              <p style={{ fontSize: 11, color: "#6B7280" }}>FB = Your Page (not Group). WhatsApp = Open WA with caption for Status.</p>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={publishNow} style={{ flex: 1, background: "#F59E0B", color: "white", border: "none", padding: 11, borderRadius: 10, cursor: "pointer", fontWeight: 700 }}>Publish Now</button>
                <input type="datetime-local" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} style={{ flex: 1, ...inputStyle }} />
                <button onClick={schedulePost} style={{ background: "#10B981", color: "white", border: "none", padding: "11px 14px", borderRadius: 10, cursor: "pointer", fontWeight: 700 }}>Schedule</button>
              </div>
            </div>

            <div style={{ ...cardStyle, marginTop: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
  <h3 style={{ margin: 0, fontSize: 14 }}>📤 History - Published ({published.length}) • Scheduled ({schedules.length})</h3>
  {schedules.length > 0 && <button onClick={clearAllSchedules} style={{ background: "#FEE2E2", border: "none", padding: "4px 10px", borderRadius: 20, cursor: "pointer", fontSize: 11 }}>Clear All Schedules</button>}
</div>
              <div style={{ maxHeight: 120, overflowY: "auto", fontSize: 12 }}>
                {published.map((s) => (<div key={s.id} style={{ background: "#FFFBEB", padding: 8, borderRadius: 8, marginBottom: 6 }}><b>{s.product}</b> • {s.platform} • Published</div>))}
                {schedules.map((s) => (
  <div key={s.id} style={{ background: "#ECFDF5", padding: 8, borderRadius: 8, marginBottom: 6, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <div><b>{s.product}</b> • {s.platform} • {s.scheduleTime}</div>
    <button onClick={() => deleteSchedule(s.id)} style={{ background: "#FEE2E2", border: "none", padding: "4px 8px", borderRadius: 20, cursor: "pointer" }}>❌</button>
  </div>
))}
                {published.length === 0 && schedules.length === 0 && <p style={{ color: "#9CA3AF" }}>No history yet.</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;