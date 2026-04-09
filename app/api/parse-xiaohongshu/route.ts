import { NextRequest, NextResponse } from 'next/server'
import { parseXiaohongshu } from '@/lib/gemini'

export async function POST(request: NextRequest) {
  const { url } = await request.json()

  if (!url) {
    return NextResponse.json({ error: '请提供小红书链接' }, { status: 400 })
  }

  try {
    // 请求小红书页面
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9',
        'Referer': 'https://www.xiaohongshu.com/',
      },
    })

    if (!response.ok) {
      throw new Error(`请求失败: ${response.status}`)
    }

    const html = await response.text()
    const parsed = await parseXiaohongshu(html, url)

    return NextResponse.json(parsed)
  } catch (error) {
    console.error('解析小红书失败:', error)
    return NextResponse.json(
      { error: '解析失败，小红书可能需要登录才能查看此内容' },
      { status: 500 }
    )
  }
}
