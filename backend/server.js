const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const crypto = require("crypto");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });
const HASH_DB_FILE = "fileDB.json";

// Ensure DB file exists
if (!fs.existsSync(HASH_DB_FILE)) {
  fs.writeFileSync(HASH_DB_FILE, JSON.stringify({}));
}

// Utility: Load & Save hashes
const loadHashes = () => JSON.parse(fs.readFileSync(HASH_DB_FILE));
const saveHashes = (hashes) =>
  fs.writeFileSync(HASH_DB_FILE, JSON.stringify(hashes, null, 2));

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const filePath = req.file.path;
    const fileBuffer = fs.readFileSync(filePath);

    // Compute hash
    const fileHash = crypto.createHash("sha256").update(fileBuffer).digest("hex");
    console.log("Generated hash:", fileHash);

    // Load current hashes
    const hashes = loadHashes();

    if (hashes[fileHash]) {
      // Duplicate found
      fs.unlinkSync(filePath);
      return res.json({ message: "Duplicate file detected. Skipped upload." });
    }

    // Not duplicate → Save hash + move file to unique folder
    hashes[fileHash] = {
      filename: req.file.originalname,
      savedAt: new Date().toISOString(),
    };
    saveHashes(hashes);

    const newPath = path.join("uploads", req.file.originalname);
    fs.renameSync(filePath, newPath);

    res.json({ message: "File uploaded successfully", savedAs: newPath });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/files", (req, res) => {
  const hashes = loadHashes();
  res.json(hashes);
});

app.listen(3001, () => console.log("✅ Backend running on port 3001"));

