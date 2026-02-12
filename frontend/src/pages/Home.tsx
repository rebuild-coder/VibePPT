import { Link } from 'react-router-dom';
import { useAppStore } from '../stores';
import { Plus, FileText, Clock, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const { projects, theme } = useAppStore();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              VibePPT
              <span className="block text-2xl md:text-3xl font-normal opacity-90 mt-2">
                沉浸式 AI PPT 生成工具
              </span>
            </h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto mb-8">
              从想法到专业演示文稿，只需几分钟。AI 辅助创作，让PPT制作变得简单而优雅。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/create"
                className="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg"
              >
                <Plus className="w-5 h-5 mr-2" />
                创建新项目
              </Link>
              <button className="btn bg-primary-700 hover:bg-primary-800 text-white px-8 py-3 text-lg">
                了解更多
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="card p-6">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">三路径创建</h3>
            <p className="text-gray-600">
              从一句话想法、结构化大纲或详细描述开始，满足不同创作需求。
            </p>
          </div>
          <div className="card p-6">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">AI Agent 模式</h3>
            <p className="text-gray-600">
              自动完成大纲策划、内容生成和逐字稿撰写，释放你的创作灵感。
            </p>
          </div>
          <div className="card p-6">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
              <ArrowRight className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Vibe 口头编辑</h3>
            <p className="text-gray-600">
              框选区域，语音输入修改指令，所见即所得的编辑体验。
            </p>
          </div>
        </div>
      </div>

      {/* Recent Projects */}
      {projects.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl font-bold mb-6">最近项目</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.slice(0, 6).map((project) => (
              <Link
                key={project.id}
                to={`/editor/${project.id}`}
                className="card-hover p-4"
              >
                <h3 className="font-semibold mb-2">{project.name}</h3>
                <p className="text-sm text-gray-500">
                  {new Date(project.createdAt).toLocaleDateString('zh-CN')}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
