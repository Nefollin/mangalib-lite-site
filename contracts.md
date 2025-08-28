# MangaLIB Clone - Full Stack Integration Contracts

## API Endpoints Required

### Manga Management
```
GET /api/manga/featured - Get featured manga carousel
GET /api/manga/trending - Get trending manga by period (day/week/month)  
GET /api/manga/popular - Get popular manga
GET /api/manga/latest - Get latest manga releases
GET /api/manga/:id - Get specific manga details
GET /api/manga/:id/chapters - Get chapters for specific manga
POST /api/manga/:id/bookmark - Bookmark manga (auth required)
GET /api/user/bookmarks - Get user bookmarks (auth required)
```

### Search & Filtering
```
GET /api/search?q=:query - Search manga by title
GET /api/genres - Get all available genres
GET /api/manga?genre=:genre&type=:type&status=:status - Filter manga
```

### User Authentication  
```
POST /api/auth/register - User registration
POST /api/auth/login - User login
GET /api/auth/profile - Get user profile (auth required)
POST /api/auth/logout - Logout user
```

### Reading Progress
```
POST /api/reading/progress - Update reading progress
GET /api/reading/history - Get reading history (auth required)
```

## Mock Data Currently Used

### Featured Manga (/frontend/src/data/mock.js)
- **featuredManga**: Array of 8 manga items with id, title, genre, chapter, image, status
- **nowReadingSections**: Object with news, trending, popular arrays

### Genres and Types
- **genres**: Array of 40+ genre names in Russian
- **mangaTypes**: Array of manga types (Манга, Манхва, Манхуа, OEL-манга, Комиксы)

## Database Models Needed

### Manga Model
```javascript
{
  _id: ObjectId,
  title: String (required),
  titleOriginal: String,
  description: String,
  genre: [String],
  type: String, // "manga" | "manhwa" | "manhua" | "oel" | "comics"
  status: String, // "ongoing" | "completed" | "hiatus"
  author: String,
  artist: String,
  year: Number,
  coverImage: String,
  chapters: [{
    number: Number,
    title: String,
    releaseDate: Date,
    pages: [String] // Image URLs
  }],
  views: Number,
  rating: Number,
  bookmarks: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### User Model
```javascript
{
  _id: ObjectId,
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  bookmarks: [ObjectId], // References to Manga
  readingHistory: [{
    mangaId: ObjectId,
    lastChapter: Number,
    lastPage: Number,
    readAt: Date
  }],
  preferences: {
    theme: String,
    readingMode: String
  },
  createdAt: Date
}
```

## Frontend Integration Points

### Components to Update
1. **FeaturedCarousel.jsx**: Replace `featuredManga` import with API call
2. **NowReadingSection.jsx**: Replace `nowReadingSections` with API calls
3. **Header.jsx**: Implement search functionality with API
4. **MangaCard.jsx**: Add click handlers for manga details page

### New Components Needed
1. **MangaDetailPage**: Full manga info, chapter list, bookmark button
2. **MangaReader**: Chapter reading interface with page navigation  
3. **SearchResults**: Display filtered manga results
4. **UserProfile**: User dashboard with bookmarks and history
5. **AuthForms**: Login/Register modals

## Implementation Strategy

### Phase 1: Basic Backend
- Setup MongoDB models
- Create CRUD endpoints for manga
- Implement basic search and filtering
- Seed database with mock manga data

### Phase 2: User System  
- User registration/authentication with JWT
- Bookmark and reading progress tracking
- User dashboard

### Phase 3: Enhanced Features
- Advanced search and filtering
- Manga reading interface
- User preferences and settings
- Admin panel for manga management

## Frontend Changes Required

### Remove Mock Data Dependencies
1. Delete or rename `/frontend/src/data/mock.js`
2. Update all components importing mock data
3. Add loading states and error handling
4. Implement proper state management (Context/Redux)

### Add New Routes
```javascript
/manga/:id - Manga detail page
/manga/:id/read/:chapter - Reading interface  
/search - Search results page
/profile - User profile page
/bookmarks - User bookmarks
/history - Reading history
```

This contract ensures smooth transition from frontend-only to full-stack implementation while maintaining the existing UI/UX design.