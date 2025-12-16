import React from "react";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "350px",
  borderRadius: "1rem",
  boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
};

// Default Cebu City coordinates
const defaultCenter = {
  lat: 10.3157,
  lng: 123.8854,
};

function parseLocation(location) {
  // Accepts "lat,lng" or address string (fallback to Cebu City)
  if (typeof location === "string" && location.includes(",")) {
    const [lat, lng] = location.split(",").map(Number);
    if (!isNaN(lat) && !isNaN(lng)) return { lat, lng };
  }
  return defaultCenter;
}

export default function BranchGoogleMap({ location }) {
  const center = parseLocation(location);
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: "AIzaSyCb-TxsrigHqeNbWex_r0SMtSoh3haIuVo", // <-- Replace with your key
  });

  if (!isLoaded) return <div className="text-white">Loading map...</div>;

  return (
    <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={16}>
      <Marker position={center} />
    </GoogleMap>
  );
}
