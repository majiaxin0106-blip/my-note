'use client'

import { useState } from 'react'
import { Note } from '@/lib/supabase'

interface NoteCardProps {
  note: Note
  onDelete: (id: string) => void
  onUpdate: (note: Note) => void
}

export default function NoteCard({ note, onDelete, onUpdate }: NoteCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState(note.content)
  const [saving, setSaving] = useState(false)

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

  const handleSave = async () => {
    if (!editContent.trim()) return
    setSaving(true)
    try {
      const res = await fetch('/api/notes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: note.id, content: editContent }),
      })
      const updated = await res.json()
      if (!updated.error) {
        onUpdate(updated)
        setEditing(false)
      }
    } finally {
      setSaving(false)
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
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow group">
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
        {/* 操作按钮 - hover 时显示 */}
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {!editing && (
            <button
              onClick={() => { setEditing(true); setEditContent(note.content) }}
              className="text-gray-400 hover:text-indigo-500 transition-colors text-xs px-2 py-0.5 rounded hover:bg-indigo-50"
            >
              编辑
            </button>
          )}
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-gray-400 hover:text-red-500 transition-colors text-xs px-2 py-0.5 rounded hover:bg-red-50"
          >
            {deleting ? '...' : '删除'}
          </button>
        </div>
      </div>

      {/* AI 摘要 */}
      {note.ai_summary && !editing && (
        <div className="text-xs text-indigo-600 bg-indigo-50 rounded-lg px-3 py-1.5 mb-2">
          💡 {note.ai_summary}
        </div>
      )}

      {/* 正文 / 编辑模式 */}
      {editing ? (
        <div className="mt-1">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full min-h-[100px] p-3 text-gray-800 bg-gray-50 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300 text-sm"
            autoFocus
          />
          <div className="flex gap-2 mt-2 justify-end">
            <button
              onClick={() => setEditing(false)}
              className="px-4 py-1.5 text-sm text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !editContent.trim()}
              className="px-4 py-1.5 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-40 transition-colors"
            >
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      ) : (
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
      )}

      {/* 图片 */}
      {note.images && note.images.length > 0 && !editing && (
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
      {note.tags && note.tags.length > 0 && !editing && (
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
