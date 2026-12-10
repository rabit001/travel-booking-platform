
import { useEffect, useState } from "react";
import EditListing from "./EditListing";
import {
    getMyListings,
    deleteListing
} from "./services/listingService";
import "./HostDashboard.css";

function HostDashboard() {
    const [listings, setListings] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [editingListing, setEditingListing] = useState(null);

    const loadListings = async (showLoader = true) => {
        try {
            if (showLoader) setLoading(true);
            setError("");

            const data = await getMyListings();
            setListings(data.listings || []);
            setPagination(data.pagination || null);
        } catch (err) {
            setError(err.message || "Unable to load your listings");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadListings();
    }, []);

    const handleDelete = async (listing) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${listing.title}"?`
        );

        if (!confirmed) return;

        try {
            setActionError("");
            await deleteListing(listing._id);
            await loadListings(false);
        } catch (err) {
            setActionError(err.message || "Unable to delete listing");
        }
    };

    const handleUpdated = async () => {
        setEditingListing(null);
        await loadListings(false);
    };

    const total = pagination?.total ?? listings.length;
    const published = listings.filter(
        item => item.status === "published"
    ).length;
    const drafts = listings.filter(
        item => item.status === "draft"
    ).length;
    const inactive = listings.filter(
        item => item.status === "inactive"
    ).length;

    if (loading) {
        return <div className="host-loading">Loading your dashboard...</div>;
    }

    if (error) {
        return <div className="host-error">{error}</div>;
    }

    return (
        <div className="host-dashboard">
            <div className="dashboard-header">
                <div>
                    <p className="dashboard-label">HOST PANEL</p>
                    <h1>Host Dashboard</h1>
                    <p>Manage your properties and track your listings.</p>
                </div>
            </div>

            <div className="dashboard-stats">
                <div className="stat-card">
                    <span>Total Listings</span>
                    <h2>{total}</h2>
                </div>
                <div className="stat-card">
                    <span>Published</span>
                    <h2>{published}</h2>
                </div>
                <div className="stat-card">
                    <span>Drafts</span>
                    <h2>{drafts}</h2>
                </div>
                <div className="stat-card">
                    <span>Inactive</span>
                    <h2>{inactive}</h2>
                </div>
            </div>

            <div className="dashboard-listings-header">
                <div>
                    <h2>Your Properties</h2>
                    <p>View and manage your property listings.</p>
                </div>
            </div>

            {actionError && (
                <div className="host-error">{actionError}</div>
            )}

            {editingListing && (
                <EditListing
                    listing={editingListing}
                    onClose={() => setEditingListing(null)}
                    onUpdated={handleUpdated}
                />
            )}

            {listings.length === 0 ? (
                <div className="dashboard-empty">
                    <h3>No properties yet</h3>
                    <p>Your properties will appear here after you create a listing.</p>
                </div>
            ) : (
                <div className="dashboard-listing-grid">
                    {listings.map(listing => (
                        <div
                            className="dashboard-listing-card"
                            key={listing._id}
                        >
                            {listing.images?.length > 0 ? (
                                <img
                                src={listing.images[0].url}
                                alt={listing.title}
                                className="dashboard-listing-image"
                                loading="lazy"
                                decoding="async"
                            />
                            ) : (
                                <div className="dashboard-no-image">
                                    No image available
                                </div>
                            )}

                            <div className="dashboard-listing-content">
                                <div className="listing-title-row">
                                    <h3>{listing.title}</h3>
                                    <span className={`status-badge ${listing.status}`}>
                                        {listing.status}
                                    </span>
                                </div>

                                <p className="listing-location">
                                    {listing.location?.city},{" "}
                                    {listing.location?.country}
                                </p>

                                <h3 className="listing-price">
                                    {"₹"}{listing.pricePerNight}
                                    <span> / night</span>
                                </h3>

                                <div className="listing-meta">
                                    <span>{listing.maxGuests} Guests</span>
                                    <span>{listing.bedrooms} Bedrooms</span>
                                    <span>{listing.beds} Beds</span>
                                </div>

                                <div className="listing-actions">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setActionError("");
                                            setEditingListing(listing);
                                        }}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleDelete(listing)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default HostDashboard;
