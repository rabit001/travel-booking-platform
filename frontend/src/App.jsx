import { getMyBookings ,cancelBooking } from "./services/bookingService";
import { useEffect, useState } from "react";
import {
    getListings,
    getListingById
}
from "./services/listingService";
import {
    getListingReviews,
    createReview
} from "./services/reviewService";
import Auth from "./Auth";
import Booking from "./Booking";
import "./App.css";
import MapView from "./MapView";
import HostDashboard from "./HostDashboard";


function App() {
    const [listings, setListings] = useState([]);
    const [selectedListing, setSelectedListing] = useState(null);
    const [city, setCity] = useState("");
    const [guests, setGuests] = useState("1");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showBooking, setShowBooking] = useState(false);
    const [reviews, setReviews] = useState([]);
const [averageRating, setAverageRating] = useState(0);
const [reviewCount, setReviewCount] = useState(0);
const [reviewsLoading, setReviewsLoading] = useState(false);
const [reviewError, setReviewError] = useState("");
const [reviewRating, setReviewRating] = useState(5);
const [reviewComment, setReviewComment] = useState("");
const [reviewSubmitting, setReviewSubmitting] = useState(false);
const [showBookings, setShowBookings] = useState(false);


const [bookings, setBookings] = useState([]);
const [bookingsLoading, setBookingsLoading] = useState(false);
const [bookingsError, setBookingsError] = useState("");

const [showHostDashboard, setShowHostDashboard] = useState(false);
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    useEffect(() => {
        getListings()
            .then((data) => {
                setListings(data.listings);
            })
            .catch((error) => {
                setError(error.message);
            });
    }, []);

