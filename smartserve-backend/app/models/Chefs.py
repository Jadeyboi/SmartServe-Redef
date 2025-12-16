class Chef:
    def __init__(self,chefID, firstname, lastname, email, password, position, middlename="",restaurantID=None):
        
        self.chefID = chefID
        self.firstname = firstname
        self.middlename = middlename 
        self.lastname = lastname
        self.email = email
        self.password = password
        self.position = position
        self.restaurantID = restaurantID

    def to_dict(self):

        return {
        "chefID": self.chefID,
        "firstname": self.firstname,
        "middlename": self.middlename,
        "lastname": self.lastname,
        "email": self.email,
        "password": self.password,
        "position": self.position,
        "restasurantID": self.restaurantID
        }
