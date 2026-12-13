
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import timedelta

from database import get_db
import models

from auth import (
    authenticate_user,
    create_access_token,
    get_current_active_user,
    get_password_hash,
    ensure_demo_users,
    User,
    Token,
    ACCESS_TOKEN_EXPIRE_MINUTES,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    username: str
    email: str
    full_name: str
    password: str


@router.post("/register", response_model=User)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):
    if len(data.username.strip()) < 3:
        raise HTTPException(400, "Username must have at least 3 characters")

    if len(data.password) < 6:
        raise HTTPException(400, "Password must have at least 6 characters")

    ensure_demo_users(db)

    existing_user = db.query(models.User).filter(
        (models.User.username == data.username) |
        (models.User.email == data.email)
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Username or email already registered"
        )

    new_user = models.User(
        username=data.username.strip(),
        email=data.email,
        full_name=data.full_name.strip(),
        hashed_password=get_password_hash(data.password),
        is_active=1
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return User(
        username=new_user.username,
        email=new_user.email,
        full_name=new_user.full_name,
        disabled=False
    )


@router.post("/login", response_model=Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    ensure_demo_users(db)

    user = authenticate_user(
        db,
        form_data.username,
        form_data.password
    )

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        data={"sub": user.username},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.get("/me", response_model=User)
async def read_users_me(
    current_user: User = Depends(get_current_active_user)
):
    return current_user
