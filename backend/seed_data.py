"""
Seed initial data for MangaLIB
Run this script to populate the database with sample data
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Sample manga data (matching mock.js)
SAMPLE_MANGA = [
    {
        "title": "Ручной зверь злодейки",
        "title_original": "The Villainess's Pet Beast",
        "description": "История о злодейке и её верном спутнике-звере. Приключения в фэнтезийном мире полны магии и интриг.",
        "genres": ["Фэнтези", "Романтика", "Драма"],
        "type": "manhwa",
        "status": "ongoing",
        "author": "Неизвестный автор",
        "artist": "Неизвестный художник",
        "year": 2023,
        "cover_image": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=400&fit=crop",
        "chapters": [
            {
                "number": 102,
                "title": "Новый союз",
                "pages": [],
                "release_date": datetime.utcnow(),
                "views": 1250
            }
        ],
        "views": 15420,
        "rating": 4.5,
        "bookmarks_count": 892,
        "uploader_id": "default_user",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "title": "Завтрашний Джо",
        "title_original": "Ashita no Joe",
        "description": "Классическая история о боксёре, который поднимается со дна общества к вершинам спорта.",
        "genres": ["Спорт", "Драма", "Повседневность"],
        "type": "manga",
        "status": "completed",
        "author": "Асао Такамори",
        "artist": "Тэцуя Тиба",
        "year": 1968,
        "cover_image": "https://images.unsplash.com/photo-1573406221585-4b2c9e60eebc?w=300&h=400&fit=crop",
        "chapters": [
            {
                "number": 124,
                "title": "Финальный бой",
                "pages": [],
                "release_date": datetime.utcnow(),
                "views": 3420
            }
        ],
        "views": 45230,
        "rating": 4.8,
        "bookmarks_count": 2150,
        "uploader_id": "default_user",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "title": "Отношения, случайно...",
        "title_original": "Accidentally in Love",
        "description": "Романтическая комедия о случайно возникших отношениях между одноклассниками.",
        "genres": ["Романтика", "Комедия", "Школа"],
        "type": "manhwa",
        "status": "ongoing",
        "author": "Неизвестный автор",
        "artist": "Неизвестный художник",
        "year": 2022,
        "cover_image": "https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=300&h=400&fit=crop",
        "chapters": [
            {
                "number": 124,
                "title": "Первое свидание",
                "pages": [],
                "release_date": datetime.utcnow(),
                "views": 2100
            }
        ],
        "views": 28500,
        "rating": 4.2,
        "bookmarks_count": 1320,
        "uploader_id": "default_user",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    },
    {
        "title": "Герой напрокат",
        "title_original": "Rent-a-Hero",
        "description": "Парень подрабатывает героем на заказ, но сталкивается с настоящими угрозами.",
        "genres": ["Боевик", "Комедия", "Супергерои"],
        "type": "manhwa",
        "status": "ongoing",
        "author": "Неизвестный автор",
        "artist": "Неизвестный художник",
        "year": 2023,
        "cover_image": "https://images.unsplash.com/photo-1626278664285-f796b9ee7806?w=300&h=400&fit=crop",
        "chapters": [
            {
                "number": 7,
                "title": "Первое задание",
                "pages": [],
                "release_date": datetime.utcnow(),
                "views": 890
            }
        ],
        "views": 8920,
        "rating": 4.0,
        "bookmarks_count": 520,
        "uploader_id": "default_user",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
]

async def seed_database():
    """Seed the database with initial data"""
    
    # Connect to MongoDB
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    try:
        print("🌱 Seeding database with sample data...")
        
        # Clear existing data (optional - comment out if you want to keep existing data)
        # await db.manga.delete_many({})
        # print("🗑️ Cleared existing manga data")
        
        # Check if data already exists
        existing_count = await db.manga.count_documents({})
        if existing_count > 0:
            print(f"📊 Found {existing_count} existing manga entries")
            return
        
        # Insert sample manga
        result = await db.manga.insert_many(SAMPLE_MANGA)
        print(f"✅ Inserted {len(result.inserted_ids)} manga entries")
        
        # Create indexes for better performance
        await db.manga.create_index("title")
        await db.manga.create_index("genres")
        await db.manga.create_index("type")
        await db.manga.create_index("status")
        await db.manga.create_index("views")
        await db.manga.create_index("rating")
        await db.manga.create_index("bookmarks_count")
        await db.manga.create_index("created_at")
        await db.manga.create_index("updated_at")
        
        await db.users.create_index("username", unique=True)
        await db.users.create_index("email", unique=True)
        
        print("📊 Created database indexes")
        print("🎉 Database seeding completed successfully!")
        
    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())