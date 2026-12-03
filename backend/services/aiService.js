require("dotenv").config();

async function generateCaption(product, price, desc, lang) {
  try {
    let langText = "Bahasa Malaysia";
    if (lang === "EN") {
      langText = "English";
    }
    const prompt = "You are a Malaysian copywriter for online sellers. Write a short, catchy, selling Facebook caption. Product: " + product + ". Price: RM" + price + ". Description: " + desc + ". Language: " + langText + ". Add 3-5 relevant hashtags at the end. Make it friendly and urgent, not too long.";
    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + process.env.GEMINI_API_KEY;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await res.json();
    if (data.error) {
      console.log("Gemini error:", data.error.message);
      throw new Error(data.error.message);
    }
    return data.candidates[0].content.parts[0].text;
  } catch (err) {
    console.log("Gemini error, guna template:", err.message);
    if (lang === "BM") {
      return "HOT " + product + "\n\n" + desc + "\n\nHarga: RM" + price + "\n\nPM sekarang, stok terhad!\n\n#SellerHubAI";
    } else {
      return "HOT " + product + "\n\n" + desc + "\n\nPrice: RM" + price + "\n\nDM now, limited stock!\n\n#SellerHubAI";
    }
  }
}

module.exports = { generateCaption };