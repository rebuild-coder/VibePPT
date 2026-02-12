import { useState } from 'react';
import { FileText, Loader2, Sparkles, Copy, Check } from 'lucide-react';
import { useAIGenerateScript } from '../../hooks/useApi';
import toast from 'react-hot-toast';

interface ScriptGeneratorProps {
  title: string;
  coreInfo: string;
  points: string[];
  style: string;
  onScriptGenerated?: (script: any) => void;
}

export default function ScriptGenerator({
  title,
  coreInfo,
  points,
  style,
  onScriptGenerated
}: ScriptGeneratorProps) {
  const [script, setScript] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const { generate, loading } = useAIGenerateScript();

  // 生成逐字稿
  const handleGenerate = async () => {
    if (!title || !coreInfo) {
      toast.error('缺少页面信息');
      return;
    }

    setIsGenerating(true);
    setScript(null);

    try {
      const result = await generate({
        title,
        coreInfo,
        points,
        style
      });
      
      setScript(result.script);
      onScriptGenerated?.(result.script);
      toast.success('逐字稿生成成功！');
    } catch (error) {
      console.error('逐字稿生成失败:', error);
      toast.error('逐字稿生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  // 复制内容
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('已复制到剪贴板');
    setTimeout(() => setCopied(false), 2000);
  };

  const isProcessing = isGenerating || loading;

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="w-5 h-5 text-primary-600" />
          <h3 className="font-semibold">演讲逐字稿</h3>
        </div>
        {script && (
          <span className="text-xs text-green-600">✓ 已生成</span>
        )}
      </div>

      <div className="p-4 space-y-4">
        {/* 页面信息预览 */}
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-1">页面标题</p>
          <p className="font-medium text-sm">{title}</p>
          <p className="text-xs text-gray-500 mt-2 mb-1">核心信息</p>
          <p className="text-sm text-gray-700">{coreInfo}</p>
        </div>

        {/* 逐字稿内容 */}
        {script ? (
          <div className="space-y-4">
            {/* 开场 */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-primary-600">开场过渡句</span>
                <button
                  onClick={() => handleCopy(script.opening)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-sm">{script.opening}</p>
            </div>

            {/* 核心内容 */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-primary-600">核心讲述</span>
                <button
                  onClick={() => handleCopy(script.content)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-sm">{script.content}</p>
            </div>

            {/* 停顿/强调标记 */}
            {script.pauses && script.pauses.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {script.pauses.map((pause: string, i: number) => (
                  <span
                    key={i}
                    className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs"
                  >
                    {pause}
                  </span>
                ))}
              </div>
            )}

            {/* 结尾 */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-primary-600">结尾转场句</span>
                <button
                  onClick={() => handleCopy(script.closing)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-sm">{script.closing}</p>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-sm">点击下方按钮生成逐字稿</p>
          </div>
        )}

        {/* 生成按钮 */}
        <button
          onClick={handleGenerate}
          disabled={isProcessing}
          className="w-full btn-primary flex items-center justify-center disabled:opacity-50"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              {script ? '重新生成' : '生成逐字稿'}
            </>
          )}
        </button>

        {/* 提示 */}
        {!script && (
          <p className="text-xs text-gray-500 text-center">
            💡 逐字稿包含开场、核心内容、停顿标记和结尾转场
          </p>
        )}
      </div>
    </div>
  );
}
