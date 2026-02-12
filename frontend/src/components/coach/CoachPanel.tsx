import { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Bot, User, Loader2, Sparkles, X } from 'lucide-react';
import { useAICoachQuestions } from '../../hooks/useApi';
import toast from 'react-hot-toast';

interface Question {
  id: string;
  question: string;
  answer?: string;
}

interface CoachPanelProps {
  projectId?: string;
  context: {
    theme: string;
    purpose: string;
    audience: string;
    outline: any[];
  };
  onAnswerComplete?: (answers: Record<string, string>) => void;
  onClose?: () => void;
}

export default function CoachPanel({ projectId, context, onAnswerComplete, onClose }: CoachPanelProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [conversation, setConversation] = useState<{ role: 'ai' | 'user'; content: string }[]>([]);
  const [mode, setMode] = useState<'question' | 'chat'>('question');
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { execute: generateQuestions, loading } = useAICoachQuestions();

  // 生成问题
  const handleGenerateQuestions = async () => {
    setIsGenerating(true);
    
    try {
      const result = await generateQuestions({
        theme: context.theme,
        purpose: context.purpose,
        audience: context.audience,
        outline: context.outline
      });
      
      const newQuestions = result.data.questions.map((q: string, i: number) => ({
        id: `q-${i}`,
        question: q
      }));
      
      setQuestions(newQuestions);
      toast.success(`生成了 ${newQuestions.length} 个问题`);
    } catch (error) {
      console.error('生成问题失败:', error);
      toast.error('生成问题失败');
    } finally {
      setIsGenerating(false);
    }
  };

  // 回答问题
  const handleAnswer = () => {
    if (!input.trim()) return;
    
    const currentQ = questions[currentIndex];
    setAnswers({ ...answers, [currentQ.id]: input });
    
    // 添加到对话
    setConversation([
      ...conversation,
      { role: 'ai', content: currentQ.question },
      { role: 'user', content: input }
    ]);
    
    setInput('');
    
    // 下一题或完成
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      toast.success('所有问题已回答完成！');
      if (onAnswerComplete) {
        onAnswerComplete(answers);
      }
    }
  };

  // 跳过当前问题
  const handleSkip = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  // 切换到聊天模式
  const handleChat = () => {
    setMode('chat');
    setConversation([
      {
        role: 'ai',
        content: '你好！我是你的 PPT 教练。有什么关于演示的问题想问吗？'
      }
    ]);
  };

  // 发送聊天消息
  const handleSendChat = () => {
    if (!input.trim()) return;
    
    const userMessage = input;
    setInput('');
    
    setConversation([
      ...conversation,
      { role: 'user', content: userMessage }
    ]);
    
    // 模拟 AI 回复
    setTimeout(() => {
      setConversation([
        ...conversation,
        { role: 'user', content: userMessage },
        { role: 'ai', content: '这是个很好的问题！让我帮你思考一下...' }
      ]);
    }, 1000);
  };

  // 自动滚动到底部
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  // 初始化时生成问题
  useEffect(() => {
    if (questions.length === 0 && mode === 'question') {
      handleGenerateQuestions();
    }
  }, [mode]);

  return (
    <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden h-full flex flex-col">
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Bot className="w-5 h-5 text-primary-600" />
          <h3 className="font-semibold">AI 教练</h3>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setMode(mode === 'question' ? 'chat' : 'question')}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded"
          >
            <MessageCircle className="w-4 h-4" />
          </button>
          {onClose && (
            <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 模式标签 */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setMode('question')}
          className={`flex-1 py-2 text-sm font-medium ${
            mode === 'question' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'
          }`}
        >
          📋 问答优化
        </button>
        <button
          onClick={() => setMode('chat')}
          className={`flex-1 py-2 text-sm font-medium ${
            mode === 'chat' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'
          }`}
        >
          💬 自由对话
        </button>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto p-4">
        {mode === 'question' ? (
          /* 问答模式 */
          <div>
            {questions.length === 0 || loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary-600 mb-4" />
                <p className="text-gray-500">正在生成优化问题...</p>
              </div>
            ) : (
              <div>
                {/* 进度 */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-500">问题进度</span>
                    <span className="text-primary-600">
                      {currentIndex + 1} / {questions.length}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all"
                      style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* 当前问题 */}
                <div className="bg-primary-50 rounded-lg p-4 mb-4">
                  <div className="flex items-start space-x-2">
                    <Sparkles className="w-5 h-5 text-primary-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-primary-600 mb-1">当前问题</p>
                      <p className="font-medium">{questions[currentIndex]?.question}</p>
                    </div>
                  </div>
                </div>

                {/* 已回答的问题 */}
                {Object.keys(answers).length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-2">已回答</p>
                    <div className="space-y-2">
                      {Object.entries(answers).map(([id, answer]) => (
                        <div key={id} className="text-sm text-gray-600 bg-gray-50 rounded p-2">
                          {answer}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* 聊天模式 */
          <div className="space-y-4">
            {conversation.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    msg.role === 'user'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {msg.role === 'ai' && <Bot className="w-4 h-4 mt-0.5" />}
                    {msg.role === 'user' && <User className="w-4 h-4 mt-0.5" />}
                    <p className="text-sm">{msg.content}</p>
                  </div>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* 输入区域 */}
      <div className="p-4 border-t border-gray-200">
        {mode === 'question' ? (
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAnswer()}
              placeholder="输入你的回答..."
              className="input flex-1"
              disabled={questions.length === 0}
            />
            <button
              onClick={handleAnswer}
              disabled={!input.trim() || questions.length === 0}
              className="btn-primary"
            >
              <Send className="w-4 h-4" />
            </button>
            <button
              onClick={handleSkip}
              disabled={currentIndex >= questions.length - 1}
              className="btn-secondary"
            >
              跳过
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendChat()}
              placeholder="输入你的问题..."
              className="input flex-1"
            />
            <button onClick={handleSendChat} disabled={!input.trim()} className="btn-primary">
              <Send className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
