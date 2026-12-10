
const mongoose = require("mongoose");
const Review = require("../models/review");
const Booking = require("../models/booking");
const Listing = require("../models/listing");

const updateListingRating = async (listingId, session) => {
    const result = await Review.aggregate([
        {
            $match: {
                listing: new mongoose.Types.ObjectId(listingId)
            }
        },
        {
            $group: {
                _id: "$listing",
                averageRating: { $avg: "$rating" },
                reviewCount: { $sum: 1 }
            }
        }
    ]).session(session);

    const ratingData = result[0] || {
        averageRating: 0,
        reviewCount: 0
    };

    await Listing.findByIdAndUpdate(
        listingId,
        {
            $set: {
                averageRating: Number(ratingData.averageRating.toFixed(2)),
                reviewCount: ratingData.reviewCount
            }
        },
        { session, runValidators: true }
    );
};

const createReview = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { bookingId, rating, comment } = req.body;

        if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Valid booking ID is required"
            });
        }

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be a whole number between 1 and 5"
            });
        }

        if (
            typeof comment !== "string" ||
            !comment.trim() ||
            comment.trim().length > 1000
        ) {
            return res.status(400).json({
                success: false,
                message: "Comment is required and must not exceed 1000 characters"
            });
        }

        let createdReview;

        await session.withTransaction(async () => {
            const booking = await Booking.findOne({
                _id: bookingId,
                guest: req.user._id
            }).session(session);

            if (!booking) {
                const error = new Error("Booking not found");
                error.statusCode = 404;
                throw error;
            }

            if (booking.status !== "completed") {
                const error = new Error(
                    "Only completed bookings can be reviewed"
                );
                error.statusCode = 400;
                throw error;
            }

            const existingReview = await Review.findOne({
                booking: booking._id
            }).session(session);

            if (existingReview) {
                const error = new Error(
                    "You have already reviewed this booking"
                );
                error.statusCode = 409;
                throw error;
            }

            const [review] = await Review.create(
                [{
                    listing: booking.listing,
                    booking: booking._id,
                    author: req.user._id,
                    rating,
                    comment: comment.trim()
                }],
                { session }
            );

            await updateListingRating(booking.listing, session);
            createdReview = review;
        });

        return res.status(201).json({
            success: true,
            message: "Review submitted successfully",
            review: createdReview
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this booking"
            });
        }

        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        console.error("Create review error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit review"
        });
    } finally {
        await session.endSession();
    }
};

const getListingReviews = async (req, res) => {
    try {
        const { listingId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(listingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID"
            });
        }

        const listing = await Listing.findById(listingId)
            .select("averageRating reviewCount");

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: "Listing not found"
            });
        }

        const reviews = await Review.find({ listing: listingId })
            .populate("author", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            averageRating: listing.averageRating,
            reviewCount: listing.reviewCount,
            reviews
        });

    } catch (error) {
        console.error("Fetch reviews error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch listing reviews"
        });
    }
};

module.exports = {
    createReview,
    getListingReviews
};
