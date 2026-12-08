const Listing = require("../models/listing");

// Escape special regex characters in city names
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const getListings = async (req, res) => {
    try {
        const {
            city,
            propertyType,
            guests,
            minPrice,
            maxPrice,
            page = "1",
            limit = "12"
        } = req.query;

        // Only published listings are visible publicly
        const filter = {
            status: "published"
        };

        // Filter by city
        if (city !== undefined) {
            if (typeof city !== "string" || !city.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid city"
                });
            }

            filter["location.city"] = {
                $regex: `^${escapeRegex(city.trim())}$`,
                $options: "i"
            };
        }

        // Filter by property type
        if (propertyType !== undefined) {
            const allowedTypes =
                Listing.schema.path("propertyType").enumValues;

            if (
                typeof propertyType !== "string" ||
                !allowedTypes.includes(propertyType)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid property type"
                });
            }

            filter.propertyType = propertyType;
        }

        // Filter by minimum guest capacity
        if (guests !== undefined) {
            const guestCount = Number(guests);

            if (!Number.isInteger(guestCount) || guestCount < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Guests must be a positive whole number"
                });
            }

            filter.maxGuests = {
                $gte: guestCount
            };
        }

        // Filter by price range
        const priceFilter = {};

        if (minPrice !== undefined) {
            const minimum = Number(minPrice);

            if (!Number.isFinite(minimum) || minimum < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Minimum price must be a valid non-negative number"
                });
            }

            priceFilter.$gte = minimum;
        }

        if (maxPrice !== undefined) {
            const maximum = Number(maxPrice);

            if (!Number.isFinite(maximum) || maximum < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Maximum price must be a valid non-negative number"
                });
            }

            priceFilter.$lte = maximum;
        }

        if (
            priceFilter.$gte !== undefined &&
            priceFilter.$lte !== undefined &&
            priceFilter.$gte > priceFilter.$lte
        ) {
            return res.status(400).json({
                success: false,
                message: "Minimum price cannot exceed maximum price"
            });
        }

        if (Object.keys(priceFilter).length > 0) {
            filter.pricePerNight = priceFilter;
        }

        // Validate pagination
        const currentPage = Number(page);
        const pageLimit = Number(limit);

        if (
            !Number.isInteger(currentPage) ||
            currentPage < 1 ||
            !Number.isInteger(pageLimit) ||
            pageLimit < 1 ||
            pageLimit > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid page or limit value"
            });
        }

        const skip = (currentPage - 1) * pageLimit;

        // Fetch listings and total count
        const [listings, total] = await Promise.all([
            Listing.find(filter)
                .select("-__v -images.storageKey")
                .populate("host", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Listing.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            pagination: {
                total,
                page: currentPage,
                limit: pageLimit,
                totalPages: Math.ceil(total / pageLimit)
            },
            listings
        });

    } catch (error) {
        console.error("Fetch listings error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while fetching listings"
        });
    }
};

const getListingById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ObjectId
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID"
            });
        }

        const listing = await Listing.findOne({
            _id: id,
            status: "published"
        })
            .select("-__v -images.storageKey")
            .populate("host", "name");

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: "Listing not found"
            });
        }

        return res.status(200).json({
            success: true,
            listing
        });

    } catch (error) {
        console.error("Fetch listing error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while fetching listing"
        });
    }
};

