const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser,
    getCurrentUser 
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");


// User login
router.post("/login", loginUser);

// User registration
router.post("/register", registerUser);

router.get("/me", protect, getCurrentUser);

module.exports = router;
