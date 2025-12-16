class Message:
    def __init__(
        self,
        messageID,
        customerName,
        customerEmail,
        customerPhone,
        restaurantID,
        subject,
        message,
        timestamp,
        status="unread",
        reply=None,
        repliedAt=None,
        repliedBy=None
    ):
        self.messageID = messageID
        self.customerName = customerName
        self.customerEmail = customerEmail
        self.customerPhone = customerPhone
        self.restaurantID = restaurantID
        self.subject = subject
        self.message = message
        self.timestamp = timestamp
        self.status = status  # "unread", "read", "replied"
        self.reply = reply
        self.repliedAt = repliedAt
        self.repliedBy = repliedBy

    def to_dict(self):
        return {
            "messageID": self.messageID,
            "customerName": self.customerName,
            "customerEmail": self.customerEmail,
            "customerPhone": self.customerPhone,
            "restaurantID": self.restaurantID,
            "subject": self.subject,
            "message": self.message,
            "timestamp": self.timestamp,
            "status": self.status,
            "reply": self.reply,
            "repliedAt": self.repliedAt,
            "repliedBy": self.repliedBy
        }
