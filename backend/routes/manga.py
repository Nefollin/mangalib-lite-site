from fastapi import APIRouter, HTTPException, status, Depends, Query, UploadFile, File
from motor.motor_asyncio import AsyncIOMotorClient
from typing import List, Optional
from bson import ObjectId
import os
import uuid
from datetime import datetime

from models import (
    Manga, MangaCreate, MangaUpdate, Chapter, ChapterCreate, 
    User, SuccessResponse, ReadingProgress
)
from auth import get_current_user, get_current_user_optional

router = APIRouter(prefix="/manga", tags=["Manga"])

# Dependency to get database
async def get_database():
    from server import db
    return db

# File upload directory
UPLOAD_DIR = "/app/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

async def save_uploaded_file(upload_file: UploadFile, folder: str = "covers") -> str:
    """Save uploaded file and return file path"""
    # Create unique filename
    file_extension = upload_file.filename.split(".")[-1] if "." in upload_file.filename else "jpg"
    unique_filename = f"{uuid.uuid4()}.{file_extension}"
    
    # Create folder if not exists
    folder_path = os.path.join(UPLOAD_DIR, folder)
    os.makedirs(folder_path, exist_ok=True)
    
    # Save file
    file_path = os.path.join(folder_path, unique_filename)
    with open(file_path, "wb") as buffer:
        content = await upload_file.read()
        buffer.write(content)
    
    return f"/uploads/{folder}/{unique_filename}"

