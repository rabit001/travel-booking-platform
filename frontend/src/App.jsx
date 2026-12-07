
import { useEffect, useState } from "react";
import {
    getListings,
    getListingById
} from "./services/listingService";
import Auth from "./Auth";
import Booking from "./Booking";
import "./App.css";

function App() {
    const [listings, setListings] = useState([]);
    const [selectedListing, setSelectedListing] = useState(null);
    const [city, setCity] = useState("");
    const [guests, setGuests] = useState("1");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showBooking, setShowBooking] = useState(false);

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
            setShowBooking(false);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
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

                <button onClick={handleLogout}>
                    Logout
                </button>
            </nav>

            {selectedListing ? (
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

                        {selectedListing.images?.length > 0 ? (
                            <img
                                src={selectedListing.images[0].url}
                                alt={selectedListing.title}
                                className="detail-image"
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
