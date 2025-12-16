class Owner:
    def __init__(self,ownerID, firstname, lastname, email, password, position, middlename="",restaurantID = None):

        self.ownerID = ownerID
        self.firstname = firstname
        self.middlename = middlename 
        self.lastname = lastname
        self.email = email
        self.password = password
        self.position = position
        self.restaurantID = restaurantID

    def to_dict(self):

        return {
        "ownerID": self.ownerID,
        "firstname": self.firstname,
        "middlename": self.middlename,
        "lastname": self.lastname,
        "email": self.email,
        "password": self.password,
        "position": self.position,
        "restaurantID": self.restaurantID
        }
