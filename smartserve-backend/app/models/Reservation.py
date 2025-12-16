class Reservation: 
    def __init__(self, reservationID, restaurantID, restaurantName, customerName, address, 
                 customerID, capacity, reservationDate, dateCreated, dateUpdated, 
                 reservationTime, reservationStatus="pending", orders=None):

        self.reservationID = reservationID
        self.restaurantID = restaurantID
        self.restaurantName = restaurantName
        self.address = address
        self.customerName = customerName
        self.customerID = customerID
        self.capacity = capacity
        self.reservationStatus = reservationStatus
        self.reservationDate = reservationDate
        self.dateCreated = dateCreated
        self.dateUpdated = dateUpdated
        self.reservationTime = reservationTime
        self.orders = orders or []  

    def to_dict(self):
        return {
            "reservationID": self.reservationID,
            "restaurantID": self.restaurantID,
            "restaurantName": self.restaurantName,
            "customerID": self.customerID,
            "customerName": self.customerName,
            "address": self.address,
            "capacity": self.capacity,
            "reservationStatus": self.reservationStatus,
            "reservationDate": self.reservationDate,
            "dateCreated": self.dateCreated,
            "dateUpdated": self.dateUpdated,
            "reservationTime": self.reservationTime,
            "orders": self.orders  
        }