const createListing = async (req, res) => {
    try {
        const {
            title,
            description,
            propertyType,
            location,
            pricePerNight,
            currency = "INR",
            maxGuests,
            bedrooms,
            beds,
            bathrooms,
            amenities = [],
            images = [],
            status = "draft"
        } = req.body || {};

        // Validate required text fields
        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 100 ||
            typeof description !== "string" ||
            !description.trim() ||
            typeof propertyType !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid title, description and property type are required"
            });
        }

        const allowedTypes =
            Listing.schema.path("propertyType").enumValues;

        if (!allowedTypes.includes(propertyType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property type"
            });
        }

        // Validate location
        if (!location || typeof location !== "object") {
            return res.status(400).json({
                success: false,
                message: "Location is required"
            });
        }

        const { address, city, country, coordinates } = location;

        if (
            typeof address !== "string" || !address.trim() ||
            typeof city !== "string" || !city.trim() ||
            typeof country !== "string" || !country.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Address, city and country are required"
            });
        }

        // Validate coordinates when provided
        if (coordinates !== undefined) {
            if (
                coordinates?.type !== "Point" ||
                !Array.isArray(coordinates.coordinates) ||
                coordinates.coordinates.length !== 2
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Coordinates must be a GeoJSON Point"
                });
            }

            const [longitude, latitude] = coordinates.coordinates;

            if (
                !Number.isFinite(longitude) ||
                !Number.isFinite(latitude) ||
                longitude < -180 || longitude > 180 ||
                latitude < -90 || latitude > 90
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid longitude or latitude"
                });
            }
        }

        // Validate price and guest capacity
        if (
            typeof pricePerNight !== "number" ||
            !Number.isFinite(pricePerNight) ||
            pricePerNight < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Price must be a valid non-negative number"
            });
        }

        if (
            !Number.isInteger(maxGuests) ||
            maxGuests < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Maximum guests must be a positive whole number"
            });
        }

        // Validate optional numeric fields
        const optionalNumbers = [
            { value: bedrooms, min: 0, name: "Bedrooms" },
            { value: beds, min: 1, name: "Beds" },
            { value: bathrooms, min: 0, name: "Bathrooms" }
        ];

        for (const field of optionalNumbers) {
            if (
                field.value !== undefined &&
                (!Number.isFinite(field.value) ||
                    field.value < field.min)
            ) {
                return res.status(400).json({
                    success: false,
                    message: `${field.name} has an invalid value`
                });
            }
        }

        // Validate currency
        if (
            typeof currency !== "string" ||
            !/^[A-Z]{3}$/i.test(currency)
        ) {
            return res.status(400).json({
                success: false,
                message: "Currency must be a valid 3-letter code"
            });
        }

        // Validate amenities
        if (
            !Array.isArray(amenities) ||
            amenities.some(item =>
                typeof item !== "string" || !item.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Amenities must be an array of non-empty strings"
            });
        }

        // Validate image URLs
        if (!Array.isArray(images)) {
            return res.status(400).json({
                success: false,
                message: "Images must be an array"
            });
        }

        const cleanImages = [];

        for (const image of images) {
            if (
                !image ||
                typeof image.url !== "string"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Every image must have a URL"
                });
            }

            try {
                const parsedUrl = new URL(image.url);

                if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                    throw new Error("Invalid protocol");
                }
            } catch {
                return res.status(400).json({
                    success: false,
                    message: "Every image must have a valid HTTP or HTTPS URL"
                });
            }

            cleanImages.push({
                url: image.url.trim()
            });
        }

        // A listing can be saved as a draft or published
        if (!["draft", "published"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing status"
            });
        }

        // Create listing with authenticated user as its owner
        const listing = await Listing.create({
            host: req.user._id,
            title: title.trim(),
            description: description.trim(),
            propertyType,
            location: {
                address: address.trim(),
                city: city.trim(),
                country: country.trim(),
                ...(coordinates && { coordinates })
            },
            pricePerNight,
            currency: currency.toUpperCase(),
            maxGuests,
            bedrooms,
            beds,
            bathrooms,
            amenities: amenities.map(item => item.trim()),
            images: cleanImages,
            status
        });

        await listing.populate("host", "name");

        return res.status(201).json({
            success: true,
            message: "Listing created successfully",
            listing
        });

    } catch (error) {
        console.error("Create listing error details:", error);

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A listing with these details already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong while creating listing"
        });
    }
};

