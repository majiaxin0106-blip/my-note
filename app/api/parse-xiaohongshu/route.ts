import { NextRequest, NextResponse } from 'next/server'
import { parseXiaohongshu } from '@/lib/gemini'

export async function POST(request: NextRequest) {
  const { text } = await request.json()

  if (!text?.trim()) {
    return NextResponse.json({ error: '请粘贴小红书分享文本' }, { status: 400 })
  }

  try {
    const parsed = await parseXiaohongshu(text)
    return NextResponse.json(parsed)
  } catch (error) {
    console.error('解析小红书失败:', error)
    return NextResponse.json(
      { error: '解析失败，请重试' },
      { status: 500 }
    )
  }
}
