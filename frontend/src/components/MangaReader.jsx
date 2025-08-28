import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight,
  Home,
  Settings,
  Maximize,
  Minimize
} from 'lucide-react';
import { Button } from './ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { useToast } from '../hooks/use-toast';
import { chaptersAPI, mangaAPI } from '../services/api';

const MangaReader = () => {
  const { mangaId, chapterNumber } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [manga, setManga] = useState(null);
  const [chapter, setChapter] = useState(null);
  const [allChapters, setAllChapters] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [readingMode, setReadingMode] = useState('vertical'); // vertical, horizontal

  useEffect(() => {
    if (mangaId && chapterNumber) {
      fetchData();
    }
  }, [mangaId, chapterNumber]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          previousPage();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          nextPage();
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (readingMode === 'vertical') {
            e.preventDefault();
            previousPage();
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (readingMode === 'vertical') {
            e.preventDefault();
            nextPage();
          }
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'Escape':
          if (isFullscreen) {
            setIsFullscreen(false);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, chapter, readingMode, isFullscreen]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch manga info, chapter details, and all chapters
      const [mangaData, chapterData, chaptersData] = await Promise.all([
        mangaAPI.getDetails(mangaId),
        chaptersAPI.getChapterDetails(mangaId, parseInt(chapterNumber)),
        chaptersAPI.getMangaChapters(mangaId)
      ]);

      setManga(mangaData);
      setChapter(chapterData);
      setAllChapters(chaptersData.sort((a, b) => a.number - b.number));

      // Update reading progress
      updateReadingProgress();

    } catch (error) {
      console.error('Failed to fetch reading data:', error);
      toast({
        title: "Ошибка",
        description: "Не удалось загрузить главу",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateReadingProgress = async () => {
    try {
      await chaptersAPI.updateReadingProgress(mangaId, parseInt(chapterNumber), currentPage);
    } catch (error) {
      // Silent fail for progress tracking
      console.error('Failed to update reading progress:', error);
    }
  };

  const nextPage = () => {
    if (!chapter) return;
    
    if (currentPage < chapter.pages.length - 1) {
      setCurrentPage(currentPage + 1);
    } else {
      // Go to next chapter
      const currentChapterIndex = allChapters.findIndex(ch => ch.number === parseInt(chapterNumber));
      if (currentChapterIndex < allChapters.length - 1) {
        const nextChapter = allChapters[currentChapterIndex + 1];
        navigate(`/manga/${mangaId}/read/${nextChapter.number}`);
      }
    }
  };

  const previousPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    } else {
      // Go to previous chapter
      const currentChapterIndex = allChapters.findIndex(ch => ch.number === parseInt(chapterNumber));
      if (currentChapterIndex > 0) {
        const prevChapter = allChapters[currentChapterIndex - 1];
        navigate(`/manga/${mangaId}/read/${prevChapter.number}`);
      }
    }
  };

  const goToChapter = (chapterNum) => {
    navigate(`/manga/${mangaId}/read/${chapterNum}`);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-lg">Загрузка...</div>
      </div>
    );
  }

  if (!chapter || !manga) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-2xl font-bold mb-4">Глава не найдена</h1>
          <Button onClick={() => navigate(`/manga/${mangaId}`)} variant="outline">
            Вернуться к манге
          </Button>
        </div>
      </div>
    );
  }

  const ReaderControls = () => (
    <div className={`${isFullscreen ? 'fixed' : 'sticky'} top-0 left-0 right-0 bg-black/90 backdrop-blur-sm z-50 transition-all duration-300`}>
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between text-white">
          {/* Left Controls */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/manga/${mangaId}`)}
              className="text-white hover:text-[#ff6b35] hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              К манге
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
              className="text-white hover:text-[#ff6b35] hover:bg-white/10"
            >
              <Home className="h-4 w-4" />
            </Button>
          </div>

          {/* Center Info */}
          <div className="flex items-center space-x-4">
            <h1 className="text-lg font-medium truncate max-w-xs">
              {manga.title}
            </h1>
            
            <Select value={chapterNumber} onValueChange={goToChapter}>
              <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allChapters.map((ch) => (
                  <SelectItem key={ch.number} value={ch.number.toString()}>
                    Глава {ch.number}{ch.title && `: ${ch.title}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <span className="text-sm text-gray-300">
              {currentPage + 1} / {chapter.pages.length}
            </span>
          </div>

          {/* Right Controls */}
          <div className="flex items-center space-x-2">
            <Select value={readingMode} onValueChange={setReadingMode}>
              <SelectTrigger className="w-32 bg-white/10 border-white/20 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vertical">По вертикали</SelectItem>
                <SelectItem value="horizontal">По горизонтали</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="ghost"
              size="sm"
              onClick={toggleFullscreen}
              className="text-white hover:text-[#ff6b35] hover:bg-white/10"
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  const PageNavigation = () => (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="flex items-center space-x-4 bg-black/80 backdrop-blur-sm rounded-full px-6 py-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={previousPage}
          disabled={currentPage === 0 && allChapters.findIndex(ch => ch.number === parseInt(chapterNumber)) === 0}
          className="text-white hover:text-[#ff6b35] hover:bg-white/10 rounded-full"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>

        <span className="text-white text-sm px-4">
          {currentPage + 1} / {chapter.pages.length}
        </span>

        <Button
          variant="ghost"
          size="sm"
          onClick={nextPage}
          disabled={
            currentPage === chapter.pages.length - 1 && 
            allChapters.findIndex(ch => ch.number === parseInt(chapterNumber)) === allChapters.length - 1
          }
          className="text-white hover:text-[#ff6b35] hover:bg-white/10 rounded-full"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );

  if (chapter.pages.length === 0) {
    return (
      <div className="min-h-screen bg-black">
        <ReaderControls />
        <div className="flex items-center justify-center min-h-screen text-white">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Страницы не загружены</h2>
            <p className="text-gray-400 mb-6">В этой главе пока нет страниц</p>
            <Button onClick={() => navigate(`/manga/${mangaId}`)} variant="outline">
              Вернуться к манге
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-black ${isFullscreen ? 'fixed inset-0 z-40' : ''}`}>
      <ReaderControls />
      
      {/* Reading Area */}
      <div className="flex justify-center items-center min-h-screen">
        {readingMode === 'horizontal' ? (
          // Horizontal reading mode
          <div className="relative max-w-full max-h-screen">
            <img
              src={chapter.pages[currentPage]}
              alt={`Page ${currentPage + 1}`}
              className="max-w-full max-h-screen object-contain"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/800x1200?text=Page+Not+Found';
              }}
            />
            
            {/* Click areas for navigation */}
            <div 
              className="absolute left-0 top-0 w-1/3 h-full cursor-pointer"
              onClick={previousPage}
              title="Предыдущая страница"
            />
            <div 
              className="absolute right-0 top-0 w-1/3 h-full cursor-pointer"
              onClick={nextPage}
              title="Следующая страница"
            />
          </div>
        ) : (
          // Vertical reading mode - show all pages
          <div className="max-w-4xl mx-auto px-4 py-8">
            {chapter.pages.map((page, index) => (
              <div key={index} className="mb-4">
                <img
                  src={page}
                  alt={`Page ${index + 1}`}
                  className="w-full max-w-full h-auto"
                  loading={index > currentPage + 2 ? 'lazy' : 'eager'}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/800x1200?text=Page+Not+Found';
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {readingMode === 'horizontal' && <PageNavigation />}

      {/* Help text */}
      <div className="fixed bottom-6 right-6 text-white text-xs bg-black/60 rounded px-3 py-2 z-40">
        <div>Навигация: ← → или A D</div>
        {readingMode === 'vertical' && <div>Вертикально: ↑ ↓ или W S</div>}
        <div>Полный экран: F</div>
      </div>
    </div>
  );
};

export default MangaReader;