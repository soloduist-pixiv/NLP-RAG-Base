import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'

const API = 'http://localhost:8000'

function sanitizeHTML(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/on\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/on\w+\s*=\s*'[^']*'/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/<embed[\s\S]*?>/gi, '')
    .replace(/<object[\s\S]*?<\/object>/gi, '')
}

function markdownToHTML(md) {
  let html = md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  // headings
  html = html.replace(/^#### (.+)$/gm, '<h4>$1</h4>')
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>')
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>')
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>')
  // bold, italic
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>')
  // inline code, code blocks
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
  html = html.replace(/`(.+?)`/g, '<code>$1</code>')
  // links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  // paragraphs
  html = html.replace(/\n\n/g, '</p><p>')
  html = html.replace(/\n/g, '<br>')
  html = '<p>' + html + '</p>'
  return html
}

export default function NotesViewer() {
  const { id } = useParams()
  const [content, setContent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filename, setFilename] = useState('')
  const blobUrlRef = useRef(null)

  const loadFile = useCallback(async () => {
    setLoading(true)
    setError(null)
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = null
    }
    try {
      const res = await fetch(`${API}/api/notes/file?path=${encodeURIComponent(id)}`)
      if (!res.ok) throw new Error('File not found')

      const contentType = res.headers.get('content-type') || ''

      if (contentType.includes('application/pdf')) {
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        blobUrlRef.current = url
        setContent({ type: 'pdf', url })
      } else {
        const text = await res.text()
        const isMarkdown = contentType.includes('text/plain') || id.toLowerCase().endsWith('.md')
        if (isMarkdown) {
          setContent({ type: 'html', text: sanitizeHTML(markdownToHTML(text)) })
        } else {
          setContent({ type: 'html', text: sanitizeHTML(text) })
        }
      }
      setFilename(decodeURIComponent(id.split('/').pop()))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadFile()
    }, 0)
    return () => {
      clearTimeout(timer)
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
        blobUrlRef.current = null
      }
    }
  }, [id, loadFile])

  return (
    <div className="page-container" style={{ maxWidth: 1000 }}>
      {/* Page Header */}
      <div className="page-header">
        <Link to="/notes" className="back-link" id="viewer-back-list">← 返回笔记列表</Link>
        <h2 style={{ 
          fontFamily: 'var(--font-title)', 
          fontWeight: 800, 
          fontSize: '20px', 
          overflow: 'hidden', 
          textOverflow: 'ellipsis', 
          whiteSpace: 'nowrap',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: 'var(--text)'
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
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
          </svg>
          <span>{filename}</span>
        </h2>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="card" style={{ padding: '60px 40px', minHeight: '60vh' }}>
          <div className="skeleton-line" style={{ width: '30%', height: '28px', marginBottom: '24px' }} />
          <div className="skeleton-line" style={{ width: '90%', height: '18px', marginBottom: '12px' }} />
          <div className="skeleton-line" style={{ width: '95%', height: '18px', marginBottom: '12px' }} />
          <div className="skeleton-line" style={{ width: '85%', height: '18px', marginBottom: '32px' }} />
          <div className="skeleton-line" style={{ width: '92%', height: '18px', marginBottom: '12px' }} />
          <div className="skeleton-line" style={{ width: '88%', height: '18px', marginBottom: '12px' }} />
          <div className="skeleton-line" style={{ width: '96%', height: '18px' }} />
        </div>
      )}

      {/* Error Panel */}
      {error && (
        <div className="card" style={{ textAlign: 'center', padding: '60px 0', borderLeft: '5px solid var(--danger)' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
          <p className="result-wrong" style={{ fontSize: '18px' }}>加载失败：{error}</p>
          <button className="btn btn-outline" onClick={loadFile} style={{ marginTop: '16px' }}>重新加载</button>
        </div>
      )}

      {/* PDF View Frame */}
      {content?.type === 'pdf' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden', height: '80vh', border: '1px solid var(--border-medium)', boxShadow: 'var(--glass-shadow)' }}>
          <iframe
            id="pdf-viewer-frame"
            src={content.url}
            style={{ width: '100%', height: '100%', border: 'none' }}
            title={filename}
          />
        </div>
      )}

      {/* HTML Render Card */}
      {content?.type === 'html' && (
        <div
          id="html-content-card"
          className="card"
          dangerouslySetInnerHTML={{ __html: content.text }}
        />
      )}
    </div>
  )
}
