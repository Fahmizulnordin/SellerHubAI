require("dotenv").config();

async function generateCaption(product, price, desc, lang) {
  try {
    let langText = "Bahasa Malaysia";
    if (lang === "EN") {
      langText = "English";
    }
    const prompt = "You are a real Malaysian seller, not an AI. Write 3 different selling posts for product: " + product + ", Price RM" + price + ", Details: " + desc + ", Language: " + lang + ". You MUST use the exact price RM" + price + ", do not change price. Rules: Sound like a real human, no AI phrases like 'Look at this beauty', 'Don't miss out', 'Must-have'. No bullet points, no bold. Return in this exact format: [FACEBOOK] ... your facebook version ... [THREADS] ... your threads version ... [WHATSAPP] ... your whatsapp version ... Facebook version: Longer, more formal and detailed, good for selling house/car, include price, condition, location if given, call to PM. Threads version: Short, casual, funny, 2-3 sentences only, like talking to friends. WhatsApp version: Very short, 1-2 sentences only for WhatsApp Status, must fit Status.";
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
       let fullText = data.candidates[0].content.parts[0].text;
let fb = fullText, th = fullText, wa = fullText;
if (fullText.includes("[FACEBOOK]")) {
  try {
    fb = fullText.split("[FACEBOOK]")[1].split("[THREADS]")[0].trim();
    th = fullText.split("[THREADS]")[1].split("[WHATSAPP]")[0].trim();
    wa = fullText.split("[WHATSAPP]")[1].trim();
  } catch (e) {}
}
return { caption: fb, captions: { Facebook: fb, Threads: th, Instagram: fb, WhatsApp: wa } }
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