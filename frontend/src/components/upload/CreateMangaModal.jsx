import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { useToast } from '../../hooks/use-toast';
import { mangaAPI, genresAPI } from '../../services/api';
import { Upload, X, Plus, BookOpen } from 'lucide-react';

const CreateMangaModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1); // 1: Create Manga, 2: Upload Chapters
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableGenres, setAvailableGenres] = useState([]);
  const [createdManga, setCreatedManga] = useState(null);
  const { toast } = useToast();

  const [mangaData, setMangaData] = useState({
    title: '',
    title_original: '',
    description: '',
    genres: [],
    type: 'manga',
    status: 'ongoing',
    author: '',
    artist: '',
    year: new Date().getFullYear()
  });

  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');

  // Load genres on component mount
  useEffect(() => {
    if (isOpen) {
      loadGenres();
    }
  }, [isOpen]);

  const loadGenres = async () => {
    try {
      const genres = await genresAPI.getAll();
      setAvailableGenres(genres);
    } catch (error) {
      console.error('Failed to load genres:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setMangaData(prev => ({ ...prev, [field]: value }));
  };

  const handleCoverUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setCoverPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const addGenre = (genre) => {
    if (!mangaData.genres.includes(genre)) {
      setMangaData(prev => ({
        ...prev,
        genres: [...prev.genres, genre]
      }));
    }
  };

  const removeGenre = (genre) => {
    setMangaData(prev => ({
      ...prev,
      genres: prev.genres.filter(g => g !== genre)
    }));
  };

  const handleCreateManga = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Create manga first
      const newManga = await mangaAPI.create(mangaData);
      
      // Upload cover if provided
      if (coverFile) {
        await mangaAPI.uploadCover(newManga.id, coverFile);
      }

      setCreatedManga(newManga);
      setStep(2);
      
      toast({
        title: "Манга создана успешно!",
        description: "Теперь вы можете загружать главы"
      });

    } catch (error) {
      console.error('Failed to create manga:', error);
      toast({
        title: "Ошибка создания",
        description: error.response?.data?.detail || "Не удалось создать мангу",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setMangaData({
      title: '',
      title_original: '',
      description: '',
      genres: [],
      type: 'manga',
      status: 'ongoing',
      author: '',
      artist: '',
      year: new Date().getFullYear()
    });
    setCoverFile(null);
    setCoverPreview('');
    setCreatedManga(null);
    onClose();
  };

  const handleSuccess = () => {
    toast({
      title: "Готово!",
      description: "Ваша манга успешно создана и готова для чтения"
    });
    handleClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-bold text-[#2d2d2d]">
            <BookOpen className="h-5 w-5 mr-2 text-[#ff6b35]" />
            {step === 1 ? 'Создать новую мангу' : 'Загрузить главы'}
          </DialogTitle>
          <DialogDescription>
            {step === 1 
              ? 'Заполните информацию о вашей манге'
              : `Добавьте главы для "${createdManga?.title}"`
            }
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <form onSubmit={handleCreateManga} className="space-y-6">
            {/* Cover Upload */}
            <div className="space-y-2">
              <Label>Обложка</Label>
              <div className="flex items-start space-x-4">
                <div className="flex-1">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-[#ff6b35] transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                      id="cover-upload"
                    />
                    <label htmlFor="cover-upload" className="cursor-pointer">
                      <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">Нажмите для выбора обложки</p>
                    </label>
                  </div>
                </div>
                {coverPreview && (
                  <div className="w-24 h-32 relative">
                    <img
                      src={coverPreview}
                      alt="Cover preview"
                      className="w-full h-full object-cover rounded border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 w-6 h-6 p-0 rounded-full"
                      onClick={() => {
                        setCoverFile(null);
                        setCoverPreview('');
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Название *</Label>
                <Input
                  id="title"
                  value={mangaData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Введите название манги"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="title_original">Оригинальное название</Label>
                <Input
                  id="title_original"
                  value={mangaData.title_original}
                  onChange={(e) => handleInputChange('title_original', e.target.value)}
                  placeholder="Original title (опционально)"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Описание</Label>
              <Textarea
                id="description"
                value={mangaData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Расскажите о чём ваша манга..."
                rows={3}
              />
            </div>

            {/* Type and Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Тип</Label>
                <Select value={mangaData.type} onValueChange={(value) => handleInputChange('type', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manga">Манга</SelectItem>
                    <SelectItem value="manhwa">Манхва</SelectItem>
                    <SelectItem value="manhua">Манхуа</SelectItem>
                    <SelectItem value="oel">OEL-манга</SelectItem>
                    <SelectItem value="comics">Комиксы</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Статус</Label>
                <Select value={mangaData.status} onValueChange={(value) => handleInputChange('status', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ongoing">Продолжается</SelectItem>
                    <SelectItem value="completed">Завершена</SelectItem>
                    <SelectItem value="hiatus">Приостановлена</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Author and Artist */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="author">Автор</Label>
                <Input
                  id="author"
                  value={mangaData.author}
                  onChange={(e) => handleInputChange('author', e.target.value)}
                  placeholder="Имя автора"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="artist">Художник</Label>
                <Input
                  id="artist"
                  value={mangaData.artist}
                  onChange={(e) => handleInputChange('artist', e.target.value)}
                  placeholder="Имя художника"
                />
              </div>
            </div>

            {/* Year */}
            <div className="space-y-2">
              <Label htmlFor="year">Год</Label>
              <Input
                id="year"
                type="number"
                value={mangaData.year}
                onChange={(e) => handleInputChange('year', parseInt(e.target.value))}
                min="1900"
                max={new Date().getFullYear() + 5}
                className="w-32"
              />
            </div>

            {/* Genres */}
            <div className="space-y-2">
              <Label>Жанры</Label>
              <Select onValueChange={addGenre}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите жанр" />
                </SelectTrigger>
                <SelectContent>
                  {availableGenres.map((genre) => (
                    <SelectItem key={genre} value={genre}>
                      {genre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {mangaData.genres.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {mangaData.genres.map((genre) => (
                    <Badge key={genre} variant="secondary" className="cursor-pointer">
                      {genre}
                      <X 
                        className="h-3 w-3 ml-1" 
                        onClick={() => removeGenre(genre)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={handleClose}>
                Отмена
              </Button>
              <Button
                type="submit"
                className="bg-[#ff6b35] hover:bg-[#e55a2b]"
                disabled={isSubmitting || !mangaData.title}
              >
                {isSubmitting ? "Создаём..." : "Создать мангу"}
              </Button>
            </div>
          </form>
        ) : (
          <ChapterUploadStep
            manga={createdManga}
            onSuccess={handleSuccess}
            onBack={() => setStep(1)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

// Chapter Upload Component
const ChapterUploadStep = ({ manga, onSuccess, onBack }) => {
  const [chapterData, setChapterData] = useState({
    number: 1,
    title: ''
  });
  const [pageFiles, setPageFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handlePageUpload = (e) => {
    const files = Array.from(e.target.files);
    setPageFiles(files);
  };

  const removeFile = (index) => {
    setPageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUploadChapter = async (e) => {
    e.preventDefault();
    if (pageFiles.length === 0) {
      toast({
        title: "Ошибка",
        description: "Добавьте хотя бы одну страницу",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);

    try {
      // Create chapter
      await mangaAPI.createChapter(manga.id, chapterData);
      
      // Upload pages
      await mangaAPI.uploadPages(manga.id, chapterData.number, pageFiles);

      toast({
        title: "Глава загружена!",
        description: `Глава ${chapterData.number} успешно добавлена`
      });

      // Reset form for next chapter
      setChapterData(prev => ({
        number: prev.number + 1,
        title: ''
      }));
      setPageFiles([]);

    } catch (error) {
      console.error('Failed to upload chapter:', error);
      toast({
        title: "Ошибка загрузки",
        description: error.response?.data?.detail || "Не удалось загрузить главу",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-medium text-[#2d2d2d] mb-2">Манга: {manga.title}</h3>
        <p className="text-sm text-gray-600">Добавьте главы к вашей манге. Вы можете загружать их по одной.</p>
      </div>

      <form onSubmit={handleUploadChapter} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="chapter-number">Номер главы</Label>
            <Input
              id="chapter-number"
              type="number"
              value={chapterData.number}
              onChange={(e) => setChapterData(prev => ({...prev, number: parseInt(e.target.value)}))}
              min="1"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="chapter-title">Название главы</Label>
            <Input
              id="chapter-title"
              value={chapterData.title}
              onChange={(e) => setChapterData(prev => ({...prev, title: e.target.value}))}
              placeholder="Название главы (опционально)"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Страницы главы</Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#ff6b35] transition-colors">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handlePageUpload}
              className="hidden"
              id="pages-upload"
            />
            <label htmlFor="pages-upload" className="cursor-pointer">
              <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-lg font-medium text-gray-700 mb-2">Загрузите страницы главы</p>
              <p className="text-sm text-gray-500">Выберите несколько изображений (JPG, PNG, WebP)</p>
            </label>
          </div>

          {pageFiles.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">
                Загружено страниц: {pageFiles.length}
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {pageFiles.map((file, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Page ${index + 1}`}
                      className="w-full h-16 object-cover rounded border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute -top-1 -right-1 w-5 h-5 p-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeFile(index)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    <div className="text-xs text-center mt-1">Стр. {index + 1}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between">
          <div className="flex space-x-3">
            <Button type="button" variant="outline" onClick={onBack}>
              ← Назад
            </Button>
            <Button type="button" variant="outline" onClick={onSuccess}>
              Завершить
            </Button>
          </div>
          
          <Button
            type="submit"
            className="bg-[#ff6b35] hover:bg-[#e55a2b]"
            disabled={isUploading || pageFiles.length === 0}
          >
            {isUploading ? "Загружаем..." : "Загрузить главу"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateMangaModal;