import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { generateTags } from '@/lib/gemini'

// GET /api/notes - 获取所有笔记
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search')
  const tag = searchParams.get('tag')

  let query = supabase
    .from('notes')
    .select('*')
    .order('created_at', { ascending: false })

  if (search) {
    query = query.ilike('content', `%${search}%`)
  }

  if (tag) {
    query = query.contains('tags', [tag])
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

// POST /api/notes - 创建笔记
export async function POST(request: NextRequest) {
  const body = await request.json()
  const { content, type = 'text', source_url, images, tags, ai_summary } = body

  let finalTags = tags
  if (!finalTags || finalTags.length === 0) {
    finalTags = await generateTags(content)
  }

  const { data, error } = await supabase
    .from('notes')
    .insert([{ content, type, source_url, images, tags: finalTags, ai_summary }])
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

// PUT /api/notes - 更新笔记
export async function PUT(request: NextRequest) {
  const body = await request.json()
  const { id, content } = body

  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  const newTags = await generateTags(content)

  const { data, error } = await supabase
    .from('notes')
    .update({ content, tags: newTags })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

// DELETE /api/notes - 删除笔记
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  const { error } = await supabase.from('notes').delete().eq('id', id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
