import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from './ui/badge';

const MangaCard = ({ manga, size = 'large' }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    const mangaId = manga.id || manga._id;
    if (mangaId) {
      navigate(`/manga/${mangaId}`);
    }
  };

  // Format chapter info
  const getChapterInfo = () => {
    if (manga.chapters && manga.chapters.length > 0) {
      // Get latest chapter
      const latestChapter = Math.max(...manga.chapters.map(ch => ch.number));
      return latestChapter;
    }
    return manga.chapter || 0;
  };

  if (size === 'small') {
    return (
      <div 
        className="flex items-start space-x-3 p-3 rounded-lg hover:bg-[#f5f3ed] transition-colors cursor-pointer"
        onClick={handleClick}
      >
        <img
          src={manga.cover_image || manga.image || 'https://via.placeholder.com/100x130?text=No+Cover'}
          alt={manga.title}
          className="w-12 h-16 object-cover rounded flex-shrink-0"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/100x130?text=No+Cover';
          }}
        />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-[#2d2d2d] line-clamp-2 mb-1">
            {manga.title}
          </h4>
          <p className="text-xs text-gray-500">
            {manga.genres ? manga.genres[0] : manga.genre || 'Неизвестно'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="group cursor-pointer" onClick={handleClick}>
      <div className="relative overflow-hidden rounded-lg">
        <img
          src={manga.cover_image || manga.image || 'https://via.placeholder.com/300x400?text=No+Cover'}
          alt={manga.title}
          className="w-full h-64 object-cover transition-transform group-hover:scale-105"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x400?text=No+Cover';
          }}
        />
        
        {/* Chapter badge */}
        {getChapterInfo() > 0 && (
          <div className="absolute top-2 left-2">
            <Badge className="bg-black/70 text-white text-xs px-2 py-1">
              Глава {getChapterInfo()}
            </Badge>
          </div>
        )}
        
        {/* Status badge */}
        {manga.status && (
          <div className="absolute top-2 right-2">
            <Badge 
              variant={manga.status === 'completed' ? 'default' : 'secondary'} 
              className="text-xs px-2 py-1"
            >
              {manga.status === 'ongoing' && 'Продолжается'}
              {manga.status === 'completed' && 'Завершена'}
              {manga.status === 'hiatus' && 'Пауза'}
            </Badge>
          </div>
        )}
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
          <h3 className="font-semibold text-sm mb-1 line-clamp-2">
            {manga.title}
          </h3>
          <p className="text-xs text-gray-200">
            {manga.genres ? manga.genres[0] : manga.genre || manga.type || 'Манга'}
          </p>
          
          {/* Stats */}
          {(manga.views > 0 || manga.bookmarks_count > 0) && (
            <div className="flex items-center justify-between mt-2 text-xs text-gray-300">
              {manga.views > 0 && (
                <span>👁 {manga.views}</span>
              )}
              {manga.bookmarks_count > 0 && (
                <span>❤️ {manga.bookmarks_count}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MangaCard;