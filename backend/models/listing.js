const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
    {
        host: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        propertyType: {
            type: String,
            enum: ["apartment", "house", "villa", "cabin", "other"],
            required: true
        },

        location: {
            address: {
                type: String,
                required: true
            },
            city: {
                type: String,
                required: true
            },
            country: {
                type: String,
                required: true
            },
            coordinates: {
                type: {
                    type: String,
                    enum: ["Point"],
                    default: "Point"
                },
                coordinates: {
                    type: [Number],
                    validate: {
                        validator: function (value) {
                            return value.length === 2;
                        },
                        message: "Coordinates must contain longitude and latitude"
                    }
                }
            }
        },

        pricePerNight: {
            type: Number,
            required: true,
            min: 0
        },

        currency: {
            type: String,
            default: "INR"
        },

        maxGuests: {
            type: Number,
            required: true,
            min: 1
        },

        bedrooms: {
            type: Number,
            min: 0,
            default: 1
        },

        beds: {
            type: Number,
            min: 1,
            default: 1
        },

        bathrooms: {
            type: Number,
            min: 0,
            default: 1
        },

        amenities: {
            type: [String],
            default: []
        },

        images: [
            {
                url: {
                    type: String,
                    required: true
                },
                storageKey: String
            }
        ],

        status: {
            type: String,
            enum: ["draft", "published", "inactive"],
            default: "draft"
        }
    },
    {
        timestamps: true
    }
);

// Index for location-based queries
listingSchema.index({
    "location.coordinates": "2dsphere"
});

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;