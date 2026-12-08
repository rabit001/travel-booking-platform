
const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api"
).replace(/\/+$/, "");

export const getListings = async (filters = {}) => {
    const params = new URLSearchParams();

    const filterFields = [
        "city",
        "propertyType",
        "guests",
        "minPrice",
        "maxPrice",
        "page",
        "limit"
    ];

    filterFields.forEach((field) => {
        const value = filters[field];

        if (
            value !== undefined &&
            value !== null &&
            String(value).trim() !== ""
        ) {
            params.set(field, String(value));
        }
    });

    const query = params.toString();

    const response = await fetch(
        `${API_BASE_URL}/listings${query ? `?${query}` : ""}`
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to fetch listings");
    }

    return data;
};


export const getListingById = async (id) => {
    const response = await fetch(`${API_BASE_URL}/listings/${id}`);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to fetch listing");
    }

    return data;
};
export const getMyListings = async (page = 1, limit = 12) => {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("Please login to view your listings");
    }

    const response = await fetch(
        `${API_BASE_URL}/listings/my-listings?page=${page}&limit=${limit}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to fetch your listings");
    }

    return data;
};

export const updateListing = async (id, listingData) => {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("Please login to update your listing");
    }

    const response = await fetch(`${API_BASE_URL}/listings/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(listingData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to update listing");
    }

    return data;
};

export const deleteListing = async (id) => {
    const token = localStorage.getItem("token");

    if (!token) {
        throw new Error("Please login to delete your listing");
    }

    const response = await fetch(`${API_BASE_URL}/listings/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to delete listing");
    }

    return data;
};
