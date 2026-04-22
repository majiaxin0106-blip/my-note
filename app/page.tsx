'use client'

import { useState, useEffect, useMemo } from 'react'
import NoteEditor from '@/components/NoteEditor'
import NoteCard from '@/components/NoteCard'
import SearchBar from '@/components/SearchBar'
import { Note } from '@/lib/supabase'

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeTag, setActiveTag] = useState('')
  const [showEditor, setShowEditor] = useState(false)

  useEffect(() => {
    fetchNotes()
  }, [])

  const fetchNotes = async () => {
    try {
      const res = await fetch('/api/notes')
      const data = await res.json()
      if (Array.isArray(data)) {
        setNotes(data)
      }
    } catch {
      console.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  const handleNoteAdded = (note: Note) => {
    setNotes((prev) => [note, ...prev])
    setShowEditor(false)
  }

  const handleNoteUpdated = (updated: Note) => {
    setNotes((prev) => prev.map((n) => n.id === updated.id ? updated : n))
  }

  const handleNoteDeleted = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }

  // 提取所有标签
  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    notes.forEach((note) => {
      note.tags?.forEach((tag) => tagSet.add(tag))
    })
    return Array.from(tagSet)
  }, [notes])

  // 过滤笔记
  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchSearch =
        !search ||
        note.content?.toLowerCase().includes(search.toLowerCase()) ||
        note.ai_summary?.toLowerCase().includes(search.toLowerCase()) ||
        note.tags?.some((t) => t.includes(search))
      const matchTag = !activeTag || note.tags?.includes(activeTag)
      return matchSearch && matchTag
    })
  }, [notes, search, activeTag])

  return (
    <main className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">随手记</h1>
            <p className="text-xs text-gray-400">{notes.length} 条笔记</p>
          </div>
          <button
            onClick={() => setShowEditor(!showEditor)}
            className={`w-10 h-10 rounded-full flex items-center justify-center text-xl font-light transition-all ${
              showEditor
                ? 'bg-gray-200 text-gray-600 rotate-45'
                : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
            }`}
          >
            +
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* 编辑器 */}
        {showEditor && (
          <NoteEditor onNoteAdded={handleNoteAdded} />
        )}

        {/* 搜索和标签 */}
        {notes.length > 0 && (
          <SearchBar
            value={search}
            onChange={setSearch}
            activeTag={activeTag}
            onTagClick={setActiveTag}
            allTags={allTags}
          />
        )}

        {/* 笔记列表 */}
        {loading ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-3xl mb-2">⏳</div>
            <p className="text-sm">加载中...</p>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">📭</div>
            <p className="text-sm">
              {notes.length === 0 ? '还没有笔记，点右上角 + 开始记录' : '没有找到匹配的笔记'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={handleNoteDeleted}
                onUpdate={handleNoteUpdated}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
