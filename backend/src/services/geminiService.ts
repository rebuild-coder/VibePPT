import axios from 'axios';

class GeminiService {
  private apiKey: string;
  private textEndpoint: string;
  private imageEndpoint: string;

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || '';
    this.textEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_TEXT_MODEL || 'gemini-3.0-pro'}:generateContent`;
    this.imageEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_IMAGE_MODEL || 'gemini-2.0-flash-exp-image-generation'}:predict`;
  }

  /**
   * 文本生成
   */
  async generateText(prompt: string, options?: {
    temperature?: number;
    maxTokens?: number;
  }): Promise<any> {
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY not configured');
    }

    try {
      const response = await axios.post(
        `${this.textEndpoint}?key=${this.apiKey}`,
        {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: options?.temperature || 0.7,
            maxOutputTokens: options?.maxTokens || 8192,
            responseMimeType: 'application/json'
          }
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 60000 // 60秒超时
        }
      );

      // 解析响应
      const textResponse = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (textResponse) {
        try {
          // 尝试解析为 JSON
          return JSON.parse(textResponse);
        } catch {
          // 如果不是 JSON，返回原始文本
          return textResponse;
        }
      }

      return response.data;
    } catch (error: any) {
      console.error('Gemini API Error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'AI generation failed');
    }
  }

  /**
   * 生成大纲
   */
  async generateOutline(params: {
    theme: string;
    purpose: string;
    audience: string;
    duration: number;
    pageRange: string;
  }): Promise<any> {
    const prompt = `你是一个专业的 PPT 策划专家。请根据以下信息生成一份 PPT 大纲：

## 基础信息
- 主题：${params.theme}
- 用途：${params.purpose}
- 受众：${params.audience}
- 演讲时长：${params.duration} 分钟
- 页数范围：${params.pageRange} 页

## 要求
1. 每页只允许一个核心信息
2. 每页给出 3-5 条"要点方向"，只用短语，不写长句
3. 输出格式：JSON

## JSON 输出格式
{
  "outline": [
    {
      "page": 1,
      "title": "标题",
      "coreInfo": "核心信息",
      "points": ["要点1", "要点2"]
    }
  ]
}`;

    return this.generateText(prompt);
  }

  /**
   * 生成演讲教练问题
   */
  async generateCoachQuestions(params: {
    theme: string;
    purpose: string;
    audience: string;
  }): Promise<any> {
    const prompt = `你是一个严苛的演讲教练。用户要制作一份关于"${params.theme}"的 PPT，用于${params.purpose}，受众是${params.audience}。

请生成 5-10 个"可直接填空回答"的问题，帮助用户明确演讲内容。

## 要求
- 问题要具体、可操作
- 避免开放式问题
- 每个问题都要有明确的答案

## 输出格式
{
  "questions": [
    {
      "id": 1,
      "question": "问题内容",
      "placeholder": "填空提示"
    }
  ]
}`;

    return this.generateText(prompt);
  }

  /**
   * Vibe 编辑
   */
  async vibeEdit(params: {
    instruction: string;
    targetType: string;
    originalContent: string;
  }): Promise<any> {
    const prompt = `用户要求修改"${params.targetType}"，原文如下：

${params.originalContent}

用户指令："${params.instruction}"

请根据指令修改内容，保持：
1. 核心信息不变
2. 风格一致
3. 逻辑清晰

## 输出格式
{
  "modified_content": "修改后的完整内容"
}`;

    return this.generateText(prompt);
  }

  /**
   * 生成页面描述
   */
  async generatePageDescriptions(outline: any[]): Promise<any> {
    const prompt = `基于以下大纲，生成每一页的详细描述：

## 大纲
${JSON.stringify(outline, null, 2)}

## 要求
为每一页补充：
1. 版式建议（如：左文右图 / 三段卡片 / 时间线 / 对比结构）
2. 风格建议（如：现代极简 / 科技感 / 手账风 / 品牌色系）
3. 配图建议（说明图片类型与画面元素）
4. 待补充字段

## 输出格式
{
  "pages": [
    {
      "page": 1,
      "title": "页面标题",
      "description": "详细描述",
      "layout": "版式建议",
      "style": "风格建议",
      "imageSuggestion": "配图建议",
      "fieldsToFill": ["待补充字段"]
    }
  ]
}`;

    return this.generateText(prompt, { temperature: 0.5 });
  }

  /**
   * 生成逐字稿
   */
  async generateScript(params: {
    title: string;
    coreInfo: string;
    points: string[];
    style: string;
  }): Promise<any> {
    const prompt = `基于以下页面内容，生成演讲逐字稿：

## 页面信息
- 标题：${params.title}
- 核心信息：${params.coreInfo}
- 要点：${params.points.join(', ')}
- 风格：${params.style}

## 要求
1. 口语化表达
2. 包含开场过渡句和结尾转场句
3. 添加停顿/强调标记 [停顿] [强调]
4. 自然流畅

## 输出格式
{
  "script": {
    "opening": "开场过渡句",
    "content": "核心讲述内容",
    "pauses": ["[停顿]", "[强调]"],
    "closing": "结尾转场句"
  }
}`;

    return this.generateText(prompt);
  }

  /**
   * 生成图片 (Gemini Image)
   */
  async generateImage(prompt: string, options?: {
    size?: string;
    quality?: string;
  }): Promise<any> {
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY not configured');
    }

    try {
      const response = await axios.post(
        `${this.imageEndpoint}?key=${this.apiKey}`,
        {
          contents: [{
            parts: [
              { text: prompt }
            ]
          }],
          generationConfig: {
            temperature: 0.4,
            topP: 1,
            maxOutputTokens: 1024
          }
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 120000 // 2分钟超时
        }
      );

      // 解析图片响应
      const imageData = response.data?.predictions?.[0]?.bytesBase64Encoded;
      
      if (imageData) {
        return {
          image: `data:image/jpeg;base64,${imageData}`,
          url: null
        };
      }

      // Gemini 2.0 可能返回不同的格式
      const generatedImage = response.data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (generatedImage) {
        return {
          image: `data:image/jpeg;base64,${generatedImage}`,
          url: null
        };
      }

      return response.data;
    } catch (error: any) {
      console.error('Gemini Image API Error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Image generation failed');
    }
  }

  /**
   * 根据页面描述生成配图
   */
  async generatePageImage(params: {
    pageTitle: string;
    description: string;
    style: string;
    imageSuggestion?: string;
  }): Promise<any> {
    const prompt = `Generate a professional presentation slide image for a "${params.style}" style presentation.

## Slide Information
- Title: ${params.pageTitle}
- Description: ${params.description}
- Image Suggestion: ${params.imageSuggestion || 'Professional abstract design'}

## Requirements
- Modern, clean design suitable for business presentation
- Professional color scheme
- Minimal text, focus on visual elements
- High quality, suitable for PPT slides`;

    return this.generateImage(prompt);
  }
}

export const geminiService = new GeminiService();
export default geminiService;
