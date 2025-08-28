import React, { useState, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import MangaCard from './MangaCard';
import { mangaAPI } from '../services/api';

const NowReadingSection = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('day');
  const [sections, setSections] = useState({
    news: [],
    trending: [],
    popular: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const periods = [
    { key: 'day', label: 'За день' },
    { key: 'week', label: 'За неделю' }, 
    { key: 'month', label: 'За месяц' }
  ];

  useEffect(() => {
    const fetchSectionData = async () => {
      try {
        setIsLoading(true);
        
        const [latestData, trendingData, popularData] = await Promise.all([
          mangaAPI.getLatest(3),
          mangaAPI.getTrending(selectedPeriod, 3),
          mangaAPI.getPopular(3)
        ]);

        setSections({
          news: latestData,
          trending: trendingData,
          popular: popularData
        });
        setError(null);
      } catch (error) {
        console.error('Failed to fetch section data:', error);
        setError('Не удалось загрузить данные');
        setSections({ news: [], trending: [], popular: [] });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSectionData();
  }, [selectedPeriod]);

  const LoadingSection = () => (
    <div className="space-y-2">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="flex items-start space-x-3 p-3 rounded-lg animate-pulse">
          <div className="w-12 h-16 bg-gray-300 rounded"></div>
          <div className="flex-1 min-w-0">
            <div className="h-4 bg-gray-300 rounded mb-1"></div>
            <div className="h-3 bg-gray-300 rounded w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  );

  const EmptySection = ({ title }) => (
    <div>
      <h3 className="text-lg font-medium text-[#2d2d2d] mb-4">{title}</h3>
      <div className="text-center py-4">
        <p className="text-gray-500 text-sm">Нет данных для отображения</p>
      </div>
    </div>
  );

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

  return (
    <div className="mb-8">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-[#2d2d2d] flex items-center">
          Сейчас читают
          <ChevronRight className="h-5 w-5 ml-2 text-[#ff6b35]" />
        </h2>
        
        <div className="flex items-center space-x-2">
          {periods.map((period) => (
            <Button
              key={period.key}
              variant={selectedPeriod === period.key ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedPeriod(period.key)}
              className={
                selectedPeriod === period.key
                  ? "bg-[#ff6b35] hover:bg-[#e55a2b] text-white"
                  : "text-[#2d2d2d] hover:text-[#ff6b35] hover:bg-transparent"
              }
            >
              {period.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Новинки (News) */}
        <div>
          <h3 className="text-lg font-medium text-[#2d2d2d] mb-4">Новинки</h3>
          {isLoading ? (
            <LoadingSection />
          ) : sections.news.length > 0 ? (
            <div className="space-y-2">
              {sections.news.map((manga) => (
                <MangaCard key={manga.id || manga._id} manga={manga} size="small" />
              ))}
            </div>
          ) : (
            <EmptySection title="" />
          )}
        </div>

        {/* Набирающее популярность (Trending) */}
        <div>
          <h3 className="text-lg font-medium text-[#2d2d2d] mb-4">Набирающее популярность</h3>
          {isLoading ? (
            <LoadingSection />
          ) : sections.trending.length > 0 ? (
            <div className="space-y-2">
              {sections.trending.map((manga) => (
                <MangaCard key={manga.id || manga._id} manga={manga} size="small" />
              ))}
            </div>
          ) : (
            <EmptySection title="" />
          )}
        </div>

        {/* Популярное (Popular) */}
        <div>
          <h3 className="text-lg font-medium text-[#2d2d2d] mb-4">Популярное</h3>
          {isLoading ? (
            <LoadingSection />
          ) : sections.popular.length > 0 ? (
            <div className="space-y-2">
              {sections.popular.map((manga) => (
                <MangaCard key={manga.id || manga._id} manga={manga} size="small" />
              ))}
            </div>
          ) : (
            <EmptySection title="" />
          )}
        </div>
      </div>
    </div>
  );
};

export default NowReadingSection;