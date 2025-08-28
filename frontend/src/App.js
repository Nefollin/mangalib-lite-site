import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { Toaster } from "./components/ui/sonner";
import Header from "./components/Header";
import FeaturedCarousel from "./components/FeaturedCarousel";
import NowReadingSection from "./components/NowReadingSection";
import Footer from "./components/Footer";
import FloatingActionButton from "./components/upload/FloatingActionButton";
import MangaDetailPage from "./components/MangaDetailPage";
import MangaReader from "./components/MangaReader";
import UserProfile from "./components/UserProfile";

const Home = () => {
  const handleSearch = (query) => {
    console.log('Searching for:', query);
    // TODO: Implement search functionality
  };

  return (
    <div className="min-h-screen bg-[#faf9f6]">
      <Header onSearch={handleSearch} />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Featured Manga Carousel */}
        <FeaturedCarousel />
        
        {/* Now Reading Section */}
        <NowReadingSection />
        
        {/* Cookie Notice */}
        <div className="fixed bottom-4 left-4 right-4 md:left-1/2 md:right-auto md:transform md:-translate-x-1/2 md:w-96 z-30">
          <div className="bg-white border border-[#e8e4dc] rounded-lg p-4 shadow-lg">
            <div className="flex items-start space-x-3">
              <div className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                i
              </div>
              <div className="flex-1">
                <p className="text-sm text-[#2d2d2d] mb-3">
                  Мы используем файлы cookie, чтобы сайт работал лучше, 
                  оставаясь с нами вы соглашаетесь на такое использование
                </p>
                <div className="flex space-x-2">
                  <button className="bg-[#ff6b35] hover:bg-[#e55a2b] text-white px-4 py-2 rounded text-sm transition-colors">
                    OK
                  </button>
                  <button className="text-[#666] hover:text-[#2d2d2d] px-4 py-2 text-sm transition-colors">
                    Подробнее
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
      <FloatingActionButton />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/manga/:mangaId" element={<MangaDetailPage />} />
            <Route path="/manga/:mangaId/read/:chapterNumber" element={<MangaReader />} />
            <Route path="/profile" element={<UserProfile />} />
          </Routes>
        </BrowserRouter>
        <Toaster />
      </div>
    </AuthProvider>
  );
}

export default App;
