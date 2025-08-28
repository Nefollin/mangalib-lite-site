from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorClient
from typing import List, Dict

router = APIRouter(prefix="/genres", tags=["Genres"])

# Dependency to get database
async def get_database():
    from server import db
    return db

# Predefined genres list (same as in mock data)
GENRES_LIST = [
    "Арт", "Боевик", "Боевые искусства", "Вампиры", "Гарем", "Гендерная интрига",
    "Героическое фэнтези", "Демоны", "Детектив", "Драма", "Игра", "История",
    "Комедия", "Магия", "Махо-сёдзё", "Меха", "Мистика", "Научная фантастика",
    "Повседневность", "Постапокалиптика", "Приключения", "Психология", "Романтика",
    "Самурайский боевик", "Сверхъестественное", "Сёдзё", "Сёдзё-ай", "Сёнэн",
    "Сёнэн-ай", "Спорт", "Супергерои", "Трагедия", "Триллер", "Ужасы", "Фантастика",
    "Фэнтези", "Школа", "Этти", "Юри", "Яой"
]

MANGA_TYPES = [
    {"id": "manga", "name": "Манга", "count": 0},
    {"id": "manhwa", "name": "Манхва", "count": 0},
    {"id": "manhua", "name": "Манхуа", "count": 0},
    {"id": "oel", "name": "OEL-манга", "count": 0},
    {"id": "comics", "name": "Комиксы", "count": 0}
]

@router.get("/", response_model=List[str])
async def get_genres():
    """Get all available genres"""
    return GENRES_LIST

@router.get("/types", response_model=List[Dict])
async def get_manga_types(
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get manga types with counts"""
    
    # Get counts from database
    types_with_counts = []
    
    for manga_type in MANGA_TYPES:
        count = await db.manga.count_documents({"type": manga_type["id"]})
        types_with_counts.append({
            **manga_type,
            "count": count
        })
    
    return types_with_counts

@router.get("/popular", response_model=List[str])
async def get_popular_genres(
    limit: int = 10,
    db: AsyncIOMotorClient = Depends(get_database)
):
    """Get most popular genres by usage"""
    
    # Aggregate to count genre usage
    pipeline = [
        {"$unwind": "$genres"},
        {"$group": {"_id": "$genres", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": limit},
        {"$project": {"_id": 1}}
    ]
    
    result = await db.manga.aggregate(pipeline).to_list(length=limit)
    popular_genres = [item["_id"] for item in result]
    
    # Return popular genres, fallback to predefined list if no data
    return popular_genres if popular_genres else GENRES_LIST[:limit]