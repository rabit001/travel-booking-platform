
const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api"
).replace(/\/+$/, "");

export const createBooking = async (bookingData) => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(bookingData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Booking failed");
    }

    return data;
};

export const getMyBookings = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}/bookings/my`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to fetch bookings");
    }

    return data;
};


export const cancelBooking = async (bookingId) => {
    const token = localStorage.getItem("token");

    const response = await fetch(
        `${API_BASE_URL}/bookings/${bookingId}/cancel`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to cancel booking");
    }

    return data;
};


export const checkAvailability = async ({
    listingId,
    checkIn,
    checkOut
}) => {
    const token = localStorage.getItem("token");

    const params = new URLSearchParams({
        listingId,
        checkIn,
        checkOut
    });

    const response = await fetch(
        `${API_BASE_URL}/bookings/availability?${params}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to check availability"
        );
    }

    return data;
};
