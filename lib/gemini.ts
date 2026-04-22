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

export async function parseXiaohongshu(shareText: string): Promise<{
  content: string
  source_url: string
  tags: string[]
  ai_summary: string
}> {
  try {
    const prompt = `你是一个小红书内容解析助手。以下是从小红书 app 复制的分享文本，请提取内容，返回JSON格式：
{
  "content": "帖子标题和正文内容（完整文字，去掉话题标签#xxx）",
  "source_url": "文本中的小红书链接（xhslink.com 或 xiaohongshu.com 开头的URL，没有则为空字符串）",
  "tags": ["从#话题标签和内容中提取的2-5个标签"],
  "ai_summary": "50字以内的内容摘要"
}

只返回JSON，不要其他内容。

分享文本：
${shareText.slice(0, 3000)}`

    const result = await geminiModel.generateContent(prompt)
    const text = result.response.text().trim()
    const match = text.match(/\{[\s\S]*\}/)
    if (match) {
      return JSON.parse(match[0])
    }
    return { content: shareText, source_url: '', tags: [], ai_summary: '' }
  } catch {
    return { content: shareText, source_url: '', tags: [], ai_summary: '' }
  }
}
