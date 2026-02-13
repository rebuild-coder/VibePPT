// Helper function to build color strings
const buildColor = (color?: string, fallback = 'ddd') => color ? `#${color}` : `#${fallback}`;

export default function ExportPanel({ projectId, projectName }: ExportPanelProps) {
  // 主题预览渲染函数
  const renderThemePreview = (theme: typeof themes[0]) => (
    <div
      className="h-16 rounded mb-2 flex flex-col justify-center px-2"
      style={{
        backgroundColor: buildColor(theme.preview?.background)
      }}
    >
      <div
        className="text-xs font-bold"
        style={{ color: buildColor(theme.preview?.titleColor) }}
      >
        {theme.name}
      </div>
      <div className="flex space-x-1 mt-1">
        <div
          className="w-4 h-1 rounded"
          style={{ backgroundColor: buildColor(theme.preview?.accentColor) }}
        />
        <div
          className="w-4 h-1 rounded opacity-50"
          style={{ backgroundColor: buildColor(theme.preview?.accentColor) }}
        />
        <div
          className="w-4 h-1 rounded opacity-25"
          style={{ backgroundColor: buildColor(theme.preview?.accentColor) }}
        />
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold flex items-center">
          <Download className="w-5 h-5 mr-2" />
          导出 PPT
        </h2>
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
                {renderThemePreview(theme)}
                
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
