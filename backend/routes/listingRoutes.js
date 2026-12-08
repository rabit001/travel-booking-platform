const express = require("express");
const { getListings, getListingById, createListing , updateListing , deleteListing, getMyListings} = require("../controllers/listingController");

const router = express.Router();

const { protect ,requireHost  } = require("../middleware/authMiddleware");
router.get("/", getListings);
router.get("/my-listings", protect, requireHost, getMyListings);
router.get("/:id", getListingById);

router.post("/", protect,requireHost, createListing );
router.patch("/:id", protect, requireHost, updateListing);
router.delete("/:id", protect, requireHost,deleteListing);


module.exports = router;