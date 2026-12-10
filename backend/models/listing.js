const mongoose = require("mongoose")

const geoPointSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ["Point"],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true,
            validate: {
                validator: function (value) {
                    return (
                        Array.isArray(value) &&
                        value.length === 2 &&
                        Number.isFinite(value[0]) &&
                        Number.isFinite(value[1]) &&
                        value[0] >= -180 &&
                        value[0] <= 180 &&
                        value[1] >= -90 &&
                        value[1] <= 90
                    );
                },
                message: "Coordinates must contain valid longitude and latitude"
            }
        }
    },
    { _id: false }
)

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
        type: geoPointSchema,
        default: undefined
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
        bookingLockVersion: {
            type: Number,
            default: 0,
            select: false
        },

        status: {
            type: String,
            enum: ["draft", "published", "inactive"],
            default: "draft"
        },
        averageRating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },

        reviewCount: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

listingSchema.index({
    "location.coordinates": "2dsphere"
});


const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;