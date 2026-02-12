import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, ChevronRight, Maximize2, Minimize2, 
  Play, Pause, Download, Grid, List, ZoomIn, ZoomOut
} from 'lucide-react';
import { useProject, useExportPPTX } from '../hooks/useApi';
import toast from 'react-hot-toast';

interface Page {
  id: string;
  page: number;
  title: string;
  description: string;
  layout: string;
  style: string;
  imageSuggestion?: string;
  script?: {
    opening: string;
    content: string;
    pauses: string[];
    closing: string;
  };
  materials: string[];
}

export default function PreviewPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  
  const { data: project, loading } = useProject(projectId || '');
  const { exportPPT, downloading } = useExportPPTX();
  
  const [currentPage, setCurrentPage] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState<'single' | 'grid' | 'list'>('single');
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoom, setZoom] = useState(100);

  const pages: Page[] = project?.pages || [];

  // 自动播放
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && pages.length > 0) {
      interval = setInterval(() => {
        setCurrentPage(prev => {
          if (prev < pages.length - 1) return prev + 1;
          setIsPlaying(false);
          return prev;
        });
      }, 5000); // 每5秒切换
    }
    return () => clearInterval(interval);
  }, [isPlaying, pages.length]);

  // 键盘导航
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        nextPage();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevPage();
      } else if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pages.length]);

  const nextPage = () => {
    if (currentPage < pages.length - 1) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const goToPage = (index: number) => {
    setCurrentPage(index);
    setViewMode('single');
  };

  const handleExport = async () => {
    if (!projectId) return;
    try {
      await exportPPT(projectId, { theme: project?.theme });
    } catch (error) {
      console.error('导出失败:', error);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const getThemeColors = (style: string) => {
    const themes: Record<string, { bg: string; title: string; text: string; accent: string }> = {
      'modern-minimal': { bg: '#FFFFFF', title: '#1a1a2e', text: '#333333', accent: '#0ea5e9' },
      'tech': { bg: '#0f172a', title: '#38bdf8', text: '#e2e8f0', accent: '#22d3ee' },
      'business': { bg: '#FFFFFF', title: '#1e40af', text: '#374151', accent: '#3b82f6' },
      'handwritten': { bg: '#fef3c7', title: '#92400e', text: '#78350f', accent: '#f59e0b' },
      'emotional': { bg: '#fdf2f8', title: '#be185d', text: '#831843', accent: '#ec4899' },
    };
    return themes[style] || themes['modern-minimal'];
  };

  const renderPage = (page: Page, scale: number = 1) => {
    const colors = getThemeColors(page.style);
    
    return (
      <div 
        className="aspect-video rounded-lg shadow-lg overflow-hidden relative"
        style={{ 
          backgroundColor: colors.bg,
          transform: `scale(${scale})`,
          transformOrigin: 'center center'
        }}
      >
        {/* 页面内容 */}
        <div className="p-8 h-full flex flex-col">
          {/* 标题 */}
          <h2 
            className="text-2xl font-bold mb-4"
            style={{ color: colors.title }}
          >
            {page.page}. {page.title}
          </h2>
          
          {/* 核心信息 */}
          <p 
            className="text-sm italic mb-6 line-clamp-2"
            style={{ color: colors.text }}
          >
            {page.description}
          </p>
          
          {/* 布局内容 */}
          <div className="flex-1 flex gap-4">
            {/* 要点列表 */}
            <div className="flex-1">
              {page.materials?.slice(0, 5).map((point, idx) => (
                <div key={idx} className="flex items-start mb-3">
                  <span 
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs mr-3 mt-0.5"
                    style={{ backgroundColor: colors.accent, color: '#fff' }}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-sm" style={{ color: colors.text }}>
                    {point}
                  </span>
                </div>
              ))}
            </div>
            
            {/* 配图区域 */}
            {page.layout !== 'text-only' && (
              <div 
                className="flex-1 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${colors.accent}20` }}
              >
                <div className="text-center">
                  <div className="text-4xl mb-2">🖼️</div>
                  <p className="text-xs" style={{ color: colors.text }}>
                    {page.imageSuggestion || '配图建议'}
                  </p>
                </div>
              </div>
            )}
          </div>
          
          {/* 页脚 */}
          <div className="mt-auto pt-4 border-t border-opacity-20 flex justify-between text-xs" style={{ borderColor: colors.text }}>
            <span style={{ color: colors.text }}>{project?.name}</span>
            <span style={{ color: colors.text }}>{page.page} / {pages.length}</span>
          </div>
        </div>
        
        {/* 脚本指示器 */}
        {page.script && (
          <div className="absolute bottom-2 right-2">
            <span className="px-2 py-1 bg-black/50 text-white text-xs rounded">
              📝 有演讲稿
            </span>
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
        <p className="text-gray-500 mb-4">项目不存在</p>
        <button onClick={() => navigate('/')} className="btn-primary">
          返回首页
        </button>
      </div>
    );
  }

  return (
    <div className={`h-screen bg-gray-900 flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* 顶部工具栏 */}
      <div className="bg-gray-800 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate(-1)} className="text-white hover:text-gray-300">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-semibold">{project.name}</h1>
          <span className="text-gray-400 text-sm">
            {pages.length} 页
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* 视图切换 */}
          <div className="flex bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setViewMode('single')}
              className={`p-2 rounded ${viewMode === 'single' ? 'bg-primary-600 text-white' : 'text-gray-400'}`}
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-gray-400'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'text-gray-400'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          
          {/* 缩放 */}
          <div className="flex items-center space-x-1 bg-gray-700 rounded-lg p-1">
            <button 
              onClick={() => setZoom(Math.max(50, zoom - 25))}
              className="p-1.5 text-gray-400 hover:text-white"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-white text-sm px-2">{zoom}%</span>
            <button 
              onClick={() => setZoom(Math.min(200, zoom + 25))}
              className="p-1.5 text-gray-400 hover:text-white"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
          
          {/* 全屏 */}
          <button
            onClick={toggleFullscreen}
            className="p-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          
          {/* 导出 */}
          <button
            onClick={handleExport}
            disabled={downloading}
            className="btn-primary flex items-center space-x-1"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? '导出中...' : '导出'}</span>
          </button>
        </div>
      </div>
      
      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧页面列表 */}
        <div className="w-48 bg-gray-800 border-r border-gray-700 overflow-y-auto">
          <div className="p-2 space-y-2">
            {pages.map((page, index) => (
              <div
                key={page.id}
                onClick={() => goToPage(index)}
                className={`p-2 rounded cursor-pointer transition-colors ${
                  currentPage === index 
                    ? 'bg-primary-600 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-medium w-6">{page.page}</span>
                  <span className="text-sm truncate flex-1">{page.title}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* 预览区域 */}
        <div className="flex-1 bg-gray-900 p-8 overflow-auto flex items-center justify-center">
          {viewMode === 'single' ? (
            /* 单页预览 */
            <div className="w-full max-w-4xl">
              {pages.length > 0 && (
                <div className="transform" style={{ transform: `scale(${zoom / 100})` }}>
                  {renderPage(pages[currentPage])}
                </div>
              )}
            </div>
          ) : viewMode === 'grid' ? (
            /* 网格预览 */
            <div className="grid grid-cols-3 gap-4 max-w-6xl">
              {pages.map((page, index) => (
                <div 
                  key={page.id}
                  onClick={() => goToPage(index)}
                  className="cursor-pointer transform transition-transform hover:scale-105"
                  style={{ transform: `scale(${zoom / 100})` }}
                >
                  {renderPage(page)}
                </div>
              ))}
            </div>
          ) : (
            /* 列表预览 */
            <div className="space-y-4 max-w-4xl w-full">
              {pages.map((page, index) => (
                <div 
                  key={page.id}
                  onClick={() => goToPage(index)}
                  className="cursor-pointer transform transition-transform hover:scale-102"
                  style={{ transform: `scale(${zoom / 100})` }}
                >
                  {renderPage(page)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* 底部导航栏 */}
      <div className="bg-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={prevPage}
            disabled={currentPage === 0}
            className="p-2 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <span className="text-white">
            {currentPage + 1} / {pages.length}
          </span>
          
          <button
            onClick={nextPage}
            disabled={currentPage === pages.length - 1}
            className="p-2 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        
        {/* 当前页面脚本 */}
        {pages[currentPage]?.script && (
          <div className="flex-1 mx-8 text-gray-400 text-sm truncate">
            📝 {pages[currentPage].script?.opening}
          </div>
        )}
        
        <div className="flex items-center space-x-4">
          {/* 自动播放 */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-2 rounded-lg flex items-center space-x-1 ${
              isPlaying ? 'bg-primary-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span className="text-sm">{isPlaying ? '暂停' : '播放'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
