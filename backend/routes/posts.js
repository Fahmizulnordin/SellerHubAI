const express = require("express");
const router = express.Router();
const { generateCaption } = require("../services/aiService");

let schedules = [];

router.post("/generate", async (req, res) => {
  try {
    const product = req.body.product;
    const price = req.body.price;
    const desc = req.body.desc;
    const lang = req.body.lang;
    const caption = await generateCaption(product, price, desc, lang);
    res.json({ caption: caption });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Gagal generate caption" });
  }
});

router.post("/schedule", (req, res) => {
  const item = {
    id: Date.now(),
    product: req.body.product,
    caption: req.body.caption,
    scheduleTime: req.body.scheduleTime,
    platform: req.body.platform || "Facebook",
    status: "Scheduled"
  };
  schedules.push(item);
  res.json({ success: true, item: item });
});

router.get("/schedules", (req, res) => {
  res.json(schedules);
});

module.exports = router;