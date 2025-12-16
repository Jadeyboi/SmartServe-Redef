class Dish:
    def __init__(self,dishID,imageURL,dishName,dishDescription,price,category, status,menuID):

        self.dishID = dishID
        self.imageURL = imageURL
        self.dishName = dishName
        self.dishDescription = dishDescription
        self.price = price
        self.category = category
        self.status = status
        self.menuID = menuID


    def to_dict(self):

        return {
        "dishID": self.dishID,
        "imageURL": self.imageURL,
        "dishName": self.dishName,
        "dishDescription": self.dishDescription,
        "price": self.price,
        "category": self.category,
        "status": self.status,
        "menuID": self.menuID
        }

