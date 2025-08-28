from fastapi import FastAPI, APIRouter
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path

# Import route modules
from routes import auth, manga, chapters, genres, uploads

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="MangaLIB API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Health check endpoint
@api_router.get("/")
async def root():
    return {"message": "MangaLIB API is running!", "version": "1.0.0"}

# Include all routers
api_router.include_router(auth.router)
api_router.include_router(manga.router)
api_router.include_router(chapters.router)
api_router.include_router(genres.router)
api_router.include_router(uploads.router)

# Include the main API router in the app
app.include_router(api_router)

# Mount static files for uploads
upload_dir = "/app/uploads"
os.makedirs(upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=upload_dir), name="uploads")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db_client():
    """Initialize database connection and run seeds if needed"""
    logger.info("Starting up MangaLIB API...")
    
    # Test database connection
    try:
        await client.admin.command('ping')
        logger.info("✅ Connected to MongoDB successfully")
    except Exception as e:
        logger.error(f"❌ Failed to connect to MongoDB: {e}")
    
    # Run database seeding
    try:
        from seed_data import seed_database
        await seed_database()
    except Exception as e:
        logger.warning(f"⚠️ Database seeding failed: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
    logger.info("🔌 Disconnected from MongoDB")