const updateListing = async (req, res) => {
    try {
        const { id } = req.params;
        const body = req.body;


        // Validate listing ID
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID"
            });
        }

        // Validate request body
        if (
            !body ||
            typeof body !== "object" ||
            Array.isArray(body)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid request body"
            });
        }
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A listing with these details already exists"
             });
        }
        // Fields that the host is allowed to update
        const allowedFields = [
            "title",
            "description",
            "propertyType",
            "location",
            "pricePerNight",
            "currency",
            "maxGuests",
            "bedrooms",
            "beds",
            "bathrooms",
            "amenities",
            "images",
            "status"
        ];

        const invalidFields = Object.keys(body).filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Fields cannot be updated: ${invalidFields.join(", ")}`
            });
        }

        if (Object.keys(body).length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required"
            });
        }

        // Find listing owned by the logged-in user
        const listing = await Listing.findOne({
            _id: id,
            host: req.user._id
        });

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: "Listing not found"
            });
        }

        const updates = {};

        // Validate title
        if ("title" in body) {
            if (
                typeof body.title !== "string" ||
                !body.title.trim() ||
                body.title.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid title"
                });
            }

            updates.title = body.title.trim();
        }

        // Validate description
        if ("description" in body) {
            if (
                typeof body.description !== "string" ||
                !body.description.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Description cannot be empty"
                });
            }

            updates.description = body.description.trim();
        }

        // Validate property type
        if ("propertyType" in body) {
            const allowedTypes =
                Listing.schema.path("propertyType").enumValues;

            if (!allowedTypes.includes(body.propertyType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid property type"
                });
            }

            updates.propertyType = body.propertyType;
        }

        // Validate location
        if ("location" in body) {
            const location = body.location;

            if (
                !location ||
                typeof location !== "object" ||
                Array.isArray(location)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid location"
                });
            }

            for (const field of ["address", "city", "country"]) {
                if (
                    field in location &&
                    (
                        typeof location[field] !== "string" ||
                        !location[field].trim()
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message: `Invalid location ${field}`
                    });
                }

                if (field in location) {
                    updates[`location.${field}`] = location[field].trim();
                }
            }

            if ("coordinates" in location) {
                const point = location.coordinates;

                if (
                    !point ||
                    point.type !== "Point" ||
                    !Array.isArray(point.coordinates) ||
                    point.coordinates.length !== 2
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid GeoJSON coordinates"
                    });
                }

                const [longitude, latitude] = point.coordinates;

                if (
                    !Number.isFinite(longitude) ||
                    !Number.isFinite(latitude) ||
                    longitude < -180 ||
                    longitude > 180 ||
                    latitude < -90 ||
                    latitude > 90
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid longitude or latitude"
                    });
                }

                updates["location.coordinates"] = point;
            }
        }

        // Validate numeric fields
        const numericFields = {
            pricePerNight: 0,
            maxGuests: 1,
            bedrooms: 0,
            beds: 1,
            bathrooms: 0
        };

        for (const [field, minimum] of Object.entries(numericFields)) {
            if (field in body) {
                const value = body[field];

                if (
                    typeof value !== "number" ||
                    !Number.isFinite(value) ||
                    value < minimum ||
                    (field === "maxGuests" && !Number.isInteger(value))
                ) {
                    return res.status(400).json({
                        success: false,
                        message: `Invalid ${field} value`
                    });
                }

                updates[field] = value;
            }
        }

        // Validate currency
        if ("currency" in body) {
            if (
                typeof body.currency !== "string" ||
                !/^[A-Z]{3}$/i.test(body.currency)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid currency code"
                });
            }

            updates.currency = body.currency.toUpperCase();
        }

        // Validate amenities
        if ("amenities" in body) {
            if (
                !Array.isArray(body.amenities) ||
                body.amenities.some(
                    item => typeof item !== "string" || !item.trim()
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid amenities"
                });
            }

            updates.amenities = body.amenities.map(
                item => item.trim()
            );
        }

        // Validate images
        if ("images" in body) {
            if (!Array.isArray(body.images)) {
                return res.status(400).json({
                    success: false,
                    message: "Images must be an array"
                });
            }

            updates.images = [];

            for (const image of body.images) {
                try {
                    if (typeof image?.url !== "string") {
                        throw new Error();
                    }

                    const url = new URL(image.url);

                    if (!["http:", "https:"].includes(url.protocol)) {
                        throw new Error();
                    }

                    updates.images.push({
                        url: image.url.trim()
                    });
                } catch {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid image URL"
                    });
                }
            }
        }

        // Validate status
        if ("status" in body) {
            const allowedStatuses =
                Listing.schema.path("status").enumValues;

            if (!allowedStatuses.includes(body.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid listing status"
                });
            }

            updates.status = body.status;
        }

        // Save changes
        listing.set(updates);

        await listing.save();
        await listing.populate("host", "name");

        return res.status(200).json({
            success: true,
            message: "Listing updated successfully",
            listing
        });

    } catch (error) {
        console.error("Update listing error:", error);

        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong while updating listing"
        });
    }
};
const deleteListing = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID"
            });
        }

        const listing = await Listing.findOne({
            _id: id,
            host: req.user._id
        });

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: "Listing not found"
            });
        }

        listing.status = "inactive";

        await listing.save();

        return res.status(200).json({
            success: true,
            message: "Listing deactivated successfully",
            listingId: listing._id,
            status: listing.status
        });

    } catch (error) {
        console.error("Delete listing error:", error);

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong while deleting listing"
        });
    }
};

const getMyListings = async (req, res) => {
    try {
        const {
            page = "1",
            limit = "12"
        } = req.query;

        const currentPage = Number(page);
        const pageLimit = Number(limit);

        if (
            !Number.isInteger(currentPage) ||
            currentPage < 1 ||
            !Number.isInteger(pageLimit) ||
            pageLimit < 1 ||
            pageLimit > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid page or limit value"
            });
        }

        const filter = {
            host: req.user._id
        };

        const skip = (currentPage - 1) * pageLimit;

        const [listings, total] = await Promise.all([
            Listing.find(filter)
                .select("-__v -images.storageKey")
                .populate("host", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Listing.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            pagination: {
                total,
                page: currentPage,
                limit: pageLimit,
                totalPages: Math.ceil(total / pageLimit)
            },
            listings
        });

    } catch (error) {
        console.error("Fetch my listings error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while fetching your listings"
        });
    }
};
module.exports = {
    getListings,
    getListingById,
    createListing,
    updateListing,
    deleteListing,
    getMyListings
};
