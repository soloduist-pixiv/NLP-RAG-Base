import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const API = 'http://localhost:8000'

export default function NotesList() {
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchNotes = async () => {
    try {
      const res = await fetch(`${API}/api/notes/list`)
      const data = await res.json()
      setCategories(data.categories || [])
    } catch (e) {
      console.error('Failed to fetch notes:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotes()
    }, 0)
    return () => clearTimeout(timer)
  }, [])

  const filtered = categories.map(cat => ({
    ...cat,
    files: cat.files?.filter(f =>
      f.name.toLowerCase().includes(search.toLowerCase())
    ) || []
  }))

  return (
    <div className="page-container" style={{ maxWidth: 840 }}>
      {/* Page Header */}
      <div className="page-header">
        <Link to="/" className="back-link" id="notes-back-home">← 返回主页</Link>
        <h2 style={{ fontFamily: 'var(--font-title)', fontWeight: 800, fontSize: '24px' }}>笔记展示馆</h2>
      </div>

      {/* Search Input Box */}
      <div className="card" style={{ padding: '16px 24px', marginBottom: '32px' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="18" 
            height="18" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="var(--text-light)" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }}
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            id="notes-search-input"
            className="input"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="输入关键字搜索笔记..."
            style={{ paddingLeft: '48px', height: '48px' }}
          />
        </div>
      </div>

      {/* Folder Categories Grids */}
      {loading ? (
        <div className="note-grid">
          {[1, 2].map(i => (
            <div className="card note-category-card" key={i} style={{ minHeight: '220px' }}>
              <div className="skeleton-line" style={{ width: '40%', height: '24px', marginBottom: '16px' }} />
              <div className="skeleton-line" style={{ width: '25%', height: '14px', marginBottom: '24px' }} />
              <div className="skeleton-line" style={{ width: '90%', height: '36px' }} />
              <div className="skeleton-line" style={{ width: '85%', height: '36px' }} />
            </div>
          ))}
        </div>
      ) : filtered.every(cat => cat.files.length === 0) ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-light)', padding: '60px 0' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'float-title 3s ease-in-out infinite alternate' }}>📭</div>
          <p style={{ fontSize: '14.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
            未找到匹配的笔记。请确认已在 `backend/data/notes/` 目录添加文件。
          </p>
        </div>
      ) : (
        <div className="note-grid">
          {filtered.map(cat => {
            if (cat.files.length === 0) return null
            return (
              <div className="card note-category-card" key={cat.name} style={{ display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ 
                  fontFamily: 'var(--font-title)', 
                  fontWeight: 800, 
                  fontSize: '18px', 
                  color: 'var(--text)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px',
                  marginBottom: '2px'
                }}>
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    width="20" 
                    height="20" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="var(--primary)" 
                    strokeWidth="2.5" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                    style={{ flexShrink: 0 }}
                  >
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                  </svg>
                  <span>{cat.label || cat.name}</span>
                </h3>
                <p style={{ color: 'var(--text-light)', fontSize: '12px', marginTop: '4px', marginBottom: '20px', fontWeight: 700 }}>
                  {cat.files.length} 篇相关笔记
                </p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
                  {cat.files.map((file, i) => {
                    const isPdf = file.name.endsWith('.pdf')
                    return (
                      <Link
                        key={i}
                        id={`note-item-${cat.name}-${i}`}
                        to={`/notes/view/${encodeURIComponent(cat.name + '/' + file.name)}`}
                        className="note-item"
                        style={{ padding: '10px 14px' }}
                      >
                        {isPdf ? (
                          <svg 
                            xmlns="http://www.w3.org/2000/svg" 
                            width="16" 
                            height="16" 
                            viewBox="0 0 24 24" 
                            fill="none" 
                            stroke="currentColor" 
                            strokeWidth="2.5" 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            className="note-icon pdf"
                            style={{ flexShrink: 0 }}
                          >
                            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                          </svg>
                        ) : (
                          <svg 
                            xmlns="http://www.w3.org/2000/svg" 
                            width="16" 
                            height="16" 
                            viewBox="0 0 24 24" 
                            fill="none" 
                            stroke="currentColor" 
                            strokeWidth="2.5" 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            className="note-icon html"
                            style={{ flexShrink: 0 }}
                          >
                            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                          </svg>
                        )}
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexGrow: 1 }}>
                          {file.name}
                        </span>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
