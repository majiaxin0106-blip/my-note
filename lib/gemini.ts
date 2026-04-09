import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export const geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

export async function generateTags(content: string): Promise<string[]> {
  try {
    const prompt = `请为以下内容生成3-5个简洁的中文标签，直接返回标签数组，格式如：["标签1","标签2","标签3"]，不要其他内容：\n\n${content}`
    const result = await geminiModel.generateContent(prompt)
    const text = result.response.text().trim()
    const match = text.match(/\[[\s\S]*?\]/)
    if (match) {
      return JSON.parse(match[0])
    }
    return []
  } catch {
    return []
  }
}

export async function parseXiaohongshu(html: string, url: string): Promise<{
  content: string
  images: string[]
  tags: string[]
  ai_summary: string
}> {
  try {
    const prompt = `你是一个小红书内容解析助手。请从以下小红书页面HTML中提取内容，返回JSON格式：
{
  "content": "帖子正文内容（完整文字）",
  "images": ["图片url1", "图片url2"],
  "tags": ["标签1", "标签2", "标签3"],
  "ai_summary": "50字以内的内容摘要"
}

只返回JSON，不要其他内容。

HTML内容：
${html.slice(0, 8000)}`

    const result = await geminiModel.generateContent(prompt)
    const text = result.response.text().trim()
    const match = text.match(/\{[\s\S]*\}/)
    if (match) {
      return JSON.parse(match[0])
    }
    return { content: '', images: [], tags: [], ai_summary: '' }
  } catch {
    return { content: '解析失败，请手动添加内容', images: [], tags: [], ai_summary: '' }
  }
}
