# Customer Location Tracking System

## Overview
This system allows restaurants to track customers with confirmed reservations and pre-orders in real-time using Google Maps/GPS. Chefs can see when customers are approaching and start cooking at the optimal time.

## Features

### 1. Real-Time Location Tracking
- Customers share their location via mobile device
- Location updates every 30 seconds automatically
- Distance calculation from restaurant
- Estimated time of arrival (ETA)

### 2. Proximity Status
- **Arrived** (< 500m): Customer has reached the restaurant
- **Nearby** (< 2km): Customer is close, start cooking now
- **Approaching** (< 5km): Customer is on the way, get ready
- **Far** (> 5km): Customer is still far away

### 3. Chef Dashboard Integration
- Live customer tracking widget
- Shows all customers with active location sharing
- Distance, ETA, and order information
- Auto-refresh every 30 seconds
- Visual indicators for proximity status

## Setup Instructions

### Backend Setup

1. **Restaurant Location Configuration**
   - Each restaurant must have latitude and longitude set in Firebase
   - Path: `restaurants/{restaurantID}/latitude` and `longitude`
   - Example:
     ```json
     {
       "latitude": 10.3157,
       "longitude": 123.8854,
       "name": "Pizza Palace",
       "address": "Cebu City"
     }
     ```

2. **API Endpoints**
   - `POST /tracking/location/update` - Update customer location
   - `GET /tracking/location/{reservationID}` - Get specific customer location
   - `GET /tracking/location/restaurant/{restaurantID}` - Get all tracked customers

### Frontend Setup

1. **Chef Dashboard**
   - Customer tracker automatically appears when restaurant ID is available
   - Shows all customers with confirmed reservations who are sharing location
   - Updates every 30 seconds

2. **Mobile Tracking Page**
   - URL: `http://your-domain/track-location.html`
   - Parameters required:
     - `reservationID`: The reservation ID
     - `customerID`: The customer's user ID
     - `token`: Firebase authentication token

## How to Use

### For Customers

1. **Receive Tracking Link**
   - After confirming a reservation with pre-orders, customer receives a link
   - Link format: `http://your-domain/track-location.html?reservationID=xxx&customerID=yyy&token=zzz`

2. **Share Location**
   - Open the link on mobile device
   - Click "Start Sharing Location"
   - Grant location permission
   - Keep the page open while traveling to restaurant

3. **Automatic Updates**
   - Location updates automatically every few seconds
   - Shows distance and ETA
   - Can stop sharing anytime

### For Chefs/Restaurant Staff

1. **View Tracked Customers**
   - Open Chef Dashboard
   - Customer Tracking widget shows all active customers
   - See distance, ETA, and proximity status

2. **Cooking Timing**
   - **Far**: Wait, customer is still far away
   - **Approaching**: Get ingredients ready
   - **Nearby**: Start cooking now!
   - **Arrived**: Finish and serve

3. **Order Management**
   - Each tracked customer shows their pre-order count
   - Click refresh to manually update
   - Auto-refreshes every 30 seconds

## Database Structure

### customer_locations
```json
{
  "customer_locations": {
    "{reservationID}": {
      "latitude": 10.3157,
      "longitude": 123.8854,
      "distance": 2.5,
      "proximityStatus": "approaching",
      "estimatedArrivalMinutes": 5,
      "lastUpdated": "2025-12-02T10:30:00Z",
      "customerID": "user123",
      "reservationID": "res456",
      "restaurantID": "rest789"
    }
  }
}
```

### reservations/confirmed (updated)
```json
{
  "reservations": {
    "confirmed": {
      "{reservationID}": {
        "customerName": "John Doe",
        "restaurantID": "rest789",
        "orders": [...],
        "customerLocation": {
          "latitude": 10.3157,
          "longitude": 123.8854,
          "distance": 2.5,
          "proximityStatus": "approaching"
        },
        "locationLastUpdated": "2025-12-02T10:30:00Z"
      }
    }
  }
}
```

## Distance Calculation

Uses Haversine formula to calculate distance between two GPS coordinates:
- Accurate for distances up to 100km
- Returns distance in kilometers
- Accounts for Earth's curvature

## ETA Calculation

- Assumes average city speed of 30 km/h
- Formula: `ETA (minutes) = (distance / 30) * 60`
- Adjusts based on real-time location updates

## Security Considerations

1. **Authentication Required**
   - All API endpoints require Firebase authentication
   - Token must be valid and not expired

2. **Data Privacy**
   - Location data only stored for active reservations
   - Automatically cleaned up after reservation completion
   - Only restaurant staff can view customer locations

3. **Permission-Based**
   - Customers must explicitly grant location permission
   - Can stop sharing at any time
   - No background tracking

## Future Enhancements

1. **Google Maps Integration**
   - Show customer location on actual map
   - Route visualization
   - Traffic-aware ETA

2. **Push Notifications**
   - Notify chef when customer is nearby
   - Alert customer when order is ready

3. **Historical Data**
   - Track average travel times
   - Optimize cooking start times
   - Analytics dashboard

4. **Multi-Stop Support**
   - Handle customers making multiple stops
   - Adjust ETA based on route

## Troubleshooting

### Location Not Updating
- Check if customer granted location permission
- Verify Firebase authentication token is valid
- Ensure restaurant has latitude/longitude set
- Check network connection

### Incorrect Distance
- Verify restaurant coordinates are correct
- Check customer's GPS accuracy
- Ensure location services are enabled

### Chef Dashboard Not Showing Customers
- Verify restaurant ID is correct
- Check if reservations are confirmed
- Ensure customers have started location sharing
- Refresh the page

## API Response Examples

### Update Location Success
```json
{
  "success": true,
  "data": {
    "latitude": 10.3157,
    "longitude": 123.8854,
    "distance": 2.5,
    "proximityStatus": "approaching",
    "estimatedArrivalMinutes": 5,
    "lastUpdated": "2025-12-02T10:30:00Z"
  }
}
```

### Get Tracked Customers Success
```json
{
  "success": true,
  "data": [
    {
      "reservationID": "res123",
      "customerName": "John Doe",
      "tableNumber": "12",
      "reservationTime": "12:00",
      "location": {
        "distance": 2.5,
        "proximityStatus": "approaching",
        "estimatedArrivalMinutes": 5
      },
      "hasPreOrders": true,
      "orderCount": 3
    }
  ]
}
```

## Testing

1. **Test with Mock Data**
   - Use test coordinates near your restaurant
   - Verify distance calculations
   - Check proximity status changes

2. **Real-World Testing**
   - Have a team member travel to restaurant
   - Monitor location updates in real-time
   - Verify ETA accuracy

3. **Load Testing**
   - Test with multiple simultaneous customers
   - Verify performance with 10+ tracked customers
   - Check auto-refresh behavior

## Support

For issues or questions:
1. Check Firebase console for errors
2. Verify all environment variables are set
3. Check browser console for JavaScript errors
4. Review backend logs for API errors
