import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-[#f8f6f0] border-t border-[#e8e4dc] mt-16">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-lg font-semibold text-[#2d2d2d] mb-4">
              <span className="text-[#ff6b35]">Manga</span>LIB
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Читайте мангу, манхву и манхуа онлайн бесплатно на русском языке
            </p>
            <div className="text-xs text-gray-500">
              © 2025 MangaLIB. Все права защищены.
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-medium text-[#2d2d2d] mb-4">Категории</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">Манга</a></li>
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">Манхва</a></li>
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">Манхуа</a></li>
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">OEL-манга</a></li>
            </ul>
          </div>

          {/* Popular Genres */}
          <div>
            <h4 className="font-medium text-[#2d2d2d] mb-4">Популярные жанры</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">Романтика</a></li>
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">Фэнтези</a></li>
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">Драма</a></li>
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">Комедия</a></li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="font-medium text-[#2d2d2d] mb-4">Помощь</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">Правила</a></li>
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">Контакты</a></li>
              <li><a href="#" className="hover:text-[#ff6b35] transition-colors">Поддержка</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-[#e8e4dc] mt-8 pt-6 text-center">
          <p className="text-xs text-gray-500">
            Сайт содержит контент, предназначенный для лиц старше 16 лет
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;