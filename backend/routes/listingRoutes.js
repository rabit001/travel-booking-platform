const express = require("express");
const { getListings, getListingById, createListing } = require("../controllers/listingController");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
router.get("/", getListings);
router.get("/:id", getListingById);
router.post("/", protect, createListing);

module.exports = router;