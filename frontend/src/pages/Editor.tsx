import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Save, Play, Check, ChevronLeft, Eye, Sparkles, 
  MessageCircle, Image as ImageIcon, Folder, Download, RotateCcw
} from 'lucide-react';
import { 
  useProject, useGenerateOutline, useConfirmOutline, 
  useGeneratePages, useUpdateProject, useExportPPTX 
} from '../hooks/useApi';
import { useAppStore } from '../stores';
import VibeEditor from '../components/editor/VibeEditor';
import CoachPanel from '../components/coach/CoachPanel';
import MaterialLibrary from '../components/material/MaterialLibrary';
import ExportPanel from '../components/export/ExportPanel';
import toast from 'react-hot-toast';

export default function EditorPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { theme: appTheme } = useAppStore();
  
  const { data: project, loading, execute: refetchProject } = useProject(projectId || '');
  const { execute: generateOutline, loading: generatingOutline } = useGenerateOutline();
  const { execute: confirmOutline, loading: confirming } = useConfirmOutline();
  const { execute: generatePages, loading: generatingPages } = useGeneratePages();
  const { execute: updateProject, loading: updating } = useUpdateProject();
  const { exportPPT, downloading } = useExportPPTX();
  
  const [activeTab, setActiveTab] = useState<'outline' | 'pages'>('outline');
  const [selectedPage, setSelectedPage] = useState(0);
  const [rightPanel, setRightPanel] = useState<'settings' | 'vibe' | 'coach' | 'materials' | 'export' | null>(null);
  const [editingTarget, setEditingTarget] = useState<{
    type: 'page' | 'outline' | 'title' | 'point';
    id: string;
    content: string;
  } | null>(null);

  // 处理生成大纲
  const handleGenerateOutline = async () => {
    if (!projectId || !project) return;
    
    try {
      await generateOutline({
        projectId,
        data: {
          theme: project.theme || '未命名主题',
          purpose: project.purpose || '演示',
          audience: project.audience || '大众',
          duration: project.duration || 10,
          pageRange: project.pageRange || '5-10'
        }
      });
      refetchProject();
      toast.success('大纲生成成功！');
    } catch (error) {
      console.error('生成大纲失败:', error);
    }
  };

  // 处理确认大纲
  const handleConfirmOutline = async () => {
    if (!projectId) return;
    
    try {
      await confirmOutline(projectId);
      refetchProject();
      toast.success('大纲已确认！进入教练问答模式');
      setRightPanel('coach');
    } catch (error) {
      console.error('确认大纲失败:', error);
    }
  };

  // 处理生成页面
  const handleGeneratePages = async () => {
    if (!projectId) return;
    
    try {
      await generatePages(projectId);
      refetchProject();
      toast.success('页面生成成功！');
      setActiveTab('pages');
    } catch (error) {
      console.error('生成页面失败:', error);
    }
  };

  // 处理保存
  const handleSave = async () => {
    if (!projectId || !project) return;
    
    try {
      await updateProject({ id: projectId, data: project });
      toast.success('保存成功');
    } catch (error) {
      console.error('保存失败:', error);
    }
  };

  // 处理 Vibe 编辑
  const handleVibeEdit = (target: { type: 'page' | 'outline' | 'title' | 'point'; id: string; content: string }) => {
    setEditingTarget(target);
    setRightPanel('vibe');
  };

  // 处理 Vibe 更新
  const handleVibeUpdate = (newContent: string) => {
    if (!projectId || !editingTarget) return;
    
    if (editingTarget.type === 'outline') {
      const newOutline = [...(project?.outline || [])];
      const index = newOutline.findIndex((o: any) => o.id === editingTarget.id);
      if (index !== -1) {
        newOutline[index].coreInfo = newContent;
        updateProject({ id: projectId, data: { outline: newOutline } });
      }
    }
    
    refetchProject();
  };

  // 处理导出
  const handleExport = async () => {
    if (!projectId) return;
    
    try {
      await exportPPT(projectId, { theme: project?.theme });
      toast.success('PPT 导出成功！');
    } catch (error) {
      console.error('导出失败:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-gray-500 mb-4">项目不存在</p>
        <button onClick={() => navigate('/')} className="btn-primary">
          返回首页
        </button>
      </div>
    );
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      draft: '草稿',
      generating: '生成中',
      coach_mode: '教练模式',
      editing: '编辑中',
      completed: '完成'
    };
    return labels[status] || status;
  };

  return (
    <div className="h-screen bg-gray-100 flex flex-col">
      {/* 顶部工具栏 */}
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/')} className="btn-ghost text-gray-600">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-semibold">{project.name}</h1>
          <span className={`px-2 py-1 rounded text-xs ${
            project.status === 'draft' ? 'bg-gray-100 text-gray-600' :
            project.status === 'generating' ? 'bg-yellow-100 text-yellow-600' :
            project.status === 'coach_mode' ? 'bg-blue-100 text-blue-600' :
            project.status === 'completed' ? 'bg-green-100 text-green-600' :
            'bg-gray-100 text-gray-600'
          }`}>
            {getStatusLabel(project.status)}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button onClick={handleSave} disabled={updating} className="btn-secondary">
            <Save className="w-4 h-4 mr-1" />
            保存
          </button>
          
          {project.status === 'draft' && (
            <button onClick={handleGenerateOutline} disabled={generatingOutline} className="btn-primary">
              <Play className="w-4 h-4 mr-1" />
              {generatingOutline ? '生成中...' : '生成大纲'}
            </button>
          )}
          
          {project.status === 'generating' && project.outline?.length > 0 && (
            <button onClick={handleConfirmOutline} disabled={confirming} className="btn-primary">
              <Check className="w-4 h-4 mr-1" />
              确认大纲
            </button>
          )}
          
          {project.status === 'coach_mode' && (
            <button onClick={handleGeneratePages} disabled={generatingPages} className="btn-primary">
              <Play className="w-4 h-4 mr-1" />
              {generatingPages ? '生成中...' : '生成页面'}
            </button>
          )}
          
          {project.status === 'completed' && (
            <button onClick={handleExport} disabled={downloading} className="btn-primary">
              <Download className="w-4 h-4 mr-1" />
              {downloading ? '导出中...' : '导出 PPT'}
            </button>
          )}
        </div>
      </div>
      
      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧大纲/页面列表 */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          {/* Tab 切换 */}
          <div className="flex border-b border-gray-200">
            <button onClick={() => setActiveTab('outline')} className={`flex-1 py-3 text-sm font-medium ${
              activeTab === 'outline' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'
            }`}>
              大纲
            </button>
            <button onClick={() => setActiveTab('pages')} disabled={project.status !== 'completed'} className={`flex-1 py-3 text-sm font-medium ${
              activeTab === 'pages' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-400 cursor-not-allowed'
            }`}>
              页面
            </button>
          </div>
          
          {/* 内容列表 */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'outline' ? (
              <OutlineList 
                outline={project.outline || []} 
                confirmed={project.status !== 'draft' && project.status !== 'generating'}
                onEdit={(id, content) => handleVibeEdit({ type: 'outline', id, content })}
              />
            ) : (
              <PageList
                pages={project.pages || []}
                selectedPage={selectedPage}
                onSelectPage={setSelectedPage}
              />
            )}
          </div>
        </div>
        
        {/* 中间画布 */}
        <div className="flex-1 p-8 overflow-auto">
          {activeTab === 'outline' ? (
            <OutlineEditor 
              outline={project.outline || []} 
              onUpdate={(outline) => updateProject({ id: projectId, data: { outline } })}
              onVibeEdit={handleVibeEdit}
            />
          ) : (
            <PageEditor
              page={project.pages?.[selectedPage]}
              projectId={projectId}
              onVibeEdit={(content) => handleVibeEdit({ type: 'page', id: project.pages?.[selectedPage]?.id || '', content })}
            />
          )}
        </div>
        
        {/* 右侧面板 */}
        {rightPanel ? (
          <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
            <div className="flex-1 overflow-hidden">
              {rightPanel === 'settings' && (
                <ProjectSettingsPanel
                  project={project}
                  projectId={projectId}
                  onUpdate={(data) => updateProject({ id: projectId, data })}
                />
              )}
              {rightPanel === 'vibe' && editingTarget && (
                <VibeEditor
                  target={editingTarget}
                  onUpdate={handleVibeUpdate}
                  onClose={() => setRightPanel(null)}
                />
              )}
              {rightPanel === 'coach' && projectId && (
                <CoachPanel
                  projectId={projectId}
                  context={{
                    theme: project.theme || '',
                    purpose: project.purpose || '',
                    audience: project.audience || '',
                    outline: project.outline || []
                  }}
                  onClose={() => setRightPanel(null)}
                />
              )}
              {rightPanel === 'materials' && (
                <MaterialLibrary
                  projectId={projectId}
                  onSelect={(material) => {
                    console.log('Selected material:', material);
                  }}
                />
              )}
              {rightPanel === 'export' && projectId && (
                <ExportPanel
                  projectId={projectId}
                  projectName={project.name}
                />
              )}
            </div>
          </div>
        ) : (
          /* 右侧工具栏 */
          <div className="w-16 bg-white border-l border-gray-200 py-4 flex flex-col items-center space-y-2">
            <button
              onClick={() => setRightPanel('settings')}
              className="p-3 text-gray-600 hover:bg-gray-100 rounded-lg"
              title="项目设置"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={() => setRightPanel('vibe')}
              className="p-3 text-gray-600 hover:bg-gray-100 rounded-lg"
              title="Vibe 编辑"
            >
              <Sparkles className="w-5 h-5" />
            </button>
            <button
              onClick={() => setRightPanel('coach')}
              className="p-3 text-gray-600 hover:bg-gray-100 rounded-lg"
              title="AI 教练"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
            <button
              onClick={() => setRightPanel('materials')}
              className="p-3 text-gray-600 hover:bg-gray-100 rounded-lg"
              title="素材库"
            >
              <Folder className="w-5 h-5" />
            </button>
            <button
              onClick={() => setRightPanel('export')}
              className="p-3 text-gray-600 hover:bg-gray-100 rounded-lg"
              title="导出"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// 辅助组件：项目设置面板
function ProjectSettingsPanel({ project, projectId, onUpdate }: { project: any; projectId?: string; onUpdate: (data: any) => void }) {
  return (
    <div className="p-4">
      <h3 className="font-semibold mb-4">项目设置</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">主题</label>
          <input
            type="text"
            value={project.theme || ''}
            onChange={(e) => onUpdate({ theme: e.target.value })}
            className="input"
            placeholder="输入主题"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">用途</label>
          <select
            value={project.purpose || ''}
            onChange={(e) => onUpdate({ purpose: e.target.value })}
            className="input"
          >
            <option value="">选择用途</option>
            <option value="presentation">演示汇报</option>
            <option value="training">培训教学</option>
            <option value="proposal">商业提案</option>
            <option value="report">报告分析</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">受众</label>
          <input
            type="text"
            value={project.audience || ''}
            onChange={(e) => onUpdate({ audience: e.target.value })}
            className="input"
            placeholder="目标受众"
          />
        </div>
      </div>
    </div>
  );
}

// 大纲列表组件
function OutlineList({ outline, confirmed, onEdit }: { outline: any[]; confirmed: boolean; onEdit?: (id: string, content: string) => void }) {
  if (outline.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>暂无大纲</p>
        <p className="text-sm mt-2">点击"生成大纲"开始</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {outline.map((item, index) => (
        <div key={item.id || index} className={`p-3 rounded-lg border ${
          confirmed ? 'border-green-200 bg-green-50' : 'border-gray-200 hover:border-primary-300'
        }`}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-500">Page {item.page}</span>
            {item.confirmed && <span className="text-xs text-green-600">✓</span>}
          </div>
          <h4 className="font-medium text-sm">{item.title}</h4>
          <p className="text-xs text-gray-600 mt-1 line-clamp-2">{item.coreInfo}</p>
          <button
            onClick={() => onEdit?.(item.id || '', item.coreInfo)}
            className="mt-2 text-xs text-primary-600 hover:text-primary-700 flex items-center"
          >
            <Sparkles className="w-3 h-3 mr-1" />
            Vibe 编辑
          </button>
        </div>
      ))}
    </div>
  );
}

// 页面列表组件
function PageList({ pages, selectedPage, onSelectPage }: { pages: any[]; selectedPage: number; onSelectPage: (index: number) => void }) {
  if (pages.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>暂无页面</p>
        <p className="text-sm mt-2">确认大纲后生成页面</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {pages.map((page, index) => (
        <div key={page.id} onClick={() => onSelectPage(index)} className={`aspect-video rounded-lg border-2 cursor-pointer overflow-hidden ${
          selectedPage === index ? 'border-primary-500' : 'border-gray-200 hover:border-gray-300'
        }`}>
          <div className="bg-gray-100 h-full flex flex-col p-2">
            <span className="text-xs text-gray-500">{page.page}</span>
            <span className="text-sm font-medium line-clamp-2 flex-1">{page.title}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// 大纲编辑器组件
function OutlineEditor({ outline, onUpdate, onVibeEdit }: { outline: any[]; onUpdate: (outline: any[]) => void; onVibeEdit?: (content: string) => void }) {
  if (outline.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500">
        <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <span className="text-4xl">📝</span>
        </div>
        <p className="text-lg">开始创建你的 PPT</p>
        <p className="text-sm mt-2">填写右侧项目设置，然后点击"生成大纲"</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold">PPT 大纲</h2>
      {outline.map((item, index) => (
        <div key={item.id || index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <span className="text-sm text-gray-500">Page {item.page}</span>
              <h3 className="text-xl font-semibold mt-1">{item.title}</h3>
            </div>
            {onVibeEdit && (
              <button onClick={() => onVibeEdit(item.coreInfo)} className="text-primary-600 hover:text-primary-700 text-sm flex items-center">
                <Sparkles className="w-4 h-4 mr-1" />
                Vibe 编辑
              </button>
            )}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">核心信息</label>
            <textarea
              value={item.coreInfo}
              onChange={(e) => {
                const newOutline = [...outline];
                newOutline[index].coreInfo = e.target.value;
                onUpdate(newOutline);
              }}
              className="input h-20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">要点</label>
            <div className="space-y-2">
              {item.points.map((point: string, i: number) => (
                <div key={i} className="flex items-center space-x-2">
                  <span className="text-gray-400">•</span>
                  <input
                    type="text"
                    value={point}
                    onChange={(e) => {
                      const newOutline = [...outline];
                      newOutline[index].points[i] = e.target.value;
                      onUpdate(newOutline);
                    }}
                    className="input flex-1"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// 页面编辑器组件
function PageEditor({ page, projectId, onVibeEdit }: { page: any; projectId?: string; onVibeEdit?: (content: string) => void }) {
  if (!page) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500">
        <p>选择一个页面进行编辑</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="aspect-video bg-gray-100 flex items-center justify-center">
          <div className="text-center text-gray-500">
            <p className="text-lg font-medium">{page.title}</p>
            <p className="text-sm mt-2">{page.description}</p>
          </div>
        </div>
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center justify-between">
            页面设置
            {onVibeEdit && (
              <button onClick={() => onVibeEdit(page.description)} className="btn-secondary text-sm flex items-center">
                <Sparkles className="w-4 h-4 mr-1" />
                Vibe 编辑
              </button>
            )}
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">页面标题</label>
              <input type="text" value={page.title} className="input" readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">版式</label>
              <select value={page.layout} className="input">
                <option value="left-text-right-image">左文右图</option>
                <option value="three-cards">三段卡片</option>
                <option value="timeline">时间线</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">详细描述</label>
            <textarea value={page.description} className="input h-32" readOnly />
          </div>
        </div>
      </div>
    </div>
  );
}
