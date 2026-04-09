'use client'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  activeTag: string
  onTagClick: (tag: string) => void
  allTags: string[]
}

export default function SearchBar({ value, onChange, activeTag, onTagClick, allTags }: SearchBarProps) {
  return (
    <div className="space-y-3">
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="搜索笔记..."
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      {allTags.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => onTagClick('')}
            className={`flex-shrink-0 text-xs px-3 py-1 rounded-full transition-colors ${
              activeTag === ''
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-500 border border-gray-200 hover:border-indigo-300'
            }`}
          >
            全部
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => onTagClick(tag === activeTag ? '' : tag)}
              className={`flex-shrink-0 text-xs px-3 py-1 rounded-full transition-colors ${
                activeTag === tag
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-500 border border-gray-200 hover:border-indigo-300'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
