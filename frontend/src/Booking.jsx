
import { useState } from "react";
import { createBooking } from "./services/bookingService";

function Booking({ listing, onClose }) {
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [guests, setGuests] = useState("1");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const today = new Date().toISOString().split("T")[0];

    const calculateNights = () => {
        if (!checkIn || !checkOut) return 0;

        const start = new Date(`${checkIn}T00:00:00`);
        const end = new Date(`${checkOut}T00:00:00`);

        return Math.max(0, (end - start) / (1000 * 60 * 60 * 24));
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
                    onChange={(e) => setCheckIn(e.target.value)}
                    required
                    disabled={loading || !!success}
                />

                <label>Check-out</label>
                <input
                    type="date"
                    value={checkOut}
                    min={checkIn || today}
                    onChange={(e) => setCheckOut(e.target.value)}
                    required
                    disabled={loading || !!success}
                />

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
                    <button type="submit" disabled={loading}>
                        {loading ? "Booking..." : "Confirm Booking"}
                    </button>
                )}
            </form>

            <button type="button" onClick={onClose} disabled={loading}>
                Back
            </button>
        </div>
    );
}

export default Booking;
