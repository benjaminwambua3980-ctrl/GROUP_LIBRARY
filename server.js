// ================= IMPORTS =================
const express = require("express");
const mysql = require("mysql");
const bodyParser = require("body-parser");
const multer = require("multer");

// ================= APP SETUP =================
const app = express(); // ⚠️ must come before app.use()
app.set("view engine", "ejs");
app.set("views", __dirname + "/views");
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.urlencoded({ extended: true }));

// ================= DATABASE =================
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "library_db"
});

db.connect(err => {
  if (err) throw err;
  console.log("Connected to database");
});

// ================= IMAGE UPLOAD =================
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage });

// ================= ROUTES =================

// ======= HOME =======
app.get("/", (req, res) => {
  res.render("home"); // render your existing home page
});

// ======= ABOUT =======
app.get("/about", (req, res) => {
  res.render("about");
});

// ======= CATALOGUE (Grade 11) =======
app.get("/catalogue", (req, res) => {
  db.query("SELECT * FROM books WHERE grade = '11'", (err, results) => {
    if (err) throw err;

    res.render("grade", {
      books: results,
      grade: "Library Store",
      isCatalogue: true
    });
  });
});
 
// ======= LOGIN =======
app.get("/login", (req, res) => {
  res.render("login", { error: null });
});

// ======= GRADE NAVIGATION =======
app.get("/grade/:num", (req, res) => {
  const grade = req.params.num;

  db.query("SELECT * FROM books WHERE grade = ?", [grade], (err, results) => {
    if (err) throw err;

    res.render("grade", {
      books: results,
      grade: grade,
      isCatalogue: false
    });
  });
});

// ======= ADD BOOK =======
app.post("/add", upload.single("image"), (req, res) => {
  let { title, topic, publisher, author, year, copies, grade } = req.body;
  const image = req.file ? req.file.filename : "";
  if (!grade) grade = "11";

  db.query("INSERT INTO books SET ?", {
    title,
    topic,
    publisher,
    author,
    year_published: year,
    copies,
    grade,
    image
  }, (err) => {
    if (err) throw err;
    res.redirect("/catalogue");
  });
});

// ======= SEARCH =======
app.get("/search", (req, res) => {
  const searchQuery = req.query.query;
  if (!searchQuery) return res.redirect("/");

  const sql = `
    SELECT * FROM books
    WHERE title LIKE ? OR author LIKE ? OR topic LIKE ?
  `;
  const searchParam = `%${searchQuery}%`;

  db.query(sql, [searchParam, searchParam, searchParam], (err, results) => {
    if (err) throw err;

    res.render("grade", {
      books: results,
      grade: `Search results for "${searchQuery}"`,
      isCatalogue: false
    });
  });
});

// ================= SERVER =================
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});