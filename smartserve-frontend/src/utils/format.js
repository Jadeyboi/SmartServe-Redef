export function formatId(value, width = 4) {
  const s = String(value ?? "").trim();
  const digits = s.replace(/\D+/g, "");
  const target = digits.length ? digits : s;
  const short = target.slice(-width);
  return short.padStart(width, "0");
}

// Format reservation ID to human-readable format (e.g., RES-2B04B596)
export function formatReservationId(fullId) {
  if (!fullId) return "N/A";
  // Take first 8 characters of UUID and format as RES-XXXXX
  const shortId = fullId.substring(0, 8).toUpperCase();
  return `RES-${shortId}`;
}
