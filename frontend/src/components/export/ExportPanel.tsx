import { useState } from 'react';
import { Download, File, Loader2, CheckCircle } from 'lucide-react';
import { useExportPPTX, useExportThemes } from '../hooks/useApi';
import toast from 'react-hot-toast';

interface ExportPanelProps {
  projectId?: string;
  projectName?: string;
}

interface Theme {
  id: string;
  name: string;
  preview?: {
    background: string;
    titleColor: string;
    accentColor: string;
  };
}

interface Layout {
  id: string;
  name: string;
}

export default function ExportPanel({ projectId, projectName }: ExportPanelProps) {
  const [exporting, setExporting] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  
  // 导出选项
  const [selectedTheme, setSelectedTheme] = useState('modern');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [includeScript, setIncludeScript] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(false);
  const [imageQuality, setImageQuality] = useState<'high' | 'medium' | 'low'>('high');

  // 获取主题列表（模拟数据）
  const themes: Theme[] = [
    { id: 'modern', name: '现代极简', preview: { background: 'FFFFFF', titleColor: '1a1a2e', accentColor: '0ea5e9' }},
    { id: 'tech', name: '科技感', preview: { background: '0f172a', titleColor: '38bdf8', accentColor: '22d3ee' }},
    { id: 'business', name: '商务蓝', preview: { background: 'FFFFFF', titleColor: '1e40af', accentColor: '3b82f6' }},
    { id: 'minimal', name: '极简白', preview: { background: 'FFFFFF', titleColor: '000000', accentColor: 'cccccc' }},
  ];

  const { exportPPT, downloading } = useExportPPTX();

  // 处理导出
  const handleExport = async () => {
    if (!projectId) {
      toast.error('请先保存项目');
      return;
    }

    setExporting(true);
    setDownloadUrl(null);

    try {
      const result = await exportPPT(projectId, {
        theme: selectedTheme,
        format: 'pptx',
        options: {
          includeScript,
          includeNotes,
          imageQuality,
          aspectRatio
        }
      });
      
      setDownloadUrl(result.downloadUrl);
      toast.success('PPT 导出成功！');
    } catch (error) {
      console.error('导出失败:', error);
      toast.error('导出失败，请重试');
    } finally {
      setExporting(false);
    }
  };

  // 下载文件
  const handleDownload = () => {
    if (!downloadUrl) return;
    
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `${projectName || 'presentation'}.pptx`;
    link.click();
    toast.success('开始下载');
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold flex items-center">
          <Download className="w-5 h-5 mr-2" />
          导出 PPT
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          选择导出选项，生成 PPT 文件
        </p>
      </div>

      <div className="p-4 space-y-6">
        {/* 主题选择 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            选择主题
          </label>
          <div className="grid grid-cols-2 gap-3">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => setSelectedTheme(theme.id)}
                className={`relative p-3 rounded-lg border-2 transition-all ${
                  selectedTheme === theme.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {/* 主题预览 */}
                <div
                  className="h-16 rounded mb-2 flex flex-col justify-center px-2"
                  style={{
                    backgroundColor: `#${theme.preview?.background || 'f0f0f0'}`
                  }}
                >
                  <div
                    className="text-xs font-bold"
                    style={{ color: `#${theme.preview?.titleColor || '333' }}}
                  >
                    {theme.name}
                  </div>
                  <div className="flex space-x-1 mt-1">
                    <div
                      className="w-4 h-1 rounded"
                      style={{ backgroundColor: `#${theme.preview?.accentColor || 'ddd' }}}
                    />
                    <div
                      className="w-4 h-1 rounded opacity-50"
                      style={{ backgroundColor: `#${theme.preview?.accentColor || 'ddd' }}}
                    />
                    <div
                      className="w-4 h-1 rounded opacity-25"
                      style={{ backgroundColor: `#${theme.preview?.accentColor || 'ddd' }}}
                    />
                  </div>
                </div>
                
                <span className="text-sm font-medium">{theme.name}</span>
                
                {selectedTheme === theme.id && (
                  <CheckCircle className="absolute top-2 right-2 w-4 h-4 text-primary-600" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 比例选择 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            幻灯片比例
          </label>
          <div className="flex space-x-3">
            <button
              onClick={() => setAspectRatio('16:9')}
              className={`flex-1 py-2 px-4 rounded-lg border-2 font-medium transition-all ${
                aspectRatio === '16:9'
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              16:9 宽屏
            </button>
            <button
              onClick={() => setAspectRatio('4:3')}
              className={`flex-1 py-2 px-4 rounded-lg border-2 font-medium transition-all ${
                aspectRatio === '4:3'
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              4:3 标准
            </button>
          </div>
        </div>

        {/* 图片质量 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            图片质量
          </label>
          <select
            value={imageQuality}
            onChange={(e) => setImageQuality(e.target.value as 'high' | 'medium' | 'low')}
            className="input"
          >
            <option value="high">高 (最佳质量，文件较大)</option>
            <option value="medium">中 (平衡质量和大小)</option>
            <option value="low">低 (最小文件)</option>
          </select>
        </div>

        {/* 选项 */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            导出选项
          </label>
          
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={includeScript}
              onChange={(e) => setIncludeScript(e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded"
            />
            <span className="text-sm">包含演讲逐字稿</span>
          </label>
          
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={includeNotes}
              onChange={(e) => setIncludeNotes(e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded"
            />
            <span className="text-sm">包含演讲备注</span>
          </label>
        </div>
      </div>

      {/* 底部按钮 */}
      <div className="p-4 border-t border-gray-200">
        {downloadUrl ? (
          <button
            onClick={handleDownload}
            className="w-full btn-primary flex items-center justify-center"
          >
            <File className="w-5 h-5 mr-2" />
            下载 PPTX 文件
          </button>
        ) : (
          <button
            onClick={handleExport}
            disabled={exporting || !projectId}
            className="w-full btn-primary flex items-center justify-center disabled:opacity-50"
          >
            {exporting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                正在生成...
              </>
            ) : (
              <>
                <Download className="w-5 h-5 mr-2" />
                生成 PPT
              </>
            )}
          </button>
        )}
        
        {!projectId && (
          <p className="text-center text-sm text-gray-500 mt-2">
            请先保存项目后再导出
          </p>
        )}
      </div>
    </div>
  );
}
