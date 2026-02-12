import { useState, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { 
  projectApi, 
  outlineApi, 
  aiApi, 
  materialApi, 
  exportApi,
  authApi,
  type Project,
  type OutlineItem,
  type Page 
} from '../services/api';

// 通用 Hook 选项
interface UseApiOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  successMessage?: string;
  errorMessage?: string;
}

// 通用 API Hook
export function useApi<T>(
  apiCall: (...args: any[]) => Promise<any>,
  options: UseApiOptions<T> = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(
    async (...args: any[]) => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiCall(...args);
        setData(result.data);
        if (options.successMessage) {
          toast.success(options.successMessage);
        }
        if (options.onSuccess) {
          options.onSuccess(result.data);
        }
        return result.data;
      } catch (err: any) {
        const errorMessage = err.response?.data?.error?.message || options.errorMessage || '操作失败';
        setError(err);
        toast.error(errorMessage);
        if (options.onError) {
          options.onError(err);
        }
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiCall, options]
  );

  return { data, loading, error, execute };
}

// 项目相关 Hooks
export function useProjectList() {
  return useApi(projectApi.list);
}

export function useProject(id: string) {
  return useApi(() => projectApi.get(id));
}

export function useCreateProject() {
  return useApi<Project>(projectApi.create, {
    successMessage: '项目创建成功',
    errorMessage: '项目创建失败'
  });
}

export function useUpdateProject() {
  return useApi<Project>(({ id, data }: { id: string; data: Partial<Project> }) => 
    projectApi.update(id, data), {
    successMessage: '项目更新成功',
    errorMessage: '项目更新失败'
  });
}

export function useDeleteProject() {
  return useApi(() => projectApi.delete, {
    successMessage: '项目删除成功',
    errorMessage: '项目删除失败'
  });
}

// 大纲相关 Hooks
export function useGenerateOutline() {
  return useApi<{ outline: OutlineItem[] }>(
    ({ projectId, data }: { projectId: string; data: any }) => 
      outlineApi.generate(projectId, data), {
    successMessage: '大纲生成成功',
    errorMessage: '大纲生成失败'
  });
}

export function useConfirmOutline() {
  return useApi(() => outlineApi.confirm, {
    successMessage: '大纲已确认',
    errorMessage: '确认失败'
  });
}

export function useGeneratePages() {
  return useApi<{ pages: Page[] }>(
    (projectId: string) => outlineApi.generatePages(projectId), {
    successMessage: '页面生成成功',
    errorMessage: '页面生成失败'
  });
}

// AI 相关 Hooks
export function useAIGenerateText() {
  return useApi(aiApi.generateText);
}

export function useAIGenerateOutline() {
  return useApi(aiApi.generateOutline, {
    successMessage: '大纲生成成功',
    errorMessage: 'AI 生成失败'
  });
}

export function useAICoachQuestions() {
  return useApi(aiApi.coachQuestions, {
    successMessage: '问题生成成功',
    errorMessage: '问题生成失败'
  });
}

export function useAIVibeEdit() {
  return useApi(aiApi.vibeEdit, {
    successMessage: '编辑完成',
    errorMessage: '编辑失败'
  });
}

export function useAIGenerateScript() {
  return useApi(aiApi.generateScript, {
    successMessage: '逐字稿生成成功',
    errorMessage: '逐字稿生成失败'
  });
}

export function useAIGenerateImage() {
  const [generating, setGenerating] = useState(false);
  
  const generate = useCallback(
    async (prompt: string, options?: { size?: string; quality?: string }) => {
      setGenerating(true);
      try {
        const result = await (await import('../services/api')).aiApi.generateImage(prompt, options);
        toast.success('图片生成成功');
        return result.data;
      } catch (error) {
        toast.error('图片生成失败');
        throw error;
      } finally {
        setGenerating(false);
      }
    },
    []
  );

  return { generate, generating };
}

export function useAIGeneratePageImage() {
  const [generating, setGenerating] = useState(false);
  
  const generate = useCallback(
    async (params: {
      pageTitle: string;
      description: string;
      style: string;
      imageSuggestion?: string;
    }) => {
      setGenerating(true);
      try {
        const result = await (await import('../services/api')).aiApi.generatePageImage(params);
        toast.success('配图生成成功');
        return result.data;
      } catch (error) {
        toast.error('配图生成失败');
        throw error;
      } finally {
        setGenerating(false);
      }
    },
    []
  );

  return { generate, generating };
}

// 素材相关 Hooks
export function useUploadMaterial() {
  const [progress, setProgress] = useState(0);
  
  const upload = useCallback(
    async (file: File, projectId?: string) => {
      setProgress(0);
      // 简单实现，实际可以添加进度回调
      const result = await materialApi.upload(file, projectId);
      setProgress(100);
      toast.success('素材上传成功');
      return result;
    },
    []
  );

  return { upload, progress, loading: progress > 0 && progress < 100 };
}

export function useMaterialList() {
  return useApi(materialApi.list);
}

export function useDeleteMaterial() {
  return useApi(() => materialApi.delete, {
    successMessage: '素材删除成功',
    errorMessage: '素材删除失败'
  });
}

// 导出相关 Hooks
export function useExportPPTX() {
  const [downloading, setDownloading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const exportPPT = useCallback(
    async (projectId: string, options: any = {}) => {
      setDownloading(true);
      try {
        const result = await exportApi.exportPPTX(projectId, options);
        setDownloadUrl(result.data.downloadUrl);
        toast.success('PPT 导出成功');
        return result.data;
      } catch (error) {
        toast.error('PPT 导出失败');
        throw error;
      } finally {
        setDownloading(false);
      }
    },
    []
  );

  return { exportPPT, downloading, downloadUrl };
}

// 认证相关 Hooks
export function useLogin() {
  return useApi<{ user: any; token: string }>(
    ({ email, password }: { email: string; password: string }) => 
      authApi.login(email, password), {
    successMessage: '登录成功',
    errorMessage: '登录失败'
  });
}

export function useRegister() {
  return useApi<{ user: any; token: string }>(
    ({ email, password, name }: { email: string; password: string; name: string }) =>
      authApi.register(email, password, name), {
    successMessage: '注册成功',
    errorMessage: '注册失败'
  });
}

export function useLogout() {
  const logout = useCallback(async () => {
    await authApi.logout();
    toast.success('已退出登录');
  }, []);

  return logout;
}

// 文件解析 Hook
export function useParseFile() {
  const [parsing, setParsing] = useState(false);
  
  const parse = useCallback(
    async (file: File, type?: string) => {
      setParsing(true);
      try {
        const result = await (await import('../services/api')).fileApi.parse(file, type);
        toast.success('文件解析成功');
        return result.data;
      } catch (error) {
        toast.error('文件解析失败');
        throw error;
      } finally {
        setParsing(false);
      }
    },
    []
  );

  return { parse, parsing };
}

// 获取主题列表
export function useExportThemes() {
  return useApi(exportApi.getThemes);
}
