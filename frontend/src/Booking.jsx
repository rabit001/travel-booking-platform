
import { useEffect, useRef, useState } from "react";
import {
    createBooking,
    checkAvailability
} from "./services/bookingService";

function Booking({ listing, onClose }) {
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [guests, setGuests] = useState("1");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [availability, setAvailability] = useState("idle");
    const [availabilityMessage, setAvailabilityMessage] = useState("");

    const requestId = useRef(0);

    const now = new Date();
    const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");

    useEffect(() => {
        if (!checkIn || !checkOut || checkOut <= checkIn) {
            setAvailability("idle");
            setAvailabilityMessage("");
            return;
        }

        const currentRequest = ++requestId.current;

        const verifyAvailability = async () => {
            setAvailability("checking");
            setAvailabilityMessage("");

            try {
                const data = await checkAvailability({
                    listingId: listing._id,
                    checkIn,
                    checkOut
                });

                if (currentRequest !== requestId.current) return;

                setAvailability(
                    data.available ? "available" : "unavailable"
                );
                setAvailabilityMessage(data.message);
            } catch (error) {
                if (currentRequest !== requestId.current) return;

                setAvailability("error");
                setAvailabilityMessage(error.message);
            }
        };

        verifyAvailability();

        return () => {
            requestId.current++;
        };
    }, [listing._id, checkIn, checkOut]);

    const calculateNights = () => {
        if (!checkIn || !checkOut) return 0;

        const start = new Date(`${checkIn}T00:00:00`);
        const end = new Date(`${checkOut}T00:00:00`);

        return Math.max(
            0,
            (end - start) / (1000 * 60 * 60 * 24)
        );
    };

    const nights = calculateNights();
    const totalPrice = nights * listing.pricePerNight;

    const handleBooking = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!checkIn || !checkOut) {
            setError("Please select check-in and check-out dates");
            return;
        }

        if (checkIn < today) {
            setError("Check-in date cannot be in the past");
            return;
        }

        if (checkOut <= checkIn) {
            setError("Check-out must be after check-in");
            return;
        }

        if (availability !== "available") {
            setError("Please wait until date availability is confirmed");
            return;
        }

        setLoading(true);

        try {
            const data = await createBooking({
                listingId: listing._id,
                checkIn,
                checkOut,
                guestsCount: Number(guests)
            });

            setSuccess(data.message);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="booking">
            <h2>Book Your Stay</h2>
            <p>{listing.title}</p>
            <p>₹{listing.pricePerNight} / night</p>

            <form onSubmit={handleBooking}>
                <label>Check-in</label>
                <input
                    type="date"
                    value={checkIn}
                    min={today}
                    onChange={(e) => {
                        setCheckIn(e.target.value);

                        if (checkOut && e.target.value >= checkOut) {
                            setCheckOut("");
                        }

                        setError("");
                    }}
                    required
                    disabled={loading || !!success}
                />

                <label>Check-out</label>
                <input
                    type="date"
                    value={checkOut}
                    min={checkIn || today}
                    onChange={(e) => {
                        setCheckOut(e.target.value);
                        setError("");
                    }}
                    required
                    disabled={loading || !!success}
                />

                {availability === "checking" && (
                    <p>Checking date availability...</p>
                )}

                {availability === "available" && (
                    <p className="success">
                        {availabilityMessage}
                    </p>
                )}

                {availability === "unavailable" && (
                    <p className="error">
                        {availabilityMessage}
                    </p>
                )}

                {availability === "error" && (
                    <p className="error">
                        {availabilityMessage}
                    </p>
                )}

                <label>Guests</label>
                <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    disabled={loading || !!success}
                >
                    {Array.from(
                        { length: listing.maxGuests },
                        (_, i) => i + 1
                    ).map((number) => (
                        <option key={number} value={number}>
                            {number} Guest{number > 1 ? "s" : ""}
                        </option>
                    ))}
                </select>

                <h3>Total: ₹{totalPrice}</h3>

                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}

                {!success && (
                    <button
                        type="submit"
                        disabled={
                            loading ||
                            availability !== "available"
                        }
                    >
                        {loading ? "Booking..." : "Confirm Booking"}
                    </button>
                )}
            </form>

            <button
                type="button"
                onClick={onClose}
                disabled={loading}
            >
                Back
            </button>
        </div>
    );
}

export default Booking;
