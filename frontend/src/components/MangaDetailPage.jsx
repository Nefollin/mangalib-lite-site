import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Bookmark, 
  BookmarkCheck, 
  Play, 
  Eye, 
  Calendar,
  User,
  Palette,
  Tag,
  Star
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { useToast } from '../hooks/use-toast';
import { useAuth } from '../contexts/AuthContext';
import { mangaAPI, chaptersAPI } from '../services/api';
import Header from './Header';
import Footer from './Footer';

const MangaDetailPage = () => {
  const { mangaId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [manga, setManga] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isBookmarkLoading, setIsBookmarkLoading] = useState(false);

  useEffect(() => {
    if (mangaId) {
      fetchMangaDetails();
      fetchChapters();
    }
  }, [mangaId]);

  const fetchMangaDetails = async () => {
    try {
      const data = await mangaAPI.getDetails(mangaId);
      setManga(data);
      // TODO: Check if bookmarked by user
    } catch (error) {
      console.error('Failed to fetch manga details:', error);
      toast({
        title: "Ошибка",
        description: "Не удалось загрузить информацию о манге",
        variant: "destructive"
      });
    }
  };

  const fetchChapters = async () => {
    try {
      const data = await chaptersAPI.getMangaChapters(mangaId);
      setChapters(data.sort((a, b) => a.number - b.number));
    } catch (error) {
      console.error('Failed to fetch chapters:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Требуется авторизация",
        description: "Войдите в аккаунт для добавления в закладки"
      });
      return;
    }

    setIsBookmarkLoading(true);
    try {
      await mangaAPI.toggleBookmark(mangaId);
      setIsBookmarked(!isBookmarked);
      toast({
        title: isBookmarked ? "Удалено из закладок" : "Добавлено в закладки",
        description: isBookmarked ? "Манга удалена из ваших закладок" : "Манга добавлена в закладки"
      });
    } catch (error) {
      console.error('Failed to toggle bookmark:', error);
      toast({
        title: "Ошибка",
        description: "Не удалось изменить закладку",
        variant: "destructive"
      });
    } finally {
      setIsBookmarkLoading(false);
    }
  };

  const handleReadChapter = (chapterNumber) => {
    navigate(`/manga/${mangaId}/read/${chapterNumber}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#faf9f6]">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="w-full md:w-80 h-96 bg-gray-300 rounded-lg"></div>
              <div className="flex-1 space-y-4">
                <div className="h-8 bg-gray-300 rounded"></div>
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                <div className="h-20 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!manga) {
    return (
      <div className="min-h-screen bg-[#faf9f6]">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold text-gray-700 mb-4">Манга не найдена</h1>
          <Button onClick={() => navigate(-1)} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Вернуться назад
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f6]">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="mb-6 text-[#2d2d2d] hover:text-[#ff6b35]"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Назад
        </Button>

        {/* Manga Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cover and Actions */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <img
                  src={manga.cover_image || 'https://via.placeholder.com/300x400?text=No+Cover'}
                  alt={manga.title}
                  className="w-full h-80 object-cover rounded-lg mb-4"
                />
                
                <div className="space-y-3">
                  <Button
                    onClick={handleBookmark}
                    variant={isBookmarked ? "default" : "outline"}
                    className="w-full"
                    disabled={isBookmarkLoading}
                  >
                    {isBookmarked ? (
                      <BookmarkCheck className="h-4 w-4 mr-2" />
                    ) : (
                      <Bookmark className="h-4 w-4 mr-2" />
                    )}
                    {isBookmarked ? "В закладках" : "Добавить в закладки"}
                  </Button>

                  {chapters.length > 0 && (
                    <Button
                      onClick={() => handleReadChapter(chapters[0].number)}
                      className="w-full bg-[#ff6b35] hover:bg-[#e55a2b]"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Читать с первой главы
                    </Button>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-[#ff6b35]">{manga.views || 0}</div>
                    <div className="text-sm text-gray-600">Просмотров</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-[#ff6b35]">{manga.bookmarks_count || 0}</div>
                    <div className="text-sm text-gray-600">В закладках</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Info and Chapters */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title and Info */}
            <Card>
              <CardContent className="p-6">
                <h1 className="text-3xl font-bold text-[#2d2d2d] mb-2">
                  {manga.title}
                </h1>
                
                {manga.title_original && (
                  <p className="text-lg text-gray-600 mb-4">{manga.title_original}</p>
                )}

                {/* Metadata */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="space-y-2">
                    {manga.author && (
                      <div className="flex items-center text-sm">
                        <User className="h-4 w-4 mr-2 text-gray-400" />
                        <span className="text-gray-600">Автор:</span>
                        <span className="ml-2 font-medium">{manga.author}</span>
                      </div>
                    )}
                    
                    {manga.artist && (
                      <div className="flex items-center text-sm">
                        <Palette className="h-4 w-4 mr-2 text-gray-400" />
                        <span className="text-gray-600">Художник:</span>
                        <span className="ml-2 font-medium">{manga.artist}</span>
                      </div>
                    )}

                    <div className="flex items-center text-sm">
                      <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                      <span className="text-gray-600">Год:</span>
                      <span className="ml-2 font-medium">{manga.year || 'Неизвестно'}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center text-sm">
                      <Tag className="h-4 w-4 mr-2 text-gray-400" />
                      <span className="text-gray-600">Тип:</span>
                      <span className="ml-2 font-medium">{manga.type}</span>
                    </div>
                    
                    <div className="flex items-center text-sm">
                      <Eye className="h-4 w-4 mr-2 text-gray-400" />
                      <span className="text-gray-600">Статус:</span>
                      <Badge variant="outline" className="ml-2">
                        {manga.status === 'ongoing' && 'Продолжается'}
                        {manga.status === 'completed' && 'Завершена'}
                        {manga.status === 'hiatus' && 'Приостановлена'}
                      </Badge>
                    </div>

                    {manga.rating > 0 && (
                      <div className="flex items-center text-sm">
                        <Star className="h-4 w-4 mr-2 text-yellow-500" />
                        <span className="text-gray-600">Рейтинг:</span>
                        <span className="ml-2 font-medium">{manga.rating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Genres */}
                {manga.genres && manga.genres.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Жанры:</h3>
                    <div className="flex flex-wrap gap-2">
                      {manga.genres.map((genre, index) => (
                        <Badge key={index} variant="secondary">
                          {genre}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Description */}
                {manga.description && (
                  <div>
                    <h3 className="text-lg font-semibold text-[#2d2d2d] mb-3">Описание</h3>
                    <p className="text-gray-700 leading-relaxed">{manga.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Chapters */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-[#2d2d2d] mb-4">
                  Главы ({chapters.length})
                </h3>
                
                {chapters.length > 0 ? (
                  <div className="space-y-2">
                    {chapters.map((chapter) => (
                      <div
                        key={chapter.number}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => handleReadChapter(chapter.number)}
                      >
                        <div>
                          <h4 className="font-medium text-[#2d2d2d]">
                            Глава {chapter.number}
                            {chapter.title && `: ${chapter.title}`}
                          </h4>
                          <p className="text-sm text-gray-500">
                            {new Date(chapter.release_date).toLocaleDateString('ru-RU')}
                            {chapter.views > 0 && ` • ${chapter.views} просмотров`}
                          </p>
                        </div>
                        <Button size="sm" variant="ghost" className="text-[#ff6b35]">
                          <Play className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Главы пока не загружены</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MangaDetailPage;