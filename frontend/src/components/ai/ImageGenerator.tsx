import { useState } from 'react';
import { Image as ImageIcon, Loader2, Sparkles, Download, RefreshCw } from 'lucide-react';
import { useAIGenerateImage, useAIGeneratePageImage } from '../../hooks/useApi';
import toast from 'react-hot-toast';

interface ImageGeneratorProps {
  pageTitle?: string;
  description?: string;
  style?: string;
  imageSuggestion?: string;
  onImageGenerated?: (imageUrl: string) => void;
}

export default function ImageGenerator({
  pageTitle,
  description,
  style = 'modern-minimal',
  imageSuggestion,
  onImageGenerated
}: ImageGeneratorProps) {
  const [prompt, setPrompt] = useState(imageSuggestion || '');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const { generate, generating } = useAIGenerateImage();
  const { generate: generatePageImage, generating: generatingPage } = useAIGeneratePageImage();

  // 生成图片
  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('请输入图片描述');
      return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      const result = await generate(prompt);
      if (result.image) {
        setGeneratedImage(result.image);
        onImageGenerated?.(result.image);
        toast.success('图片生成成功！');
      }
    } catch (error) {
      console.error('图片生成失败:', error);
      toast.error('图片生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  // 使用页面信息生成配图
  const handleGenerateFromPage = async () => {
    if (!pageTitle || !description) {
      toast.error('缺少页面信息');
      return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);

    try {
      const result = await generatePageImage({
        pageTitle,
        description,
        style,
        imageSuggestion
      });
      
      if (result.image) {
        setGeneratedImage(result.image);
        onImageGenerated?.(result.image);
        toast.success('配图生成成功！');
      }
    } catch (error) {
      console.error('配图生成失败:', error);
      toast.error('配图生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  // 下载图片
  const handleDownload = () => {
    if (!generatedImage) return;
    
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'vibeppt-image.jpg';
    link.click();
    toast.success('开始下载');
  };

  // 重新生成
  const handleRegenerate = () => {
    if (pageTitle && description) {
      handleGenerateFromPage();
    } else {
      handleGenerate();
    }
  };

  const isProcessing = isGenerating || generating || generatingPage;

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <ImageIcon className="w-5 h-5 text-primary-600" />
          <h3 className="font-semibold">AI 图片生成</h3>
        </div>
        {generatedImage && (
          <span className="text-xs text-green-600">✓ 已生成</span>
        )}
      </div>

      <div className="p-4 space-y-4">
        {/* 图片预览 */}
        <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
          {generatedImage ? (
            <img
              src={generatedImage}
              alt="生成的图片"
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="text-center text-gray-400">
              <ImageIcon className="w-12 h-12 mx-auto mb-2" />
              <p className="text-sm">生成的图片将显示在这里</p>
            </div>
          )}
        </div>

        {/* 提示词输入 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            图片描述
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="描述你想要的图片内容..."
            className="input h-20 resize-none"
            disabled={isProcessing}
          />
        </div>

        {/* 快速提示词 */}
        {prompt && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setPrompt(prev => prev + '，现代简约风格')}
              className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
            >
              + 现代简约
            </button>
            <button
              onClick={() => setPrompt(prev => prev + '，商务蓝配色')}
              className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
            >
              + 商务蓝
            </button>
            <button
              onClick={() => setPrompt(prev => prev + '，科技感')}
              className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
            >
              + 科技感
            </button>
          </div>
        )}

        {/* 按钮组 */}
        <div className="flex space-x-2">
          {pageTitle && description ? (
            <button
              onClick={handleGenerateFromPage}
              disabled={isProcessing}
              className="flex-1 btn-primary flex items-center justify-center disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  生成中...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  智能生成
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleGenerate}
              disabled={isProcessing}
              className="flex-1 btn-primary flex items-center justify-center disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  生成中...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  生成图片
                </>
              )}
            </button>
          )}

          {generatedImage && (
            <>
              <button
                onClick={handleRegenerate}
                disabled={isProcessing}
                className="btn-secondary"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={handleDownload}
                className="btn-secondary"
              >
                <Download className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* 提示 */}
        {!generatedImage && (
          <p className="text-xs text-gray-500 text-center">
            💡 输入详细的描述可以获得更好的效果
          </p>
        )}
      </div>
    </div>
  );
}
