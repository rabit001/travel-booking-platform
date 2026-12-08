const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser,
    getCurrentUser,
    becomeHost
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");


// User login
router.post("/login", loginUser);

// User registration
router.post("/register", registerUser);

router.get("/me", protect, getCurrentUser);

router.post("/become-host", protect, becomeHost);

module.exports = router;
