class Patron:
    def __init__(self,patronID, firstname, lastname, email, password, position, middlename=""):
        
        self.patronID = patronID
        self.firstname = firstname
        self.middlename = middlename 
        self.lastname = lastname
        self.email = email
        self.password = password
        self.position = position

    def to_dict(self):

        return {
        "PatronID": self.patronID,
        "firstname": self.firstname,
        "middlename": self.middlename,
        "lastname": self.lastname,
        "email": self.email,
        "password": self.password,
        "position": self.position
        }
