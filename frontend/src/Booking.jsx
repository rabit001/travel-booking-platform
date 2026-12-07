
import { useState } from "react";

function Booking({ listing, onClose }) {
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [guests, setGuests] = useState("1");

    const calculatePrice = () => {
        if (!checkIn || !checkOut) return 0;

        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const nights = (end - start) / (1000 * 60 * 60 * 24);

        return nights > 0 ? nights * listing.pricePerNight : 0;
    };

    return (
        <div className="booking">
            <h2>Book Your Stay</h2>

            <p>{listing.title}</p>
            <p>₹{listing.pricePerNight} / night</p>

            <label>Check-in</label>
            <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
            />

            <label>Check-out</label>
            <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
            />

            <label>Guests</label>
            <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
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

            <h3>Total: ₹{calculatePrice()}</h3>

            <button onClick={onClose}>Back</button>
        </div>
    );
}

export default Booking;
