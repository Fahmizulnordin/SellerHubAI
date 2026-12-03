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
    const result = await generateCaption(product, price, desc, lang);
if (typeof result === "object") {
  res.json(result);
} else {
  res.json({ caption: result, captions: { Facebook: result, Threads: result, Instagram: result, WhatsApp: result } });
}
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

let published = [];

router.post("/publish", (req, res) => {
  const item = {
    id: Date.now(),
    product: req.body.product,
    caption: req.body.caption,
    platform: req.body.platform || "【entity-Facebook¦canonical_name=Facebook】",
    publishedAt: new Date().toLocaleString("en-MY"),
    status: "Published"
  };
  published.push(item);
  res.json({ success: true, item: item });
});

router.get("/published", (req, res) => {
  res.json(published);
});

let products = [];

router.post("/products", (req, res) => {
  const item = {
    id: Date.now(),
    name: req.body.name,
    price: req.body.price,
    desc: req.body.desc
  };
  products.push(item);
  res.json({ success: true, item: item });
});

router.get("/products", (req, res) => {
  res.json(products);
});

router.delete("/products/:id", (req, res) => {
  const id = Number(req.params.id);
  products = products.filter((p) => p.id !== id);
  res.json({ success: true });
});

router.delete("/schedules/:id", (req, res) => {
  const id = Number(req.params.id);
  schedules = schedules.filter((s) => s.id != id);
  res.json({ success: true });
});

module.exports = router;