import React, { useState } from 'react';
import { Search, Menu, Moon, Sun, MessageCircle, User, ChevronDown, LogOut, BookOpen } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './ui/dropdown-menu';
import { useAuth } from '../contexts/AuthContext';
import LoginModal from './auth/LoginModal';

const Header = ({ onSearch }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim() && onSearch) {
      onSearch(searchQuery);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <>
      <header className="bg-[#f8f6f0] border-b border-[#e8e4dc] px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-[#2d2d2d] cursor-pointer">
              <span className="text-[#ff6b35]">Manga</span>LIB
              <span className="text-[#ff6b35] text-sm">.</span>
            </h1>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="text-[#2d2d2d] hover:text-[#ff6b35] hover:bg-transparent flex items-center">
                  <span className="mr-1">📚</span>
                  Каталог
                  <ChevronDown className="h-4 w-4 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-48">
                <DropdownMenuItem>Манга</DropdownMenuItem>
                <DropdownMenuItem>Манхва</DropdownMenuItem>
                <DropdownMenuItem>Манхуа</DropdownMenuItem>
                <DropdownMenuItem>OEL-манга</DropdownMenuItem>
                <DropdownMenuItem>Комиксы</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Поиск"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64 bg-white border-[#e8e4dc] focus:border-[#ff6b35] focus:ring-1 focus:ring-[#ff6b35]"
              />
            </form>

            <Button variant="ghost" className="text-[#2d2d2d] hover:text-[#ff6b35] hover:bg-transparent">
              <MessageCircle className="h-4 w-4 mr-2" />
              Форум
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="text-[#2d2d2d] hover:text-[#ff6b35] hover:bg-transparent">
                  <Menu className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Закладки</DropdownMenuItem>
                <DropdownMenuItem>История</DropdownMenuItem>
                <DropdownMenuItem>Настройки</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          {/* Right side controls */}
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleDarkMode}
              className="text-[#2d2d2d] hover:text-[#ff6b35] hover:bg-transparent"
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="text-[#2d2d2d] hover:text-[#ff6b35] hover:bg-transparent flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    {user?.username}
                    <ChevronDown className="h-4 w-4 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem>
                    <BookOpen className="h-4 w-4 mr-2" />
                    Мои закладки
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <User className="h-4 w-4 mr-2" />
                    Профиль
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                    <LogOut className="h-4 w-4 mr-2" />
                    Выход
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                onClick={() => setIsLoginModalOpen(true)}
                className="bg-[#ff6b35] hover:bg-[#e55a2b] text-white px-4 py-2 rounded-md transition-colors"
              >
                <User className="h-4 w-4 mr-2" />
                Вход | Регистрация
              </Button>
            )}
          </div>
        </div>
      </header>

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
    </>
  );
};

export default Header;