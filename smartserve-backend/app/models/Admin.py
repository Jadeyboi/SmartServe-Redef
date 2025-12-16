class Admin:
    def __init__(self, adminID, firstname, lastname, email, password, position, middlename="", restaurantID=None):
        
        self.adminID = adminID
        self.firstname = firstname
        self.lastname = lastname
        self.middlename = middlename 
        self.email = email
        self.password = password
        self.position = position
        self.restaurantID = restaurantID

    def to_dict(self):

        return {
        "adminID": self.adminID,
        "firstname": self.firstname,
        "middlename": self.middlename,
        "lastname": self.lastname,
        "email": self.email,
        "password": self.password,
        "position": self.position,
        "restaurantID": self.restaurantID,
        }
