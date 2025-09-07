const express = require("express");
const fs = require("fs");
const path = require("path");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const DATA_FILE = path.join(__dirname, "posts.json");

app.use(cors());
app.use(bodyParser.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

// get posts
app.get("/api/posts", (req, res) => {
  fs.readFile(DATA_FILE, "utf8", (err, data) => {
    if (err) return res.status(500).json({ error: "Unable to read posts" });
    try {
      const posts = JSON.parse(data);
      res.json(posts);
    } catch (e) {
      res.status(500).json({ error: "Malformed posts file" });
    }
  });
});

// create post (no delete endpoint)
app.post("/api/posts", (req, res) => {
  const { title, author, content } = req.body;
  if (!title || !content || !author) return res.status(400).json({ error: "Missing fields" });

  fs.readFile(DATA_FILE, "utf8", (err, data) => {
    if (err) return res.status(500).json({ error: "Unable to read posts" });
    let posts = [];
    try { posts = JSON.parse(data); } catch (e) { posts = []; }

    const id = posts.length ? Math.max(...posts.map(p => p.id)) + 1 : 1;
    const date = new Date().toISOString().split("T")[0];
    const newPost = { id, title, author, content, date };
    posts.unshift(newPost);

    fs.writeFile(DATA_FILE, JSON.stringify(posts, null, 2), (err) => {
      if (err) return res.status(500).json({ error: "Unable to save post" });
      res.json(newPost);
    });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));