@router.get("/featured", response_model=List[Manga])
async def get_featured_manga(
    limit: int = Query(default=8, le=20),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get featured manga (most popular)"""
    cursor = db.manga.find().sort("bookmarks_count", -1).limit(limit)
    manga_list = []
    
    async for manga_doc in cursor:
        # Convert ObjectId to string
        manga_doc['_id'] = str(manga_doc['_id'])
        manga_list.append(Manga(**manga_doc))
    
    return manga_list

@router.get("/trending", response_model=List[Manga])
async def get_trending_manga(
    period: str = Query(default="day", regex="^(day|week|month)$"),
    limit: int = Query(default=10, le=20),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get trending manga by period"""
    # For now, return by views (in production, you'd track views by period)
    cursor = db.manga.find().sort("views", -1).limit(limit)
    manga_list = []
    
    async for manga_doc in cursor:
        # Convert ObjectId to string
        manga_doc['_id'] = str(manga_doc['_id'])
        manga_list.append(Manga(**manga_doc))
    
    return manga_list

@router.get("/popular", response_model=List[Manga])
async def get_popular_manga(
    limit: int = Query(default=10, le=20),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get popular manga"""
    cursor = db.manga.find().sort("rating", -1).limit(limit)
    manga_list = []
    
    async for manga_doc in cursor:
        # Convert ObjectId to string
        manga_doc['_id'] = str(manga_doc['_id'])
        manga_list.append(Manga(**manga_doc))
    
    return manga_list

@router.get("/latest", response_model=List[Manga])
async def get_latest_manga(
    limit: int = Query(default=10, le=20),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get latest manga releases"""
    cursor = db.manga.find().sort("updated_at", -1).limit(limit)
    manga_list = []
    
    async for manga_doc in cursor:
        # Convert ObjectId to string
        manga_doc['_id'] = str(manga_doc['_id'])
        manga_list.append(Manga(**manga_doc))
    
    return manga_list

@router.get("/search", response_model=List[Manga])
async def search_manga(
    q: str = Query(..., min_length=1),
    genre: Optional[str] = None,
    type: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = Query(default=20, le=50),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Search manga by title and filters"""
    
    # Build query
    query = {"title": {"$regex": q, "$options": "i"}}
    
    if genre:
        query["genres"] = genre
    if type:
        query["type"] = type  
    if status:
        query["status"] = status
    
    cursor = db.manga.find(query).limit(limit)
    manga_list = []
    
    async for manga_doc in cursor:
        # Convert ObjectId to string
        manga_doc['_id'] = str(manga_doc['_id'])
        manga_list.append(Manga(**manga_doc))
    
    return manga_list

@router.get("/{manga_id}", response_model=Manga)
async def get_manga_details(
    manga_id: str,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get specific manga details"""
    
    if not ObjectId.is_valid(manga_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid manga ID"
        )
    
    manga_doc = await db.manga.find_one({"_id": ObjectId(manga_id)})
    if not manga_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Manga not found"
        )
    
    # Increment view count (only once per user per session)
    await db.manga.update_one(
        {"_id": ObjectId(manga_id)},
        {"$inc": {"views": 1}}
    )
    
    # Convert ObjectId to string for Pydantic model
    manga_doc["_id"] = str(manga_doc["_id"])
    
    return Manga(**manga_doc)

@router.post("/create", response_model=Manga)
async def create_manga(
    manga_data: MangaCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Create new manga"""
    
    manga_dict = manga_data.dict()
    manga_dict["uploader_id"] = str(current_user.id)
    
    # Don't include ID - let MongoDB generate it
    manga_dict.pop("id", None)  # Remove any id field
    
    # Insert to database
    result = await db.manga.insert_one(manga_dict)
    
    # Get created manga
    created_manga = await db.manga.find_one({"_id": result.inserted_id})
    # Convert ObjectId to string for Pydantic model
    created_manga["_id"] = str(created_manga["_id"])
    return Manga(**created_manga)

@router.post("/{manga_id}/cover", response_model=SuccessResponse)
async def upload_manga_cover(
    manga_id: str,
    cover_image: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Upload manga cover image"""
    
    if not ObjectId.is_valid(manga_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid manga ID"
        )
    
    # Check if manga exists and user is the uploader
    manga_doc = await db.manga.find_one({"_id": ObjectId(manga_id)})
    if not manga_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Manga not found"
        )
    
    if manga_doc["uploader_id"] != str(current_user.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to modify this manga"
        )
    
    # Save cover image
    cover_path = await save_uploaded_file(cover_image, "covers")
    
    # Update manga with cover path
    await db.manga.update_one(
        {"_id": ObjectId(manga_id)},
        {
            "$set": {
                "cover_image": cover_path,
                "updated_at": datetime.utcnow()
            }
        }
    )
    
    return SuccessResponse(message="Cover image uploaded successfully")

@router.post("/{manga_id}/bookmark", response_model=SuccessResponse)
async def toggle_bookmark(
    manga_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Toggle bookmark for manga"""
    
    if not ObjectId.is_valid(manga_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid manga ID"
        )
    
    # Check if manga exists
    manga_exists = await db.manga.find_one({"_id": ObjectId(manga_id)})
    if not manga_exists:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Manga not found"
        )
    
    user_id = str(current_user.id)
    
    # Check if already bookmarked
    if manga_id in current_user.bookmarks:
        # Remove bookmark
        await db.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$pull": {"bookmarks": manga_id}}
        )
        await db.manga.update_one(
            {"_id": ObjectId(manga_id)},
            {"$inc": {"bookmarks_count": -1}}
        )
        message = "Bookmark removed"
    else:
        # Add bookmark
        await db.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$push": {"bookmarks": manga_id}}
        )
        await db.manga.update_one(
            {"_id": ObjectId(manga_id)},
            {"$inc": {"bookmarks_count": 1}}
        )
        message = "Bookmark added"
    
    return SuccessResponse(message=message)

@router.get("/user/bookmarks", response_model=List[Manga])
async def get_user_bookmarks(
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get user's bookmarked manga"""
    
    bookmark_ids = [ObjectId(manga_id) for manga_id in current_user.bookmarks if ObjectId.is_valid(manga_id)]
    
    cursor = db.manga.find({"_id": {"$in": bookmark_ids}})
    manga_list = []
    
    async for manga_doc in cursor:
        # Convert ObjectId to string
        manga_doc['_id'] = str(manga_doc['_id'])
        manga_list.append(Manga(**manga_doc))
    
    return manga_list