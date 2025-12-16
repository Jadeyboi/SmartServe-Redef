class Restaurant:
    def __init__(self,restaurantID, restaurantName,address, contactNumber,ownerID="", aiID=None, tableID=None, reservationID=None, photoURL=None):

        self.restaurantID = restaurantID
        self.restaurantName = restaurantName
        self.address = address
        self.contactNumber = contactNumber
        self.ownerID = ownerID
        self.aiID = aiID
        self.tableID = tableID
        self.reservationID = reservationID
        self.photoURL = photoURL


    def to_dict(self):

        return {
        "restaurantID": self.restaurantID,
        "restaurantName": self.restaurantName,
        "address": self.address,
        "contactNumber": self.contactNumber,
        "ownerID": self.ownerID,
        "aiID": self.aiID,
        "tableID": self.tableID,
        "reservationID": self.reservationID,
        "photoURL": self.photoURL
        }

        