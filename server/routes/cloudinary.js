const router = require('express').Router();
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');
const jwt = require('jsonwebtoken');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json("Access denied");
  jwt.verify(token, process.env.JWT_SECRET || "SECRET_KEY", (err, decoded) => {
    if (err) return res.status(401).json("Invalid or expired token");
    req.user = decoded;
    next();
  });
};

// Upload profile photo to Cloudinary (protected)
router.post("/upload-photo", verifyToken, upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json("No file uploaded");
    const b64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    const result = await cloudinary.uploader.upload(b64, {
      folder: "chat-app-profiles",
      resource_type: "image",
    });
    res.status(200).json({ url: result.secure_url });
  } catch (err) {
    res.status(500).json(err.message || "Upload failed");
  }
});

module.exports = router;
