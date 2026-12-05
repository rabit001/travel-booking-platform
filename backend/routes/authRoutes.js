const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

// User login
router.post("/login", loginUser);

// User registration
router.post("/register", registerUser);

module.exports = router;
