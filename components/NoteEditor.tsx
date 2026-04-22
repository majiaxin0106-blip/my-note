'use client'

import { useState, useRef } from 'react'
import { Note } from '@/lib/supabase'

interface NoteEditorProps {
  onNoteAdded: (note: Note) => void
}

export default function NoteEditor({ onNoteAdded }: NoteEditorProps) {
  const [content, setContent] = useState('')
  const [xhsText, setXhsText] = useState('')
  const [mode, setMode] = useState<'text' | 'xiaohongshu'>('text')
  const [isListening, setIsListening] = useState(false)
  const [isParsing, setIsParsing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('您的浏览器不支持语音输入，请使用 Chrome 浏览器')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'zh-CN'
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = (event) => {
      let transcript = ''
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
      }
      setContent(transcript)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.start()
    recognitionRef.current = recognition
    setIsListening(true)
  }

  const stopVoice = () => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }

  const parseXhs = async () => {
    if (!xhsText.trim()) return
    setIsParsing(true)
    try {
      const res = await fetch('/api/parse-xiaohongshu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: xhsText }),
      })
      const data = await res.json()
      if (data.error) {
        alert('解析失败：' + data.error)
        return
      }
      const saveRes = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: data.content,
          type: 'xiaohongshu',
          source_url: data.source_url || '',
          tags: data.tags,
          ai_summary: data.ai_summary,
        }),
      })
      const note = await saveRes.json()
      if (!note.error) {
        onNoteAdded(note)
        setXhsText('')
      }
    } catch {
      alert('解析失败，请重试')
    } finally {
      setIsParsing(false)
    }
  }

  const saveNote = async () => {
    if (!content.trim()) return
    setIsSaving(true)
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          type: isListening ? 'voice' : 'text',
        }),
      })
      const note = await res.json()
      if (!note.error) {
        onNoteAdded(note)
        setContent('')
      }
    } catch {
      alert('保存失败')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      {/* 模式切换 */}
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setMode('text')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            mode === 'text'
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          ✏️ 文字记录
        </button>
        <button
          onClick={() => setMode('xiaohongshu')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            mode === 'xiaohongshu'
              ? 'bg-red-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          📕 小红书解析
        </button>
      </div>

      {mode === 'text' ? (
        <>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="随手记点什么..."
            className="w-full min-h-[100px] p-3 text-gray-800 bg-gray-50 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300 text-base"
          />
          <div className="flex items-center justify-between mt-3">
            <button
              onClick={isListening ? stopVoice : startVoice}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                isListening
                  ? 'bg-red-100 text-red-600 animate-pulse'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {isListening ? '🔴 停止录音' : '🎙️ 语音输入'}
            </button>
            <button
              onClick={saveNote}
              disabled={!content.trim() || isSaving}
              className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:bg-indigo-700 transition-colors"
            >
              {isSaving ? '保存中...' : '保存'}
            </button>
          </div>
        </>
      ) : (
        <>
          <textarea
            value={xhsText}
            onChange={(e) => setXhsText(e.target.value)}
            placeholder={'在小红书 app 中点击分享 → 复制链接，粘贴到这里\n\n例如：\n探店打卡 | 上海最好喝的咖啡☕\n今天发现了一家宝藏咖啡馆...\n#咖啡 #上海探店\nhttp://xhslink.com/xxxxx'}
            className="w-full min-h-[120px] p-3 text-gray-800 bg-gray-50 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-red-300 text-sm"
          />
          <p className="text-xs text-gray-400 mt-2 mb-3">
            粘贴小红书分享文本，AI 将自动提取正文并生成标签
          </p>
          <button
            onClick={parseXhs}
            disabled={!xhsText.trim() || isParsing}
            className="w-full py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium disabled:opacity-40 hover:bg-red-600 transition-colors"
          >
            {isParsing ? '🤖 AI 解析中...' : '开始解析'}
          </button>
        </>
      )}
    </div>
  )
}
