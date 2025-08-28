from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
import uuid

# Custom ObjectId field for Pydantic v2
class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(cls, source_type, handler):
        return {
            "type": "str",
            "python_name": cls.__name__,
        }

    @classmethod
    def validate(cls, v):
        if isinstance(v, ObjectId):
            return v
        if isinstance(v, str) and ObjectId.is_valid(v):
            return ObjectId(v)
        raise ValueError("Invalid ObjectId")

# Reading Progress Model
class ReadingProgress(BaseModel):
    manga_id: str
    last_chapter: int
    last_page: int = 0
    read_at: datetime = Field(default_factory=datetime.utcnow)

# User Model
class User(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(ObjectId()), alias="_id")
    username: str = Field(..., min_length=3, max_length=20)
    email: EmailStr
    password: str  # Will be hashed
    bookmarks: List[str] = Field(default_factory=list)  # Manga IDs
    reading_history: List[ReadingProgress] = Field(default_factory=list)
    preferences: dict = Field(default_factory=lambda: {"theme": "light", "reading_mode": "vertical"})
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

# User Creation Model (for registration)
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=20)
    email: EmailStr
    password: str = Field(..., min_length=6)

# User Login Model
class UserLogin(BaseModel):
    username: str
    password: str

# User Public Profile (without sensitive data)
class UserProfile(BaseModel):
    id: str
    username: str
    created_at: datetime
    bookmarks_count: int = 0
    reading_progress_count: int = 0

# Chapter Model
class Chapter(BaseModel):
    number: int
    title: str
    pages: List[str] = Field(default_factory=list)  # Image file paths/URLs
    release_date: datetime = Field(default_factory=datetime.utcnow)
    views: int = 0

# Manga Model
class Manga(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(ObjectId()), alias="_id")
    title: str = Field(..., min_length=1, max_length=200)
    title_original: Optional[str] = None
    description: str = ""
    genres: List[str] = Field(default_factory=list)
    type: str = Field(default="manga")  # manga, manhwa, manhua, oel, comics
    status: str = Field(default="ongoing")  # ongoing, completed, hiatus
    author: str = ""
    artist: str = ""
    year: Optional[int] = None
    cover_image: str = ""  # Cover image file path/URL
    chapters: List[Chapter] = Field(default_factory=list)
    views: int = 0
    rating: float = 0.0
    bookmarks_count: int = 0
    uploader_id: str  # User who uploaded this manga
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

# Manga Creation Model
class MangaCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    title_original: Optional[str] = None
    description: str = ""
    genres: List[str] = Field(default_factory=list)
    type: str = Field(default="manga")
    status: str = Field(default="ongoing")
    author: str = ""
    artist: str = ""
    year: Optional[int] = None

# Manga Update Model
class MangaUpdate(BaseModel):
    title: Optional[str] = None
    title_original: Optional[str] = None
    description: Optional[str] = None
    genres: Optional[List[str]] = None
    status: Optional[str] = None
    author: Optional[str] = None
    artist: Optional[str] = None
    year: Optional[int] = None

# Chapter Creation Model
class ChapterCreate(BaseModel):
    number: int
    title: str

# Token Response Model
class Token(BaseModel):
    access_token: str
    token_type: str

# Generic Response Models
class SuccessResponse(BaseModel):
    success: bool = True
    message: str

class ErrorResponse(BaseModel):
    success: bool = False
    message: str
    detail: Optional[str] = None