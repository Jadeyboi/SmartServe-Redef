class Menu:
    def __init__(self,menuID,menuName, restaurantID):

        self.menuID = menuID
        self.menuName = menuName
        self.restaurantID = restaurantID

    def to_dict(self):

        return {
        "menuID": self.menuID,
        "menuName": self.menuName,
        "restaurantID": self.restaurantID
        }
