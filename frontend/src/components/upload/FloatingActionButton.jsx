import React, { useState } from 'react';
import { Plus, BookOpen, Upload } from 'lucide-react';
import { Button } from '../ui/button';
import CreateMangaModal from './CreateMangaModal';
import { useAuth } from '../../contexts/AuthContext';
import LoginModal from '../auth/LoginModal';

const FloatingActionButton = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const { isAuthenticated } = useAuth();

  const handleMainClick = () => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    
    if (!isExpanded) {
      setIsExpanded(true);
      // Auto-collapse after 3 seconds
      setTimeout(() => setIsExpanded(false), 3000);
    } else {
      setIsCreateModalOpen(true);
      setIsExpanded(false);
    }
  };

  const handleCreateManga = () => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    setIsCreateModalOpen(true);
    setIsExpanded(false);
  };

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
        <div className="flex flex-col items-center space-y-3">
          {/* Expanded Options */}
          {isExpanded && (
            <div className="flex flex-col space-y-2 animate-fade-in">
              <Button
                onClick={handleCreateManga}
                className="bg-white hover:bg-gray-50 text-[#ff6b35] border border-[#ff6b35] shadow-lg rounded-full w-12 h-12 p-0 transition-all duration-200 hover:scale-105"
                title="Создать новую мангу"
              >
                <BookOpen className="h-5 w-5" />
              </Button>
              
              <div className="text-xs text-center text-gray-600 bg-white px-2 py-1 rounded shadow-sm">
                Загрузить контент
              </div>
            </div>
          )}

          {/* Main FAB */}
          <Button
            onClick={handleMainClick}
            className={`bg-[#ff6b35] hover:bg-[#e55a2b] text-white shadow-lg rounded-full w-14 h-14 p-0 transition-all duration-300 ${
              isExpanded ? 'rotate-45 scale-110' : 'hover:scale-105'
            }`}
            title={isAuthenticated ? "Добавить контент" : "Войти для загрузки"}
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Modals */}
      <CreateMangaModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
      
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />

      {/* Custom CSS animations */}
      <style jsx>{`
        @keyframes fade-in {
          from { 
            opacity: 0; 
            transform: translateY(10px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </>
  );
};

export default FloatingActionButton;