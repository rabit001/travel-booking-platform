const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api"
).replace(/\/+$/, "");

export const getListingReviews = async (listingId) => {
    const response = await fetch(
        `${API_BASE_URL}/reviews/${listingId}`
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to load reviews");
    }

    return data;
};

export const createReview = async ({ bookingId, rating, comment }) => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}/reviews`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ bookingId, rating, comment })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to submit review");
    }

    return data;
};
