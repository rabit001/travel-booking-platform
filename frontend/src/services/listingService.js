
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
