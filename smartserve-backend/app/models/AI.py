class AI:
    def __init__(self, aiID, aiName, restaurantID, urlStream=None):
        self.aiID = aiID
        self.aiName = aiName
        self.restaurantID = restaurantID
        self.urlStream = urlStream  

    def to_dict(self):
        return {
            "aiID": self.aiID,
            "aiName": self.aiName,
            "restaurantID": self.restaurantID,
            "urlStream": self.urlStream, 
        }
