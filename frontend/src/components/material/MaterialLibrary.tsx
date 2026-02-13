import { useState, useRef } from 'react';
import { Upload, Image, Trash2, Search, Folder, Grid, List } from 'lucide-react';
import { useMaterialList, useUploadMaterial, useDeleteMaterial } from '../../hooks/useApi';
import toast from 'react-hot-toast';

interface Material {
  id: string;
  type: string;
  url: string;
  filename?: string;
  size?: number;
  metadata?: Record<string, any>;
}

interface MaterialLibraryProps {
  projectId?: string;
  onSelect?: (material: Material) => void;
  multiple?: boolean;
}

export default function MaterialLibrary({ projectId, onSelect, multiple = false }: MaterialLibraryProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const { data: materialsData, loading, execute: refetch } = useMaterialList();
  const { upload, progress } = useUploadMaterial();
  const { execute: deleteMaterial } = useDeleteMaterial();

  // 上传素材
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      for (const file of Array.from(files)) {
        await upload(file, projectId);
      }
      refetch();
      toast.success(`成功上传 ${files.length} 个素材`);
    } catch (error) {
      console.error('上传失败:', error);
    }
    
    // 清空 input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 删除素材
  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个素材吗？')) return;
    
    try {
      await deleteMaterial(id);
      refetch();
      toast.success('素材已删除');
    } catch (error) {
      console.error('删除失败:', error);
    }
  };

  // 过滤素材
  const filteredMaterials = (materialsData?.data || []).filter((m: Material) => {
    const matchesType = filterType === 'all' || m.type === filterType;
    const matchesSearch = !searchQuery || 
      m.filename?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  // 格式化文件大小
  const formatSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* 顶部工具栏 */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">素材库</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 搜索和过滤 */}
        <div className="flex items-center space-x-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索素材..."
              className="input pl-10"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="input w-32"
          >
            <option value="all">全部类型</option>
            <option value="image">图片</option>
            <option value="icon">图标</option>
            <option value="chart">图表</option>
          </select>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-primary"
          >
            <Upload className="w-4 h-4 mr-1" />
            上传
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            className="hidden"
          />
        </div>

        {/* 上传进度 */}
        {progress > 0 && progress < 100 && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
              <span>上传中...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 素材列表 */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredMaterials.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <Folder className="w-16 h-16 mb-4" />
            <p>暂无素材</p>
            <p className="text-sm mt-2">点击"上传"添加素材</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-3 gap-4">
            {filteredMaterials.map((material: Material) => (
              <div
                key={material.id}
                className="group relative aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary-500"
                onClick={() => onSelect?.(material)}
              >
                {material.type === 'image' ? (
                  <img
                    src={material.url}
                    alt={material.filename}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Image className="w-12 h-12 text-gray-400" />
                  </div>
                )}
                
                {/* 悬浮操作栏 */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect?.(material);
                    }}
                    className="p-2 bg-white rounded-full hover:bg-gray-100"
                  >
                    <Image className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(material.id);
                    }}
                    className="p-2 bg-white rounded-full hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>

                {/* 文件名 */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                  <p className="text-white text-xs truncate">{material.filename}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredMaterials.map((material: Material) => (
              <div
                key={material.id}
                className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer group"
                onClick={() => onSelect?.(material)}
              >
                {/* 缩略图 */}
                <div className="w-12 h-12 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                  {material.type === 'image' ? (
                    <img
                      src={material.url}
                      alt={material.filename}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Image className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* 信息 */}
                <div className="ml-3 flex-1 min-w-0">
                  <p className="font-medium truncate">{material.filename}</p>
                  <p className="text-sm text-gray-500">
                    {material.type} · {formatSize(material.size)}
                  </p>
                </div>

                {/* 操作按钮 */}
                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect?.(material);
                    }}
                    className="p-2 text-gray-400 hover:text-primary-600"
                  >
                    <Image className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(material.id);
                    }}
                    className="p-2 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 底部统计 */}
      <div className="p-3 border-t border-gray-200 text-sm text-gray-500">
        共 {filteredMaterials.length} 个素材
      </div>
    </div>
  );
}
