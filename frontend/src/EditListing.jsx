
import { useState } from "react";
import { updateListing } from "./services/listingService";
import "./EditListing.css";

function EditListing({ listing, onClose, onUpdated }) {
    const [form, setForm] = useState({
        title: listing?.title || "",
        description: listing?.description || "",
        propertyType: listing?.propertyType || "apartment",
        address: listing?.location?.address || "",
        city: listing?.location?.city || "",
        country: listing?.location?.country || "",
        pricePerNight: listing?.pricePerNight ?? "",
        maxGuests: listing?.maxGuests ?? 1,
        bedrooms: listing?.bedrooms ?? 1,
        beds: listing?.beds ?? 1,
        bathrooms: listing?.bathrooms ?? 1,
        status: listing?.status || "draft"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!listing) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await updateListing(listing._id, {
                title: form.title,
                description: form.description,
                propertyType: form.propertyType,
                location: {
                    ...listing.location,
                    address: form.address,
                    city: form.city,
                    country: form.country
                },
                pricePerNight: Number(form.pricePerNight),
                maxGuests: Number(form.maxGuests),
                bedrooms: Number(form.bedrooms),
                beds: Number(form.beds),
                bathrooms: Number(form.bathrooms),
                status: form.status
            });

            await onUpdated();
        } catch (err) {
            setError(err.message || "Unable to update listing");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="edit-listing">
            <div className="edit-listing-header">
                <div>
                    <p className="edit-listing-label">PROPERTY MANAGEMENT</p>
                    <h2>Edit Property</h2>
                    <p>Update your property details and listing information.</p>
                </div>

                <button
                    type="button"
                    className="edit-close-btn"
                    onClick={onClose}
                    disabled={loading}
                    aria-label="Close edit form"
                >
                    {"×"}
                </button>
            </div>

            {error && <p className="edit-error">{error}</p>}

            <form onSubmit={handleSubmit}>
                <div className="edit-form-grid">
                    <div className="edit-field edit-full-width">
                        <label htmlFor="title">Property Title</label>
                        <input
                            id="title"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="edit-field edit-full-width">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="propertyType">Property Type</label>
                        <select
                            id="propertyType"
                            name="propertyType"
                            value={form.propertyType}
                            onChange={handleChange}
                        >
                            <option value="apartment">Apartment</option>
                            <option value="house">House</option>
                            <option value="villa">Villa</option>
                            <option value="cabin">Cabin</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div className="edit-field">
                        <label htmlFor="address">Address</label>
                        <input
                            id="address"
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="city">City</label>
                        <input
                            id="city"
                            name="city"
                            value={form.city}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="country">Country</label>
                        <input
                            id="country"
                            name="country"
                            value={form.country}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="pricePerNight">Price per Night (INR)</label>
                        <input
                            id="pricePerNight"
                            type="number"
                            name="pricePerNight"
                            min="1"
                            value={form.pricePerNight}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="maxGuests">Maximum Guests</label>
                        <input
                            id="maxGuests"
                            type="number"
                            name="maxGuests"
                            min="1"
                            value={form.maxGuests}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="bedrooms">Bedrooms</label>
                        <input
                            id="bedrooms"
                            type="number"
                            name="bedrooms"
                            min="0"
                            value={form.bedrooms}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="beds">Beds</label>
                        <input
                            id="beds"
                            type="number"
                            name="beds"
                            min="1"
                            value={form.beds}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="bathrooms">Bathrooms</label>
                        <input
                            id="bathrooms"
                            type="number"
                            name="bathrooms"
                            min="1"
                            value={form.bathrooms}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="status">Listing Status</label>
                        <select
                            id="status"
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                        >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                <div className="edit-actions">
                    <button
                        type="submit"
                        className="edit-save-btn"
                        disabled={loading}
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                        type="button"
                        className="edit-cancel-btn"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}

export default EditListing;
