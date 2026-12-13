
import os
from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from database import get_db
import models

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "route53-clone-secret-key-change-in-production"
)
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


class User(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    username: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    disabled: bool = False


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def ensure_demo_users(db: Session):
    demo_users = [
        {
            "username": "admin",
            "email": "admin@route53.local",
            "full_name": "Route53 Administrator",
            "password": "admin123",
        },
        {
            "username": "user",
            "email": "user@route53.local",
            "full_name": "Regular User",
            "password": "user123",
        },
    ]

    for item in demo_users:
        existing = db.query(models.User).filter(
            models.User.username == item["username"]
        ).first()

        if not existing:
            db.add(
                models.User(
                    username=item["username"],
                    email=item["email"],
                    full_name=item["full_name"],
                    hashed_password=get_password_hash(item["password"]),
                    is_active=1,
                )
            )

    db.commit()


def authenticate_user(
    db: Session, username: str, password: str
):
    user = db.query(models.User).filter(
        models.User.username == username
    ).first()

    if not user or not verify_password(password, user.hashed_password):
        return None

    return user


def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None
) -> str:
    to_encode = data.copy()

    expire = datetime.utcnow() + (
        expires_delta or timedelta(minutes=15)
    )

    to_encode.update({"exp": expire})

    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        username = payload.get("sub")

        if username is None:
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    db_user = db.query(models.User).filter(
        models.User.username == username
    ).first()

    if db_user is None:
        raise credentials_exception

    return User(
        username=db_user.username,
        email=db_user.email,
        full_name=db_user.full_name,
        disabled=not bool(db_user.is_active),
    )


async def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    if current_user.disabled:
        raise HTTPException(
            status_code=400,
            detail="Inactive user"
        )

    return current_user
