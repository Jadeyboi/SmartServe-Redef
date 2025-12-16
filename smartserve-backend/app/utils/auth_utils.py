# utils/auth_utils.py
import jwt
import datetime
import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
JWT_EXPIRATION_MINUTES = int(os.getenv("JWT_EXPIRATION_MINUTES", 30))
REFRESH_EXPIRATION_DAYS = int(os.getenv("REFRESH_EXPIRATION_DAYS", 7))

class AuthUtils:
    @staticmethod
    def generate_tokens(user_id, email, role):
        now = datetime.datetime.utcnow()

        access_payload = {
            "sub": user_id,
            "email": email,
            "role": role.lower(),
            "exp": now + datetime.timedelta(minutes=JWT_EXPIRATION_MINUTES),
            "iat": now
        }

        refresh_payload = access_payload.copy()
        refresh_payload["exp"] = now + datetime.timedelta(days=REFRESH_EXPIRATION_DAYS)

        access_token = jwt.encode(access_payload, SECRET_KEY, algorithm=JWT_ALGORITHM)
        refresh_token = jwt.encode(refresh_payload, SECRET_KEY, algorithm=JWT_ALGORITHM)

        return access_token, refresh_token


    @staticmethod
    def decode_token(token):
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[JWT_ALGORITHM])
            return payload 
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None