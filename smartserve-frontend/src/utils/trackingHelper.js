/**
 * Helper functions for location tracking
 */

/**
 * Generate a tracking link for a customer
 * @param {string} reservationID - The reservation ID
 * @param {string} customerID - The customer's user ID
 * @param {string} token - Firebase auth token
 * @returns {string} - Full tracking URL
 */
export const generateTrackingLink = (reservationID, customerID, token) => {
  const baseUrl = window.location.origin;
  const params = new URLSearchParams({
    reservationID,
    customerID,
    token,
  });
  return `${baseUrl}/track?${params.toString()}`;
};

/**
 * Generate a short tracking link (for SMS/QR codes)
 * @param {string} reservationID - The reservation ID
 * @param {string} customerID - The customer's user ID
 * @param {string} token - Firebase auth token
 * @returns {string} - Shortened URL (you can integrate with URL shortener service)
 */
export const generateShortTrackingLink = async (
  reservationID,
  customerID,
  token
) => {
  const fullLink = generateTrackingLink(reservationID, customerID, token);

  // TODO: Integrate with URL shortener service (bit.ly, TinyURL, etc.)
  // For now, return the full link
  return fullLink;
};

/**
 * Copy tracking link to clipboard
 * @param {string} link - The tracking link
 * @returns {Promise<boolean>} - Success status
 */
export const copyTrackingLink = async (link) => {
  try {
    await navigator.clipboard.writeText(link);
    return true;
  } catch (error) {
    console.error("Failed to copy link:", error);
    return false;
  }
};

/**
 * Share tracking link via Web Share API (mobile)
 * @param {string} link - The tracking link
 * @param {string} restaurantName - Name of the restaurant
 * @returns {Promise<boolean>} - Success status
 */
export const shareTrackingLink = async (link, restaurantName) => {
  if (!navigator.share) {
    return false;
  }

  try {
    await navigator.share({
      title: "Track Your Reservation",
      text: `Track your location for your reservation at ${restaurantName}`,
      url: link,
    });
    return true;
  } catch (error) {
    console.error("Failed to share link:", error);
    return false;
  }
};

/**
 * Send tracking link via email
 * @param {string} email - Customer email
 * @param {string} link - The tracking link
 * @param {object} reservationDetails - Reservation details
 */
export const sendTrackingEmail = async (email, link, reservationDetails) => {
  // TODO: Implement email sending via backend API
  const subject = encodeURIComponent(
    `Track Your Reservation at ${reservationDetails.restaurantName}`
  );
  const body = encodeURIComponent(`
Hello ${reservationDetails.customerName},

Your reservation is confirmed!

Restaurant: ${reservationDetails.restaurantName}
Date: ${reservationDetails.reservationDate}
Time: ${reservationDetails.reservationTime}
Table: ${reservationDetails.assignedTable || "TBA"}

To help us prepare your order at the perfect time, please share your location using this link:
${link}

This will allow our chefs to start cooking when you're nearby, ensuring your food is fresh and hot when you arrive!

Thank you for choosing ${reservationDetails.restaurantName}!
  `);

  // Open default email client
  window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
};

/**
 * Generate QR code for tracking link
 * @param {string} link - The tracking link
 * @returns {Promise<string>} - QR code data URL
 */
export const generateTrackingQR = async (link) => {
  // TODO: Integrate with QR code library (qrcode.react or similar)
  // For now, return a placeholder
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
    link
  )}`;
};

/**
 * Check if device supports geolocation
 * @returns {boolean}
 */
export const supportsGeolocation = () => {
  return "geolocation" in navigator;
};

/**
 * Request location permission
 * @returns {Promise<boolean>}
 */
export const requestLocationPermission = async () => {
  if (!supportsGeolocation()) {
    return false;
  }

  try {
    const result = await navigator.permissions.query({ name: "geolocation" });
    return result.state === "granted" || result.state === "prompt";
  } catch (error) {
    // Fallback: try to get location directly
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        () => resolve(true),
        () => resolve(false)
      );
    });
  }
};

export default {
  generateTrackingLink,
  generateShortTrackingLink,
  copyTrackingLink,
  shareTrackingLink,
  sendTrackingEmail,
  generateTrackingQR,
  supportsGeolocation,
  requestLocationPermission,
};
