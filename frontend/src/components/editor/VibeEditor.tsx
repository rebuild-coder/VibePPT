import { useState, useRef, useEffect } from 'react';
import { Mic, Send, Volume2, Sparkles, Loader2, StopCircle } from 'lucide-react';
import { useAIVibeEdit } from '../../hooks/useApi';
import toast from 'react-hot-toast';

interface VibeEditorProps {
  target: {
    type: 'page' | 'outline' | 'title' | 'point';
    id: string;
    content: string;
  };
  onUpdate: (newContent: string) => void;
  onClose?: () => void;
}

type EditMode = 'text' | 'voice';

export default function VibeEditor({ target, onUpdate, onClose }: VibeEditorProps) {
  const [mode, setMode] = useState<EditMode>('text');
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const { execute: vibeEdit, loading } = useAIVibeEdit();

  // 开始录音
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      toast.success('开始录音');
    } catch (error) {
      console.error('无法访问麦克风:', error);
      toast.error('无法访问麦克风，请检查权限');
    }
  };

  // 停止录音
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success('录音完成');
    }
  };

  // 播放录音
  const playAudio = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play();
    }
  };

  // 重新录音
  const resetRecording = () => {
    setAudioUrl(null);
    chunksRef.current = [];
  };

  // 处理 Vibe 编辑
  const handleVibeEdit = async () => {
    const instruction = audioUrl ? '语音指令' : input;
    if (!instruction.trim()) {
      toast.error('请输入修改指令');
      return;
    }

    setIsProcessing(true);

    try {
      const result = await vibeEdit({
        instruction: instruction,
        target: {
          type: target.type,
          id: target.id,
          content: target.content
        }
      });
      
      onUpdate(result.data.content);
      toast.success('修改完成！');
      setInput('');
      setAudioUrl(null);
      
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error('Vibe 编辑失败:', error);
      toast.error('修改失败，请重试');
    } finally {
      setIsProcessing(false);
    }
  };

  // 快捷指令
  const quickActions = [
    { label: '更简洁', instruction: '让内容更简洁', icon: '📝' },
    { label: '更详细', instruction: '补充更多细节', icon: '📖' },
    { label: '更专业', instruction: '使用更专业的表达', icon: '💼' },
    { label: '更活泼', instruction: '让语气更活泼有趣', icon: '🎉' },
    { label: '配图建议', instruction: '生成配图描述', icon: '🖼️' },
  ];

  const handleQuickAction = (instruction: string) => {
    setInput(instruction);
    setMode('text');
  };

  return (
    <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-primary-600" />
          <h3 className="font-semibold">Vibe 口头编辑</h3>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          ×
        </button>
      </div>

      {/* 当前内容预览 */}
      <div className="p-4 bg-gray-50 border-b border-gray-200">
        <p className="text-xs text-gray-500 mb-1">当前内容</p>
        <p className="text-sm text-gray-700 line-clamp-3">{target.content}</p>
      </div>

      {/* 模式切换 */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setMode('text')}
          className={`flex-1 py-3 text-sm font-medium ${
            mode === 'text' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'
          }`}
        >
          文字输入
        </button>
        <button
          onClick={() => setMode('voice')}
          className={`flex-1 py-3 text-sm font-medium ${
            mode === 'voice' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'
          }`}
        >
          🎤 语音输入
        </button>
      </div>

      {/* 内容区域 */}
      <div className="p-4">
        {mode === 'text' ? (
          <div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`描述你的修改需求...\n例如："让这一页更简洁" 或 "把标题改得更吸引人"`}
              className="input h-24 resize-none"
            />
            <p className="text-xs text-gray-500 mt-2">
              💡 也可以使用快捷指令快速修改
            </p>
          </div>
        ) : (
          <div>
            {!audioUrl ? (
              <div className="flex flex-col items-center justify-center py-8">
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                    isRecording 
                      ? 'bg-red-100 text-red-600 animate-pulse' 
                      : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
                  }`}
                >
                  {isRecording ? (
                    <StopCircle className="w-10 h-10" />
                  ) : (
                    <Mic className="w-10 h-10" />
                  )}
                </button>
                <p className="mt-4 text-sm text-gray-500">
                  {isRecording ? '点击停止录音' : '点击开始录音'}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  说出你的修改需求
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center py-4">
                <div className="flex items-center space-x-4 mb-4">
                  <button onClick={playAudio} className="p-3 bg-gray-100 rounded-full hover:bg-gray-200">
                    <Volume2 className="w-6 h-6 text-gray-600" />
                  </button>
                  <audio src={audioUrl} controls className="flex-1" />
                </div>
                <div className="flex space-x-2">
                  <button onClick={resetRecording} className="btn-secondary text-sm">
                    重新录制
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 快捷指令 */}
        <div className="mt-4">
          <p className="text-xs text-gray-500 mb-2">快捷指令</p>
          <div className="flex flex-wrap gap-2">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleQuickAction(action.instruction)}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-sm flex items-center space-x-1 transition-colors"
              >
                <span>{action.icon}</span>
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 底部按钮 */}
      <div className="p-4 border-t border-gray-200 flex justify-end space-x-2">
        <button onClick={onClose} className="btn-secondary">
          取消
        </button>
        <button
          onClick={handleVibeEdit}
          disabled={loading || isProcessing || (!input.trim() && !audioUrl)}
          className="btn-primary flex items-center space-x-2 disabled:opacity-50"
        >
          {loading || isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>处理中...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>应用修改</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
