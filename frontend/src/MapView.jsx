
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default marker icons in Vite
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const defaultIcon = L.icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

function MapView({ coordinates, title }) {
    if (
    !coordinates ||
    !Array.isArray(coordinates.coordinates) ||
    coordinates.coordinates.length !== 2 ||
    !coordinates.coordinates.every(Number.isFinite) ||
    coordinates.coordinates[0] < -180 ||
    coordinates.coordinates[0] > 180 ||
    coordinates.coordinates[1] < -90 ||
    coordinates.coordinates[1] > 90
) {
    return <p>Location coordinates are not available.</p>;
}

    // GeoJSON stores [longitude, latitude].
    // Leaflet expects [latitude, longitude].
    const [longitude, latitude] = coordinates.coordinates;

    return (
        <div className="map-container">
            <h3>Location on Map</h3>

            <MapContainer
                center={[latitude, longitude]}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: "350px", width: "100%" }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <Marker position={[latitude, longitude]} icon={defaultIcon}>
                    <Popup>{title}</Popup>
                </Marker>
            </MapContainer>
        </div>
    );
}

export default MapView;
