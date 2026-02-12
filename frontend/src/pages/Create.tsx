import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lightbulb, List, FileText, ArrowRight } from 'lucide-react';

type CreateType = 'idea' | 'outline' | 'description';

export default function CreatePage() {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<CreateType | null>(null);
  const [ideaInput, setIdeaInput] = useState('');

  const handleCreate = () => {
    if (!selectedType) return;
    
    // TODO: 调用 API 创建项目
    const newProjectId = 'proj_' + Date.now();
    navigate(`/editor/${newProjectId}`);
  };

  const createOptions = [
    {
      type: 'idea' as CreateType,
      icon: Lightbulb,
      title: '从想法开始',
      description: '输入一句话想法，AI 自动扩展成完整方案',
      placeholder: '例如：我想做一个关于AI产品发布的PPT',
    },
    {
      type: 'outline' as CreateType,
      icon: List,
      title: '从大纲开始',
      description: '输入结构化大纲，AI 帮你完善和补充',
      placeholder: '输入你的 PPT 大纲...',
    },
    {
      type: 'description' as CreateType,
      icon: FileText,
      title: '从描述开始',
      description: '提供每页详细描述，AI 自动生成设计方案',
      placeholder: '描述你的 PPT 内容...',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-2">创建新项目</h1>
        <p className="text-gray-600 text-center mb-8">
          选择一种方式开始创建你的 PPT
        </p>

        {/* Create Type Selection */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {createOptions.map((option) => (
            <button
              key={option.type}
              onClick={() => setSelectedType(option.type)}
              className={`card p-6 text-left transition-all ${
                selectedType === option.type
                  ? 'ring-2 ring-primary-500 bg-primary-50'
                  : 'hover:shadow-md'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${
                  selectedType === option.type
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <option.icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold mb-1">{option.title}</h3>
              <p className="text-sm text-gray-500">{option.description}</p>
            </button>
          ))}
        </div>

        {/* Input Area */}
        {selectedType && (
          <div className="card p-6 animate-in">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {createOptions.find((o) => o.type === selectedType)?.title}
            </label>
            <textarea
              value={ideaInput}
              onChange={(e) => setIdeaInput(e.target.value)}
              placeholder={
                createOptions.find((o) => o.type === selectedType)?.placeholder
              }
              className="input h-32 resize-none"
            />
            <div className="flex justify-end mt-4">
              <button
                onClick={handleCreate}
                disabled={!ideaInput.trim()}
                className="btn-primary"
              >
                开始创建
                <ArrowRight className="w-5 h-5 ml-2" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
