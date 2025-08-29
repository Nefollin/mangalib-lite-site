import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import MangaCard from './MangaCard';
import { mangaAPI } from '../services/api';

const FeaturedCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(6);
  const [featuredManga, setFeaturedManga] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth >= 1200) {
        setItemsPerView(6);
      } else if (window.innerWidth >= 768) {
        setItemsPerView(4);
      } else {
        setItemsPerView(2);
      }
    };

    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView);
    return () => window.removeEventListener('resize', updateItemsPerView);
  }, []);

  useEffect(() => {
    const fetchFeaturedManga = async () => {
      try {
        setIsLoading(true);
        const data = await mangaAPI.getFeatured(8);
        setFeaturedManga(data);
        setError(null);
      } catch (error) {
        console.error('Failed to fetch featured manga:', error);
        setError('Не удалось загрузить популярную мангу');
        // Fallback to empty array if API fails
        setFeaturedManga([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeaturedManga();
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex + itemsPerView >= featuredManga.length ? 0 : prevIndex + itemsPerView
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex <= 0 ? Math.max(0, featuredManga.length - itemsPerView) : prevIndex - itemsPerView
    );
  };

  const visibleManga = featuredManga.slice(currentIndex, currentIndex + itemsPerView);

  if (isLoading) {
    return (
      <div className="mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="bg-gray-300 rounded-lg h-64 mb-2"></div>
              <div className="h-4 bg-gray-300 rounded mb-1"></div>
              <div className="h-3 bg-gray-300 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mb-8 text-center py-8">
        <p className="text-gray-500">{error}</p>
        <Button 
          onClick={() => window.location.reload()} 
          variant="outline" 
          className="mt-4"
        >
          Попробовать снова
        </Button>
      </div>
    );
  }

  if (featuredManga.length === 0) {
    return (
      <div className="mb-8 text-center py-8">
        <p className="text-gray-500">Нет доступной манги для отображения</p>
      </div>
    );
  }

  return (
    <div className="relative mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-[#2d2d2d]">Популярное</h2>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={prevSlide}
            className="text-[#2d2d2d] hover:text-[#ff6b35] hover:bg-transparent"
            disabled={currentIndex === 0}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={nextSlide}
            className="text-[#2d2d2d] hover:text-[#ff6b35] hover:bg-transparent"
            disabled={currentIndex + itemsPerView >= featuredManga.length}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {visibleManga.map((manga) => (
          <MangaCard 
            key={manga.id || manga._id} 
            manga={manga} 
          />
        ))}
      </div>
    </div>
  );
};

export default FeaturedCarousel;