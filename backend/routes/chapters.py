from fastapi import APIRouter, HTTPException, status, Depends, UploadFile, File
from motor.motor_asyncio import AsyncIOMotorClient
from typing import List
from bson import ObjectId
import os
import uuid
from datetime import datetime

from models import Manga, Chapter, ChapterCreate, User, SuccessResponse, ReadingProgress
from auth import get_current_user

router = APIRouter(prefix="/chapters", tags=["Chapters"])

# Dependency to get database
async def get_database():
    from server import db
    return db

# File upload directory
UPLOAD_DIR = "/app/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

async def save_chapter_pages(uploaded_files: List[UploadFile], manga_id: str, chapter_num: int) -> List[str]:
    """Save chapter page images and return file paths"""
    page_paths = []
    
    # Create chapter folder
    chapter_folder = f"pages/{manga_id}/chapter_{chapter_num}"
    folder_path = os.path.join(UPLOAD_DIR, chapter_folder)
    os.makedirs(folder_path, exist_ok=True)
    
    for i, upload_file in enumerate(uploaded_files):
        # Create unique filename with page number
        file_extension = upload_file.filename.split(".")[-1] if "." in upload_file.filename else "jpg"
        filename = f"page_{i+1:03d}.{file_extension}"
        
        # Save file
        file_path = os.path.join(folder_path, filename)
        with open(file_path, "wb") as buffer:
            content = await upload_file.read()
            buffer.write(content)
        
        page_paths.append(f"/uploads/{chapter_folder}/{filename}")
    
    return page_paths

@router.get("/{manga_id}/chapters", response_model=List[Chapter])
async def get_manga_chapters(
    manga_id: str,
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get all chapters for a manga"""
    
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
    
    chapters = manga_doc.get("chapters", [])
    return [Chapter(**chapter) for chapter in chapters]

@router.get("/{manga_id}/chapters/{chapter_number}", response_model=Chapter)
async def get_chapter_details(
    manga_id: str,
    chapter_number: int,
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get specific chapter details"""
    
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
    
    # Find specific chapter
    chapters = manga_doc.get("chapters", [])
    chapter = next((ch for ch in chapters if ch["number"] == chapter_number), None)
    
    if not chapter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chapter not found"
        )
    
    # Increment chapter views
    await db.manga.update_one(
        {"_id": ObjectId(manga_id), "chapters.number": chapter_number},
        {"$inc": {"chapters.$.views": 1}}
    )
    
    return Chapter(**chapter)

@router.post("/{manga_id}/chapters", response_model=SuccessResponse)
async def create_chapter(
    manga_id: str,
    chapter_data: ChapterCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Create new chapter for manga"""
    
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
    
    # Check if chapter number already exists
    chapters = manga_doc.get("chapters", [])
    if any(ch["number"] == chapter_data.number for ch in chapters):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Chapter number already exists"
        )
    
    # Create new chapter
    new_chapter = Chapter(
        number=chapter_data.number,
        title=chapter_data.title,
        pages=[],  # Will be added when pages are uploaded
        release_date=datetime.utcnow(),
        views=0
    )
    
    # Add chapter to manga
    await db.manga.update_one(
        {"_id": ObjectId(manga_id)},
        {
            "$push": {"chapters": new_chapter.dict()},
            "$set": {"updated_at": datetime.utcnow()}
        }
    )
    
    return SuccessResponse(message="Chapter created successfully")

@router.post("/{manga_id}/chapters/{chapter_number}/pages", response_model=SuccessResponse)
async def upload_chapter_pages(
    manga_id: str,
    chapter_number: int,
    pages: List[UploadFile] = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Upload pages for a chapter"""
    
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
    
    # Check if chapter exists
    chapters = manga_doc.get("chapters", [])
    chapter_index = next((i for i, ch in enumerate(chapters) if ch["number"] == chapter_number), None)
    
    if chapter_index is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chapter not found"
        )
    
    # Validate file types
    allowed_types = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    for page in pages:
        if page.content_type not in allowed_types:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file type: {page.content_type}. Allowed types: jpeg, jpg, png, webp"
            )
    
    # Save chapter pages
    page_paths = await save_chapter_pages(pages, manga_id, chapter_number)
    
    # Update chapter with page paths
    await db.manga.update_one(
        {"_id": ObjectId(manga_id), "chapters.number": chapter_number},
        {
            "$set": {
                "chapters.$.pages": page_paths,
                "updated_at": datetime.utcnow()
            }
        }
    )
    
    return SuccessResponse(message=f"Uploaded {len(page_paths)} pages successfully")

@router.post("/reading/progress", response_model=SuccessResponse)
async def update_reading_progress(
    manga_id: str,
    chapter_number: int,
    page_number: int = 0,
    current_user: User = Depends(get_current_user),
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Update reading progress for user"""
    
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
    
    # Create or update reading progress
    progress = ReadingProgress(
        manga_id=manga_id,
        last_chapter=chapter_number,
        last_page=page_number,
        read_at=datetime.utcnow()
    )
    
    # Remove existing progress for this manga
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$pull": {"reading_history": {"manga_id": manga_id}}}
    )
    
    # Add new progress
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$push": {"reading_history": progress.dict()}}
    )
    
    return SuccessResponse(message="Reading progress updated")

@router.get("/reading/history", response_model=List[ReadingProgress])
async def get_reading_history(
    current_user: User = Depends(get_current_user)
):
    """Get user's reading history"""
    return current_user.reading_history