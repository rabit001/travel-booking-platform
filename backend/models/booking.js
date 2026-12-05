const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        listing: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Listing",
            required: true
        },

        guest: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        checkIn: {
            type: Date,
            required: true
        },

        checkOut: {
            type: Date,
            required: true,
            validate: {
                validator: function (value) {
                    return !this.checkIn || value > this.checkIn;
                },
                message: "Check-out must be after check-in"
            }
        },

        guestsCount: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: "Guest count must be a whole number"
            }
        },

        pricePerNight: {
            type: Number,
            required: true,
            min: 0
        },

        numberOfNights: {
            type: Number,
            required: true,
            min: 1
        },

        totalPrice: {
            type: Number,
            required: true,
            min: 0
        },

        currency: {
            type: String,
            default: "INR"
        },

        status: {
            type: String,
            enum: ["confirmed", "cancelled", "completed"],
            default: "confirmed"
        }
    },
    {
        timestamps: true
    }
);

// Helps find bookings for a listing
bookingSchema.index({
    listing: 1,
    status: 1,
    checkIn: 1,
    checkOut: 1
});

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;