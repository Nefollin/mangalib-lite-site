from fastapi import APIRouter, HTTPException, status, Depends
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import timedelta
from bson import ObjectId

from models import User, UserCreate, UserLogin, UserProfile, Token, SuccessResponse
from auth import (
    get_password_hash, 
    verify_password, 
    create_access_token, 
    ACCESS_TOKEN_EXPIRE_MINUTES,
    get_current_user
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

# Dependency to get database
async def get_database():
    from server import db
    return db

@router.post("/register", response_model=Token)
async def register_user(
    user_data: UserCreate,
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Register a new user"""
    
    # Check if username already exists
    existing_user = await db.users.find_one({"username": user_data.username})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    # Check if email already exists
    existing_email = await db.users.find_one({"email": user_data.email})
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Hash password and create user
    hashed_password = get_password_hash(user_data.password)
    user_dict = user_data.dict()
    user_dict["password"] = hashed_password
    
    # Don't include ID - let MongoDB generate it
    user_dict.pop("id", None)  # Remove any id field
    
    # Insert user to database
    result = await db.users.insert_one(user_dict)
    user_id = str(result.inserted_id)
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user_id}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/login", response_model=Token)
async def login_user(
    user_credentials: UserLogin,
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Login user"""
    
    # Find user by username
    user_doc = await db.users.find_one({"username": user_credentials.username})
    if not user_doc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password"
        )
    
    # Verify password
    if not verify_password(user_credentials.password, user_doc["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password"
        )
    
    # Check if user is active
    if not user_doc.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account is disabled"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user_doc["_id"])}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/profile", response_model=UserProfile)
async def get_user_profile(
    current_user: User = Depends(get_current_user)
):
    """Get current user profile"""
    return UserProfile(
        id=str(current_user.id),
        username=current_user.username,
        created_at=current_user.created_at,
        bookmarks_count=len(current_user.bookmarks),
        reading_progress_count=len(current_user.reading_history)
    )

@router.post("/logout", response_model=SuccessResponse)
async def logout_user():
    """Logout user (client should delete token)"""
    return SuccessResponse(message="Successfully logged out")

@router.get("/verify", response_model=SuccessResponse)
async def verify_token(
    current_user: User = Depends(get_current_user)
):
    """Verify if token is valid"""
    return SuccessResponse(message="Token is valid")