class Staff:
    def __init__(self,staffID, firstname, lastname, email, password, position, middlename="",restaurantID=None, contactNumber="", joinDate=""):

        self.staffID = staffID
        self.firstname = firstname
        self.middlename = middlename 
        self.lastname = lastname
        self.email = email
        self.password = password
        self.position = position
        self.restaurantID = restaurantID
        self.contactNumber = contactNumber
        self.joinDate = joinDate

    def to_dict(self):
        
        return {
        "staffID": self.staffID,
        "firstname": self.firstname,
        "middlename": self.middlename,
        "lastname": self.lastname,
        "email": self.email,
        "password": self.password,
        "position": self.position,
        "restaurantID": self.restaurantID,
        "contactNumber": self.contactNumber,
        "joinDate": self.joinDate
        }
