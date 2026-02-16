const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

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

// Register Route – name, email, password
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim()) return res.status(400).json("Name is required");
    if (!email?.trim()) return res.status(400).json("Email is required");
    if (!password) return res.status(400).json("Password is required");

    const userExists = await User.findOne({ email: email.toLowerCase().trim() });
    if (userExists) return res.status(400).json("An account with this email already exists");

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });
    await newUser.save();
    const token = jwt.sign(
      { id: newUser._id, username: newUser.name },
      process.env.JWT_SECRET || "SECRET_KEY",
      { expiresIn: "1d" }
    );
    res.status(201).json({
      message: "Account created successfully",
      token,
      user: { username: newUser.name, id: newUser._id, avatar: newUser.avatar || "" },
    });
  } catch (err) {
    res.status(500).json(err.message || "Registration failed");
  }
});

// Login Route – email, password
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim()) return res.status(400).json("Email is required");
    if (!password) return res.status(400).json("Password is required");

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.status(400).json("Invalid email or password");

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json("Invalid email or password");

    const token = jwt.sign(
      { id: user._id, username: user.name },
      process.env.JWT_SECRET || "SECRET_KEY",
      { expiresIn: "1d" }
    );

    res.status(200).json({
      token,
      user: { username: user.name, id: user._id, avatar: user.avatar || "" },
    });
  } catch (err) {
    res.status(500).json(err.message || "Login failed");
  }
});

router.get("/allusers/:id", async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.params.id } })
      .select("name _id avatar")
      .lean();
    res.status(200).json(users.map((u) => ({ _id: u._id, username: u.name, avatar: u.avatar || "" })));
  } catch (err) {
    res.status(500).json(err);
  }
});

// Update profile (name, avatar URL) – protected
router.patch("/profile", verifyToken, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const update = {};
    if (typeof name === "string" && name.trim()) update.name = name.trim();
    if (typeof avatar === "string") update.avatar = avatar;
    if (Object.keys(update).length === 0) return res.status(400).json("Nothing to update");
    const updated = await User.findByIdAndUpdate(
      req.user.id,
      { $set: update },
      { new: true }
    ).select("name _id avatar");
    if (!updated) return res.status(404).json("User not found");
    res.status(200).json({
      user: { username: updated.name, id: updated._id, avatar: updated.avatar || "" },
    });
  } catch (err) {
    res.status(500).json(err.message || "Update failed");
  }
});

module.exports = router;