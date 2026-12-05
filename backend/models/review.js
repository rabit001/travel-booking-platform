const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        listing: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Listing",
            required: true
        },

        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            required: true
        },

        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
            validate: {
                validator: Number.isInteger,
                message: "Rating must be a whole number"
            }
        },

        comment: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        }
    },
    {
        timestamps: true
    }
);

// One review per booking
reviewSchema.index(
    { booking: 1 },
    { unique: true }
);

// Helps fetch reviews of a listing
reviewSchema.index({
    listing: 1,
    createdAt: -1
});

const Review = mongoose.model("Review", reviewSchema);

module.exports = Review;