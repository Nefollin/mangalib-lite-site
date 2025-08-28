import React, { useState, useEffect } from 'react';
import { 
  User, 
  BookOpen, 
  Clock, 
  Settings, 
  Upload,
  Heart,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../hooks/use-toast';
import { mangaAPI, chaptersAPI } from '../services/api';
import Header from './Header';
import Footer from './Footer';
import MangaCard from './MangaCard';

const UserProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [bookmarks, setBookmarks] = useState([]);
  const [readingHistory, setReadingHistory] = useState([]);
  const [userStats, setUserStats] = useState({
    totalBookmarks: 0,
    totalReadingTime: 0,
    chaptersRead: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      setIsLoading(true);
      
      const [bookmarksData, historyData] = await Promise.all([
        mangaAPI.getUserBookmarks(),
        chaptersAPI.getReadingHistory()
      ]);

      setBookmarks(bookmarksData);
      setReadingHistory(historyData);
      
      // Calculate stats
      setUserStats({
        totalBookmarks: bookmarksData.length,
        totalReadingTime: historyData.length * 5, // Estimate 5 minutes per chapter
        chaptersRead: historyData.length
      });

    } catch (error) {
      console.error('Failed to fetch user data:', error);
      toast({
        title: "Ошибка",
        description: "Не удалось загрузить данные профиля",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#faf9f6]">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold text-gray-700 mb-4">Требуется авторизация</h1>
          <p className="text-gray-600">Войдите в аккаунт для просмотра профиля</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f6]">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-[#ff6b35] rounded-full flex items-center justify-center">
                <User className="h-8 w-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl text-[#2d2d2d]">{user.username}</CardTitle>
                <p className="text-gray-600">
                  Участник с {new Date(user.created_at).toLocaleDateString('ru-RU')}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-[#ff6b35]">{userStats.totalBookmarks}</div>
                <div className="text-sm text-gray-600">Закладок</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-[#ff6b35]">{userStats.chaptersRead}</div>
                <div className="text-sm text-gray-600">Глав прочитано</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-[#ff6b35]">{userStats.totalReadingTime}</div>
                <div className="text-sm text-gray-600">Минут чтения</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Tabs */}
        <Tabs defaultValue="bookmarks" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="bookmarks" className="flex items-center">
              <Heart className="h-4 w-4 mr-2" />
              Закладки
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center">
              <Clock className="h-4 w-4 mr-2" />
              История
            </TabsTrigger>
            <TabsTrigger value="uploads" className="flex items-center">
              <Upload className="h-4 w-4 mr-2" />
              Мои загрузки
            </TabsTrigger>
          </TabsList>

          {/* Bookmarks Tab */}
          <TabsContent value="bookmarks">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Heart className="h-5 w-5 mr-2 text-[#ff6b35]" />
                  Мои закладки ({bookmarks.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <div key={index} className="animate-pulse">
                        <div className="bg-gray-300 rounded-lg h-64 mb-2"></div>
                        <div className="h-4 bg-gray-300 rounded mb-1"></div>
                        <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                      </div>
                    ))}
                  </div>
                ) : bookmarks.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {bookmarks.map((manga) => (
                      <MangaCard key={manga.id || manga._id} manga={manga} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Heart className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-700 mb-2">
                      Нет закладок
                    </h3>
                    <p className="text-gray-500">
                      Добавляйте понравившуюся мангу в закладки для быстрого доступа
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reading History Tab */}
          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="h-5 w-5 mr-2 text-[#ff6b35]" />
                  История чтения ({readingHistory.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div key={index} className="flex items-center space-x-4 p-4 animate-pulse">
                        <div className="w-12 h-16 bg-gray-300 rounded"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-300 rounded mb-2"></div>
                          <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : readingHistory.length > 0 ? (
                  <div className="space-y-3">
                    {readingHistory.slice(0, 10).map((progress, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <BookOpen className="h-5 w-5 text-[#ff6b35]" />
                          <div>
                            <h4 className="font-medium text-[#2d2d2d]">
                              Глава {progress.last_chapter}
                            </h4>
                            <p className="text-sm text-gray-500">
                              Страница {progress.last_page}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">
                            {new Date(progress.read_at).toLocaleDateString('ru-RU')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Clock className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-700 mb-2">
                      Нет истории чтения
                    </h3>
                    <p className="text-gray-500">
                      Начните читать мангу, и здесь появится история ваших прочтений
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Uploads Tab */}
          <TabsContent value="uploads">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Upload className="h-5 w-5 mr-2 text-[#ff6b35]" />
                    Мои загрузки
                  </div>
                  <Button className="bg-[#ff6b35] hover:bg-[#e55a2b]">
                    <Upload className="h-4 w-4 mr-2" />
                    Загрузить новую
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Upload className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-700 mb-2">
                    Нет загруженной манги
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Создайте и загрузите свою собственную мангу для других читателей
                  </p>
                  <Button className="bg-[#ff6b35] hover:bg-[#e55a2b]">
                    Создать первую мангу
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
};

export default UserProfile;