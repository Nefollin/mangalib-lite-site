import React from 'react';
import { Badge } from './ui/badge';

const MangaCard = ({ manga, size = 'large' }) => {
  if (size === 'small') {
    return (
      <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-[#f5f3ed] transition-colors cursor-pointer">
        <img
          src={manga.image}
          alt={manga.title}
          className="w-12 h-16 object-cover rounded flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-[#2d2d2d] line-clamp-2 mb-1">
            {manga.title}
          </h4>
          <p className="text-xs text-gray-500">{manga.genre}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="group cursor-pointer">
      <div className="relative overflow-hidden rounded-lg">
        <img
          src={manga.image}
          alt={manga.title}
          className="w-full h-64 object-cover transition-transform group-hover:scale-105"
        />
        
        {/* Chapter badge */}
        <div className="absolute top-2 left-2">
          <Badge className="bg-black/70 text-white text-xs px-2 py-1">
            Глава {manga.chapter}
          </Badge>
        </div>
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
          <h3 className="font-semibold text-sm mb-1 line-clamp-2">
            {manga.title}
          </h3>
          <p className="text-xs text-gray-200">{manga.genre}</p>
        </div>
      </div>
    </div>
  );
};

export default MangaCard;