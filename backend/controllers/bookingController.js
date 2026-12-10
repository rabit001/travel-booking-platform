const mongoose = require("mongoose");
const Listing = require("../models/listing");
const Booking = require("../models/booking");
const Review = require("../models/review");
const parseDateOnly = (value) => {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return null;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        return null;
    }

    return date;
};

const createBooking = async (req, res) => {
    let session;

    try {
        const body = req.body;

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

        const allowedFields = [
            "listingId",
            "checkIn",
            "checkOut",
            "guestsCount"
        ];

        const invalidFields = Object.keys(body).filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Invalid fields: ${invalidFields.join(", ")}`
            });
        }

        const { listingId, checkIn, checkOut, guestsCount } = body;

        if (
            typeof listingId !== "string" ||
            !/^[0-9a-fA-F]{24}$/.test(listingId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID"
            });
        }

        const checkInDate = parseDateOnly(checkIn);
        const checkOutDate = parseDateOnly(checkOut);

        if (!checkInDate || !checkOutDate) {
            return res.status(400).json({
                success: false,
                message: "Dates must use YYYY-MM-DD format"
            });
        }

        if (checkOutDate <= checkInDate) {
            return res.status(400).json({
                success: false,
                message: "Check-out must be after check-in"
            });
        }

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        if (checkInDate < today) {
            return res.status(400).json({
                success: false,
                message: "Check-in date cannot be in the past"
            });
        }

        if (
            !Number.isInteger(guestsCount) ||
            guestsCount < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Guest count must be a positive whole number"
            });
        }

        const numberOfNights = (
            checkOutDate.getTime() - checkInDate.getTime()
        ) / (1000 * 60 * 60 * 24);

        session = await mongoose.startSession();

        let createdBooking;

        await session.withTransaction(async () => {
            const listing = await Listing.findOneAndUpdate(
                {
                    _id: listingId,
                    status: "published"
                },
                {
                    $inc: {
                        bookingLockVersion: 1
                    }
                },
                {
                    new: true,
                    session
                }
            ).select("+bookingLockVersion");

            if (!listing) {
                const error = new Error("Listing not found or unavailable");
                error.statusCode = 404;
                throw error;
            }

            if (listing.host.toString() === req.user._id.toString()) {
                const error = new Error("You cannot book your own listing");
                error.statusCode = 403;
                throw error;
            }

            if (guestsCount > listing.maxGuests) {
                const error = new Error(
                    `This listing allows a maximum of ${listing.maxGuests} guests`
                );
                error.statusCode = 400;
                throw error;
            }

            const overlappingBooking = await Booking.findOne({
                listing: listing._id,
                status: "confirmed",
                checkIn: { $lt: checkOutDate },
                checkOut: { $gt: checkInDate }
            }).session(session);

            if (overlappingBooking) {
                const error = new Error(
                    "Listing is already booked for the selected dates"
                );
                error.statusCode = 409;
                throw error;
            }

            const pricePerNight = listing.pricePerNight;

            const totalPrice = Math.round(
                (pricePerNight * numberOfNights + Number.EPSILON) * 100
            ) / 100;

            const bookings = await Booking.create(
                [
                    {
                        listing: listing._id,
                        guest: req.user._id,
                        checkIn: checkInDate,
                        checkOut: checkOutDate,
                        guestsCount,
                        pricePerNight,
                        numberOfNights,
                        totalPrice,
                        currency: listing.currency,
                        status: "confirmed"
                    }
                ],
                { session }
            );

            createdBooking = bookings[0];
        });

        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking: createdBooking
        });

    } catch (error) {
        console.error("Create booking error:", error);

        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong while creating booking"
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

const getMyBookings = async (req, res) => {
    try {
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 10);

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values"
            });
        }

        const filter = {
            guest: req.user._id
        };

        if (req.query.status !== undefined) {
            const allowedStatuses = [
                "confirmed",
                "cancelled",
                "completed"
            ];

            if (!allowedStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid booking status"
                });
            }

            filter.status = req.query.status;
        }

        const skip = (page - 1) * limit;

        const [bookings, total] = await Promise.all([

            Booking.find(filter)
                .populate({
                    path: "listing",
                    select: "title location images.url host",
                    populate: {
                        path: "host",
                        select: "name"
                    }
                })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Booking.countDocuments(filter)
        ]);
        const reviewedBookingIds = await Review.distinct("booking", {
    booking: { $in: bookings.map((booking) => booking._id) }
});

const reviewedBookingIdSet = new Set(
    reviewedBookingIds.map((id) => id.toString())
);

const bookingsWithReviewStatus = bookings.map((booking) => ({
    ...booking.toObject(),
    hasReviewed: reviewedBookingIdSet.has(booking._id.toString())
}));
        return res.status(200).json({
            success: true,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            },
            bookings: bookingsWithReviewStatus
        });

    } catch (error) {
        console.error("Fetch bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while fetching bookings"
        });
    }
};

const cancelBooking = async (req, res) => {
    let session;

    try {
        const { id } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const existingBooking = await Booking.findOne({
            _id: id,
            guest: req.user._id
        }).select("listing");

        if (!existingBooking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        session = await mongoose.startSession();

        let cancelledBooking;

        await session.withTransaction(async () => {
            const listing = await Listing.findOneAndUpdate(
                {
                    _id: existingBooking.listing
                },
                {
                    $inc: {
                        bookingLockVersion: 1
                    }
                },
                {
                    new: true,
                    session
                }
            ).select("+bookingLockVersion");

            if (!listing) {
                const error = new Error("Associated listing not found");
                error.statusCode = 404;
                throw error;
            }

            const booking = await Booking.findOne({
                _id: id,
                guest: req.user._id
            }).session(session);

            if (!booking) {
                const error = new Error("Booking not found");
                error.statusCode = 404;
                throw error;
            }

            if (booking.status !== "confirmed") {
                const error = new Error(
                    "Only confirmed bookings can be cancelled"
                );
                error.statusCode = 409;
                throw error;
            }

            const today = new Date();
            today.setUTCHours(0, 0, 0, 0);

            if (booking.checkIn <= today) {
                const error = new Error(
                    "Only bookings with a future check-in date can be cancelled"
                );
                error.statusCode = 400;
                throw error;
            }

            booking.status = "cancelled";

            await booking.save({ session });

            cancelledBooking = booking;
        });

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            booking: cancelledBooking
        });

    } catch (error) {
        console.error("Cancel booking error:", error);

        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong while cancelling booking"
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};


const checkAvailability = async (req, res) => {
    try {
        const { listingId, checkIn, checkOut } = req.query;

        if (
            typeof listingId !== "string" ||
            !/^[0-9a-fA-F]{24}$/.test(listingId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID"
            });
        }

        const checkInDate = parseDateOnly(checkIn);
        const checkOutDate = parseDateOnly(checkOut);

        if (!checkInDate || !checkOutDate || checkOutDate <= checkInDate) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking dates"
            });
        }

        const listing = await Listing.findOne({
            _id: listingId,
            status: "published"
        }).select("_id");

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: "Listing not found or unavailable"
            });
        }

        const overlappingBooking = await Booking.findOne({
            listing: listing._id,
            status: "confirmed",
            checkIn: { $lt: checkOutDate },
            checkOut: { $gt: checkInDate }
        }).select("_id");

        return res.status(200).json({
            success: true,
            available: !overlappingBooking,
            message: overlappingBooking
                ? "Listing is unavailable for selected dates"
                : "Listing is available for selected dates"
        });

    } catch (error) {
        console.error("Check availability error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to check listing availability"
        });
    }
};

module.exports = {
    createBooking,
    getMyBookings,
    cancelBooking,
    checkAvailability
};