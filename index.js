const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();

fs.mkdirSync("upload/images", { recursive: true });
fs.mkdirSync("upload/videos", { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "video") {
      cb(null, "upload/videos");
    } else {
      cb(null, "upload/images");
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  const allowedVideoTypes = ["video/mp4", "video/mpeg", "video/quicktime", "video/webm"];

  if (file.fieldname === "video") {
    if (allowedVideoTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Faqat video fayllar yuklang!"), false);
    }
  } else {
    if (allowedImageTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Faqat rasm fayllar yuklang!"), false);
    }
  }
};

const upload = multer({ storage, fileFilter });

app.use("/images", express.static("upload/images"));
app.use("/videos", express.static("upload/videos"));

app.post("/upload/images", upload.array("upload"), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: "Fayl yuklanmadi" });
  }

  const images = req.files.map(
    (file) => `http://localhost:3000/images/${file.filename}`
  );
  res.status(200).json({ data: images });
});

app.post("/upload/videos", upload.array("video"), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: "Fayl yuklanmadi" });
  }

  const videos = req.files.map(
    (file) => `http://localhost:3000/videos/${file.filename}`
  );
  res.status(200).json({ data: videos });
});

app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ error: err.message });
  }
  next();
});

app.listen(3000, () => {
  console.log("Ishladi");
});