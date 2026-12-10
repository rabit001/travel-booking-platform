const express = require("express");

const {
    createReview,
    getListingReviews
} = require("../controllers/reviewController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createReview);
router.get("/:listingId", getListingReviews);

module.exports = router;