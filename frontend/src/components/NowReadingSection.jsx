import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import MangaCard from './MangaCard';
import { nowReadingSections } from '../data/mock';

const NowReadingSection = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('За день');

  const periods = ['За день', 'За неделю', 'За месяц'];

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
              key={period}
              variant={selectedPeriod === period ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedPeriod(period)}
              className={
                selectedPeriod === period
                  ? "bg-[#ff6b35] hover:bg-[#e55a2b] text-white"
                  : "text-[#2d2d2d] hover:text-[#ff6b35] hover:bg-transparent"
              }
            >
              {period}
            </Button>
          ))}
        </div>
      </div>

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Новинки (News) */}
        <div>
          <h3 className="text-lg font-medium text-[#2d2d2d] mb-4">Новинки</h3>
          <div className="space-y-2">
            {nowReadingSections.news.map((manga) => (
              <MangaCard key={manga.id} manga={manga} size="small" />
            ))}
          </div>
        </div>

        {/* Набирающее популярность (Trending) */}
        <div>
          <h3 className="text-lg font-medium text-[#2d2d2d] mb-4">Набирающее популярность</h3>
          <div className="space-y-2">
            {nowReadingSections.trending.map((manga) => (
              <MangaCard key={manga.id} manga={manga} size="small" />
            ))}
          </div>
        </div>

        {/* Популярное (Popular) */}
        <div>
          <h3 className="text-lg font-medium text-[#2d2d2d] mb-4">Популярное</h3>
          <div className="space-y-2">
            {nowReadingSections.popular.map((manga) => (
              <MangaCard key={manga.id} manga={manga} size="small" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NowReadingSection;