const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/posts", require("./routes/posts"));

app.get("/", (req, res) => {
  res.send("SellerHub Backend Running");
});

app.listen(5000, () => {
  console.log("Server running at port 5000");
});