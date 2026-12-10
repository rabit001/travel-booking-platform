const express = require("express");
const { createBooking ,getMyBookings, cancelBooking, checkAvailability } = require("../controllers/bookingController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createBooking);
router.get("/my", protect, getMyBookings);
router.patch("/:id/cancel", protect, cancelBooking);
router.get("/availability", protect, checkAvailability);
module.exports = router;