const loadListingReviews = async (listingId) => {
    setReviewsLoading(true);
    setReviewError("");

    try {
        const data = await getListingReviews(listingId);

        setReviews(data.reviews || []);
        setAverageRating(data.averageRating || 0);
        setReviewCount(data.reviewCount || 0);
    } catch (error) {
        setReviewError(error.message);
        setReviews([]);
        setAverageRating(0);
        setReviewCount(0);
    } finally {
        setReviewsLoading(false);
    }
};

    const searchListings = async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getListings({
                city: city,
                guests: guests
            });

            setListings(data.listings);
            setSelectedListing(null);
            setShowBooking(false);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const viewDetails = async (id) => {

        setLoading(true);
        setError("");

        try {
            const data = await getListingById(id);
            setSelectedListing(data.listing);
            await loadListingReviews(id);
            setShowBooking(false);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleViewBookings = async () => {
    setBookingsLoading(true);
    setBookingsError("");
    setShowBookings(true);
    setSelectedListing(null);
    setShowBooking(false);

    try {
        const data = await getMyBookings();
        setBookings(data.bookings);
    } catch (error) {
        setBookingsError(error.message);
    } finally {
        setBookingsLoading(false);
    }
};

const handleSubmitReview = async (bookingId) => {

    if (!reviewComment.trim()) {
        setReviewError("Please enter a review comment.");
        return;
    }

    setReviewSubmitting(true);
    setReviewError("");

    try {
        await createReview({
            bookingId,
            rating: reviewRating,
            comment: reviewComment
        });
        setReviewComment("");
        setReviewRating(5);

        alert("Review submitted successfully.");

        await handleViewBookings();
    } catch (error) {
        setReviewError(error.message);
    } finally {
        setReviewSubmitting(false);
    }
};

const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
        "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    try {
        await cancelBooking(bookingId);

        await handleViewBookings();
    } catch (error) {
        setBookingsError(error.message);
    }
};

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        setSelectedListing(null);
        setShowBooking(false);
    };

    if (!user) {
        return (
            <div>
                <nav>
                    <h2>StayFinder</h2>
                    <p>Find your perfect stay</p>
                </nav>

                <Auth onAuthSuccess={setUser} />
            </div>
        );
    }

    return (
        <div>
            <nav>
    <h2>StayFinder</h2>
    <p>Find your perfect stay</p>

    <button onClick={handleViewBookings}>
        My Bookings
    </button>
    {user.roles?.includes("host") && (
    <button
        onClick={() => {
            setShowHostDashboard(true);
            setShowBookings(false);
            setSelectedListing(null);
            setShowBooking(false);
        }}
    >
        Host Dashboard
    </button>
)}

    <button onClick={handleLogout}>
        Logout
    </button>
</nav>
{showHostDashboard ? (
    <div className="listings">
        <button onClick={() => setShowHostDashboard(false)}>
            Back to Listings
        </button>

        <HostDashboard />
    </div>
) : showBookings ? (
    <div className="listings">
        <button onClick={() => setShowBookings(false)}>
            Back to Listings
        </button>

        <h2>My Bookings</h2>

        {bookingsLoading && <p>Loading bookings...</p>}

        {bookingsError && <p className="error">{bookingsError}</p>}

        {!bookingsLoading && !bookingsError && bookings.length === 0 && (
            <p>You have not made any bookings yet.</p>
        )}

        <div className="listing-container">
            {bookings.map((booking) => (
                <div className="listing-card" key={booking._id}>
                    <h3>{booking.listing?.title || "Listing unavailable"}</h3>

                    <p>
                        {booking.listing?.location?.city || "Unknown location"}
                    </p>

                    <p>Check-in: {booking.checkIn.slice(0, 10)}</p>
                    <p>Check-out: {booking.checkOut.slice(0, 10)}</p>
                    <p>Guests: {booking.guestsCount}</p>
                    <p>Nights: {booking.numberOfNights}</p>

                    <h4>Total: ₹{booking.totalPrice}</h4>
                    <p>Status: {booking.status}</p>

{booking.status === "completed" &&
 !booking.hasReviewed && (
    <div className="review-form">
        <h4>Write a Review</h4>

        <label>Rating</label>
        <select
            value={reviewRating}
            onChange={(e) => setReviewRating(Number(e.target.value))}
        >
            <option value={5}>5 - Excellent</option>
            <option value={4}>4 - Very Good</option>
            <option value={3}>3 - Good</option>
            <option value={2}>2 - Fair</option>
            <option value={1}>1 - Poor</option>
        </select>

        <textarea
            placeholder="Write your experience..."
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            maxLength={1000}
        />

        <button
            onClick={() => handleSubmitReview(booking._id)}
            disabled={reviewSubmitting}
        >
            {reviewSubmitting ? "Submitting..." : "Submit Review"}
        </button>

        {reviewError && (
            <p className="error">{reviewError}</p>
        )}
    </div>
)}

                    {booking.status === "confirmed" && (
    <button
        onClick={() => handleCancelBooking(booking._id)}
    >
        Cancel Booking
    </button>
)}
                </div>
            ))}
        </div>
    </div>
) : selectedListing ? (
                showBooking ? (
                    <Booking
                        listing={selectedListing}
                        onClose={() => setShowBooking(false)}
                    />
                ) : (
                    <div className="listing-details">
                        <button onClick={() => setSelectedListing(null)}>
                            Back to Listings
                        </button>
                        <h1>{selectedListing.title}</h1>
                        <MapView
    coordinates={selectedListing.location?.coordinates}
    title={selectedListing.title}
/>
 
                        
                        {selectedListing.images?.length > 0 ? (
                            <img
                                src={selectedListing.images[0].url}
                                alt={selectedListing.title}
                                className="detail-image"
                                loading="lazy"
                                decoding="async"
                            />
                        ) : (
                            <div className="no-image">
                                No image available
                            </div>
                        )}

                        <p>
                            {selectedListing.location.city},{" "}
                            {selectedListing.location.country}
                        </p>

                        <p>{selectedListing.description}</p>

                        <h3>Property Details</h3>
                        <p>Type: {selectedListing.propertyType}</p>
                        <p>Maximum Guests: {selectedListing.maxGuests}</p>
                        <p>Bedrooms: {selectedListing.bedrooms}</p>
                        <p>Beds: {selectedListing.beds}</p>
                        <p>Bathrooms: {selectedListing.bathrooms}</p>

                        <h3>Amenities</h3>

<h3>Guest Reviews</h3>

<div className="review-summary">
    <h2>{averageRating.toFixed(1)} / 5</h2>
    <p>{reviewCount} Reviews</p>
</div>

{reviewsLoading && <p>Loading reviews...</p>}

{reviewError && (
    <p className="error">{reviewError}</p>
)}

{!reviewsLoading && !reviewError && reviews.length === 0 && (
    <p>No reviews yet. Be the first to review this property.</p>
)}

<div className="reviews-list">
    {reviews.map((review) => (
        <div className="review-card" key={review._id}>
            <h4>{review.author?.name || "Guest"}</h4>
            <p>Rating: {review.rating} / 5</p>
            <p>{review.comment}</p>
            <small>
                {new Date(review.createdAt).toLocaleDateString()}
            </small>
        </div>
    ))}
</div>
                        {selectedListing.amenities?.length > 0 ? (
                            <ul>
                                {selectedListing.amenities.map((amenity, index) => (
                                    <li key={index}>{amenity}</li>
                                ))}
                            </ul>
                        ) : (
                            <p>No amenities added.</p>
                        )}

                        <h2>
                            ₹{selectedListing.pricePerNight} / night
                        </h2>

                        <button onClick={() => setShowBooking(true)}>
                            Book Now
                        </button>
                    </div>
                )
            ) : (
                <>
                    <div className="search">
                        <h1>Find Your Stay</h1>

                        <input
                            type="text"
                            placeholder="Enter city"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                        />

                        <select
                            value={guests}
                            onChange={(e) => setGuests(e.target.value)}
                        >
                            <option value="1">1 Guest</option>
                            <option value="2">2 Guests</option>
                            <option value="3">3 Guests</option>
                            <option value="4">4 Guests</option>
                        </select>

                        <button onClick={searchListings}>
                            Search
                        </button>
                    </div>

                    <div className="listings">
                        <h2>Available Places</h2>

                        {loading && <p>Loading...</p>}
                        {error && <p>{error}</p>}

                        {!loading && listings.length === 0 ? (
                            <p>No listings available.</p>
                        ) : (
                            <div className="listing-container">
                                {listings.map((listing) => (
                                    <div
                                        className="listing-card"
                                        key={listing._id}
                                    >
                                        {listing.images?.length > 0 ? (
                                            <img
                                                src={listing.images[0].url}
                                                alt={listing.title}
                                                className="listing-image"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        ) : (
                                            <div className="no-image">
                                                No image available
                                            </div>
                                        )}

                                        <h3>{listing.title}</h3>

                                        <p>
                                            {listing.location.city},{" "}
                                            {listing.location.country}
                                        </p>

                                        <p>Type: {listing.propertyType}</p>
                                        <p>Guests: {listing.maxGuests}</p>

                                        <h4>
                                            ₹{listing.pricePerNight} / night
                                        </h4>

                                        <button
                                            onClick={() => viewDetails(listing._id)}
                                        >
                                            View Details
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

export default App;
