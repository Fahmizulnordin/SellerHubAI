require("dotenv").config();

async function generateCaption(product, price, desc, lang) {
  try {
    let langText = "Bahasa Malaysia";
    if (lang === "EN") {
      langText = "English";
    }
    const prompt = "You are a real Malaysian seller, not an AI. Write a Facebook selling post in " + lang + " for product: " + product + ", Price RM" + price + ", Details: " + desc + ". Rules: 1. Sound like a real human, casual and honest, like you are talking to a friend in WhatsApp. 2. DO NOT use AI phrases like 'Look at this beauty', 'Don't miss out', 'Must-have', 'Game changer', 'Elevate your', 'Discover the perfect'. 3. DO NOT use too many emojis, max 2-3 only, and only if natural. 4. Use short sentences, sometimes incomplete like humans talk. 5. If BM, use natural Manglish / Kelantan style if suitable, mix Malay + a bit English like real seller. Start with Salam or Hi, explain why you want to sell, condition honestly, price, and ask them to PM. 6. No bullet points, no bold **, no headings. Just a normal post like a human typed on phone. 7. Add 3-4 hashtags at the end, simple only.";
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