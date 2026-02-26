const express = require("express");
const fs = require("fs");
const multer = require("multer");
const path = require("path");

const app = express();

// Configurazioni EJS e cartelle pubbliche
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// Configurazione salvataggio immagini
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Rotta 1: Form di inserimento
app.get("/post", (req, res) => {
  res.render("form");
});

// Rotta 2: Salvataggio dati e immagine
app.post("/post", upload.single("immagine"), (req, res) => {
  const nuovoPost = {
    id: Date.now().toString(),
    titolo: req.body.titolo,
    descrizione: req.body.descrizione,
    immagine: "/uploads/" + req.file.filename,
    nomeOriginale: req.file.originalname
  };

  const dati = JSON.parse(fs.readFileSync("post.json", "utf-8"));
  dati.push(nuovoPost);
  fs.writeFileSync("post.json", JSON.stringify(dati, null, 2));

  res.redirect("/postGallery");
});

// Rotta 3: Galleria immagini
app.get("/postGallery", (req, res) => {
  const dati = JSON.parse(fs.readFileSync("post.json", "utf-8"));
  res.render("gallery", { posts: dati });
});

// Rotta 4: Singolo post
app.get("/post/:id", (req, res) => {
  const dati = JSON.parse(fs.readFileSync("post.json", "utf-8"));
  const postTrovato = dati.find(p => p.id === req.params.id);
  
  if (postTrovato) {
    res.render("single", { post: postTrovato });
  } else {
    res.status(404).send("Post non trovato");
  }
});

app.listen(3000, () => console.log("Server avviato su porta 3000"));