'use client'

import { useState } from 'react'
import { Note } from '@/lib/supabase'

interface NoteCardProps {
  note: Note
  onDelete: (id: string) => void
}

export default function NoteCard({ note, onDelete }: NoteCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('确定删除这条笔记？')) return
    setDeleting(true)
    try {
      await fetch(`/api/notes?id=${note.id}`, { method: 'DELETE' })
      onDelete(note.id)
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return '刚刚'
    if (minutes < 60) return `${minutes}分钟前`
    if (hours < 24) return `${hours}小时前`
    if (days < 7) return `${days}天前`
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  }

  const typeIcon = {
    text: '📝',
    voice: '🎙️',
    xiaohongshu: '📕',
  }[note.type] || '📝'

  const isLong = note.content && note.content.length > 150

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
      {/* 头部 */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <span>{typeIcon}</span>
          <span>{formatDate(note.created_at)}</span>
          {note.type === 'xiaohongshu' && note.source_url && (
            <a
              href={note.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-400 hover:text-red-600 underline"
            >
              原文
            </a>
          )}
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-gray-300 hover:text-red-400 transition-colors text-sm flex-shrink-0"
        >
          {deleting ? '...' : '✕'}
        </button>
      </div>

      {/* AI 摘要 */}
      {note.ai_summary && (
        <div className="text-xs text-indigo-600 bg-indigo-50 rounded-lg px-3 py-1.5 mb-2">
          💡 {note.ai_summary}
        </div>
      )}

      {/* 正文 */}
      <div className="text-gray-700 text-sm leading-relaxed">
        {isLong && !expanded
          ? note.content.slice(0, 150) + '...'
          : note.content}
        {isLong && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-indigo-500 ml-1 text-xs hover:underline"
          >
            {expanded ? '收起' : '展开'}
          </button>
        )}
      </div>

      {/* 图片 */}
      {note.images && note.images.length > 0 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {note.images.slice(0, 6).map((img, i) => (
            <img
              key={i}
              src={img}
              alt=""
              className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
          ))}
        </div>
      )}

      {/* 标签 */}
      {note.tags && note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {note.tags.map((tag, i) => (
            <span
              key={i}
              className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
