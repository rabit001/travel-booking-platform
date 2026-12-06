const express = require("express");
const { getListings, getListingById, createListing , updateListing , deleteListing} = require("../controllers/listingController");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
router.get("/", getListings);
router.get("/:id", getListingById);
router.post("/", protect, createListing);
router.patch("/:id", protect, updateListing);
router.delete("/:id", protect, deleteListing);

module.exports = router;